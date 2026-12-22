// HubBox — "The same carrier network as every other integration" (b-roll_with_text.mp4, 2.46s, 24fps).
// Caption moved to the top (letters only, real background kept); all eight HubBox carriers as large logo tiles,
// centred in a 4x2 grid, popping in one by one.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "Satoshi", weight: "700", url: staticFile("hb/fonts/Satoshi-Bold.woff2") });

export const CARRIERS_FPS = 24;
export const CARRIERS_FRAMES = 59;

const EASE = Easing.bezier(0.25, 0.9, 0.3, 1);
const pr = (t: number, a: number, b: number, e = EASE) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

const LOGOS = ["dpd", "ups", "royalmail", "gls", "hermes", "asendia", "postnord", "dhl"];
const TILE = 196, GAP = 34, COLS = 4;
const GW = COLS * TILE + (COLS - 1) * GAP, GH = 2 * TILE + GAP;
const COMMA_X = 931, COMMA_Y = 482, COMMA_SIZE = 116;
const GX = 540 - GW / 2, GY = 1040 - GH / 2;

export const HubBoxCarriers: React.FC = () => {
  const t = useCurrentFrame() / CARRIERS_FPS;
  const idx = Math.min(CARRIERS_FRAMES, Math.floor(t * CARRIERS_FPS) + 1);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("hb/br/audio.m4a")} />
      <Img src={staticFile(`hb/brl/f${String(idx).padStart(4, "0")}.jpg`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
      {/* comma after "integration" (line 3 ends at x=928, baseline ~579), appears with the word at f48 */}
      {idx >= 48 && <div style={{ position: "absolute", left: COMMA_X, top: COMMA_Y, fontFamily: "Satoshi", fontWeight: 700, fontSize: COMMA_SIZE, lineHeight: 1, color: "#F4EEF6" }}>,</div>}
      {LOGOS.map((n, i) => {
        const c = i % COLS, r = Math.floor(i / COLS);
        const t0 = 0.15 + i * 0.09, p = pr(t, t0, t0 + 0.45);
        if (p <= 0) return null;
        return (
          <div key={n} style={{ position: "absolute", left: GX + c * (TILE + GAP), top: GY + r * (TILE + GAP), width: TILE, height: TILE,
            opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 40}px) scale(${0.85 + 0.15 * p})`,
            borderRadius: 34, overflow: "hidden", boxShadow: "0 24px 50px rgba(0,0,0,.4), inset 0 0 0 1.5px rgba(255,255,255,.12)" }}>
            <Img src={staticFile(`hb/logos/${n}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.04)" }} />
          </div>);
      })}
    </AbsoluteFill>
  );
};
