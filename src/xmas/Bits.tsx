// The decorations: snow, claret and blue confetti, and the knight who dribbles the game open.

import { useEffect, useMemo, useRef } from "react";

export function Snow() {
  const flakes = useMemo(() => Array.from({ length: 40 }, () => ({
    left: Math.random() * 100, delay: -Math.random() * 12, dur: 7 + Math.random() * 8, size: 2 + Math.random() * 4,
  })), []);
  return (
    <div className="xm-snow" aria-hidden="true">
      {flakes.map((f, i) => (
        <span key={i} style={{ left: `${f.left}%`, animationDelay: `${f.delay}s`, animationDuration: `${f.dur}s`, width: f.size, height: f.size }} />
      ))}
    </div>
  );
}

const COLOURS = ["#7a263a", "#7a263a", "#1bb1e7", "#1bb1e7", "#f3d459", "#ffffff"];

export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; };
    resize();
    addEventListener("resize", resize);
    const bits = Array.from({ length: 160 }, () => ({
      x: Math.random() * innerWidth, y: -Math.random() * innerHeight, vx: (Math.random() - 0.5) * 1.5, vy: 1.5 + Math.random() * 2.5,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.2, w: 6 + Math.random() * 6, h: 3 + Math.random() * 4,
      col: COLOURS[Math.floor(Math.random() * COLOURS.length)],
    }));
    let raf = 0;
    const start = performance.now();
    const frame = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const keepGoing = t - start < 7000;
      for (const b of bits) {
        b.x += b.vx + Math.sin((t / 600) + b.r) * 0.6;
        b.y += b.vy;
        b.r += b.vr;
        if (b.y > innerHeight + 20 && keepGoing) { b.y = -10; b.x = Math.random() * innerWidth; }
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.r);
        ctx.scale(1, Math.cos(t / 200 + b.r));
        ctx.fillStyle = b.col;
        ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      }
      if (keepGoing || bits.some((b) => b.y < innerHeight + 20)) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="xm-confetti" aria-hidden="true" />;
}

/** A knight hops across the pitch in L-shapes, dribbling a ball, then smashes it at the screen. */
export function Knight() {
  return (
    <div className="xm-full xm-knight-scene">
      <p className="xm-knight-caption">Your knight is bringing the game…</p>
      <div className="xm-knight-run">
        <svg className="xm-knight" viewBox="0 0 100 120" aria-hidden="true">
          <path
            d="M22 112 h60 v-10 h-8 c-1 -22 2 -44 -6 -62 c-6 -14 -18 -24 -32 -26 l-6 -10 l-5 13 c-9 7 -15 17 -19 30 c-2 7 3 11 9 9 l12 -5 c5 5 11 7 17 5 c-8 14 -18 24 -18 46 h-4 z"
            fill="#7a263a" stroke="#f6f8f8" strokeWidth="3" strokeLinejoin="round"
          />
          <circle cx="40" cy="38" r="3.5" fill="#f6f8f8" />
          <path d="M50 22 c8 4 14 12 16 22" stroke="#1bb1e7" strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
        <svg className="xm-kball" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="9.3" fill="#fff" stroke="#222" strokeWidth="0.8" />
          <path d="M10 6.2 l3.6 2.6 -1.4 4.2 h-4.4 l-1.4 -4.2z" fill="#222" />
        </svg>
      </div>
      <div className="xm-flash" />
    </div>
  );
}
