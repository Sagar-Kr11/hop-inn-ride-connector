import { Calendar, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Header from "@/components/Header";
import eventIllustration from "@/assets/event-festival.jpg";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { approvedTicketUrl, canRequestEvent, eventBookingHref, indiaDateTime, PILOT_CITIES, type PilotEvent } from "@/lib/utils";

const Events = ({ admin = false }: { admin?: boolean }) => {
  const [params, setParams] = useSearchParams();
  const city = Object.prototype.hasOwnProperty.call(PILOT_CITIES, params.get("city") ?? "") ? params.get("city")! : "Bhopal";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.get("date") ?? "") ? params.get("date")! : "";
  const access = useQuery({ queryKey: ["event-admin-access"], enabled: admin, retry: false, queryFn: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (error) throw error;
    return !!data;
  }});
  const events = useQuery({ queryKey: ["events", city, date, admin], enabled: !admin || access.data === true, retry: false, queryFn: async () => {
    // Legacy rows have no publication fields: never present them as approved pilot listings.
    let query = supabase.from("events").select("*").order("event_date").order("id").limit(100);
    if (!admin) query = query.gte("event_date", new Date().toISOString());
    const { data, error } = await query;
    if (error) throw error;
    const rows = (data ?? []) as unknown as PilotEvent[];
    if (admin) return rows;
    return rows.filter(e => canRequestEvent(e) && e.city === city && (!date || new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(e.event_date)) === date));
  }});
  return <div className="min-h-screen bg-background"><Header />
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0"><img src={eventIllustration} alt="Festive street event" className="w-full h-full object-cover opacity-40" /><div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" /></div>
      <div className="container px-4 py-16 relative max-w-5xl"><Badge variant="secondary" className="mb-4">Bhopal pilot</Badge><h1 className="text-4xl md:text-5xl font-bold mb-4">{admin ? "Manage Events" : "Events Near You"}</h1><p className="text-lg text-muted-foreground max-w-2xl">{admin ? "Only administrators can manage organiser-approved listings." : "Discover organiser-approved events. Tickets and shared auto requests are separate; neither guarantees the other."}</p></div>
    </section>
    <main className="container px-4 py-10 max-w-5xl space-y-8">
      {admin ? <>
        {access.isPending ? <p role="status">Checking administrator access…</p> : access.isError ? <p role="alert">Could not check access. Please try again.</p> : !access.data ? <Card className="p-6"><h2 className="text-xl font-bold mb-3">Administrator access required</h2><p className="mb-4">Sign in with an account assigned the administrator role by the owner.</p><Button asChild><Link to="/auth?next=/admin/events">Sign in</Link></Button></Card> : <>
          <Card className="p-6 border-primary/30"><h2 className="text-xl font-bold mb-3">Publication controls not connected yet</h2><p>Lovable Cloud could not apply the required event fields and permissions. Adding, editing and publishing are unavailable until that change succeeds. Existing examples below are not approved pilot listings.</p><Button disabled className="mt-4">Add Event — not connected</Button></Card>
          {events.isPending ? <p role="status">Loading events…</p> : events.isError ? <p role="alert">Could not load event records.</p> : <div className="space-y-3">{events.data.map(e => <Card key={e.id} className="p-4 flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">{e.name}</h3><p className="text-sm text-muted-foreground">{e.location_name} · {indiaDateTime(e.event_date)} IST</p></div><Badge variant="outline">{e.status ?? "Legacy — unapproved"}</Badge></Card>)}</div>}
        </>}
        <Button asChild variant="outline"><Link to="/events">Browse public events</Link></Button>
      </> : <>
        <div className="flex flex-wrap items-end gap-4"><div className="w-52"><Label htmlFor="events-city">City</Label><Select value={city} onValueChange={v => setParams(p => { p.set("city", v); return p; })}><SelectTrigger id="events-city" aria-label="City"><SelectValue /></SelectTrigger><SelectContent>{Object.keys(PILOT_CITIES).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div><div><Label htmlFor="events-date">Date (IST)</Label><Input id="events-date" type="date" value={date} onChange={e => setParams(p => { e.target.value ? p.set("date",e.target.value) : p.delete("date"); return p; })} /></div><Button asChild variant="outline"><Link to="/admin/events">Manage events</Link></Button></div>
        <div><h2 className="text-3xl font-bold mb-3">Upcoming Events</h2><p className="text-sm text-muted-foreground">Only published, verified upcoming listings appear. Fare, seat and driver availability are not confirmed.</p></div>
        {events.isPending ? <p role="status" className="py-12 text-center">Loading events…</p> : events.isError ? <Card className="p-8 text-center"><p role="alert">Could not load events. This is a connection error, not an empty event list.</p><Button variant="outline" className="mt-4" onClick={() => events.refetch()}>Try again</Button></Card> : !events.data.length ? <Card className="p-10 text-center"><Calendar className="h-10 w-10 mx-auto text-primary mb-4" /><h3 className="text-xl font-bold">No upcoming events in {city}</h3><p className="text-muted-foreground mt-2">{date ? "Try another date." : "Approved listings will appear here when the pilot is ready."}</p></Card> : <div className="grid md:grid-cols-2 gap-6">{events.data.map(e => {
          const ticket = approvedTicketUrl(e.ticket_url);
          return <Card key={e.id} className="p-6 space-y-4 shadow-md"><Badge variant="secondary">{e.category || "Local event"}</Badge><h3 className="text-xl font-bold">{e.name}</h3><p className="text-sm text-muted-foreground">{e.description}</p><p className="flex gap-2 text-sm"><MapPin className="h-4 w-4 shrink-0" />{e.location_name}</p><p className="text-sm">{indiaDateTime(e.event_date)} IST</p><p className="text-xs text-muted-foreground">Source: {e.provider} · Verified {indiaDateTime(e.last_verified_at!)} IST</p><div className="space-y-3 pt-4 border-t">{ticket ? <Button asChild variant="outline" className="w-full"><a href={ticket} target="_blank" rel="noopener noreferrer">Get tickets on {e.provider}</a></Button> : <Button disabled className="w-full" variant="outline">Ticket link unavailable</Button>}<Button asChild className="w-full"><Link to={eventBookingHref(e)}>Request shared auto<ArrowRight className="ml-2 h-4 w-4" /></Link></Button><p className="text-xs text-muted-foreground">Opens the provider’s site. No purchase is recorded by Hop-Inn. Event ride requests await pilot controls.</p></div></Card>;
        })}</div>}
      </>}
    </main>
  </div>;
};
export default Events;
