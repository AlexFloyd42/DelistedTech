import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ground, usePop, Eyebrow } from "../components/kit";
import { C, F } from "../theme";

export type Person = {
  name: string;
  role?: string;
  skin?: string;
  hair?: "short" | "swept" | "receding" | "bald" | "long" | "bob";
  hairColour?: string;
  suit?: string;
  tie?: string;
  glasses?: boolean;
  beard?: boolean;
  /** Optional speech bubble text */
  says?: string;
  /** Seconds (scene-relative) the bubble appears */
  saysAt?: number;
  /** Wrap a long quote at this width in px (default: one line) */
  sayWidth?: number;
  /** Small prop held up beside the head */
  holding?: React.ReactNode;
};

/** Flat, original avatar drawing in the house style. Not a likeness. */
export const AvatarFigure: React.FC<{ p: Person; size?: number; phase?: number }> = ({ p, size = 420, phase = 0 }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 22 + phase) * 3;
  const skin = p.skin ?? "#D9A77C";
  const hairC = p.hairColour ?? "#3a2c22";
  const suit = p.suit ?? C.slate;
  const hair = p.hair ?? "short";
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 200 240" style={{ overflow: "visible" }}>
      {/* plinth */}
      <ellipse cx={100} cy={234} rx={86} ry={8} fill="rgba(0,0,0,.35)" />
      <g transform={`translate(0, ${bob})`}>
        {/* body */}
        <path d="M30,236 C30,180 56,160 100,160 C144,160 170,180 170,236 Z" fill={suit} />
        <path d="M84,162 L100,196 L116,162 Z" fill={C.paper} />
        <path d="M96,170 L104,170 L108,214 L100,224 L92,214 Z" fill={p.tie ?? C.brick} />
        <path d="M70,166 L100,214 L84,236 L62,236 Z" fill="rgba(0,0,0,.18)" />
        {/* neck */}
        <rect x={88} y={136} width={24} height={30} rx={8} fill={skin} />
        <rect x={88} y={150} width={24} height={10} fill="rgba(0,0,0,.12)" />
        {/* head */}
        <ellipse cx={100} cy={100} rx={44} ry={50} fill={skin} />
        <ellipse cx={57} cy={104} rx={7} ry={11} fill={skin} />
        <ellipse cx={143} cy={104} rx={7} ry={11} fill={skin} />
        {/* hair */}
        {hair === "short" && <path d="M56,92 C54,52 80,40 100,40 C126,40 148,54 144,92 C138,74 120,64 100,66 C80,66 64,74 56,92 Z" fill={hairC} />}
        {hair === "swept" && <path d="M55,96 C50,50 86,34 112,40 C140,46 152,66 145,96 C140,72 118,60 92,64 C76,66 62,78 55,96 Z" fill={hairC} />}
        {hair === "receding" && (
          <>
            <path d="M56,100 C54,80 60,64 70,58 C66,74 64,86 62,102 Z" fill={hairC} />
            <path d="M144,100 C146,80 140,64 130,58 C134,74 136,86 138,102 Z" fill={hairC} />
          </>
        )}
        {hair === "long" && <path d="M52,140 C40,60 70,36 100,38 C132,36 162,60 148,140 C146,100 140,74 100,68 C62,74 56,100 52,140 Z" fill={hairC} />}
        {hair === "bob" && <path d="M52,124 C44,58 76,38 100,38 C126,38 158,58 148,124 C142,96 136,72 100,66 C66,72 58,96 52,124 Z" fill={hairC} />}
        {/* face */}
        <ellipse cx={84} cy={104} rx={4.5} ry={5.5} fill={C.ink} />
        <ellipse cx={116} cy={104} rx={4.5} ry={5.5} fill={C.ink} />
        <path d="M76,92 L92,90" stroke={hairC} strokeWidth={4} strokeLinecap="round" />
        <path d="M108,90 L124,92" stroke={hairC} strokeWidth={4} strokeLinecap="round" />
        <path d="M100,108 L96,122 L102,122" fill="none" stroke="rgba(0,0,0,.25)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        {p.beard ? <path d="M60,112 C66,150 86,152 100,152 C114,152 134,150 140,112 C132,132 118,138 100,138 C82,138 68,132 60,112 Z" fill={hairC} /> : null}
        <path d="M88,132 C96,137 104,137 112,132" fill="none" stroke={C.ink} strokeWidth={3.5} strokeLinecap="round" />
        {p.glasses ? (
          <g fill="none" stroke={C.ink} strokeWidth={3}>
            <rect x={70} y={94} width={26} height={20} rx={6} />
            <rect x={104} y={94} width={26} height={20} rx={6} />
            <path d="M96,102 L104,102" />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

const Bubble: React.FC<{ text: string; at: number; width?: number }> = ({ text, at, width }) => {
  const p = usePop(at);
  return (
    <div
      style={{
        position: "absolute",
        top: width ? -100 : -40,
        left: "58%",
        transform: `scale(${p})`,
        transformOrigin: "0% 100%",
        background: C.paper,
        color: C.ink,
        fontFamily: F.head,
        fontWeight: 800,
        fontSize: 46,
        padding: "14px 28px",
        borderRadius: 26,
        whiteSpace: width ? "normal" : "nowrap",
        width,
        lineHeight: width ? 1.2 : undefined,
        boxShadow: "0 20px 40px rgba(0,0,0,.45)",
      }}
    >
      {text}
      <div style={{ position: "absolute", left: 24, bottom: -18, width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: `20px solid ${C.paper}` }} />
    </div>
  );
};

export type AvatarStep = {
  /** A fact card beside the avatar (one person: the avatar moves aside to make room). At most seven words. */
  fact?: string;
  sub?: string;
  /** Indexes of the people this sentence is about; the others step back and dim */
  spotlight?: number[];
  /** A speech bubble (a short paraphrase or quote) for the first spotlit person, replacing any earlier one */
  says?: string;
};

export type Avatar2DProps = {
  people: Person[];
  eyebrow?: string;
  caption?: string;
  enterAt?: number;
  /** Visual beats, one per entry of `beats` */
  steps?: AvatarStep[];
  /** Seconds (scene-relative) each step lands */
  beats?: number[];
  /** Keep the bottom clear for a TimelineRail */
  railClear?: boolean;
};

const stepEase = Easing.inOut(Easing.cubic);

/** One to three flat avatars with name and role, entering in a stagger. */
export const Avatar2D: React.FC<Avatar2DProps> = ({ people, eyebrow, caption, enterAt = 0.3, steps = [], beats = [], railClear }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const size = people.length === 1 ? 460 : 380;
  const cap = usePop(enterAt + 0.4);
  const t = frame / fps;
  const sp = steps.map((x, i) => ({ x, at: beats[i] ?? 9999, p: interpolate(t, [beats[i] ?? 9999, (beats[i] ?? 9999) + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: stepEase }) }));
  // spotlight weight per person (1 = in focus)
  const weight = people.map((_, i) => sp.reduce((w, { x, p }) => (x.spotlight ? w + ((x.spotlight.includes(i) ? 1 : 0) - w) * p : w), 1));
  const facts = sp.filter(({ x }) => x.fact);
  const aside = people.length === 1 && facts.length ? facts[0].p : 0;
  const bubbles = sp.filter(({ x }) => x.says);
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 120, paddingBottom: (caption ? 200 : 150) + (railClear ? 90 : 0), transform: `translateX(${-430 * aside}px) scale(${push})` }}>
        {people.map((p, i) => (
          <div key={i} style={{ opacity: 0.4 + 0.6 * weight[i], transform: `scale(${0.9 + 0.1 * weight[i]})`, transformOrigin: "50% 100%", position: "relative" }}>
            <Slot p={p} i={i} size={size} at={enterAt + i * 0.25} />
            {bubbles.map(({ x, at }, k) => {
              const who = x.spotlight?.[0] ?? 0;
              if (who !== i) return null;
              const out = sp.find((y) => y.at > at)?.p ?? 0;
              return (
                <div key={k} style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
                  <Bubble text={x.says!} at={at} width={x.says!.length > 30 ? 620 : undefined} />
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {facts.length ? (
        <div style={{ position: "absolute", left: 1010, top: 540, transform: "translateY(-60%)", width: 800, display: "flex", flexDirection: "column", gap: 26 }}>
          {facts.map(({ x, p }, k) => {
            const later = facts.slice(k + 1).reduce((a, f) => a + f.p, 0);
            return (
              <div key={k} style={{ opacity: p * (1 - 0.4 * Math.min(1, later)), transform: `translateX(${(1 - p) * 90}px)`, background: C.slate, borderLeft: `10px solid ${C.amber}`, borderRadius: 14, padding: "22px 34px", boxShadow: "0 24px 50px rgba(0,0,0,.45)" }}>
                <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 54, lineHeight: 1.08, color: C.paper }}>{x.fact}</div>
                {x.sub ? <div style={{ fontFamily: F.mono, fontSize: 26, color: C.fog, marginTop: 8 }}>{x.sub}</div> : null}
              </div>
            );
          })}
        </div>
      ) : null}
      {caption ? (
        <div style={{ position: "absolute", bottom: railClear ? 180 : 80, width: "100%", textAlign: "center", opacity: cap, transform: `translateX(${-430 * aside}px)`, fontFamily: F.head, fontWeight: 800, fontSize: 56, color: C.amber }}>{caption}</div>
      ) : null}
    </Ground>
  );
};

const Slot: React.FC<{ p: Person; i: number; size: number; at: number }> = ({ p, i, size, at }) => {
  const e = usePop(at);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: e, transform: `translateY(${(1 - e) * 60}px)`, position: "relative" }}>
      {p.says ? <Bubble text={p.says} at={p.saysAt ?? at + 1} width={p.sayWidth} /> : null}
      <div style={{ position: "relative" }}>
        <AvatarFigure p={p} size={size} phase={i * 1.7} />
        {p.holding ? <div style={{ position: "absolute", right: -size * 0.18, bottom: size * 0.12 }}>{p.holding}</div> : null}
      </div>
      <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 50, color: C.paper, marginTop: 10 }}>{p.name}</div>
      {p.role ? <div style={{ fontFamily: F.body, fontSize: 28, color: C.fog, marginTop: 4 }}>{p.role}</div> : null}
    </div>
  );
};
