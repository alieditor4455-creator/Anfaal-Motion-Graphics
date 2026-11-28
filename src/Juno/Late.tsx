// Juno — "Or it gets done late when you're tired, after you already spent 8 hours on data entry."
// (03.mp4, 4.83s; total 5.4s, 24fps, still ending). Flat Juno style, NO text. One refined element:
// a 24-hour day ring wrapping the speaker's green window.
//  gets done late : the ring draws; a dot sweeps the day from 9am past 5pm deep into the night (thin trail)
//  you're tired   : the late-night trail and the window soften; the dot slows and dims
//  8 hours        : the 9am–5pm arc lights up hour by hour (8 segments)
//  data entry     : fine data ticks stream along the 8-hour arc
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

export const LATE_FPS = 24;
export const LATE_FRAMES = Math.round(5.4 * LATE_FPS);
const SRC_FPS = 24, SRC_N = 116;

const EASE = Easing.bezier(0.25, 0.9, 0.3, 1);
const SIN = Easing.inOut(Easing.sin);
const pr = (t: number, a: number, b: number, e = EASE) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const GREEN = "#1CE49B";

const W = { x: 330, y: 700, w: 420, h: 510 };
const CROP = { x: 150, y: 330, w: 780, h: 950 };
const C = { x: 540, y: W.y + W.h / 2 }, R = 395;
const ang = (h: number) => ((h / 24) * 360 - 90) * (Math.PI / 180);          // midnight at top, clockwise
const pt = (h: number, r = R): [number, number] => [C.x + r * Math.cos(ang(h)), C.y + r * Math.sin(ang(h))];
const arc = (h0: number, h1: number, r = R) => { if (h1 <= h0 + 1e-4) return ""; const a = pt(h0, r), b = pt(h1, r);
  return `M${a[0]} ${a[1]} A${r} ${r} 0 ${h1 - h0 > 12 ? 1 : 0} 1 ${b[0]} ${b[1]}`; };

export const JunoLate: React.FC = () => {
  const t = useCurrentFrame() / LATE_FPS;
  const idx = Math.min(SRC_N, Math.floor(t * SRC_FPS) + 1);
  const k = Math.max(W.w / CROP.w, W.h / CROP.h);
  const imgL = -CROP.x * k + (W.w - CROP.w * k) / 2, imgT = -CROP.y * k + (W.h - CROP.h * k) / 2;
  const intro = pr(t, 0, 0.55);

  const ringDraw = pr(t, 0.05, 0.8, SIN);
  const sweep = mix(9, 23.4, pr(t, 0.35, 1.7, Easing.bezier(0.3, 0.1, 0.25, 1)));   // the dot's hour
  const tired = pr(t, 1.35, 2.2, SIN);
  const seg = (n: number) => pr(t, 2.3 + n * 0.17, 2.6 + n * 0.17);                // 8 work hours light up
  const flow = pr(t, 3.75, 4.15) * (1 - pr(t, 4.75, 5.15, SIN));                    // data stream on, then rests
  const flowT = t * 0.5;
  const dot = pt(sweep);
  const dotOp = pr(t, 0.35, 0.55) * mix(1, 0.55, tired);

  return (
    <AbsoluteFill style={{ background: "#1E1E1E", overflow: "hidden" }}>
      <Audio src={staticFile("juno/raw8/audio.m4a")} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(248,249,250,.025) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(248,249,250,.025) 1.5px,transparent 1.5px)", backgroundSize: "54px 54px" }} />
      <AbsoluteFill style={{ background: `radial-gradient(42% 24% at 50% ${(C.y / 1920) * 100}%, rgba(28,228,155,${0.06 + 0.05 * pr(t, 2.3, 3.7)}), transparent 70%)` }} />

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <filter id="lGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        {/* hairline 24h ring + hour ticks */}
        <circle cx={C.x} cy={C.y} r={R} fill="none" stroke="rgba(180,247,202,.18)" strokeWidth={2} pathLength={1} strokeDasharray={`${ringDraw} 1`} transform={`rotate(-90 ${C.x} ${C.y})`} />
        {[...Array(24)].map((_, h) => { const a = pr(t, 0.1 + h * 0.025, 0.4 + h * 0.025); const p0 = pt(h, R + 12), p1 = pt(h, R + (h % 6 ? 22 : 34));
          return <line key={h} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={h % 6 ? "rgba(248,249,250,.22)" : "rgba(248,249,250,.5)"} strokeWidth={h % 6 ? 2 : 3} strokeLinecap="round" opacity={a} />; })}

        {/* trail: workday (solid) then after-hours (thin, fading as she gets tired) */}
        <path d={arc(9, Math.min(sweep, 17))} fill="none" stroke="rgba(28,228,155,.35)" strokeWidth={6} strokeLinecap="round" />
        {sweep > 17 && <path d={arc(17, sweep)} fill="none" stroke="rgba(248,249,250,.55)" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="2 9" opacity={mix(1, 0.45, tired)} />}

        {/* 8 work-hour segments light up */}
        {[...Array(8)].map((_, n) => { const f = seg(n); if (f <= 0) return null;
          return <g key={n}>
            <path d={arc(9 + n + 0.08, 9 + n + 0.08 + 0.84 * f)} fill="none" stroke={GREEN} strokeWidth={14} strokeLinecap="round" opacity={0.35} filter="url(#lGlow)" />
            <path d={arc(9 + n + 0.08, 9 + n + 0.08 + 0.84 * f)} fill="none" stroke={GREEN} strokeWidth={10} strokeLinecap="round" />
          </g>; })}

        {/* data entry: fine ticks streaming along the 8-hour arc */}
        {flow > 0 && [...Array(28)].map((_, n) => { const u = ((n / 28 + flowT) % 1); const h = 9 + 8 * u; const a = pt(h, R - 26), b = pt(h, R - 40);
          return <line key={n} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GREEN} strokeWidth={3} strokeLinecap="round" opacity={flow * (0.35 + 0.65 * Math.sin(Math.PI * u))} />; })}

        {/* the hour dot (with a soft halo) and a slim crescent once it is late */}
        {dotOp > 0 && <g opacity={dotOp}>
          <circle cx={dot[0]} cy={dot[1]} r={22} fill={GREEN} opacity={0.18} />
          <circle cx={dot[0]} cy={dot[1]} r={11} fill={sweep > 17 ? "#F8F9FA" : GREEN} />
        </g>}
        {(() => { const m = pr(t, 1.2, 1.7); if (m <= 0) return null; const p = pt(23.4, R + 72);
          return <path transform={`translate(${p[0]} ${p[1]}) scale(${0.62 * m})`} d="M 0 -30 A 30 30 0 1 0 25 17 A 23 23 0 1 1 0 -30 Z" fill="none" stroke="rgba(248,249,250,.7)" strokeWidth={3.5} strokeLinejoin="round" opacity={m * mix(1, 0.6, tired)} />; })()}
      </svg>

      {/* speaker window */}
      <div style={{ position: "absolute", left: W.x, top: W.y, width: W.w, height: W.h, overflow: "hidden", borderRadius: 10,
        boxShadow: `0 0 0 8px ${GREEN}, 0 30px 80px rgba(0,0,0,.4)`, opacity: intro, transform: `scale(${mix(0.9, 1, intro)})` }}>
        <Img src={staticFile(`juno/raw8/f${String(idx).padStart(4, "0")}.jpg`)} style={{ position: "absolute", left: imgL, top: imgT, width: 1080 * k, height: 1920 * k }} />
        <div style={{ position: "absolute", inset: 0, background: "#0b1210", opacity: 0.22 * tired * (1 - pr(t, 2.3, 3.0, SIN) * 0.5) }} />
      </div>
    </AbsoluteFill>
  );
};
