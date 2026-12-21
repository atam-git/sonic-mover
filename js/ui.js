// UI kit: DOM helper, overlays, form fields, page chrome.
import { icon } from "./icons.js";
import { esc } from "./format.js";

// h("div.class#id", {onclick, html, attrs}, ...children)
export function h(sel, props = {}, ...kids) {
  if (typeof props === "string" || props instanceof Node || Array.isArray(props)) {
    kids.unshift(props);
    props = {};
  }
  const m = sel.match(/^([a-z0-9]+)?((?:[.#][\w-]+)*)$/i) || [];
  const el = document.createElement(m[1] || "div");
  (m[2] || "").replace(/([.#])([\w-]+)/g, (_, t, v) => (t === "." ? el.classList.add(v) : (el.id = v)));
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "html") el.innerHTML = v;
    else if (k === "text") el.textContent = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "class") v.split(" ").filter(Boolean).forEach((c) => el.classList.add(c));
    else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  append(el, kids);
  return el;
}

function append(el, kids) {
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false) continue;
    el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}

export const html = (s) => {
  const t = document.createElement("template");
  t.innerHTML = s.trim();
  return t.content.firstElementChild;
};

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// ---------- Layer (sheets, dialogs, toasts) ----------
const layer = () => document.getElementById("layer");

let toastBox;
export function toast(message, { type = "info", title = "", ms = 3200, onClick = null } = {}) {
  if (!toastBox) {
    toastBox = h("div.toasts", { role: "status", "aria-live": "polite" });
    layer().append(toastBox);
  }
  const ic = { success: "shieldcheck", error: "alert", info: "info", warning: "alert" }[type];
  const t = h("div.toast." + type, {}, html(icon(ic)), h("div", {}, title && h("span.t-title", { text: title }), message));
  if (onClick) { t.style.cursor = "pointer"; t.setAttribute("role", "button"); t.onclick = () => { t.remove(); onClick(); }; }
  toastBox.append(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => t.remove(), 300);
  }, ms);
}

const openOverlays = [];

function mountOverlay(node, scrim, { dismissible, onClose }) {
  const host = layer();
  host.append(scrim, node);
  requestAnimationFrame(() => {
    scrim.classList.add("show");
    node.classList.add("show");
  });
  const entry = { node, scrim, close };
  function close(result) {
    if (entry.closed) return;
    entry.closed = true;
    scrim.classList.remove("show");
    node.classList.remove("show");
    setTimeout(() => {
      scrim.remove();
      node.remove();
    }, 260);
    const i = openOverlays.indexOf(entry);
    if (i >= 0) openOverlays.splice(i, 1);
    onClose?.(result);
  }
  if (dismissible) scrim.addEventListener("click", () => close(undefined));
  openOverlays.push(entry);
  return entry;
}

export const closeTopOverlay = () => {
  const top = openOverlays.at(-1);
  if (top) top.close();
  return !!top;
};
export const closeAllOverlays = () => [...openOverlays].forEach((o) => o.close());

// Sheet. build(close) returns {body, foot} nodes or a node. Resolves with the value passed to close().
export function sheet({ title = "", dismissible = true, build, noGrab = false }) {
  return new Promise((resolve) => {
    const scrim = h("div.scrim");
    const body = h("div.sheet-body");
    const foot = h("div.sheet-foot.hidden");
    const head = h("div.sheet-head", {}, h("h3", { text: title }), dismissible && h("button.icon-btn", { "aria-label": "Close", html: icon("close"), onclick: () => entry.close() }));
    const node = h("div.sheet", { role: "dialog", "aria-modal": "true", "aria-label": title }, !noGrab && h("div.grab"), title && head, body, foot);
    const entry = mountOverlay(node, scrim, { dismissible, onClose: resolve });
    const api = {
      close: (v) => entry.close(v),
      body,
      setFoot(...kids) {
        foot.classList.toggle("hidden", !kids.length);
        foot.replaceChildren(...kids.flat().filter(Boolean));
      },
    };
    build(api);
  });
}

export function dialog({ title, message, icon: ic, tone = "info", actions = [], dismissible = true, content }) {
  return new Promise((resolve) => {
    const scrim = h("div.scrim");
    const tones = { info: "info", success: "success", danger: "danger", warning: "warning" };
    const node = h(
      "div.dialog",
      { role: "alertdialog", "aria-modal": "true" },
      ic && h("div.center.mb-4", {}, h("div.avatar.avatar-md", { style: { margin: "0 auto", background: `var(--${tones[tone]}-tint)`, color: `var(--${tones[tone]})` }, html: icon(ic, "ico-lg") })),
      h("h3.center", { text: title }),
      message && h("p.center.muted.mt-2", { text: message }),
      content,
      h(
        "div.actions",
        {},
        actions.map((a) =>
          h("button.btn." + (a.kind || "btn-primary"), { onclick: () => entry.close(a.value), text: a.label })
        )
      )
    );
    const entry = mountOverlay(node, scrim, { dismissible, onClose: resolve });
  });
}

export const confirmDialog = (o) =>
  dialog({
    ...o,
    actions: [
      { label: o.confirmLabel || "Confirm", value: true, kind: o.danger ? "btn-danger" : "btn-primary" },
      { label: o.cancelLabel || "Cancel", value: false, kind: "btn-ghost" },
    ],
  });

export function pickerSheet({ title, options, value, searchable = false }) {
  return sheet({
    title,
    build: ({ body, close }) => {
      const list = h("div.stack");
      const render = (q = "") => {
        list.replaceChildren(
          ...options
            .filter((o) => !q || o.label.toLowerCase().includes(q.toLowerCase()))
            .map((o) =>
              h("button.option", { role: "option", "aria-selected": String(o.value === value), onclick: () => close(o.value) }, h("span", {}, o.label, o.sub && h("span.sub", { text: o.sub })), o.value === value && html(icon("check")))
            )
        );
        if (!list.children.length) list.append(h("p.muted.center", { style: { padding: "24px" }, text: "No matches" }));
      };
      if (searchable) {
        const input = h("input", { placeholder: "Search", "aria-label": "Search", oninput: (e) => render(e.target.value) });
        body.append(h("div.control.mb-4", {}, html(icon("search", "ico-sm")), input));
      }
      render();
      body.append(list);
    },
  });
}

// ---------- Form fields ----------
export function field({ label, name, type = "text", value = "", placeholder = "", help = "", optional = false, prefix, suffix, inputmode, maxlength, autocomplete, readonly = false, onInput, validate, tick = true }) {
  const wrap = h("div.field");
  const input = h("input", { id: "f-" + name, name, type, value, placeholder: " ", inputmode, maxlength, autocomplete, readonly, "aria-describedby": "h-" + name });
  const tickEl = h("span.tick", { html: icon("check") });
  const ctl = h("div.control" + (readonly ? ".readonly" : ""), {}, prefix && h("span.prefix", { html: prefix.startsWith("<") ? prefix : esc(prefix) }), input, suffix, tick && validate ? tickEl : null);
  const msg = h("div#h-" + name);
  const setMsg = (err) => {
    ctl.classList.toggle("invalid", !!err);
    if (err) {
      ctl.classList.remove("valid");
      wrap.classList.remove("shake");
      void wrap.offsetWidth;
      wrap.classList.add("shake");
    }
    msg.className = err ? "error" : "help";
    msg.replaceChildren(...(err ? [html(icon("alert", "ico-sm")), err] : help ? [help] : []));
  };
  const paintValid = () => ctl.classList.toggle("valid", !!input.value && !!validate && !validate(input.value));
  setMsg("");
  wrap.classList.remove("shake");
  paintValid();
  input.addEventListener("focus", () => placeholder && (input.placeholder = placeholder));
  input.addEventListener("blur", () => {
    input.placeholder = " ";
    if (validate && input.value) setMsg(validate(input.value) || "");
    paintValid();
  });
  input.addEventListener("input", () => {
    if (ctl.classList.contains("invalid")) setMsg(validate?.(input.value) || "");
    onInput?.(input.value, input);
    paintValid();
  });
  wrap.append(h("label", { for: "f-" + name }, label, optional && h("span.opt", { text: " (optional)" })), ctl, msg);
  return { el: wrap, input, ctl, setError: setMsg, get value() { return input.value; }, set value(v) { input.value = v; paintValid(); pokeGates(); }, get valid() { return validate ? !!input.value && !validate(input.value) : !!input.value.trim(); } };
}

export function passwordField(opts) {
  const f = field({ ...opts, type: "password", prefix: undefined, autocomplete: opts.autocomplete || "current-password" });
  const btn = h("button.icon-btn", { type: "button", "aria-label": "Show password", html: icon("eye", "ico-sm"), style: { width: "36px", height: "36px", marginRight: "-8px" } });
  btn.addEventListener("click", () => {
    const show = f.input.type === "password";
    f.input.type = show ? "text" : "password";
    btn.innerHTML = icon(show ? "eyeoff" : "eye", "ico-sm");
    btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });
  f.ctl.append(btn);
  return f;
}

// Select-like field that opens a picker sheet.
export function selectField({ label, name, options, value = "", placeholder = "Select", searchable = false, onChange, disabled = false, help = "" }) {
  let current = value;
  const valEl = h("span.value");
  const btn = h("button.control.field-select", { type: "button", id: "f-" + name, disabled, "aria-haspopup": "listbox" }, valEl, html(icon("down", "ico-sm")));
  const msg = h("div.help", { text: help });
  const paint = () => {
    const o = options.find((x) => x.value === current);
    valEl.textContent = o ? o.label : placeholder;
    btn.classList.toggle("is-empty", !o);
    pokeGates();
  };
  paint();
  btn.addEventListener("click", async () => {
    const v = await pickerSheet({ title: label, options, value: current, searchable });
    if (v !== undefined) {
      current = v;
      paint();
      btn.classList.remove("invalid");
      onChange?.(v);
    }
  });
  const wrap = h("div.field", {}, h("label", { for: "f-" + name, text: label }), btn, msg);
  return {
    el: wrap,
    setOptions(o) { options = o; },
    get value() { return current; },
    get valid() { return !!current; },
    set value(v) { current = v; paint(); },
    setError(e) { btn.classList.toggle("invalid", !!e); msg.className = e ? "error" : "help"; msg.textContent = e || help; },
  };
}

export function otpInput(length = 6, onComplete) {
  const box = h("div.otp", { role: "group", "aria-label": "Verification code" });
  const inputs = Array.from({ length }, (_, i) =>
    h("input", { inputmode: "numeric", maxlength: "1", autocomplete: i === 0 ? "one-time-code" : "off", "aria-label": `Digit ${i + 1}` })
  );
  const read = () => inputs.map((i) => i.value).join("");
  inputs.forEach((inp, i) => {
    inp.addEventListener("input", () => {
      inp.value = inp.value.replace(/\D/g, "").slice(-1);
      inp.classList.toggle("filled", !!inp.value);
      box.classList.remove("invalid");
      if (inp.value && i < length - 1) inputs[i + 1].focus();
      if (read().length === length) onComplete?.(read());
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !inp.value && i > 0) inputs[i - 1].focus();
    });
    inp.addEventListener("paste", (e) => {
      const t = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, length);
      if (!t) return;
      e.preventDefault();
      t.split("").forEach((c, j) => {
        inputs[j].value = c;
        inputs[j].classList.add("filled");
      });
      inputs[Math.min(t.length, length - 1)].focus();
      if (t.length === length) onComplete?.(t);
    });
  });
  box.append(...inputs);
  return {
    el: box,
    get value() { return read(); },
    focus: () => inputs[0].focus(),
    error() { box.classList.add("invalid"); inputs.forEach((i) => (i.value = "")); inputs.forEach((i) => i.classList.remove("filled")); inputs[0].focus(); },
    clear() { inputs.forEach((i) => { i.value = ""; i.classList.remove("filled"); }); },
  };
}

// Button that shows a spinner while an async handler runs.
export function button(label, { kind = "btn-primary", onClick, icon: ic, disabled = false, small = false } = {}) {
  const b = h("button.btn." + kind + (small ? ".btn-sm" : ""), { type: "button", disabled }, ic && html(icon(ic, "ico-sm")), label);
  b.addEventListener("click", async (e) => {
    if (!onClick) return;
    b.classList.add("loading");
    b.disabled = true;
    try {
      await onClick(e);
    } finally {
      b.classList.remove("loading");
      b.disabled = b.gate ? !b.gate() : false;
    }
  });
  return b;
}

// ---------- Submit gating ----------
// Disable a primary button until the form can be submitted. isOk() is re-run on every input, change, click and poke.
// Why: a disabled button tells people the form is incomplete before they tap, instead of a shake and an error after.
export const pokeGates = () => document.dispatchEvent(new Event("gate"));
export function gateButton(btn, isOk) {
  btn.gate = isOk;
  const refresh = () => {
    if (!btn.isConnected && btn.wasConnected) return off();
    if (btn.isConnected) btn.wasConnected = true;
    if (!btn.classList.contains("loading")) btn.disabled = !isOk();
  };
  const later = () => { refresh(); setTimeout(refresh, 0); };
  const evs = ["input", "change", "click", "gate"];
  const off = () => evs.forEach((e) => document.removeEventListener(e, later, true));
  evs.forEach((e) => document.addEventListener(e, later, true));
  refresh();
  return refresh;
}

// ---------- Page chrome ----------
export function pageHeader({ title, subtitle, back = true, onBack, right }) {
  return h(
    "header",
    { class: "page-header" },
    back ? h("button.icon-btn", { "aria-label": "Back", html: icon("back"), onclick: onBack || (() => history.back()) }) : h("span.spacer"),
    h("div.grow", {}, h("h2.ph-title", { text: title }), subtitle && h("div.small.muted", { text: subtitle })),
    right
  );
}

export function statusChip(kind, text, ic) {
  return h("span.chip.chip-" + kind, {}, ic && html(icon(ic)), text);
}

export function skeletonRows(n = 3) {
  return h("div.stack.gap-3", {}, ...Array.from({ length: n }, () => h("div.card", {}, h("div.skel", { style: { width: "55%", height: "16px" } }), h("div.skel", { style: { width: "85%", height: "12px", marginTop: "10px" } }))));
}

export function emptyState({ ic = "box", title, text, action }) {
  return h("div.empty", {}, h("div.art", { html: icon(ic, "ico-lg") }), h("h3", { text: title }), text && h("p", { text }), action);
}

export function errorState({ onRetry, text = "Check your connection and try again." }) {
  return emptyState({ ic: "wifioff", title: "Could not load", text, action: button("Try again", { kind: "btn-secondary", onClick: onRetry }) });
}

export async function copyText(t) {
  try {
    await navigator.clipboard.writeText(t);
  } catch (e) {}
  toast("Copied", { type: "success", ms: 1500 });
}

// Slide-to-confirm control for critical actions.
export function slideConfirm(label, onDone) {
  const fill = h("div.fill");
  const knob = h("div.knob", { html: icon("chevron") });
  const wrap = h("div.slide", { role: "button", tabindex: "0", "aria-label": label }, fill, h("div.text", { text: label }), knob);
  let dragging = false, startX = 0, max = 0, done = false;
  const move = (x) => {
    const dx = Math.min(Math.max(0, x - startX), max);
    knob.style.transform = `translateX(${dx}px)`;
    fill.style.width = dx + 60 + "px";
    return dx;
  };
  knob.addEventListener("pointerdown", (e) => {
    if (done) return;
    dragging = true;
    startX = e.clientX;
    max = wrap.clientWidth - 60;
    knob.setPointerCapture(e.pointerId);
  });
  knob.addEventListener("pointermove", (e) => dragging && move(e.clientX));
  const end = async (e) => {
    if (!dragging) return;
    dragging = false;
    const dx = move(e.clientX);
    if (dx > max * 0.85) {
      done = true;
      wrap.classList.add("done");
      move(startX + max);
      await onDone();
    } else {
      knob.style.transition = fill.style.transition = "all 200ms";
      knob.style.transform = "";
      fill.style.width = "60px";
      setTimeout(() => (knob.style.transition = fill.style.transition = ""), 220);
    }
  };
  knob.addEventListener("pointerup", end);
  knob.addEventListener("pointercancel", end);
  wrap.addEventListener("keydown", async (e) => {
    if ((e.key === "Enter" || e.key === " ") && !done) {
      done = true;
      await onDone();
    }
  });
  wrap.reset = () => {
    done = false;
    wrap.classList.remove("done");
    knob.style.transform = "";
    fill.style.width = "60px";
  };
  return wrap;
}
