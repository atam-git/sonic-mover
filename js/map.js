// Stylised SVG map. Coordinates are percentages (0-100) of a 100x100 viewBox stretched to the container.
export function mapSvg({ pins = [], route = null, me = null } = {}) {
  const pin = (p) => `<g transform="translate(${p.x} ${p.y})"><circle r="2.6" fill="${p.color || "#0f1222"}" stroke="#fff" stroke-width="0.8"/>${p.label ? `<text y="-4" text-anchor="middle" font-size="2.6" font-weight="700" fill="var(--ink)" paint-order="stroke" stroke="var(--card)" stroke-width="0.8">${p.label}</text>` : ""}</g>`;
  const path = route ? `<path d="${route}" fill="none" stroke="#0f1222" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.1 2.6"/><path d="${route}" fill="none" stroke="#ED1B24" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>` : "";
  const meDot = me ? `<g transform="translate(${me.x} ${me.y})"><circle r="5" fill="#2f6fed" opacity=".15"/><circle r="2" fill="#2f6fed" stroke="#fff" stroke-width="0.8"/></g>` : "";
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="100" height="100" fill="var(--map-land)"/>
  <path d="M0 78 Q20 70 38 80 T100 74 V100 H0Z" fill="var(--map-water)"/>
  <rect x="58" y="10" width="26" height="16" rx="3" fill="var(--map-park)"/>
  <rect x="6" y="44" width="16" height="12" rx="3" fill="var(--map-park)"/>
  <g fill="none" stroke="var(--map-road-edge)" stroke-width="3.4" stroke-linecap="round"><path d="M-5 30 H105"/><path d="M-5 56 Q40 50 105 60"/><path d="M28 -5 V105"/><path d="M62 -5 Q58 40 66 105"/><path d="M-5 14 L105 40"/></g>
  <g fill="none" stroke="var(--map-road)" stroke-width="2.6" stroke-linecap="round"><path d="M-5 30 H105"/><path d="M-5 56 Q40 50 105 60"/><path d="M28 -5 V105"/><path d="M62 -5 Q58 40 66 105"/><path d="M-5 14 L105 40"/></g>
  <g fill="none" stroke="var(--map-road)" stroke-width="1.2"><path d="M45 -5 V105"/><path d="M-5 44 H105"/><path d="M80 -5 V105"/><path d="M-5 70 H105"/></g>
  ${path}${pins.map(pin).join("")}${meDot}</svg>`;
}

export const routePath = (a, b) => `M${a.x} ${a.y} C ${a.x} ${(a.y + b.y) / 2}, ${b.x} ${(a.y + b.y) / 2}, ${b.x} ${b.y}`;
