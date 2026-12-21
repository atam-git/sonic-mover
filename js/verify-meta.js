// Copy and helpers for the 4 verification steps. One source of truth for hub, status card and step screens.
import * as store from "./store.js";

export const STEPS = {
  vehicle: { n: 1, mood: "red", small: "tell us about", big: "your ride", title: "Your vehicle", short: "Vehicle", ic: "car", time: "3 min", why: "Tell us what you ride or drive. This also decides which ID check you do next.", path: "/verify/vehicle" },
  identity: { n: 2, mood: "deep", small: "let us confirm", big: "who you are", title: "Verify your identity", short: "Identity", ic: "id", time: "3 min", why: "Confirm who you are with a government ID. Handled by our partner Dojah.", path: "/verify/identity" },
  selfie: { n: 3, mood: "red", small: "look this way,", big: "face check", title: "Face check", short: "Face check", ic: "selfie", time: "1 min", why: "A quick live photo of your face. We match it to the photo on your ID.", path: "/verify/selfie" },
  bank: { n: 4, mood: "deep", small: "where we", big: "pay you", title: "Bank account", short: "Bank", ic: "bank", time: "1 min", why: "Where we send your earnings. We confirm the account name with your bank.", path: "/verify/bank" },
};

export const STATE_LABEL = {
  locked: "Locked",
  not_started: "Start",
  in_progress: "Continue",
  under_review: "In review",
  verified: "Verified",
  needs_fixing: "Fix now",
};

export const STATE_CHIP = {
  locked: ["", "Locked"],
  not_started: ["action", "To do"],
  in_progress: ["action", "In progress"],
  under_review: ["info", "In review"],
  verified: ["success", "Verified"],
  needs_fixing: ["danger", "Needs fixing"],
};

export const LOCK_REASON = {
  identity: "Finish \"Your vehicle\" first. Your vehicle type decides which ID check you take.",
  selfie: "Finish \"Your vehicle\" and \"Verify your identity\" first. Your face is matched to your ID.",
};

// The one step the driver should do now (first non-verified, non-review step that is unlocked), preferring fixes.
export function nextStep(s = store.get()) {
  const v = store.stepsView(s);
  return v.find((x) => x.state === "needs_fixing") || v.find((x) => ["in_progress", "not_started"].includes(x.state)) || null;
}

// BICYCLE and PUBLIC_TRANSPORT use the Dojah flow without a driver's licence (backend licenceRequired rule).
export const identityWidget = (s = store.get()) => (["BICYCLE", "PUBLIC_TRANSPORT"].includes(s.vehicle.type) ? "no_licence" : "regular");
