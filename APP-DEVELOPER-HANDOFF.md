# Sonic Mover: UI handoff for the app developer

Audience: the developer who will apply the redesign to the existing Flutter app (`front-end-driver`).
Companion file: `PLAN.md` (the full audit, rationale and backend asks). This file is the practical "what to build, how it should behave" guide.

---

## 1. What you are working from

- **Live prototype:** `https://sonic-mover.vercel.app` (open it on a phone, Chrome Android, for the real feel). Source: `https://github.com/atam-git/sonic-mover.git`, branch `main`.
- **It is a UI-only prototype.** Plain HTML, CSS and JavaScript. No backend. Every screen reads and writes a mock store in the browser. It exists so you can see, tap and measure every flow before building it.
- **Demo panel:** on a desktop browser the prototype shows a "Demo controls" panel beside the phone. It jumps to any account state (first launch, new driver, vehicle approved, ID rejected, in review, just approved, active, suspended) and forces failures (offline, next request fails, ID check fails, face check fails). Use it to see every state of a screen.
- **Reset:** Account, Settings, "Clear saved data and restart" returns the prototype to first launch.
- **Where things are in the prototype source** (useful when you want to read the exact numbers):
  - `css/tokens.css`: every colour, radius, motion value, light and dark.
  - `js/screens/*.js`: one file per screen.
  - `js/hero.js`: the header-plus-sheet layout and the scroll effect.
  - `js/pull-refresh.js`, `js/ui.js` (buttons, gating, toast, sheets), `js/checks.js` (animated checklist), `js/status-card.js`, `js/verify-meta.js`.
- **What is not in scope for you to copy literally:** the prototype's mock data, the demo panel, the PWA files (`sw.js`, `manifest.webmanifest`). Those exist only for the demo.

### Working rules agreed for this project
- Say **mover**, never "driver" or "rider", in all user-facing text. ("Sonic Rider" was renamed to "Sonic Mover".)
- Keep backend wording where the backend sends it (for example a rejection reason is shown verbatim).
- Never show raw server error text. Say what happened and what to do next.
- Do not change anything the backend does not support. Where a feature needs a backend change, section 11 says so and tells you what to do meanwhile.

---

## 2. Design language

The look comes from the newer Sonic brand reference (`sonic-driver-check`): confident red, poster-style moments, warm neutrals, pill buttons, big rounded cards, playful but quick motion.

### 2.1 Colour (light, then dark)

| Role | Light | Dark |
|---|---|---|
| Brand red (`--red`, primary action, hero ground) | `#ED1B24` | `#ED1B24` (text and icons on dark that need tint use `#FF8A90`) |
| Red pressed | `#D8141C` | `#FF8A90` |
| Deep red | `#A9131A` | same |
| Dark red | `#5E0A0E` | same |
| Success green | `#12B76A` (strong `#0A8F52`) | same |
| Warning orange | `#F5A524` | same |
| Background (`--bg`) | `#FBF7F6` | `#130C0D` |
| Card / sheet (`--card`) | `#FFFFFF` | `#1F1618` |
| Field fill (`--field`) | `#F7F3F1` | `#2A2123` |
| Border / line (`--line`) | `#EDE5E2` | `#3A2D2F` |
| Strong border | `#DDD2CE` | `#4D3E40` |
| Ink (headings) | `#17110F` | `#F6ECE9` |
| Body text (`--text`) | `#3A2F2C` | `#E4D6D2` |
| Muted | `#6E625E` | `#B8A7A2` |
| Faint (inactive icons, placeholders) | `#A8998F` | `#85746F` |
| Action tint (selected card fill base) | `#FDE8E6` | `#3D1619` |
| Success tint / text | `#E3F7EE` / `#12703A` | `#0F2C1F` / `#6EE7A6` |
| Info tint / text | `#E9F0FE` / `#1D4FB8` | `#15213D` / `#8DB4FF` |
| Warning tint / text | `#FFF3DC` / `#7A4300` | `#3A2A0D` / `#FFC766` |
| Danger tint / text | `#FDE8E6` / `#8C1219` | `#3D1619` / `#FF9AA0` |
| Dark fill behind white text (chips, toasts) | `#1B1112` | `#3A2A2C` |
| Switch off | `#D9CFCB` | `#4D3F41` |
| Readonly field | `#F1EBE8` | `#261D1F` |

**Important:** use **one red** everywhere. An earlier version had a lighter and a darker red on different tabs. They are now the same (`#ED1B24`, gradient partner `#D3131B`). Do not reintroduce a second red.

**Selected cards in dark mode:** the selected state is the red mixed into the card colour, not a pale pink (`red 12% over card`). A pale pink background with light text was unreadable in dark mode. Same rule for "filled" photo slots (`green 14% over card`) and a verified step card border.

### 2.2 Moods (header grounds)
Each hero screen sits on one ground, set per screen:

| Mood | Ground | Used for |
|---|---|---|
| red | `#ED1B24` to `#D3131B` | default: Money, Account, Activity, steps, verify hub, welcome |
| green | `#0A8F52` to `#087A45` | delivery complete |
| ink | `#1B1112` to `#2A1A1C` (dark mode `#0C0708` to `#1B1112`) | calling, suspended |
| cream | `#FFF0EE` to `#FFDCD6` with red text (dark mode `#2A1517`) | "needs action" moments |

"deep" no longer exists as a separate colour (it is the red mood).

### 2.3 Type
- Headlines: **Archivo**, italic, weight 900, width stretched 115 to 125 percent.
- Small serif line above a headline ("you're", "your money,", "tell us about"): **Fraunces** italic 600.
- Everything else: **Inter** 400, 500, 600, 700.
- Scale: 12 / 14 / 16 / 18 / 22 / 30 / 44. Tabular numbers for money and timers.
- Money is written `₦12,500`.

### 2.4 Shape and space
- Cards and sheets: 32 px radius. Fields: 18 px. Buttons: fully round (pill). Signature shapes: 12-point starburst and a scalloped seal.
- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 48. Minimum touch target 48 px. Primary button height 58 px.
- Tab bar height 68 px.

### 2.5 Motion
- Pop ease `cubic-bezier(.2,.9,.25,1.15)`. Slide ease `cubic-bezier(.16,1,.3,1)`.
- Fast 150 ms, medium 300 ms. Height morph between steps 450 ms. Confetti on approval. Ripple on buttons. Screen transitions slide in the navigation direction.
- Respect the system reduce-motion setting: remove all of the above.

---

## 3. Light, dark and system theme

- Three choices in Settings: **Light, Dark, System** (default System).
- The choice is saved on its own key, so changing account state never resets it.
- Every colour above has a dark twin. Build the app theme from the role names (not from raw hex per widget) so one switch changes everything.
- Map tiles also have a dark style (land `#1D1618`, park `#1B2B20`, water `#13232D`, road `#2E2427`, road edge `#3A2F32`).

### System bars (status bar and gesture bar)
The prototype's PWA could only approximate this, the real app can do it properly:
- Draw **edge to edge**. Make the status bar and navigation bar transparent.
- The status bar icons flip to light on red/ink screens and to dark on light screens. Set the overlay style per screen from the screen's mood.
- The bottom gesture area takes the colour of the tab bar (`--card`) so the bar and the gesture area read as one block. Do not leave a different coloured strip under the tab bar.
- Pad content by the real safe-area insets. The tab bar sits **above** the bottom inset; do not add extra padding beyond the inset.

---

## 4. Navigation shell

Bottom tab bar, one shell, never re-drawn per page:

| Tab | Contents |
|---|---|
| Home | Map, online toggle, status card, request carousel, trip-in-progress card |
| Money | Balance, withdraw, stats, "This week" chart, history |
| **Trip** | **Only present while a trip is active.** Sits in the middle, with a small green live dot. Opens the active trip screen. Disappears when the trip ends. |
| Activity | Trip history (delivered), ratings, reviews |
| Account | Profile, verification, vehicle, bank, notifications, settings, help |

- Tab count changes between 4 and 5. The bar spreads items evenly (equal width columns, never wrap).
- Active tab: red icon and label, a 28 x 4 px red tab at the top edge of the bar, the icon lifts 2 px and scales 1.12.
- **Bubbles** (counts on icons):
  - Bell: unread notifications, `9+` above nine, spoken label includes the count.
  - Home tab: requests waiting plus unread chat messages.
  - Account tab: `!` when a verification step needs fixing.
  - Trip chat button: unread messages.
  - The Trip tab's live dot is green.
- Tab pages open from the tab bar. Everything else (trip, chat, call, verification steps, detail pages) is full screen above the tab bar.
- A **sticky "trip in progress" bar** was tried and removed. Do not build it. The Trip tab and the Home card are the entry points. Activity also keeps an "In progress" card at the top.
- Offline: a persistent bar "You are offline. Showing saved data." takes its own row and pushes the app down. It never covers a header.

---

## 5. The layout every hero screen shares ("header plus sheet")

Most screens have a coloured header zone on top (logo or back button, small tag, small serif line, big italic headline, optional subtitle) and a **rounded white sheet** (32 px top radius) holding the content and a footer bar with the primary button.

Build this as one reusable scaffold with parameters: mood, kicker chip, small line, big headline, subtitle, back handler, right-side action, body, footer, whether the body scrolls, and whether the collapse effect is on.

### 5.1 Scroll-collapse effect
On tab pages, the verify hub, withdraw and the auth screens, scrolling the sheet content **moves the sheet up over the headline**:
- The sheet translates up by the headline height `H` as the content scrolls from 0 to `H` pixels. Progress `p = clamp(scrollOffset / H, 0, 1)`.
- The headline fades (`opacity = 1 - p`), drifts up 16 px and scales to 96 percent (origin top left).
- The sheet is made `H` taller (negative bottom margin `H`, extra bottom padding `H`) so moving it up never leaves a gap at the bottom.
- A pinned footer bar is moved the opposite way by `(1 - p) * H` so it stays fixed at the bottom of the screen.
- Position is driven by scroll offset (no animation controller), so it never fights the finger and reverses exactly when scrolling back.
- Flutter hint: `NestedScrollView` with a collapsing header, or a custom `ScrollController` listener driving a `Transform.translate`.

**Collapse is OFF on:**
- the four **verification step screens** (vehicle, identity, face check, bank). They have a lot of header text plus the step progress bar, and the effect looked awkward there. On these the header stays fixed and only the sheet scrolls;
- call, signup success, suspended, trip done (full-colour, no scrolling sheet);
- any screen with no scrolling content.

**Collapse is ON on:** Home does not use it. Money, Activity, Account, verification hub, withdraw, login, signup, forgot, reset, OTP screens.

### 5.2 Step progress bar
On step screens a 4-segment bar sits over the header (done segments white, current segment bright, upcoming dim).

---

## 6. Shared behaviours and components

### 6.1 Pull to refresh (every screen)
Works on **every** page except specific excluded areas.
- Pull down while the nearest scrolling area is at its top. Threshold 70 px, max pull 120 px.
- A circular spinner chip follows the finger (moves 55 percent of the pull, rotates 3 degrees per px, fades in until the threshold). On release past the threshold it parks at 56 px, spins about 0.9 s, the screen re-fetches, then a toast says "Up to date".
- On Home the chip appears below the status pill instead of at the top. Pulling on Home also triggers a new-request check when online with nothing pending.
- **Do not trigger from:** text fields, sliders, the swipe-to-confirm slider, photo slots, the draggable trip sheet and its handle, the OTP boxes, horizontal swipes (the request carousel). A mostly sideways gesture cancels the pull.
- No scrolling area (welcome, map screens): still pullable.
- Real app: re-fetch account status, active order, requests, wallet, notifications for the visible tab (`RefreshIndicator` or a custom wrapper on every screen).

### 6.2 Gated buttons
A primary button stays **disabled until the form can be submitted**. If the user taps a disabled primary button, the missing fields are highlighted (a "poke" that shakes and marks them). Rules per screen are in section 8.

### 6.3 Animated checklist
Used for the ID document check and the face check: a list of rows that go from grey, to spinner, to a green tick one after another (about 700 ms apiece). A failing row turns red with the reason and the list stops. Component: label plus a `run(failAt)` that resolves with pass or the failing index.

### 6.4 Bottom sheets and dialogs
Use sheets (not dialogs) for choices. A confirm dialog is for destructive actions only (log out, delete account, clear data, cancel delivery). Sheets have a grab handle. The trip sheet is draggable (see 8.6).

### 6.5 Toasts
Short title, one line, optional tap action (for example "Admin approved your account, tap to open"). A toast can carry an `onClick`. Announce them to screen readers as live regions.

### 6.6 Other pieces
Skeleton loaders (never a bare spinner), empty states, error-with-retry, status chip, progress ring and bar, avatar (see 6.7), rating stars, slide-to-confirm, vertical timeline (pickup to drop-off), floating-label fields with a green tick, OTP input (paste and auto-advance), stepper input, segmented control, searchable select sheet, confetti (approval).

### 6.7 Avatar
- Before the face check is submitted: initials on a red circle.
- After: the face check selfie (the Dojah selfie is stored by the webhook as `picture`).
- Shown on Home, Account, Profile and the approval poster.

---

## 7. Account status, verification and approval

### 7.1 Four steps, one hub
The backend has five sections (personal_info, documents, vehicle, id_confirmation, bank_account). The mover sees **four steps**:

| Step | Backend section(s) | Notes |
|---|---|---|
| 1 Your vehicle | `vehicle` | First, because the type decides what the ID check asks for |
| 2 Identity check | `personal_info` + `documents` | ID document read, no widget (see 7.4) |
| 3 Face check | `id_confirmation` | Live face, **not** a selfie holding the ID |
| 4 Bank account | `bank_account` | Account name resolved on entry |

**Who verifies what (backend):** the identity check (step 2) and the bank (step 4) are verified **at once** by the backend (Dojah webhook, bank lookup), so they show "Verified" straight after submit. Only **vehicle** and the **face photo** (step 3) wait for an admin. The one exception: if an admin had rejected the identity step before, the new check goes back to the admin. The account can therefore become `active` the moment the last auto-verified step finishes; then jump to the approval poster.

A step's state is derived: if either of two sections is rejected, **Needs fixing**; else if either is pending, **Under review**; both verified, **Verified**.

### 7.2 States (one visual language everywhere)
Locked (grey, lock, reason), Not started (empty circle, one line), In progress (orange, "Draft saved"), Under review (blue hourglass, read only), Verified (green check, summary, Edit with a warning), Needs fixing (red, **admin's reason verbatim**, "Fix now" opens that exact step with the reason pinned on top). If an old rejection has no reason, show "Please review and resubmit".

### 7.3 Verification hub (`/verify`)
Progress "2 of 4 verified", backend `notice.title` and `notice.message` as subtitle, four step cards with dependency connector lines, "Reviews usually take about 24 hours", "Need help?" sheet with the backend `support.email` and `support.phone`. Replaces the old checklist, account status screen, KYC retry banner and Information card.

### 7.4 Home status card
One slim card under the online toggle, only when standing is not `active`:
- `setup_incomplete`: "Finish setup" with progress and "Continue: <next step>".
- `pending_review`: "We're reviewing your details" (blue).
- `action_required`: "Action needed: <step>" (amber, **not dismissible**), opens the failed step.
- `suspended`: full screen instead (non-dismissible).
- The primary button follows `notice.action`: `wait` opens the hub, `complete_setup` jumps to the next step, `fix_and_resubmit` jumps to the rejected step, `contact_support` opens Help.
- Replaces three banners.

### 7.5 Going online when blocked
Never refuse silently. If `can_go_online` is false, tapping the toggle opens an **explain sheet**: the reason (from `notice`), the incomplete sections (`missing_steps`), one button to the exact step. Location permission is asked when going online (not at launch). Notification permission is asked after the first accepted request.

### 7.6 The vehicle step
- Type is a visible grid of five cards (Car, Motorbike, Truck, Bicycle, Public transport), not a carousel. Use the backend enum `CAR, BIKE, TRUCK, PUBLIC_TRANSPORT, BICYCLE`.
- Fields appear by type:
  - Car and Truck: brand, model, year, colour, plate, seats, photo, registration certificate (PDF, JPG or PNG).
  - Motorbike: bike brand and model lists, plate, **no seats**, photo, certificate.
  - Bicycle: colour required, brand and model optional, **no year**, photo. No plate, no certificate, no licence.
  - Public transport: **nothing else to add** (green note "Public transport movers need no vehicle details, photo or papers"). See A10 in section 11 (backend still demands NIN, NIN name and BVN for this type).
- The sticky footer button reads "Submit vehicle" and enables only when the chosen type's required fields are valid.
- Edit mode (from Account) uses the same screen, prefilled, with a banner explaining that saving sends it for review.
- The selected type card uses the dark-mode-safe selected style (6.1 note in section 2.1).

### 7.7 The identity check (no Dojah widget)
The prototype replaces the Dojah widget with native screens. Calls behind each are in PLAN.md §19. Stages:
1. Permission sheet explaining camera and microphone (fails gracefully with a "Permission needed" message and a Settings hint).
2. Pick ID type (hide licence for bicycle and public transport), capture the front.
3. "Checking" checklist: reading the document, genuine, not expired. Failures: glare or blur, expired.
4. "We read your ID": name, ID type, status. **Read only** (name, birth date and photo come from the Dojah webhook; the mover does not type them). Confirm or retake. Submit ID.
- **Removed from this step:** date of birth and profile photo. They were duplicates of what the check produces.
- **Face check (step 3):** countdown, then checklist: face found, live person, matches the ID photo. Failures: no match, sunglasses or hat, no face. The mover does not hold the ID.
- Closing the flow keeps the stage ("You started this check") and resumes.

### 7.8 The bank step
- Bank picker (searchable sheet) plus a 10-digit account number.
- The account name is looked up as soon as bank and 10 digits are valid, and shown "Is this you? NAME". There is **no green tick** on the account number field (it only meant "10 digits" and misled).
- Lookup error titles (backend codes): `BANK_ACCOUNT_NOT_FOUND`, `BANK_NOT_SUPPORTED`, `BANK_LOOKUP_UNAVAILABLE` (user may still save), `BANK_ACCOUNT_REVOKED`.
- The Save button enables only after a passed (or "unavailable") lookup.
- Saving verifies the account at once. The holder name stored is the one the lookup returns. The backend does not compare it with the ID name, and withdrawals do **not** pause after a change; it sends a `BANK_ACCOUNT_CHANGED` push and an email.
- `BANK_ACCOUNT_CHANGED` push: foreground warning toast with the backend title and body, plus a notification entry.

### 7.9 Under review and approval
- Review screen: timeline (Submitted, In review, Decision), what happens next, the mover can still browse Money and Activity.
- **Approval:** the backend already pushes `ACCOUNT_APPROVED`, `ACCOUNT_REJECTED`, `ACCOUNT_SUSPENDED`, `ACCOUNT_REINSTATED`, `SECTION_VERIFIED` and `BANK_ACCOUNT_CHANGED`. On any account-status push, re-read the standing (never parse the message text). If the mover is inside the verification flow, jump straight to the celebration poster. Otherwise show a tappable toast that opens it.
- **Poster:** full-screen red poster: logo and "Verified mover" tag on top, "you're verified" headline, avatar with check badge, name, "Mover, Lagos", trips, rating, "Mover since", then **Go online**. Confetti. Show once; dismissing calls `POST /driver/account-status/approval-seen`.
- **Suspended:** non-dismissible. Reason, date, call and email support buttons (and copy), links to Notifications and read-only Money. No "go online".

---

## 8. Screen notes

### 8.1 Welcome and auth
- **Welcome:** 3 slides. Background image `sign_in_screen.webp` (positioned `32% 0%`). Logo lockup is the white logo (34 px high) plus the word "MOVER", **no white box behind it**. "Continue" primary, then an outlined white "I already have an account" button. Google and Apple sign-in on login and signup.
- **Signup:** first name, last name (letters, spaces, apostrophe, hyphen only, max 50), email, phone, password (8 to 100 chars, live rules: 8 or more, upper and lower case, a number), terms consent. A **"Send my verification code by" switch: Text message or Email** (backend `select-method-register` accepts both). Create button gated. Phone: the field takes `0803...`; the backend wants the country code included, 13 to 15 characters, so the app prefixes `+234` (ask A17).
- **OTP:** **6 digits** (`generateOTP()` default), valid 5 minutes, resend countdown. Errors: `OTP_EXPIRED` (400), `OTP_NOT_FOUND` (404). Wrong code: boxes shake, "That code is not correct. Try again." The demo code is `123456`.
- **Login:** email or phone plus password, show/hide, forgot link, gated button, error banner on bad credentials.
- **Forgot password:** the backend emails a reset **link** (token valid 5 minutes). There is **no code to type**. After the email is sent show a "Check your email" screen (resend, "Open email app"). Reset screen from the link: new password with rules, expired-link state.

### 8.2 Home
- Full-bleed map. Top row: avatar, status pill with the online toggle, bell with count.
- Offline: "You are offline". Online: "You are online" and copy "You can leave this screen. We will alert you." (While online the app reports location in the background through a foreground service and keeps `is_online` in Firestore. A new order arrives as an FCM `NEW_ORDER` push: overlay card when the app is open, system notification when it is in the background.)
- **Request carousel** (bottom of Home): swipeable cards, the next card peeks in from the right so it is obvious there are more, a label "N requests nearby" (pill) with page dots on the right, the map follows the selected card. Each card: type chip (Package or Order), fare, pickup and drop-off timeline, distance and time, "View request". Swiping sideways must not trigger pull to refresh.
- Status card when not active, and the Trip-in-progress card when a trip is active ("Continue trip").
- Bottom elements sit above the tab bar (use the real inset, no extra padding).

### 8.3 Request details
Map strip at the top (150 px, clipped, framed on both pins), then fare, pickup, drop-off, receiver, description or items, fare breakdown, ETA, **auto-expire timer**, Accept, Decline. Package orders show a counter-offer control (customer chooses; stepper within min and max); vendor orders are first-accept-wins, handle `ORDER_ALREADY_TAKEN` (409) with an "Another mover took this" state. After a parcel bid: "Waiting for the customer", with Withdraw (`driver-cancel-accept`).
The address timeline must not overlap the map or the price (this was a bug, fixed by clipping the map strip).

### 8.4 Money
- Header: "your money," and the amount. Chip "Available to withdraw". Withdraw button.
- Stat cards: Balance, Total earned (`total_credit`), Withdrawn (`total_debit`). Banner for money in transit (pending withdrawals reduce the available balance).
- "This week" bar chart (Monday to Sunday, today highlighted) with the week total. Needs a daily series from the backend (A16); until then sum `earning-history`.
- History with filters All, Earnings, Withdrawals. Transaction rows show the order number only when it exists. Statuses PENDING, SUCCESS, FAILED.
- Withdraw: amount, quick chips, destination is the **saved verified bank** (account name shown), button gated on amount in range, status after submit. **Removed (invented, not in the backend):** withdrawal PIN, minimum amount text, fee, mover rank.
- Blocked states: no bank saved, bank under review, suspended (read only), zero balance.

### 8.5 Activity
Period filters **All, Today, This week, This month, This year** (`GET /driver/rides?filter=all|today|week|month|year`). The endpoint returns **delivered trips only**, 10 per page, so there is **no Cancelled filter**. In-progress card on top while a trip is active. Ratings and reviews from `GET /driver/rating` and `GET /driver/review`.

### 8.6 Active trip screen (`/trip/:id`)
- Full map with the route (`GET /order/driver/get-route/:order_id`) and a draggable bottom sheet.
- **Sheet:** two heights. Drag the handle down (or tap it) to see more map; drag up for details. The primary action (slide to confirm, or the delivery code field) stays visible at both heights. The sheet owns its own gesture, so pull to refresh is disabled on it.
- **Map:** the driver dot moves along the leg (in the real app, from live location every few seconds), an ETA chip (minutes and km left), map controls, **Navigate** opens Google Maps or Waze (the choice saved in Settings) to the target.
- Stages and the call behind each: Go to pickup, Arrived at pickup (client-side only), **Confirm pickup** (`PUT /driver/orders/:id/pickup`), Waiting for vendor (vendor orders only, until vendor confirms), Start trip (`PUT /order/next-status` to IN_TRANSIT), Arrived at drop-off (client-side only), **Delivery code** (4 digits, gated until 4 digits entered) and proof photo to finish (`PUT /order/proof-delivery` multipart, then `next-status` to DELIVERED with `verification_code`).
- Labels (match the app): "Go to vendor", "Arrived at pickup", "Start trip", "End trip". "Order" for vendor, "Package" for package.
- Chat and call buttons with unread count. Camera falls back to the photo library when there is no camera.
- **Cancel delivery** is a normal button at the **bottom of the scrolling content**. It is **not** a fixed footer. It opens a reason sheet (`PUT /order/driver-cancel` with `order_id` and `cancel_reason`, free text) with a consequence line.
- **Restore on launch:** after an app restart or crash, `GET /driver/active-order` restores the trip and shows a "Trip restored" toast.

### 8.7 Trip complete
A **success screen only** (green mood): seal, "Delivery complete", amount earned, **Back to home**, **View wallet**. The post-trip star rating was **removed** because the backend has no endpoint for a driver to rate a customer or vendor. The delivery fee is credited to the wallet on DELIVERED.

### 8.8 Account, profile, settings, help
- Account menu groups: Verification (status card), Profile, Vehicle, Bank, Notifications, Settings, Help, Log out, Delete account. Avatar shown.
- Profile: the photo is the verification selfie, locked after the check, with an explanation; email read-only ("contact support to change"). Save is gated on a real change.
- Settings: navigation app (Google Maps, Waze), sounds, theme (Light, Dark, System), permission status for location and microphone with fix buttons, app version.
- Notifications: grouped by day, typed icons (account, trip, payment), tap deep-links, mark all read. The backend list has **no title, no unread count and no pagination**: it returns `type`, `message`, `is_read`, `order_id`, `created_at`. Map `type` to a title and icon in the app. Marking read is all-or-nothing (`PUT /driver/notification`). Delete takes `notification_id` in the body.
- Help: call and email support, FAQs (accordion), report a problem.
- Delete account: lists what is lost, blocked while a trip is active (backend 409). A wallet balance only produces a warning (the backend does not check it). Typed "DELETE" confirmation is the app's own safety step.
- Change password: gated.

### 8.9 Chat
Text only (`POST /driver/chat { order_id, message }`, live through Firestore). No attachments, read receipts, typing state or history endpoint, so show none. Sender bubbles right in red, customer left in grey, 16 px text, day separators, time under each bubble, states sending, sent, failed ("Not sent. Tap to retry"). Quick replies: "I am on my way", "I have arrived", "Please come outside", "Running a few minutes late", "Cannot find the address". Composer grows, Enter sends, Shift+Enter new line, 500 character cap. "New message" pill when scrolled up. The message list is a live region with spoken labels.

---

## 9. Form gating rules (primary button enabled when)

| Screen | Enabled when |
|---|---|
| Login | identifier and password present |
| Signup | all fields valid, password rules met, terms ticked |
| OTP (signup and any) | 6 digits entered |
| Forgot | valid email |
| Reset password | rules met and both fields match |
| Change password | rules met, new differs, confirm matches |
| Profile | a field actually changed and valid |
| Vehicle | all required fields for the chosen type valid |
| Bank | lookup passed or "unavailable" |
| Withdraw | amount within range and not above available |
| Delivery code | 4 digits |

Tapping a disabled primary pokes the missing fields.

---

## 10. Account and demo behaviours you do not need to copy
- Admin auto-approval after 10 s, and a trip request 5 s after going online, are demo timers that stand in for the admin and the backend. In the real app approval is an admin action followed by a push, and requests come from FCM.
- The demo codes (`123456` for OTP, `4821` for delivery) and bank error test numbers are fixtures.

---

## 11. Backend status (read before you start)

Build against what exists today. Where something is missing, the prototype notes the ask; do not block on it.

**Confirmed against `sonic-back-end` (read only):**
- Driver OTP is **6 digits**, expires after 5 minutes. Registration lets the mover pick email or SMS. Forgot password sends a reset link by email (token, 5 minutes).
- Order lifecycle: driver accepts (package orders may include an `offer`; vendor orders are first-accept-wins with 409), `PUT /driver/orders/:id/pickup`, then `PUT /order/next-status` (`order_id`, `to_cancelled`, `cancel_reason`, `verification_code`). Vendor orders need the vendor to confirm pickup before IN_TRANSIT. DELIVERED needs the **4 digit** verification code while IN_TRANSIT. `OrderStatus`: PENDING, DRIVER_SELECTED, IN_PAYMENT, CONFIRMED, ACCEPTED, PREPARING, READY, PICKUP, IN_TRANSIT, DELIVERED, CANCELLED, DRIVER_CANCELLED, REJECTED.
- Cancel and proof: `PUT /order/driver-cancel`, `/order/driver-cancel-accept`, `/order/decline-order`, `PUT /order/proof-delivery` (multipart). Route polyline: `GET /order/driver/get-route/:order_id`.
- Wallet: withdraw only to the verified bank account; pending withdrawals reduce available balance; summary has `balance`, `total_credit`, `total_debit`.
- Verification: five sections, 403 `DRIVER_NOT_VERIFIED` otherwise. `GET /driver/account-status` has `can_go_online`, `notice`, `suspension`.
- Dojah webhook writes first and last name, birth date and the selfie as `picture`.

**Backend asks still open** (full detail in PLAN.md §6, §13, §19, §24):
- A10 public transport still requires NIN, NIN name and BVN in `add-vehicle`. A11 enforce 18+ from the Dojah birth date. A12 move to `/api/v1/face/compare/document` (the old `/kyc/photoid/verify` is deprecated). A13 one endpoint for ID image plus live photo returning one result with a reason code. A14 push when an admin approves or rejects.
- A16 per-day earnings series for the chart. A17 phone number format (prefix `+234`). A18 no endpoint lists cancelled trips for the driver.
- B1 name lookup endpoint, B2 banks list, B3 withdraw to the saved bank, B4 to B8 withdrawal config, history, confirmation, earnings query and series. C1 complete delivery in one call. C3 stop returning `verification_code` to the driver (the UI assumes the mover never sees it). C2, C5 to C9 extra order fields and bounds. D1 to D5 home summary, notifications, settings.
- The Flutter app opens Dojah by `widget_id` only, which Dojah marks deprecated. Use `ucode` from `POST /kyc/verification/initiate` when the backend adds it.

**What the app must work around until the backend catches up:**
- No per-day earnings: sum `earning-history` rows for the chart.
- No cancelled-trip list: omit the Cancelled filter.
- No rating of customers: omit the post-trip rating.
- No message history: keep the chat thread local plus Firestore.

**Audit part 2 (full detail in PLAN.md §25):**
- Push types the backend sends: `NEW_ORDER`, `ACCOUNT_APPROVED`, `ACCOUNT_REJECTED`, `ACCOUNT_SUSPENDED`, `ACCOUNT_REINSTATED`, `SECTION_VERIFIED`, `BANK_ACCOUNT_CHANGED`, `CHAT`, `ORDER_CANCELLED`, `ACCEPTED`, `DECLINED`, `BROADCAST`. Ask A14 is closed.
- Suspended movers can sign in and use only an allow list (account status, notifications, rating, rides, earnings, wallet reads). Everything else returns 403 `ACCOUNT_SUSPENDED` with the reason and date. Withdraw is blocked.
- Edit profile accepts first name, last name (max 50), birth date and photo. Email cannot change (400 `EMAIL_CHANGE_NOT_ALLOWED`). Changing the name of a verified mover sends only personal info back to review. The photo is locked once the identity check passed.
- Vehicle: one per mover. `VEHICLE_ALREADY_ADDED` (400) unless the old one was rejected. Public transport still demands NIN and BVN.
- Calls: `POST /driver/initiate-call` works only with a customer on a shared order and fails if the customer has no push token. `GET /driver/call-token` works with a driver token (earlier versions of this note said otherwise; that was wrong).
- `GET /driver/dispatched-order` is a test helper (one vendor order, few fields). Do not build the request list on it. Requests come from the `NEW_ORDER` push and Firestore.
- Delivery code is 4 digits.

---

## 12. Suggested build order

1. **Theme and tokens** (light, dark, system), type, shapes, edge-to-edge system bars.
2. **Scaffold:** tab shell (with the conditional Trip tab and bubbles), hero scaffold with the collapse option, toast, sheets, gated button, pull-to-refresh wrapper.
3. **Auth:** welcome, signup (email or SMS switch), 6-digit OTP, login, forgot (link flow), reset.
4. **Verification:** hub, status card, vehicle step, identity step, face check, bank step, review, approval poster, suspended.
5. **Home:** online toggle and explain sheet, request carousel, request details, counter-offer.
6. **Trip:** draggable sheet, stages, delivery code and proof, cancel, restore on launch, trip complete.
7. **Money, Activity, Account, Settings, Help, Notifications, Chat.**
8. **Accessibility and motion pass.**

## 13. Acceptance checklist

- Every screen works in light and dark. No unreadable selected states.
- One red everywhere.
- Status bar and gesture area blend with the screen (no off-colour strip).
- Every primary button is gated; tapping a disabled one highlights what is missing.
- Pull to refresh works on every page (except the excluded areas) and never on horizontal swipes.
- Collapse effect on the listed screens, off on the four verification step screens.
- Trip tab appears only during a trip, in the middle.
- Cancel delivery scrolls with the content (not fixed).
- No rating screen after delivery. No Cancelled filter on Activity.
- OTP is 6 digits. Names validated. Forgot password is a link flow.
- No invented fields: no withdrawal PIN, fee or minimum text, mover rank.
- Touch targets at least 48 px, labels on every input, reduce-motion respected.

## 14. Related documents

- `BACKEND-REQUESTS.md`: every backend change the redesign wants, ranked, with what is safe to ship now without breaking installed apps. Read its "Rollout safety" section before assuming a field or endpoint exists.
- `PLAN.md`: the full audit, rationale and detailed backend findings (§24 to §26).
- Handover code note: until the backend moves `verification_code` out of the shared Firestore order document, the driver app can still read it. Do not display it anywhere; the mover types what the customer says.

## 15. Backend additions already live (branch `updates`, commit `77dd826`)

These now exist, so you can build against them instead of working around their absence. Full list and shapes: backend `docs/DRIVER_APP_ADDITIONS.md`.

- `GET /driver/cancel-reasons`, `GET /driver/vehicle-config`, `GET /driver/earning/series`, `GET /driver/rides/cancelled`, `GET /driver/wallet/withdraw-config`, `GET /driver/wallet/withdrawals`, `POST /driver/bank-detail/resolve`.
- `account-status` now has `steps`, `progress` and `review_eta_hours`. Notifications now have `title`, `category`, `body` and `unread_count`, with optional paging and single mark-read.
- `verify-otp` returns a `session` (access and refresh tokens). `select-method-register` and `resend-otp` return `otp: { length: 6, expires_in_seconds: 300 }`.
- Public transport no longer needs a NIN, NIN name and BVN on `add-vehicle`.
- **Still open (workarounds in section 11):** the Firestore handover-code leak, the one-call delivery complete, the request list, banks list (needs one code system), and the rest of BACKEND-REQUESTS.md.

## Share your badge (verified movers)

No backend change. The app draws the badge image on the phone from data it already has (name, photo, trips, rating, since) and opens the native share sheet with the PNG and a caption. Entry points, in order: the approval celebration (share icon beside Go online), a one-time card on Home (hidden after the first share), and Account > Share my badge. Prototype: js/badge.js. Store flag: account.badge.shared (local only).
