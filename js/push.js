// Simulated push notifications (FCM). The foreground handler shows a toast and stores the notification, like notification_helper.dart.
import * as store from "./store.js";
import { toast } from "./ui.js";
import { go, currentPath } from "./router.js";
import { freshOrders } from "./mock-data.js";

const add = (n) => store.update("notifications", (l) => [{ id: "n" + Date.now() + Math.random(), read: false, at: new Date().toISOString(), ...n }, ...l]);

export function pushNewRequest() {
  const s = store.get();
  if (!s.online) return toast("Go online first to receive requests", { type: "info" });
  const fresh = freshOrders().incoming;
  store.update("orders.incoming", (l) => (l.length ? l : fresh));
  add({ kind: "order", title: "New delivery request nearby", body: "Ikeja City Mall to Lekki Phase 1, ₦6,500." });
  toast("Ikeja City Mall to Lekki Phase 1", { type: "info", title: "New delivery request" });
}

// A step that the backend verifies on its own (identity check, bank lookup) can complete the account: no admin involved.
// Backend: sendDriverApproved() runs when standing becomes active, so the approval pop-up shows and a push is sent.
export function afterAutoVerify() {
  const a = store.get().account;
  if (a.standing !== "active" || !a.approval?.show_modal) return false;
  add({ kind: "account", title: "You are approved", body: "Everything is verified. You can go online and start taking orders." });
  go("/verify/approved", { replace: true });
  return true;
}

export function pushBankChanged() {
  // Security notice. Title and body come from the backend; shown as a warning toast.
  const n = { kind: "account", title: "Your bank account was changed", body: "If this was not you, contact support right away." };
  add(n);
  toast(n.body, { type: "warning", title: n.title, ms: 6000 });
}

export function pushCustomerMessage(text = "Hello, I am at the gate. Please call me.") {
  const o = store.get().orders.active;
  if (!o) return toast("Accept a trip first", { type: "info" });
  store.update("chat." + o.id, (l) => [...(l || []), { id: "m" + Date.now(), from: "them", text, at: new Date().toISOString(), status: "sent" }]);
  const onChat = currentPath().startsWith(`/trip/${o.id}/chat`);
  if (!onChat) {
    store.update("chatUnread." + o.id, (n) => (n || 0) + 1);
    toast(text, { type: "info", title: o.customer.name, ms: 4000 });
  }
}

// Admin approved the account: backend sends a push and account-status flips to active. Tap goes to the celebration.
export function pushApproved() {
  store.adminApproveAll();
  add({ kind: "account", title: "You are approved", body: "Your account is verified. You can go online." });
  // Waiting on the review screens: go straight to the celebration. Elsewhere: a push toast, tap to open it.
  if (currentPath().startsWith("/verify")) return go("/verify/approved");
  toast("Tap to see it. You can go online now.", { type: "success", title: "You are approved", ms: 7000, onClick: () => go("/verify/approved") });
}
