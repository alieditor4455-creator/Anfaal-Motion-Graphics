// HubBox — tailoring visual under "That's flexible and tailored to you and your shoppers." (motion_graphic.mp4,
// 3.92s, 24fps). The original video plays untouched; from the cut to the gradient (f26) a pickup-checkout card
// rises under the text and restyles itself as four SDK options switch on (from hub-box.com/integrations/sdk):
//  Brand styles  : accent colour swaps (pins, selection, button) to a second brand
//  Custom text   : the card's heading and button copy change
//  Shipping rates: home vs pickup prices appear, pickup cheaper
//  Filtering     : Lockers / Shops / Stores chips toggle and the map pins update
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

const INK = "#F4EEF6", SOFT = "rgba(244,238,246,.62)";
const PINK = "#FF3D7F", TEAL = "#2FD6B5";                  // brand A (HubBox pink) -> brand B (a retailer's teal)
const X0 = 108, X1 = 972, TABS_Y = 1236, CARD_Y = 1316, CARD_H = 440;
const T0 = 1.1;                                          // card enters (graphic section starts at f26)
const OPT = [{ t: 1.6, label: "Brand styles" }, { t: 2.1, label: "Custom text" }, { t: 2.6, label: "Shipping rates" }, { t: 3.1, label: "Filtering" }];

const Swap: React.FC<{ a: React.ReactNode; b: React.ReactNode; p: number; h: number }> = ({ a, b, p, h }) => (
  <div style={{ position: "relative", height: h, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, right: 0, transform: `translateY(${-100 * p}%)`, opacity: 1 - p }}>{a}</div>
    <div style={{ position: "absolute", left: 0, right: 0, transform: `translateY(${100 * (1 - p)}%)`, opacity: p }}>{b}</div>
  </div>);

const Pin: React.FC<{ x: number; y: number; c: string; s?: number; kind: number; op: number }> = ({ x, y, c, s = 1, kind, op }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M0 0 C -14 -18 -16 -24 -16 -32 A16 16 0 1 1 16 -32 C 16 -24 14 -18 0 0 Z" fill={c} />
    {kind === 0 && <rect x={-6} y={-38} width={12} height={12} rx={2} fill="#1a1020" />}
    {kind === 1 && <circle cx={0} cy={-32} r={6} fill="#1a1020" />}
    {kind === 2 && <path d="M-7 -27 L0 -38 L7 -27 Z" fill="#1a1020" />}
  </g>);

export const HubBoxTailor: React.FC = () => {
  const t = useCurrentFrame() / TAILOR_FPS;
  const idx = Math.min(TAILOR_FRAMES, Math.floor(t * TAILOR_FPS) + 1);
  const cardIn = pr(t, T0, T0 + 0.45);
  const tabsIn = pr(t, T0 + 0.15, T0 + 0.55);
  const brand = pr(t, OPT[0].t, OPT[0].t + 0.35, SIN), text = pr(t, OPT[1].t, OPT[1].t + 0.35, SIN);
  const rates = pr(t, OPT[2].t, OPT[2].t + 0.35), filt = pr(t, OPT[3].t, OPT[3].t + 0.35, SIN);
  const acc = mixHex(PINK, TEAL, brand);
  let active = -1; OPT.forEach((o, i) => { if (t >= o.t) active = i; });

  // pins: kind 0 locker, 1 shop, 2 store; filtering hides lockers and brings in a store
  const PINS = [{ x: 120, y: 86, k: 1 }, { x: 250, y: 62, k: 0 }, { x: 395, y: 104, k: 1 }, { x: 520, y: 58, k: 0 }, { x: 640, y: 96, k: 1 }, { x: 330, y: 78, k: 2 }];
  const pinOp = (k: number) => (k === 0 ? 1 - 0.85 * filt : k === 2 ? filt : 1);
  const chips = [{ l: "Lockers", on: 1 - filt }, { l: "Shops", on: 1 }, { l: "Stores", on: filt }];

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("hb/raw/audio.m4a")} />
      <Img src={staticFile(`hb/raw/f${String(idx).padStart(4, "0")}.jpg`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />

      {/* option tabs */}
      {t >= T0 && <div style={{ position: "absolute", left: X0, top: TABS_Y, display: "flex", gap: 12, opacity: tabsIn, transform: `translateY(${(1 - tabsIn) * 14}px)` }}>
        {OPT.map((o, i) => { const on = i === active ? pr(t, o.t, o.t + 0.25) * (i === OPT.length - 1 || t < OPT[i + 1].t ? 1 : 0) : 0; const done = i < active;
          return <div key={i} style={{ padding: "10px 18px", borderRadius: 999, fontFamily: "Satoshi", fontWeight: 500, fontSize: 25, whiteSpace: "nowrap",
            color: on > 0.5 ? "#1a1020" : done ? INK : SOFT, background: on > 0 ? `color-mix(in srgb, ${acc} ${on * 100}%, rgba(255,255,255,.08))` : "rgba(255,255,255,.08)",
            boxShadow: `inset 0 0 0 1.5px ${done || on > 0 ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.14)"}` }}>
            {done && <span style={{ color: acc, marginRight: 6 }}>✓</span>}{o.label}</div>; })}
      </div>}

      {/* the checkout card */}
      {t >= T0 && <div style={{ position: "absolute", left: X0, top: CARD_Y + (1 - cardIn) * 40, width: X1 - X0, height: CARD_H, opacity: cardIn, borderRadius: 34,
        background: "linear-gradient(160deg, rgba(255,255,255,.13), rgba(255,255,255,.05))", backdropFilter: "blur(16px)",
        boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.16), 0 30px 70px rgba(0,0,0,.35)", overflow: "hidden", fontFamily: "Satoshi", color: INK }}>
        {/* heading (custom text) */}
        <div style={{ position: "absolute", left: 36, right: 36, top: 26 }}>
          <Swap h={40} p={text} a={<div style={{ fontWeight: 700, fontSize: 32 }}>Choose delivery</div>} b={<div style={{ fontWeight: 700, fontSize: 32 }}>Collect near you, for less</div>} />
        </div>
        {/* mini map */}
        <svg width={X1 - X0 - 72} height={150} style={{ position: "absolute", left: 36, top: 80, borderRadius: 18, background: "rgba(10,6,18,.45)" }}>
          {[...Array(8)].map((_, i) => <line key={`v${i}`} x1={i * 110 + 20} y1={0} x2={i * 110 - 40} y2={150} stroke="rgba(255,255,255,.07)" strokeWidth={2} />)}
          {[0, 1, 2].map((i) => <line key={`h${i}`} x1={0} y1={40 + i * 45} x2={800} y2={30 + i * 50} stroke="rgba(255,255,255,.07)" strokeWidth={2} />)}
          {PINS.map((p, i) => <Pin key={i} x={p.x} y={p.y + 30} c={acc} kind={p.k} op={pinOp(p.k) * pr(t, T0 + 0.2 + i * 0.05, T0 + 0.5 + i * 0.05)} s={p.k === 2 ? mix(0.6, 1.1, filt) : 1} />)}
        </svg>
        {/* filter chips */}
        <div style={{ position: "absolute", left: 36, top: 246, display: "flex", gap: 10 }}>
          {chips.map((c, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", borderRadius: 999, fontSize: 21, fontWeight: 500,
            background: `color-mix(in srgb, ${acc} ${c.on * 22}%, transparent)`, boxShadow: `inset 0 0 0 1.5px color-mix(in srgb, ${acc} ${c.on * 100}%, rgba(255,255,255,.2))`, color: c.on > 0.5 ? INK : SOFT }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: c.on > 0.5 ? acc : "transparent", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.4)" }} />{c.l}</div>)}
        </div>
        {/* delivery rows with rates */}
        {[{ l: "Home delivery", r: "£4.99", sel: false }, { l: "Pickup point", r: "£2.49", sel: true }].map((row, i) => (
          <div key={i} style={{ position: "absolute", left: 36, right: 36, top: 304 + i * 56, height: 46, display: "flex", alignItems: "center", gap: 14, fontSize: 25, fontWeight: 500 }}>
            <span style={{ width: 22, height: 22, borderRadius: 99, boxShadow: `inset 0 0 0 2px ${row.sel ? acc : "rgba(255,255,255,.4)"}`, display: "grid", placeItems: "center" }}>
              {row.sel && <span style={{ width: 11, height: 11, borderRadius: 99, background: acc }} />}</span>
            <span style={{ flex: 1 }}>{row.l}</span>
            <span style={{ opacity: rates, transform: `translateX(${(1 - rates) * 18}px)`, fontWeight: 700, color: row.sel ? acc : INK }}>{row.r}</span>
          </div>))}
      </div>}
    </AbsoluteFill>
  );
};
