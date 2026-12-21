import { describe, expect, it } from 'vitest';
import { approvedTicketUrl, canRequestEvent, eventBookingHref, isRideConfirmed, PILOT_CITIES, type PilotEvent } from './utils';
const now = Date.parse('2026-12-21T07:00:00Z');
const event: PilotEvent = { id: 'pilot-event', name: 'Organiser-approved test event', city: 'Bhopal', category: 'community', location_name: 'Test venue', location_latitude: 23.25, location_longitude: 77.41, event_date: '2026-12-22T13:00:00Z', end_time: '2026-12-22T15:00:00Z', provider: 'Organiser', status: 'published', last_verified_at: '2026-12-20T07:00:00Z' };
describe('Bhopal pilot rules', () => {
  it('uses Bhopal coordinates for the pilot', () => expect(PILOT_CITIES.Bhopal).toEqual({ lat: 23.2599, lng: 77.4126 }));
  it('permits verified upcoming published events', () => expect(canRequestEvent(event, now)).toBe(true));
  it.each(['cancelled', 'draft'] as const)('disables new requests for %s events', status => expect(canRequestEvent({ ...event, status }, now)).toBe(false));
  it('hides past events', () => expect(canRequestEvent({ ...event, event_date: '2026-12-20T07:00:00Z' }, now)).toBe(false));
  it.each([undefined, 'invalid', '2026-12-23T07:00:00Z'])('does not accept missing, invalid or future verification: %s', last_verified_at => expect(canRequestEvent({ ...event, last_verified_at }, now)).toBe(false));
  it('prefills event id, city and the suggested pickup window', () => {
    const params = new URL(eventBookingHref(event), 'https://example.test').searchParams;
    expect(params.get('event_id')).toBe('pilot-event'); expect(params.get('city')).toBe('Bhopal');
    expect(params.get('pickup_start')).toBe('2026-12-22T12:00:00.000Z'); expect(params.get('pickup_end')).toBe('2026-12-22T12:30:00.000Z');
  });
  it('requires a recorded driver and seat before confirming', () => {
    expect(isRideConfirmed({ status: 'searching' })).toBe(false);
    expect(isRideConfirmed({ driver_id: 'driver', status: 'matched' })).toBe(false);
    expect(isRideConfirmed({ driver_id: 'driver', status: 'matched', seat_number: 0 })).toBe(false);
    expect(isRideConfirmed({ driver_id: 'driver', status: 'matched', seat_number: 1 })).toBe(true);
  });
  it('accepts HTTPS external links without credentials only', () => {
    expect(approvedTicketUrl('https://example.test/tickets')).toBe('https://example.test/tickets');
    expect(approvedTicketUrl('javascript:alert(1)')).toBeNull(); expect(approvedTicketUrl('https://user:password@example.test')).toBeNull();
  });
});
