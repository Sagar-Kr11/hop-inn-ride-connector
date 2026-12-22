# Bhopal pilot
- [x] Move Places to signed-in search code, use Bhopal defaults and pin fallback, remove invented booking claims.
- [x] Hide unapproved legacy events; distinguish empty and error states; add city/date controls and an administrator-only entry screen.
- [x] Put Call 112 first, clarify contact alerts, remove unconnected sharing/verification claims.
- [x] Event publication/verification fields and admin-only permissions applied (supabase/manual/event_publication_fields.sql); sagar223346@gmail.com is admin.
- [ ] Event request windows/seats and server-side driver approval. Not yet requested as a build step.
- [x] Event Add/Edit/Publish/Delete on /admin/events.
- [ ] Event ride requests in Booking still blocked until request windows/seats exist.
- [ ] Owner checks: live Places in preview, admin assignment/MFA, SMS login session creation, OTP/SOS limits, location retention and Google consent branding.
- [x] Preview checked: Bhopal coordinate fallback, honest search error, event empty/error states, signed-out admin/dashboard access, Call 112 and contact alerts. Ticket/venue/cancelled checks used non-personal fixtures only. Eleven rule tests passed; no live transactions.
