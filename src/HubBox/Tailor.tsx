// HubBox — tailoring visual under "That's flexible and tailored to you and your shoppers." (motion_graphic.mp4,
// 3.92s, 24fps). Speaker part untouched; on the gradient the caption sits at the top (moved with the real
// background) and HubBox's own pickup-point widget (from hub-box.com/integrations/sdk) is centred below it.
// Four tailoring options switch on and the widget restyles live:
//  Brand styles  : header, numbers, confirm buttons and map pins swap from HubBox pink to the retailer's colour
//  Custom text   : "Select a pickup point" -> "Collect near you"; button copy changes
//  Shipping rates: a "Free" / price tag appears on each point
//  Filtering     : location-type tabs (Lockers / Stores) toggle, the list and map pins update
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

export const TAILOR_FPS = 24;
export const TAILOR_FRAMES = 94;

[["Satoshi", 500, "Satoshi-Medium"], ["Satoshi", 700, "Satoshi-Bold"]].forEach(([family, weight, f]) =>
  loadFont({ family: family as string, weight: String(weight), url: staticFile(`hb/fonts/${f}.woff2`) }));

const EASE = Easing.bezier(0.25, 0.9, 0.3, 1);
const SIN = Easing.inOut(Easing.sin);
const pr = (t: number, a: number, b: number, e = EASE) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const mixHex = (a: string, b: string, p: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [A, B] = [h(a), h(b)]; return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], p))).join(",")})`;
};

// HubBox widget palette (from their site)
const PANEL = "#141c20", ROW = "#1b2429", SECT = "#2a3439", LINE = "rgba(255,255,255,.09)", TXT = "#EEF1F2", MUT = "rgba(238,241,242,.6)";
const PINK = "#E8336B", BRAND = "#2FBF9F";
const W = 720, H = 890, X = 540 - W / 2, Y = 1095 - H / 2;   // centred in the space below the caption
const T0 = 1.12;
const OPT = [{ t: 1.6, label: "Brand styles" }, { t: 2.1, label: "Custom text" }, { t: 2.6, label: "Shipping rates" }, { t: 3.1, label: "Filtering" }];

const Swap: React.FC<{ a: React.ReactNode; b: React.ReactNode; p: number; h: number }> = ({ a, b, p, h }) => (
  <div style={{ position: "relative", height: h, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, right: 0, transform: `translateY(${-100 * p}%)`, opacity: 1 - p }}>{a}</div>
    <div style={{ position: "absolute", left: 0, right: 0, transform: `translateY(${100 * (1 - p)}%)`, opacity: p }}>{b}</div>
  </div>);

const Pin: React.FC<{ x: number; y: number; c: string; op: number; s?: number }> = ({ x, y, c, op, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M0 0 C -11 -14 -13 -19 -13 -25 A13 13 0 1 1 13 -25 C 13 -19 11 -14 0 0 Z" fill={c} />
    <circle cx={0} cy={-25} r={5} fill="#fff" />
  </g>);

export const HubBoxTailor: React.FC = () => {
  const t = useCurrentFrame() / TAILOR_FPS;
  const idx = Math.min(TAILOR_FRAMES, Math.floor(t * TAILOR_FPS) + 1);
  const inP = pr(t, T0, T0 + 0.5);
  const brand = pr(t, OPT[0].t, OPT[0].t + 0.35, SIN), text = pr(t, OPT[1].t, OPT[1].t + 0.35, SIN);
  const rates = pr(t, OPT[2].t, OPT[2].t + 0.35), filt = pr(t, OPT[3].t, OPT[3].t + 0.35, SIN);
  const acc = mixHex(PINK, BRAND, brand);
  let active = -1; OPT.forEach((o, i) => { if (t >= o.t) active = i; });

  const ROWS = [
    { type: "Store", name: "MAIL BOXES ETC. HIGHBURY", addr: "Holloway Road 73 · London", d: "0.1 miles", rate: "Free", locker: false },
    { type: "Locker", name: "INPOST LOCKER UPPER ST", addr: "213 Upper St · London", d: "0.2 miles", rate: "£1.99", locker: true },
    { type: "Store", name: "BUDGENS ISLINGTON", addr: "215 Upper St · London", d: "0.3 miles", rate: "Free", locker: false },
  ];
  const PINS = [{ x: 70, y: 70, l: false }, { x: 170, y: 120, l: true }, { x: 260, y: 60, l: false }, { x: 360, y: 110, l: true }, { x: 470, y: 75, l: false }, { x: 560, y: 128, l: false }, { x: 625, y: 60, l: true }];

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("hb/raw/audio.m4a")} />
      <Img src={staticFile(`hb/lift/f${String(idx).padStart(4, "0")}.jpg`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />

      {t >= T0 && <>
        {/* tailoring option tabs, centred above the widget */}
        <div style={{ position: "absolute", left: 0, right: 0, top: Y - 74 + 75 * filt, display: "flex", justifyContent: "center", gap: 12, opacity: pr(t, T0 + 0.15, T0 + 0.5), fontFamily: "Satoshi" }}>
          {OPT.map((o, i) => { const on = i === active ? pr(t, o.t, o.t + 0.25) : 0; const done = i < active;
            return <div key={i} style={{ padding: "9px 18px", borderRadius: 999, fontWeight: 500, fontSize: 24, whiteSpace: "nowrap",
              color: on > 0.5 ? "#fff" : done ? TXT : MUT, background: on > 0 ? `color-mix(in srgb, ${PINK} ${on * 100}%, rgba(255,255,255,.08))` : "rgba(255,255,255,.07)",
              boxShadow: `inset 0 0 0 1.5px ${done || on > 0 ? "rgba(255,255,255,.3)" : "rgba(255,255,255,.12)"}` }}>
              {done && <span style={{ color: PINK, marginRight: 6 }}>✓</span>}{o.label}</div>; })}
        </div>

        {/* the HubBox pickup widget */}
        <div style={{ position: "absolute", left: X, top: Y + (1 - inP) * 50 + 75 * filt, width: W, height: H - 150 * filt, opacity: inP, borderRadius: 34, overflow: "hidden", background: PANEL,
          boxShadow: "0 40px 90px rgba(0,0,0,.45), inset 0 0 0 1.5px rgba(255,255,255,.08)", fontFamily: "Satoshi", color: TXT }}>
          {/* header */}
          <div style={{ position: "absolute", left: 34, right: 34, top: 30, display: "flex", alignItems: "center" }}>
            <div style={{ flex: 1 }}><Swap h={46} p={text} a={<div style={{ fontWeight: 700, fontSize: 38 }}>Select a pickup point</div>} b={<div style={{ fontWeight: 700, fontSize: 38 }}>Collect near you</div>} /></div>
            <svg width={30} height={30} viewBox="0 0 30 30"><path d="M6 6 L24 24 M24 6 L6 24" stroke={TXT} strokeWidth={3} strokeLinecap="round" /></svg>
          </div>
          {/* search */}
          <div style={{ position: "absolute", left: 34, right: 34, top: 96, height: 62, border: `1.5px solid ${LINE}`, borderRadius: 4, display: "flex", alignItems: "center", padding: "0 18px", fontSize: 25, color: MUT }}>
            <span style={{ flex: 1 }}>Highbury, London</span>
            <svg width={28} height={28} viewBox="0 0 28 28"><circle cx={12} cy={12} r={8} fill="none" stroke={MUT} strokeWidth={2.5} /><path d="M18 18 L25 25" stroke={MUT} strokeWidth={2.5} strokeLinecap="round" /></svg>
          </div>
          {/* location-type filter + count */}
          <div style={{ position: "absolute", left: 34, right: 34, top: 176, display: "flex", alignItems: "center", gap: 10, fontSize: 21 }}>
            {[{ l: "All", on: 1 - filt }, { l: "Stores", on: filt }, { l: "Lockers", on: 0 }].map((c, i) => (
              <div key={i} style={{ padding: "6px 14px", borderRadius: 999, fontWeight: 500, color: c.on > 0.5 ? "#fff" : MUT, background: `color-mix(in srgb, ${acc} ${c.on * 100}%, rgba(255,255,255,.06))` }}>{c.l}</div>))}
            <span style={{ marginLeft: "auto", color: MUT }}>{filt > 0.5 ? "62" : "100"} pickup points nearby</span>
          </div>
          {/* map */}
          <svg width={W - 68} height={190} style={{ position: "absolute", left: 34, top: 226, borderRadius: 14, background: "#e9ecee" }}>
            {[...Array(9)].map((_, i) => <line key={`a${i}`} x1={i * 85 - 30} y1={0} x2={i * 85 + 40} y2={190} stroke="#fff" strokeWidth={6} />)}
            {[0, 1, 2].map((i) => <line key={`b${i}`} x1={0} y1={45 + i * 55} x2={W} y2={30 + i * 60} stroke="#fff" strokeWidth={8} />)}
            <path d="M420 0 C 450 60, 520 80, 560 190" stroke="#d6dbde" strokeWidth={22} fill="none" />
            {PINS.map((p, i) => <Pin key={i} x={p.x} y={p.y + 40} c={acc} op={(p.l ? 1 - 0.85 * filt : 1) * pr(t, T0 + 0.25 + i * 0.04, T0 + 0.55 + i * 0.04)} />)}
          </svg>
          {/* list */}
          {ROWS.map((r, i) => { const hide = r.locker ? filt : 0; const top = 436 + i * 150 - (i === 2 ? 150 * filt : 0);
            return <div key={i} style={{ position: "absolute", left: 0, right: 0, top, height: 150, opacity: 1 - hide }}>
              <div style={{ height: 36, background: SECT, display: "flex", alignItems: "center", padding: "0 34px", fontSize: 20, color: MUT, gap: 8 }}>▣ {r.type}</div>
              <div style={{ height: 114, background: ROW, borderBottom: `1px solid ${LINE}`, position: "relative" }}>
                <div style={{ position: "absolute", left: 34, top: 18, width: 30, height: 30, borderRadius: 99, background: acc, display: "grid", placeItems: "center", fontSize: 18, fontWeight: 700, color: "#fff" }}>{i === 2 && filt > 0.5 ? 2 : i + 1}</div>
                <div style={{ position: "absolute", left: 80, top: 16, fontWeight: 700, fontSize: 23, letterSpacing: "0.01em" }}>{r.name}</div>
                <div style={{ position: "absolute", left: 80, top: 50, fontSize: 20, color: MUT }}>{r.addr}</div>
                <div style={{ position: "absolute", right: 34, top: 16, fontSize: 19, color: acc, fontWeight: 500 }}>{r.d}</div>
                <div style={{ position: "absolute", right: 200, top: 58, opacity: rates, transform: `translateX(${(1 - rates) * 14}px)`, padding: "6px 12px", borderRadius: 6,
                  background: "rgba(255,255,255,.08)", fontSize: 20, fontWeight: 700, color: r.rate === "Free" ? acc : TXT }}>{r.rate}</div>
                <div style={{ position: "absolute", right: 34, top: 52, width: 152, height: 44, borderRadius: 5, background: acc, display: "flex", flexDirection: "column", justifyContent: "center", fontSize: 21, fontWeight: 700, color: "#fff" }}>
                  <Swap h={26} p={text} a={<div style={{ textAlign: "center" }}>Confirm</div>} b={<div style={{ textAlign: "center" }}>Collect here</div>} />
                </div>
              </div>
            </div>; })}
        </div>
      </>}
    </AbsoluteFill>
  );
};
