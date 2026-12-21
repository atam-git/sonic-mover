import { h, html, field, selectField, button, toast, gateButton, pokeGates } from "../ui.js";
import { icon } from "../icons.js";
import { stepLayout } from "./_step.js";
import * as store from "../store.js";
import { call, rules } from "../api.js";
import { go } from "../router.js";
import { VEHICLE_TYPES, BRANDS, COLORS } from "../mock-data.js";

// POST /driver/add-vehicle. Required fields depend on vehicle_type (see mock-data.js VEHICLE_TYPES).
export default function () {
  const v = structuredClone(store.get().vehicle);
  let type = v.type, photo = !!v.photo, cert = v.certificate, touched = false;
  const mark = () => (touched = true);
  const grid = h("div.choice-grid");
  const err = (t) => h("div.error.hidden", { style: { color: "var(--red)", fontWeight: 600, fontSize: "13px" }, text: t });
  const typeErr = err("Choose your vehicle");
  const dyn = h("div.stack.gap-6");
  const paintTypes = () => grid.replaceChildren(...VEHICLE_TYPES.map((t) => h("button.choice", { "aria-pressed": String(type === t.id), onclick: () => { type = t.id; touched = true; paintTypes(); typeErr.classList.add("hidden"); paintDyn(); } }, html(icon(t.icon)), h("b", { text: t.label }), h("span.small.muted", { text: t.note }))));
  let F = {};
  const years = Array.from({ length: 25 }, (_, i) => String(new Date().getFullYear() - i)).map((y) => ({ value: y, label: y }));
  const colors = COLORS.map((c) => ({ value: c, label: c }));
  const paintDyn = () => {
    const t = VEHICLE_TYPES.find((x) => x.id === type);
    F = {}; dyn.replaceChildren();
    if (!t) return;
    if (t.details === "none") {
      dyn.append(h("div.banner.banner-success", {}, html(icon("shieldcheck", "ico-sm")), h("div", {}, h("span.banner-title", { text: "Nothing else to add" }), "Public transport movers need no vehicle details, photo or papers.")));
      return;
    }
    const parts = [];
    if (t.details === "select") {
      const brands = BRANDS[t.id];
      F.brand = selectField({ label: "Brand", name: "brand", options: Object.keys(brands).map((b) => ({ value: b, label: b })), value: v.brand, searchable: true, placeholder: "Select", onChange: (b) => { F.model.setOptions(brands[b].map((m) => ({ value: m, label: m }))); F.model.value = ""; mark(); } });
      F.model = selectField({ label: "Model", name: "model", options: (brands[v.brand] || []).map((m) => ({ value: m, label: m })), value: v.model, searchable: true, placeholder: "Select", onChange: mark });
      parts.push(F.brand.el, F.model.el);
    } else {
      const opt = t.details === "optional";
      F.brand = field({ label: opt ? "Brand" : t.id === "TRUCK" ? "Truck name" : "Brand", name: "brand", value: v.brand, optional: opt, validate: opt ? undefined : rules.required("Brand"), onInput: mark });
      F.model = field({ label: "Model", name: "model", value: v.model, optional: opt, validate: opt ? undefined : rules.required("Model"), onInput: mark });
      parts.push(F.brand.el, F.model.el);
    }
    const row2 = [];
    if (t.year) { F.year = selectField({ label: "Year", name: "year", options: years, value: v.year, placeholder: "Select", onChange: mark }); row2.push(h("div.grow", {}, F.year.el)); }
    F.color = selectField({ label: "Colour", name: "color", options: colors, value: v.color, placeholder: "Select", onChange: mark }); row2.push(h("div.grow", {}, F.color.el));
    parts.push(h("div.row.gap-3", { style: { alignItems: "flex-start" } }, ...row2));
    if (t.plate) { F.plate = field({ label: "Plate number", name: "plate", value: v.plate, validate: rules.plate, help: "Exactly as on your plate.", onInput: (val, el) => { el.value = val.toUpperCase(); mark(); } }); parts.push(F.plate.el); }
    if (t.seats) { F.seats = field({ label: "Seats", name: "seats", value: v.seats, inputmode: "numeric", maxlength: 2, optional: true, onInput: (val, el) => { el.value = val.replace(/\D/g, ""); mark(); } }); parts.push(F.seats.el); }
    dyn.append(h("div.stack.gap-4", {}, ...parts));
    const media = [];
    if (t.image) { media.push(photoBtn, photoErr); paintPhoto(); }
    if (t.certificate) { media.push(certRow, certErr); paintCert(); }
    if (media.length) dyn.append(h("div.stack.gap-3", {}, h("h3", { text: t.certificate ? "Photo and papers" : "Photo" }), ...media));
  };
  const photoBtn = h("button.photo-slot", { onclick: async () => { await call(() => {}, { ms: 500 }); photo = true; touched = true; paintPhoto(); photoErr.classList.add("hidden"); } });
  const paintPhoto = () => { pokeGates(); photoBtn.className = "photo-slot" + (photo ? " filled" : ""); photoBtn.replaceChildren(html(icon(photo ? "image" : "camera", "ico-lg")), photo ? "Photo added. Tap to retake" : "Take a photo of your vehicle", ...(photo ? [h("span.tick", { html: icon("check", "ico-sm") })] : [])); };
  const photoErr = err("Add a photo of your vehicle");
  const certErr = err("Upload your vehicle papers");
  const certRow = h("button.list-row.no-lead.card", { style: { width: "100%", boxShadow: "inset 0 0 0 2px var(--line)" }, onclick: async () => { if (!cert) { await call(() => {}, { ms: 400 }); cert = "vehicle-papers.pdf"; } else cert = null; touched = true; paintCert(); certErr.classList.add("hidden"); } });
  const paintCert = () => { pokeGates(); certRow.replaceChildren(html(icon("file")), h("div.grow", {}, h("div.bold", { text: cert || "Upload vehicle papers" }), h("div.small.muted", { text: cert ? "Tap to remove" : "Registration or proof of ownership. PDF or photo." })), html(icon(cert ? "close" : "upload", "ico-sm"))); };
  paintTypes(); paintDyn();
  const submit = button("Submit vehicle", { onClick: async () => {
    const t = VEHICLE_TYPES.find((x) => x.id === type);
    typeErr.classList.toggle("hidden", !!t);
    if (!t) return toast("Choose your vehicle first", { type: "warning" });
    let bad = false;
    const need = (f, msg) => { if (!f) return; const e = f.value ? "" : msg; f.setError(e); if (e) bad = true; };
    if (t.details === "select") { need(F.brand, "Choose a brand"); need(F.model, "Choose a model"); }
    else if (t.details === "text") { ["brand", "model"].forEach((k) => { const e = rules.required(k === "brand" ? "Name" : "Model")(F[k].value); F[k].setError(e); if (e) bad = true; }); }
    if (t.details !== "none") { need(F.color, "Choose a colour"); if (t.year) need(F.year, "Choose the year"); }
    if (t.plate) { const e = rules.plate(F.plate.value); F.plate.setError(e); if (e) bad = true; }
    if (t.image && !photo) { photoErr.classList.remove("hidden"); bad = true; }
    if (t.certificate && !cert) { certErr.classList.remove("hidden"); bad = true; }
    if (bad) return toast("Check the highlighted fields", { type: "warning", title: "Almost there" });
    await call(() => {}, { ms: 800 });
    store.set((st) => ({ ...st, vehicle: { type, brand: F.brand?.value || "", model: F.model?.value || "", year: F.year?.value || "", color: F.color?.value || "", plate: F.plate?.value || "", seats: F.seats?.value || "", photo, certificate: cert } }));
    store.setSection("vehicle", "pending");
    toast("Vehicle saved. Next, confirm who you are.", { type: "success", title: "Vehicle submitted" });
    go("/verify/identity", { replace: true });
  } });
  // Enable Submit only when everything this vehicle type needs is filled. Rules mirror POST /driver/add-vehicle.
  const complete = () => {
    const t = VEHICLE_TYPES.find((x) => x.id === type);
    if (!t) return false;
    if (t.details === "none") return true;
    const filled = (f) => !!f && !!String(f.value || "").trim();
    if (t.details !== "optional" && !(filled(F.brand) && filled(F.model))) return false;
    if (!filled(F.color) || (t.year && !filled(F.year))) return false;
    if (t.plate && rules.plate(F.plate?.value || "")) return false;
    if (t.image && !photo) return false;
    if (t.certificate && !cert) return false;
    return true;
  };
  gateButton(submit, complete);
  return stepLayout("vehicle", { dirty: () => touched, body: h("div.stack.gap-6", {}, h("div.stack.gap-3", {}, h("h3", { text: "What do you use?" }), grid, typeErr), dyn), footer: submit });
}
