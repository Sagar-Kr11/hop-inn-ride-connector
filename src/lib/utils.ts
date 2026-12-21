import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Haversine distance in km between two lat/lng points. */
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371;
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/**
 * Simple fare estimate for Hop-Inn.
 * - Solo: base ₹15 + ₹3/km
 * - Shared (route/event): same total split across expected co-passengers (default 3)
 */
export function estimateFare(
  distanceKm: number,
  rideType: "solo" | "shared_route" | "shared_event",
  expectedPassengers = 3,
): number {
  const base = 15;
  const perKm = 3;
  const total = base + Math.max(0, distanceKm) * perKm;
  if (rideType === "solo") return Math.round(total);
  const share = total / Math.max(1, expectedPassengers);
  return Math.max(10, Math.round(share));
}

/**
 * Approx distance in km from a point P to the line segment A->B, using an
 * equirectangular projection around A. Good enough for city-scale route matching
 * (a few km error at worst); avoids pulling in PostGIS/turf.
 */
export function pointToSegmentKm(
  p: { lat: number; lng: number },
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const cosLat = Math.cos(toRad(a.lat));
  const project = (q: { lat: number; lng: number }) => ({
    x: R * toRad(q.lng - a.lng) * cosLat,
    y: R * toRad(q.lat - a.lat),
  });
  const A = { x: 0, y: 0 };
  const B = project(b);
  const P = project(p);
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((P.x - A.x) * dx + (P.y - A.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = A.x + t * dx;
  const cy = A.y + t * dy;
  return Math.hypot(P.x - cx, P.y - cy);
}


export const PILOT_CITIES = {
  Bhopal: { lat: 23.2599, lng: 77.4126 },
  Pune: { lat: 18.5204, lng: 73.8567 },
};
export interface PilotEvent {
  id: string; name: string; description?: string; city: string; category: string;
  location_name: string; location_latitude: number; location_longitude: number;
  event_date: string; end_time: string; provider: string; external_event_id?: string;
  ticket_url?: string; status: 'draft' | 'published' | 'cancelled'; last_verified_at?: string;
}
export function approvedTicketUrl(raw?: string): string | null {
  try { const url = new URL(raw ?? ''); return url.protocol === 'https:' && !url.username && !url.password ? url.href : null; } catch { return null; }
}
export function canRequestEvent(event: PilotEvent, now = Date.now()): boolean {
  const verified = Date.parse(event.last_verified_at ?? '');
  return event.status === 'published' && Date.parse(event.event_date) > now && Number.isFinite(verified) && verified <= now;
}
export function eventBookingHref(event: PilotEvent): string {
  const start = new Date(Date.parse(event.event_date) - 60 * 60 * 1000).toISOString();
  const end = new Date(Date.parse(event.event_date) - 30 * 60 * 1000).toISOString();
  return `/booking?${new URLSearchParams({ event_id: event.id, city: event.city, pickup_start: start, pickup_end: end })}`;
}
export function indiaDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}
export function isRideConfirmed(ride: { driver_id?: string; seat_number?: number; status?: string }): boolean {
  return !!ride.driver_id && Number.isInteger(ride.seat_number) && ride.seat_number > 0 && ['matched', 'in_progress'].includes(ride.status ?? '');
}
