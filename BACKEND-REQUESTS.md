# Backend changes requested for the Sonic Mover redesign

Audience: the backend developer. Each item says what to change, why the UI needs it, and what the app does until it ships. Source detail is in `PLAN.md` (section numbers in brackets). Priorities: **P0** the design is incomplete or unsafe without it, **P1** clearly better, **P2** nice to have.

Already done by the backend and no longer asked: pushes for approval, rejection, suspension, reinstatement and section verified (old A14). The route `GET /order/driver/get-route/:order_id` exists (old A15).

## P0

| # | Change | Why | App until then |
|---|---|---|---|
| C3 | Stop returning `verification_code` to the driver (pickup response and Firestore) | The 4-digit handover code is the proof the customer is present. If the mover can read it, the check means nothing. The UI assumes the mover never sees it. | The mover types the code the customer reads out. The leak stays. |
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
| A21 | `GET /driver/call-token` must accept a driver token | It reads a customer field, so it fails for drivers. |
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
