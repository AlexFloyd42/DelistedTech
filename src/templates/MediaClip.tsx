import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { OffthreadVideo as Video } from "remotion";
import { Eyebrow, Ground, useProgress } from "../components/kit";
import { C, F } from "../theme";

export type MediaClipProps = {
  /** Path under public/, e.g. "media/blackberry-demo/c01.mp4". Leave empty until the clip is ingested: a labelled placeholder shows instead. */
  src?: string;
  /** What the clip is, shown under the frame, max seven words */
  caption: string;
  /** Source credit, e.g. "Apple, Macworld 2007 keynote" */
  credit?: string;
  /** Eyebrow above the frame, e.g. "9 January 2007" */
  eyebrow?: string;
  /** What to source, shown on the placeholder */
  need?: string;
  /** Clip audio level (narration is silent during clip shots) */
  volume?: number;
  /** "framed" (card on the ink ground) or "full" (full-bleed) */
  layout?: "framed" | "full";
};

/** Real footage in a framed card with caption and credit. Narration pauses while it plays. */
export const MediaClip: React.FC<MediaClipProps> = ({ src, caption, credit, eyebrow, need, volume = 1, layout = "framed" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const enter = useProgress(0, 0.6, Easing.out(Easing.cubic));
  const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
  // fade the clip's own audio in and out so cuts are clean
  const vol = (f: number) =>
    volume * interpolate(f, [0, 0.3 * fps, durationInFrames - 0.4 * fps, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const media = src ? (
    <Video src={staticFile(src)} volume={vol} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  ) : (
    <AbsoluteFill style={{ background: C.slate, alignItems: "center", justifyContent: "center", padding: 60, textAlign: "center" }}>
      <div style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: C.amber }}>CLIP NEEDED</div>
      <div style={{ fontFamily: F.body, fontSize: 34, color: C.paper, marginTop: 18, maxWidth: 900 }}>{need ?? caption}</div>
    </AbsoluteFill>
  );

  if (layout === "full") {
    return (
      <AbsoluteFill style={{ backgroundColor: C.ink }}>
        <AbsoluteFill style={{ transform: `scale(${push})` }}>{media}</AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(transparent 65%, rgba(18,22,28,.85))" }} />
        <Caption caption={caption} credit={credit} o={enter} bottom={70} />
      </AbsoluteFill>
    );
  }

  const W = 1280;
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 70, opacity: enter }}>
          <Eyebrow color={C.amber}>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: (1920 - W) / 2,
          top: 140,
          width: W,
          height: (W * 9) / 16,
          overflow: "hidden",
          border: `10px solid ${C.paper}`,
          boxShadow: "0 40px 80px rgba(0,0,0,.6)",
          opacity: enter,
          transform: `translateY(${(1 - enter) * 40}px) scale(${push})`,
        }}
      >
        {media}
      </div>
      <Caption caption={caption} credit={credit} o={enter} bottom={70} />
    </Ground>
  );
};

const Caption: React.FC<{ caption: string; credit?: string; o: number; bottom: number }> = ({ caption, credit, o, bottom }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom, textAlign: "center", opacity: o }}>
    <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 44, color: C.paper }}>{caption}</div>
    {credit ? <div style={{ fontFamily: F.mono, fontSize: 20, color: C.fog, marginTop: 8 }}>Source: {credit}</div> : null}
  </div>
);
