// Juno — "Or it gets done late when you're tired, after you already spent 8 hours on data entry."
// (03.mp4, 4.83s; total 5.4s, 24fps, still ending). Flat Juno style like the approved talent piece, NO text:
// speaker in the green-framed window on Juno Black.
//  gets done late   : a clock beside the window spins forward to late night; a crescent moon rises
//  you're tired     : a battery drains bar by bar, the last bar flickers
//  8 hours          : eight hour-tiles under the window fill green one by one
//  data entry       : typed lines run across each tile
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
const GREEN = "#1CE49B", INK = "#F8F9FA";

const W = { x: 330, y: 700, w: 420, h: 510 };
const CROP = { x: 150, y: 330, w: 780, h: 950 };
const CLK = { x: 212, y: 945, r: 74 };
const BAT = { x: 820, y: 860, w: 96, h: 170 };
const TW = 66, TG = 14, TY = 1300, TX0 = 540 - (8 * TW + 7 * TG) / 2;

export const JunoLate: React.FC = () => {
  const t = useCurrentFrame() / LATE_FPS;
  const idx = Math.min(SRC_N, Math.floor(t * SRC_FPS) + 1);
  const k = Math.max(W.w / CROP.w, W.h / CROP.h);
  const imgL = -CROP.x * k + (W.w - CROP.w * k) / 2, imgT = -CROP.y * k + (W.h - CROP.h * k) / 2;
  const intro = pr(t, 0, 0.55);

  // clock: 5pm -> 11:30pm, minute hand spins
  const clkIn = pr(t, 0.15, 0.6), spin = pr(t, 0.3, 1.3, SIN);
  const hour = mix(5, 11.5, spin), hAng = hour * 30, mAng = (hour % 1) * 360 + 360 * 6.5 * spin;
  const moon = pr(t, 0.6, 1.3);
  // battery: 4 bars -> 1, last one flickers then rests dim
  const batIn = pr(t, 0.9, 1.3), drain = pr(t, 1.3, 2.0, SIN) * 3;
  const flick = t > 2.0 && t < 2.6 ? 0.55 + 0.45 * Math.cos((t - 2.0) * 30) * (1 - pr(t, 2.0, 2.6, Easing.linear)) : 1;
  // tiles
  const tilesIn = pr(t, 1.9, 2.3);
  const fill = (n: number) => pr(t, 2.35 + n * 0.16, 2.65 + n * 0.16);
  const type = (n: number, l: number) => pr(t, 3.85 + n * 0.05 + l * 0.12, 4.2 + n * 0.05 + l * 0.12, SIN);
  const tired = pr(t, 1.3, 2.1, SIN) * 0.25;

  return (
    <AbsoluteFill style={{ background: "#1E1E1E", overflow: "hidden" }}>
      <Audio src={staticFile("juno/raw8/audio.m4a")} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(248,249,250,.03) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(248,249,250,.03) 1.5px,transparent 1.5px)", backgroundSize: "54px 54px" }} />

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {/* ground line */}
        <line x1={540 - 460 * intro} x2={540 + 460 * intro} y1={W.y + W.h + 30} y2={W.y + W.h + 30} stroke="rgba(180,247,202,.22)" strokeWidth={3} />

        {/* moon */}
        {moon > 0 && <g transform={`translate(${790} ${mix(640, 580, moon)})`} opacity={moon}>
          <path d="M 0 -46 A 46 46 0 1 0 38 26 A 36 36 0 1 1 0 -46 Z" fill={GREEN} />
        </g>}

        {/* clock */}
        {clkIn > 0 && <g transform={`translate(${CLK.x} ${CLK.y}) scale(${mix(0.85, 1, clkIn)})`} opacity={clkIn}>
          <circle r={CLK.r} fill="rgba(28,228,155,.06)" stroke={GREEN} strokeWidth={6} />
          {[...Array(12)].map((_, n) => { const a = (n * 30 * Math.PI) / 180; return <line key={n} x1={Math.sin(a) * (CLK.r - 14)} y1={-Math.cos(a) * (CLK.r - 14)} x2={Math.sin(a) * (CLK.r - (n % 3 ? 8 : 4))} y2={-Math.cos(a) * (CLK.r - (n % 3 ? 8 : 4))} stroke="rgba(248,249,250,.45)" strokeWidth={n % 3 ? 2 : 3.5} strokeLinecap="round" />; })}
          <line x1={0} y1={0} x2={0} y2={-CLK.r * 0.48} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${hAng})`} />
          <line x1={0} y1={0} x2={0} y2={-CLK.r * 0.72} stroke={GREEN} strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${mAng})`} />
          <circle r={7} fill={INK} />
        </g>}

        {/* battery */}
        {batIn > 0 && <g transform={`translate(${BAT.x} ${BAT.y + (1 - batIn) * 20})`} opacity={batIn}>
          <rect x={BAT.w / 2 - 20} y={-12} width={40} height={14} rx={4} fill="rgba(248,249,250,.5)" />
          <rect x={0} y={0} width={BAT.w} height={BAT.h} rx={18} fill="rgba(28,228,155,.05)" stroke="rgba(248,249,250,.55)" strokeWidth={5} />
          {[0, 1, 2, 3].map((n) => { const gone = Math.max(0, Math.min(1, drain - (2 - n) - 0.0)); const level = n === 0 ? 1 : 1 - Math.max(0, Math.min(1, drain - (3 - n)));
            const op = n === 0 ? flick * mix(1, 0.75, pr(t, 2.0, 2.6)) : level; void gone;
            return <rect key={n} x={14} y={BAT.h - 14 - (n + 1) * 37 + 4} width={BAT.w - 28} height={31} rx={7} fill={GREEN} opacity={op} />; })}
        </g>}

        {/* 8 hour tiles with typed data-entry lines */}
        {[...Array(8)].map((_, n) => { const a = pr(t, 1.9 + n * 0.03, 2.3 + n * 0.03); if (a <= 0) return null; const x = TX0 + n * (TW + TG), f = fill(n);
          return <g key={n} transform={`translate(${x} ${TY + (1 - a) * 18})`} opacity={a * tilesIn}>
            <rect width={TW} height={TW} rx={14} fill="rgba(28,228,155,.06)" stroke="rgba(28,228,155,.45)" strokeWidth={2.5} />
            {f > 0 && <rect x={0} y={TW * (1 - f)} width={TW} height={TW * f} rx={14} fill={GREEN} />}
            {[0, 1, 2].map((l) => { const p = type(n, l); return p > 0 ? <line key={l} x1={13} y1={20 + l * 13} x2={13 + (TW - 26) * p * (l === 2 ? 0.6 : 1)} y2={20 + l * 13} stroke="#043329" strokeWidth={4} strokeLinecap="round" /> : null; })}
          </g>; })}
      </svg>

      {/* speaker window */}
      <div style={{ position: "absolute", left: W.x, top: W.y, width: W.w, height: W.h, overflow: "hidden", borderRadius: 10,
        boxShadow: `0 0 0 8px ${GREEN}, 0 30px 80px rgba(0,0,0,.35)`, opacity: intro, transform: `scale(${mix(0.9, 1, intro)})` }}>
        <Img src={staticFile(`juno/raw8/f${String(idx).padStart(4, "0")}.jpg`)} style={{ position: "absolute", left: imgL, top: imgT, width: 1080 * k, height: 1920 * k }} />
        <div style={{ position: "absolute", inset: 0, background: "#0b1210", opacity: tired }} />
      </div>
    </AbsoluteFill>
  );
};
