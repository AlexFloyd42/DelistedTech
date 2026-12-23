import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../theme";

/** seconds -> frames */
export const useS = () => {
  const { fps } = useVideoConfig();
  return (s: number) => Math.round(s * fps);
};

/** 0..1 eased progress between two times (seconds, scene-relative) */
export const useProgress = (from: number, dur: number, ease = Easing.out(Easing.cubic)) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(frame, [from * fps, (from + dur) * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
};

export const usePop = (at: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at * fps, fps, config: { damping: 14, stiffness: 140 } });
};

/** Ink ground with faint ledger grid, slow drift, and vignette */
export const Ground: React.FC<{ children?: React.ReactNode; tint?: string }> = ({ children, tint = C.ink }) => {
  // Static grid: a drifting 1 px grid shimmers (reads as flicker) once encoded.
  return (
    <AbsoluteFill style={{ backgroundColor: tint, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.slate}55 1px, transparent 1px), linear-gradient(90deg, ${C.slate}55 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.55) 100%)" }}
      />
      {children}
    </AbsoluteFill>
  );
};

/** Fade a whole scene in and out at its edges */
export const SceneFade: React.FC<{ dur: number; children: React.ReactNode; inS?: number; outS?: number }> = ({
  dur,
  children,
  inS = 0.35,
  outS = 0.35,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = interpolate(frame, [inS > 0 ? 0 : -1, Math.max(inS * fps, 0.001), (dur - outS) * fps, dur * fps], [inS > 0 ? 0 : 1, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** Small mono eyebrow label, e.g. "WATERLOO, ONTARIO · 1984" */
export const Eyebrow: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({
  children,
  color = C.fog,
  style,
}) => (
  <div
    style={{
      fontFamily: F.mono,
      fontWeight: 500,
      fontSize: 28,
      letterSpacing: 4,
      textTransform: "uppercase",
      color,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Text that wipes in from the left */
export const Wipe: React.FC<{ at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  at,
  dur = 0.5,
  children,
  style,
}) => {
  const p = useProgress(at, dur);
  return (
    <div
      style={{
        clipPath: `inset(-20% ${100 - p * 100}% -20% 0)`,
        transform: `translateY(${(1 - p) * 14}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Source line bottom-left */
export const Source: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 80, bottom: 24, fontFamily: F.mono, fontSize: 20, color: C.fog }}>
    {children}
  </div>
);
