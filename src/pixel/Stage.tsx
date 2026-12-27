import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, usePop } from "../components/kit";
import { C, F } from "../theme";
import { G } from "./engine";

/** Logical size at k = 3 (one drawn pixel = 3 x 3 video pixels). k = 4 gives a closer 480 x 270 view for interiors. */
export const PW = 640;
export const PH = 360;

/** A pixel canvas filling the frame. `draw` must depend only on t (seconds into the shot). */
export const PixelStage: React.FC<{ draw: (g: G, t: number) => void; bg?: string; k?: 3 | 4 | 5 | 6 }> = ({ draw, bg = "#1a2029", k = 3 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = 1920 / k, H = 1080 / k;
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const g = new G(ctx, W, H);
    g.origin(W / 2, 110);
    draw(g, frame / fps);
  });
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%", imageRendering: "pixelated" }} />
    </AbsoluteFill>
  );
};

/** Ledger caption card over a pixel scene: one figure or a few words, plus an optional small line */
export const Card: React.FC<{ at: number; x?: number; y?: number; right?: number; children: React.ReactNode; sub?: React.ReactNode; accent?: string; until?: number; size?: number; eyebrow?: string }> = ({ at, x, y = 84, right, children, sub, accent = C.amber, until, size = 84, eyebrow }) => {
  const p = usePop(at);
  const t = useCurrentFrame() / useVideoConfig().fps;
  const out = until === undefined ? 1 : interpolate(t, [until, until + 0.3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (t < at || out <= 0) return null;
  return (
    <div style={{ position: "absolute", left: right === undefined ? (x ?? 90) : undefined, right, top: y, opacity: Math.min(1, p) * out, transform: `translateY(${(1 - p) * 26}px)`, background: "rgba(18,22,28,0.92)", borderLeft: `8px solid ${accent}`, padding: "18px 34px 20px 28px" }}>
      {eyebrow ? <Eyebrow style={{ fontSize: 24, marginBottom: 6 }}>{eyebrow}</Eyebrow> : null}
      <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: size, lineHeight: 1.04, color: C.paper, whiteSpace: "nowrap" }}>{children}</div>
      {sub ? <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: Math.max(28, size * 0.4), color: accent, marginTop: 6, whiteSpace: "nowrap" }}>{sub}</div> : null}
    </div>
  );
};
