// Juno — "Doing the stuff a junior person could do, except the junior person is also backed up."
// (voice-over 02.mp4, 4.71s; total 5.4s, 24fps, still ending). Concept: the hand-off that bounces back.
// A tall senior glass tier (back) and a low junior tier (front), joined by a glass ramp.
//  doing the stuff a junior could do : task cards appear on the senior tier and slide down the ramp
//  except the junior person          : the junior tier lights up: it is already packed with card stacks
//  is also backed up                 : the hand-off cards are blocked, slide back up the ramp and pile on the senior
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Cam, GlassPage, M, P, Sheet } from "./Iso";

export const BACKLOG_FPS = 24;
export const BACKLOG_FRAMES = Math.round(5.4 * BACKLOG_FPS);

const EASE = Easing.bezier(0.25, 0.9, 0.3, 1);
const SIN = Easing.inOut(Easing.sin);
const pr = (t: number, a: number, b: number, e = EASE) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const GREEN = "#1CE49B", G: [number, number, number] = [28, 228, 155], MUTE: [number, number, number] = [150, 190, 172];
type V = [number, number, number];

// tiers (min corner, size, height)
const ST = { x: -2.5, y: -1.5, s: 1.6, h: 0.95 };
const JT = { x: 0.75, y: -0.35, s: 1.75, h: 0.3 };
const CW = 0.42, CD = 0.52, CT = 0.035, CP = 0.06;
// ramp from the senior tier's front corner to the junior tier's back corner
const A: V = [ST.x + ST.s, ST.y + ST.s * 0.5, ST.h], Bp: V = [JT.x, JT.y + JT.s * 0.5, JT.h];
const DL = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]), PX = -(Bp[1] - A[1]) / DL, PY = (Bp[0] - A[0]) / DL;
const RW = 0.34; // ramp half-width along (1,-1)/√2
const along = (u: number): V => [mix(A[0], Bp[0], u) - CW / 2, mix(A[1], Bp[1], u) - CD / 2, mix(A[2], Bp[2], u)];
// junior tier: packed 3x3 grid of stacks
const JG = [...Array(9)].map((_, n) => ({ x: JT.x + 0.12 + (n % 3) * 0.52, y: JT.y + 0.1 + Math.floor(n / 3) * 0.55 }));
// senior pile slots (2x2, stacking)
const SP = [...Array(4)].map((_, n) => ({ x: ST.x + 0.3 + (n % 2) * 0.5, y: ST.y + 0.25 + Math.floor(n / 2) * 0.58 }));
const N = 6; // hand-off cards

export const JunoBacklog: React.FC = () => {
  const t = useCurrentFrame() / BACKLOG_FPS;
  const zo = Math.exp(Math.log(1.5) * (1 - pr(t, 0, 0.9, Easing.bezier(0.3, 0, 0.12, 1))));
  const cam: Cam = { S: 150 * zo, cx: 520, cy: 1060 };

  const sIn = pr(t, 0.0, 0.5), jIn = pr(t, 0.15, 0.65), rampIn = pr(t, 0.3, 0.8);
  const jFocus = pr(t, 2.55, 3.0, SIN);          // junior tier lights up
  const extra = pr(t, 2.85, 3.3);                 // one more layer lands on the junior stacks
  const sPulse = Math.sin(Math.PI * pr(t, 4.3, 5.0, SIN));

  const cards: (Sheet & { layer: number })[] = [];
  // junior's packed stacks (already full, dim until revealed)
  JG.forEach((g, n) => {
    const layers = 3 + (n % 2);
    for (let l = 0; l < layers + 1; l++) {
      const isExtra = l === layers; if (isExtra && extra <= 0) continue;
      const a = isExtra ? extra : jIn;
      cards.push({ id: `jg${n}_${l}`, x: g.x, y: g.y, z: JT.h + l * CP + (isExtra ? (1 - extra) * 0.8 : 0), w: CW, d: CD, th: CT, rot: 0,
        tint: G, a: a * mix(0.45, 1, jFocus), glow: 0.25 * jFocus, text: l === layers - (isExtra ? 0 : 1) || isExtra, noFold: true, layer: 1 });
    }
  });
  // hand-off cards: appear on senior, slide down, queue at the bottom, bounce back, pile on senior
  for (let i = 0; i < N; i++) {
    const t0 = 0.4 + i * 0.18;
    const appear = pr(t, t0, t0 + 0.25);
    if (appear <= 0) continue;
    const down = pr(t, t0 + 0.3, t0 + 1.05, SIN);
    const qU = 0.86 - i * 0.13;                                        // where it waits on the ramp (blocked)
    const back = pr(t, 3.75 + (N - 1 - i) * 0.06, 4.35 + (N - 1 - i) * 0.06, SIN);
    const lift = pr(t, 4.25 + (N - 1 - i) * 0.06, 4.7 + (N - 1 - i) * 0.06, EASE);
    const start: V = [A[0] - 0.62 - CW / 2, A[1] - CD / 2, A[2]];
    let pos: V;
    if (down < 1 || back <= 0) { const u = mix(0, qU, down); const p0 = along(u); pos = down <= 0 ? start : u < 0.02 ? [mix(start[0], p0[0], down * 6), mix(start[1], p0[1], down * 6), A[2]] : p0; }
    else { const u = mix(qU, 0, back); pos = along(u); }
    const slot = SP[i % 4], lvl = Math.floor(i / 4) + (i % 4 < 2 ? 0 : 0);
    const dest: V = [slot.x, slot.y, ST.h + (Math.floor(i / 4) * 2 + (i % 4 >= 2 ? 1 : 0)) * CP * 1.2 + i * 0.01];
    if (lift > 0) pos = [mix(pos[0], dest[0], lift), mix(pos[1], dest[1], lift), mix(pos[2], dest[2], lift) + 0.5 * Math.sin(Math.PI * lift)];
    const onRamp = down > 0 && lift < 0.5;
    cards.push({ id: `h${i}`, x: pos[0], y: pos[1], z: pos[2] + 0.02 + (onRamp ? 0.02 : 0), w: CW, d: CD, th: CT, rot: 0, tint: G, a: appear, glow: 0.2 + 0.2 * sPulse, text: true, noFold: true,
      layer: lift > 0.5 ? 0 : 2 });
    void lvl;
  }

  const slab = (id: string, T: typeof ST, a: number, glow: number, tint = G): Sheet => ({ id, x: T.x, y: T.y, z: 0, w: T.s, d: T.s, th: T.h, rot: 0, tint, a, glow, text: false, noFold: true });
  const depth = (c: Sheet) => c.x + c.y + c.z + (c.w + c.d) / 2;
  const seniorPile = cards.filter((c) => c.layer === 0).sort((p, q) => depth(p) - depth(q));
  const rampCards = cards.filter((c) => c.layer === 2).sort((p, q) => depth(p) - depth(q));
  const juniorCards = cards.filter((c) => c.layer === 1).sort((p, q) => depth(p) - depth(q));

  // ramp quad (screen)
  const ramp = [P(cam, A[0] + PX * RW, A[1] + PY * RW, A[2]), P(cam, Bp[0] + PX * RW, Bp[1] + PY * RW, Bp[2]), P(cam, Bp[0] - PX * RW, Bp[1] - PY * RW, Bp[2]), P(cam, A[0] - PX * RW, A[1] - PY * RW, A[2])];
  const sa = P(cam, A[0], A[1], A[2]), sb = P(cam, Bp[0], Bp[1], Bp[2]); const ang = (Math.atan2(sb[1] - sa[1], sb[0] - sa[0]) * 180) / Math.PI - 90;
  const poly = (pts: [number, number][]) => pts.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(" ");
  const flowOn = pr(t, 0.6, 1.0) * (1 - pr(t, 2.3, 2.7));
  const blockedOn = pr(t, 2.9, 3.3) * (1 - pr(t, 4.6, 5.0));

  return (
    <AbsoluteFill style={{ background: "#1E1E1E", overflow: "hidden" }}>
      <Audio src={staticFile("juno/raw7/audio.m4a")} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(248,249,250,.025) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(248,249,250,.025) 1.5px,transparent 1.5px)", backgroundSize: "54px 54px" }} />
      <AbsoluteFill style={{ background: `radial-gradient(40% 24% at 50% ${50 + 6 * (jFocus - sPulse)}%, rgba(28,228,155,.07), transparent 70%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%, transparent 55%, rgba(0,0,0,.45))" }} />

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id="isoDome" cx="0.3" cy="0.25" r="0.8"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.06} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
          <filter id="bBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
          <linearGradient id="rampG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(180,247,202,.22)" /><stop offset="1" stopColor="rgba(28,228,155,.12)" /></linearGradient>
        </defs>

        {/* floor shadows */}
        <g filter="url(#bBlur)" transform={M(cam, 0)}>
          <rect x={ST.x + 0.2} y={ST.y + 0.35} width={ST.s} height={ST.s} rx={0.1} fill="rgba(0,0,0,.6)" opacity={sIn} />
          <rect x={JT.x + 0.15} y={JT.y + 0.25} width={JT.s} height={JT.s} rx={0.1} fill="rgba(0,0,0,.55)" opacity={jIn} />
          <rect x={JT.x} y={JT.y} width={JT.s} height={JT.s} rx={0.1} fill={GREEN} opacity={0.12 * jFocus} />
        </g>

        <GlassPage c={slab("st", ST, sIn, 0.25 + 0.35 * sPulse)} cam={cam} band={0} />
        {seniorPile.map((c) => <GlassPage key={c.id} c={c} cam={cam} band={0} />)}

        {/* ramp + flow chevrons */}
        <g opacity={rampIn}>
          <polygon points={poly(ramp)} fill="url(#rampG)" stroke="rgba(180,247,202,.5)" strokeWidth={1.6} strokeLinejoin="round" />
          {[0.25, 0.45, 0.65].map((u, n) => { const c = P(cam, mix(A[0], Bp[0], u), mix(A[1], Bp[1], u), mix(A[2], Bp[2], u)); const dn = flowOn, up = blockedOn;
            return <g key={n} transform={`translate(${c[0]} ${c[1]}) rotate(${ang})`}>
              <path d="M-14 -6 L0 6 L14 -6" fill="none" stroke={GREEN} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={dn * (0.4 + 0.6 * Math.max(0, Math.sin(t * 7 - n)))} />
              <path d="M-14 6 L0 -6 L14 6" fill="none" stroke="rgba(248,249,250,.8)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={up * (0.4 + 0.6 * Math.max(0, Math.sin(t * 7 + n))) * (1 - pr(t, 4.6, 5.0))} />
            </g>; })}
        </g>
        {rampCards.map((c) => <GlassPage key={c.id} c={c} cam={cam} band={0} />)}

        <GlassPage c={slab("jt", JT, jIn, 0.15 + 0.3 * jFocus)} cam={cam} band={0} />
        {juniorCards.map((c) => <GlassPage key={c.id} c={c} cam={cam} band={0} />)}

        {/* "full" bar along the junior tier's front edge */}
        {jFocus > 0 && <g transform={M(cam, JT.h * 0.5)} opacity={jFocus}>
          <line x1={JT.x + 0.15} y1={JT.y + JT.s + 0.001} x2={JT.x + 0.15 + (JT.s - 0.3) * pr(t, 2.6, 3.2)} y2={JT.y + JT.s + 0.001} stroke={GREEN} strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </g>}
      </svg>
    </AbsoluteFill>
  );
};
