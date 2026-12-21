# Sonic Mover App — UI/UX Redesign Plan

**Status:** plan v1, written before any build work
**Scope:** a from-scratch HTML/CSS/JavaScript prototype of the entire Sonic driver ("mover") app. No backend. Every flow of the Flutter app in `front-end-driver` is replicated, redesigned, and backed by realistic mock data shaped like the real API.
**Audience:** the product owner and the mobile developer who will later rebuild the approved design in Flutter.

---

## 0. How to read this document

1. Section 1 states what is wrong today and what is already good (we keep the good).
2. Section 2 sets the design principles every screen must obey.
3. Section 3 is the new information architecture.
4. Section 4 is the heart of the redesign: **verification**.
5. Section 5 lists every screen, one by one, with what it replaces, what it shows, and which backend fields feed it.
6. Section 6 lists **new backend APIs** the design needs (with priority).
7. Sections 7 to 11 cover the design system, prototype architecture, mock data and demo controls, build phases, and the acceptance checklist.

Every claim about the current app was read from the source in `front-end-driver/lib` and every claim about the backend was read from `sonic-back-end/src` and `sonic-back-end/docs`. File references are given so nothing here has to be taken on trust.

---

## 1. Audit of the current app

### 1.1 What the app already does well (carry these over)

| # | Keep | Where it lives today | How it carries into the prototype |
|---|---|---|---|
| 1 | Brand identity: DM Sans, orange `#F89520` as the main action colour, red `#ED1B24` for drop-off and danger | `utils/theme/custom_theme.dart` | Same typeface and the same two brand colours, rebuilt as design tokens with a proper neutral scale |
| 2 | Login with **email or phone** in one field; 11-digit Nigerian numbers are converted to international format | `login_screen.dart`, `phone_number_converter.dart` | One "Email or phone number" field, detected as the user types |
| 3 | Strong password rules (8+ chars, upper, lower, number, special) and alphabet-only names, 11-digit phone | `form_validation.dart` | Same rules, but shown as a live checklist instead of an error after submit |
| 4 | Choice of OTP channel (email or SMS), resend code, 6-digit code | `verify_account_screen.dart`, `verify_otp_screen.dart` | Kept, with a resend countdown and correct copy ("6-digit", the app says "five-digit" today) |
| 5 | Google and Apple sign-in | `social_login_buttons.dart` | Kept on welcome and login |
| 6 | Forgot password by emailed link that deep-links back to a reset screen, with an "invalid or expired link" state | `forget_password_*` | Kept, including the expired-link state |
| 7 | Auto-login from a stored token, 2-second splash | `splash_screen.dart` | Kept (shorter and animated) |
| 8 | Prominent **location disclosure** and **microphone disclosure** before the OS permission prompt (store-policy requirement) | `location_permission_disclosure.dart`, `microphone_permission_disclosure.dart` | Kept as full disclosure sheets with the same content, plus a "denied forever" recovery state |
| 9 | Account status wording comes from the backend `notice` (title, message, severity, blocking) and rejection reasons are shown verbatim | `account_status_screen.dart`, `DRIVER_APP_ACCOUNT_STATUS.md` | Kept as the single source of truth for verification copy; the UI never invents status text |
| 10 | Suspended mover can still reach notifications and read-only wallet, and sees support email and phone | `account_status_screen.dart` | Kept and made a dedicated, non-dismissible screen |
| 11 | Vehicle types CAR, BIKE, TRUCK, BICYCLE, PUBLIC_TRANSPORT, each with different required fields; searchable brand and model lists; bicycle skips plate and papers | `vehicle_details_*` | Kept exactly, rules preserved, presented as one adaptive form |
| 12 | Image intake: Camera / Files / Photos source picker, 75% quality and 1280 px cap, camera-permission recovery message | `*_photo_body.dart`, `id_confirmation_body.dart` | Kept; adds a live preview, retake, and quality tips |
| 13 | ID selfie has a **review step** (accept or retake) and a crop step before upload | `accept_id_confirmation_screen.dart` | Kept as a "Looks good?" review with crop guide |
| 14 | Searchable Nigerian bank list and account type | `bank_constants.dart`, `bank_details_form.dart` | Kept with the real bank list |
| 15 | Home is a **map with a draggable sheet**; online toggle at the top; upcoming and active deliveries as cards with pickup to drop-off timeline, fare in naira, ETA | `home_screen.dart`, `home_identity.dart` | Kept as the core mental model, with snap points instead of free drag |
| 16 | Delivery request actions: Accept, View details, **Counter-offer** (package only, never vendor), withdraw an accepted bid, decline | `delivery_details_buttons.dart`, `home_identity_upcoming_deliveries.dart` | Kept, with correct per-order-type rules |
| 17 | Delivery details content: pickup, drop-off, receiver name and phone with tap-to-call, vendor phone, description or itemised vendor list, fare, ETA | `delivery_details_body.dart` | Kept; adds the vendor item list the app never rendered |
| 18 | Status-driven primary button on the trip screen (Go to vendor / Arrived at pickup, Start trip, End trip) and **reason-required cancellation** | `navigating_order_details.dart`, `cancel_delivery_bottomsheet.dart` | Kept as a stepper with one clear next action |
| 19 | Confirm delivery = slide to confirm + 4-digit code + proof photo | `delivery_confirm_screen.dart` | Kept and made one atomic step |
| 20 | In-app chat and voice call with the customer, mic disclosure before first call | `delivery_chat_screen.dart`, `delivery_call_screen.dart` | Kept |
| 21 | Earnings: today / week / month tabs, trip payout list, wallet balance, withdrawal dialog | `earn_screen.dart`, `payment_screen.dart` | Kept and merged into one Money area |
| 22 | Ratings: average, 1–5 breakdown, reviews, rides history with filter and pagination | `rating_screen.dart` | Kept |
| 23 | Notifications list, mark all read, delete | `notification_screen.dart` | Kept, with type icons and deep links |
| 24 | Destructive actions confirm with explicit consequence text (logout, delete account) | `settings_buttons*.dart` | Kept; delete account gets a typed confirmation |
| 25 | Profile photo is **locked after the identity check** (it comes from the check) | backend `edit-driver.controller.ts` | Kept and explained in the UI instead of failing silently |
| 26 | Forced app-update check | `app_update_service.dart` | Kept as an update sheet (soft and hard variants) |
| 27 | Terms and Privacy links | `registration_footer.dart` | Moved to signup where consent belongs |

### 1.2 What is wrong today

**Verification (the main complaint).** Verified by reading `registration_screen.dart`, `registration_button.dart`, `registration_footer.dart`, `home_complete_registration.dart`, `home_kyc_retry_banner.dart`, `home_account_banner.dart`, `account_status_screen.dart`:

1. **Three different banners** can appear on Home for one idea ("your account is not ready"): the "Information / Close / Register" card, the "Retry KYC" card, and the backend account banner. Each has its own look and its own logic.
2. **The checklist contradicts itself.** It lists "KYC Verification" first, but every step except Vehicle is disabled until the vehicle is done (`isDisabled = !vehicleDone && !isVehicleStep`). The first item is therefore locked, with no explanation.
3. **Why vehicle comes first is never told.** It is because the vehicle type decides which identity widget runs (licence needed or not).
4. **"KYC Verification" opens a blank spinner, then a full-screen third-party webview** (Dojah) with no preparation: no list of what to have ready, no time estimate.
5. **A checkmark means "submitted", not "verified".** The backend has four states (verified, pending, rejected, not_submitted). The checklist shows one.
6. **Rejections are not shown where you fix them.** The account status screen shows the admin's reason, but its "Fix and resubmit" button opens the generic checklist for *every* section (`AccountStatusService.fixRoute`), not the section that failed.
7. **The footer button says "Done" while the text beside it says "By tapping Submit".** Nothing is submitted by it.
8. **Registration and Edit are separate screen trees**: 4 register screens + 4 update screens + 2 hubs for vehicle alone, plus duplicated bank and document screens.
9. **The vehicle type picker is a `CarouselView`**, which hides the options off-screen.
10. **The backend already supports an "approved" pop-up** (`approval.show_modal`, `POST /driver/account-status/approval-seen`) that the app does not use, so the mover is never told they are approved.
11. **Going online while blocked** is controlled by `can_go_online` but there is no explanation sheet.
12. Terminology is mixed: "KYC", "ID confirmation", "documents", "personal info", "registration", "driver", "mover".

**Wider problems.**

- Home: a different hack for each state (loading, empty, complete, incomplete); the sheet drags freely with no snap.
- Bottom nav: "Rides Request" is the home tab; Earnings and Rating are *pushed routes that re-draw their own bottom bar*; Settings is a fourth full page. "Customer Reviews" in Settings opens the same Rating route as the tab.
- Settings: two near-identical button lists (`settings_buttons.dart`, `settings_buttons_update.dart`); wrong icons (location pin for Reviews and Bank); "Help & FAQs" opens a privacy-contact URL.
- Verify method screen button says **"Create an account"** (should be "Send code"); OTP screen says "five-digit" for six boxes.
- After OTP success the app waits 2 seconds, then sends the mover to **Login** to type credentials again.
- Counter-offer is a modal dialog with a price spinner and no guidance on a sensible range.
- Withdrawal dialog labels a field "Account Number" while the code comment says it is "actually the full phone number".
- Trip screen: "Passenger is waiting for you" for parcels; labels say "Package delivered" for vendor orders (documented in `VENDOR_DELIVERY_DRIVER_APP.md`, known issues 3, 4, 9).
- Vendor flow blockers listed by backend docs: no vendor-handover waiting state, vendor items not rendered, vendor phone not actionable, no self-cancel after accept (explained nowhere).

### 1.3 What the backend adds that the app never uses (opportunities)

| Backend capability | Source | Design use |
|---|---|---|
| `account_status.standing`, `sections[]` with `status`, `reason`, `rejected_at`, `notice`, `support` | `driver-account.ts` | Drives the whole Verification Center |
| `approval.show_modal` + `approval-seen` | `account-status.controller.ts` | "You are verified" celebration, shown once |
| `kyc_needs_retry` in `/me` | `driver.controller.ts` | One consistent "Retry identity check" action |
| `photo_locked` on profile edit | `edit-driver.controller.ts` | Explain why the photo cannot change |
| Editing name, date of birth or photo on a verified account sends personal info back to review | `edit-driver.controller.ts` | Warn before saving |
| Changing bank account number, bank code or holder name resets bank verification | `DRIVER_APP_ACCOUNT_STATUS.md` §6 | Warn before saving; explain withdrawals pause |
| Rejection takes the mover offline immediately | same | Show an "offline because…" state, not a silent toggle flip |
| `DRIVER_NOT_VERIFIED` with `missing_steps`, `ACCOUNT_SUSPENDED` | package doc | Explain-why sheet on the online toggle |
| Counter-offer only for PACKAGE; VENDOR is first-accept-wins | `VENDOR_DELIVERY_DRIVER_APP.md` | Different request cards per order type |
| Vendor flow has two confirmations (vendor handover, customer code) | same | Dedicated "waiting for vendor to hand over" step |
| Earnings: driver gets `delivery_fee` only, never the service fee | `PACKAGE_DELIVERY_DRIVER_APP.md` | Honest fare breakdown |
| Notification types `ACCOUNT_REJECTED`, `SECTION_VERIFIED`, `ACCOUNT_APPROVED`, `ACCOUNT_SUSPENDED`, `ACCOUNT_REINSTATED`, `ORDER_STATUS_UPDATE`, `ORDER_PAID` | docs | Typed notification rows with deep links |

---

## 2. Design principles (every screen is checked against these)

1. **One next action.** Each screen has one obvious primary button. Everything else is quieter.
2. **Say why.** Anything locked, disabled or blocked states the reason in plain words and offers the fix.
3. **One source of truth per idea.** Verification state appears in one component (the Status Card) and one place to act (the Verification Center). No parallel banners.
4. **Show the real states.** Loading (skeleton), empty, error with retry, offline, success. No blank screens, no spinner-only screens.
5. **Never lose work.** Forms autosave a draft; leaving a form with changes asks first.
6. **Thumb-first.** Primary actions sit in the bottom thumb zone; touch targets are at least 48 px; sheets instead of dialogs for choices.
7. **Honest wording.** Submitted is "Under review", never "Verified". Backend wording is shown as is.
8. **Same words everywhere.** The product says **mover** (the backend, emails and onboarding already do). "Identity check" replaces "KYC". "Selfie with your ID" replaces "ID confirmation".
9. **Glanceable while riding.** Trip screens use large type, high contrast, and few controls; no data entry while moving except the 4-digit code at the end.
10. **Accessible.** Contrast AA, visible focus, labels on every input, `aria-live` for toasts and errors, reduced-motion respected, text scales.
11. **Fast.** No framework, no build step; transitions under 250 ms; skeletons instead of spinners.

---

## 3. Information architecture

### 3.1 Navigation

Bottom bar (four tabs, one shell, never re-drawn per page):

| Tab | Contents | Replaces |
|---|---|---|
| **Home** | Map, online toggle, Status Card, requests and active trip sheet | Rides Request |
| **Money** | Balance, withdraw, earnings summary, trip payouts, payout history | Earnings tab + Payments page |
| **Activity** | Trip history, ratings, reviews | Rating tab + Customer Reviews + rides history |
| **Account** | Profile, verification center, vehicle, bank, notifications, settings, help | Settings |

Notifications get a bell on Home and Account with an unread badge (needs `unread-count`, see §6). Trip, chat, call, verification steps and detail pages are full-screen pages above the tab bar.

### 3.2 Route map

```
/welcome                 onboarding + sign in / create account
/signup  /verify-method  /verify-otp  /signup-success
/login   /forgot  /forgot-sent  /reset?token=
/permissions/location    /permissions/mic    (sheets, reachable from anywhere)

/home                    map + sheet (states: offline, online-idle, request, active trip)
/home/request/:id        request details (+ counter-offer sheet)
/trip/:id                trip stepper (go to pickup, at pickup, waiting vendor, to drop-off)
/trip/:id/chat  /trip/:id/call
/trip/:id/complete       code + proof, atomic
/trip/:id/done           earnings receipt + rate customer

/verify                  Verification Center (the single hub)
/verify/vehicle          one adaptive form (new + edit)
/verify/identity         explainer, then (simulated) Dojah, then result
/verify/selfie           guide, capture, review, submit
/verify/bank             form with name lookup
/verify/review           "under review" waiting screen
/verify/suspended        suspended screen (non-dismissible)

/money                   balance + summary + payouts
/money/withdraw          withdraw flow (amount, confirm, status)
/money/transaction/:id

/activity                trips | ratings tabs
/activity/trip/:id       trip receipt

/account                 menu
/account/profile         edit profile (photo lock rules)
/account/vehicle         manage vehicle (opens /verify/vehicle in edit mode)
/account/bank            manage bank (opens /verify/bank in edit mode)
/account/notifications
/account/settings        navigation app, sounds, language, permissions status
/account/help            support contacts, FAQs, report a problem
/account/delete          delete account (typed confirmation)
```

---

## 4. Verification redesign (the centrepiece)

### 4.1 Mental model

The backend has five sections. The mover sees **four steps**, because personal information and documents both come from one identity check:

| Step shown to mover | Backend section(s) | Notes |
|---|---|---|
| 1. **Your vehicle** | `vehicle` | First, because the vehicle type decides what the identity check asks for |
| 2. **Identity check** | `personal_info` + `documents` | Runs Dojah (NIN, BVN, licence if required, face match). Fills name, birth date, photo |
| 3. **Selfie with your ID** | `id_confirmation` | Photo of face holding the ID card |
| 4. **Bank account** | `bank_account` | Where withdrawals go; verified by account-name lookup |

A step's state is derived: if either of two backend sections is rejected, the step is **Needs fixing**; if either is pending, **Under review**; both verified, **Verified**.

### 4.2 The five states (one visual language everywhere)

| State | Colour and icon | Card shows | Primary action |
|---|---|---|---|
| Locked | Grey, lock | Reason ("Choose your vehicle first") | None; tapping explains |
| Not started | Neutral, empty circle | One-line what and how long | Start |
| In progress | Orange, half circle | "Draft saved" | Continue |
| Under review | Blue, hourglass | "Submitted 2 h ago" | View (read only) |
| Verified | Green, check | Summary (e.g. "Toyota Corolla, ABC-123-XY") | Edit (with warning) |
| Needs fixing | Red, alert | **Admin's reason, verbatim**, when flagged | Fix now (opens that exact step, reason pinned on top) |

### 4.3 Verification Center (`/verify`)

- **Header:** progress ring "2 of 4 verified" and the backend `notice.title` and `notice.message` as the subtitle.
- **Step list:** four cards in dependency order with the states above. Dependency shown as a thin connector line.
- **Footer note:** "Reviews usually take about 24 hours" (see API §6, needs an estimate field).
- **Support:** "Need help?" opens the support sheet (backend `support.email` and `support.phone`).
- Pull to refresh (`GET /driver/account-status`).
- This screen replaces: the registration checklist, the account status screen, the KYC retry banner and the "Information" card.

### 4.4 The Status Card on Home (replaces three banners)

One slim card pinned under the online toggle, shown only when `standing` is not `active`:

| standing | Card | Tap |
|---|---|---|
| `setup_incomplete` | "Finish setup · 2 of 4 done" with progress bar | Verification Center |
| `pending_review` | "We're reviewing your details" (blue) | Review screen |
| `action_required` | "Action needed: Vehicle" (amber, **not dismissible**) | Opens the failed step directly |
| `suspended` | Full-screen takeover instead of a card | Suspended screen |
| `active` | Nothing | n/a |

### 4.5 Going online when blocked

The online toggle never silently refuses. If `can_go_online` is false, tapping it opens an **Explain sheet**: the reason (from `notice`), the list of incomplete sections (`missing_steps`), and one button that goes to the exact step. When the backend forces the mover offline (rejection or suspension), a toast explains why on next open.

### 4.6 Step by step

**Step 1: Vehicle (`/verify/vehicle`)**
- One page, five sections that appear as the type is chosen: Type, Details, Plate and seats, Photo, Registration certificate.
- Type is a **visible grid** of five cards (no carousel): Car, Bike, Truck, Bicycle, Public transport.
- Rules preserved from the app: Bicycle needs details (colour required, brand and model optional, no model year) and a photo, nothing else; Public transport needs NIN, name on NIN, BVN only; Bike uses bike brand and model lists, plate but no seats; Car and Truck need brand, model, year, colour, plate, seats, photo, certificate (PDF, JPG or PNG).
- Sticky bottom bar shows "3 of 5 sections done" and the Save button; it enables only when valid.
- Edit mode (reached from Account) uses the same page, prefilled, with a banner explaining what happens after saving.
- Draft autosave; leaving with changes asks to keep or discard.

**Step 2: Identity check (`/verify/identity`)**
1. **Explainer page:** what you need (NIN, BVN, driver's licence unless bicycle or public transport, a well-lit face), time (about 3 minutes), why we ask, privacy note. Button: "Start identity check".
2. **Provider screen:** in the prototype this is a faithful simulated provider flow (document, face scan, result) so the handoff is designed, including a visible "You are now in our verification partner" header so the change of look is expected.
3. **Result:** *Submitted for review* (never "Verified", see backend §6.1); *Could not complete* (retry, with the reason class); *Cancelled* (resume).
4. Retry state uses `kyc_needs_retry` and the rejection reason.

**Step 3: Selfie with your ID (`/verify/selfie`)**
- Guide page with a labelled illustration and four rules (face and card both visible, good light, no sunglasses, card readable).
- Capture or upload, then a **review page** with accept or retake, then upload progress.
- If rejected: reason pinned above the guide, previous photo shown small.

**Step 4: Bank account (`/verify/bank`)**
- Fields: Bank (searchable), Account number (10 digits), Account type, **Account name resolved live** after the number and bank are valid ("Is this you? ADEBAYO O.").
- Name mismatch with the identity name shows a clear message.
- Edit mode warns: "Changing these details sends them for review. Withdrawals pause until approved."

**Under review screen (`/verify/review`)**
- Timeline: Submitted, In review, Decision; what happens next; notification opt-in; the mover can still browse Money and Activity.

**Approval celebration**
- First open after `approval.show_modal` is true: a full-screen "You are verified" moment, then one button "Go online". Dismiss calls `approval-seen`.

**Suspended screen**
- Non-dismissible. Shows reason, date, support call and email buttons (copy buttons too), links to Notifications and read-only Money. No other navigation. No "go online".

**Rejection handling**
- Push `ACCOUNT_REJECTED` or `SECTION_VERIFIED` refreshes status. Rejection deep-links to the failed step. When several are rejected they are listed in order, each with its own reason.

### 4.7 Messages that must be written well

All of these are tested in the prototype with all variants: setup needed, submitted, partially verified, rejected (reason present, reason absent: "Please review and resubmit"), approved, suspended (reason present or absent), retry identity, bank changed warning, name change warning, photo locked.

---

## 5. Screen inventory

Legend: **Mock** = built on mock data matching the existing API shape. **New API** = needs the endpoint in §6.

### 5.1 Entry and auth

| Screen | Replaces | Content and rules | Data |
|---|---|---|---|
| Splash | `splash_screen` / `intro` | Logo, 1.2 s, token check, auto-login | Mock |
| Welcome | `on_board` | 3-slide value pitch (earn, flexible, verified safe), Create account, Sign in, Google, Apple | Mock |
| Create account | `signup_screen` | First, last, email, phone (11 digit), password with live rules, confirm, terms and privacy consent | `POST /auth-driver/initial-register` |
| Verify method | `verify_account_screen` | Email or SMS cards showing the masked destination, button "Send code" | `select-method-register` |
| Enter code | `verify_otp_screen` | 6 boxes with paste and auto-advance, countdown, resend, wrong code state, change method | `verify-otp`, `resend-otp` |
| Success | `success_verify_screen` | Celebrate, then continue **straight into setup** (needs auto sign-in, §6) | New API |
| Sign in | `login_screen` | Email or phone, password with show/hide, Forgot, social, error banner on bad credentials | `login` |
| Forgot / sent / reset | `forget_password_*` | Email, confirmation with resend and "open email app", reset with rules, expired-link state | `reset-password-request`, `reset-password` |
| Session expired | n/a | Sheet when refresh fails, returns to sign in | `refresh-token` |
| App update | `app_update_service` | Soft (dismissible) and hard (blocking) variants | Mock |

### 5.2 Home and requests

| Screen | Content | Notes |
|---|---|---|
| Home (offline) | Map, large "Go online" toggle, today summary peek, Status Card | Explain sheet if blocked |
| Home (online, waiting) | Pulsing "Looking for requests", online time today, demand hint (§6) | Heat zones only in prototype |
| Request card | Type chip (Parcel or Vendor), fare in naira, pickup to drop-off timeline, distance and ETA, **auto-expire timer**, Accept, Details, Decline | Counter-offer shown only for Parcel |
| Request details | Map preview, pickup, drop-off, receiver, description or item list, fare breakdown, ETA | Matches `OrderModel` fields |
| Counter-offer sheet | Stepper with min, max, suggested; plain-words consequence ("customer chooses"); cannot exceed bounds | Bounds need API §6 |
| Waiting for customer | After a parcel bid: "Waiting for customer to choose" with your offer, Withdraw | `driver-cancel-accept` |
| Request taken | "Another mover took this" state for first-accept-wins (`ORDER_ALREADY_TAKEN`) | Handled |
| Active trip card | Replaces the request card when assigned, one button "Continue trip" | |

### 5.3 Trip

| Screen | Content | Notes |
|---|---|---|
| Trip: to pickup | Map with route, big ETA, address, call and chat buttons, Open in Maps, Arrived | Vendor: phone tap-to-call |
| Trip: at pickup (parcel) | "Confirm pickup", item description | `PUT /driver/orders/:id/pickup` |
| Trip: waiting for vendor | Waiting state until vendor confirms handover (`vendor_confirmed_pickup_at`) | Needs API §6 field |
| Trip: to drop-off | Route, customer name and call, "Arrived at drop-off" | `next-status` to IN_TRANSIT |
| Complete delivery | **One screen:** 4-digit code, proof photo, "Complete delivery" | Atomic API §6 |
| Delivery done | Earnings earned, receipt, rate customer, back home | |
| Cancel trip | Reason sheet with the six existing reasons, optional note, consequence text; vendor orders explain "ask the vendor to report a no-show" | Reasons from API §6 |
| Chat | Bubbles, quick replies ("I'm outside", "Running 5 min late"), unread state | |
| Voice call | Mic disclosure first, ringing, connected, mute, speaker, end | |
| Customer cancelled | Full-screen interrupt returning home | |

### 5.4 Money

| Screen | Content |
|---|---|
| Money overview | Available balance, Withdraw, week bar chart, today / week / month toggle, earnings totals (trips, hours online), trip payouts list |
| Payout detail | Order, pickup to drop-off, fare, tip, bonus, status |
| Withdraw | Amount with quick chips, destination = **saved verified bank** (account name shown), fee and arrival time, confirm with PIN or OTP, then status tracker (Processing, Sent, Failed with reason) |
| Withdrawal history | List with statuses |
| Blocked states | No bank saved, bank under review, suspended (read only), zero balance |

### 5.5 Activity

Trips list with filters (Today, This week, This month, All) and infinite scroll; trip receipt; ratings summary with 1–5 breakdown; review cards with customer name, stars, comment, trip route; empty and loading states.

### 5.6 Account

Account menu groups: **Verification** (with the Status Card), **Profile**, **Vehicle**, **Bank**, **Notifications**, **Settings**, **Help**, **Log out**, **Delete account**.

- Profile: photo (locked after identity check, with explanation), name, date of birth, email (read only, "contact support to change"), phone; warning when changing identity fields on a verified account.
- Notifications: grouped by day, typed icons (account, trip, payment), tap deep-links, mark all read, swipe to delete.
- Settings: navigation app (Google Maps, Waze), sounds, language (English), permission status for location and microphone with fix buttons, app version.
- Help: support call and email, FAQs (accordion), report a problem.
- Delete account: lists what is lost, pending balance check, typed "DELETE" confirmation.

### 5.7 Cross-cutting components

Toast, confirm dialog, bottom sheet, skeleton, empty state, error with retry, offline bar ("You're offline. Showing saved data."), photo source sheet, searchable select sheet, OTP input, stepper input, slide-to-confirm, status chip, progress ring, avatar with rating, naira formatter, relative time, pull to refresh.

---

## 6. Recommended backend changes

Priorities: **P0** the design is not complete without it; **P1** noticeably better; **P2** nice to have. Existing endpoints that already work are listed in §5; these are additions.

### 6.1 Verification and account

| # | Priority | Endpoint | Why | Shape |
|---|---|---|---|---|
| A1 | P0 | `GET /driver/verification` (or extend `/account-status`) | The app maps sections to steps and guesses ordering, CTA and copy. Let the backend own it | `steps[]`: `key`, `label`, `status`, `reason`, `submitted_at`, `reviewed_at`, `depends_on`, `locked_reason`, `can_edit`, `edit_warning`, `eta_hours`; plus `progress {done,total}` |
| A2 | P0 | Structured rejection | Free text cannot highlight the failing field | Add `reason_code` and `fields[]` (e.g. `["plate_number"]`) to each rejected section; admin picks from a short list or free text |
| A3 | P0 | `POST /driver/kyc/session` | Dojah widget IDs and metadata are hard-coded in two app files; changing them needs an app release | Returns `{ widget_id, reference_id, metadata, expires_at }` chosen by vehicle type |
| A4 | P1 | Auto sign-in after OTP | Mover verifies, then must retype credentials | `verify-otp` response includes `accessToken` and `refreshToken` |
| A5 | P1 | OTP metadata | Countdown and attempts are guessed | `verify-method` and `resend` return `expires_in`, `resend_after`, `attempts_left` |
| A6 | P1 | `GET /driver/vehicle-config` | Types, required fields and file rules are hard-coded in the app | `types[]` with `required_fields`, `needs_plate`, `needs_certificate`, `needs_identity_licence`, `year_range`; brands and models endpoints already exist |
| A7 | P1 | Review estimate | The app cannot say how long review takes | `eta_hours` per section, `queue_position` optional |
| A8 | P2 | Pre-check for selfie | Catch blurry or no-face photos before the admin does | `POST /driver/id-confirmation/precheck` returns `{ ok, issues[] }` using the existing `/document/analysis` ideas |

### 6.2 Bank and money

| # | Priority | Endpoint | Why |
|---|---|---|---|
| B1 | P0 | `POST /driver/bank-detail/resolve` `{ account_number, bank_code }` returns `{ account_name }` | Live "Is this you?" check before saving (the backend already does a lookup on save) |
| B2 | P0 | `GET /driver/banks` | Bank list is hard-coded in `bank_constants.dart` |
| B3 | P0 | Withdraw to saved bank | Today the dialog asks for account number again. `POST /driver/wallet/withdraw { amount, narration }` uses the verified saved account |
| B4 | P1 | `GET /driver/wallet/withdraw-config` | Min, max, fee, daily limit, arrival time, so the UI can validate and explain |
| B5 | P1 | `GET /driver/wallet/withdrawals` and `/:id` | Status tracker (processing, sent, failed with reason) |
| B6 | P1 | Withdrawal confirmation (PIN or OTP) | Protects money; `POST /driver/wallet/withdraw/confirm` |
| B7 | P1 | `GET /driver/earning-history?filter=` as **query** | The controller reads a GET body (documented known issue 5); proxies drop it |
| B8 | P1 | `GET /driver/earning/series?range=week` | Daily totals for the chart; avoids client-side summing |

### 6.3 Orders and trips

| # | Priority | Endpoint or field | Why |
|---|---|---|---|
| C1 | P0 | `PUT /order/complete` (multipart: code + proof) | Today two separate requests; proof can succeed while delivery fails, or the reverse |
| C2 | P0 | `GET /driver/active-order` extended | Add sender pickup address and coordinates, vendor coordinates, `items[]`, `vendor_confirmed_pickup_at`, `order_type`, `fare_breakdown`, `expires_at` for requests (documented gaps 3, 4, 6) |
| C3 | P0 | Stop returning `verification_code` to the driver | Documented known issue 10: the code is exposed in the pickup response and Firestore, defeating the handover check. UI is designed assuming the mover **never sees** the code |
| C4 | P1 | `GET /driver/cancel-reasons` | The six reasons are hard-coded; allow edits and per-order-type lists |
| C5 | P1 | Counter-offer bounds on the request | `min_offer`, `max_offer`, `suggested_offer` so the stepper cannot send nonsense; validate on server (`offer` is currently unchecked) |
| C6 | P1 | `GET /driver/orders/:id` | Order details currently come only from Firestore |
| C7 | P1 | Request expiry | `expires_at` so cards show a countdown and disappear on time |
| C8 | P2 | `POST /driver/orders/:id/arrived` | Lets the customer see "mover arrived", and lets the app time pickup waits |
| C9 | P2 | Driver self-cancel for vendor statuses | Documented known issue 7: nothing is available after accept |

### 6.4 Notifications, home, settings

| # | Priority | Endpoint | Why |
|---|---|---|---|
| D1 | P1 | `GET /driver/home` | One call: account status, online state, active order, today totals, unread count |
| D2 | P1 | `GET /driver/notification/unread-count`, pagination, `category`, `deeplink` field | Badge and tap-through |
| D3 | P2 | `PUT /driver/settings` | Navigation app, sounds, language synced across devices |
| D4 | P2 | `GET /support/faqs` | The FAQ link currently opens a privacy URL |
| D5 | P2 | `GET /driver/demand-zones` | Hint where requests are likely (heat zones on the map) |

---

## 7. Design system

### 7.1 Tokens

**Design direction (updated after reviewing the "Sonic driver check" reference).** The look follows the newer Sonic brand language from `sonic-driver-check`: confident red, poster-style moments, warm neutrals, pill buttons, big rounded cards and playful but fast motion. The earlier orange-led palette is replaced.

- **Type:** Archivo (italic, weight 900, stretched to 115-125%) for headlines. Fraunces italic 600 for the small serif line above a headline ("you're", "almost"). Inter for everything else. Scale 12 / 14 / 16 / 18 / 22 / 30 / 44. Tabular numbers for money and timers.
- **Colour:**
  - Sonic red `#ED1B24` (primary action, hero ground), deep red `#A9131A`, dark red `#5E0A0E`
  - Success green `#12B76A` (dark `#0A8F52`) for verified, orange `#F5A524` for review, warnings and sparkles
  - Ink `#17110F` / `#1B1112`, muted `#6E625E`, line `#EDE5E2`, field `#F7F3F1`, card `#FFFFFF`, blush `#FFF0EE`
  - Moods: each screen sits on one ground. **red** (start, default), **deep** (in progress), **ink** (checking, in review), **cream** (needs action). Hero text and logo flip with the mood.
- **Shape:** 32 px cards and sheets, 18 px fields, fully round buttons, 12-point starburst and scalloped seal as the signature shapes.
- **Space:** 4 px base, scale 4, 8, 12, 16, 20, 24, 32, 48.
- **Motion:** spring ease `cubic-bezier(.2,.9,.25,1.15)` for pops, `cubic-bezier(.16,1,.3,1)` for slides, 450 ms height morph between steps, confetti on approval, ripple on buttons. Reduced-motion removes all of it.
- **Touch:** 48 px minimum targets; 58 px primary buttons.
- **Map:** soft grey land, white roads, route in Sonic red.
- **Assets reused from the reference:** `logo-white/color/dark.png`, `mark-white/color.png`, `bike.png`, `scooter.png`, `truck.png`.

Carried over from the reference: floating-label fields with a green tick, the animated checking list, the poster result card for "verified / in review / needs action", the vertical timeline for review progress, the segmented vehicle picker with a sliding pill, and the Nigerian-English tone ("Oya, you are good to go").

### 7.2 Component list

Buttons (primary, secondary, ghost, danger, loading state), input (label, helper, error, prefix, suffix, password toggle), select sheet with search, OTP, stepper, segmented control, chip, status chip, progress ring and bar, list row, card, sheet, dialog, toast, skeleton, empty state, avatar, rating stars, slide-to-confirm, timeline (pickup to drop-off), map, bottom tab bar, top bar, stepper dots.

### 7.3 Copy rules

- Sentence case. Verbs on buttons ("Send code", "Complete delivery").
- Money as `₦12,500`. Times relative within a day, absolute after.
- Errors say what happened and what to do. Never expose raw server text.
- "Mover", not "driver", in all user-facing text.

---

## 8. Prototype architecture

**Stack:** plain HTML, CSS and JavaScript (ES modules). No build step. Opens by double-clicking `index.html`, or through any static server.

```
sonic-mover-redesign/
├─ PLAN.md                  this document
├─ index.html               shell: phone frame, app root, demo panel
├─ css/
│  ├─ tokens.css            colour, type, space, radius, motion variables
│  ├─ base.css              reset, typography, utilities, focus styles
│  ├─ components.css        buttons, inputs, sheets, toasts, chips, cards…
│  └─ screens.css           per-screen layout
├─ js/
│  ├─ main.js               boot, routing table, global listeners
│  ├─ router.js             hash router, history stack, slide transitions
│  ├─ store.js              state + persistence (localStorage) + subscribe
│  ├─ api.js                mock API with latency and failure injection
│  ├─ mock-data.js          account states, orders, earnings, banks, brands…
│  ├─ ui.js                 sheet, dialog, toast, select, otp, stepper, slide
│  ├─ icons.js              inline SVG icon set
│  ├─ map.js                stylised SVG map with route and moving marker
│  ├─ format.js             naira, dates, masks
│  └─ screens/
│     ├─ welcome.js  auth.js  home.js  request.js  trip.js
│     ├─ verify.js (hub)  vehicle.js  identity.js  selfie.js  bank.js  status.js
│     ├─ money.js  activity.js  account.js  notifications.js  help.js
└─ assets/
   ├─ fonts/                DM Sans (copied from the app)
   └─ img/                  logo, illustrations (SVG)
```

- **Routing:** hash routes from §3.2 with a navigation stack so Back behaves like a phone (slide left, slide right).
- **State:** one store; every screen renders from state and subscribes to changes; all mutations go through `api.js` so latency, errors and offline behave realistically.
- **Persistence:** session, drafts, scenario, and the last route are stored so a refresh resumes where you were.
- **Responsive:** on a desktop browser the app sits inside a 390×844 phone frame with the demo panel beside it; on a real phone viewport it fills the screen.
- **Accessibility:** semantic elements, labelled inputs, focus management on route change, live regions for toast and form errors.

---

## 9. Mock data and the demo control panel

The mock API returns payloads shaped like the real backend (`account_status`, `registration_status`, `earning`, `wallet`, `rides`, `rating`, `notification`, order documents), so the Flutter team can diff the prototype against real responses.

**Demo panel** (outside the phone, collapsible) lets reviewers jump to any state without clicking through:

| Control | Options |
|---|---|
| Account standing | Setup incomplete, Pending review, Action required (pick section and reason), Active, Active with approval pop-up, Suspended |
| Vehicle type | Car, Bike, Truck, Bicycle, Public transport |
| Order | None, Parcel request, Vendor request, Active parcel trip, Active vendor trip |
| Network | Online, Slow, Offline, Server error on next call |
| Permissions | Location granted or denied, Mic granted or denied |
| App | Update available (soft), update required (hard) |
| Data | Empty wallet, rich wallet, no notifications, many trips |
| Reset | Clear everything |

---

## 10. Build phases

Each phase ends with a self-review against §11 before the next begins.

| Phase | Deliverable | Output check |
|---|---|---|
| P0 Foundations | Tokens, base and component CSS, icon set, router, store, mock API, UI kit page | Component gallery renders; keyboard and focus work |
| P1 Entry and auth | Splash, welcome, signup, verify method, OTP, success, login, forgot, reset, permission sheets, update sheet | Every field validates; every error state reachable |
| P2 Verification | Hub, Status Card, vehicle, identity, selfie, bank, review, approval, suspended, explain sheet | Every state in §4.2 reachable from the demo panel |
| P3 Home and orders | Map, toggle, requests, details, counter-offer, bid waiting, accept race, active card | Parcel and vendor rules differ correctly |
| P4 Trip | Full stepper, vendor handover wait, chat, call, cancel, complete, receipt, rating | End-to-end trip works for both order types |
| P5 Money and activity | Overview, chart, withdraw flow, history, trips, ratings | Empty, loading, error states present |
| P6 Account | Menu, profile with lock rules, notifications, settings, help, delete | Warnings match backend rules |
| P7 Polish and QA | Motion, skeletons, offline, a11y pass, copy pass, cross-viewport test | Acceptance checklist complete |

---

## 11. Acceptance checklist

A screen is done only when all of these are true.

- [ ] Has loading, empty, error and offline states
- [ ] Exactly one primary action
- [ ] Every disabled control explains why
- [ ] Every form validates inline and keeps typed data on error
- [ ] Keyboard reachable, visible focus, labels present
- [ ] Contrast AA, touch targets at least 48 px
- [ ] Copy follows §7.3, uses "mover" and "identity check"
- [ ] Money and dates formatted consistently
- [ ] Back button behaviour correct and never loses unsaved work silently
- [ ] Works at 360, 390 and 430 px widths and inside the desktop frame
- [ ] Backend field sources noted in code comments
- [ ] Verified in a real browser (click-through, screenshots)

---

## 12. Open questions for the product owner

These do not block the build; the prototype uses the default shown.

1. **Name:** the prototype says "Sonic Mover" and "mover" everywhere (matches backend and emails). Confirm.
2. **Withdrawal protection:** the prototype uses a 4-digit PIN confirmation (B6). Confirm PIN vs OTP.
3. **Review time promise:** the prototype shows "about 24 hours" as a placeholder (A7). Confirm the real number.
4. **Demand zones and request countdown** (D5, C7) are shown in the prototype. Remove if not planned.
5. **Languages:** English only for now.

---

## 13. Friction audit: what the redesign removes

Rule: ask for nothing the identity check, the backend or the device already knows. Every item below is **cut** from the prototype. Evidence is from `front-end-driver/lib` and `sonic-back-end`.

| # | Cut | Why it is safe |
|---|-----|----------------|
| 1 | **NIN text field** and its `verify-nin` lookup | The Dojah identity check already reads the ID. The old form is a second, parallel check (`document_verification_form.dart`, `profile_bloc.dart`). |
| 2 | **BVN text field** and its `verify-bvn` lookup | Same reason. Also a sensitive number the mover should not have to type. |
| 3 | **Driver's licence upload** inside the old documents form | Dojah offers licence, NIN, passport and voter card in one widget. |
| 4 | **Personal info as its own step** | Name, email and phone come from signup. Date of birth and ID details come from the ID itself. Backend still tracks `personal_info` and `documents` as two sections. The app shows them as **one** step ("Verify your identity"). |
| 5 | ~~Profile photo upload~~ **Kept.** | The latest app still collects a profile photo in personal info (with local quality checks), and the backend locks it after KYC. The prototype keeps it, inside the identity step. A9 stays as an optional proposal: reuse the selfie so the mover takes one photo less. |
| 6 | **Three vehicle photos** | `POST /driver/add-vehicle` takes **one** `vehicle_image`. Prototype asks for one (none for public transport). |
| 7 | **Seat count as a required field** | Optional in the backend. Shown as optional, for cars only. Brand, model, year and colour stay, because the app and backend require them for car, bike and truck. |
| 8 | **Duplicate register and update screen trees** | One screen per step, prefilled when editing. |
| 9 | **"Account verified" success screen, then log in again** after OTP | Signup continues straight into the app, already signed in. |
| 10 | **Typing the bank account holder name** | Resolved from the account number (API B1). Mover only picks bank and types 10 digits. |
| 11 | **Three banners about the same account state** | One status card. |
| 12 | **Permission pop-ups at launch** | Location is asked when going online. Notifications are asked after the first request is accepted. |
| 13 | **Next / Skip gating footer** on registration | The hub shows state and the single next action. |

Kept on purpose: vehicle **certificate** (required except for bicycle and public transport), plate number (car, bike, truck), vehicle type (decides the identity widget), brand, model, year and colour (car, bike, truck), terms checkbox (legal), one OTP.

New backend asks from this audit:
- **A9 (optional)** reuse the selfie as the profile photo.
- **A10 (important)** `POST /driver/add-vehicle` still **requires** `national_identification_number`, `nin_name` and `bvn_number` for `PUBLIC_TRANSPORT` (`add-vehicle.controller.ts`, and the app's vehicle form shows those three fields for that type). The prototype asks for none of them. Backend must stop requiring them for public transport, then drop the columns from `DriverVehicle`.

---

## 14. Sync with the latest app (pulled 2026-12-21)

Reviewed `front-end-driver` commits from 2026-11-30 to 2026-12-21 (`e9ee644` to `46d46a5`). What changed, and what the prototype does about it.

| App change | In the prototype |
|-----------|------------------|
| **Bicycle vehicle type** (`5dd1f8c`). Needs colour and photo. Brand and model optional. No plate or certificate. No driver's licence. | Vehicle step is now driven by the backend enum `CAR, BIKE, TRUCK, PUBLIC_TRANSPORT, BICYCLE`. Each type shows only its own fields (`VEHICLE_TYPES` in `mock-data.js`). Earlier invented types "van" and "transit" are gone. |
| **Public transport**: no plate, no certificate, no photo. | Vehicle step shows "Nothing else to add". Backend still demands NIN, NIN name and BVN here. Prototype does not ask (see A10). |
| **No-licence identity check** for bicycle and public transport (`needsNoDriverLicence`). | Identity step hides the licence option for those types and says no licence is needed. |
| **Camera and microphone asked before KYC** (`ensureKycPermissions`). Dojah fails without the mic. | A permission sheet explains why, then the widget opens. Denied path shows a "Permission needed" message with the Settings hint. |
| **Resume an in-progress KYC** (`KycReferenceStore`). New reference only after a failed attempt. | Closing the widget saves the stage. Reopening shows "You started this check" and continues. |
| **Personal info still has date of birth (18+), email locked and a profile photo with local checks** (`ProfilePhotoValidator`: at least 300 px, not blank, not too dark, not overexposed). | Identity step now has two parts: "About you" (date of birth, profile photo) then the ID check. Photo errors use the app's exact wording. Email stays read-only with "contact support". |
| **Bank account lookup on entry** (`POST /api/lookup/verify-account`, advisory). **Bank name saved, not code.** | Bank step looks up the holder name as soon as bank and 10 digits are set. Four documented error codes have their own titles: `BANK_ACCOUNT_NOT_FOUND`, `BANK_NOT_SUPPORTED`, `BANK_LOOKUP_UNAVAILABLE` (user may still save), `BANK_ACCOUNT_REVOKED`. Success message shows holder and bank. |
| **`BANK_ACCOUNT_CHANGED` push** shows a foreground warning toast with the backend's title and body. | Demo panel can fire it. Toast plus a notification entry. |
| **Account status model**: `can_go_online`, `kyc_status`, `suspension {reason, suspended_at}`, `notice.action` (`wait`, `complete_setup`, `fix_and_resubmit`, `contact_support`), section `label`, fallback text "Please review and resubmit" when an old rejection has no reason. | Suspended screen shows the reason and the date. Rejected steps use the fallback text. Notice action maps to the one primary button. |
| **Push of an account-status type refreshes the standing** instead of parsing text. | Notification tap and approval celebration re-read state, never the message text. |
| **Sign in with Apple** next to Google (`7a30399`). | Login and signup show "Continue with Google" and "Sign in with Apple". |
| **Order status labels**: `ASSIGNED`, `PICKUP`, `IN_TRANSIT`, `DELIVERED`, `CANCELLED`. Buttons "Go to vendor", "Arrived at Pickup", "Start Trip", "End Trip". "Order" for vendor, "Package" for package. | Trip screen uses the same stage names and wording. |
| **Camera falls back to the photo library** when no camera exists (delivery proof). | Proof photo step notes the gallery fallback. |
| **Wallet transactions use a new model** (`WalletTransactionModel`), order number shown when present. | Transaction rows show the order number only when it exists. |
| **Rename "Sonic Rider" to "Sonic Mover"**. | Used everywhere. |
| **KYC webview pops itself on close** (no endless spinner). | Closing the widget sheet returns to the step with nothing hanging. |

---

## 15. Backend features the app does not use yet

Found by comparing the driver, order and auth routes in the backend with the API calls in the app. Each row is something the prototype either shows or proposes.

| Backend | App today | Prototype |
|---------|-----------|-----------|
| `DELETE /driver/account` (soft delete, blocked with 409 when a delivery is active) | Not called | **Delete account** screen. Blocks while a trip is active or a balance remains. |
| `GET /driver/active-order` | Not called | Restore the trip on app start or after a crash. Home shows the "Trip in progress" card. |
| `GET /driver/dispatched-order` | Not called | Home list of requests when Firestore is slow or the app was closed. |
| `GET /order/driver/get-route/{order_id}` | Used | Route line on the map. |
| `GET /driver/wallet/summary` (`balance`, `total_credit`, `total_debit`) | Partly | Money hero and stat cards use exactly these three. |
| Pending withdrawals are held against the available balance | Not explained to the mover | Money shows "Available" and a banner for money in transit. |
| `GET /driver/earning-history` | Used, with a GET body (known issue) | Weekly bars on Money. Needs the filter moved to a query string (existing note). |
| `GET /driver/rating`, `GET /driver/review` | Used | Ratings screen with distribution and reviews. |
| `PUT /order/decline-order`, `PUT /order/driver-cancel-accept` | Used | Decline on request. Withdraw offer while waiting for the customer. |
| `POST /driver/account-status/approval-seen` | Used | Approval celebration shown once. |
| Chat: `POST /driver/chat` | Used | Rebuilt chat (section 17). |

Candidate new APIs from this pass (add to section 6): **D6** `GET /driver/notification` should return an `unread_count` and support `PATCH /driver/notification/read` so the bell badge and "mark all read" survive reinstall. **C10** chat history `GET /order/{id}/messages` so the thread survives a reinstall (today it lives only in Firestore). **B9** an optional withdrawal PIN (the prototype no longer shows one, because the backend has none).

---

## 16. Fields, messages and bubbles

### 16.1 Fields on screen must exist in the backend

Audit result. The prototype was changed so every value on screen has a source.

- **Removed (invented):** withdrawal PIN, "Minimum withdrawal ₦1,000", withdrawal fee, mover rank, "Mover ID" derived text. Customer star rating on a trip is kept only if the order payload carries it (see C5).
- **Renamed to match the backend:** wallet cards are now *Balance*, *Total earned* (`total_credit`) and *Withdrawn* (`total_debit`). "Pending" became an explicit pending-withdrawal banner.
- **Confirmed:** vehicle fields by type, bank name and account name, DOB, profile photo, support email and phone, suspension reason and date, rejection reason and date.

### 16.2 Success and error messages

Rule: say what happened, then what to do. A success toast has a short title and one line. Errors never show raw server text.

| Moment | Success | Error |
|--------|---------|-------|
| Sign up | "Account created" | Field errors inline. Network: "Check your connection and try again." |
| OTP | Moves on, no toast | Boxes shake, "That code is not correct. Try again." |
| Vehicle | "Vehicle submitted. Next, confirm who you are." | "Check the highlighted fields" |
| Photo | "Photo looks good" | App's own wording (too dark, too small, blank, overexposed) |
| Identity | "ID submitted. We will tell you the moment it is checked." | "Permission needed" when camera or mic is denied |
| Selfie | "Selfie submitted" | Retake guidance |
| Bank | "Bank account saved: holder and bank" | Four lookup titles (section 14) |
| Withdraw | "Withdrawal started: amount to bank" | "Withdrawal failed: Insufficient wallet balance" |
| Chat | none | "Message not sent. Tap the message to retry." |
| Trip | "You got the trip", "Vendor confirmed handover" | "That code is not right. Ask the customer again." |
| Offline | none | Persistent bar "You are offline" |

### 16.3 Notification bubbles

- **Bell:** number of unread notifications, `9+` above nine. Spoken label includes the count.
- **Home tab:** requests waiting plus unread chat messages.
- **Account tab:** `!` when a verification step needs fixing.
- **Chat button on a trip:** number of unread messages, with a spoken label.
- **Foreground push:** toast with title and body. Tapping an account type push re-reads the standing from the backend.
- **Chat inside the thread:** "New message" pill when the mover has scrolled up.

---

## 17. Chat

Yes, chat exists: `POST /driver/chat { order_id, message }`, real-time messages through Firestore, and the app has a chat screen next to the call screen. The prototype rebuilds it for clarity and accessibility.

**Rules from the backend:** text only. No attachments, read receipts, typing state or history endpoint. So the UI shows none of them.

**Design**
- Header: back, avatar, customer name, order type and title, call button (44 px or larger targets).
- Safety line: keep it about the delivery, never share personal or bank details.
- Messages: sender bubbles on the right in red, customer on the left in grey. 16 px text so mobile browsers do not zoom. Day separators. Time under each bubble.
- States: sending (dimmed, "Sending…"), sent (time), failed ("Not sent. Tap to retry").
- Empty state: "No messages yet. Say hello, or tap a quick reply."
- Quick replies: "I am on my way", "I have arrived", "Please come outside", "Running a few minutes late", "Cannot find the address". One tap sends.
- Composer: auto-growing field, Enter sends, Shift+Enter adds a line, 500 character cap, Send disabled when empty.
- New incoming message while scrolled up: "New message" pill.

**Accessibility**
- Message list is a `role="log"` live region with a label that names the customer. Each bubble has a full spoken label: who, text, time, delivery state.
- All controls have names. Contrast meets AA. Focus ring visible. Works with reduced motion.
- Chat button on the trip screen announces the unread count.

**Gaps to raise with the backend:** C10 message history, D6 unread counts, and a chat-ended rule (is chat allowed after delivery?). Today the prototype leaves the thread readable until the trip is completed.

## 18. Wiring notes (QA pass)

- `store.accountNotice()` mirrors `GET /driver/account-status` `notice`. The status card CTA follows `notice.action`: `wait` opens the hub, `complete_setup` jumps to the next step, `fix_and_resubmit` jumps to the rejected step, `contact_support` opens Help.
- `store.canGoOnline()` requires `standing === "active"` and `account.can_go_online !== false`.
- App launch restores an in-progress trip (backend: `GET /driver/active-order`) and shows a "Trip restored" toast.
- Bank account field shows no green tick. The tick only meant "10 digits", which misled when the lookup failed.
- Offline bar takes its own row and pushes the app down so it never covers headers.

### 18.1 Removed from the identity step (date of birth and profile photo)

- The Dojah webhook (`dojah/webhook.controller.ts`) writes `birth_date`, `first_name`, `last_name` and `picture` (the selfie) when the check succeeds. Asking for them first is a duplicate, so the "About you" part is gone. The identity step is only the ID check.
- New backend ask **A11**: the backend does not enforce 18+ anywhere. Enforce it from the Dojah date of birth and fail the check with a clear reason (for example "You must be 18 or older").
- Profile screen now says the profile photo is the verification selfie. Before approval the avatar shows initials.

### 18.2 Submit buttons are gated

A primary button stays disabled until its form can be submitted (`gateButton` in `js/ui.js`): login, signup, both OTP screens, forgot, reset, change password, profile (also needs a change), vehicle (per type), bank (needs a passed or unavailable lookup), withdraw (amount in range), delivery code (4 digits).

## 19. Identity check without the Dojah widget (checked against Dojah docs)

The prototype replaces the Dojah widget with its own screens. These are the calls such a UI would make. Source: docs.dojah.io (face compare, liveness, document analysis, EasyOnboard).

### 19.1 What the docs say
- Widget flow (documented): server calls `POST /api/v1/kyc/verification/initiate` with `type` of `photo_id_with_selfie`, `nin_with_selfie` or `bvn_with_selfie`. Dojah returns a `ucode` and `reference_id`. The client opens the session by `ucode`. The result arrives on the `kyc_widget` webhook, or by `GET /api/v1/kyc/verification?reference_id=`. Statuses: Ongoing, Pending, Completed, Failed, Abandoned. Opening the widget by `widget_id` alone (what the Flutter app does now) is marked deprecated in the docs.
- The docs do not list the widget's inner steps, and do not describe a custom-UI sequence. The sequence below is our inference. Confirm it with Dojah before building.
- Direct primitives:
  - `POST /api/v1/document/analysis`: body `input_type`, `imagefrontside`, optional `imagebackside`, `document_type`. Returns `entity.status.overall_status` (1 valid, 0 invalid), reason, expiry, and `text_data` (name, birth date and so on).
  - `POST /api/v1/ml/liveness`: body `image` (base64). Returns `liveness_check` (bool), `liveness_probability`, face details (sunglasses, eyeglasses, multiface, brightness, sharpness).
  - `POST /api/v1/face/compare/document`: body `face` and `document` (each `image` + `image_type`). Returns `confidence_value` (0 to 100), `match`, and flags `photoId_glare`, `photoId_image_blurry`, `selfie_glare`, `selfie_image_blurry`, `sunglasses`. The docs call 90+ a strong match and 60+ a success, and say to tune it.
- `POST /api/v1/kyc/photoid/verify`, which `sonic-back-end/src/utils/dojah.ts` (`selfiePhotoId`) calls, is documented as replaced by `/api/v1/face/compare/document`. Move to the new endpoint (ask A12).

### 19.2 Prototype screens and the call behind each
1. Permission sheet (camera, microphone).
2. Pick the ID type, capture the front. Screen "Checking": reading, genuine, not expired. This is document analysis. Failures shown: glare or blur, expired.
3. "We read your ID": name, ID type, status. Read-only. Driver confirms or retakes.
4. Face check (step 3): look at the camera, hold still, photo. Checks: face found, live person, matches the ID photo. This is liveness plus face compare. The driver does NOT hold the ID (the old "selfie with your ID" copy was wrong for Dojah). Failures shown: sunglasses or hat, no face, no match.
5. Review. An admin approves, the driver gets a push, `GET /driver/account-status` turns active.

### 19.3 Backend asks
- A12: use `/api/v1/face/compare/document` instead of `/kyc/photoid/verify`.
- A13: endpoint that takes the ID image and the live photo, runs analysis, liveness and compare, and returns one result with a reason code (`glare`, `blurry`, `expired`, `sunglasses`, `no_face`, `no_match`). Store the thresholds on the server. The webhook still fills name, date of birth and picture.
- A14: send a push to the driver when an admin approves or rejects, and let the app open the approval screen from it.

### 19.4 Demo controls added
- "Identity check (Dojah) results": force the next ID read to fail (glare, expired) or the next face check to fail (no match, sunglasses).
- "Admin approves by itself, 10 s after submit": plays the admin. A push toast appears; tap it to see the approval screen. Switch it off to stay in review.

## 20. Going online and getting requests (checked in front-end-driver)
- While online the app sends its location in the background (foreground service on Android, `flutter_background_service`) and keeps `is_online` in Firestore. The driver does not have to stay on Home.
- A new order reaches the driver as an FCM push of type `NEW_ORDER` (`sonic-back-end/src/utils/notifyDriversNewOrder.ts`). App open: shown as an in-app overlay card (`OverlayHelper.showNewOrderNotification`). App in the background or closed: shown as a system notification. Tapping it opens the app.
- The prototype copy "Stay on this screen" was wrong. It now says "You can leave this screen. We will alert you."
- Demo: "Requests arrive by themselves, 5 s after going online" (on by default) plays the backend. The request shows as a toast from any tab.
- Profile picture: the Dojah selfie (webhook writes `picture`). The prototype shows initials until the face check is submitted, then a generated portrait (`assets/img/avatar.svg`).
- Settings has "Clear saved data and restart". It erases the prototype's localStorage and returns to the first launch. The theme choice is kept.

## 21. Active trip screen
- The trip screen (`/trip/:id`) is the dedicated page for an active delivery: map, progress, customer, chat, call, handover code.
- Bottom sheet has two heights. Drag the handle down (or tap it) to see more map, up for the details. The primary action (slide to confirm, or the delivery code) stays visible in both.
- Map: live position moves along the leg (simulates the location the app reports every few seconds), ETA chip with minutes and km left, "Navigate" opens Google Maps or Waze (the driver's choice in Settings) with the target as destination.
- A "Trip" tab with a green dot appears in the tab bar only while a trip is active. It opens the trip screen. The sticky bar was tried and removed.
- Backend ask A15: an endpoint (or the existing active-order response) that returns the route polyline and ETA from the driver's current position, so the map shows a real route and the ETA is not estimated on the device.

## 22. Trip completed
- The post-delivery star rating is removed. The backend has no endpoint for a driver to rate a customer or vendor (only `GET /driver/rating` and `GET /driver/review` for ratings the driver receives). The screen is now a success screen: amount earned, "Delivery complete", Back to home, View wallet.

## 23. Pull to refresh and screen overlap
- The browser's own pull-to-refresh does not work in the prototype (the page does not scroll, the app scrolls inside the phone frame). The app now has its own: pull down at the top of a list, release past the threshold, a spinner shows, the screen reloads its data and a "Up to date" toast appears. Real app: re-fetch account status, orders and wallet.
- Overlap bug: two navigations in flight at once (for example a tab tap plus a refresh) both appended a screen, so two screens stacked and the text looked doubled. The router now keeps only the newest navigation and removes stray screens.

## 24. Backend audit: what the prototype now mirrors

Read from `sonic-back-end` (read only). The prototype was changed to match:

- **OTP is 6 digits** (`generateOTP()` default), valid 5 minutes (`OTP_EXPIRED` 400, `OTP_NOT_FOUND` 404). Demo code is `123456`.
- **Signup**: `initial-register`, then `select-method-register` (driver picks **email or SMS**), then `verify-otp`. The signup form has a "Send my verification code by" switch.
- **Names**: letters, spaces, `'` and `-` only, max 50. Password 8 to 100 characters.
- **Forgot password** emails a reset **link** (token valid 5 minutes). There is no code to type, so the OTP step became a "check your email" screen.
- **Activity** uses `GET /driver/rides?filter=all|today|week|month|year`. It returns **delivered orders only**, 10 per page. The "Cancelled" filter was removed and replaced by the period filters.
- Correction to A15: `GET /order/driver/get-route/:order_id` already returns the route, so no new ask is needed.

Open asks / gaps (backend does not supply these today):

- **A16** Per-day earnings series for the Money "This week" bars. `GET /driver/earning` only gives totals (`earning_today`, `earning_this_week`). Either the app sums `earning-history` rows, or the backend adds a daily series.
- **A17** Phone format: backend wants 13 to 15 characters (country code included). The form takes `0803...` and the app must prefix `+234`.
- **A18** Cancelled trips for the driver: no endpoint lists them. The detail screen for a cancelled trip is only reachable from a notification.

## 25. Backend audit, part 2 (read from `sonic-back-end`, then mirrored in the prototype)

**Changed in the prototype because the backend works differently:**

- **Bank account is verified at once.** `PUT /driver/bank-detail/:id` and the add endpoint run the bank lookup and save `is_verified: true` (`confirmedBankColumns`). No admin review. The holder name saved is the one the lookup returns, not the one the client sends. The prototype step now goes straight to "Verified". Changing the account sends a `BANK_ACCOUNT_CHANGED` push and an email. Withdrawals do **not** pause. The old copy "Withdrawals pause until approved" is gone. The backend does not compare the holder name with the ID name, so that copy is gone as well.
- **Identity check is verified at once.** When the Dojah webhook reports success it sets `is_verified`, the NIN, BVN and licence flags to true. The only exception: if an admin had rejected that section before, the new check goes back to the admin (`is_rejected` cleared, `is_verified` left false). The prototype step shows "Identity verified" and moves on. Only **vehicle** and the **face photo (`id_confirmation`)** wait for an admin in the normal case.
- **The account can become active without an admin.** If the last step to complete is the identity check or the bank (the other three already verified), standing turns `active` and the backend calls `sendDriverApproved` (push `ACCOUNT_APPROVED`, email, approval pop-up). The prototype now jumps to the approval screen in that case (`afterAutoVerify` in `js/push.js`).
- **Editing the name on a verified account** sets `driver.is_verified = false`, which is the `personal_info` section only. Documents stay verified. The prototype now sends only `personal_info` back to review. Editing is allowed: `first_name`, `last_name` (max 50), `birth_date`, photo. Email cannot change here (`EMAIL_CHANGE_NOT_ALLOWED`, 400; `EMAIL_IN_USE`, 409). The profile photo is ignored once the identity check passed and the photo is the Dojah selfie.
- **Forgot password button** now says "Send reset link" (the backend emails a link, not a code).
- **Delete account** (`DELETE /driver/account`): blocked only by active orders (409, `data.active_orders`). It does **not** check the wallet balance and does not require a typed confirmation. The prototype keeps the typed "DELETE" as its own safety step and warns about money left in the wallet (a warning, not a block). The server scrubs email, phone, password, name and photo and signs the mover out.

**Verified, no prototype change needed:**

- **Push and notification types sent to the driver:** `NEW_ORDER` (FCM data: `order_id`, `order_type`, `title`, `body`), `ACCOUNT_APPROVED`, `ACCOUNT_REJECTED` (body includes the admin's reason and `data.sections`), `ACCOUNT_SUSPENDED` (body includes the reason), `ACCOUNT_REINSTATED`, `SECTION_VERIFIED` (`data.sections`), `BANK_ACCOUNT_CHANGED`, `CHAT`, `ORDER_CANCELLED` ("Order #ref was cancelled by the customer."), `ACCEPTED` and `DECLINED` (empty message), `BROADCAST` (title is the first paragraph of `message`). **This closes ask A14**: the backend already pushes approval and rejection.
- **Notification list** (`GET /driver/notification`) returns `id, type, message, is_read, order_id, created_at, updated_at`. There is **no title**, no unread count, no pagination and no deep link. The app must map `type` to a title and an icon. `PUT /driver/notification` marks **all** read (no single item). `DELETE /driver/notification` takes `notification_id` in the body.
- **Suspended account:** can still sign in. Routes on the allow list work (account-status, approval-seen, notifications, fcm, disconnect, review, rating, rides, earning, earning-history, wallet, wallet summary, wallet history). Every other route returns 403 `ACCOUNT_SUSPENDED` with `error_details.reason` and `suspended_at`. Withdraw is **not** on the list, so a suspended mover cannot withdraw (the prototype's "read only money" is right).
- **Account status** (`GET /driver/account-status`): `standing` is `suspended`, `action_required`, `setup_incomplete`, `pending_review` or `active`; `can_go_online` is true only for `active`; `notice {title, message, action}`; `approval {show_modal, title, message}`; `support {email, phone}`. Matches the prototype. There is no review estimate field (ask A7 stands).
- **Vehicle:** one vehicle per mover. A second `add-vehicle` returns 400 `VEHICLE_ALREADY_ADDED`, unless the existing one was rejected (then the new one replaces it and `is_verified` resets). Public transport still **requires** NIN, NIN name and BVN (ask A10 stands, unchanged).
- **Calls:** `POST /driver/initiate-call { user_id, channel_name, order_id }` only works for a customer who shares an order with the driver (404 otherwise). It sends an FCM `incoming_call` to the customer with an Agora token. It fails with 400 "FCM token not found" if the customer has no push token. `POST /driver/decline-call` sends `decline_call`. `GET /driver/call-token` works with a driver token (it uses `driver.controller`'s `generateToken`). **Correction:** an earlier note here said it did not; that was wrong.
- **`GET /driver/dispatched-order` is a test helper.** It returns one READY, SEARCHING **vendor** order with only `order_id, order_status, dispatch_status, total, delivery_address, vendor_name` (no pickup address, no coordinates). It cannot feed the request cards. Real requests come from the FCM `NEW_ORDER` push plus Firestore. The earlier note in §15 that Home could list requests from this endpoint is **wrong**; ignore it.
- **Delivery code:** 4 digits (`Math.floor(1000 + Math.random() * 9000)`).

**New backend asks from this pass:**
- **A19** Notifications need a `title` (or a stable `type` to title list in the API docs), an unread count, pagination, and per-item read. Today the app invents titles.
- **A20** Public-transport vehicle: stop requiring NIN, NIN name and BVN (same as A10, repeated because it is still open).
- ~~A21~~ **Withdrawn.** `GET /driver/call-token` already works for drivers.
- **A22** A request-list endpoint for drivers (a real `dispatched-order` that returns all open requests near the mover with pickup, drop-off and coordinates). Today a request that arrives while the app is closed exists only in the push.
- **A23** Delete account should check the wallet balance, or the app must warn (the prototype warns).

## 26. Where the backend asks live now

All backend asks are consolidated, ranked P0 to P2, with a rollout-safety section (safe now, safe with old default, not safe alone) in `BACKEND-REQUESTS.md`. Correction to §6 C3: the handover code is also written to the shared Firestore `orderRequest` document, which the customer app and vendor dashboard read, so it cannot be removed from there without updating those apps. Only the pickup API response can drop it today.


## 27. Backend changes made (2026-12-21, branch `updates` of `sonic-back-end`, commit `77dd826`)

Additive only, tested (43 suites, 964 tests, all passing) and pushed. Details and examples: `docs/DRIVER_APP_ADDITIONS.md` in the backend repo.

**Done:** B1 `POST /driver/bank-detail/resolve`; B4 `GET /driver/wallet/withdraw-config`; B5 `GET /driver/wallet/withdrawals`; B7 (query-string filters on earning-history and wallet history, plus a `type` filter); A16 `GET /driver/earning/series`; A18 `GET /driver/rides/cancelled`; C4 `GET /driver/cancel-reasons`; A6 `GET /driver/vehicle-config`; A1/A7 `steps`, `progress` and `review_eta_hours` in `account-status`; A19 (partly) notification `title`, `category`, `body`, `unread_count`, optional paging and single read; A4 `session` in the `verify-otp` response; A5 (partly) `otp: { length, expires_in_seconds }`; A10 public transport no longer needs NIN, NIN name and BVN on add-vehicle.

**Corrections found while building:**
- **B3 was already done.** `POST /driver/wallet/withdraw` pays only the verified saved bank and needs only an `amount` (a different account number is refused with `BANK_ACCOUNT_MISMATCH`).
- **A21 was wrong.** `GET /driver/call-token` works for drivers.
- **B2 (banks list) was not built.** The app's bank codes are not Flutterwave codes (OPay is `120009` in the app and `100004` at Flutterwave, and the same number can mean a different bank), so a list from Flutterwave would hand the app codes that the existing mapping may misread. It needs a decision on one code system first.
- **Truck:** the backend requires brand, model, year and colour. It accepts a plate but ignores seats. The prototype showed plate and seats as required for a truck.
- **Stale text in the backend:** `verify-otp` and `select-method-register` still say "5-digit". The code is 6 digits. Copy only.

**Not built, and why:** A2 (needs a schema change and an admin screen to pick the reason code); A13/A12/A3/A11 (Dojah integration changes, outcome-changing); C1 (touches the order state machine and money); C2/C5/C6/C7 and A22 (need the dispatch and Firestore order shapes decided first); D1, D3, D4, D5, C8, C9, C10, A8, A17, A23 (separate pieces of work). C3 and the others in the "not safe alone" list stay open on purpose.
