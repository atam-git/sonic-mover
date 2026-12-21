# Backend changes requested for the Sonic Mover redesign

## Status (2026-12-21)

**Built, tested and pushed** (`sonic-back-end`, branch `updates`, commit `77dd826`, all additive): B1, B4, B5, B7, A16, A18, C4, A6, A1/A7, A19 (title, category, unread count, optional paging, single read), A4, A5 (code length and lifetime) and A10. See `docs/DRIVER_APP_ADDITIONS.md` in that repo.

**Withdrawn after checking the code:** A21 (`GET /driver/call-token` already works for drivers) and B3 (`POST /driver/wallet/withdraw` already pays only the saved verified bank and needs only an `amount`).

**Not built yet** (the rest of this file): see the tables below. B2 (banks list) is held back until one bank code system is chosen (the app's codes differ from Flutterwave's).

Audience: the backend developer. Each item says what to change, why the UI needs it, and what the app does until it ships. Source detail is in `PLAN.md` (section numbers in brackets). Priorities: **P0** the design is incomplete or unsafe without it, **P1** clearly better, **P2** nice to have.

Already done by the backend and no longer asked: pushes for approval, rejection, suspension, reinstatement and section verified (old A14). The route `GET /order/driver/get-route/:order_id` exists (old A15).

## P0

| # | Change | Why | App until then |
|---|---|---|---|
| C3 | Stop the driver reading `verification_code`. **Two parts:** (a) remove it from the `PUT /driver/orders/:id/pickup` response (safe now); (b) move it out of the shared Firestore `orderRequest/{order_id}` document (needs the customer app and vendor dashboard updated first, see "Not safe to ship alone" below) | The 4-digit handover code is the proof the customer is present. If the mover can read it, the check means nothing. The UI assumes the mover never sees it. | The mover types the code the customer reads out. The leak stays. |
| A10 | `POST /driver/add-vehicle`: stop requiring `national_identification_number`, `nin_name`, `bvn_number` for `PUBLIC_TRANSPORT` | The identity check already collects them. Asking twice is the largest drop-off risk in the flow. | The app must send placeholders or ask again. |
| C1 | One call to finish delivery: `PUT /order/complete` (multipart: code and proof photo) | Today proof upload and `next-status` are two requests. One can succeed while the other fails and leave the order half done. | Two calls, with a retry sheet. |
| B1 / B2 | `POST /driver/bank-detail/resolve` and `GET /driver/banks` | Live "Is this you?" name before save, and a bank list the backend owns. The app hard-codes banks. | The app calls the existing lookup on save and keeps the bank list in code. |
| B3 | `POST /driver/wallet/withdraw` pays the saved verified bank (no account number in the body) | The mover should never retype the account. | Confirm the current endpoint matches this. |
| A16 | Per-day earnings series (`GET /driver/earning/series?range=week`) | The Money "This week" bars need daily totals. `earning` returns only totals. | The app sums `earning-history` rows. |
| A22 | A real request list: open requests near the mover with pickup, drop-off, coordinates, fare, `expires_at` | `dispatched-order` is a test helper (one vendor order, few fields). A request that arrives while the app is closed exists only in the push. | Requests come only from the `NEW_ORDER` push and Firestore. |

## P1

| # | Change | Why |
|---|---|---|
| A19 | Notifications: add `title`, an unread count, pagination, per-item read, and a `deeplink` or stable `type` list | The list has only `type` and `message`. The app invents titles. The bell badge needs a count. Mark-read is all or nothing. |
| A13 | One endpoint for the identity check that takes the ID image and the live photo, runs document analysis, liveness and face compare, and returns one result with a reason code (`glare`, `blurry`, `expired`, `sunglasses`, `no_face`, `no_match`) | The prototype's own check screens need one call and clear reasons. Thresholds live on the server. |
| A12 | Replace `/kyc/photoid/verify` with `/api/v1/face/compare/document` | Dojah marks the old one replaced. |
| A3 | `POST /driver/kyc/session` returns `{ widget_id or ucode, reference_id, expires_at }` by vehicle type | Widget ids are hard-coded in two app files. A change needs an app release. Dojah also marks widget-id-only opening deprecated. |
| A11 | Enforce 18+ from the Dojah birth date and fail the check with a clear reason | Nothing enforces age today. |
| A2 | Structured rejection: `reason_code` and `fields[]` on each rejected section | The app can highlight the failing field instead of showing only free text. |
| A1 / A7 | Verification steps and a review estimate in `account-status`: `eta_hours`, `locked_reason`, `can_edit`, `edit_warning` | The app guesses ordering and says "about 24 hours". The backend should own both. |
| A4 | Return `accessToken` and `refreshToken` from `verify-otp` | The mover verifies, then types credentials again. |
| A5 | OTP metadata: `expires_in`, `resend_after`, `attempts_left` | Countdown and attempts are guessed. |
| A17 | Accept local phone format (`0803...`) or document the `+234` prefix rule | The form takes `0803...`. The backend wants 13 to 15 characters with country code. |
| A18 | An endpoint that lists the mover's cancelled trips | `rides` returns delivered trips only. A cancelled trip is reachable only from a notification. |
| B4 / B5 | `GET /driver/wallet/withdraw-config` (min, max, fee, arrival time) and `GET /driver/wallet/withdrawals` with status | The UI cannot validate or show a tracker. Invented values (fee, minimum) were removed from the prototype. |
| B7 | Move `earning-history` filter to a query string | The controller reads a GET body. Proxies drop it. |
| C2 / C5 / C6 / C7 | Richer order data: pickup address and coordinates, vendor coordinates, `items[]`, `vendor_confirmed_pickup_at`, `fare_breakdown`, counter-offer `min_offer`, `max_offer`, `suggested_offer` (validated server side), `expires_at`, and `GET /driver/orders/:id` | Request cards, the counter-offer stepper, the vendor wait state and the expiry countdown all need them. |
| D1 | `GET /driver/home`: account status, online state, active order, today totals, unread count in one call | Home makes several calls today. |

## P2

| # | Change | Why |
|---|---|---|
| C8 | `POST /driver/orders/:id/arrived` | The customer sees "mover arrived". The app times pickup waits. |
| C9 | Driver cancel for vendor orders after accept | Nothing is available once accepted. |
| C4 | `GET /driver/cancel-reasons` | The six reasons are hard-coded. |
| C10 | Chat history `GET /order/:id/messages` | The thread survives a reinstall. Today it lives only in Firestore. |
| D3 | `PUT /driver/settings` (navigation app, sounds, language) | Synced across devices. |
| D4 | `GET /support/faqs` | The FAQ link opens a privacy page. |
| D5 | `GET /driver/demand-zones` | Heat zones on the map. |
| A23 | Delete account: check the wallet balance, or return a flag | The server only blocks active orders. The app warns about money left. |
| A8 | Selfie pre-check (`/driver/id-confirmation/precheck`) | Catch blurry or no-face photos before the admin sees them. |
| A6 | `GET /driver/vehicle-config` | Types, required fields and file rules are hard-coded in the app. |

---

## Rollout safety: what can ship now without breaking the existing apps

Checked against `sonic-back-end`, `front-end-driver`, `sonic-user-app` and `sonic-vendor-dashboard` (read only). The deciding question for each item: does an app that is already installed keep working, unchanged, after the backend change?

### Safe to ship now (additive or looser)

A change is safe when it is a new endpoint, a new optional field in a response, or a rule that is looser than before. Old apps ignore extra fields and never call new endpoints.

- **New endpoints** (nothing calls them yet): B1, B2, B4, B5, A16, A18, A22, C1 (one-call complete; the old two-call flow keeps working), C6, C8, C4, C10, D1, D3, D4, D5, A3, A6, A8.
- **New optional response fields:** A2 (`reason_code`, `fields[]`), A1 and A7 (`eta_hours`, `locked_reason`, `can_edit`, `edit_warning` in `account-status`), A4 (`accessToken`, `refreshToken` in `verify-otp`), A5 (`expires_in`, `resend_after`, `attempts_left`), A19 (a `title` field and an unread count on notifications), C2 and C7 (pickup coordinates, `items[]`, `fare_breakdown`, `expires_at`, `vendor_confirmed_pickup_at`), C5 (only the `min_offer`, `max_offer`, `suggested_offer` fields).
- **Looser rules:** A10 (stop requiring NIN, NIN name and BVN for `PUBLIC_TRANSPORT`; the old app still sends them and they are still accepted), A17 (accept `0803...` and add the `+234` prefix on the server), B7 (also read the `earning-history` filter from the query string; keep reading the body as a fallback).
- **C3 part (a) only:** remove `verification_code` from the pickup response. The driver app reads it as `data["verification_code"] ?? ""` (`order_model.dart:146`) and the delivery screen only uses what the mover types.
- **B3:** confirm first what `POST /driver/wallet/withdraw` takes today. If it already needs only an amount, nothing changes.

### Safe only if the old behaviour stays the default

- **A19 pagination, per-item read:** keep returning the whole list when no `page` parameter is sent. `GET /driver/notification` returns everything today and the old app reads all of it.
- **A12 (Dojah compare endpoint swap):** keep the response shape. The new endpoint scores differently, so the same selfie can pass today and fail after. Test with real samples and keep the thresholds configurable.
- **A23 (delete account):** return a balance flag in the response but keep allowing the delete.

### Not safe to ship alone (needs an app release, or a decision, first)

1. **C3 part (b): removing the code from Firestore.**
   - Where: `controllers/driver/order/pickup-order.controller.ts` (about lines 118 to 130) generates the code and writes it to Firestore `orderRequest/{order_id}`.
   - Who reads it: the customer app reads `data['verification_code']` from that document (`sonic-user-app/lib/screens/order/track_order_screen.dart:463`, and `models/order/order_model.dart:118`). The vendor dashboard also reads it (`OrderCard.tsx`, `OrderDetailModal.tsx`, `completePickup.ts`).
   - What breaks: customers stop seeing their handover code.
   - Why a rule cannot fix it: Firestore rules apply per document. They cannot show one field to the customer and hide it from the driver.
   - Fix: store the code where only the customer and vendor can read it (a separate document or a customer API), ship the customer app and vendor dashboard that read from there, then remove it from the shared document.
2. **C5 server-side validation of the counter-offer.**
   - Today `controllers/order/accept-order.controller.ts` (about line 120) only does `Number(offer)`. The driver app sends whatever the stepper value is (`delivery_details_buttons.dart`, `offer: price.value`).
   - Rejecting out-of-range offers makes old-app bids fail with no useful message.
   - Fix: ship the bounds as response fields, log violations, enforce only after the new app respects them.
3. **A11 (enforce 18+).** The Dojah webhook has no age check and no screen to show a refusal. Enforcing changes outcomes for movers already mid-verification. Announce it, add the wording to the app first, then enforce.
4. **C9 (driver cancel for vendor orders after accept).** It adds a new order state change that customers, vendors and payouts all see. **Not verified:** how the vendor dashboard and customer app react to it. Treat as unverified. Build it only with those apps updated alongside.
5. **A23 as a hard block.** Refusing delete on balance is a new refusal that the old app has no screen for. Use the flag from the safe list instead.

### Corrections made on 2026-12-21 to earlier statements

- C3 was first described as fully safe. It is only safe for the API response, not for Firestore (item 1).
- `GET /driver/dispatched-order` is a test helper. The earlier idea to build the request list on it was wrong (see A22).

## Update: bank codes decided (Flutterwave)

B2 correction: the banks list is not missing. `GET /lookup/get-banks` already exists. The decision is to use Flutterwave codes in every app. The backend now accepts an optional `code_system` and still accepts old app codes. The wallet history response no longer returns the whole driver row. See `APP-DEVELOPER-BACKEND-FIXES.md` for what the app developer should change.
