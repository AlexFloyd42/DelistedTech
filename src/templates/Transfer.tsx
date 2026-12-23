import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground } from "../components/kit";
import { IconArt, Icon, type IconKind } from "../components/things";
import { rnd } from "../components/valueTrack";
import { C, F } from "../theme";

export type TransferBack = { label: string; bags: number };

export type TransferProps = {
  /** Seller (left) and buyer (right) */
  from: string;
  to: string;
  /** What moves across: documents for patents, phones for stock, people for staff */
  icon?: IconKind;
  /** How many pictograms make the trip */
  count?: number;
  /** Label over the stream, e.g. "~32,000 patents" */
  itemLabel?: string;
  /** Money coming back, one stage per beat: label and bags added */
  back?: TransferBack[];
  beats?: number[];
  mark?: string;
  eyebrow?: string;
  accent?: string;
  at?: number;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Assets stream from one company to another, and money flows back in stages. */
export const Transfer: React.FC<TransferProps> = ({ from, to, icon = "doc", count = 36, itemLabel, back = [], beats = [], mark = "$", eyebrow, accent = C.brick, at = 0.5 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
  const enter = interpolate(t, [0, 0.6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const L = { x: 300, y: 600 };
  const R = { x: 1620, y: 600 };
  const span = 2.6;
  // documents: fly left -> right, stack beside the buyer
  const docs = [...Array(count)].map((_, i) => {
    const go = at + (i / count) * span;
    const p = interpolate(t, [go, go + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const sx = L.x + 120 + rnd(i) * 40;
    const sy = L.y - 40;
    const stackX = R.x - 340 + (i % 3) * 22;
    const stackY = 780 - Math.floor(i / 3) * 16;
    const x = sx + (stackX - sx) * p;
    const y = sy + (stackY - sy) * p - Math.sin(p * Math.PI) * (220 + rnd(i, 2) * 80);
    const shown = t >= go;
    const srcLeft = t < go;
    return { i, x, y, p, shown, srcLeft, rot: (rnd(i, 3) - 0.5) * 30 * (1 - p) };
  });
  const remaining = docs.filter((d) => d.srcLeft).length;
  // money: bags fly right -> left in stages
  let bagN = 0;
  const bags: { i: number; x: number; y: number; o: number }[] = [];
  back.forEach((b, s) => {
    const st = beats[s] ?? 9999;
    for (let k = 0; k < b.bags; k++, bagN++) {
      const go = st + k * 0.12;
      const p = interpolate(t, [go, go + 0.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      if (t < go) continue;
      const tx = L.x + 230 + (bagN % 5) * 64;
      const ty = 860 - Math.floor(bagN / 5) * 54;
      const sx = R.x - 220;
      const sy = R.y + 220;
      bags.push({ i: bagN, x: sx + (tx - sx) * p, y: sy + (ty - sy) * p - Math.sin(p * Math.PI) * 200, o: 1 });
    }
  });
  const stage = back.map((_, s) => interpolate(t, [beats[s] ?? 9999, (beats[s] ?? 9999) + 0.5], [0, 1], clamp));
  const docLab = interpolate(t, [at + 0.4, at + 0.9], [0, 1], clamp);
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow color={accent}>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
        <div style={{ position: "absolute", left: 100, right: 100, top: 902, height: 5, borderRadius: 3, background: C.slate }} />
        {[
          { p: L, name: from },
          { p: R, name: to },
        ].map(({ p, name }, k) => (
          <div key={k} style={{ position: "absolute", left: p.x - 170, top: p.y - 300, width: 340, display: "flex", flexDirection: "column", alignItems: "center", opacity: enter, transform: `translateY(${(1 - enter) * 60}px)` }}>
            <Icon kind="building" size={300} color={k === 0 ? C.slate : "#33404a"} />
            <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 44, color: C.paper, marginTop: 8, textAlign: "center", lineHeight: 1.05, whiteSpace: "nowrap" }}>{name}</div>
          </div>
        ))}
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {/* the seller's stack, shrinking as documents leave */}
          {[...Array(Math.ceil(remaining / 3))].map((_, r) => (
            <g key={`s${r}`} transform={`translate(${L.x + 110}, ${870 - r * 16}) scale(0.9)`}>
              <IconArt kind={icon} />
            </g>
          ))}
          {docs.filter((d) => d.shown).map((d) => (
            <g key={d.i} transform={`translate(${d.x}, ${d.y}) rotate(${d.rot} 45 45) scale(0.9)`}>
              <IconArt kind={icon} />
            </g>
          ))}
          {bags.map((b) => (
            <g key={`b${b.i}`} transform={`translate(${b.x}, ${b.y - 60}) scale(0.7)`} opacity={b.o}>
              <IconArt kind="bag" mark={mark} />
            </g>
          ))}
        </svg>
        {itemLabel ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", opacity: docLab * (1 - 0.5 * (stage[0] ?? 0)), transform: `translateY(${(1 - docLab) * 20}px)` }}>
            <span style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 84, color: C.paper }}>{itemLabel}</span>
          </div>
        ) : null}
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", gap: 40 }}>
          {back.map((b, s) => (
            <div key={s} style={{ opacity: stage[s], transform: `translateY(${(1 - stage[s]) * 30}px)`, background: C.paper, borderLeft: `10px solid ${C.verdigris}`, borderRadius: 14, padding: "16px 30px", fontFamily: F.head, fontWeight: 800, fontSize: 50, color: C.ink, boxShadow: "0 20px 40px rgba(0,0,0,.45)", whiteSpace: "nowrap" }}>
              {b.label}
            </div>
          ))}
        </div>
      </div>
    </Ground>
  );
};
