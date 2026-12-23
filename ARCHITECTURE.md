# Hop-Inn Architecture

Verified against repository source and read-only Lovable Cloud schema queries on 23 December 2026. This is the authoritative technical overview; [README.md](README.md) is the project introduction and [AGENTS.md](AGENTS.md) contains implementation rules.

## 1. System overview

Hop-Inn is a mobile-first shared auto-rickshaw web app with separate passenger and driver flows and an administrator-managed event catalogue. The current pilot defaults to Bhopal; Pune is also selectable. Pilot capabilities are intentionally restricted where server controls are unfinished.

```text
Browser: React + React Router + TanStack Query
  |-- Lovable Cloud Auth: Google sign-in and session handling
  |-- Lovable Cloud Data API: PostgreSQL queries subject to RLS
  |-- Lovable Cloud Realtime: ride and driver updates
  |-- Google Maps JavaScript API: map rendering and pins
  `-- Lovable Cloud Edge Functions
        |-- places -> connected Google Places service
        |-- send-otp / verify-otp -> OTP records + Twilio SMS
        |-- trigger-sos -> contact-alert records + Twilio SMS
        |-- ride-assistant -> Lovable AI Gateway streamed responses
        `-- mcp -> OAuth-aware read tools
```

There is no separate Node/Express server in this repository. Server-side application logic lives in Edge Functions and PostgreSQL policies/triggers. Preview and the published app share one Lovable Cloud instance; preview writes are not disposable sandbox data.

## 2. Technology and repository structure

| Layer | Current implementation |
| --- | --- |
| UI | React 18, TypeScript 5, Vite 5 |
| Styling | Tailwind CSS v3, shadcn/ui and Radix primitives |
| Routing | React Router v6, one `BrowserRouter` in `src/App.tsx` |
| Server state | TanStack Query v5; some existing pages also fetch through effects |
| Persistence | Lovable Cloud PostgreSQL, Data API, row-level security (RLS) |
| Identity | Lovable Cloud Auth with Google OAuth through the Lovable auth wrapper |
| Maps | Google Maps JavaScript API and server-side Places requests |
| Messaging | Twilio, called from Edge Functions |
| AI | Lovable AI Gateway; existing assistant uses `google/gemini-2.5-flash` |
| Tests | Vitest, jsdom, Testing Library |

```text
src/
  App.tsx                     Router, QueryClient, tooltips, toasters, assistant
  pages/                      Passenger, driver, safety and public screens
  components/                 Shared UI, GoogleMap, PlaceAutocomplete, EventManager
  components/ui/              Reusable shadcn/ui primitives
  integrations/               Generated Cloud client/types and Lovable auth wrapper
  lib/utils.ts                Distance, pilot cities, ticket/event/confirmation helpers
  lib/events.ts               Event form validation and IST conversion
  lib/mcp/                    MCP definition and read-only tool source
  lib/*.test.ts               Pilot and event rule tests
  test/setup.ts               Test environment setup
supabase/
  functions/                  Edge Function entrypoints
  manual/                     SQL applied outside migration history; rebuild reference
public/                       Static assets, sitemap and robots rules
```

Semantic colour tokens are defined in `src/index.css` and consumed through Tailwind: auto yellow, deep green and charcoal. Preserve the existing visual design when extending pilot functionality.

## 3. Routes

| Path | Responsibility |
| --- | --- |
| `/` | Marketing landing page and passenger/driver entry |
| `/auth` | Passenger sign-in, driver login and vehicle registration |
| `/booking` | Passenger pickup/destination and ride request |
| `/driver` | Driver dashboard, location, nearby requests and active ride |
| `/driver/route` | Driver route creation/editing |
| `/events` | Published, verified upcoming events by city/date |
| `/admin/events` | Administrator-only event management |
| `/ride?id=...` | Ride record and tracking view |
| `/history` | Ride history/earnings view |
| `/safety` | Call 112 and emergency-contact management/alerts |
| `/about`, `/privacy`, `/terms` | Distinct information pages using `Index` page selection |
| `/.lovable/oauth/consent` | OAuth consent screen |
| `*` | Not-found screen |

Driver auth links use `tab=driver`, an `intent` of login/register, and `next`. Session and existing-driver checks determine whether to show onboarding or the dashboard. Client routing is a convenience, not the security boundary.

## 4. Persistent data model

All ten public application tables listed below had RLS enabled when queried. RLS being enabled alone is not a full policy/security audit.

| Table | Purpose and principal fields |
| --- | --- |
| `profiles` | Auth-user profile: `id`, `full_name`, `phone_number`, `avatar_url`, timestamps |
| `user_roles` | Separate role assignments: `user_id`, `role`, timestamps |
| `drivers` | Driver record: `id`, `user_id`, vehicle/permit/type, `is_verified`, `is_online`, current latitude/longitude, rating and trip count |
| `driver_routes` | Driver-owned route: `driver_id`, name, start/end labels and numeric coordinates, JSON waypoints, active flag |
| `rides` | Passenger/driver IDs, pickup/drop labels and numeric coordinates, event ID, ride type/status, fare/distance/time, ratings and timestamps |
| `ride_passengers` | Additional ride participation: `ride_id`, `passenger_id`, pickup/drop labels, fare share and join time |
| `events` | Event identity/content, venue coordinates, category/city, start/end, provider/ticket URL, publication status and verification time |
| `emergency_contacts` | User-owned contact name, phone number and relationship |
| `otp_codes` | Phone verification code, expiry, consumed flag, attempt count and creation time |
| `sos_events` | Alert log: user/ride IDs, location snapshot, SMS sent/failed counters and trigger time |

### Identity keys: an important invariant

- `drivers.user_id` references `auth.users.id`; `drivers.id` is the separate driver-record key.
- `rides.driver_id` and `driver_routes.driver_id` reference **`auth.users.id`**, not `drivers.id`.
- `rides.passenger_id` also references `auth.users.id`.
- `rides.event_id` references `events.id` with `ON DELETE SET NULL`.

Never substitute a driver-record ID for an authenticated-user ID when saving routes or assigning rides.

### Account separation

A partial unique index on `user_roles(user_id)` permits at most one passenger/driver role per account; an admin role is independent of that index. Confirmed database triggers enforce these rules:

- Driver registration rejects accounts with existing passenger rides or ride participation.
- Driver insertion replaces the passenger role with the driver role.
- Driver accounts cannot create/join passenger rides.
- Ride assignment and route ownership require a registered driver.

The client does not write `user_roles`. The trigger SQL is in `supabase/manual/separate_driver_passenger_accounts.sql`. This checks registration, **not completed pilot driver approval**.

## 5. Event administration and publication

`Events` gates `/admin/events` through the `has_role` RPC and renders `EventManager`. The manager uses TanStack Query reads/mutations and invalidates event queries after writes.

Event fields include `name`, `description`, `category`, `city`, `location_name`, `location_latitude`, `location_longitude`, `event_date`, `end_time`, `provider`, `ticket_url`, `status`, `last_verified_at`, `image_url` and timestamps. The current form does not provide image upload.

### Publication flow

1. An administrator adds an event, initially a private draft.
2. The form accepts Bhopal/Pune, venue coordinates and start/end entered as IST.
3. `src/lib/events.ts` validates the name/venue, coordinate ranges, time order and HTTPS ticket URL. A ticket URL requires a provider name.
4. Publishing through the form requires an upcoming start and fresh organiser-verification confirmation.
5. Public UI filters by city, date and `canRequestEvent`: published, upcoming, with a valid verification timestamp not in the future.

Database constraints separately enforce valid status (`draft`, `published`, `cancelled`), end-after-start, HTTPS ticket format, and non-null city/verification time for published records. They do **not** implement all form checks, such as requiring the start to be in the future.

Confirmed event RLS policies allow anonymous users to read published records, signed-in users to read published records or all records if admin, and only admins to insert/update/delete. Draft/cancelled records are not publicly readable. Public RLS does not itself filter past published records; the public screen does.

Ticket links open an external provider. HTTPS validation is not proof of organiser authorisation or a provider-domain allowlist; the administrator must verify the destination. Hop-Inn records no ticket purchase or payment.

Event publication SQL is in `supabase/manual/event_publication_fields.sql`. Event ride links prefill the venue and suggest a pickup window 60–30 minutes before the start; **event ride submission remains disabled** until server-side window/seat and approval controls are implemented.

## 6. Ride requests, matching and realtime

For non-event rides, `Booking` requires a signed-in passenger and pickup/drop coordinates, inserts a `rides` record with `status: searching`, then opens `/ride?id=...`. An unassigned request is not a confirmed booking. The current booking screen does not quote a fare; displayed distance is explicitly straight-line, not a road distance.

`Driver` queries unassigned searching requests, calculates Haversine pickup distance and prioritises shared-route requests whose pickup/drop are within 2.5 km of the driver's saved straight-line route segment. Requests with a known pickup distance over 10 km are hidden. When driver location is unavailable, the current client filter allows unknown-distance records; this is not a guaranteed server-side radius restriction. The query currently considers only its latest 20 records.

The dashboard has acceptance/cancellation code, but the **Accept button is disabled** for the pilot because approval controls are unfinished. Declined request IDs currently persist only in that browser's local storage; they are not a durable per-driver Cloud preference.

Ride/driver screens subscribe to database changes for refresh/tracking. Realtime subscriptions do not replace RLS, nor do they establish a live-sharing product feature. Chat and trip-sharing controls are disabled.

`isRideConfirmed` requires a driver, a positive integer `seat_number` and matched/in-progress status. The live `rides` schema currently has **no `seat_number` column**, so seat-based confirmation is not complete.

Distances use numeric coordinates and app-side helpers. PostGIS is absent from the queried extension list; do not reinstall it in `public`. The legacy fare-estimate helper remains in `utils.ts` but is not an approved pilot fare or the current booking quote.

## 7. Identity and server integrations

### Google sign-in versus phone verification

Google sign-in establishes the session used for protected app operations. Driver onboarding subsequently stores vehicle and permit details in `drivers` with `is_verified: false`; it does not imply approval.

The custom SMS flow is different: `send-otp` stores/sends a six-digit code with a five-minute expiry; `verify-otp` checks expiry, consumed state and attempt count, then returns a verification result. **It does not issue an Auth session.** The UI navigates after verification, but that alone does not authenticate protected requests.

### Edge Functions

| Function | Implemented responsibility and boundary |
| --- | --- |
| `places` | Verifies caller claims, validates autocomplete/details/text-search input with Zod, calls the connected Google Places service with city bias; returns actionable failure messages |
| `send-otp` | Public phone-code request handler calling Twilio; custom throttling is not implemented |
| `verify-otp` | Public code verification handler; returns verified result, not a session |
| `trigger-sos` | Verifies signed-in caller, logs an alert, reads that user's contacts and attempts Twilio messages; reports per-request success/failure counts |
| `ride-assistant` | Streams general guidance through Lovable AI Gateway; no booking or user-data tools |
| `mcp` | Generated OAuth-aware MCP endpoint from `src/lib/mcp`; exposes event/profile/ride read tools |

`PlaceAutocomplete` is an accessible app-owned combobox calling `places`. GoogleMap handles map rendering, markers and pin selection; manual coordinate entry remains available without Places or sign-in. Live Google availability depends on the owner's service configuration and was not exercised for this documentation update.

`trigger-sos` shares a location snapshot link, not a continuously updating location stream. Twilio accepting a message is not proof of recipient delivery. The UI puts **Call 112** first and describes contact alerts without a delivery guarantee.

The existing AI function uses a direct Gateway HTTP streaming call; this update documents it without migrating the implementation. New/changed Gateway calls must follow the current SDK guide. Its prompt contains broader historical capability descriptions than the pilot supports, so do not treat assistant answers as feature guarantees.

MCP tools are `list_upcoming_events`, `list_my_rides` and `get_profile`. Private tools require an authenticated context and use the caller's token. The event tool relies on RLS and does not reproduce all public-screen publication/verification filters; an admin caller can see records their role permits. MCP behavior was not exercised in this update.

## 8. Security, deployment and maintenance

- Keep private credentials in Lovable Cloud secrets, never Markdown, browser code or version control. Only publishable browser configuration belongs in client code.
- The database password and service-role key are not available to the owner through Lovable Cloud; Edge Functions use platform-provided runtime credentials.
- Generated client, preview auth storage, database types, environment configuration and generated function/config outputs must be maintained through platform tooling, not hand-edited.
- Account separation and event-publication SQL were applied outside migration history when the migration connection was unavailable. On rebuild, reconcile those manual scripts with actual schema; migration history alone is insufficient.
- Keep canonical/share URL in `index.html`, `public/sitemap.xml` and `public/robots.txt` consistent. Add distinct public pages to the sitemap without fabricated last-modified dates.
- Git commits save repository changes; publishing the web app is a separate action. Confirm remote GitHub sync in the connected repository rather than assuming a local commit proves delivery.

## 9. Checks and remaining pilot gaps

Run `bun install`, `bun run dev`, and `bun run test --maxWorkers=2` for local dependencies, development and rule tests. Cloud environment configuration is provided by Lovable; do not commit private credentials. The current rule tests cover event validation, IST conversion, ticket/event helpers and pilot confirmation rules, not a complete integration/security audit.

Still incomplete or requiring separate verification:

- Server-side pilot driver approval and event pickup-window/seat allocation; event request submission stays blocked.
- Real Auth sessions from phone verification.
- Custom OTP/SOS throttling, intentionally left as follow-up.
- Admin MFA/session expiry and location-retention policy.
- Live Maps/Places, Twilio delivery, Google consent branding and MCP end-to-end checks.
- Durable driver-decline storage, comprehensive list pagination and unknown-location radius handling.
- Trip sharing, chat, ticket purchases and in-app payments are not implemented pilot services.

Use [roadmap.md](roadmap.md) for the current work list. Do not label a capability live solely because its page, helper or database field exists.
