import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@4';
const point = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('autocomplete'), input: z.string().trim().min(2).max(200), sessionToken: z.uuid(), bias: point }),
  z.object({ action: z.literal('details'), placeId: z.string().regex(/^[A-Za-z0-9_-]+$/).max(200), sessionToken: z.uuid() }),
  z.object({ action: z.literal('search'), input: z.string().trim().min(2).max(200), bias: point }),
]);
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  try {
    const auth = req.headers.get('Authorization');
    if (!auth?.startsWith('Bearer ')) return reply({ error: 'Sign in to search places, or choose a map pin.' }, 401);
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
    const { data, error } = await client.auth.getClaims(auth.slice(7));
    if (error || !data?.claims?.sub) return reply({ error: 'Sign in to search places, or choose a map pin.' }, 401);
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return reply({ error: 'Invalid place search', fields: parsed.error.flatten() }, 400);
    const key = Deno.env.get('GOOGLE_MAPS_API_KEY');
    const lovableKey = Deno.env.get('LOVABLE_API_KEY');
    if (!key || !lovableKey) return reply({ error: 'Google Maps connection is unavailable. Choose a map pin.' }, 503);
    const input = parsed.data;
    const headers: Record<string,string> = { Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': key, 'Content-Type': 'application/json' };
    const base = 'https://connector-gateway.lovable.dev/google_maps/places/v1/';
    let path: string, body: string | undefined;
    if (input.action === 'details') {
      path = `places/${input.placeId}?sessionToken=${input.sessionToken}`;
      headers['X-Goog-FieldMask'] = 'id,formattedAddress,location';
    } else {
      const locationBias = { circle: { center: { latitude: input.bias.lat, longitude: input.bias.lng }, radius: 30000 } };
      path = input.action === 'search' ? 'places:searchText' : 'places:autocomplete';
      headers['X-Goog-FieldMask'] = input.action === 'search' ? 'places.id,places.displayName,places.formattedAddress,places.location' : 'suggestions.placePrediction.placeId,suggestions.placePrediction.text.text';
      body = JSON.stringify(input.action === 'search' ? { textQuery: input.input, locationBias, pageSize: 5 } : { input: input.input, sessionToken: input.sessionToken, includedRegionCodes: ['in'], locationBias });
    }
    const res = await fetch(base + path, { method: input.action === 'details' ? 'GET' : 'POST', headers, body });
    if (!res.ok) {
      const details = await res.text();
      console.error(`Places failed [${res.status}]: ${details}`);
      let message = 'Places search is unavailable. Choose a map pin or try a different search.';
      if (res.status === 403) {
        const reasons = (() => { try { return JSON.parse(details)?.error?.details ?? []; } catch { return []; } })();
        const reason = reasons.find((d: {reason?:string}) => d.reason)?.reason;
        message = reason === 'API_KEY_HTTP_REFERRER_BLOCKED' ? 'Google Maps server key has browser-only restrictions. The owner must use server IP restrictions for that key; keep the browser key restricted. Choose a map pin.' : reason === 'API_KEY_SERVICE_BLOCKED' ? 'The owner must enable Places API (New) and allow it on the server key. Choose a map pin.' : 'Google denied Places search. The owner must check Places API (New), billing and server key restrictions. Choose a map pin.';
      } else if (res.status === 429) message = 'Google Places quota is unavailable. Choose a map pin; search will not automatically retry.';
      return reply({ error: message, status: res.status, details }, res.status);
    }
    const result = await res.json();
    if (input.action === 'details') {
      if (!result.location) return reply({ error: 'This place has no usable coordinates. Choose a map pin.' }, 422);
      return reply({ placeId: result.id, description: result.formattedAddress, lat: result.location.latitude, lng: result.location.longitude });
    }
    return reply({ suggestions: input.action === 'search' ? (result.places ?? []).map((p: any) => ({ placeId: p.id, text: p.formattedAddress ?? p.displayName?.text })) : (result.suggestions ?? []).filter((s: any) => s.placePrediction).slice(0, 5).map((s: any) => ({ placeId: s.placePrediction.placeId, text: s.placePrediction.text.text })) });
  } catch { return reply({ error: 'Place search could not finish. Choose a map pin.' }, 500); }
});
