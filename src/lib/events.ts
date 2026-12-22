import { approvedTicketUrl, PILOT_CITIES } from "./utils";

export type EventStatus = "draft" | "published" | "cancelled";
export interface EventForm {
  name: string; description: string; category: string; city: string;
  location_name: string; latitude: string; longitude: string;
  starts: string; ends: string; provider: string; ticket_url: string;
  status: EventStatus; verified: boolean;
}
export const emptyEventForm = (): EventForm => ({
  name: "", description: "", category: "", city: "Bhopal", location_name: "",
  latitude: "", longitude: "", starts: "", ends: "", provider: "", ticket_url: "",
  status: "draft", verified: false,
});

/** A date-time typed into the form is India time, whatever the browser's zone. */
export const istInputToIso = (value: string): string | null => {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const ms = Date.parse(`${value}:00+05:30`);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
};
export const isoToIstInput = (iso?: string | null): string => {
  const ms = Date.parse(iso ?? "");
  return Number.isFinite(ms) ? new Date(ms + 5.5 * 3600 * 1000).toISOString().slice(0, 16) : "";
};

/** Turns the form into a database row, or returns the first problem in plain words. */
export function eventRowFromForm(form: EventForm, previousVerifiedAt: string | null = null, now = new Date()) {
  const name = form.name.trim(), venue = form.location_name.trim();
  if (name.length < 3 || name.length > 120) return { error: "Enter an event name of 3 to 120 characters." };
  if (!Object.prototype.hasOwnProperty.call(PILOT_CITIES, form.city)) return { error: "Choose a city." };
  if (!venue || venue.length > 200) return { error: "Enter the venue name." };
  const lat = Number(form.latitude), lng = Number(form.longitude);
  if (form.latitude.trim() === "" || form.longitude.trim() === "" || !(lat >= -90 && lat <= 90) || !(lng >= -180 && lng <= 180))
    return { error: "Pick the venue from the suggestions or enter its latitude and longitude." };
  const starts = istInputToIso(form.starts);
  if (!starts) return { error: "Enter the start date and time." };
  const ends = form.ends ? istInputToIso(form.ends) : null;
  if (form.ends && (!ends || ends <= starts)) return { error: "The end time must be after the start time." };
  const rawTicket = form.ticket_url.trim();
  const ticket = rawTicket ? approvedTicketUrl(rawTicket) : null;
  if (rawTicket && (!ticket || /\s/.test(rawTicket))) return { error: "The ticket link must be a secure https:// address." };
  if (ticket && !form.provider.trim()) return { error: "Name the ticket provider for the ticket link." };
  if (form.status === "published") {
    if (!form.verified) return { error: "Confirm you verified the details with the organiser before publishing." };
    if (Date.parse(starts) <= now.getTime()) return { error: "Only upcoming events can be published." };
  }
  return {
    row: {
      name, description: form.description.trim() || null, category: form.category.trim() || null,
      city: form.city, location_name: venue, location_latitude: lat, location_longitude: lng,
      event_date: starts, end_time: ends, provider: form.provider.trim() || null, ticket_url: ticket,
      status: form.status,
      last_verified_at: form.verified ? now.toISOString() : previousVerifiedAt,
    },
  };
}
