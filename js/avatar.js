// Profile picture. The real one is the Dojah verification selfie (webhook writes `picture`).
// Until the face check is submitted the app shows initials. The prototype uses one generated portrait as the selfie.
import * as store from "./store.js";
import { initials } from "./format.js";
export const PHOTO = "assets/img/avatar.svg";
export const hasPhoto = (s = store.get()) => s.account.sections.id_confirmation.status !== "not_submitted";
// Props to spread into h("div.avatar...", { ...avatarProps(s) }).
export const avatarProps = (s = store.get()) => hasPhoto(s)
  ? { html: `<img src="${PHOTO}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block">` }
  : { text: initials(s.driver.name) };
