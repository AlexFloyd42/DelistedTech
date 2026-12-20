import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, Source, useProgress } from "../../../components/kit";
import { C, F } from "../../../theme";

// s4 · the Disney deal (scene-relative beat times, from cues.json minus 28.0 s)
const T = { upTo: 0, cash: 3.4, earnout: 6.5, missed: 10.4, never: 11.9, dur: 14 };

// Bar geometry
const BX = 160;
const BW = 1600;
const BY = 440;
const BH = 230;
const HALF = BW / 2;
const MID = BX + HALF;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const DealSplit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sp = (at: number, cfg = { damping: 14, stiffness: 140 }) =>
    spring({ frame: frame - at * fps, fps, config: cfg });

  // camera: slow push-in + drift, small shake on "never paid"
  const zoom = interpolate(t, [0, T.dur], [1.0, 1.045]);
  const shakeAmt = interpolate(t, [T.never + 0.15, T.never + 0.55], [1, 0], clamp) * (t > T.never + 0.15 ? 1 : 0);
  const camX = Math.sin(t * 0.55) * 10 + Math.sin(frame * 2.1) * 9 * shakeAmt;
  const camY = Math.cos(t * 0.43) * 6 + Math.cos(frame * 2.7) * 6 * shakeAmt;

  // headline count-up
  const intro = useProgress(0, 0.5);
  const countP = useProgress(0.2, 1.4, Easing.out(Easing.cubic));
  const n = Math.round(700 * countP);

  // bar draw-in
  const barP = useProgress(0.5, 1.1, Easing.inOut(Easing.cubic));
  const bracketP = useProgress(1.3, 0.7);
  const shimmer = ((t - 1.8) / 1.6) % 1; // light sweep while waiting for cash beat

  // cash half
  const divP = useProgress(T.cash - 0.1, 0.4);
  const cashP = useProgress(T.cash, 0.9, Easing.out(Easing.cubic));
  const cashTxt = sp(T.cash + 0.5);
  const cashSub = useProgress(T.cash + 0.8, 0.5);
  const paidChip = sp(T.cash + 1.3);

  // earn-out half
  const outlineP = useProgress(T.earnout, 1.0, Easing.inOut(Easing.cubic));
  const earnFillIn = useProgress(T.earnout + 0.4, 0.8);
  const earnTxt = sp(T.earnout + 0.6);
  const earnSub = useProgress(T.earnout + 1.0, 0.6);
  const tlP = useProgress(T.earnout + 1.6, 0.8, Easing.inOut(Easing.cubic));
  const tg08 = sp(T.earnout + 2.0);
  const tg09 = sp(T.earnout + 2.4);

  // missed targets
  const miss08 = sp(T.missed, { damping: 10, stiffness: 180 });
  const miss09 = sp(T.missed + 0.45, { damping: 10, stiffness: 180 });

  // never paid
  const strikeP = useProgress(T.never, 0.35, Easing.out(Easing.quad));
  const stamp = sp(T.never + 0.2, { damping: 11, stiffness: 200 });
  const drain = useProgress(T.never + 0.4, 1.2, Easing.in(Easing.quad));
  const tally = sp(T.never + 0.9);

  const earnStroke = interpolateColors(drain, [0, 1], [C.amber, C.fog]);
  const earnDim = interpolate(drain, [0, 1], [1, 0.35]);
  const fillLevel = earnFillIn * (1 - drain); // 0..1 height of amber wash

  const perim = 2 * (HALF - 8 + BH - 8);

  return (
    <Ground>
      <AbsoluteFill
        style={{
          transform: `translate(${camX}px, ${camY}px) scale(${zoom})`,
          transformOrigin: "50% 55%",
        }}
      >
        {/* Header */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", opacity: intro }}>
          <Eyebrow>Disney buys Club Penguin · August 2007</Eyebrow>
          <div
            style={{
              fontFamily: F.head,
              fontWeight: 900,
              fontSize: 150,
              letterSpacing: -4,
              color: C.paper,
              marginTop: 4,
              transform: `translateY(${(1 - intro) * 20}px)`,
            }}
          >
            <span style={{ color: C.fog, fontWeight: 700, fontSize: 96, letterSpacing: -2 }}>Up to </span>
            <span style={{ color: C.amber }}>${n}m</span>
          </div>
        </div>

        {/* Bracket above the bar */}
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <g opacity={bracketP}>
            <path
              d={`M ${BX} ${BY - 18} L ${BX} ${BY - 36} L ${BX + BW} ${BY - 36} L ${BX + BW} ${BY - 18}`}
              fill="none"
              stroke={C.fog}
              strokeWidth={3}
              strokeDasharray={BW + 40}
              strokeDashoffset={(1 - bracketP) * (BW + 40)}
            />
          </g>
        </svg>
        <div
          style={{
            position: "absolute",
            left: BX,
            top: BY - 74,
            fontFamily: F.mono,
            fontSize: 24,
            color: C.fog,
            letterSpacing: 2,
            opacity: bracketP,
          }}
        >
          DEAL VALUE · 2007
        </div>
        <div
          style={{
            position: "absolute",
            right: 1920 - BX - BW,
            top: BY - 74,
            fontFamily: F.mono,
            fontSize: 24,
            color: C.paper,
            opacity: bracketP,
          }}
        >
          $700m
        </div>

        {/* Bar shell */}
        <div
          style={{
            position: "absolute",
            left: BX,
            top: BY,
            width: BW * barP,
            height: BH,
            background: C.slate,
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          {t > 1.8 && t < T.cash + 0.4 ? (
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                width: 260,
                left: -260 + (BW + 520) * shimmer,
                background: `linear-gradient(90deg, transparent, ${C.paper}14, transparent)`,
              }}
            />
          ) : null}
        </div>

        {/* Cash half: verdigris fill */}
        <div
          style={{
            position: "absolute",
            left: BX,
            top: BY,
            width: HALF * cashP,
            height: BH,
            background: C.verdigris,
            borderRadius: "10px 0 0 10px",
            boxShadow: `0 0 ${40 * cashP}px ${C.verdigris}55`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: BX + 48,
            top: BY + 34,
            width: HALF - 80,
            color: C.ink,
          }}
        >
          <div
            style={{
              fontFamily: F.head,
              fontWeight: 900,
              fontSize: 96,
              letterSpacing: -2,
              lineHeight: 1,
              opacity: cashTxt,
              transform: `translateY(${(1 - cashTxt) * 30}px)`,
            }}
          >
            $350m
          </div>
          <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 34, marginTop: 18, opacity: cashSub }}>
            cash up front · paid
          </div>
        </div>

        {/* Earn-out half: amber outline, wash, text */}
        <div
          style={{
            position: "absolute",
            left: MID,
            top: BY,
            width: HALF,
            height: BH,
            overflow: "hidden",
            borderRadius: "0 10px 10px 0",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: `${fillLevel * 100}%`,
              background: `repeating-linear-gradient(135deg, ${C.amber}30 0 14px, ${C.amber}18 14px 28px)`,
            }}
          />
        </div>
        <svg width={HALF} height={BH} style={{ position: "absolute", left: MID, top: BY, overflow: "visible" }}>
          <rect
            x={6}
            y={4}
            width={HALF - 10}
            height={BH - 8}
            rx={8}
            fill="none"
            stroke={earnStroke}
            strokeWidth={6}
            strokeDasharray={`${perim * outlineP} ${perim}`}
          />
        </svg>
        <div style={{ position: "absolute", left: MID + 48, top: BY + 34, width: HALF - 90, opacity: earnDim }}>
          <div
            style={{
              fontFamily: F.head,
              fontWeight: 900,
              fontSize: 96,
              letterSpacing: -2,
              lineHeight: 1,
              color: C.amber,
              opacity: earnTxt,
              transform: `translateY(${(1 - earnTxt) * 30}px)`,
            }}
          >
            <span style={{ fontSize: 56, fontWeight: 700, color: C.paper }}>Up to </span>$350m
          </div>
          <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 30, color: C.paper, marginTop: 18, opacity: earnSub }}>
            earn-out · tied to 2008 and 2009 profit targets
          </div>
        </div>

        {/* Divider */}
        <div
          style={{
            position: "absolute",
            left: MID - 2,
            top: BY - 20 + (1 - divP) * (BH / 2 + 20),
            width: 4,
            height: (BH + 40) * divP,
            background: C.paper,
            opacity: divP,
          }}
        />

        {/* Paid chip under cash half */}
        <div
          style={{
            position: "absolute",
            left: BX,
            top: BY + BH + 46,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 26px",
            borderRadius: 40,
            border: `3px solid ${C.verdigris}`,
            color: C.verdigris,
            fontFamily: F.body,
            fontWeight: 700,
            fontSize: 30,
            opacity: paidChip,
            transform: `scale(${0.7 + 0.3 * paidChip})`,
            transformOrigin: "left center",
          }}
        >
          <span style={{ fontSize: 34 }}>✓</span> Paid at closing
        </div>

        {/* Earn-out timeline with target ticks */}
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <line
            x1={MID + 60}
            y1={BY + BH + 80}
            x2={MID + 60 + (HALF - 120) * tlP}
            y2={BY + BH + 80}
            stroke={C.fog}
            strokeWidth={3}
            opacity={earnDim}
          />
        </svg>
        {[
          { yr: "2008", x: MID + 230, pop: tg08, miss: miss08 },
          { yr: "2009", x: MID + 570, pop: tg09, miss: miss09 },
        ].map(({ yr, x, pop, miss }) => {
          const col = interpolateColors(miss, [0, 1], [C.fog, C.brick]);
          return (
            <div
              key={yr}
              style={{
                position: "absolute",
                left: x - 110,
                width: 220,
                top: BY + BH + 52,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                opacity: pop,
                transform: `translateY(${(1 - pop) * 20}px)`,
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  border: `4px solid ${col}`,
                  background: miss > 0.05 ? C.brick : C.ink,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: C.paper,
                  fontFamily: F.body,
                  fontWeight: 800,
                  fontSize: 34,
                  transform: `scale(${1 + 0.25 * Math.sin(Math.min(miss, 1) * Math.PI)})`,
                }}
              >
                <span style={{ opacity: miss, transform: `scale(${miss})` }}>✗</span>
              </div>
              <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 34, color: col, marginTop: 12 }}>
                {yr} {miss > 0.5 ? "✗" : ""}
              </div>
              <div style={{ fontFamily: F.body, fontSize: 22, color: col, marginTop: 2 }}>
                {miss > 0.5 ? "target missed" : "profit target"}
              </div>
            </div>
          );
        })}

        {/* Strike-through + stamp */}
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <line
            x1={MID + 20}
            y1={BY + BH - 16}
            x2={MID + 20 + (HALF - 40) * strikeP}
            y2={BY + BH - 16 - (BH - 32) * strikeP}
            stroke={C.brick}
            strokeWidth={12}
            strokeLinecap="round"
            opacity={strikeP > 0 ? 1 : 0}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            left: MID + HALF / 2 - 310,
            top: BY + BH / 2 - 62,
            width: 620,
            height: 124,
            whiteSpace: "nowrap",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: `7px solid ${C.brick}`,
            borderRadius: 10,
            background: `${C.ink}E6`,
            color: C.brick,
            fontFamily: F.head,
            fontWeight: 900,
            fontSize: 72,
            letterSpacing: 3,
            opacity: Math.min(1, stamp * 1.5),
            transform: `rotate(-7deg) scale(${interpolate(stamp, [0, 1], [1.8, 1])})`,
            boxShadow: `0 0 40px ${C.brick}44`,
          }}
        >
          NEVER PAID
        </div>

        {/* Tally */}
        <div
          style={{
            position: "absolute",
            right: 1920 - BX - BW,
            bottom: 120,
            fontFamily: F.mono,
            fontWeight: 500,
            fontSize: 34,
            color: C.paper,
            opacity: tally,
            transform: `translateX(${(1 - tally) * 40}px)`,
          }}
        >
          Actually paid: <span style={{ color: C.verdigris }}>$350m</span>
          <span style={{ color: C.fog }}> of $700m</span>
        </div>
      </AbsoluteFill>
      <Source>TechCrunch / WSJ (2007); Game Developer (2009)</Source>
    </Ground>
  );
};
