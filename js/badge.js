// "Verified mover" badge: one canvas renderer, one share sheet.
// The approval poster, the home nudge and the Account row all open the same sheet, so there is a single flow.
// Backend: none needed. The image is drawn on the phone from data the app already has.
import { h, html, sheet, button, toast } from "./ui.js";
import { icon } from "./icons.js";
import * as store from "./store.js";
import { hasPhoto, PHOTO } from "./avatar.js";
import { burstPath, scallop } from "./shapes.js";
import { initials } from "./format.js";

const SIZES = [["feed", "Feed", 1080, 1350], ["story", "Story", 1080, 1920], ["square", "Square", 1080, 1080]];
const DESIGNS = [["poster", "Poster"], ["pass", "Rider pass"], ["bold", "Bold"]];
const THEMES = {
  sonic: { name: "Red", sw: "#ED1B24", g: "#ED1B24", b: "#A9131A", t: "#fff", logo: "white", chip: "rgba(0,0,0,.22)", sp: ["#fff", "#12B76A", "#F5A524"] },
  night: { name: "Night", sw: "#1B1112", g: "#1B1112", b: "#2F1F21", t: "#fff", logo: "white", chip: "rgba(255,255,255,.14)", sp: ["#ED1B24", "#12B76A", "#fff"] },
  cream: { name: "Cream", sw: "#FFE9E5", g: "#FFE9E5", b: "#FFC9C1", t: "#B3121A", logo: "color", chip: "rgba(27,17,18,.08)", sp: ["#ED1B24", "#12B76A", "#F5A524"] },
  green: { name: "Green", sw: "#0E8F54", g: "#0E8F54", b: "#0A6F41", t: "#fff", logo: "white", chip: "rgba(0,0,0,.22)", sp: ["#fff", "#F5A524", "#fff"] },
};

const riderOf = (s = store.get()) => {
  const d = s.driver;
  return { name: d.name, first: d.first_name, trips: d.trips, rating: d.rating, year: new Date(d.since).getFullYear(), id: "SNC " + String(d.id).replace(/\D/g, ""), photo: hasPhoto(s) ? PHOTO : null };
};

const imgCache = {};
const loadImg = (src) => imgCache[src] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
// Canvas does not wait for web fonts. Load them first or the first render uses a fallback face.
const fontsReady = () => Promise.all(["italic 900 40px Archivo", "900 40px Archivo", "italic 600 40px Fraunces", "700 30px Inter", "500 30px Inter"].map((f) => document.fonts.load(f).catch(() => {})));

const caption = (r) => `Officially verified to ride with Sonic. Fast, safe deliveries, one trip at a time. #SonicMover #VerifiedRider`;

// ---- renderer -------------------------------------------------------------
export async function drawBadge(r, { size = "feed", theme = "sonic", design = "poster" } = {}, scale = 1) {
  await fontsReady();
  const [, , W, H] = SIZES.find((z) => z[0] === size);
  const T = THEMES[theme];
  const c = document.createElement("canvas");
  c.width = Math.round(W * scale); c.height = Math.round(H * scale);
  const x = c.getContext("2d");
  x.scale(scale, scale);
  const story = size === "story", sq = size === "square", m = 72;
  const top = story ? 210 : m, foot = story ? H - 200 : H - 56;
  const fnt = (f, st) => { x.font = f; try { x.fontStretch = st || "normal"; } catch (e) {} };
  const fit = (t, tpl, max, st, start) => { let z = start; do { fnt(tpl.replace("#", z), st); z -= 4; } while (x.measureText(t).width > max && z > 20); return z + 4; };
  const cx = W / 2;

  // ground + soft light
  x.fillStyle = T.g; x.fillRect(0, 0, W, H);
  const lg = x.createRadialGradient(W * 0.15, H * 0.08, 0, W * 0.15, H * 0.08, W * 0.9);
  lg.addColorStop(0, "rgba(255,255,255,.14)"); lg.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = lg; x.fillRect(0, 0, W, H);

  // header: logo + "Verified mover" pill
  const logo = await loadImg(`assets/img/logo-${T.logo}.png`);
  const lh = sq ? 58 : 66;
  x.drawImage(logo, m, top, (logo.width * lh) / logo.height, lh);
  fnt("700 30px Inter");
  const pt = "Verified mover", pw = x.measureText(pt).width + 78, ph = 58;
  x.fillStyle = T.chip; x.beginPath(); x.roundRect(W - m - pw, top, pw, ph, 29); x.fill();
  x.fillStyle = "rgba(18,183,106,.3)"; x.beginPath(); x.arc(W - m - pw + 32, top + ph / 2, 15, 0, 7); x.fill();
  x.fillStyle = "#12B76A"; x.beginPath(); x.arc(W - m - pw + 32, top + ph / 2, 9, 0, 7); x.fill();
  x.fillStyle = T.t; x.textBaseline = "middle"; x.textAlign = "left"; x.fillText(pt, W - m - pw + 54, top + ph / 2 + 1);
  x.textBaseline = "alphabetic";

  const dark = theme === "night";
  const P = dark ? { bg: "#2A1E20", ink: "#fff", mute: "#BFAFAA", line: "rgba(255,255,255,.14)" } : { bg: "#fff", ink: "#1B1112", mute: "#7A6460", line: "#EDE5E2" };

  // headline
  const L = story ? { ser: 80, serY: 410, big: 236 } : sq ? { ser: 58, serY: 200, big: 178 } : { ser: 70, serY: 240, big: 210 };
  x.textAlign = "center";
  fnt(`italic 600 ${L.ser}px Fraunces`); x.fillStyle = T.t; x.fillText(design === "bold" ? "I ride with Sonic," : "officially", cx, L.serY);
  fit(design === "bold" ? "verified" : "verified", "italic 900 #px Archivo", W - m * 2.2, "expanded", L.big);
  const bigB = L.serY + L.big * 0.84;
  x.fillText("verified", cx, bigB);

  // stat panel geometry
  const pad = sq ? 34 : story ? 48 : 38, nz = sq ? 54 : story ? 80 : 62, rs = sq ? 26 : story ? 34 : 28, vs = sq ? 0 : story ? 54 : 44, ls = story ? 26 : 22, fs = sq ? 24 : story ? 32 : 27;
  const nameB = pad + nz * 0.8, roleB = nameB + rs * 1.65, divY = roleB + rs * 1.05, valB = divY + pad * 0.75 + vs * 0.78, labB = valB + ls * 1.55;
  const panH = sq ? roleB + rs * 1.5 + pad * 0.9 : labB + pad * 0.8, panBot = foot - fs * 1.9, panTop = panBot - panH;
  const gapTop = bigB + L.big * 0.24, gapBot = panTop - 18;
  const R = Math.min((gapBot - gapTop) / 2.95, W * 0.21), cy = (gapTop + gapBot) / 2;

  // art behind the face
  const sp = (px, py, sz, col, rot) => { x.save(); x.translate(px, py); x.rotate(rot); x.scale(sz / 100, sz / 100); x.fillStyle = col; x.fill(new Path2D(burstPath(12, 50, 22))); x.restore(); };
  if (design === "pass") {
    // concentric rings instead of a burst
    x.save(); x.strokeStyle = T.b; x.lineWidth = 10; [1.35, 1.75, 2.2].forEach((k, i) => { x.globalAlpha = 0.9 - i * 0.25; x.beginPath(); x.arc(cx, cy, R * k, 0, 7); x.stroke(); }); x.restore();
  } else {
    x.save(); x.translate(cx, cy); x.rotate(0.12); const k = (R * (design === "bold" ? 1.9 : 1.52)) / 100; x.scale(k, k); x.fillStyle = T.b; x.fill(new Path2D(burstPath(12, 100, 64))); x.restore();
    sp(cx - R * 2.15, cy - R * 0.45, R * 0.5, T.sp[0], 0.2); sp(cx + R * 2.1, cy + R * 0.35, R * 0.44, T.sp[1], 0.5); sp(cx - R * 1.75, cy + R * 1.05, R * 0.28, T.sp[2], 0.1);
  }

  // face + seal
  x.save(); x.shadowColor = "rgba(60,0,4,.3)"; x.shadowBlur = 40; x.shadowOffsetY = 16; x.fillStyle = "#fff"; x.beginPath(); x.arc(cx, cy, R + R * 0.07, 0, 7); x.fill(); x.restore();
  x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip(); x.fillStyle = "#ED1B24"; x.fillRect(cx - R, cy - R, R * 2, R * 2);
  if (r.photo) { const im = await loadImg(r.photo); x.drawImage(im, cx - R, cy - R, R * 2, R * 2); }
  else { x.fillStyle = "#fff"; x.textAlign = "center"; fnt(`italic 900 ${R * 0.8}px Archivo`); x.fillText(initials(r.name), cx, cy + R * 0.28); }
  x.restore();
  const kk = (R * 0.36) / 56;
  x.save(); x.translate(cx + R * 0.74, cy + R * 0.7); x.scale(kk, kk); x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = 24 / kk; x.shadowOffsetY = 10 / kk; x.fillStyle = "#12B76A"; x.fill(new Path2D(scallop(14, 46, 10))); x.shadowColor = "transparent";
  x.strokeStyle = "#fff"; x.lineWidth = 9; x.lineCap = "round"; x.lineJoin = "round"; x.stroke(new Path2D("M-20 1 L-6 15 L22 -14")); x.restore();

  // info panel
  const px = m, pw2 = W - m * 2, rad = sq ? 30 : 38;
  x.save();
  if (!sq && design !== "bold") { const nc = new Path2D(); nc.rect(0, 0, W, H); [px, px + pw2].forEach((nx) => { const o = new Path2D(); o.arc(nx, panTop + divY, pad * 0.42, 0, Math.PI * 2); nc.addPath(o); }); x.clip(nc, "evenodd"); }
  x.shadowColor = "rgba(60,0,4,.22)"; x.shadowBlur = 36; x.shadowOffsetY = 14; x.fillStyle = P.bg; x.beginPath(); x.roundRect(px, panTop, pw2, panH, rad); x.fill(); x.restore();
  const ix = sq ? W / 2 : px + pad; x.textAlign = sq ? "center" : "left";
  fit(r.name, "900 #px Archivo", pw2 - pad * 2, "semi-expanded", nz); x.fillStyle = P.ink; x.fillText(r.name, ix, panTop + nameB);
  fnt(`600 ${rs}px Inter`); x.fillStyle = P.mute; x.fillText("Mover, Lagos", ix, panTop + roleB);
  if (sq) { fnt(`600 ${rs}px Inter`); x.fillStyle = P.ink; x.fillText(`${r.trips.toLocaleString("en-NG")} trips  \u00b7  ${r.rating} rating  \u00b7  ID ${r.id.replace("SNC ", "")}`, ix, panTop + roleB + rs * 1.5); x.textAlign = "left"; }
  else {
    const dy = panTop + divY;
    x.save(); x.strokeStyle = P.line; x.lineWidth = 3; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(px + pad * 0.7, dy); x.lineTo(px + pw2 - pad * 0.7, dy); x.stroke(); x.restore();
    const cols = [[r.trips.toLocaleString("en-NG"), "Trips done"], [String(r.rating), "Rating"], [String(r.year), "Mover since"]], cw = (pw2 - pad * 2) / 3;
    cols.forEach(([v, l], i) => {
      const cxx = ix + cw * i;
      if (i) { x.fillStyle = P.line; x.fillRect(cxx - pad * 0.5, panTop + divY + pad * 0.55, 2, labB - divY - pad * 0.7); }
      fnt(`900 ${vs}px Archivo`, "semi-expanded"); x.fillStyle = P.ink; x.textAlign = "left"; x.fillText(v, cxx, panTop + valB);
      if (i === 1) { const tw = x.measureText(v).width; x.save(); x.translate(cxx + tw + vs * 0.42, panTop + valB - vs * 0.36); x.scale(vs / 30, vs / 30); x.fillStyle = "#F5A524"; x.fill(new Path2D("M0 -10 L2.9 -4 L9.5 -3.1 L4.7 1.5 L5.9 8 L0 4.9 L-5.9 8 L-4.7 1.5 L-9.5 -3.1 L-2.9 -4Z")); x.restore(); }
      fnt(`500 ${ls}px Inter`); x.fillStyle = P.mute; x.fillText(l, cxx, panTop + labB);
    });
  }

  // footer
  fnt(`700 ${fs}px Inter`); x.fillStyle = T.t; x.textAlign = "left"; x.fillText("Ride with Sonic. Get the app.", m, foot);
  x.textAlign = "right"; fnt(`500 ${fs}px Inter`); x.fillText("Verified " + new Date().toLocaleDateString("en-NG", { month: "short", year: "numeric" }), W - m, foot);
  return new Promise((ok) => c.toBlob(ok, "image/png"));
}

// ---- share sheet ----------------------------------------------------------
// Opens with a ready preview and one big Share button. Design, size and colour are optional tweaks, not steps.
export function openBadge() {
  const r = riderOf();
  const o = { design: "poster", size: "feed", theme: "sonic" };
  let blob = null, url = "", token = 0;
  const img = h("img", { alt: "Your verified mover badge", style: { maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto", borderRadius: "10px", boxShadow: "0 10px 30px -12px rgba(0,0,0,.45)", display: "block", opacity: 0, transition: "opacity .25s" } });
  const frame = h("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", background: "var(--field)", borderRadius: "20px", padding: "14px", height: "min(36vh, 320px)", flex: "none", overflow: "hidden", boxSizing: "border-box" } }, img);
  const cap = h("textarea", { rows: 3, "aria-label": "Caption", style: { width: "100%", resize: "none", border: "1.5px solid var(--line)", borderRadius: "14px", padding: "12px 14px", font: "inherit", color: "var(--ink)", background: "var(--card, #fff)" } });
  cap.value = caption(r);

  const render = async () => {
    const id = ++token;
    img.style.opacity = "0.35";
    const b = await drawBadge(r, o, 0.5);
    if (id !== token) return;
    blob = b; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); img.src = url; img.style.opacity = "1";
  };
  const finalBlob = () => drawBadge(r, o, 1);
  const file = async () => new File([await finalBlob()], `sonic-verified-${r.first.toLowerCase()}.png`, { type: "image/png" });
  const done = () => store.update("account.badge", { shared: true });

  const seg = (label, key, items, swatch) => {
    const row = h("div", { role: "radiogroup", "aria-label": label, style: { display: "flex", gap: "8px", overflowX: "auto", padding: "2px 2px 6px" } });
    const paint = () => [...row.children].forEach((b) => b.setAttribute("aria-checked", String(b.dataset.k === o[key])));
    items.forEach(([k, t, extra]) => {
      const b = h("button", { type: "button", role: "radio", "data-k": k, "aria-label": t, onclick: () => { o[key] = k; paint(); render(); }, class: "badge-opt" + (swatch ? " sw" : "") }, swatch ? h("i", { style: { background: extra } }) : null, swatch ? null : t);
      row.append(b);
    });
    paint();
    return h("div.stack.gap-2", {}, h("div.small.bold", { style: { color: "var(--ink)" }, text: label }), row);
  };

  return sheet({ title: "Share your badge", build: ({ body, setFoot, close }) => {
    body.append(h("div.stack.gap-4", { style: { paddingBottom: "8px" } },
      frame,
      h("p.small.muted", { style: { margin: 0 }, text: "Your verified badge is ready. Post it so people know you ride with Sonic." }),
      seg("Design", "design", DESIGNS),
      seg("Size", "size", SIZES.map(([k, l]) => [k, l])),
      seg("Colour", "theme", Object.entries(THEMES).map(([k, t]) => [k, t.name, t.sw]), true),
      h("div.stack.gap-2", {}, h("div.small.bold", { style: { color: "var(--ink)" }, text: "Caption" }), cap)));
    const save = async () => {
      const f = await file(); const a = h("a", { href: URL.createObjectURL(f), download: f.name }); document.body.append(a); a.click(); a.remove();
      done(); toast("Badge saved", { type: "success" });
    };
    const share = async () => {
      const f = await file();
      if (navigator.canShare?.({ files: [f] })) {
        try { await navigator.share({ files: [f], text: cap.value }); done(); close(); return; } catch (e) { if (e?.name === "AbortError") return; }
      }
      await save(); // desktop browsers: no file share, so save the image instead
      try { await navigator.clipboard.writeText(cap.value); toast("Badge saved. Caption copied", { type: "success" }); } catch (e) {}
    };
    setFoot(button("Share", { icon: "share", onClick: share }), button("Save image", { kind: "btn-ghost", icon: "download", onClick: save }));
    render();
  } });
}

// Nudge shown on Home until the rider shares once. Returns null afterwards, so it never repeats.
export function badgeNudge() {
  const s = store.get();
  if (s.account.standing !== "active" || s.account.approval?.show_modal || s.account.badge?.shared) return null;
  return h("button.card", { style: { width: "100%", textAlign: "left" }, onclick: openBadge },
    h("div.row.gap-3", {}, h("div", { html: icon("shieldcheck"), style: { color: "var(--ok, #12B76A)" } }),
      h("div.grow", {}, h("div.bold", { style: { color: "var(--ink)" }, text: "You are a verified mover" }), h("div.small", { text: "Share your badge and tell people you ride with Sonic." })),
      html(icon("share", "ico-sm"))));
}
