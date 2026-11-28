// Juno — "Doing the stuff a junior person could do, except the junior person is also backed up."
// (voice-over 02.mp4, 4.71s; total 5.4s, 24fps, still ending). Juno iso world, new elements: two glass desks.
//  doing the stuff...   : short zoom-out; the senior desk rises; small task cards fly into its in-tray
//  except the junior    : a smaller junior desk rises
//  is also backed up    : its tray fills fast and overflows into a queue of card piles on the floor;
//                         a loading ring on the desk slows and stalls; "Backed up" tag counts up
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Cam, GlassPage, M, P, Sheet } from "./Iso";
import { Tag } from "./IsoPro";

export const BACKLOG_FPS = 24;
export const BACKLOG_FRAMES = Math.round(5.4 * BACKLOG_FPS);

const EASE = Easing.bezier(0.25, 0.9, 0.3, 1);
const SIN = Easing.inOut(Easing.sin);
const pr = (t: number, a: number, b: number, e = EASE) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const GREEN = "#1CE49B", G: [number, number, number] = [28, 228, 155];
const HALF = 3;

type Desk = { x: number; y: number; w: number; d: number; h: number };
const SD: Desk = { x: -2.15, y: -1.75, w: 2.0, d: 1.25, h: 0.62 };   // senior desk (min corner)
const JD: Desk = { x: -0.35, y: 0.85, w: 1.55, d: 1.0, h: 0.5 };      // junior desk
const CW = 0.5, CD = 0.64, CT = 0.035, CP = 0.055;                   // task card size, thickness, stack pitch
const trayOf = (k: Desk) => ({ x: k.x + k.w - CW - 0.22, y: k.y + (k.d - CD) / 2 });
const QUEUE = [[1.95, 0.4], [2.5, 1.1], [1.85, 1.75]];             // overflow piles on the floor (centres)
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r = rng(29);
const JIT = [...Array(40)].map(() => ({ rot: (r() - 0.5) * 10, x: (r() - 0.5) * 0.05, y: (r() - 0.5) * 0.05 }));

const deskSheets = (id: string, k: Desk, rise: number, a: number): Sheet[] => {
  const z0 = (1 - rise) * -0.4; const legT = 0.07;
  const base = { rot: 0, tint: G, a, glow: 0.12, text: false, noFold: true };
  return [
    { ...base, id: `${id}L1`, x: k.x + 0.08, y: k.y + 0.08, z: z0, w: legT, d: k.d - 0.16, th: k.h },
    { ...base, id: `${id}L2`, x: k.x + k.w - 0.08 - legT, y: k.y + 0.08, z: z0, w: legT, d: k.d - 0.16, th: k.h },
    { ...base, id: `${id}T`, x: k.x, y: k.y, z: z0 + k.h, w: k.w, d: k.d, th: 0.08, glow: 0.2 },
  ];
};

export const JunoBacklog: React.FC = () => {
  const t = useCurrentFrame() / BACKLOG_FPS;
  const zo = Math.exp(Math.log(1.6) * (1 - pr(t, 0, 0.9, Easing.bezier(0.3, 0, 0.12, 1))));
  const cam: Cam = { S: 150 * zo, cx: 520, cy: 960 };
  const fs = cam.S / 112;

  const sRise = pr(t, 0.05, 0.6), jRise = pr(t, 2.55, 3.1);
  const sTop = SD.h + 0.08, jTop = JD.h + 0.08;
  const sTray = trayOf(SD), jTray = trayOf(JD);

  const cards: Sheet[] = [];
  const flyCard = (id: string, t0: number, dest: { x: number; y: number; z: number }, j: { rot: number; x: number; y: number }, from: { x: number; y: number }) => {
    const p = pr(t, t0, t0 + 0.45); if (p <= 0) return;
    cards.push({ id, x: mix(from.x, dest.x + j.x, p), y: mix(from.y, dest.y + j.y, p), z: mix(dest.z + 2.2, dest.z, p), w: CW, d: CD, th: CT,
      rot: mix(j.rot * 4, j.rot, p), tint: G, a: pr(t, t0, t0 + 0.12, Easing.linear), glow: 0.15, text: true, noFold: true });
  };
  for (let n = 0; n < 7; n++) flyCard(`s${n}`, 0.35 + n * 0.22, { x: sTray.x, y: sTray.y, z: sTop + n * CP }, JIT[n], { x: sTray.x - 1.2, y: sTray.y - 1.6 });
  for (let n = 0; n < 9; n++) flyCard(`j${n}`, 3.15 + n * 0.07, { x: jTray.x, y: jTray.y, z: jTop + n * CP }, JIT[10 + n], { x: jTray.x + 1.4, y: jTray.y - 1.8 });
  QUEUE.forEach(([qx, qy], q) => { for (let n = 0; n < 5; n++) flyCard(`q${q}_${n}`, 3.8 + q * 0.12 + n * 0.05, { x: qx - CW / 2, y: qy - CD / 2, z: n * CP }, JIT[20 + q * 5 + n], { x: jTray.x, y: jTray.y }); });
  const count = cards.filter((c) => c.id[0] === "j" || c.id[0] === "q").length;

  const sheets = [...deskSheets("S", SD, sRise, sRise), ...(jRise > 0 ? deskSheets("J", JD, jRise, jRise) : []), ...cards];
  sheets.sort((p, q) => (p.x + p.y + p.z + (p.w + p.d) / 2) - (q.x + q.y + q.z + (q.w + q.d) / 2));

  const load = 0.08 + 0.3 * pr(t, 3.1, 4.6, Easing.out(Easing.cubic));
  const spin = 360 * 1.4 * pr(t, 3.1, 4.9, Easing.out(Easing.quad));
  const ringC = { x: JD.x + 0.42, y: JD.y + JD.d / 2 };

  const plateC = [P(cam, -HALF, -HALF, 0), P(cam, HALF, -HALF, 0), P(cam, HALF, HALF, 0), P(cam, -HALF, HALF, 0)];
  const poly = (pts: [number, number][]) => pts.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(" ");
  const gridL: [number, number][][] = [];
  for (let n = -2; n <= 2; n++) { gridL.push([P(cam, n, -HALF, 0), P(cam, n, HALF, 0)]); gridL.push([P(cam, -HALF, n, 0), P(cam, HALF, n, 0)]); }
  const sLab = P(cam, SD.x + SD.w * 0.35, SD.y + SD.d * 0.3, sTop + 0.6);
  const sTrayTop = P(cam, sTray.x + CW / 2, sTray.y + CD / 2, sTop + 7 * CP + 0.25);
  const jLab = P(cam, JD.x + JD.w / 2, JD.y + JD.d, 0);
  const qTop = P(cam, QUEUE[0][0], QUEUE[0][1], 0.55);
  const warn = Math.sin(Math.PI * pr(t, 4.5, 5.2, SIN));
  const trays: [Desk, { x: number; y: number }, number, number][] = [[SD, sTray, sRise, sTop], [JD, jTray, jRise, jTop]];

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
          <filter id="bBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
        </defs>

        <polygon points={poly(plateC.map(([x, y]) => [x, y + 16 * zo] as [number, number]))} fill="#141615" />
        <polygon points={poly(plateC)} fill="url(#pPlate)" stroke="rgba(180,247,202,.3)" strokeWidth={2} />
        {gridL.map((l, n) => <line key={n} x1={l[0][0]} y1={l[0][1]} x2={l[1][0]} y2={l[1][1]} stroke="rgba(180,247,202,.09)" strokeWidth={1.2} />)}
        <polyline points={poly([plateC[1], plateC[2], plateC[3]])} fill="none" stroke="rgba(180,247,202,.42)" strokeWidth={2} />

        <g filter="url(#bBlur)" transform={M(cam, 0)}>
          <rect x={SD.x + 0.15} y={SD.y + 0.25} width={SD.w} height={SD.d} rx={0.08} fill="rgba(0,0,0,.5)" opacity={sRise} />
          <rect x={JD.x + 0.15} y={JD.y + 0.25} width={JD.w} height={JD.d} rx={0.08} fill="rgba(0,0,0,.5)" opacity={jRise} />
          <circle cx={QUEUE[1][0] - 0.3} cy={QUEUE[1][1] - 0.1} r={1.0} fill={GREEN} opacity={0.1 * pr(t, 4.0, 4.6, SIN) + 0.06 * warn} />
        </g>

        {sheets.map((s) => <GlassPage key={s.id} c={s} cam={cam} band={0} />)}

        {trays.map(([k, tr, a, top], i) => a > 0 && <g key={i} transform={M(cam, top + 0.002 - (1 - a) * 0.4)} opacity={a}>
          <rect x={tr.x - 0.07} y={tr.y - 0.07} width={CW + 0.14} height={CD + 0.14} rx={0.06} fill="rgba(28,228,155,.08)" stroke="rgba(28,228,155,.6)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        </g>)}

        {jRise > 0.5 && <g transform={M(cam, jTop + 0.003)} opacity={pr(t, 3.0, 3.3)}>
          <circle cx={ringC.x} cy={ringC.y} r={0.26} fill="none" stroke="rgba(248,249,250,.18)" strokeWidth={5} vectorEffect="non-scaling-stroke" />
          <circle cx={ringC.x} cy={ringC.y} r={0.26} fill="none" stroke={GREEN} strokeWidth={5} strokeLinecap="round" pathLength={1}
            strokeDasharray={`${load} 1`} transform={`rotate(${spin - 90} ${ringC.x} ${ringC.y})`} vectorEffect="non-scaling-stroke" />
        </g>}
      </svg>

      <Tag x={sLab[0]} y={sLab[1] - 40 * fs} text="Senior" p={pr(t, 0.4, 0.8)} />
      <Tag x={sTrayTop[0] + 70 * fs} y={sTrayTop[1]} text="Junior-level tasks" p={pr(t, 1.0, 1.4)} />
      <Tag x={jLab[0] - 40 * fs} y={jLab[1] + 64 * fs} text="Junior" p={pr(t, 2.85, 3.25)} />
      <Tag x={qTop[0] + 40 * fs} y={qTop[1] - 20 * fs} text={`Backed up · ${count}`} p={pr(t, 3.95, 4.3)} hi={warn} />
    </AbsoluteFill>
  );
};
