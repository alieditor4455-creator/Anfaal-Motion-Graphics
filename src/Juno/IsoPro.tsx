// Juno — "Senior tax professionals get trained to review returns, handle complex situations, advise clients on
// strategy. That's the job." (voice-over 01.mp4, 6.54s; total 7.3s, 24fps, still ending). Dark Juno iso world,
// glass + Juno Green, small label tags pinned in the scene (inspired by the client's reference boards).
//  senior/trained : opening zoom-out; a senior pro figure rises on three glowing glass training tiers
//  review returns : a glass return card slides in; a scan line sweeps it; a green check lands
//  complex        : a tangle of glass blocks + crossed lines on the right resolves into a neat row
//  advise clients : three client figures rise at the front; dashed arcs draw from the senior to each
//  that's the job : a green ring pulses at the senior's feet, tags brighten, gentle push-in; hold
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { C30, Cam, GlassPage, M, P, Sheet } from "./Iso";

export const PRO_FPS = 24;
export const PRO_FRAMES = Math.round(7.3 * PRO_FPS);

[["Outfit", 400, "Outfit-400"], ["Outfit", 500, "Outfit-500"], ["Outfit", 700, "Outfit-700"]].forEach(([family, weight, f]) =>
  loadFont({ family: family as string, weight: String(weight), url: staticFile(`juno/fonts/${f}.woff2`) }));

const GLIDE = Easing.bezier(0.22, 1, 0.36, 1);
const MOVE = Easing.bezier(0.45, 0, 0.15, 1);
const DRAW = Easing.bezier(0.33, 0, 0.2, 1);
const SIN = Easing.inOut(Easing.sin);
const pr = (t: number, a: number, b: number, e = GLIDE) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
type V = [number, number, number];
const GREEN = "#1CE49B";

// ---- layout (world; plate -3..3) ----
const HALF = 3;
const SEN = { x: -0.7, y: -0.7 };                       // senior pro
const TIER = 0.14, TIERS = 3;
const RET = { x: -2.25, y: 0.55, w: 1.15, d: 1.45 };    // return card (min corner)
const CLU = { x: 1.55, y: -1.05 };                      // complex cluster centre
const CLIENTS = [[2.15, 1.05], [1.55, 1.95], [0.7, 2.35]];
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r = rng(17);
const MESS: V[] = [...Array(7)].map(() => [CLU.x + (r() - 0.5) * 1.5, CLU.y + (r() - 0.5) * 1.5, r() * 0.9]);
const NEAT: V[] = [...Array(7)].map((_, i) => [CLU.x - 0.9 + (i % 4) * 0.6, CLU.y - 0.3 + Math.floor(i / 4) * 0.6, 0]);
const TANGLE: [number, number][] = [[0, 3], [1, 5], [2, 6], [3, 1], [4, 0], [5, 2], [6, 4], [0, 5], [2, 3]];

// person figure in screen space at a projected base point
const Figure: React.FC<{ p: [number, number]; s: number; op: number; senior?: boolean; lift?: number }> = ({ p, s, op, senior, lift = 0 }) => {
  if (op <= 0.003) return null;
  const bw = 30 * s, bh = 52 * s, hr = 13 * s, y0 = p[1] - lift;
  const body = senior ? "url(#figG)" : "url(#figW)";
  return <g opacity={op}>
    <ellipse cx={p[0]} cy={p[1] + 2} rx={bw * 0.7} ry={bw * 0.32} fill="rgba(0,0,0,.45)" />
    <rect x={p[0] - bw / 2} y={y0 - bh} width={bw} height={bh} rx={bw / 2} fill={body} stroke={senior ? "rgba(180,247,202,.8)" : "rgba(248,249,250,.55)"} strokeWidth={1.4} />
    <circle cx={p[0]} cy={y0 - bh - hr - 4 * s} r={hr} fill={body} stroke={senior ? "rgba(180,247,202,.8)" : "rgba(248,249,250,.55)"} strokeWidth={1.4} />
    <ellipse cx={p[0] - bw * 0.18} cy={y0 - bh * 0.72} rx={bw * 0.12} ry={bh * 0.22} fill="rgba(255,255,255,.35)" />
  </g>;
};

// label tag (screen space)
const Tag: React.FC<{ x: number; y: number; text: string; p: number; hi?: number }> = ({ x, y, text, p, hi = 0 }) => {
  if (p <= 0.003) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) translateY(${(1 - p) * 14}px) scale(${mix(0.92, 1, p)})`, opacity: p,
    display: "flex", alignItems: "center", gap: 12, padding: "12px 22px 12px 16px", borderRadius: 14, whiteSpace: "nowrap",
    background: `rgba(${mix(46, 18, hi)},${mix(52, 70, hi)},${mix(49, 56, hi)},.92)`, boxShadow: `inset 0 0 0 1.5px rgba(28,228,155,${0.3 + 0.5 * hi}), 0 12px 30px rgba(0,0,0,.4)`,
    fontFamily: "Outfit", fontWeight: 500, fontSize: 30, color: "#F8F9FA", letterSpacing: "-0.01em" }}>
    <span style={{ width: 12, height: 12, borderRadius: 99, background: GREEN, boxShadow: "0 0 10px rgba(28,228,155,.8)" }} />{text}
  </div>;
};

export const JunoPro: React.FC = () => {
  const t = useCurrentFrame() / PRO_FPS;

  // camera: opening zoom-out, closing push toward the senior
  const zo = Math.exp(Math.log(2.2) * (1 - pr(t, 0, 1.2, Easing.bezier(0.3, 0, 0.12, 1))));
  const end = pr(t, 5.85, 6.9, SIN);
  const base: Cam = { S: 126, cx: 545, cy: 960 };
  const k = zo * mix(1, 1.03, end);
  const cam: Cam = { S: base.S * k, cx: base.cx, cy: base.cy + mix(0, 30, end) };

  // phases
  const tiers = [0, 1, 2].map((i) => pr(t, 0.55 + i * 0.22, 1.15 + i * 0.22, GLIDE));
  const senIn = pr(t, 0.2, 0.8);
  const senZ = tiers.reduce((a, v) => a + v * TIER, 0);
  const ret = pr(t, 1.65, 2.25, GLIDE), scan = pr(t, 1.95, 2.65, SIN), retCheck = pr(t, 2.55, 2.85, GLIDE);
  const clu = pr(t, 2.7, 3.15, GLIDE), solve = pr(t, 3.55, 4.25, MOVE);
  const cli = [0, 1, 2].map((i) => pr(t, 4.35 + i * 0.12, 4.85 + i * 0.12));
  const arcs = [0, 1, 2].map((i) => pr(t, 4.6 + i * 0.14, 5.25 + i * 0.14, DRAW));
  const job = pr(t, 5.9, 6.4, GLIDE), pulse = pr(t, 5.9, 6.8, Easing.out(Easing.cubic));
  const dimOthers = 0;

  // plate
  const plateC = [P(cam, -HALF, -HALF, 0), P(cam, HALF, -HALF, 0), P(cam, HALF, HALF, 0), P(cam, -HALF, HALF, 0)];
  const poly = (pts: [number, number][]) => pts.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(" ");
  const gridL: [number, number][][] = [];
  for (let n = -2; n <= 2; n++) { gridL.push([P(cam, n, -HALF, 0), P(cam, n, HALF, 0)]); gridL.push([P(cam, -HALF, n, 0), P(cam, HALF, n, 0)]); }
  const gridDraw = pr(t, 0, 0.9, DRAW);

  // tiers + return card + cluster blocks
  const tierSheets: Sheet[] = [0, 1, 2].map((i) => ({ id: `t${i}`, x: SEN.x - 0.6 + i * 0.08, y: SEN.y - 0.6 + i * 0.08, z: i * TIER + (1 - tiers[i]) * 0.8, w: 1.2 - i * 0.16, d: 1.2 - i * 0.16, th: TIER - 0.02,
    rot: 0, tint: [28, 228, 155], a: tiers[i], glow: 0.25 + 0.3 * job, text: false, noFold: true }));
  const retSheet: Sheet = { id: "ret", x: RET.x, y: RET.y + (1 - ret) * 0.8, z: 0.02 + (1 - ret) * 0.4, w: RET.w, d: RET.d, th: 0.09, rot: (1 - ret) * -14,
    tint: [28, 228, 155], a: ret, glow: 0.2 * retCheck, text: true, noFold: true, fills: [0, 1, 2, 3, 4, 5].map((n) => pr(t, 2.0 + n * 0.08, 2.25 + n * 0.08, SIN)) };
  const blocks: Sheet[] = MESS.map((m, i) => { const q = NEAT[i]; const a = pr(t, 2.7 + i * 0.05, 3.1 + i * 0.05);
    const pos: V = [mix(m[0], q[0], solve), mix(m[1], q[1], solve), mix(m[2], q[2], solve) + (1 - a) * 0.6];
    return { id: `b${i}`, x: pos[0] - 0.2, y: pos[1] - 0.2, z: pos[2], w: 0.4, d: 0.4, th: 0.4, rot: (1 - solve) * (i % 2 ? 24 : -18), tint: [28, 228, 155], a, glow: 0.3 * solve, text: false, noFold: true }; });
  blocks.sort((p, q) => (p.x + p.y + p.z) - (q.x + q.y + q.z));

  const senBase = P(cam, SEN.x, SEN.y, senZ + 0.02);
  const senHead: [number, number] = [senBase[0], senBase[1] - 100 * (cam.S / 112) * 1.25];
  const cliBase = CLIENTS.map(([x, y]) => P(cam, x, y, 0));
  const retTop = P(cam, RET.x + RET.w * 0.5, RET.y + RET.d * 0.2, 0.1);
  const cluTop = P(cam, CLU.x, CLU.y, 1.2);
  const fs = cam.S / 112;

  return (
    <AbsoluteFill style={{ background: "#1E1E1E", overflow: "hidden" }}>
      <Audio src={staticFile("juno/raw6/audio.m4a")} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(248,249,250,.025) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(248,249,250,.025) 1.5px,transparent 1.5px)", backgroundSize: "54px 54px" }} />
      <AbsoluteFill style={{ background: `radial-gradient(46% 26% at 50% 52%, rgba(28,228,155,${0.06 + 0.04 * job}), transparent 70%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%, transparent 55%, rgba(0,0,0,.45))" }} />

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id="isoDome" cx="0.3" cy="0.25" r="0.8"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.06} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
          <linearGradient id="pPlate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2a2f2d" /><stop offset="1" stopColor="#1b1f1d" /></linearGradient>
          <linearGradient id="figG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B4F7CA" /><stop offset="0.5" stopColor="#1CE49B" /><stop offset="1" stopColor="#0B8A5C" /></linearGradient>
          <linearGradient id="figW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F8F9FA" stopOpacity={0.95} /><stop offset="1" stopColor="#9AA6A1" stopOpacity={0.9} /></linearGradient>
          <filter id="pBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
          <filter id="pBloom" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26" /></filter>
        </defs>

        {/* plate */}
        <polygon points={poly(plateC.map(([x, y]) => [x, y + 16 * k] as [number, number]))} fill="#141615" />
        <polygon points={poly(plateC)} fill="url(#pPlate)" stroke="rgba(180,247,202,.3)" strokeWidth={2} />
        {gridL.map((l, n) => <line key={n} x1={l[0][0]} y1={l[0][1]} x2={mix(l[0][0], l[1][0], gridDraw)} y2={mix(l[0][1], l[1][1], gridDraw)} stroke="rgba(180,247,202,.09)" strokeWidth={1.2} />)}
        <polyline points={poly([plateC[1], plateC[2], plateC[3]])} fill="none" stroke="rgba(180,247,202,.42)" strokeWidth={2} />

        {/* senior glow + job pulse ring */}
        <g transform={M(cam, 0.005)}>
          <circle cx={SEN.x} cy={SEN.y} r={0.95} fill="rgba(28,228,155,.08)" opacity={senIn} />
          {pulse > 0 && pulse < 1 && <circle cx={SEN.x} cy={SEN.y} r={0.8 + 1.4 * pulse} fill="none" stroke={GREEN} strokeWidth={3} opacity={0.8 * (1 - pulse)} vectorEffect="non-scaling-stroke" />}
          {job > 0 && <circle cx={SEN.x} cy={SEN.y} r={0.9} fill="none" stroke={GREEN} strokeWidth={2.5} strokeDasharray="6 8" opacity={job} vectorEffect="non-scaling-stroke" />}
        </g>
        <ellipse cx={senBase[0]} cy={senBase[1] - 40 * fs} rx={170 * fs} ry={130 * fs} fill={GREEN} opacity={0.06 + 0.08 * job} filter="url(#pBloom)" />

        {/* back-to-front: tiers + senior, return card, cluster, clients */}
        {tierSheets.map((s) => <GlassPage key={s.id} c={s} cam={cam} band={0} />)}
        <Figure p={senBase} s={1.25 * fs} op={senIn} senior />

        <g filter="url(#pBlur)" opacity={ret * 0.8}><g transform={M(cam, 0)}><rect x={RET.x + 0.1} y={RET.y + 0.15} width={RET.w} height={RET.d} rx={0.08} fill="rgba(0,0,0,.5)" /></g></g>
        <GlassPage c={retSheet} cam={cam} band={0} />
        {scan > 0 && scan < 1 && <g transform={M(cam, 0.115)} opacity={Math.sin(Math.PI * scan)}>
          <line x1={RET.x + 0.1} y1={RET.y + RET.d * mix(0.1, 0.92, scan)} x2={RET.x + RET.w - 0.1} y2={RET.y + RET.d * mix(0.1, 0.92, scan)} stroke={GREEN} strokeWidth={3} vectorEffect="non-scaling-stroke" /></g>}
        {retCheck > 0 && (() => { const c0 = P(cam, RET.x + RET.w * 0.75, RET.y + RET.d * 0.8, 0.12); const sc = mix(1.5, 1, retCheck) * fs;
          return <g transform={`translate(${c0[0]} ${c0[1] - 26 * fs}) scale(${sc})`} opacity={Math.min(1, retCheck * 1.5)}><circle r={26} fill={GREEN} />
            <path d="M-11 1 L-3 9 L12 -8" fill="none" stroke="#043329" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></g>; })()}

        {/* complex cluster: tangled lines -> tidy row */}
        <g opacity={clu}>
          {TANGLE.map(([a, b], n) => { const A = blocks.find((s) => s.id === `b${a}`)!, Bk = blocks.find((s) => s.id === `b${b}`)!;
            const pa = P(cam, A.x + 0.2, A.y + 0.2, A.z + 0.4), pb = P(cam, Bk.x + 0.2, Bk.y + 0.2, Bk.z + 0.4);
            const keep = Math.abs(a - b) === 1 && Math.min(a, b) % 4 !== 3;
            return <line key={n} x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={keep ? GREEN : "rgba(248,249,250,.4)"} strokeWidth={2} opacity={keep ? 0.4 + 0.6 * solve : 1 - solve} />; })}
          {[0, 1, 2, 4, 5].map((a) => { if (solve <= 0) return null; const A = blocks.find((s) => s.id === `b${a}`)!, Bk = blocks.find((s) => s.id === `b${a + 1}`)!;
            const pa = P(cam, A.x + 0.2, A.y + 0.2, A.z + 0.2), pb = P(cam, Bk.x + 0.2, Bk.y + 0.2, Bk.z + 0.2);
            return <line key={`n${a}`} x1={pa[0]} y1={pa[1]} x2={mix(pa[0], pb[0], solve)} y2={mix(pa[1], pb[1], solve)} stroke={GREEN} strokeWidth={2.5} />; })}
        </g>
        {blocks.map((s) => <GlassPage key={s.id} c={s} cam={cam} band={0} />)}

        {/* advise arcs + clients */}
        <g transform={M(cam, 0.01)}>
          {arcs.map((a, i) => { if (a <= 0) return null; const [cx, cy] = CLIENTS[i]; const mx = (SEN.x + cx) / 2 + (i - 1) * 0.35 + 0.4, my = (SEN.y + cy) / 2 - 0.35;
            return <path key={i} d={`M${SEN.x + 0.45} ${SEN.y + 0.45} Q ${mx} ${my} ${cx} ${cy}`} fill="none" stroke={GREEN} strokeWidth={3} strokeLinecap="round" pathLength={1}
              strokeDasharray={`${a} 1`} vectorEffect="non-scaling-stroke" opacity={0.9} />; })}
          {arcs.map((a, i) => a >= 1 ? <circle key={`d${i}`} cx={SEN.x + 0.45 + ((CLIENTS[i][0] - SEN.x - 0.45) * ((t * 0.6 + i * 0.33) % 1)) * (1 - pr(t, 6.4, 6.9))} cy={SEN.y + 0.45 + ((CLIENTS[i][1] - SEN.y - 0.45) * ((t * 0.6 + i * 0.33) % 1)) * (1 - pr(t, 6.4, 6.9))} r={0.05} fill={GREEN} opacity={1 - pr(t, 6.4, 6.9)} /> : null)}
        </g>
        {cliBase.map((p, i) => <Figure key={i} p={p} s={0.95 * fs} op={cli[i]} lift={(1 - cli[i]) * 30} />)}
        {cli.map((c, i) => { const b = pr(t, 5.0 + i * 0.12, 5.3 + i * 0.12); if (b <= 0) return null; const p = cliBase[i];
          return <g key={`bub${i}`} transform={`translate(${p[0] + 26 * fs} ${p[1] - 100 * fs}) scale(${b * fs})`} opacity={b}>
            <rect x={0} y={-22} width={64} height={40} rx={14} fill="#2C3330" stroke="rgba(28,228,155,.6)" strokeWidth={1.5} />
            {[0, 1, 2].map((d) => <circle key={d} cx={18 + d * 14} cy={-2} r={3.5} fill={GREEN} opacity={0.5 + 0.5 * Math.sin(t * 8 - d) * (1 - pr(t, 6.4, 6.8))} />)}</g>; })}
      </svg>

      {/* label tags */}
      <Tag x={senHead[0]} y={senHead[1] - 34 * fs} text="Senior tax pro" p={pr(t, 0.6, 1.1)} hi={job} />
      <Tag x={retTop[0] - 10} y={retTop[1] - 70 * fs} text="Review returns" p={pr(t, 1.8, 2.3)} hi={job} />
      <Tag x={cluTop[0]} y={cluTop[1] - 40 * fs} text="Complex situations" p={pr(t, 2.85, 3.35)} hi={job} />
      <Tag x={(cliBase[0][0] + cliBase[2][0]) / 2 + 40} y={cliBase[2][1] + 90 * fs} text="Advise clients" p={pr(t, 4.5, 5.0)} hi={job} />
    </AbsoluteFill>
  );
};
