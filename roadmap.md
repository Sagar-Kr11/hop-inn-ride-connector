# Bhopal pilot
- [x] Move Places to signed-in search code, use Bhopal defaults and pin fallback, remove invented booking claims.
- [x] Hide unapproved legacy events; distinguish empty and error states; add city/date controls and an administrator-only entry screen.
- [x] Put Call 112 first, clarify contact alerts, remove unconnected sharing/verification claims.
- [ ] Apply event publication/verification fields and permissions, event request windows/seats and server-side driver approval. Blocked: Lovable Cloud migration connection has no stored password; tool never ran SQL.
- [ ] Connect event Add/Edit/Publish and event ride requests after the required migration succeeds.
- [ ] Owner checks: live Places in preview, admin assignment/MFA, SMS login session creation, OTP/SOS limits, location retention and Google consent branding.
- [x] Preview checked: Bhopal coordinate fallback, honest search error, event empty/error states, signed-out admin/dashboard access, Call 112 and contact alerts. Ticket/venue/cancelled checks used non-personal fixtures only. Eleven rule tests passed; no live transactions.
