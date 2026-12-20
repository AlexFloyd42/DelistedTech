import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Eyebrow, Ground, usePop } from "../components/kit";
import { KeyboardPhone, TouchPhone } from "../components/devices";
import { C, F } from "../theme";

type Props = {
  iphone: number;
  noKeyboard: number;
  browser: number;
  toy: number;
  wrong: number;
  apps: number;
  android: number;
  officeToo: number;
};

const Tag: React.FC<{ at: number; text: string; color?: string }> = ({ at, text, color = C.paper }) => {
  const p = usePop(at);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * 20}px)`,
        fontFamily: F.body,
        fontWeight: 600,
        fontSize: 30,
        color,
        border: `2px solid ${color}55`,
        borderRadius: 999,
        padding: "8px 22px",
        marginTop: 14,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const Column: React.FC<{ x: number; label: string; year: string; opacity?: number; children: React.ReactNode; tags?: React.ReactNode }> = ({
  x,
  label,
  year,
  opacity = 1,
  children,
  tags,
}) => (
  <div style={{ position: "absolute", left: x, top: 150, width: 460, display: "flex", flexDirection: "column", alignItems: "center", opacity }}>
    <div style={{ height: 600, display: "flex", alignItems: "flex-end" }}>{children}</div>
    <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 50, color: C.paper, marginTop: 26 }}>{label}</div>
    <div style={{ fontFamily: F.mono, fontSize: 28, color: C.fog }}>{year}</div>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>{tags}</div>
  </div>
);

export const LineUp: React.FC<Props & { zoom?: number; origin?: string }> = (c) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const z = interpolate(frame, [0, durationInFrames], [1, c.zoom ?? 1.04]);
  const t = frame / fps;
  const k = (a: number, b: number, from: number, to: number) =>
    interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

  // BlackBerry starts centred, slides left when the iPhone arrives, then the line-up re-centres for Android
  const bbX = k(c.iphone - 0.4, c.iphone + 0.5, 730, 330) + k(c.android - 0.3, c.android + 0.6, 0, -160);
  const ipX = k(c.iphone - 0.4, c.iphone + 0.5, 1900, 1130) + k(c.android - 0.3, c.android + 0.6, 0, -380);
  const anX = k(c.android - 0.3, c.android + 0.6, 2100, 1300);
  const bbDim = k(c.officeToo - 0.2, c.officeToo + 0.6, 1, 0.35);

  const toy = usePop(c.toy);
  const wrong = usePop(c.wrong);

  return (
    <Ground>
      <div style={{ position: "absolute", left: 120, top: 80 }}>
        <Eyebrow>The line-up · 2007–2008</Eyebrow>
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: c.origin ?? "50% 50%" }}>
      <Column x={bbX} label="BlackBerry" year="keyboard · secure email" opacity={bbDim}>
        <KeyboardPhone width={360} glow={0.4} />
      </Column>
      <Column
        x={ipX}
        label="iPhone"
        year="2007"
        tags={
          <>
            <Tag at={c.noKeyboard} text="No keyboard" />
            <Tag at={c.browser} text="A real web browser" />
            <Tag at={c.apps} text="Apps" color={C.verdigris} />
          </>
        }
      >
        <div style={{ position: "relative" }}>
          <TouchPhone width={300} glow={1} />
          {/* "toy" verdict stamp, struck out when proved wrong */}
          <div
            style={{
              position: "absolute",
              left: -60,
              top: 220,
              transform: `rotate(-10deg) scale(${interpolate(toy, [0, 1], [1.8, 1])})`,
              opacity: toy,
              fontFamily: F.head,
              fontWeight: 900,
              fontSize: 92,
              color: C.brick,
              border: `6px solid ${C.brick}`,
              padding: "4px 26px",
              background: "rgba(18,22,28,.75)",
            }}
          >
            “A TOY”
            <div
              style={{
                position: "absolute",
                left: -10,
                top: "50%",
                height: 12,
                width: `${wrong * 110}%`,
                background: C.paper,
                transform: "rotate(-4deg)",
              }}
            />
          </div>
        </div>
      </Column>
      <Column x={anX} label="Android" year="2008" tags={<Tag at={c.officeToo} text="…and the office too" color={C.amber} />}>
        <div style={{ filter: "hue-rotate(60deg)" }}>
          <TouchPhone width={300} glow={1} />
        </div>
      </Column>
      </div>
    </Ground>
  );
};
