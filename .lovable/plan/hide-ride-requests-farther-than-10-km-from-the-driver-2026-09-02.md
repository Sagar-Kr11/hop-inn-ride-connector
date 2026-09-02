# Hide ride requests farther than 10 km from the driver

## Goal
Drivers should only see pickup requests within 10 km of their current real-time location.

## Behavior
- When the driver's live location is known, drop any request whose pickup point is more than 10 km away (straight-line distance) before rendering the list.
- Requests still sort as today: on-route shared-route rides first, then nearest pickup.
- When location is not yet available (permission denied, driver offline, first load), keep showing all open requests rather than an empty list, with the existing "Go online to start receiving ride requests" hint still visible.
- Empty state copy updates to say there are no open requests within 10 km when a location is known.

## Technical notes
- Single file: `src/pages/Driver.tsx`, inside the effect that loads `status = 'searching'` rides.
- Add a `NEARBY_RADIUS_KM = 10` constant next to `ROUTE_THRESHOLD_KM`.
- Distance already computed per row via `haversineKm(loc, pickup)`; filter on it (`distanceKm == null || distanceKm <= 10`) before `setRequests`.
- The map markers array derives from `requests`, so far-away pickups disappear from the map too — no separate change needed.
- No database or RLS changes; this is a client-side display filter.
