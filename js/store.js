// Single store with localStorage persistence. No backend: this is the whole "server state".
import { SCENARIOS, defaultState } from "./mock-data.js";

const KEY = "sonic-mover-redesign/v2";
let state = load();
const subs = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...defaultState(), ...JSON.parse(raw) };
  } catch (e) {}
  return defaultState();
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {}
}

export const get = () => state;

export function set(patch) {
  state = typeof patch === "function" ? patch(state) : { ...state, ...patch };
  persist();
  subs.forEach((fn) => fn(state));
}

export function update(path, value) {
  const keys = path.split(".");
  const next = structuredClone(state);
  let o = next;
  for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]] ??= {};
  o[keys.at(-1)] = typeof value === "function" ? value(o[keys.at(-1)]) : value;
  state = next;
  persist();
  subs.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}

export function reset() {
  state = defaultState();
  persist();
  subs.forEach((fn) => fn(state));
}

export function applyScenario(id) {
  const s = SCENARIOS[id];
  if (!s) return;
  const base = defaultState();
  state = s(base);
  persist();
  subs.forEach((fn) => fn(state));
}

// ---- Derived account model (mirrors GET /driver/account-status) ----
export const STEP_ORDER = ["vehicle", "identity", "selfie", "bank"];

export function stepStatus(s = state) {
  const sec = s.account.sections;
  const worst = (...keys) => {
    const sts = keys.map((k) => sec[k].status);
    if (sts.includes("rejected")) return "rejected";
    if (sts.every((x) => x === "verified")) return "verified";
    if (sts.every((x) => x === "not_submitted")) return "not_submitted";
    return "pending";
  };
  return {
    vehicle: sec.vehicle,
    identity: { status: worst("personal_info", "documents"), reason: sec.personal_info.reason || sec.documents.reason, rejected_at: sec.personal_info.rejected_at || sec.documents.rejected_at, sections: ["personal_info", "documents"] },
    selfie: sec.id_confirmation,
    bank: sec.bank_account,
  };
}

export function stepsView(s = state) {
  const st = stepStatus(s);
  const draft = s.drafts || {};
  const out = [];
  STEP_ORDER.forEach((id, i) => {
    const base = st[id];
    let state_ = "not_started";
    if (base.status === "verified") state_ = "verified";
    else if (base.status === "rejected") state_ = "needs_fixing";
    else if (base.status === "pending") state_ = "under_review";
    else if (draft[id]) state_ = "in_progress";
    let locked = false;
    // identity needs vehicle (vehicle type picks the Dojah widget). Selfie needs identity.
    if (id === "identity") locked = st.vehicle.status === "not_submitted";
    if (id === "selfie") locked = st.vehicle.status === "not_submitted" || st.identity.status === "not_submitted";
    if (locked && state_ === "not_started") state_ = "locked";
    out.push({ id, state: state_, reason: state_ === "needs_fixing" ? (base.reason || "Please review and resubmit") : null, rejected_at: base.rejected_at || null, order: i + 1 });
  });
  return out;
}

export function standing(s = state) {
  return s.account.standing;
}

// Mirrors GET /driver/account-status: can_go_online is the server's call, standing alone is not enough.
export function canGoOnline(s = state) {
  return s.account.standing === "active" && s.account.can_go_online !== false;
}

// Mirrors account-status `notice`: { severity, title, message, action, sections, blocking }.
// action is one of wait | complete_setup | fix_and_resubmit | contact_support.
export function accountNotice(s = state) {
  const st = s.account.standing;
  if (st === "active") return null;
  if (st === "suspended") return s.account.notice || { severity: "error", title: "Account suspended", message: s.account.suspension?.reason || "Contact support.", action: "contact_support", sections: [], blocking: true };
  const view = stepsView(s);
  const fixing = view.filter((x) => x.state === "needs_fixing");
  if (st === "action_required" && fixing.length) return { severity: "error", title: fixing.length > 1 ? "A few steps need fixing" : "One step needs fixing", message: fixing[0].reason, action: "fix_and_resubmit", sections: fixing.map((x) => x.id), blocking: true };
  if (st === "pending_review") return { severity: "info", title: "We are reviewing your details", message: "Usually under 24 hours. We will notify you when you are approved.", action: "wait", sections: [], blocking: true };
  return { severity: "info", title: "Finish setup to start earning", message: "", action: "complete_setup", sections: view.filter((x) => x.state !== "verified").map((x) => x.id), blocking: true };
}

export function progress(s = state) {
  const v = stepsView(s);
  return { done: v.filter((x) => x.state === "verified").length, total: v.length };
}

// ---- Account mutations used by the verification flow (stand in for backend + admin review) ----
export function recomputeStanding() {
  const next = structuredClone(state);
  if (next.account.standing === "suspended") return;
  const sts = Object.values(next.account.sections).map((x) => x.status);
  let st = "setup_incomplete";
  if (sts.includes("rejected")) st = "action_required";
  else if (sts.every((x) => x === "verified")) st = "active";
  else if (sts.every((x) => x !== "not_submitted")) st = "pending_review";
  if (st === "active" && next.account.standing !== "active") next.account.approval = { show_modal: true };
  next.account.standing = st;
  next.account.can_go_online = st === "active";
  next.account.kyc_needs_retry = sts.includes("rejected");
  state = next;
  persist();
  subs.forEach((fn) => fn(state));
}

export function setSection(keys, status, reason = null) {
  const next = structuredClone(state);
  [].concat(keys).forEach((k) => (next.account.sections[k] = { status, reason, rejected_at: reason ? new Date().toISOString() : null }));
  state = next;
  persist();
  recomputeStanding();
}

// Demo only: play the admin. Approves every pending section.
export function adminApproveAll() {
  const next = structuredClone(state);
  Object.values(next.account.sections).forEach((s) => { if (s.status === "pending") s.status = "verified"; });
  state = next;
  persist();
  recomputeStanding();
}

export function adminReject(key, reason) {
  setSection(key, "rejected", reason);
}
