import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, usePop } from "../components/kit";
import { C, F } from "../theme";

export type AcquisitionProps = {
  /**
   * merge: `to` (the buyer) absorbs `from`.
   * split: a piece breaks off `from` and docks with the buyer `to`.
   * offer: `to` (the bidder) reaches for `from`; nothing closes yet.
   */
  mode?: "merge" | "split" | "offer";
  /** merge/offer: the company bought or bid for; split: the seller */
  from: string;
  /** The buyer or bidder */
  to: string;
  /** split: the piece that changes hands */
  piece?: string;
  /** Price tag text, e.g. "$1.4 billion" */
  price?: string;
  caption?: string;
  sub?: string;
  eyebrow?: string;
  accent?: string;
  /** Seconds (scene-relative) the move starts */
  at?: number;
  railClear?: boolean;
};

const shade = (hex: string, k: number) =>
  "#" + [0, 1, 2].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) * k))).toString(16).padStart(2, "0")).join("");

const Block: React.FC<{ x: number; y: number; w: number; h: number; label: string; fill: string; ink?: string; opacity?: number; scale?: number; small?: boolean }> = ({ x, y, w, h, label, fill, ink = C.ink, opacity = 1, scale = 1, small }) => {
  const d = 22;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity, transform: `scale(${scale})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 30px 40px rgba(0,0,0,.45))" }}>
      {/* 2.5D: top and side faces drawn as one extrusion */}
      <svg width={w + d} height={h + d} style={{ position: "absolute", left: 0, top: -d, overflow: "visible" }}>
        <polygon points={`0,${d} ${d},0 ${w + d},0 ${w},${d}`} fill={shade(fill, 1.15)} />
        <polygon points={`${w},${d} ${w + d},0 ${w + d},${h} ${w},${h + d}`} fill={shade(fill, 0.7)} />
        <rect x={0} y={d} width={w} height={h} fill={fill} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 16, boxSizing: "border-box" }}>
        <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: small ? 36 : 46, lineHeight: 1.05, color: ink }}>{label}</div>
      </div>
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; text: string; p: number; accent: string }> = ({ x, y, text, p, accent }) => {
  const frame = useCurrentFrame();
  // swings in on its string, then hangs with a slow, small sway
  const swing = (1 - p) * 28 + Math.sin(frame / 34) * 2;
  return (
    <div style={{ position: "absolute", left: x, top: y, transformOrigin: "50% 0%", transform: `rotate(${swing}deg)`, opacity: p }}>
      <div style={{ width: 14, height: 14, borderRadius: 7, background: C.fog, margin: "0 auto" }} />
      <div style={{ width: 4, height: 54, background: C.fog, margin: "0 auto" }} />
      <div style={{ position: "relative", background: C.paper, color: C.ink, fontFamily: F.mono, fontWeight: 500, fontSize: 40, padding: "14px 26px 14px 46px", borderRadius: "10px", whiteSpace: "nowrap", boxShadow: "0 20px 40px rgba(0,0,0,.45)", borderLeft: `10px solid ${accent}` }}>
        <div style={{ position: "absolute", left: 16, top: "50%", width: 14, height: 14, marginTop: -7, borderRadius: 7, background: C.ink }} />
        {text}
      </div>
    </div>
  );
};

/** Two company blocks: one absorbs the other, a piece is sold off to a buyer, or a bid reaches across. */
export const Acquisition: React.FC<AcquisitionProps> = ({ mode = "merge", from, to, piece, price, caption, sub, eyebrow, accent = C.amber, at = 0.8, railClear }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.04]);
  const ease = (a: number, d: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
  const enterA = ease(0.1, 0.7, Easing.out(Easing.cubic));
  const enterB = ease(0.3, 0.7, Easing.out(Easing.cubic));
  const move = ease(at, 1.6);
  const tag = ease(at + 1.2, 0.9, Easing.out(Easing.back(1.4)));
  const cap = usePop(Math.max(0.3, at - 0.4));
  const baseY = railClear ? 470 : 520;
  const H = 260;
  let body: React.ReactNode;
  if (mode === "merge") {
    // buyer on the left grows; target slides in and is absorbed
    const bx = interpolate(move, [0, 1], [1180, 760]);
    const absorb = ease(at + 1.3, 0.6);
    body = (
      <>
        <Block x={360 + 200 * absorb} y={baseY} w={460} h={H} label={to} fill={accent} scale={(0.9 + 0.1 * enterA) * (1 + 0.08 * absorb)} opacity={enterA} />
        <Block x={bx} y={baseY + 60} w={300} h={H - 60} label={from} fill={C.paper} opacity={enterB * (1 - absorb)} scale={1 - 0.4 * absorb} small />
        <div style={{ position: "absolute", left: 360 + 200 * absorb, width: 460, top: baseY + H + 30, textAlign: "center", fontFamily: F.mono, fontWeight: 500, fontSize: 30, color: accent, opacity: absorb }}>+ {from}</div>
        {price ? <Tag x={1080} y={baseY - 210} text={price} p={tag} accent={accent} /> : null}
      </>
    );
  } else if (mode === "split") {
    // seller on the left with the piece attached; the piece breaks off and docks with the buyer
    const crack = ease(at, 0.5);
    const px = interpolate(move, [0, 1], [700, 1080]);
    const py = interpolate(move, [0, 0.5, 1], [0, -50, 0]);
    const dock = ease(at + 1.5, 0.4);
    body = (
      <>
        <Block x={240} y={baseY} w={460} h={H} label={from} fill={C.slate} ink={C.paper} opacity={enterA} />
        <div style={{ position: "absolute", left: 700, top: baseY, width: 6, height: H, background: C.brick, opacity: crack * (1 - move) }} />
        <Block x={1360} y={baseY} w={360} h={H} label={to} fill={accent} opacity={enterB} scale={1 + 0.04 * dock} />
        <Block x={px} y={baseY + 40 + py} w={280} h={H - 40} label={piece ?? "Assets"} fill={C.paper} opacity={enterA} small />
        {price ? <Tag x={1180} y={baseY - 260} text={price} p={tag} accent={accent} /> : null}
      </>
    );
  } else {
    // bidder on the left; a dashed bid line reaches the target, which stays put
    const reach = ease(at, 1.4);
    body = (
      <>
        <Block x={300} y={baseY} w={420} h={H} label={to} fill={accent} opacity={enterA} />
        <Block x={1200} y={baseY} w={420} h={H} label={from} fill={C.paper} opacity={enterB} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line x1={760} y1={baseY + H / 2} x2={760 + 400 * reach} y2={baseY + H / 2} stroke={C.paper} strokeWidth={6} strokeDasharray="18 14" strokeLinecap="round" />
          <path d={`M${760 + 400 * reach - 4},${baseY + H / 2 - 18} L${760 + 400 * reach + 18},${baseY + H / 2} L${760 + 400 * reach - 4},${baseY + H / 2 + 18}`} fill="none" stroke={C.paper} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" opacity={reach} />
        </svg>
        {price ? <Tag x={880} y={baseY - 220} text={price} p={tag} accent={accent} /> : null}
      </>
    );
  }
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 60%" }}>{body}</div>
      <div style={{ position: "absolute", left: 120, top: 90, width: 1200 }}>
        {eyebrow ? <Eyebrow color={accent} style={{ marginBottom: 18, opacity: enterA }}>{eyebrow}</Eyebrow> : null}
        <div style={{ opacity: cap, transform: `translateY(${(1 - cap) * 20}px)` }}>
          {caption ? <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 70, lineHeight: 1.05, color: C.paper }}>{caption}</div> : null}
          {sub ? <div style={{ fontFamily: F.body, fontSize: 32, color: C.fog, marginTop: 12 }}>{sub}</div> : null}
        </div>
      </div>
    </Ground>
  );
};
