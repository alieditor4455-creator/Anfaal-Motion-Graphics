// Juno — "Doing the stuff a junior person could do, except the junior person is also backed up."
// (voice-over 02.mp4, 4.71s; total 5.4s, 24fps, still ending). Two people + their workloads, no tags.
//  doing the stuff a junior could do : a task doc lands in front of the senior (green); the senior tosses it to the junior
//  except the junior person          : the task hovers over the junior's pile — the pile keeps growing
//  is also backed up                 : the pile towers; the task arcs back and lands with the senior, who starts on it
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Cam, GlassPage, M, P, Sheet } from "./Iso";
import { Figure } from "./IsoPro";

export const BACKLOG_FPS = 24;
export const BACKLOG_FRAMES = Math.round(5.4 * BACKLOG_FPS);

const EASE = Easing.bezier(0.25, 0.9, 0.3, 1);
const SIN = Easing.inOut(Easing.sin);
const pr = (t: number, a: number, b: number, e = EASE) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const GREEN = "#1CE49B", G: [number, number, number] = [28, 228, 155], W: [number, number, number] = [205, 220, 214];
type V = [number, number, number];
const HALF = 1.8;

const SEN = { x: -0.95, y: 0.45 }, JUN = { x: 0.45, y: -0.95 };
const SSPOT = { x: -0.3, y: 1.05 }, JSPOT = { x: 0.95, y: -1.3 };   // card spots in front of each person
const CW = 0.62, CD = 0.78, CT = 0.04, CP = 0.075;
const JN0 = 6, JN1 = 16;                                              // junior pile: start / end
const card = (id: string, x: number, y: number, z: number, a: number, tint = W, text = true, glow = 0, fills?: number[]): Sheet =>
  ({ id, x: x - CW / 2, y: y - CD / 2, z, w: CW, d: CD, th: CT, rot: 0, tint, a, glow, text, fills });

export const JunoBacklog: React.FC = () => {
  const t = useCurrentFrame() / BACKLOG_FPS;
  const zo = Math.exp(Math.log(1.5) * (1 - pr(t, 0, 0.9, Easing.bezier(0.3, 0, 0.12, 1))));
  const cam: Cam = { S: 160 * zo, cx: 540, cy: 1040 };
  const fs = cam.S / 112;

  const sIn = pr(t, 0.05, 0.5), jIn = pr(t, 0.2, 0.65);
  const jCount = (tt: number) => JN0 + (JN1 - JN0) * pr(tt, 2.6, 4.2, Easing.linear);
  const pileTop = (tt: number) => Math.ceil(jCount(tt)) * CP;

  const land = pr(t, 0.35, 0.8);
  const toss = pr(t, 1.1, 1.9, SIN);
  const back = pr(t, 3.85, 4.65, SIN);
  const hoverZ = JN0 * CP + 0.55;
  const bob = t > 1.9 ? 0.05 * Math.sin((t - 1.9) * 5) * (1 - pr(t, 1.9, 3.8, Easing.linear)) : 0;
  const hoverTop = Math.max(hoverZ, pileTop(t) + 0.2);
  const backZ0 = Math.max(hoverZ, pileTop(3.85) + 0.2);
  let T: V = [SSPOT.x, SSPOT.y, (1 - land) * 1.6];
  if (toss > 0) T = [mix(SSPOT.x, JSPOT.x, toss), mix(SSPOT.y, JSPOT.y, toss), mix(0, hoverZ, toss) + 1.1 * Math.sin(Math.PI * toss)];
  if (toss >= 1) T = [JSPOT.x, JSPOT.y, hoverTop + bob];
  if (back > 0) T = [mix(JSPOT.x, SSPOT.x, back), mix(JSPOT.y, SSPOT.y, back), mix(backZ0, 0, back) + 1.1 * Math.sin(Math.PI * back)];
  const working = [0, 1, 2, 3, 4, 5].map((n) => pr(t, 4.7 + n * 0.08, 4.95 + n * 0.08, SIN));

  const sheets: Sheet[] = [];
  for (let k = 0; k < JN1; k++) {
    if (k < JN0) { sheets.push(card(`j${k}`, JSPOT.x, JSPOT.y, k * CP, jIn, W, k === JN0 - 1)); continue; }
    const t0 = 2.6 + ((k - JN0) / (JN1 - JN0)) * 1.6, d = pr(t, t0, t0 + 0.35); if (d <= 0) continue;
    sheets.push(card(`j${k}`, JSPOT.x, JSPOT.y, k * CP + (1 - d) * 1.4, Math.min(1, d * 2), W, k === JN1 - 1));
  }
  const task = card("task", T[0], T[1], T[2], land, G, true, 0.35, back >= 1 ? working : undefined);

  const plateC = [P(cam, -HALF, -HALF, 0), P(cam, HALF, -HALF, 0), P(cam, HALF, HALF, 0), P(cam, -HALF, HALF, 0)];
  const poly = (pts: [number, number][]) => pts.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(" ");
  const gridL: [number, number][][] = [];
  for (let n = -2; n <= 2; n++) { const m = n * 0.6; gridL.push([P(cam, m, -HALF, 0), P(cam, m, HALF, 0)]); gridL.push([P(cam, -HALF, m, 0), P(cam, HALF, m, 0)]); }
  const senP = P(cam, SEN.x, SEN.y, 0), junP = P(cam, JUN.x, JUN.y, 0);
  const junStrain = pr(t, 3.0, 4.2, SIN);
  const senGlow = pr(t, 4.6, 5.1, SIN);

  const trail = (() => {
    const fw = back > 0; const u = fw ? back : toss; if (u <= 0 || u >= 1) return null;
    return [...Array(12)].map((_, k) => { const q = Math.max(0, u - 0.18 * (1 - k / 11));
      const x = fw ? mix(JSPOT.x, SSPOT.x, q) : mix(SSPOT.x, JSPOT.x, q), y = fw ? mix(JSPOT.y, SSPOT.y, q) : mix(SSPOT.y, JSPOT.y, q);
      const z = (fw ? mix(backZ0, 0, q) : mix(0, hoverZ, q)) + 1.1 * Math.sin(Math.PI * q) + CT;
      const s = P(cam, x, y, z); return `${s[0]},${s[1]}`; }).join(" ");
  })();

  return (
    <AbsoluteFill style={{ background: "#1E1E1E", overflow: "hidden" }}>
      <Audio src={staticFile("juno/raw7/audio.m4a")} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(248,249,250,.025) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(248,249,250,.025) 1.5px,transparent 1.5px)", backgroundSize: "54px 54px" }} />
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%, transparent 55%, rgba(0,0,0,.45))" }} />

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id="isoDome" cx="0.3" cy="0.25" r="0.8"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.06} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
          <linearGradient id="pPlate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2a2f2d" /><stop offset="1" stopColor="#1b1f1d" /></linearGradient>
          <linearGradient id="figG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B4F7CA" /><stop offset="0.5" stopColor="#1CE49B" /><stop offset="1" stopColor="#0B8A5C" /></linearGradient>
          <linearGradient id="figW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F8F9FA" stopOpacity={0.95} /><stop offset="1" stopColor="#9AA6A1" stopOpacity={0.9} /></linearGradient>
          <filter id="bBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" /></filter>
        </defs>

        <polygon points={poly(plateC.map(([x, y]) => [x, y + 14 * zo] as [number, number]))} fill="#141615" />
        <polygon points={poly(plateC)} fill="url(#pPlate)" stroke="rgba(180,247,202,.3)" strokeWidth={2} />
        {gridL.map((l, n) => <line key={n} x1={l[0][0]} y1={l[0][1]} x2={l[1][0]} y2={l[1][1]} stroke="rgba(180,247,202,.08)" strokeWidth={1.2} />)}
        <polyline points={poly([plateC[1], plateC[2], plateC[3]])} fill="none" stroke="rgba(180,247,202,.42)" strokeWidth={2} />

        <g filter="url(#bBlur)" transform={M(cam, 0)}>
          <circle cx={SEN.x + 0.3} cy={SEN.y + 0.3} r={1.0} fill={GREEN} opacity={sIn * (0.12 + 0.1 * senGlow)} />
          <rect x={JSPOT.x - CW / 2 + 0.1} y={JSPOT.y - CD / 2 + 0.15} width={CW} height={CD} rx={0.06} fill="rgba(0,0,0,.6)" opacity={jIn} />
          <rect x={T[0] - CW / 2 + 0.1} y={T[1] - CD / 2 + 0.15} width={CW} height={CD} rx={0.06} fill="rgba(0,0,0,.5)" opacity={land * Math.max(0, 1 - T[2] / 2)} />
        </g>

        {sheets.map((s) => <GlassPage key={s.id} c={s} cam={cam} band={0} />)}
        {T[0] + T[1] < JUN.x + JUN.y + 0.2 && back <= 0 && <GlassPage c={task} cam={cam} band={0} />}
        <Figure p={junP} s={1.05 * fs} op={jIn} />
        <Figure p={senP} s={1.35 * fs} op={sIn} senior />
        {trail && <polyline points={trail} fill="none" stroke={GREEN} strokeWidth={4} strokeLinecap="round" opacity={0.35} />}
        {!(T[0] + T[1] < JUN.x + JUN.y + 0.2 && back <= 0) && <GlassPage c={task} cam={cam} band={0} />}

        {junStrain > 0 && <g transform={M(cam, 0.005)} opacity={0.5 * Math.sin(Math.PI * junStrain)}>
          <circle cx={JSPOT.x} cy={JSPOT.y} r={0.55 + 0.4 * junStrain} fill="none" stroke="rgba(248,249,250,.7)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        </g>}
      </svg>
      {[[senP, "Senior", GREEN, sIn], [junP, "Junior", "rgba(248,249,250,.85)", jIn]].map(([p, label, col, a], i) => (
        <div key={i} style={{ position: "absolute", left: (p as [number, number])[0] - (i === 1 ? 34 : 0) * fs, top: (p as [number, number])[1] - (i === 0 ? 165 : 135) * fs, transform: `translate(-50%, ${(1 - (a as number)) * 10}px)`,
          opacity: a as number, fontFamily: "Outfit", fontWeight: 500, fontSize: 34, letterSpacing: "-0.01em", color: col as string, whiteSpace: "nowrap" }}>{label as string}</div>))}
    </AbsoluteFill>
  );
};
