import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Eyebrow, Ground, useProgress } from "../components/kit";
import { Office } from "../templates/Institution";
import { C, F } from "../theme";

/** Company value counting up beside the company's office tower. */
export const ValueCounter: React.FC<{ value: number; company?: string }> = ({ value, company = "Research In Motion" }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [value * fps, (value + 2.2) * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const n = Math.round(80 * p);
  const intro = useProgress(0, 0.5);
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
        <div style={{ position: "absolute", left: 140, top: 300, opacity: intro }}>
          <Eyebrow>{company} · market value · June 2008</Eyebrow>
          <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 250, color: C.verdigris, letterSpacing: -6, marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
            ${n}bn{p > 0.98 ? "+" : ""}
          </div>
        </div>
        <div style={{ position: "absolute", right: 60, bottom: 190 }}>
          <Office sign="RIM" floors={9} accent={C.verdigris} />
        </div>
      </div>
    </Ground>
  );
};
