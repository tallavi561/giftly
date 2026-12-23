const COLORS = ['#e3261b', '#ffd21f', '#2546f0', '#ff5fa8', '#00875a', '#ffffff'];

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Throws paper confetti from a point on screen (viewport pixels). */
export function confettiBurst(x: number, y: number, count = 90) {
  if (prefersReducedMotion()) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:999';
  document.body.appendChild(canvas);
  ctx.scale(dpr, dpr);

  const bits = Array.from({ length: count }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
    const speed = 380 + Math.random() * 620;
    return {
      x, y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      w: 6 + Math.random() * 8, h: 8 + Math.random() * 12,
      spin: Math.random() * 6, vspin: (Math.random() - 0.5) * 14,
      round: Math.random() < 0.3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    };
  });

  const DURATION = 2.2;
  const start = performance.now();
  let last = start;
  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.04);
    const age = (now - start) / 1000;
    last = now;
    ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx!.globalAlpha = Math.max(0, Math.min(1, (DURATION - age) * 2));
    for (const b of bits) {
      b.vy += 1300 * dt;
      b.vx *= 1 - 1.4 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.spin += b.vspin * dt;
      ctx!.save();
      ctx!.translate(b.x, b.y);
      ctx!.rotate(b.spin);
      ctx!.scale(1, Math.cos(b.spin * 1.7)); // paper turning over in the air
      ctx!.fillStyle = b.color;
      if (b.round) { ctx!.beginPath(); ctx!.arc(0, 0, b.w / 2, 0, Math.PI * 2); ctx!.fill(); }
      else ctx!.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx!.restore();
    }
    if (age < DURATION) requestAnimationFrame(frame);
    else canvas.remove();
  }
  requestAnimationFrame(frame);
}

/** Confetti from the middle of an element. */
export function confettiFrom(el: Element, count?: number) {
  const r = el.getBoundingClientRect();
  confettiBurst(r.left + r.width / 2, r.top + r.height / 2, count);
}
