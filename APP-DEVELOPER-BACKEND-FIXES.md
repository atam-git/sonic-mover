# Driver app: what to change after the backend updates

Audience: the Flutter developer for the Sonic mover app (`front-end-driver`). Everything here is already live on the backend `updates` branch. Nothing below breaks the installed app. Each item says what the backend does now, and what the app should do to take advantage of it or to stay correct before the redesign starts.

Companion docs: `docs/DRIVER_APP_ADDITIONS.md` (full request and response shapes of the new endpoints) and the prototype repo's `APP-DEVELOPER-HANDOFF.md` (the UI work).

## 1. One bank code system: Flutterwave

Decision: every app uses Flutterwave bank codes. The vendor dashboard already does, through `GET /lookup/get-banks`.

What the backend does now:
- `POST /driver/add-bank-detail`, the bank update route, `POST /driver/bank-detail/resolve` and admin mover create accept an optional `code_system`: `"flutterwave"` or `"app"`.
- With `code_system: "flutterwave"`, `bank_code` is used exactly as sent. It is never translated through the old app list. This removes the clash where the same number means two banks (OPay is `120009` in the old app list and `100004` at Flutterwave).
- Without `code_system`, behaviour is unchanged. The installed app keeps working.
- `GET /driver/bank-detail` still returns what the client saved in `bank_code`. Do not rely on it being a Flutterwave code for accounts saved by the old app.

What the app should do:
1. Replace `lib/utils/constant/bank_constants.dart` with the list from `GET /lookup/get-banks`. The backend now keeps that list for 24 hours (and serves the last good copy if Flutterwave is down), so calling it on each screen open is fine. Cache it in the app for the session as well. Each item has `name` and `code`.
2. Send `bank_name` (the name from that list), `bank_code` (its code) and `code_system: "flutterwave"` when saving or resolving.
3. Use `POST /driver/bank-detail/resolve` to show the account holder name before the mover confirms. The bank is verified at once on save, so no "pending" state is needed.
4. Remove the hard-coded list once the Flutterwave list is in. Movers who saved a bank with the old app keep working: the backend still translates their old code when paying out.

## 2. Security fix, no app change

`GET /driver/wallet/history` used to return the whole driver record in each transaction (password hash, refresh token, social ids). It now returns only `id`, `public_id`, `first_name`, `last_name`. The app model `WalletTransactionModel` never read that object, so nothing breaks. **Do not start reading any driver field from wallet history.**

## 3. New endpoints and fields the app can use

All are additive. Shapes are in `DRIVER_APP_ADDITIONS.md`.

- `GET /driver/cancel-reasons`: the six cancel reasons with code, label, value and `needs_note`. Replace the hard-coded list.
- `GET /driver/vehicle-config`: vehicle types, required and optional fields per type, whether a licence is needed. Replace the hard-coded rules.
- `GET /driver/earning/series?range=week|14d|month|quarter|year`: daily earning totals (Lagos time) for the chart.
- `GET /driver/rides/cancelled`: cancelled rides list.
- `GET /driver/wallet/withdraw-config` and `GET /driver/wallet/withdrawals`: withdraw settings (see the additions doc for the fields) and the withdrawal history (also works for suspended movers).
- `POST /driver/bank-detail/resolve`: bank account name lookup (30 per 10 minutes per mover).
- `account-status` and `approval-seen` now include `steps`, `progress` and `review_eta_hours`. Build the verification checklist from `steps`.
- `verify-otp` now returns `data.session` (access and refresh token) so the app can sign the mover in right after the code, with no extra login call. It is `null` if the session could not be started; fall back to login.
- `select-method-register` and `resend-otp` return `otp: { length, expires_in_seconds }`. Use it for the number of boxes and the timer.
- Notifications: each row has `title`, `category` and `body`. The list has `unread_count`, optional `?page&limit` (newest first, with `meta`) and `?unread=true`. `PUT` notification read accepts an optional `notification_id` to mark one row; without it, all are marked.
- `earning-history` and `wallet/history` also accept the filter, `page`, `limit` and `type` as query string. A GET body is dropped by some proxies, so prefer the query string.

### Order detail, chat history and home summary

- `GET /driver/orders/:order_id`: one order, same shape as `GET /driver/active-order` plus `order_number`. Returns 404 `ORDER_NOT_FOUND` when the order is not this mover's. Use it when a push notification opens an order, and to restore the order screen after a restart.
- `GET /driver/orders/:order_id/chat?limit=50`: past messages, oldest first, as `data.messages[]` with `id`, `from` (`driver` or `user`), `message`, `created_at`. Maximum limit 200. Only the mover on the order can read it. Sending still uses `POST /driver/chat`.
- `GET /driver/home`: one call for the home screen. Returns `driver`, `account` (standing, sections and steps, as in account-status), `wallet.balance`, `today.earnings` and `today.deliveries` (Lagos day), `active_order` (null unless the account can go online) and `unread_notifications`. Works for suspended movers.

## 4. Behaviour changes to know about

- **OTP is 6 digits.** Error and hint text now says "6-digit". Remove any "5-digit" wording in the app.
- **Public transport:** NIN, NIN name and BVN are no longer required. Do not force those fields for this vehicle type. The BVN 11-digit rule still applies when a BVN is sent.
- **Truck:** plate number is optional. Seats are ignored.
- **Bank is verified on save.** The holder name comes from the bank lookup, not from the mover.
- **Identity** (personal info and documents) is verified by the Dojah webhook without an admin, unless an admin rejected it before. Vehicle and the face photo still need an admin.

## 5. Still not safe to change (needs an app release first)

Backend keeps the old behaviour for these. Do the app side first, then ask for the backend switch.
- Remove `verification_code` from the Firestore `orderRequest` document: the customer app and vendor dashboard read it.
- Enforce offer validation (C5), a minimum age of 18 (A11), default pagination on lists (A19), the Dojah endpoint swap (A12), hard block (A23), driver cancel on vendor orders (C9).

## 6. Not built yet

One-call complete delivery, and extra order fields. Decided to skip: the money path and order state machine stay as they are, and the current two calls work.
