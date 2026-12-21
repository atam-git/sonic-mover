import { h, confirmDialog } from "../ui.js";
import { heroScreen } from "../hero.js";
import { STEPS } from "../verify-meta.js";
import * as store from "../store.js";

// Shared layout for the 4 verification steps: mood ground, "Step n of 4", progress bar, white sheet, sticky footer.
export function stepLayout(id, { body, footer, dirty = () => false, title, subtitle }) {
  const m = STEPS[id];
  const exit = async () => {
    if (dirty()) {
      const ok = await confirmDialog({ title: "Leave this step?", message: "Your answers are saved as a draft. You can continue later.", confirmLabel: "Save and leave", cancelLabel: "Stay", icon: "info" });
      if (!ok) return;
    }
    history.length > 1 ? history.back() : (location.hash = "/verify");
  };
  const v = store.stepsView();
  const bar = h("div.stepper-top", {}, ...v.map((x) => h("i", { class: x.id === id ? "now" : x.state === "verified" ? "done" : "" })));
  return heroScreen({ collapse: false, mood: m.mood, kick: `Step ${m.n} of 4`, small: m.small, big: m.big, sub: subtitle || m.why, onBack: exit, topExtra: null, body, footer, bareTop: bar });
}
