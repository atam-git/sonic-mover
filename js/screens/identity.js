import { h, html, field, button, sheet, toast } from "../ui.js";
import { icon } from "../icons.js";
import { stepLayout } from "./_step.js";
import * as store from "../store.js";
import { call, rules } from "../api.js";
import { go } from "../router.js";
import { identityWidget } from "../verify-meta.js";

// Two parts in one step, matching the backend sections personal_info and documents.
//  1. About you: date of birth (18+) and profile photo. Name comes from signup. Email cannot be changed here.
//  2. ID check: Dojah widget (simulated). Needs camera and microphone. Can be resumed.
const ID_TYPES = { regular: [["nin", "NIN slip or card", "id"], ["dl", "Driver's licence", "car"], ["passport", "International passport", "globe"], ["vin", "Voter's card", "file"]], no_licence: [["nin", "NIN slip or card", "id"], ["passport", "International passport", "globe"], ["vin", "Voter's card", "file"]] };

// Local photo checks the app does before upload (profile_photo_validator.dart): size, blank, too dark, overexposed.
const PHOTO_RESULTS = [null, { msg: "This photo is too dark. Please retake it in better lighting." }];

const ageOk = (v) => { if (!v) return "Enter your date of birth"; const d = new Date(v), n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a >= 18 ? "" : "You must be 18 or older"; };

export default function () {
  const s = store.get();
  const kind = identityWidget();
  const secP = s.account.sections.personal_info, secD = s.account.sections.documents;
  const detailsDone = secP.status !== "not_submitted" && secP.status !== "rejected" || !!s.drafts.identityDetails;
  let photo = !!s.driver.photo, showDetails = !detailsDone;
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  const dob = field({ label: "Date of birth", name: "dob", type: "date", value: s.driver.dob || "", validate: ageOk, help: "Must be 18 or older. Used only to match your ID." });
  const photoErr = h("div.error.hidden", { style: { color: "var(--red)", fontWeight: 600, fontSize: "13px" } });
  const photoBtn = h("button.photo-slot", { style: { aspectRatio: "16/9" }, onclick: async () => {
    await call(() => {}, { ms: 600 });
    const force = store.get().demoPhotoFail;
    if (force) { photoErr.textContent = PHOTO_RESULTS[1].msg; photoErr.classList.remove("hidden"); store.set({ demoPhotoFail: false }); return; }
    photo = true; photoErr.classList.add("hidden"); paintPhoto(); toast("Photo looks good", { type: "success", ms: 1600 });
  } });
  const paintPhoto = () => { photoBtn.className = "photo-slot" + (photo ? " filled" : ""); photoBtn.style.aspectRatio = "16/9"; photoBtn.replaceChildren(html(icon(photo ? "user" : "camera", "ico-lg")), photo ? "Profile photo added. Tap to retake" : "Take a clear photo of your face", ...(photo ? [h("span.tick", { html: icon("check", "ico-sm") })] : [])); };

  const paint = () => {
    const rej = secD.status === "rejected" ? secD : secP.status === "rejected" ? secP : null;
    const kyc = store.get().drafts.kyc;
    let body, footer;
    if (showDetails) {
      paintPhoto();
      body = h("div.stack.gap-4", {}, rej ? banner(rej.reason || "Please review and resubmit") : null,
        h("div.card.row.gap-3", { style: { background: "var(--field)", boxShadow: "none" } }, html(icon("user")), h("div.grow", {}, h("b", { style: { color: "var(--ink)" }, text: s.driver.name }), h("div.small.muted", { text: s.driver.email })), h("span.tiny.muted", { text: "From signup" })),
        dob.el, h("div.stack.gap-2", {}, h("b", { style: { color: "var(--ink)" }, text: "Profile photo" }), s.driver.photo_locked ? h("div.banner.banner-info", {}, html(icon("lock", "ico-sm")), "Your photo is locked after verification.") : photoBtn, photoErr, h("p.tiny.muted", { text: "Face clearly visible. Good light. No sunglasses. At least 300 × 300 px." })));
      footer = button("Save and continue", { onClick: async () => {
        const e = ageOk(dob.value); dob.setError(e);
        if (!photo) { photoErr.textContent = "Add a profile photo"; photoErr.classList.remove("hidden"); }
        if (e || !photo) return;
        await call(() => {}, { ms: 600 });
        store.set((st) => ({ ...st, driver: { ...st.driver, dob: dob.value, photo: true }, drafts: { ...st.drafts, identityDetails: true } }));
        showDetails = false; paint();
      } });
    } else {
      body = h("div.stack.gap-4", {}, rej ? banner(rej.reason || "Please review and resubmit") : null,
        ...[["Have your ID in your hand", "id"], ["Good light, no glare", "bolt"], ["Camera and microphone on. The check needs both.", "camera"], ["About 3 minutes", "clock"]].map(([t, i]) => h("div.row.gap-3", {}, h("div.avatar", { style: { background: "var(--blush)", color: "var(--red)" }, html: icon(i) }), h("div.bold", { style: { color: "var(--ink)" }, text: t }))),
        kyc ? h("div.banner.banner-info", {}, html(icon("refresh", "ico-sm")), h("div", {}, h("span.banner-title", { text: "You started this check" }), "Continue where you left off. Nothing is lost.")) : null,
        kind === "no_licence" ? h("div.banner.banner-info", {}, html(icon("info", "ico-sm")), "No driver's licence needed for your vehicle type.") : null,
        h("div.banner.banner-info", {}, html(icon("lock", "ico-sm")), "Your ID is encrypted and only used to confirm who you are."),
        detailsDone ? h("button.btn.btn-ghost.btn-sm", { onclick: () => { showDetails = true; paint(); }, text: "Edit date of birth or photo" }) : null);
      footer = button(rej ? "Retry identity check" : kyc ? "Continue check" : "Start identity check", { onClick: start });
    }
    root.replaceChildren(stepLayout("identity", { subtitle: showDetails ? "Two quick things first. Then we check your ID." : undefined, body, footer, dirty: () => false }));
    root.firstChild.dataset.mood = "deep";
  };
  const banner = (t) => h("div.banner.banner-danger", {}, html(icon("alert", "ico-sm")), h("div", {}, h("span.banner-title", { text: "Last attempt was rejected" }), t));

  async function start() {
    const p = store.get().permissions;
    if (p.camera !== "granted" || p.microphone !== "granted") {
      const ok = await sheet({ title: "Allow camera and microphone", build: ({ body, setFoot, close }) => {
        body.append(h("div.stack.gap-3", {}, h("div.avatar.avatar-md", { style: { background: "var(--blush)", color: "var(--red)" }, html: icon("camera") }), h("p", { text: "The identity check records a short selfie video and reads your ID. It cannot start without the camera and the microphone." })));
        setFoot(button("Allow", { onClick: () => { store.update("permissions", (x) => ({ ...x, camera: "granted", microphone: "granted" })); close(true); } }), button("Not now", { kind: "btn-ghost", onClick: () => close(false) }));
      } });
      if (!ok) return toast("Camera and microphone access are required for identity verification. Enable them in Settings.", { type: "warning", title: "Permission needed", ms: 4500 });
    }
    const done = await widget();
    if (!done) return;
    store.update("drafts.kyc", null);
    store.setSection(["personal_info", "documents"], "pending");
    toast("We will tell you the moment it is checked.", { type: "success", title: "ID submitted" });
    go("/verify/selfie", { replace: true });
  }

  // Simulated Dojah widget. Closing mid-way saves the stage so the next launch resumes (KycReferenceStore).
  function widget() {
    return sheet({ title: "Identity check", dismissible: true, build: ({ body, setFoot, close }) => {
      const saved = store.get().drafts.kyc || { stage: 0, id: null };
      let { stage, id } = saved;
      const types = ID_TYPES[kind];
      const save = () => store.update("drafts.kyc", { stage, id });
      const render = () => {
        body.replaceChildren();
        if (stage === 0) {
          body.append(h("p.muted.mb-4", { text: "Choose the ID you will use." }), ...types.map(([k, l, ic]) => h("button.option", { onclick: () => { id = k; stage = 1; save(); render(); } }, h("span.row.gap-3", {}, html(icon(ic)), l), html(icon("chevron", "ico-sm")))));
          setFoot(button("Cancel", { kind: "btn-ghost", onClick: () => close(false) }));
        } else if (stage === 1) {
          const l = types.find((t) => t[0] === id)?.[1] || "ID";
          body.append(h("div.viewfinder", { style: { borderRadius: "20px", minHeight: "250px" } }, h("div.hint", { text: `Place your ${l} in the frame` }), h("div.frame.card-frame")));
          setFoot(button("Capture ID", { icon: "camera", onClick: async () => { await call(() => {}, { ms: 700 }); stage = 2; save(); render(); } }), button("Back", { kind: "btn-ghost", onClick: () => { stage = 0; save(); render(); } }));
        } else if (stage === 2) {
          body.append(h("div.viewfinder", { style: { borderRadius: "20px", minHeight: "250px" } }, h("div.hint", { text: "Look at the camera and follow the prompts" }), h("div.frame.oval")));
          setFoot(button("Start liveness check", { icon: "selfie", onClick: async () => { await call(() => {}, { ms: 1200 }); stage = 3; save(); render(); } }));
        } else {
          body.append(h("div.center.stack.gap-3", { style: { alignItems: "center", padding: "12px 0" } }, h("div.avatar.avatar-lg", { style: { background: "var(--success-tint)", color: "var(--success)" }, html: icon("check", "ico-lg") }), h("h3", { text: "All captured" }), h("p.muted", { text: "We read your details from the ID. Submit to finish." })));
          setFoot(button("Submit", { onClick: async () => { await call(() => {}, { ms: 800 }); close(true); } }));
        }
      };
      render();
    } });
  }
  paint();
  root.dataset.mood = "deep";
  return root;
}
