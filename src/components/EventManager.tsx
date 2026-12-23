import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import PlaceAutocomplete from "@/components/PlaceAutocomplete";
import { toast } from "@/hooks/use-toast";
import { indiaDateTime, PILOT_CITIES } from "@/lib/utils";
import { emptyEventForm, eventRowFromForm, isoToIstInput, type EventForm, type EventStatus } from "@/lib/events";
import type { Tables } from "@/integrations/supabase/types";

type EventRow = Tables<"events">;
const STATUS_LABEL: Record<string, string> = { draft: "Draft — private", published: "Published", cancelled: "Cancelled" };

const EventManager = () => {
  const client = useQueryClient();
  const [editing, setEditing] = useState<EventRow | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<EventForm>(emptyEventForm());
  const [problem, setProblem] = useState("");
  const [removing, setRemoving] = useState<EventRow | null>(null);
  const set = (patch: Partial<EventForm>) => setForm(f => ({ ...f, ...patch }));

  const events = useQuery({ queryKey: ["events", "manage"], retry: false, queryFn: async () => {
    const { data, error } = await supabase.from("events").select("*").order("event_date", { ascending: false }).order("id").limit(200);
    if (error) throw error;
    return data;
  }});

  const startAdd = () => { setEditing(null); setForm(emptyEventForm()); setProblem(""); setOpen(true); };
  const startEdit = (e: EventRow) => {
    setEditing(e); setProblem("");
    setForm({
      name: e.name, description: e.description ?? "", category: e.category ?? "",
      city: e.city && e.city in PILOT_CITIES ? e.city : "Bhopal", location_name: e.location_name,
      latitude: String(e.location_latitude), longitude: String(e.location_longitude),
      starts: isoToIstInput(e.event_date), ends: isoToIstInput(e.end_time), provider: e.provider ?? "",
      ticket_url: e.ticket_url ?? "", status: (e.status as EventStatus) ?? "draft", verified: false,
    });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: async () => {
      const result = eventRowFromForm(form, editing?.last_verified_at ?? null);
      if (!result.row) throw new Error(result.error);
      const request = editing
        ? supabase.from("events").update(result.row).eq("id", editing.id).select("id")
        : supabase.from("events").insert(result.row).select("id");
      const { data, error } = await request;
      if (error) throw new Error(error.message);
      if (!data?.length) throw new Error("The event was not saved. Your account may not have administrator access.");
      return result.row.status;
    },
    onSuccess: status => {
      client.invalidateQueries({ queryKey: ["events"] });
      setOpen(false);
      toast({ title: editing ? "Event updated" : "Event added", description: status === "published" ? "It is now visible on the Events page." : "It is saved privately until you publish it." });
    },
    onError: (e: Error) => setProblem(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.from("events").delete().eq("id", id).select("id");
      if (error) throw new Error(error.code === "23503" ? "This event has ride requests linked to it. Cancel it instead of deleting." : error.message);
      if (!data?.length) throw new Error("The event was not deleted.");
    },
    onSuccess: () => { client.invalidateQueries({ queryKey: ["events"] }); toast({ title: "Event deleted" }); },
    onError: (e: Error) => toast({ title: "Could not delete", description: e.message, variant: "destructive" }),
    onSettled: () => setRemoving(null),
  });

  return <>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-2xl font-bold">All events</h2><p className="text-sm text-muted-foreground">Drafts and cancelled events are visible only to administrators.</p></div>
      <Button size="lg" onClick={startAdd}><Plus className="mr-2 h-5 w-5" />Add Event</Button>
    </div>

    {events.isPending ? <p role="status">Loading events…</p> : events.isError ? <p role="alert">Could not load event records.</p> : !events.data.length ? <Card className="p-8 text-center text-muted-foreground">No events yet. Add your first one.</Card> : <div className="space-y-3">{events.data.map(e => <Card key={e.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0"><h3 className="font-semibold">{e.name}</h3><p className="text-sm text-muted-foreground">{e.city ?? "No city"} · {e.location_name} · {indiaDateTime(e.event_date)} IST</p></div>
      <div className="flex items-center gap-2">
        <Badge variant={e.status === "published" ? "secondary" : "outline"}>{STATUS_LABEL[e.status] ?? e.status}</Badge>
        <Button variant="outline" size="sm" onClick={() => startEdit(e)} aria-label={`Edit ${e.name}`}><Pencil className="mr-1 h-4 w-4" />Edit</Button>
        <Button variant="outline" size="sm" onClick={() => setRemoving(e)} aria-label={`Delete ${e.name}`}><Trash2 className="h-4 w-4" /></Button>
      </div>
    </Card>)}</div>}

    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{editing ? "Edit event" : "Add event"}</DialogTitle><DialogDescription>Enter organiser-approved details only. Times are India time (IST).</DialogDescription></DialogHeader>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={ev => { ev.preventDefault(); setProblem(""); save.mutate(); }}>
          <div className="sm:col-span-2"><Label htmlFor="ev-name">Event name</Label><Input id="ev-name" value={form.name} maxLength={120} onChange={e => set({ name: e.target.value })} /></div>
          <div className="sm:col-span-2"><Label htmlFor="ev-desc">Description</Label><Textarea id="ev-desc" value={form.description} maxLength={1000} onChange={e => set({ description: e.target.value })} /></div>
          <div><Label htmlFor="ev-category">Category</Label><Input id="ev-category" placeholder="Music, Festival, Sports…" value={form.category} maxLength={60} onChange={e => set({ category: e.target.value })} /></div>
          <div><Label htmlFor="ev-city">City</Label><Select value={form.city} onValueChange={city => set({ city })}><SelectTrigger id="ev-city" aria-label="City"><SelectValue /></SelectTrigger><SelectContent>{Object.keys(PILOT_CITIES).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
          <div className="sm:col-span-2"><Label>Venue</Label><PlaceAutocomplete value={form.location_name} onChange={location_name => set({ location_name })} bias={PILOT_CITIES[form.city as keyof typeof PILOT_CITIES]} onSelect={p => { if (p.lat != null && p.lng != null) set({ latitude: String(p.lat), longitude: String(p.lng) }); }} placeholder="Search the venue or type its name" /><p className="text-xs text-muted-foreground mt-1">Picking a suggestion fills the position below. You can also type it in.</p></div>
          <div><Label htmlFor="ev-lat">Venue latitude</Label><Input id="ev-lat" inputMode="decimal" placeholder="23.2599" value={form.latitude} onChange={e => set({ latitude: e.target.value })} /></div>
          <div><Label htmlFor="ev-lng">Venue longitude</Label><Input id="ev-lng" inputMode="decimal" placeholder="77.4126" value={form.longitude} onChange={e => set({ longitude: e.target.value })} /></div>
          <div><Label htmlFor="ev-start">Starts (IST)</Label><Input id="ev-start" type="datetime-local" value={form.starts} onChange={e => set({ starts: e.target.value })} /></div>
          <div><Label htmlFor="ev-end">Ends (IST, optional)</Label><Input id="ev-end" type="datetime-local" value={form.ends} onChange={e => set({ ends: e.target.value })} /></div>
          <div><Label htmlFor="ev-provider">Organiser / ticket provider</Label><Input id="ev-provider" value={form.provider} maxLength={80} onChange={e => set({ provider: e.target.value })} /></div>
          <div><Label htmlFor="ev-ticket">Ticket link (optional)</Label><Input id="ev-ticket" type="url" placeholder="https://" value={form.ticket_url} onChange={e => set({ ticket_url: e.target.value })} /></div>
          <div><Label htmlFor="ev-status">Status</Label><Select value={form.status} onValueChange={s => set({ status: s as EventStatus })}><SelectTrigger id="ev-status" aria-label="Status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="draft">Draft — private</SelectItem><SelectItem value="published">Published — public</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem></SelectContent></Select></div>
          <div className="flex items-start gap-2 sm:col-span-2"><Checkbox id="ev-verified" checked={form.verified} onCheckedChange={v => set({ verified: v === true })} className="mt-1" /><Label htmlFor="ev-verified" className="font-normal leading-snug">I verified these details with the organiser today.{editing?.last_verified_at ? ` Last verified ${indiaDateTime(editing.last_verified_at)} IST.` : ""}</Label></div>
          {problem && <p role="alert" className="sm:col-span-2 text-sm text-destructive">{problem}</p>}
          <DialogFooter className="sm:col-span-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>Close</Button><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : editing ? "Save changes" : "Add event"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <AlertDialog open={!!removing} onOpenChange={o => { if (!o) setRemoving(null); }}>
      <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete “{removing?.name}”?</AlertDialogTitle><AlertDialogDescription>This removes the event permanently. To keep a record, set its status to Cancelled instead.</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Keep event</AlertDialogCancel><AlertDialogAction onClick={() => removing && remove.mutate(removing.id)}>Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
    </AlertDialog>
  </>;
};
export default EventManager;
