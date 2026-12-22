import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, usePop } from "../components/kit";
import { C, F } from "../theme";

export type NetworkOutageProps = {
  /** Region nodes around the centre, clockwise from the top */
  regions?: string[];
  /** Regions that go dark, in order (default: all) */
  fail?: string[];
  /** Label on the central servers */
  center?: string;
  caption?: string;
  sub?: string;
  eyebrow?: string;
  accent?: string;
  /** Seconds the first region fails */
  failAt?: number;
  /** Seconds between failures (default: spread to finish 1.5 s before the end) */
  failGap?: number;
};

const CX = 960;
const CY = 590;
const RX = 640;
const RY = 300;

/** Servers in the middle, regions around them; links go dark region by region and the regions report DOWN. */
export const NetworkOutage: React.FC<NetworkOutageProps> = ({
  regions = ["Europe", "Middle East", "Africa", "India", "Asia Pacific", "Latin America", "United States", "Canada"],
  fail,
  center = "Network operations",
  caption,
  sub,
  eyebrow,
  accent = C.verdigris,
  failAt = 1.0,
  failGap,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const build = interpolate(t, [0, 0.8], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const failing = fail ?? regions;
  const gap = failGap ?? (failing.length > 1 ? Math.max(0.15, (dur - 1.5 - failAt - 0.6) / (failing.length - 1)) : 0);
  const cap = usePop(0.3);
  const allDown = failing.length ? interpolate(t, [failAt + gap * (failing.length - 1) + 0.3, failAt + gap * (failing.length - 1) + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const nodes = regions.map((name, i) => {
    const a = -Math.PI / 2 + ((i + 0.5) / regions.length) * Math.PI * 2;
    const k = failing.indexOf(name);
    const down = k < 0 ? 0 : interpolate(t, [failAt + k * gap, failAt + k * gap + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
    return { name, x: CX + RX * Math.cos(a), y: CY + RY * Math.sin(a), down, enter: interpolate(t, [0.1 + i * 0.06, 0.6 + i * 0.06], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) };
  });
  const centreDown = Math.max(...nodes.map((n) => n.down), 0);
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: `${CX}px ${CY}px` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          {/* links: live stroke fades out as the dead stroke fades in */}
          {nodes.map((n, i) => (
            <g key={i} opacity={n.enter}>
              <line x1={CX} y1={CY} x2={n.x} y2={n.y} stroke="#252c35" strokeWidth={8} strokeLinecap="round" />
              <line x1={CX} y1={CY} x2={n.x} y2={n.y} stroke={accent} strokeWidth={6} strokeLinecap="round" opacity={0.85 * (1 - n.down)} />
              <line x1={CX} y1={CY} x2={n.x} y2={n.y} stroke={C.brick} strokeWidth={4} strokeDasharray="14 16" strokeLinecap="round" opacity={0.6 * n.down} />
              {/* packets travelling out to the region */}
              {[0, 1, 2].map((p) => {
                const ph = ((t * 0.55 + p / 3 + i * 0.13) % 1 + 1) % 1;
                const o = Math.sin(Math.PI * ph) * (1 - n.down);
                return <circle key={p} cx={CX + (n.x - CX) * ph} cy={CY + (n.y - CY) * ph} r={7} fill={C.paper} opacity={o} />;
              })}
            </g>
          ))}
          {/* region nodes */}
          {nodes.map((n, i) => (
            <g key={i} opacity={n.enter} transform={`translate(${n.x}, ${n.y})`}>
              <circle r={34} fill={C.ink} stroke={C.slate} strokeWidth={6} />
              <circle r={22} fill={accent} opacity={1 - n.down} />
              <circle r={22} fill={C.brick} opacity={n.down} />
            </g>
          ))}
          {/* servers */}
          <g transform={`translate(${CX - 90}, ${CY - 110})`} opacity={build}>
            <rect x={-12} y={-12} width={204} height={244} rx={16} fill={C.ink} stroke={centreDown > 0.5 ? C.brick : accent} strokeWidth={5} />
            {[0, 1, 2, 3].map((r) => (
              <g key={r}>
                <rect x={8} y={8 + r * 54} width={164} height={42} rx={6} fill={C.slate} />
                <circle cx={150} cy={29 + r * 54} r={7} fill={accent} opacity={1 - centreDown} />
                <circle cx={150} cy={29 + r * 54} r={7} fill={C.brick} opacity={centreDown} />
                <rect x={22} y={25 + r * 54} width={90} height={8} rx={4} fill="#4a525e" />
              </g>
            ))}
          </g>
        </svg>
        {nodes.map((n, i) => (
          <div key={i} style={{ position: "absolute", left: n.x, top: n.y + (n.y < CY - 10 ? -96 : 46), transform: "translateX(-50%)", textAlign: "center", opacity: n.enter, whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: F.head, fontWeight: 700, fontSize: 30, color: n.down > 0.5 ? C.fog : C.paper }}>{n.name}</div>
            <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 22, letterSpacing: 3, height: 28, position: "relative" }}>
              <span style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", color: accent, opacity: 1 - n.down }}>ONLINE</span>
              <span style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", color: C.brick, opacity: n.down }}>DOWN</span>
            </div>
          </div>
        ))}
        <div style={{ position: "absolute", left: CX, top: CY + 140, transform: "translateX(-50%)", fontFamily: F.mono, fontWeight: 500, fontSize: 20, letterSpacing: 3, color: C.fog, whiteSpace: "nowrap", opacity: build, background: C.ink, border: `2px solid ${C.slate}`, borderRadius: 8, padding: "6px 14px" }}>{center.toUpperCase()}</div>
      </div>
      <div style={{ position: "absolute", left: 120, top: 80 }}>
        {eyebrow ? <Eyebrow color={C.brick} style={{ marginBottom: 14, opacity: build }}>{eyebrow}</Eyebrow> : null}
        <div style={{ opacity: cap, transform: `translateY(${(1 - cap) * 20}px)` }}>
          {caption ? <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 62, lineHeight: 1.05, color: C.paper }}>{caption}</div> : null}
          {sub ? <div style={{ fontFamily: F.body, fontSize: 30, color: C.fog, marginTop: 8 }}>{sub}</div> : null}
        </div>
      </div>
      <div style={{ position: "absolute", right: 110, bottom: 70, fontFamily: F.mono, fontWeight: 500, fontSize: 28, letterSpacing: 4, color: C.brick, opacity: allDown }}>SERVICE OUTAGE</div>
    </Ground>
  );
};
