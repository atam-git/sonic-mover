# Sonic Mover App — Product Document

**Product:** Sonic Mover (the new Sonic driver app)
**Version:** 1.0, based on the approved prototype
**Date:** 2026-12-23
**Status:** Prototype complete. Backend ready on branch `feature/driver-redesign-backend` (not yet merged to `main`). App build not started.
**Owner:** Product owner, Sonic
**Readers:** product, design, mobile engineering, backend engineering, QA, support

This document says what the new app is, who it is for, what it must do, and how we will know it works. It is the "what and why". For the "how", use the companion documents listed in section 14.

---

## 1. Summary

Sonic Mover is the app our movers (drivers, riders and couriers) use to get verified, go online, accept deliveries, complete them, and get paid.

The current Flutter app does all of this, but the first hour is painful. Verification is confusing, status is shown in three different places, and a mover often cannot tell why they cannot go online. The redesign keeps every working capability and rebuilds the experience around one idea:

> **A mover should always know where they stand, what to do next, and why.**

The new design was built first as a clickable prototype (HTML, CSS and JavaScript, no backend) at `sonic-mover.vercel.app`. The prototype is the design reference. The product will be rebuilt in Flutter by extending the existing `front-end-driver` codebase.

---

## 2. Problem

What is wrong today, read from the current app and backend:

1. **Verification is the biggest drop-off risk.** Three different banners can appear on Home for one idea ("your account is not ready"). The checklist contradicts itself (the first item is locked until the last-listed item is done). A checkmark means "submitted", not "verified".
2. **Rejections are not shown where they can be fixed.** The admin's reason is visible, but "Fix and resubmit" opens the whole checklist, not the section that failed.
3. **The identity check opens a blank spinner and then a full-screen third-party page** with no preparation (what to have ready, how long it takes).
4. **Going online while blocked gives no explanation.**
5. **The mover is never told they are approved.** The backend supports an approval pop-up that the app does not use.
6. **The sign-up flow wastes steps.** After the code is confirmed, the mover is sent to the login screen to type their details again.
7. **Navigation is inconsistent.** The home tab is called "Rides Request". Earnings and Rating are pushed pages that redraw their own bottom bar. Settings is a fourth full page.
8. **Wording is mixed:** KYC, ID confirmation, documents, personal info, registration, driver, mover.
9. **The backend offers things the app never uses:** typed notifications with deep links, an unread count, structured account status with reasons, per-day earnings.

---

## 3. Goals and non-goals

### 3.1 Goals

| # | Goal | How the design meets it |
|---|---|---|
| G1 | More movers finish verification, faster | One Verification Center, four plain steps, one next action, reasons shown where they can be fixed |
| G2 | Fewer "why can't I go online?" questions to support | Status Card on Home and an explain sheet on the online toggle |
| G3 | Faster, calmer trips | One trip screen, a single complete-delivery screen, large type, few controls |
| G4 | Movers trust their money | Honest fare breakdown, the saved verified bank as the only payout destination, clear withdrawal states |
| G5 | One voice | "Mover" everywhere, "Identity check" instead of "KYC", sentence-case verbs on buttons |
| G6 | Accessible by default | AA contrast, 48 px targets, labelled inputs, reduced-motion respected |

### 3.2 Non-goals for version 1

- New order types, pricing changes or dispatch rules.
- Languages other than English.
- A customer-rating flow for movers (the backend has no endpoint for a mover to rate a customer).
- Changing how earnings are calculated. A mover earns the delivery fee only, never the service fee.
- Removing the 4-digit delivery code (see section 9).

---

## 4. Users

| Who | Situation | What they need |
|---|---|---|
| **New mover** | Signing up for the first time, often on a mid-range Android phone with patchy data | A short, clear path from sign-up to "you can go online", with the time each step takes |
| **Waiting mover** | Submitted everything, waiting for review | Honest status ("Under review"), an expected time, a notification when it changes |
| **Rejected mover** | An admin rejected one section | The exact reason and a button that opens that section only |
| **Active mover** | Online, taking deliveries all day, often riding | Fast request cards, glanceable trip screen, no typing while moving |
| **Suspended mover** | Account suspended by admin | The reason, the date, what they can still see (wallet, history), and how to contact support |

Movers use one of five vehicle types: **car, bike, truck, bicycle, public transport.** Which documents are needed depends on the type.

---

## 5. Scope

### 5.1 In scope (everything the current app does, redesigned)

- **Sign-up and sign-in:** email and phone registration, 6-digit code by email or SMS, sign-in, Google and Apple sign-in, forgot and reset password, session expiry handling, app update prompts.
- **Verification:** vehicle, identity check, selfie with ID, bank account, review waiting state, approval celebration, rejection fixing, suspended screen.
- **Home:** map, online toggle, Status Card, requests, active trip.
- **Requests:** parcel and vendor request cards, details, counter-offer (parcel only), "another mover took this" state.
- **Trips:** to pickup, at pickup, waiting for vendor, to drop-off, complete delivery, cancel with reason, chat, voice call.
- **Money:** balance, earnings by period and day, trip payouts, withdraw to the saved bank, withdrawal history.
- **Activity:** trip history with filters, ratings, reviews.
- **Account:** profile, vehicle, bank, notifications, settings, help, log out, delete account.

### 5.2 Out of scope

Admin dashboards, customer app, vendor dashboard, dispatch and pricing logic.

---

## 6. Design principles

Every screen is checked against these.

1. **One next action.** One obvious primary button per screen.
2. **Say why.** Anything locked or blocked states the reason in plain words and offers the fix.
3. **One source of truth.** Verification state lives in one component (the Status Card) and one place to act (the Verification Center).
4. **Show real states.** Loading skeleton, empty, error with retry, offline, success. No blank screens.
5. **Never lose work.** Forms keep a draft. Leaving a changed form asks first.
6. **Thumb first.** Primary actions at the bottom, 48 px minimum targets, sheets instead of dialogs.
7. **Honest wording.** "Under review" is never "Verified".
8. **Same words everywhere.** Mover, Identity check, Selfie with your ID.
9. **Glanceable while riding.** Large type, few controls, no typing except the final code.
10. **Accessible.** AA contrast, visible focus, labels on every input, live regions for errors and toasts.
11. **Fast.** Short transitions, skeletons rather than spinners.

---

## 7. Information architecture

Bottom bar, four tabs, one shell for the whole app:

| Tab | Contents |
|---|---|
| **Home** | Map, online toggle, Status Card, requests and the active trip |
| **Money** | Balance, withdraw, earnings, payouts, withdrawal history |
| **Activity** | Trip history, ratings, reviews |
| **Account** | Profile, Verification Center, vehicle, bank, notifications, settings, help |

A fifth **Trip** tab with a green dot appears only while a trip is active. Notifications have a bell on Home and Account with an unread badge. Trip, chat, call and verification pages open full screen above the tab bar.

---

## 8. Feature requirements

Priority: **P0** must ship in version 1, **P1** should ship, **P2** later.

### 8.1 Verification (the centrepiece)

The backend has five sections. The mover sees **four steps**:

| Step | Backend section(s) | Why this order |
|---|---|---|
| 1. Your vehicle | vehicle | The vehicle type decides what the identity check asks for |
| 2. Identity check | personal info and documents | One check (NIN, BVN, licence where required, face match) fills both |
| 3. Selfie with your ID | ID confirmation | Needs the identity check first |
| 4. Bank account | bank account | Where withdrawals go |

Five visible states, one look everywhere: **Locked, Not started, In progress, Under review, Needs fixing, Verified.**

| ID | Requirement | Priority |
|---|---|---|
| V1 | Verification Center lists the four steps with state, reason and one action each | P0 |
| V2 | Status Card on Home replaces all banners and links to the Center | P0 |
| V3 | A locked step says why it is locked and what unlocks it | P0 |
| V4 | A rejected step shows the admin's reason and opens that step only | P0 |
| V5 | Identity check shows a preparation screen first: what to have ready, how long it takes | P0 |
| V6 | Going online while blocked opens a sheet naming the missing steps | P0 |
| V7 | A one-time "You are verified" celebration, then never again until re-approved | P0 |
| V8 | Suspended screen: reason, date, what still works, support contacts. Not dismissible | P0 |
| V9 | Vehicle form adapts to the type; fields shown only when needed | P0 |
| V10 | Bank step looks up the account name at once and verifies on save (no admin) | P0 |
| V11 | Identity step auto-verifies when the identity provider reports success, unless an admin rejected it before | P0 |
| V12 | A "review time" line on the waiting screen (backend value: 24 hours) | P1 |
| V13 | Warn before editing name, date of birth or photo on a verified account (it sends personal info back to review) | P1 |

**Rule of review:** vehicle and the selfie photo are reviewed by an admin. Identity and bank are verified automatically unless an admin previously rejected them.

### 8.2 Sign-up and sign-in

| ID | Requirement | Priority |
|---|---|---|
| A1 | Create account: first and last name (letters only), email, phone, password with live rules, confirmation, consent | P0 |
| A2 | Choose where to send the code (email or SMS) with the masked destination. Button reads "Send code" | P0 |
| A3 | 6-box code entry with paste, auto-advance, 5-minute countdown, resend, wrong-code state | P0 |
| A4 | After the code is confirmed the mover is signed in at once and lands in setup. The backend returns a session with the confirmation | P0 |
| A5 | Sign in with email or phone and password; Google and Apple | P0 |
| A6 | Forgot password sends a reset link by email; link expires in 5 minutes with a clear expired state | P0 |
| A7 | Session expired sheet when refresh fails | P1 |
| A8 | Soft and hard app-update prompts | P1 |

### 8.3 Home and requests

| ID | Requirement | Priority |
|---|---|---|
| H1 | Large online toggle; offline, online-waiting, request and active-trip states | P0 |
| H2 | While online the mover can leave the screen. A push alerts them to new requests | P0 |
| H3 | Request card: type chip (Parcel or Vendor), fare, pickup to drop-off, distance, auto-expire timer, Accept, Details, Decline | P0 |
| H4 | Counter-offer is available for Parcel only. Vendor orders are first-accept-wins | P0 |
| H5 | "Another mover took this" state | P0 |
| H6 | Waiting-for-customer state after a counter-offer, with Withdraw | P0 |
| H7 | Home summary in one call (status, balance, today's earnings, active order, unread count) | P1 |

### 8.4 Trips

| ID | Requirement | Priority |
|---|---|---|
| T1 | Trip stepper: to pickup, at pickup, waiting for vendor (vendor orders), to drop-off | P0 |
| T2 | Map with route, ETA, "Navigate" in the mover's chosen app (Google Maps or Waze) | P0 |
| T3 | One complete-delivery screen: 4-digit code from the customer and proof photo | P0 |
| T4 | Cancel with one of six reasons and an optional note, with the consequence in plain words | P0 |
| T5 | Chat: text only, quick replies, history after reopening, 500-character limit | P0 |
| T6 | Voice call with a microphone disclosure first | P0 |
| T7 | "Customer cancelled" full-screen interrupt | P0 |
| T8 | Reopen an order from a push notification (order by id) | P1 |

Cancel reasons: Vehicle issues; Incorrect or unable pick-up; Customer unreachable; Traffic or road closure; Emergency or health; Other reason.

### 8.5 Money

| ID | Requirement | Priority |
|---|---|---|
| M1 | Balance, today, week and month earnings, per-day chart | P0 |
| M2 | Trip payouts list and payout detail with an honest fare breakdown | P0 |
| M3 | Withdraw: amount, destination is always the saved verified bank (name and last 4 digits shown), then a status tracker | P0 |
| M4 | Available balance = balance minus pending withdrawals | P0 |
| M5 | Blocked states: no verified bank, verification incomplete, suspended, nothing to withdraw | P0 |
| M6 | Withdrawal history with statuses | P0 |

### 8.6 Activity and account

| ID | Requirement | Priority |
|---|---|---|
| C1 | Trip history with Today, This week, This month, All filters; cancelled trips listed | P0 |
| C2 | Ratings summary and review cards | P0 |
| C3 | Profile: photo (locked once identity is complete, with the reason), name, birth date, phone. Email is read-only | P0 |
| C4 | Notifications with title, category, deep link, unread badge, mark one or all read | P0 |
| C5 | Settings: navigation app, sounds, permission status for location and microphone with fix buttons | P1 |
| C6 | Help: support contacts, FAQs, report a problem | P1 |
| C7 | Delete account: lists what is lost, blocked while an order is active, typed confirmation | P0 |

---

## 9. Business rules (confirmed against the backend)

These are facts the app must respect. They are not design choices.

- **Earnings:** the mover earns the delivery fee only. The service fee is never paid to the mover.
- **Order types:** parcel orders allow counter-offers. Vendor orders do not.
- **Delivery code:** 4 digits, created at pickup, entered at drop-off.
- **Sign-up code:** 6 digits, valid for 5 minutes.
- **One vehicle per mover.** A rejected vehicle can be replaced.
- **Bank account:** verified at once by account-name lookup. The holder name comes from the bank, not the mover. Changing the bank sends the mover a notification. Withdrawals always go to the saved verified bank.
- **Withdrawals:** the request carries only the amount. Pending withdrawals reduce the available balance. There is no minimum, maximum or fee today.
- **Bank codes:** every app uses Flutterwave bank codes. The list comes from the backend and is cached for 24 hours.
- **Suspended movers** can sign in and see account status, notifications, wallet, earnings and history. They cannot go online, accept orders or withdraw.
- **Truck vehicles:** plate number is optional. **Public transport:** no NIN or BVN is asked.
- **Photo lock:** the profile photo cannot change once the identity check is complete.
- **Email cannot be changed** in the app.
- **Delete account** is blocked only while the mover has an active order.

---

## 10. Content and tone

- Sentence case. Verbs on buttons ("Send code", "Complete delivery").
- Money as ₦12,500. Times are relative within a day, absolute after.
- Errors say what happened and what to do. Raw server text is never shown.
- Short, warm Nigerian-English where it helps ("Oya, you are good to go").
- Use "mover", never "driver", in anything the user reads.

---

## 11. Visual design (summary)

Full tokens are in `PLAN.md` section 7.

- **Brand:** confident Sonic red `#ED1B24`, warm neutrals, pill buttons, large rounded cards, a 12-point starburst as the signature shape.
- **Type:** Archivo (heavy italic) for headlines, Fraunces italic for small accents, Inter for text.
- **Colour roles:** green for verified, orange for review and warnings, one "mood" ground per screen (red, deep, ink, cream).
- **Dark mode:** supported, follows the system or the mover's choice.
- **Motion:** springy and quick, under 250 ms for transitions. Confetti on approval. Everything is removed when the system asks for reduced motion.
- **Map:** soft grey land, white roads, route in Sonic red.

---

## 12. Non-functional requirements

| Area | Requirement |
|---|---|
| Accessibility | AA contrast; every input labelled; focus visible; errors and toasts announced; text scales; reduced motion respected |
| Performance | Screen content within a skeleton, never a blank screen; list pages load in pages, not all at once |
| Network | Works on slow data. Every failed call shows a retry. Pull-to-refresh re-fetches account status, orders and wallet |
| Background | Location is sent while online, including when the app is in the background. New requests arrive by push |
| Security | The app never receives password hashes, tokens or other mover fields it does not need (a leak in wallet history was fixed) |
| Privacy | Bank and identity numbers are shown masked. No personal data in URLs |
| Compatibility | Installed app versions keep working while the new app rolls out. All backend changes are additive |

---

## 13. Success measures (proposed, no baseline yet)

We have no measured baseline. The first task of the pilot is to capture one. These are proposals to agree with the product owner.

| Measure | What it tells us |
|---|---|
| Share of new sign-ups that reach "can go online", and median time to get there | Whether verification got easier |
| Drop-off at each verification step | Which step still hurts |
| Share of rejected steps fixed within 24 hours | Whether the fix-it path works |
| Support contacts tagged "cannot go online" or "verification" per 100 new movers | Whether the explanations work |
| Request accept rate and time from request to accept | Whether request cards are clear |
| Median time on the complete-delivery screen | Whether the final step is quick |
| Withdrawal success rate and "where is my money" contacts | Whether money flows are trusted |
| Crash-free sessions | Stability |

Suggested analytics events: sign-up started and completed, code verified, each verification step started and submitted, step rejected and fixed, approval seen, online toggled (with blocked reason if blocked), request shown, accepted, declined or expired, counter-offer sent, trip stage changes, delivery completed, withdrawal requested and result.

---

## 14. Dependencies and status

### 14.1 Backend

All needed backend work is built, tested live and pushed on **`feature/driver-redesign-backend`** in `sonic-back-end`. It is additive, so merging to `main` does not affect the installed driver app or any other app. Nothing here has to wait for the app.

It adds: cancel reasons, vehicle rules, daily earnings, cancelled trips, withdrawal info and history, account-name lookup, verification steps in account status, notification titles, categories, unread count and paging, a session returned with code confirmation, one order by id, chat history, a home summary, and a single Flutterwave bank code system.

**Held back until the new app ships:** removing `verification_code` from the shared order record (the customer app and vendor dashboard read it), enforcing offer limits, a minimum age rule, default list paging, the identity provider endpoint change, a hard block, and mover cancel on vendor orders.

### 14.2 Prototype choices that the backend does not back yet

These are shown in the prototype. Each needs a product decision before build.

| Prototype shows | Backend today | Decision needed |
|---|---|---|
| PIN confirmation before a withdrawal | No PIN or OTP exists | Build it, use OTP, or drop it |
| "About 24 hours" review time | The backend sends 24 as a placeholder | Confirm the real promise |
| Demand zones on the map | No endpoint | Build, or remove |
| Request countdown | No expiry rule found in the backend | Confirm the expiry rule |
| Counter-offer bounds (min, max, suggested) | No bounds exist | Define the rule |
| Withdrawal fee and arrival time | None exist | Confirm there is no fee |

### 14.3 Companion documents

| Document | For | Where |
|---|---|---|
| `PLAN.md` | Full design plan, audit, screen inventory, design tokens | prototype repo |
| `APP-DEVELOPER-HANDOFF.md` | Screen-by-screen UI work for the Flutter developer | prototype repo |
| `APP-DEVELOPER-BACKEND-FIXES.md` | What the app must change to use the new backend | prototype repo and backend `docs/` |
| `BACKEND-REQUESTS.md` | Ranked backend requests and rollout safety | prototype repo |
| `docs/DRIVER_APP_ADDITIONS.md` | Request and response shapes of the new endpoints | backend branch |

---

## 15. Release plan

1. **Merge the backend branch to `main`** and deploy. No app change needed.
2. **Build the shell** in Flutter: tab bar, theme, routing, shared components.
3. **Build verification and sign-up** (the biggest win). Ship first to a small group.
4. **Build Home, requests and trips.**
5. **Build Money, Activity and Account.**
6. **Pilot** with a small group of new movers. Capture the baseline measures.
7. **Full rollout.** After most movers are on the new version, switch on the held-back backend items.

Phases 3 to 5 can ship as updates to the existing app rather than a big-bang replacement.

---

## 16. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Old and new app versions live side by side | Confusing support cases | Backend stays additive; phase the hold-back items after rollout |
| Identity provider (Dojah) outage or slow response | Movers stuck at step 2 | Clear "taking longer than usual" state and retry; admin fallback exists |
| Admin review of vehicle and selfie is slow | Movers wait, then churn | Show the review time honestly; notify the moment it changes |
| Old bank rows lack the Flutterwave code | Payout problems for old accounts | Run the existing backfill script; the backend still translates old codes |
| Withdrawal PIN is promised but not built | Design and backend out of step | Decide in section 14.2 before the money screens are built |
| Real-device performance on low-end phones | Janky map and sheets | Test on a low-end Android early; keep motion light |

---

## 17. Open questions for the product owner

1. Confirm the name: "Sonic Mover" and "mover" everywhere.
2. Withdrawal protection: PIN, OTP, or none for version 1?
3. What review time do we promise (the placeholder is 24 hours)?
4. Keep or remove demand zones and the request countdown?
5. Define counter-offer limits, or leave them open?
6. Is chat allowed after delivery? Today the thread stays readable until the trip is completed.
7. Should a mover be able to rate a customer? It needs a new backend endpoint.
8. English only for version 1, or add another language?

---

## 18. Glossary

| Term | Meaning |
|---|---|
| Mover | A driver, rider or courier on Sonic. The word shown to users |
| Parcel order | A package sent person to person. Allows counter-offers |
| Vendor order | An order from a shop. First mover to accept gets it |
| Identity check | The NIN, BVN, licence and face check that replaces "KYC" in the UI |
| Status Card | The single card on Home that shows verification state |
| Verification Center | The one page where the four steps are listed and acted on |
| Standing | The backend's overall account state: active, pending review, setup incomplete, action required, suspended |
| Delivery code | The 4-digit code the customer gives the mover at drop-off |
