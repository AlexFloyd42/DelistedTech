import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground } from "../components/kit";
import { Device, Icon, IconArt, type DeviceKind, type IconKind } from "../components/things";
import { deviceAspect } from "./DeviceModel";
import { C, F } from "../theme";

export type CheckItem = { icon: IconKind; label: string; state: "tick" | "cross" | "open" };

export type ChecklistProps = {
  /** At most four rows; labels at most four words */
  items: CheckItem[];
  /** A device beside the list (e.g. the product the list is about) */
  device?: DeviceKind;
  /** The device starts as a dark silhouette and is revealed at this time */
  revealAt?: number;
  eyebrow?: string;
  accent?: string;
  /** The first `already` rows are on screen (and checked) from the start */
  already?: number;
  /** Seconds each remaining row lands (default: spread over the shot) */
  times?: number[];
  railClear?: boolean;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Icon rows that tick, cross or wait open: what a company had, what a product lacked. */
export const Checklist: React.FC<ChecklistProps> = ({ items, device, revealAt, eyebrow, accent = C.amber, already = 0, times, railClear }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
  const rest = items.length - already;
  const auto = (k: number) => 0.4 + (k * Math.max(0.6, dur - 2)) / Math.max(1, rest);
  const landAt = items.map((_, i) => (i < already ? -1 : times?.[i - already] ?? auto(i - already)));
  const rowH = 168;
  const top = (railClear ? 480 : 540) - (items.length * rowH) / 2;
  const left = device ? 860 : 520;
  const devIn = interpolate(t, [0, 0.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const reveal = revealAt !== undefined ? interpolate(t, [revealAt, revealAt + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 1;
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow color={accent}>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
        {device ? (
          <div style={{ position: "absolute", left: 470, top: railClear ? 470 : 540, transform: `translate(-50%, -50%) translateY(${(1 - devIn) * 100}px) rotate(-4deg)`, opacity: devIn }}>
            <div style={{ position: "relative", filter: `drop-shadow(0 30px 40px rgba(0,0,0,.55)) brightness(${0.08 + 0.92 * reveal})` }}>
              <Device kind={device} height={Math.min(railClear ? 600 : 680, 600 / (device === "iphone" ? 0.5 : deviceAspect(device)))} t={t} />
            </div>
            {reveal < 1 ? (
              <div style={{ position: "absolute", inset: -30, border: `6px dashed ${accent}`, borderRadius: 40, opacity: (1 - reveal) * (0.55 + 0.25 * Math.sin(t * 3)) }} />
            ) : null}
          </div>
        ) : null}
        {items.map((it, i) => {
          const at = landAt[i];
          const p = at < 0 ? 1 : interpolate(t, [at, at + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          const m = at < 0 ? 1 : interpolate(t, [at + 0.35, at + 0.75], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
          const enter = at < 0 ? interpolate(t, [i * 0.12, i * 0.12 + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : p;
          const col = it.state === "tick" ? C.verdigris : it.state === "cross" ? C.brick : accent;
          return (
            <div key={i} style={{ position: "absolute", left, top: top + i * rowH, height: rowH - 28, width: 980, display: "flex", alignItems: "center", gap: 36, opacity: enter, transform: `translateX(${(1 - enter) * 80}px)` }}>
              <div style={{ width: 140, height: 140, borderRadius: 24, background: C.slate, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", border: it.state === "open" ? `4px dashed ${accent}` : "none" }}>
                <Icon kind={it.icon} size={100} color={it.state === "cross" ? C.fog : undefined} />
              </div>
              <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: it.label.length > 16 ? 52 : 62, color: it.state === "cross" ? C.fog : C.paper, flex: 1, whiteSpace: "nowrap", position: "relative" }}>
                {it.label}
              </div>
              <svg width={110} height={110} viewBox="0 0 100 100" style={{ transform: `scale(${m})`, flex: "none", overflow: "visible" }}>
                <IconArt kind={it.state === "tick" ? "check" : it.state === "cross" ? "cross" : "question"} color={col} />
              </svg>
            </div>
          );
        })}
      </div>
    </Ground>
  );
};
