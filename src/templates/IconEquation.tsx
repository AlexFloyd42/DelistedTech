import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground } from "../components/kit";
import { Device, Icon, type DeviceKind, type IconKind } from "../components/things";
import { C, F } from "../theme";

export type EquationRow = {
  /** Pictograms joined by "+" */
  terms: IconKind[];
  /** Optional result after "=" (a device or a pictogram) */
  result?: { device?: DeviceKind; icon?: IconKind };
  /** Short label under the row (at most seven words) */
  label: string;
  /** Struck through in brick when the next row lands ("not this...") */
  strike?: boolean;
};

export type IconEquationProps = {
  rows: EquationRow[];
  eyebrow?: string;
  accent?: string;
  /** Seconds each row lands (default: spread over the shot) */
  times?: number[];
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Picture sums: "phone + email" struck out, then "computer + calls = iPhone". */
export const IconEquation: React.FC<IconEquationProps> = ({ rows, eyebrow, accent = C.amber, times }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
  const at = rows.map((_, i) => times?.[i] ?? 0.3 + (i * (dur - 1.5)) / rows.length);
  const rowH = 380;
  const top = 540 - (rows.length * rowH) / 2;
  const tile = 190;
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow color={accent}>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
        {rows.map((r, i) => {
          const next = at[i + 1];
          const struck = r.strike && next !== undefined ? interpolate(t, [next - 0.1, next + 0.5], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
          const parts: React.ReactNode[] = [];
          const pop = (k: number) => interpolate(t, [at[i] + k * 0.22, at[i] + k * 0.22 + 0.45], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
          r.terms.forEach((ic, k) => {
            if (k > 0) parts.push(<Op key={`o${k}`} s="+" p={pop(k * 2 - 1)} />);
            parts.push(
              <div key={k} style={{ width: tile, height: tile, borderRadius: 30, background: C.slate, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(k * 2)})` }}>
                <Icon kind={ic} size={130} />
              </div>,
            );
          });
          if (r.result) {
            const k = r.terms.length * 2 - 1;
            parts.push(<Op key="eq" s="=" p={pop(k)} />);
            parts.push(
              <div key="res" style={{ height: tile + 60, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(k + 1)})`, filter: "drop-shadow(0 24px 30px rgba(0,0,0,.55))" }}>
                {r.result.device ? <Device kind={r.result.device} height={tile + 80} t={t} /> : <Icon kind={r.result.icon ?? "question"} size={tile} />}
              </div>,
            );
          }
          const lab = interpolate(t, [at[i] + 0.5, at[i] + 0.9], [0, 1], clamp);
          return (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: top + i * rowH, height: rowH, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: 1 - 0.55 * struck }}>
              <div style={{ display: "flex", alignItems: "center", gap: 34, position: "relative" }}>
                {parts}
                {struck > 0 ? <div style={{ position: "absolute", left: -30, top: "50%", height: 14, borderRadius: 7, background: C.brick, width: `calc(${struck * 100}% + ${60 * struck}px)` }} /> : null}
              </div>
              <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 52, color: i === rows.length - 1 ? accent : C.paper, marginTop: 18, opacity: lab }}>{r.label}</div>
            </div>
          );
        })}
      </div>
    </Ground>
  );
};

const Op: React.FC<{ s: string; p: number }> = ({ s, p }) => (
  <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 110, color: C.fog, opacity: p, transform: `scale(${p})`, width: 70, textAlign: "center" }}>{s}</div>
);
