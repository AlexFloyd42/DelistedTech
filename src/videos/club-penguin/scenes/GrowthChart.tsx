import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, Source, Wipe, usePop } from "../../../components/kit";
import { C, F } from "../../../theme";

// s3 growth: cumulative accounts created. Only two published points (2007, 2013); launch Oct 2005 = 0.
// Scene-relative beats (cues.json minus 17.3): 12m 0.0, paying 3.2, 200m 6.1.
const B = { m12: 0.0, paying: 3.2, m200: 6.1 };
const LAUNCH = { yr: 2005 + 9.8 / 12, v: 0 };
const P07 = { yr: 2007, v: 12 };
const P13 = { yr: 2013, v: 200 };

const L = 240, T = 210, W = 1340, H = 610, YMAX = 220;
const x = (yr: number) => L + ((yr - 2005) / 9) * W;
const y = (v: number) => T + H - (v / YMAX) * H;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const YEARS = Array.from({ length: 10 }, (_, i) => 2005 + i);
const YTICKS = [0, 50, 100, 150, 200];

export const GrowthChart: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pr = (a: number, b: number, ease = Easing.out(Easing.cubic)) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });

  // Gentle camera drift
  const camK = 1 + 0.035 * (t / 11);
  const camX = Math.sin(t * 0.35) * 10;
  const camY = -t * 1.2;

  // Launch segment (fog dashed) then 2007 point
  const launch = usePop(0.35);
  const seg1 = pr(0.5, 1.0, Easing.inOut(Easing.quad));
  const p07 = usePop(1.0);
  const n12 = interpolate(t, [1.0, 1.6], [0, 12], { ...clamp, easing: Easing.out(Easing.cubic) });

  // Paying-members callout
  const chip = usePop(B.paying);
  const leader = pr(B.paying, B.paying + 0.45);

  // Dashed amber line 2007 -> 2013, landing on the 200m beat
  const drawStart = B.m200 - 1.6;
  const seg2 = pr(drawStart, B.m200, Easing.inOut(Easing.cubic));
  const p13 = usePop(B.m200);
  const big = spring({ frame: frame - (B.m200 + 0.05) * fps, fps, config: { damping: 11, stiffness: 150 } });
  const guide13 = pr(B.m200 + 0.15, B.m200 + 0.7);
  const ringT = Math.max(0, t - B.m200) % 1.4;
  const ringOn = t > B.m200;
  const march = -t * 26;

  const ax = x(P07.yr), ay = y(P07.v), bx = x(P13.yr), by = y(P13.v);
  const tipX = ax + (bx - ax) * seg2, tipY = ay + (by - ay) * seg2;
  const lx = x(LAUNCH.yr), ly = y(0);

  return (
    <Ground>
      <div style={{ position: "absolute", left: 120, top: 84 }}>
        <Wipe at={0.1}>
          <Eyebrow>Club Penguin · accounts created (cumulative)</Eyebrow>
        </Wipe>
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${camX}px, ${camY}px) scale(${camK})`, transformOrigin: "50% 55%" }}>
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          {YTICKS.map((v, i) => {
            const p = pr(0.05 + i * 0.07, 0.55 + i * 0.07);
            return (
              <g key={v} opacity={p}>
                <line x1={L} x2={L + W * p} y1={y(v)} y2={y(v)} stroke={C.slate} strokeWidth={2} />
                <text x={L - 24} y={y(v) + 9} textAnchor="end" fontFamily="IBM Plex Mono" fontSize={26} fill={C.fog}>
                  {v === 0 ? "0" : `${v}m`}
                </text>
              </g>
            );
          })}
          {YEARS.map((yr, i) => {
            const p = pr(0.2 + i * 0.04, 0.6 + i * 0.04);
            return (
              <g key={yr} opacity={p} transform={`translate(0 ${(1 - p) * 12})`}>
                <line x1={x(yr)} x2={x(yr)} y1={T + H} y2={T + H + 12} stroke={C.fog} strokeWidth={2} />
                <text x={x(yr)} y={T + H + 52} textAnchor="middle" fontFamily="IBM Plex Mono" fontSize={26} fill={yr === 2007 || yr === 2013 ? C.paper : C.fog}>
                  {yr}
                </text>
              </g>
            );
          })}

          {/* Guides to the y axis */}
          <line x1={bx} x2={bx - (bx - L) * guide13} y1={by} y2={by} stroke={C.amber} strokeWidth={2} strokeDasharray="3 8" opacity={0.6} />

          {/* Launch -> 2007 (fog dashed) */}
          <line
            x1={lx}
            y1={ly}
            x2={lx + (ax - lx) * seg1}
            y2={ly + (ay - ly) * seg1}
            stroke={C.fog}
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray="12 12"
            strokeDashoffset={march}
            opacity={seg1 > 0 ? 1 : 0}
          />
          <circle cx={lx} cy={ly} r={9 * launch} fill={C.fog} />

          {/* 2007 -> 2013 (amber dashed: intermediate years unknown) */}
          {seg2 > 0 && (
            <>
              <line x1={ax} y1={ay} x2={tipX} y2={tipY} stroke={C.amber} strokeWidth={9} strokeLinecap="round" strokeDasharray="22 18" strokeDashoffset={march} />
              {seg2 < 1 && <circle cx={tipX} cy={tipY} r={10} fill={C.amber} opacity={0.9} />}
            </>
          )}

          {/* Leader for the callout */}
          <line x1={ax} y1={ay} x2={ax} y2={ay - (ay - 520) * leader} stroke={C.verdigris} strokeWidth={3} opacity={chip} />

          {/* Points */}
          <circle cx={ax} cy={ay} r={26 * p07} fill={C.amber} opacity={0.18} />
          <circle cx={ax} cy={ay} r={15 * p07} fill={C.amber} />
          <circle cx={ax} cy={ay} r={5 * p07} fill={C.ink} />
          {ringOn && <circle cx={bx} cy={by} r={18 + ringT * 40} fill="none" stroke={C.amber} strokeWidth={3} opacity={1 - ringT / 1.4} />}
          <circle cx={bx} cy={by} r={28 * p13} fill={C.amber} opacity={0.2} />
          <circle cx={bx} cy={by} r={17 * p13} fill={C.amber} />
          <circle cx={bx} cy={by} r={6 * p13} fill={C.ink} />
        </svg>

        {/* Launch label */}
        <div style={{ position: "absolute", right: 1920 - lx + 14, top: ly - 44, opacity: launch, fontFamily: F.mono, fontSize: 22, color: C.fog, whiteSpace: "nowrap" }}>
          Launch · Oct 2005
        </div>

        {/* 2007 label */}
        <div
          style={{
            position: "absolute",
            right: 1920 - ax + 28,
            top: ay - 128,
            textAlign: "right",
            opacity: p07,
            transform: `translateY(${(1 - p07) * 20}px)`,
          }}
        >
          <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 76, color: C.amber, lineHeight: 1 }}>{Math.round(n12)}m</div>
          <div style={{ fontFamily: F.mono, fontSize: 24, color: C.paper, marginTop: 6 }}>accounts · 2007</div>
        </div>

        {/* Paying members chip */}
        <div
          style={{
            position: "absolute",
            left: 268,
            top: 412,
            opacity: chip,
            transform: `scale(${0.85 + 0.15 * chip}) translateY(${(1 - chip) * 18}px)`,
            transformOrigin: "left bottom",
            background: `${C.verdigris}22`,
            border: `3px solid ${C.verdigris}`,
            borderRadius: 14,
            padding: "14px 24px",
          }}
        >
          <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 44, color: C.verdigris, lineHeight: 1 }}>700,000+</div>
          <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 26, color: C.paper, marginTop: 6 }}>paying members (2007)</div>
        </div>

        {/* 2013 label */}
        <div
          style={{
            position: "absolute",
            left: bx + 40,
            top: by - 60,
            opacity: Math.min(1, big * 1.4),
            transform: `scale(${0.6 + 0.4 * big})`,
            transformOrigin: "left center",
          }}
        >
          <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 84, color: C.amber, lineHeight: 1 }}>200m+</div>
          <div style={{ fontFamily: F.mono, fontSize: 24, color: C.paper, marginTop: 8 }}>accounts · 2013</div>
        </div>
      </div>

      {/* Footnote */}
      <div style={{ position: "absolute", left: 80, bottom: 86 }}>
        <Wipe at={B.m200 + 0.6} dur={0.6}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: F.body, fontSize: 24, color: C.paper }}>
            <svg width={56} height={10}>
              <line x1={2} x2={54} y1={5} y2={5} stroke={C.amber} strokeWidth={5} strokeDasharray="12 8" strokeLinecap="round" />
            </svg>
            Cumulative accounts created. Intermediate years not published.
          </div>
        </Wipe>
      </div>
      <div style={{ opacity: pr(0.8, 1.4) }}>
        <Source>Source: Disney (2007); Variety (2013)</Source>
      </div>
    </Ground>
  );
};
