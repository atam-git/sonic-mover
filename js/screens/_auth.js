import { h, html } from "../ui.js";
import { icon } from "../icons.js";
import { heroScreen } from "../hero.js";

// Shared auth layout: red hero with headline, white sheet with form, sticky footer.
export function authLayout({ title, subtitle, small, kick, mood = "red", back = true, body, footer, onBack }) {
  return heroScreen({ mood, kick, small, big: title, sub: subtitle, back, onBack, body: h("div.stack.gap-4", {}, body), footer });
}

export const demoHint = (text) =>
  h("div.banner.banner-info", {}, html(icon("info", "ico-sm")), h("div", {}, h("span.banner-title", { text: "Demo" }), text));

// Google and Apple sign-in (POST /driver/google, /driver/apple). Both buttons are always shown, labelled clearly.
import { call } from "../api.js";
import { go } from "../router.js";
import * as store from "../store.js";
export function socialButtons() {
  const g = `<svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.6a4.8 4.8 0 01-2.1 3.1v2.6h3.4c2-1.8 3.1-4.5 3.1-7.6z"/><path fill="#34A853" d="M12 22c2.8 0 5.2-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.800-4.300H2.700v2.700A10 10 0 0012 22z"/><path fill="#FBBC05" d="M6.200 13.600a6 6 0 010-3.800V7.100H2.700a10 10 0 000 9.200z"/><path fill="#EA4335" d="M12 5.900c1.500 0 2.900.5 4 1.600l3-3A10 10 0 002.700 7.100l3.500 2.700C7 7.700 9.300 5.900 12 5.900z"/></svg>`;
  const a = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M16.400 12.600c0-2.400 2-3.500 2-3.600-1.100-1.600-2.800-1.800-3.400-1.800-1.400-.2-2.800.8-3.500.8s-1.800-.8-3-.8c-1.500 0-3 .9-3.800 2.300-1.600 2.800-.4 7 1.200 9.300.8 1.100 1.700 2.400 2.900 2.300 1.200 0 1.600-.7 3-.7s1.800.7 3 .7 2-1.100 2.800-2.200c.9-1.300 1.200-2.500 1.200-2.600-.1 0-2.400-.9-2.400-3.700zM14.100 5.700c.6-.8 1.100-1.800.9-2.900-.9 0-2 .6-2.700 1.400-.6.700-1.100 1.800-1 2.800 1.100.1 2.100-.5 2.800-1.300z"/></svg>`;
  const go_ = async (who) => { await call(() => {}, { ms: 900 }); store.update("session", (s) => ({ ...s, onboarded: true, loggedIn: true })); go("/home", { replace: true }); };
  const mk = (cls, ic, label, who) => h("button.btn.btn-secondary", { type: "button", style: { flex: 1 }, onclick: (e) => { e.currentTarget.classList.add("loading"); go_(who); } }, html(ic), label);
  return h("div.stack.gap-3", {}, h("div.row.gap-3", { style: { color: "var(--muted)", fontSize: "13px" } }, h("div", { style: { flex: 1, height: "1px", background: "var(--line)" } }), "or", h("div", { style: { flex: 1, height: "1px", background: "var(--line)" } })),
    h("div.stack.gap-2", {}, mk("g", g, "Continue with Google", "google"), h("button.btn.btn-dark", { type: "button", onclick: (e) => { e.currentTarget.classList.add("loading"); go_("apple"); } }, html(a), "Sign in with Apple")));
}
