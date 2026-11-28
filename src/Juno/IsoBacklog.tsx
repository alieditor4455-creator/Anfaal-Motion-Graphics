// Juno — "Doing the stuff a junior person could do, except the junior person is also backed up."
// (voice-over 02.mp4, 4.71s; total 5.4s, 24fps, still ending). Continues the senior-pro iso world:
//  doing the stuff...   : short zoom-out; small glass task blocks drop onto a pile beside the senior; senior dims
//  except the junior    : a junior figure rises front-right
//  is also backed up    : a queue of task blocks slides in behind the junior and stacks tall; a "backed up" tag
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Cam, GlassPage, M, P, Sheet } from "./Iso";
import { Figure, Tag } from "./IsoPro";

export const BACKLOG_FPS = 24;
export const BACKLOG_FRAMES = Math.round(5.4 * BACKLOG_FPS);

const EASE = Easing.bezier(0.25, 0.9, 0.3, 1);
const SIN = Easing.inOut(Easing.sin);
const DRAW = Easing.bezier(0.33, 0, 0.2, 1);
const pr = (t: number, a: number, b: number, e = EASE) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const GREEN = "#1CE49B";
const HALF = 3, TIER = 0.14, B = 0.42;

const SEN = { x: -1.1, y: -0.6 };
const SPILE = { x: 0.35, y: -1.35 };               // senior's pile of junior-level tasks
const JUN = { x: 0.2, y: 1.75 };
const JQ = { x: 1.45, y: 1.2 };                   // junior's backlog stack (behind/in front of junior)
const slot = (cx: number, cy: number, n: number, cols = 2) => { const l = Math.floor(n / (cols * cols)), m = n % (cols * cols);
  return { x: cx - B * cols / 2 + (m % cols) * B, y: cy - B * cols / 2 + Math.floor(m / cols) * B, z: l * B }; };

export const JunoBacklog: React.FC = () => {
  const t = useCurrentFrame() / BACKLOG_FPS;
  const zo = Math.exp(Math.log(1.6) * (1 - pr(t, 0, 0.9, Easing.bezier(0.3, 0, 0.12, 1))));
  const cam: Cam = { S: 126 * zo, cx: 540, cy: 1000 };
  const fs = cam.S / 112;

  const senDim = pr(t, 1.2, 2.0, SIN);
  const junIn = pr(t, 2.55, 3.05);
  const queue = (n: number) => pr(t, 3.75 + n * 0.07, 4.2 + n * 0.07);

  // blocks
  const blocks: Sheet[] = [];
  for (let n = 0; n < 6; n++) {           // senior's junior-level tasks
    const a = pr(t, 0.3 + n * 0.22, 0.75 + n * 0.22); if (a <= 0) continue;
    const s = slot(SPILE.x, SPILE.y, n);
    blocks.push({ id: `s${n}`, x: s.x + 0.02, y: s.y + 0.02, z: s.z + (1 - a) * 1.6, w: B - 0.04, d: B - 0.04, th: B - 0.04, rot: 0, tint: [28, 228, 155], a: Math.min(1, a * 2), glow: 0.1, text: false, noFold: true });
  }
  for (let n = 0; n < 12; n++) {          // junior's backlog: slides in along the ground, then stacks
    const a = queue(n); if (a <= 0) continue;
    const s = slot(JQ.x, JQ.y, n);
    const from = { x: JQ.x + 2.2, y: JQ.y + 0.6 };
    const g = pr(t, 3.75 + n * 0.07, 4.05 + n * 0.07, SIN);
    blocks.push({ id: `j${n}`, x: mix(from.x, s.x, g) + 0.02, y: mix(from.y, s.y, g) + 0.02, z: s.z * a, w: B - 0.04, d: B - 0.04, th: B - 0.04, rot: 0,
      tint: [28, 228, 155], a: Math.min(1, a * 2.5), glow: 0.1, text: false, noFold: true });
  }
  blocks.sort((p, q) => (p.x + p.y + p.z) - (q.x + q.y + q.z));
  const tiers: Sheet[] = [0, 1, 2].map((i) => ({ id: `t${i}`, x: SEN.x - 0.6 + i * 0.08, y: SEN.y - 0.6 + i * 0.08, z: i * TIER, w: 1.2 - i * 0.16, d: 1.2 - i * 0.16, th: TIER - 0.02,
    rot: 0, tint: [28, 228, 155], a: 1 - 0.45 * senDim, glow: 0.25 * (1 - senDim), text: false, noFold: true }));

  const plateC = [P(cam, -HALF, -HALF, 0), P(cam, HALF, -HALF, 0), P(cam, HALF, HALF, 0), P(cam, -HALF, HALF, 0)];
  const poly = (pts: [number, number][]) => pts.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(" ");
  const gridL: [number, number][][] = [];
  for (let n = -2; n <= 2; n++) { gridL.push([P(cam, n, -HALF, 0), P(cam, n, HALF, 0)]); gridL.push([P(cam, -HALF, n, 0), P(cam, HALF, n, 0)]); }
  const senBase = P(cam, SEN.x, SEN.y, 3 * TIER);
  const junBase = P(cam, JUN.x, JUN.y, 0);
  const spTop = P(cam, SPILE.x, SPILE.y, 3 * B);
  const jqTop = P(cam, JQ.x, JQ.y, 3 * B);
  const count = Math.round(12 * pr(t, 3.75, 4.9, Easing.linear));
  const warn = Math.sin(Math.PI * pr(t, 4.6, 5.2, SIN));

  return (
    <AbsoluteFill style={{ background: "#1E1E1E", overflow: "hidden" }}>
      <Audio src={staticFile("juno/raw7/audio.m4a")} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(248,249,250,.025) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(248,249,250,.025) 1.5px,transparent 1.5px)", backgroundSize: "54px 54px" }} />
      <AbsoluteFill style={{ background: "radial-gradient(46% 26% at 50% 52%, rgba(28,228,155,.06), transparent 70%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%, transparent 55%, rgba(0,0,0,.45))" }} />

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id="isoDome" cx="0.3" cy="0.25" r="0.8"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.06} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
          <linearGradient id="pPlate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2a2f2d" /><stop offset="1" stopColor="#1b1f1d" /></linearGradient>
          <linearGradient id="figG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B4F7CA" /><stop offset="0.5" stopColor="#1CE49B" /><stop offset="1" stopColor="#0B8A5C" /></linearGradient>
          <linearGradient id="figW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F8F9FA" stopOpacity={0.95} /><stop offset="1" stopColor="#9AA6A1" stopOpacity={0.9} /></linearGradient>
          <filter id="bBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        </defs>

        <polygon points={poly(plateC.map(([x, y]) => [x, y + 16 * zo] as [number, number]))} fill="#141615" />
        <polygon points={poly(plateC)} fill="url(#pPlate)" stroke="rgba(180,247,202,.3)" strokeWidth={2} />
        {gridL.map((l, n) => <line key={n} x1={l[0][0]} y1={l[0][1]} x2={l[1][0]} y2={l[1][1]} stroke="rgba(180,247,202,.09)" strokeWidth={1.2} />)}
        <polyline points={poly([plateC[1], plateC[2], plateC[3]])} fill="none" stroke="rgba(180,247,202,.42)" strokeWidth={2} />

        {/* dashed hand-off line: senior's pile -> junior (work flowing down), drawn as the junior appears */}
        <g transform={M(cam, 0.01)} opacity={0.6 * junIn}>
          <path d={`M${SPILE.x - 0.2} ${SPILE.y + 0.55} Q ${SPILE.x - 0.4} ${JUN.y - 0.4} ${JUN.x - 0.05} ${JUN.y - 0.4}`} fill="none" stroke={GREEN} strokeWidth={2.5} strokeDasharray="6 8"
            pathLength={1} style={{ strokeDasharray: `${pr(t, 2.7, 3.4, DRAW)} 1` }} vectorEffect="non-scaling-stroke" />
        </g>
        {/* soft backlog warning glow under the junior's stack */}
        <g transform={M(cam, 0.005)}><circle cx={JQ.x} cy={JQ.y} r={0.75} fill={GREEN} opacity={0.12 * pr(t, 4.0, 4.6, SIN) + 0.08 * warn} filter="url(#bBlur)" /></g>

        <g filter="url(#bBlur)">{blocks.map((c) => <g key={`sh${c.id}`} transform={M(cam, 0)} opacity={c.a * Math.max(0, 1 - c.z / 2) * 0.8}><rect x={c.x + 0.08} y={c.y + 0.12} width={c.w} height={c.d} rx={0.06} fill="rgba(0,0,0,.5)" /></g>)}</g>
        {tiers.map((s) => <GlassPage key={s.id} c={s} cam={cam} band={0} />)}
        <Figure p={senBase} s={1.25 * fs} op={1} senior />
        {blocks.map((s) => <GlassPage key={s.id} c={s} cam={cam} band={0} />)}
        <Figure p={junBase} s={1.0 * fs} op={junIn} lift={(1 - junIn) * 30} />
      </svg>

      <Tag x={senBase[0]} y={senBase[1] - 150 * fs} text="Senior tax pro" p={1} />
      <Tag x={spTop[0]} y={spTop[1] - 20 * fs} text="Junior-level tasks" p={pr(t, 0.9, 1.3)} />
      <Tag x={junBase[0]} y={junBase[1] + 64 * fs} text="Junior" p={pr(t, 2.75, 3.15)} />
      <Tag x={jqTop[0]} y={jqTop[1] - 24 * fs} text={`Backed up · ${count}`} p={pr(t, 3.9, 4.3)} hi={warn} />
    </AbsoluteFill>
  );
};
