import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Eyebrow, Ground, useProgress } from "../components/kit";
import { C, F } from "../theme";

export type PhotoShotProps = {
  /** Path under public/, e.g. "media/blackberry-demo/i01.jpg". Empty until ingested: a placeholder shows instead. */
  src?: string;
  caption: string;
  /** Credit line, e.g. "Pete Souza / White House, public domain" */
  credit?: string;
  eyebrow?: string;
  need?: string;
  /** "full": full-bleed with a slow Ken Burns move. "card": paper-framed print on the ink ground. */
  layout?: "full" | "card";
  /** Ken Burns focus point, 0-100 % */
  focus?: [number, number];
  /** Card layout: print width in px and photo aspect (width / height). Keep small photos small. */
  cardWidth?: number;
  cardAspect?: number;
  /** Card layout: fixed top of the print in px (default: just above centre) */
  cardTop?: number;
  /** Distance of the caption block from the bottom edge, e.g. raised above a timeline rail */
  captionBottom?: number;
  /**
   * Visual beats: re-frames onto details of the photo, one per entry of `beats`.
   * focus is a point in the photo (0-100 %), zoom how close (default 1.6; 1 shows the whole photo again),
   * label an optional chip (at most seven words) pinned to the print while that detail is framed.
   */
  details?: { focus: [number, number]; zoom?: number; label?: string }[];
  /** Seconds (scene-relative) each detail lands; same length as details */
  beats?: number[];
};

type View = { fx: number; fy: number; z: number };
const ease = Easing.inOut(Easing.cubic);

/** A real photo, full-bleed with a slow push or as a framed print, with caption and credit. */
export const PhotoShot: React.FC<PhotoShotProps> = ({ src, caption, credit, eyebrow, need, layout = "full", focus = [50, 45], cardWidth = 1200, cardAspect = 1200 / 760, cardTop, captionBottom = 70, details = [], beats = [] }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const enter = useProgress(0, 0.6, Easing.out(Easing.cubic));
  const kb = interpolate(frame, [0, durationInFrames], [1.04, 1.12]);
  const t = frame / fps;

  // re-frames: ease from one view of the photo to the next (point fx,fy brought towards the centre)
  let view: View = { fx: focus[0] / 100, fy: focus[1] / 100, z: 1 };
  const steps = details.map((d, i) => ({ d, at: beats[i] ?? 9999, p: interpolate(t, [beats[i] ?? 9999, (beats[i] ?? 9999) + 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }) }));
  steps.forEach(({ d, p }) => {
    const n = { fx: d.focus[0] / 100, fy: d.focus[1] / 100, z: d.zoom ?? 1.6 };
    view = { fx: view.fx + (n.fx - view.fx) * p, fy: view.fy + (n.fy - view.fy) * p, z: view.z + (n.z - view.z) * p };
  });
  const z = view.z * kb;
  // translate in % of the image box, clamped so the photo always fills it
  const tx = Math.max(1 - z, Math.min(0, 0.5 - view.fx * z)) * 100;
  const ty = Math.max(1 - z, Math.min(0, 0.5 - view.fy * z)) * 100;
  const labels = steps.filter((x) => x.d.label);

  const img = src ? (
    details.length ? (
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transformOrigin: "0 0", transform: `translate(${tx}%, ${ty}%) scale(${z})` }} />
    ) : (
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})`, transformOrigin: `${focus[0]}% ${focus[1]}%` }} />
    )
  ) : (
    <AbsoluteFill style={{ background: C.slate, alignItems: "center", justifyContent: "center", padding: 60, textAlign: "center" }}>
      <div style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: C.amber }}>PHOTO NEEDED</div>
      <div style={{ fontFamily: F.body, fontSize: 34, color: C.paper, marginTop: 18, maxWidth: 900 }}>{need ?? caption}</div>
    </AbsoluteFill>
  );

  const cap = (
    <div style={{ position: "absolute", left: 120, bottom: captionBottom, opacity: enter }}>
      {eyebrow ? <Eyebrow color={C.amber} style={{ marginBottom: 12 }}>{eyebrow}</Eyebrow> : null}
      <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 56, color: C.paper }}>{caption}</div>
      {credit ? <div style={{ fontFamily: F.mono, fontSize: 20, color: C.fog, marginTop: 8 }}>Photo: {credit}</div> : null}
    </div>
  );

  if (layout === "card") {
    return (
      <Ground>
        <div style={{ position: "absolute", left: (1920 - cardWidth) / 2, top: cardTop ?? Math.max(60, (1080 - cardWidth / cardAspect) / 2 - 70), width: cardWidth, height: cardWidth / cardAspect, background: C.paper, padding: 16, transform: `rotate(-1.5deg) translateY(${(1 - enter) * 40}px)`, opacity: enter, boxShadow: "0 40px 80px rgba(0,0,0,.6)" }}>
          <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>{img}</div>
          {labels.map(({ d, p }, k) => {
            const next = labels[k + 1]?.p ?? 0;
            return <DetailLabel key={k} text={d.label!} p={p} out={next} />;
          })}
        </div>
        {cap}
      </Ground>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <AbsoluteFill style={{ opacity: enter }}>{img}</AbsoluteFill>
      {labels.map(({ d, p }, k) => (
        <DetailLabel key={k} text={d.label!} p={p} out={labels[k + 1]?.p ?? 0} />
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 55%, rgba(18,22,28,.9))" }} />
      {cap}
    </AbsoluteFill>
  );
};

/** A label chip on the print for the detail being framed; it lifts away when the next one lands */
const DetailLabel: React.FC<{ text: string; p: number; out: number }> = ({ text, p, out }) => (
  <div
    style={{
      position: "absolute",
      left: 44,
      top: 44,
      background: C.ink,
      color: C.paper,
      fontFamily: F.head,
      fontWeight: 800,
      fontSize: 44,
      padding: "14px 28px",
      borderRadius: 12,
      borderLeft: `10px solid ${C.amber}`,
      boxShadow: "0 18px 40px rgba(0,0,0,.5)",
      opacity: p * (1 - out),
      transform: `translateY(${(1 - p) * 30 - out * 30}px)`,
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);
