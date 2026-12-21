import React from "react";
import { Img } from "remotion";
import { C, F } from "../theme";
import { KeyboardPhone } from "./devices";

/** Paper-framed photo card with caption and credit. Falls back to an illustration when no photo is set. */
export const PhotoCard: React.FC<{
  src?: string;
  caption: string;
  credit?: string;
  width?: number;
  tilt?: number;
  /** CSS aspect ratio of the photo window, e.g. "4 / 5" (default) or "3 / 2" */
  aspect?: string;
}> = ({ src, caption, credit, width = 620, tilt = -2, aspect = "4 / 5" }) => (
  <div
    style={{
      width,
      background: C.paper,
      padding: 18,
      paddingBottom: 14,
      transform: `rotate(${tilt}deg)`,
      boxShadow: "0 40px 80px rgba(0,0,0,.6)",
    }}
  >
    <div
      style={{
        width: "100%",
        aspectRatio: aspect,
        background: C.slate,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {src ? (
        <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <KeyboardPhone width={width * 0.62} glow={0.4} />
      )}
    </div>
    <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 26, color: C.ink, marginTop: 14 }}>{caption}</div>
    {credit ? (
      <div style={{ fontFamily: F.mono, fontSize: 15, color: "#5c636d", marginTop: 4 }}>{credit}</div>
    ) : null}
  </div>
);
