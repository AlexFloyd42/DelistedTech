import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ground, usePop, useProgress, Wipe } from "../components/kit";
import { C, F } from "../theme";

export const Ending: React.FC<{
  delisted: number;
  drawer: number;
  dur: number;
  line1?: string;
  line2?: string;
}> = ({ delisted, drawer, dur, line1 = "From the pocket of every executive…", line2 = "…to the back of the drawer." }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = usePop(delisted);
  const lineOut = useProgress(delisted - 0.3, 0.4);
  const shake = frame / fps > delisted && frame / fps < delisted + 0.25 ? Math.sin(frame * 3) * 6 : 0;
  const out = interpolate(frame, [(dur - 0.6) * fps, dur * fps], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Ground>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
        <div style={{ opacity: 1 - lineOut, position: "absolute", top: 380 }}>
          <Wipe at={0.2} dur={0.8}>
            <div style={{ fontFamily: F.head, fontWeight: 700, fontSize: 64, color: C.paper, textAlign: "center" }}>
              {line1}
            </div>
          </Wipe>
          <Wipe at={drawer} dur={0.6}>
            <div style={{ fontFamily: F.head, fontWeight: 700, fontSize: 64, color: C.amber, textAlign: "center", marginTop: 20 }}>
              {line2}
            </div>
          </Wipe>
        </div>
        <div style={{ transform: `translate(${shake}px, ${(1 - p) * -60}px) scale(${interpolate(p, [0, 1], [1.3, 1])})`, opacity: p }}>
          <Img src={staticFile("brand/wordmark-transparent.svg")} style={{ width: 1100 }} />
        </div>
      </AbsoluteFill>
    </Ground>
  );
};
