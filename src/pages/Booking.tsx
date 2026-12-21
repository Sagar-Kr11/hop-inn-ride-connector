import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, MapPin, Navigation, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import Header from "@/components/Header";
import GoogleMap from "@/components/GoogleMap";
import PlaceAutocomplete from "@/components/PlaceAutocomplete";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { PILOT_CITIES, canRequestEvent, haversineKm, indiaDateTime, type PilotEvent } from "@/lib/utils";
type LatLng = { lat: number; lng: number };
const Booking = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const eventId = params.get("event_id");
  const city = Object.prototype.hasOwnProperty.call(PILOT_CITIES, params.get("city")) ? params.get("city") as keyof typeof PILOT_CITIES : "Bhopal";
  const [rideType, setRideType] = useState<"solo" | "shared_route" | "shared_event">(eventId ? "shared_event" : "shared_route");
  const [pickup, setPickup] = useState("");
  const [pickupCoords, setPickupCoords] = useState<LatLng | null>(null);
  const [destination, setDestination] = useState("");
  const [destCoords, setDestCoords] = useState<LatLng | null>(null);
  const [booking, setBooking] = useState(false);
  const [pinTarget, setPinTarget] = useState<"pickup" | "destination">("pickup");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const event = useQuery({ queryKey: ["booking-event", eventId], enabled: !!eventId, retry: false, queryFn: async () => {
    const { data, error } = await supabase.from("events").select("*").eq("id", eventId!).maybeSingle();
    if (error) throw error;
    if (!data || !canRequestEvent(data as unknown as PilotEvent)) throw new Error("This event is cancelled, unverified, past, or unavailable. New event ride requests are disabled.");
    return data as unknown as PilotEvent;
  }});
  useEffect(() => {
    if (!event.data) return;
    setDestination(event.data.location_name);
    setDestCoords({ lat: Number(event.data.location_latitude), lng: Number(event.data.location_longitude) });
    setRideType("shared_event");
  }, [event.data]);
  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return;
      const { data: driver } = await supabase.from("drivers").select("id").eq("user_id", data.session.user.id).maybeSingle();
      if (!cancelled && driver) { toast({ title: "Driver account", description: "Use a separate passenger account to request rides." }); navigate("/driver", { replace: true }); }
    };
    check(); return () => { cancelled = true; };
  }, [navigate]);
  const center = pickupCoords || destCoords || PILOT_CITIES[city];
  const distance = pickupCoords && destCoords ? haversineKm(pickupCoords, destCoords) : null;
  const markers = useMemo(() => [
    ...(pickupCoords ? [{ ...pickupCoords, label: "P", title: "Pickup" }] : []),
    ...(destCoords ? [{ ...destCoords, label: "D", title: "Destination" }] : []),
  ], [pickupCoords, destCoords]);
  const choosePin = (point: LatLng) => {
    const label = `Map pin (${point.lat.toFixed(5)}, ${point.lng.toFixed(5)})`;
    if (pinTarget === "pickup") { setPickupCoords(point); setPickup(label); } else { setDestCoords(point); setDestination(label); }
    toast({ title: `${pinTarget === "pickup" ? "Pickup" : "Destination"} pin selected` });
  };
  const handleRequest = async () => {
    if (!pickupCoords || !destCoords || booking || eventId && (!event.data || event.isError)) return;
    const { data } = await supabase.auth.getSession();
    if (!data.session) { navigate(`/auth?next=${encodeURIComponent(window.location.pathname + window.location.search)}`); return; }
    setBooking(true);
    try {
      if (eventId) {
        const { data: current, error } = await supabase.from("events").select("*").eq("id", eventId).maybeSingle();
        if (error || !current || !canRequestEvent(current as unknown as PilotEvent)) throw new Error("This event is no longer accepting ride requests.");
        // Event requests stay disconnected until the server publication/approval migration is applied.
        throw new Error("Event ride requests are not connected yet. The owner must finish the pilot's Cloud controls.");
      }
      const { data: ride, error } = await supabase.from("rides").insert({
        passenger_id: data.session.user.id, pickup_location: pickup, pickup_latitude: pickupCoords.lat, pickup_longitude: pickupCoords.lng,
        dropoff_location: destination, dropoff_latitude: destCoords.lat, dropoff_longitude: destCoords.lng,
        ride_type: rideType, status: "searching", distance_km: distance,
      }).select("id").single();
      if (error || !ride) throw new Error(error?.message || "Ride request was not recorded.");
      toast({ title: "Ride requested. Waiting for a driver." });
      navigate(`/ride?id=${ride.id}`);
    } catch (e) { toast({ title: "Could not request ride", description: (e as Error).message, variant: "destructive" }); }
    finally { setBooking(false); }
  };
  return <div className="min-h-screen bg-background"><Header /><main className="container px-4 py-6">
    <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4"><ArrowLeft className="mr-2 h-4 w-4" />Back</Button>
    {eventId && <Card className="p-4 mb-4 bg-primary/10 border-primary/30">
      {event.isPending ? <p>Checking event…</p> : event.isError ? <p role="alert">{event.error.message}</p> : <><p>Shared ride to <strong>{event.data.name}</strong>. Venue prefilled; pickup remains editable.</p><p className="text-sm mt-2">Suggested pickup: {indiaDateTime(new Date(Date.parse(event.data.event_date)-3600000).toISOString())} – {indiaDateTime(new Date(Date.parse(event.data.event_date)-1800000).toISOString())} IST.</p><p className="text-sm mt-2">Event requests await the owner's Cloud controls. No driver or seat is reserved.</p></>}
    </Card>}
    <div className="grid lg:grid-cols-3 gap-6">
      <Card className="p-6 shadow-lg space-y-5"><h1 className="text-2xl font-bold">Book Your Ride</h1>
        <div><Label htmlFor="booking-city">City</Label><Select value={city} onValueChange={(v) => { setParams((p) => { p.set("city",v); p.delete("event_id"); return p; }); setPickup("");setDestination("");setPickupCoords(null);setDestCoords(null); }}><SelectTrigger id="booking-city" aria-label="City"><SelectValue /></SelectTrigger><SelectContent>{Object.keys(PILOT_CITIES).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
        <div><Label>Pickup Location</Label><PlaceAutocomplete value={pickup} onChange={(v) => {setPickup(v);setPickupCoords(null);}} onSelect={(p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && setPickupCoords({lat:p.lat!,lng:p.lng!})} placeholder="Enter pickup" icon={<MapPin className="absolute left-3 top-3.5 h-5 w-5 text-primary z-10 pointer-events-none" />} bias={PILOT_CITIES[city]} /></div>
        <div><Label>Destination</Label><PlaceAutocomplete value={destination} onChange={(v) => {setDestination(v);setDestCoords(null);}} onSelect={(p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && setDestCoords({lat:p.lat!,lng:p.lng!})} placeholder="Enter destination" icon={<Navigation className="absolute left-3 top-3.5 h-5 w-5 text-secondary z-10 pointer-events-none" />} bias={PILOT_CITIES[city]} /></div>
        <RadioGroup aria-label="Ride Type" value={rideType} onValueChange={(v) => setRideType(v as typeof rideType)} className="space-y-3">
          {[["solo","Solo","Ride alone"],["shared_route","Route-based (shared)","Request a shared route ride"],["shared_event","Event-based (shared)","Choose an approved event first"]].map(([v,label,detail]) => <div key={v} className="flex items-center gap-3 p-3 rounded-lg border border-border"><RadioGroupItem value={v} id={v} disabled={v === "shared_event" && !eventId} /><Label htmlFor={v} className="flex-1 cursor-pointer"><span className="font-semibold block">{label}</span><span className="text-xs text-muted-foreground">{detail}</span></Label></div>)}
        </RadioGroup>
        <div className="p-4 bg-muted/50 rounded-xl text-sm"><p>Fare is not confirmed. Agree it with your assigned driver before travel.</p>{distance !== null && <p className="text-muted-foreground mt-2">~{distance.toFixed(1)} km straight-line distance, not a road quote.</p>}</div>
      </Card>
      <Card className="lg:col-span-2 p-6 shadow-lg space-y-4"><h2 className="text-xl font-bold">Choose your journey in {city}</h2>
        <p className="text-sm text-muted-foreground">Select which location to set, then tap the map. You can also move the map and use its centre.</p>
        <div className="flex flex-wrap gap-3"><Button variant={pinTarget === "pickup" ? "default" : "outline"} aria-pressed={pinTarget === "pickup"} onClick={() => setPinTarget("pickup")}>Set pickup pin</Button><Button variant={pinTarget === "destination" ? "default" : "outline"} aria-pressed={pinTarget === "destination"} onClick={() => setPinTarget("destination")}>Set destination pin</Button></div>
        <GoogleMap className="h-[350px]" center={center} zoom={13} markers={markers} onPinSelect={choosePin} />
        <details className="rounded-xl border border-border p-4"><summary className="cursor-pointer text-sm font-medium">Map unavailable? Enter pin coordinates</summary><p className="text-xs text-muted-foreground my-3">Use coordinates you know for your {pinTarget}. This does not look up an address.</p><div className="grid sm:grid-cols-2 gap-3"><div><Label htmlFor="pin-latitude">Pin latitude</Label><Input id="pin-latitude" type="number" min="-90" max="90" step="any" value={latitude} onChange={e => setLatitude(e.target.value)} /></div><div><Label htmlFor="pin-longitude">Pin longitude</Label><Input id="pin-longitude" type="number" min="-180" max="180" step="any" value={longitude} onChange={e => setLongitude(e.target.value)} /></div></div><Button className="mt-3" variant="outline" onClick={() => { const lat=Number(latitude),lng=Number(longitude);if(latitude.trim() && longitude.trim() && Number.isFinite(lat) && Math.abs(lat)<=90 && Number.isFinite(lng) && Math.abs(lng)<=180) choosePin({lat,lng});else toast({title:"Enter valid latitude and longitude",variant:"destructive"}); }}>Use entered pin</Button></details>
        <p className="text-sm text-muted-foreground">A request does not guarantee a driver, seat or fare. Confirmation requires a recorded driver and seat.</p>
        <Button size="lg" className="w-full" disabled={booking || !pickupCoords || !destCoords || !!eventId} onClick={handleRequest}>{booking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{eventId ? "Event ride requests not connected yet" : "Request ride"}</Button>
      </Card>
    </div>
  </main></div>;
};
export default Booking;
