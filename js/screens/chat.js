import { h, html, toast, closeAllOverlays } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { call, friendly } from "../api.js";
import { dayLabel, timeShort } from "../format.js";

// Driver to customer chat for the active order. Backend: POST /driver/chat { order_id, message }.
// Incoming messages arrive in real time from Firestore. The backend exposes no read receipts, typing state or attachments, so none are shown.
const QUICK = ["I am on my way", "I have arrived", "Please come outside", "Running a few minutes late", "Cannot find the address"];
const MAX = 500;

export default function (ctx) {
  const key = ctx.params.id;
  const o = store.get().orders.active;
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 }, "data-chat": key });
  let draft = "";
  if (store.get().chatUnread?.[key]) store.update("chatUnread." + key, 0);

  const thread = () => store.get().chat[key] || [];
  const save = (list) => store.update("chat." + key, list);

  const log = h("div.stack.gap-2", { role: "log", "aria-live": "polite", "aria-label": "Conversation with " + (o?.customer.name || "customer"), style: { flex: 1, overflowY: "auto", padding: "16px 16px 8px", scrollbarWidth: "none" } });
  const jump = h("button.chip.chip-dark.hidden", { style: { position: "absolute", left: "50%", bottom: "150px", transform: "translateX(-50%)", minHeight: "40px", padding: "0 16px", zIndex: 5, boxShadow: "var(--shadow-2)" }, onclick: () => { log.scrollTop = log.scrollHeight; jump.classList.add("hidden"); }, text: "New message ↓" });
  log.addEventListener("scroll", () => { if (log.scrollHeight - log.scrollTop - log.clientHeight < 40) jump.classList.add("hidden"); });

  const paintLog = (stick = true) => {
    const near = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
    const list = thread();
    log.replaceChildren();
    if (!list.length) {
      log.append(h("div.empty", { style: { margin: "auto" } }, h("div.art", { html: icon("chat", "ico-lg") }), h("h3", { text: "No messages yet" }), h("p", { text: "Say hello, or tap a quick reply below." })));
      return;
    }
    let lastDay = "";
    list.forEach((m, i) => {
      const day = dayLabel(m.at);
      if (day !== lastDay) { lastDay = day; log.append(h("div.tiny.muted.center.bold", { style: { margin: "8px 0" }, text: day })); }
      const mine = m.from === "me";
      const failed = m.status === "failed";
      log.append(h("div.stack", { style: { alignItems: mine ? "flex-end" : "flex-start", gap: "2px" } },
        h("div.bubble." + (mine ? "me" : "them"), { style: { fontSize: "16px", opacity: m.status === "sending" ? 0.7 : 1 }, "aria-label": `${mine ? "You" : o?.customer.name}: ${m.text}. ${timeShort(m.at)}${failed ? ". Not sent" : ""}`, text: m.text }),
        failed
          ? h("button", { style: { color: "var(--red)", fontWeight: 700, fontSize: "13px", minHeight: "32px" }, onclick: () => resend(i), text: "Not sent. Tap to retry" }, )
          : h("span.tiny.muted", { text: m.status === "sending" ? "Sending…" : timeShort(m.at) })));
    });
    if (stick || near) log.scrollTop = log.scrollHeight;
  };

  const send = async (text) => {
    text = text.trim();
    if (!text) return;
    const msg = { id: "m" + Date.now(), from: "me", text, at: new Date().toISOString(), status: "sending" };
    save([...thread(), msg]);
    try {
      await call(() => {}, { ms: 600 });
      save(thread().map((m) => (m.id === msg.id ? { ...m, status: "sent" } : m)));
    } catch (e) {
      save(thread().map((m) => (m.id === msg.id ? { ...m, status: "failed" } : m)));
      toast("Check your connection, then tap Not sent under the message to retry.", { type: "error", title: "Message not sent" });
    }
  };
  const resend = async (i) => {
    const m = thread()[i];
    save(thread().filter((_, k) => k !== i));
    await send(m.text);
  };

  const input = h("textarea", { rows: 1, maxlength: MAX, "aria-label": "Message", placeholder: "Write a message", style: { flex: 1, border: 0, outline: 0, background: "transparent", resize: "none", fontSize: "16px", lineHeight: "1.4", padding: "13px 0", minHeight: "0", height: "48px", maxHeight: "110px", overflowY: "hidden", fontFamily: "inherit" } });
  const sendBtn = h("button.icon-btn", { "aria-label": "Send message", disabled: true, style: { background: "var(--red)", color: "#fff", width: "48px", height: "48px" }, html: icon("send") });
  const grow = () => { input.style.height = "48px"; input.style.height = Math.min(110, Math.max(48, input.scrollHeight)) + "px"; input.style.overflowY = input.scrollHeight > 110 ? "auto" : "hidden"; sendBtn.disabled = !input.value.trim(); };
  input.addEventListener("input", grow);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendBtn.click(); } });
  sendBtn.addEventListener("click", () => { const t = input.value; input.value = ""; grow(); send(t); input.focus(); });

  const quick = h("div.filter-chips", { role: "group", "aria-label": "Quick replies", style: { padding: "2px 16px", margin: 0 } }, ...QUICK.map((t) => h("button", { style: { minHeight: "44px" }, text: t, onclick: () => send(t) })));

  const head = h("div.row.gap-3", { style: { padding: "8px 12px", background: "var(--card)", boxShadow: "0 1px 0 var(--line)", flex: "none" } },
    h("button.icon-btn", { "aria-label": "Back to delivery", html: icon("back"), onclick: () => history.back() }),
    h("div.avatar", { "aria-hidden": "true", text: (o?.customer.name || "C").split(" ").map((p) => p[0]).join("") }),
    h("div.grow", {}, h("div.bold", { style: { color: "var(--ink)" }, text: o?.customer.name || "Customer" }), h("div.tiny.muted", { text: o ? `${o.type === "VENDOR" ? "Vendor order" : "Package"} · ${o.title}` : "Delivery" })),
    h("button.icon-btn", { "aria-label": "Call " + (o?.customer.name || "customer"), style: { background: "var(--field)" }, html: icon("phone"), onclick: () => go(`/trip/${key}/call`) }));

  const tip = h("div.banner.banner-info", { style: { margin: "8px 16px 0", flex: "none" } }, html(icon("shield", "ico-sm")), "Keep this chat about the delivery. Never share your own phone or bank details.");

  const composer = h("div.stack.gap-2", { style: { padding: "8px 0 calc(12px + var(--safe-bottom))", background: "var(--card)", boxShadow: "0 -1px 0 var(--line)", flex: "none" } }, quick,
    h("div.row.gap-2", { style: { padding: "0 12px 0 16px", alignItems: "flex-end" } }, h("div.control", { style: { flex: 1, minHeight: "50px", padding: "0 16px", borderRadius: "26px", alignItems: "center" } }, input), sendBtn));

  root.append(head, tip, h("div", { style: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column", position: "relative" } }, log, jump), composer);
  // Incoming messages from the demo panel or Firestore.
  const un = store.subscribe(() => { paintLog(false); if (log.scrollHeight - log.scrollTop - log.clientHeight > 80 && thread().at(-1)?.from === "them") jump.classList.remove("hidden"); if (store.get().chatUnread?.[key]) store.update("chatUnread." + key, 0); });
  ctx.onCleanup(un);
  if (!thread().length) save([]);
  paintLog(true);
  return root;
}
