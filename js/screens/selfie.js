import { h, html, button, toast } from "../ui.js";
import { icon } from "../icons.js";
import { stepLayout } from "./_step.js";
import * as store from "../store.js";
import { call, demoNet } from "../api.js";
import { go } from "../router.js";
import { checkList } from "../checks.js";

// Face check. Dojah liveness (POST /api/v1/ml/liveness) then face compare to the ID photo
// (POST /api/v1/face/compare/document). The driver does not hold the ID: the live face is matched to the photo on the ID.
const FAILS = {
  sunglasses: ["Take off sunglasses or a hat, then try again.", 0],
  noface: ["We could not see your face. Keep it inside the oval in good light.", 0],
  nomatch: ["Your face did not match the photo on your ID. Try again in good light, facing the camera.", 2],
};

export default function () {
  const view = h("div.viewfinder", { style: { borderRadius: "20px", minHeight: "320px", flex: "none" } });
  const slot = h("div.stack.gap-3");
  const hint = (t) => h("div.hint", { text: t });
  const idle = () => view.replaceChildren(h("div.frame.oval"), hint("Face the camera inside the oval"));
  idle();
  const tips = h("ul.checklist", {}, ...["Face fully in the oval", "No sunglasses or hat", "Bright, even light"].map((t) => h("li", { class: "ok", text: t })));
  let busy = false;

  const start = async () => {
    busy = true;
    slot.replaceChildren();
    for (const t of ["Look straight at the camera", "Hold still... 3", "Hold still... 2", "Hold still... 1"]) {
      view.replaceChildren(h("div.frame.oval"), hint(t));
      await new Promise((r) => setTimeout(r, t.startsWith("Look") ? 900 : 650));
    }
    view.replaceChildren(h("div.center.stack.gap-2", { style: { color: "#fff", alignItems: "center" } }, html(icon("shieldcheck", "ico-lg")), h("b", { text: "Photo taken" })), hint("Checking"));
    const cl = checkList(["Face found", "Live person, not a photo", "Matches the photo on your ID"]);
    slot.append(cl.el);
    const fail = FAILS[demoNet.faceFail];
    demoNet.faceFail = null;
    const r = await cl.run(fail ? fail[1] : -1);
    if (!r.ok) {
      busy = false;
      idle();
      slot.append(h("div.banner.banner-danger", {}, html(icon("alert", "ico-sm")), h("div", {}, h("span.banner-title", { text: "Face check failed" }), fail[0])));
      btn.querySelector("[data-l]").textContent = "Try again";
      return;
    }
    await call(() => {}, { ms: 500 });
    store.setSection("id_confirmation", "pending");
    toast("We will tell you the moment it is checked.", { type: "success", title: "Face check done" });
    go("/verify/bank", { replace: true });
  };
  const label = h("span", { "data-l": "" , text: "Start face check" });
  const btn = button(label, { icon: "selfie", onClick: () => (busy ? null : start()) });
  return stepLayout("selfie", {
    body: h("div.stack.gap-4", {}, view, slot, tips),
    footer: btn,
  });
}
