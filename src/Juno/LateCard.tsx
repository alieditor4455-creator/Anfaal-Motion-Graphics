// Juno — "Or it gets done late when you're tired, after you already spent 8 hours on data entry."
// (03.mp4 voice-over, 4.83s; total 5.4s, 24fps, still ending). Style of the client's "Animation_1_final":
// one centred card that morphs between states, concentric outline rings pulsing on each change,
// typed key words above it.
//  done late  : TODAY card, clock time rolls 5:00 PM -> 11:48 PM, day bar runs late
//  tired      : ENERGY card, 100% drains to 12%, battery cells empty
//  8 hours    : HOURS card, counter 0 -> 8, eight hour cells fill
//  data entry : CLIENT_DATA.XLS spreadsheet, cells fill one by one
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

export const LATECARD_FPS = 24;
export const LATECARD_FRAMES = Math.round(5.4 * LATECARD_FPS);

[["Outfit", 400, "Outfit-400"], ["Outfit", 500, "Outfit-500"], ["Outfit", 700, "Outfit-700"]].forEach(([family, weight, f]) =>
  loadFont({ family: family as string, weight: String(weight), url: staticFile(`juno/fonts/${f}.woff2`) }));

const EASE = Easing.bezier(0.25, 0.9, 0.3, 1);
const SIN = Easing.inOut(Easing.sin);
const pr = (t: number, a: number, b: number, e = EASE) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const GREEN = "#1CE49B", INK = "#F8F9FA", DARK = "#043329";

const CARD = 440, CX = 540, CY = 1000;
type Beat = { t0: number; lead: string; key: string; header: string };
const BEATS: Beat[] = [
  { t0: 0.0, lead: "done", key: "late", header: "TODAY" },
  { t0: 1.36, lead: "you're", key: "tired", header: "ENERGY" },
  { t0: 2.95, lead: "8", key: "hours", header: "THIS SHIFT" },
  { t0: 3.95, lead: "data", key: "entry", header: "CLIENT_DATA.XLS" },
];

const cells = (n: number, on: (i: number) => number, color = GREEN) => (
  <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
    {[...Array(n)].map((_, i) => { const v = on(i);
      return <div key={i} style={{ width: 34, height: 34, borderRadius: 8, boxShadow: "inset 0 0 0 2px rgba(28,228,155,.45)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: color, opacity: v, transform: `scale(${mix(0.6, 1, v)})`, borderRadius: 8 }} /></div>; })}
  </div>);

const Big: React.FC<{ children: React.ReactNode; sub: string }> = ({ children, sub }) => (
  <div style={{ textAlign: "center" }}>
    <div style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 118, letterSpacing: "-0.04em", color: INK, lineHeight: "120px" }}>{children}</div>
    <div style={{ fontFamily: "Outfit", fontWeight: 500, fontSize: 18, letterSpacing: "0.2em", color: "rgba(248,249,250,.55)", marginTop: 4 }}>{sub}</div>
  </div>);

const content = (b: number, t: number) => {
  if (b === 0) { const p = pr(t, 0.25, 1.25, SIN); const mins = Math.round(mix(17 * 60, 23 * 60 + 48, p)); const h = Math.floor(mins / 60), m = mins % 60;
    return <><Big sub="P.M.">{`${h - 12}:${String(m).padStart(2, "0")}`}</Big>
      <div style={{ margin: "26px auto 0", width: 330, height: 10, borderRadius: 9, background: "rgba(248,249,250,.1)", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(mix(17, 23.8, p) / 24) * 100}%`, borderRadius: 9, background: `linear-gradient(90deg, ${GREEN} ${(17 / 23.8) * 100}%, rgba(248,249,250,.55) ${(17 / 23.8) * 100}%)` }} />
        <div style={{ position: "absolute", left: `${(17 / 24) * 100}%`, top: -8, width: 2, height: 26, background: "rgba(248,249,250,.4)" }} />
      </div></>; }
  if (b === 1) { const p = pr(t, 1.45, 2.4, SIN); const v = Math.round(mix(100, 12, p));
    return <><Big sub="ENERGY LEFT">{`${v}%`}</Big><div style={{ marginTop: 26 }}>{cells(5, (i) => (i === 0 ? 1 : 1 - Math.max(0, Math.min(1, p * 5 - (5 - i) + 1))), GREEN)}</div></>; }
  if (b === 2) { const v = [...Array(8)].filter((_, i) => t >= 3.0 + i * 0.09 + 0.1).length;
    return <><Big sub="HOURS">{v}</Big><div style={{ marginTop: 26 }}>{cells(8, (i) => pr(t, 3.0 + i * 0.09, 3.15 + i * 0.09))}</div></>; }
  const vals = ["1,240", "318.50", "72.00", "4,016", "946.10", "12.75", "2,380", "540.00", "88.20", "1,509", "63.40", "7,210"];
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 0, margin: "6px 26px 0", border: "1.5px solid rgba(28,228,155,.35)", borderRadius: 8, overflow: "hidden" }}>
    {[...Array(20)].map((_, i) => { const f = pr(t, 4.05 + i * 0.045, 4.2 + i * 0.045); void 0; const hot = i < 12 && i === Math.floor((t - 4.05) / 0.045) && t < 4.75;
      return <div key={i} style={{ height: 46, borderRight: i % 4 === 3 ? "none" : "1px solid rgba(28,228,155,.2)", borderBottom: "1px solid rgba(28,228,155,.2)", display: "grid", placeItems: "center",
        background: hot ? GREEN : "transparent", fontFamily: "Outfit", fontWeight: 500, fontSize: 17, color: hot ? DARK : INK, opacity: i < 12 ? 1 : 0.9 }}>
        <span style={{ opacity: f }}>{i < 12 ? vals[i] : ""}</span></div>; })}
  </div>;
};

export const JunoLateCard: React.FC = () => {
  const t = useCurrentFrame() / LATECARD_FPS;
  let b = 0; BEATS.forEach((x, i) => { if (t >= x.t0) b = i; });
  const swap = b > 0 ? pr(t, BEATS[b].t0, BEATS[b].t0 + 0.32, SIN) : 1;     // content morph
  const squash = b > 0 ? Math.sin(Math.PI * pr(t, BEATS[b].t0, BEATS[b].t0 + 0.35, SIN)) : 0;
  const cardIn = pr(t, 0, 0.45);
  const ringPulse = (i: number) => { let p = 0; BEATS.forEach((x) => { const q = pr(t, x.t0 + 0.05, x.t0 + 0.75, Easing.out(Easing.cubic)); if (q > 0 && q < 1) p = Math.max(p, Math.sin(Math.PI * q) * (1 - i * 0.25)); }); return p; };

  // typed lead + key word
  const beat = BEATS[b], tl = t - beat.t0;
  const full = `${beat.lead} ${beat.key}`;
  const typed = Math.min(full.length, Math.floor(Math.max(0, tl - 0.05) / 0.045));
  const shown = full.slice(0, typed), leadLen = beat.lead.length;
  const caret = typed < full.length || (tl < 0.9 && Math.floor(t * 4) % 2 === 0);
  const textOut = b < BEATS.length - 1 ? pr(t, BEATS[b + 1].t0 - 0.18, BEATS[b + 1].t0, SIN) : 0;

  return (
    <AbsoluteFill style={{ background: "#1E1E1E", overflow: "hidden" }}>
      <Audio src={staticFile("juno/raw8/audio.m4a")} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(248,249,250,.025) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(248,249,250,.025) 1.5px,transparent 1.5px)", backgroundSize: "54px 54px" }} />
      <AbsoluteFill style={{ background: `radial-gradient(36% 22% at 50% ${(CY / 1920) * 100}%, rgba(28,228,155,.07), transparent 70%)` }} />

      {/* typed key words */}
      <div style={{ position: "absolute", left: 0, right: 0, top: CY - CARD / 2 - 190, textAlign: "center", fontFamily: "Outfit", fontSize: 84, letterSpacing: "-0.03em",
        opacity: 1 - textOut, filter: `blur(${4 * textOut}px)` }}>
        <span style={{ fontWeight: 500, color: b === 2 ? GREEN : INK }}>{shown.slice(0, leadLen)}</span>
        <span style={{ fontWeight: 700, color: b === 2 ? INK : GREEN }}>{shown.slice(leadLen)}</span>
        {typed >= full.length && <span style={{ color: GREEN, fontWeight: 700 }}>.</span>}
        <span style={{ display: "inline-block", width: 5, height: 70, marginLeft: 6, verticalAlign: "-8px", background: GREEN, opacity: caret ? 1 : 0 }} />
      </div>

      {/* concentric outline rings */}
      {[0, 1, 2].map((i) => { const g = 18 + i * 16 + 26 * ringPulse(i); const base = 0.28 - i * 0.07;
        return <div key={i} style={{ position: "absolute", left: CX - CARD / 2 - g, top: CY - CARD / 2 - g, width: CARD + 2 * g, height: CARD + 2 * g, borderRadius: 34 + g * 0.6,
          boxShadow: `inset 0 0 0 2px rgba(28,228,155,${(base + 0.35 * ringPulse(i)) * cardIn})` }} />; })}

      {/* the card */}
      <div style={{ position: "absolute", left: CX - CARD / 2, top: CY - CARD / 2, width: CARD, height: CARD, borderRadius: 32, overflow: "hidden",
        background: "#26302C", boxShadow: "inset 0 0 0 2px rgba(28,228,155,.5), 0 30px 80px rgba(0,0,0,.45)",
        opacity: cardIn, transform: `scale(${mix(0.85, 1, cardIn) * (1 - 0.05 * squash)}, ${mix(0.85, 1, cardIn) * (1 + 0.03 * squash)})` }}>
        <div style={{ height: 66, background: GREEN, display: "grid", placeItems: "center", fontFamily: "Outfit", fontWeight: 700, fontSize: 20, letterSpacing: "0.22em", color: DARK }}>
          <div style={{ position: "relative", height: 26, overflow: "hidden", width: "100%" }}>
            {b > 0 && swap < 1 && <div style={{ position: "absolute", inset: 0, textAlign: "center", transform: `translateY(${-100 * swap}%)` }}>{BEATS[b - 1].header}</div>}
            <div style={{ position: "absolute", inset: 0, textAlign: "center", transform: `translateY(${100 * (1 - swap)}%)` }}>{beat.header}</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 66, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {b > 0 && swap < 1 && <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", opacity: 1 - swap, filter: `blur(${6 * swap}px)`, transform: `scale(${1 - 0.06 * swap})` }}>{content(b - 1, t)}</div>}
          <div style={{ opacity: swap, filter: `blur(${6 * (1 - swap)}px)`, transform: `scale(${mix(1.06, 1, swap)})` }}>{content(b, t)}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
