// Confetti burst drawn on a canvas layered over the phone. Skipped when reduced motion is on.
export function confetti(cols = ["#ED1B24", "#12B76A", "#fff", "#A9131A", "#1B1112"]) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const host = document.getElementById("phone");
  let c = document.getElementById("fx");
  if (!c) { c = document.createElement("canvas"); c.id = "fx"; host.append(c); }
  const dpr = devicePixelRatio || 1, W = host.clientWidth, H = host.clientHeight;
  c.width = W * dpr; c.height = H * dpr;
  const x = c.getContext("2d"); x.scale(dpr, dpr);
  const P = Array.from({ length: 140 }, () => { const a = Math.random() * Math.PI * 2, v = 5 + Math.random() * 9; return { x: W / 2, y: H * 0.35, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 7, h: 3 + Math.random() * 6, c: cols[(Math.random() * cols.length) | 0], s: Math.random() < 0.3 }; });
  const t0 = performance.now();
  const f = (t) => {
    x.clearRect(0, 0, W, H);
    const age = t - t0;
    P.forEach((p) => { p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.globalAlpha = Math.max(0, 1 - age / 2600); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; if (p.s) { x.beginPath(); x.arc(0, 0, p.w / 2.4, 0, 6.28); x.fill(); } else x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); });
    if (age < 2700) requestAnimationFrame(f); else x.clearRect(0, 0, W, H);
  };
  requestAnimationFrame(f);
}
