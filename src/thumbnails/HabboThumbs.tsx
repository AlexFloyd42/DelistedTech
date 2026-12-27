import React from "react";
import { AbsoluteFill } from "remotion";
import { INKLINE, Scene, rand, type G } from "../pixel/engine";
import { cross, lamp, plant, sofa, throne } from "../pixel/furni";
import { night, put, room, tower } from "../pixel/hotel";
import { guest, person } from "../pixel/people";
import { PixelStage } from "../pixel/Stage";
import { C, F } from "../theme";

/** YouTube thumbnails for "What happened to Habbo Hotel?" (1280x720). Two variants for Test & Compare. */

const Big: React.FC<{ children: React.ReactNode; color: string; style: React.CSSProperties }> = ({ children, color, style }) => (
  <div style={{ position: "absolute", fontFamily: F.head, fontWeight: 900, letterSpacing: -4, lineHeight: 0.9, color, textShadow: "0 8px 0 rgba(0,0,0,.55), 0 0 40px rgba(0,0,0,.6)", ...style }}>{children}</div>
);

const half = (g: G, full: boolean) => {
  g.origin(160, 34);
  room(g, 7, 7, { wall: full ? "#c98a5c" : "#33404f", floor: full ? "#d9a860" : "#454a54", h: 70 });
  const s = new Scene();
  s.add(2, () => sofa(g, 0.6, 0.5, 0, full ? "#3c9a8f" : "#3a5a58")); s.add(5.6, () => throne(g, 4.6, 0.5, 0, full ? "#e8a33d" : "#7a6440")); s.add(7.2, () => plant(g, 6, 0.8)); s.add(3, () => lamp(g, 3, 0.2));
  if (full) for (let i = 0; i < 30; i++) put(g, s, { x: 0.8 + (i % 6) * 1.02 + rand(i, 2) * 0.3, y: 2 + Math.floor(i / 6) * 1.05 }, guest(i + 20), { dir: i % 2 ? "se" : "sw", pose: i % 4 === 0 ? "wave" : "stand", bubble: i % 5 === 2 ? { pop: 1, lines: 1, w: 24 } : undefined });
  else put(g, s, { x: 5.2, y: 3 }, guest(9, { hat: undefined }), { dir: "sw", pose: "sad" });
  s.flush();
  if (!full) g.alpha(0.25, () => g.rect(0, 0, g.w, g.h, "#0b0e14"));
};

/** A: one room, two eras. Packed on the left, one guest left on the right. */
export const HabboThumbA: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <PixelStage k={6} bg="#2b211c" draw={(g) => half(g, true)} />
    <AbsoluteFill style={{ clipPath: "polygon(54% 0, 100% 0, 100% 100%, 46% 100%)" }}><PixelStage k={6} bg="#12161c" draw={(g) => half(g, false)} /></AbsoluteFill>
    <svg width={1280} height={720} style={{ position: "absolute" }}><line x1={691} y1={-5} x2={589} y2={725} stroke={C.paper} strokeWidth={10} /></svg>
    <Big color={C.amber} style={{ left: 36, top: 30, fontSize: 190 }}>13M</Big>
    <Big color="#e0604a" style={{ right: 36, bottom: 34, fontSize: 190 }}>0.8M</Big>
  </AbsoluteFill>
);

/** B: a guest mid-sentence, muted, in front of the darkened hotel. */
export const HabboThumbB: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <PixelStage k={6} draw={(g) => {
      night(g, 12, "#16202e", false);
      g.rect(0, 120, 320, 60, "#222933");
      g.origin(232, 96); tower(g, 0, 0, { floors: 3, dx: 4, dy: 4, fh: 24, sign: "HOTEL", dim: 0.35, lit: (i) => (rand(i, 7) > 0.72 ? 1 : 0.05) });
      g.ctx.save(); g.ctx.translate(84, 214); g.ctx.scale(3, 3); person(g, 0, 0, { look: guest(3, { hat: undefined, top: "#e8a33d" }), pose: "sad", shadow: false }); g.ctx.restore();
      g.card(118, 52, 70, 40, "#efeae0"); g.rect(120, 90, 10, 4, INKLINE); g.rect(121, 89, 8, 4, "#efeae0");
      for (let i = 0; i < 3; i++) g.disc(137 + i * 16, 72, 4, "#20262e");
      cross(g, 153, 72, 24, 1, "#c2523c", 8);
    }} />
    <Big color={C.paper} style={{ left: 40, top: 36, fontSize: 88, whiteSpace: "nowrap" }}>THEY <span style={{ color: "#e0604a" }}>MUTED</span> EVERYONE</Big>
  </AbsoluteFill>
);
