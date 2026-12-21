import { h, html, field, button, sheet, toast, gateButton, pokeGates } from "../ui.js";
import { icon } from "../icons.js";
import { stepLayout } from "./_step.js";
import * as store from "../store.js";
import { call, rules } from "../api.js";
import { go } from "../router.js";
import { afterAutoVerify } from "../push.js";
import { identityWidget } from "../verify-meta.js";
import { checkList } from "../checks.js";
import { demoNet } from "../api.js";

// One step: the ID check. Dojah widget (simulated). Needs camera and microphone. Can be resumed.
// Not asked here, because the Dojah webhook fills them on success: date of birth, name and the profile photo (the selfie).
const ID_TYPES = { regular: [["nin", "NIN slip or card", "id"], ["dl", "Driver's licence", "car"], ["passport", "International passport", "globe"], ["vin", "Voter's card", "file"]], no_licence: [["nin", "NIN slip or card", "id"], ["passport", "International passport", "globe"], ["vin", "Voter's card", "file"]] };

export default function () {
  const s = store.get();
  const kind = identityWidget();
  const secP = s.account.sections.personal_info, secD = s.account.sections.documents;
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } });

  const paint = () => {
    const rej = secD.status === "rejected" ? secD : secP.status === "rejected" ? secP : null;
    const kyc = store.get().drafts.kyc;
    let body, footer;
    {
      body = h("div.stack.gap-4", {}, rej ? banner(rej.reason || "Please review and resubmit") : null,
        ...[["Have your ID in your hand", "id"], ["Good light, no glare", "bolt"], ["Camera and microphone on. The check needs both.", "camera"], ["About 3 minutes", "clock"]].map(([t, i]) => h("div.row.gap-3", {}, h("div.avatar", { style: { background: "var(--blush)", color: "var(--red)" }, html: icon(i) }), h("div.bold", { style: { color: "var(--ink)" }, text: t }))),
        kyc ? h("div.banner.banner-info", {}, html(icon("refresh", "ico-sm")), h("div", {}, h("span.banner-title", { text: "You started this check" }), "Continue where you left off. Nothing is lost.")) : null,
        kind === "no_licence" ? h("div.banner.banner-info", {}, html(icon("info", "ico-sm")), "No driver's licence needed for your vehicle type.") : null,
        h("div.banner.banner-info", {}, html(icon("lock", "ico-sm")), "Your ID is encrypted and only used to confirm who you are."),
        null);
      footer = button(rej ? "Retry identity check" : kyc ? "Continue check" : "Start identity check", { onClick: start });
    }
    root.replaceChildren(stepLayout("identity", { body, footer, dirty: () => false }));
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
    // Backend (Dojah webhook): a passed check marks personal info and documents verified at once. Only a check that follows an admin
    // rejection goes back to the admin to decide again.
    const wasRejected = ["personal_info", "documents"].some((k) => store.get().account.sections[k]?.status === "rejected");
    store.setSection(["personal_info", "documents"], wasRejected ? "pending" : "verified");
    toast(wasRejected ? "An admin will check it again and tell you." : "Your ID is confirmed. One more step.", { type: "success", title: wasRejected ? "ID submitted" : "Identity verified" });
    if (!afterAutoVerify()) go("/verify/selfie", { replace: true });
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
          body.append(h("div.viewfinder", { style: { borderRadius: "20px", minHeight: "250px" } }, h("div.hint", { text: `Place your ${l} in the frame. Avoid glare.` }), h("div.frame.card-frame")));
          setFoot(button("Capture ID", { icon: "camera", onClick: async () => { await call(() => {}, { ms: 700 }); stage = 2; save(); render(); } }), button("Back", { kind: "btn-ghost", onClick: () => { stage = 0; save(); render(); } }));
        } else if (stage === 2) {
          // Dojah document analysis (POST /api/v1/document/analysis): reads the text, checks it is genuine and in date.
          const cl = checkList(["Reading your ID", "Checking it is genuine", "Checking it is not expired"]);
          body.append(h("div.scan", {}, h("div.arc"), h("div.ph", { html: icon("id", "ico-lg") })), cl.el);
          setFoot(button("Checking...", { disabled: true }));
          const fail = demoNet.idFail;
          demoNet.idFail = null;
          cl.run(fail === "glare" ? 0 : fail === "expired" ? 2 : -1).then((r) => {
            if (!body.isConnected) return;
            if (r.ok) { stage = 3; save(); return render(); }
            const msg = fail === "glare" ? "We could not read your ID. There is glare or it is blurry. Retake it in good light and fill the frame." : "This ID has expired. Use a valid ID.";
            body.append(h("div.banner.banner-danger.mt-3", {}, html(icon("alert", "ico-sm")), h("div", {}, h("span.banner-title", { text: "ID not accepted" }), msg)));
            setFoot(button("Retake ID photo", { icon: "camera", onClick: () => { stage = 1; save(); render(); } }), button("Choose another ID", { kind: "btn-ghost", onClick: () => { stage = 0; save(); render(); } }));
          });
        } else {
          // What the check read. Shown read-only: the driver confirms it is theirs. The webhook stores name and date of birth.
          const d = store.get().driver;
          const l = types.find((t) => t[0] === id)?.[1] || "ID";
          const row = (k, v) => h("div.row.between", {}, h("span.muted", { text: k }), h("b", { text: v }));
          body.append(h("div.stack.gap-3", {}, h("div.center.stack.gap-2", { style: { alignItems: "center", padding: "4px 0" } }, h("div.avatar.avatar-lg", { style: { background: "var(--success-tint)", color: "var(--success)" }, html: icon("check", "ico-lg") }), h("h3", { text: "We read your ID" })),
            h("div.card.stack.gap-2", {}, row("Name", (d.name || "").toUpperCase()), row("ID", l), row("Status", "Valid")),
            h("p.small.muted", { text: "Not your ID? Go back and retake it. Next, a quick face check." })));
          setFoot(button("Submit ID", { onClick: async () => { await call(() => {}, { ms: 800 }); close(true); } }), button("Retake", { kind: "btn-ghost", onClick: () => { stage = 1; save(); render(); } }));
        }
      };
      render();
    } });
  }
  paint();
  root.dataset.mood = "deep";
  return root;
}
