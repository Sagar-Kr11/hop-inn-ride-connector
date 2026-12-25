# Hop-Inn

Hop-Inn is a responsive web application modernizing the Indian autorickshaw ecosystem. Designed around high-density urban transit, Hop-Inn enables commuters to book and share autos along common travel corridors and to major city events. It features separate passenger and driver portals, live map tracking, verified event ride requests, and direct emergency safety tools.

## Documentation

- [Architecture](ARCHITECTURE.md) — authoritative system design, data model, access controls, integrations and pilot limitations.
- [Project rules](AGENTS.md) — constraints for developers and AI agents.
- [Roadmap](roadmap.md) — current pilot work and outstanding checks.

## Current scope

- Passenger pickup/destination selection using Places or map/coordinate pins, and non-event ride requests.
- Driver login, vehicle registration, saved routes and nearby-request dashboard.
- Administrator-managed draft, published and cancelled events at `/admin/events`.
- Call 112, emergency-contact management and contact-alert attempts.
- General AI ride guidance and OAuth-aware MCP read tools.

A ride request is not a confirmed driver, seat or fare. Pilot driver acceptance and event ride submission remain disabled pending server approval/window/seat controls. Phone-code verification does not yet create a login session. No in-app payments, ticket purchases, chat or live trip-sharing service is provided.

## Tech stack

React 18 · TypeScript 5 · Vite 5 · Tailwind CSS v3 · shadcn/ui · React Router v6 · TanStack Query v5 · Lovable Cloud PostgreSQL/Auth/Realtime/Edge Functions · Google Maps/Places · Twilio · Lovable AI Gateway · Vitest.

## Local development

```sh
bun install
bun run dev
bun run test --maxWorkers=2
```

Lovable provides the connected Cloud environment. Keep private credentials in Cloud secrets, never in source or documentation. Preview and the published app share the same Cloud instance; avoid test writes to real user data or live SMS/ride actions.

## How This Was Built

This project was built by Sagar Kumar, who owned the architecture, product decisions, debugging, and testing throughout. Implementation was accelerated using **Lovable**, an AI-assisted app builder — the git history includes commits attributed to the Lovable bot because that's genuinely how code changes were generated and applied, and it's disclosed here rather than hidden.

Sagar's actual contributions include:

- **Defining requirements and product direction**: dual passenger/driver flows, route- and event-based matching, safety-first UX, and an urban Indian visual identity (auto yellow, deep green, charcoal).
- **Designing the system architecture**: the data model (roles, drivers, rides, events, emergency contacts), the auth strategy (Google OAuth as the primary session-minting path), and the real-time matching flow.
- **Diagnosing real bugs from live testing**, including:
  - Identifying a `locationBias` parameter shape mismatch (`lat`/`lng` vs. `latitude`/`longitude`) directly from a live error message during manual testing, and directing the fix.
  - Tracing an SOS "bounce to login" bug to OAuth session-hydration timing through hands-on debugging.
  - Catching a timezone-offset bug that was displaying movie showtimes incorrectly, by testing the live app and cross-checking the displayed times.
- **Driving the UI/UX redesign**: defining the restricted color system (yellow for primary actions only, green for status only), directing the custom muted Google Maps style, and identifying and removing placeholder/fake content (mobile app-store badges, an AI-generated mockup image) that didn't belong in a production-facing app.
- **Curating real product data**: selecting and verifying genuine events (festivals, movie releases) rather than using placeholder data.
- **QA and iteration**: testing every feature end-to-end after each change and reporting exact failures back for fixes, rather than accepting first-pass implementations.


The contribution history above describes earlier development; consult [ARCHITECTURE.md](ARCHITECTURE.md) for current behavior and limitations.
