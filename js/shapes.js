// Signature shapes from the reference: 12-point starburst and scalloped seal.
export const burstPath = (n, ro, ri) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2, m = a + Math.PI / n, b = a + (2 * Math.PI) / n;
    const p = (r, t) => `${(r * Math.cos(t)).toFixed(2)} ${(r * Math.sin(t)).toFixed(2)}`;
    d += (i ? "" : "M" + p(ro, a)) + ` Q${p(ri, m)} ${p(ro, b)}`;
  }
  return d + "Z";
};
export const scallop = (n, r, bump) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, m = a + Math.PI / n, b = a + (2 * Math.PI) / n;
    const p = (rr, t) => `${(rr * Math.cos(t)).toFixed(2)} ${(rr * Math.sin(t)).toFixed(2)}`;
    d += (i ? "" : "M" + p(r, a)) + ` Q${p(r + bump, m)} ${p(r, b)}`;
  }
  return d + "Z";
};
const seal = (fill, inner) => `<svg viewBox="-60 -60 120 120"><path fill="${fill}" d="${scallop(14, 46, 10)}"/>${inner}</svg>`;
export const sealOk = () => seal("#12B76A", '<path class="chk" d="M-20 1 L-6 15 L22 -14"/>');
export const sealWarn = () => seal("#F5A524", '<path class="chk" style="stroke-dasharray:60;stroke-dashoffset:60" d="M0 -20 L0 6 M0 20 L0 21"/>');
export const sealWait = () => seal("#F5A524", '<circle r="22" fill="none" stroke="#fff" stroke-width="7"/><path class="chk" style="stroke-width:7" d="M0 -11 L0 2 L9 8"/>');
export const star = (c) => `<svg viewBox="-50 -50 100 100"><path fill="${c}" d="${burstPath(12, 50, 22)}"/></svg>`;
