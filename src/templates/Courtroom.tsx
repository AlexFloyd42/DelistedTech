import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, usePop } from "../components/kit";
import { C, F } from "../theme";

export type CourtroomProps = {
  /** Label on the claimant's table, e.g. "NTP" */
  claimant?: string;
  /** Label on the defendant's table, e.g. "RIM" */
  defendant?: string;
  caption?: string;
  sub?: string;
  eyebrow?: string;
  /** Optional verdict / settlement card that slides in near the end */
  card?: { title: string; value: string };
  accent?: string;
  /** Seconds (scene-relative) the caption lands */
  at?: number;
  /** Seconds the gavel strikes (once) */
  gavelAt?: number;
  /** Seconds the card slides in */
  cardAt?: number;
  /** Keep the bottom clear for a TimelineRail */
  railClear?: boolean;
};

const WOOD = "#4a3b2f";
const WOOD_TOP = "#5c4a3a";
const WOOD_DARK = "#3a2e25";
const SKINS = ["#e8c0a0", "#d9a77c", "#8d5a3b", "#f0cdb0", "#b07a52", "#e0b89a"];
const HAIRS = ["#3a2c22", "#2b2b2b", "#8a7a6a", "#5a4636", "#c9c9c9", "#6b5a4a"];
const CLOTHES = [C.slate, "#3b5b8c", "#4a525e", "#5a4a3a", "#2f5c4f", "#6a4a5a"];

/** A flat seated figure (head and shoulders), facing the viewer. */
const Figure: React.FC<{ x: number; y: number; s?: number; i: number; enter: number; robe?: boolean; back?: boolean }> = ({ x, y, s = 1, i, enter, robe, back }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 26 + i * 1.3) * 1.5;
  const skin = SKINS[i % SKINS.length];
  const hair = HAIRS[(i * 5) % HAIRS.length];
  const cloth = robe ? "#101318" : back ? "#262d36" : CLOTHES[(i * 7) % CLOTHES.length];
  return (
    <g transform={`translate(${x}, ${y + bob + (1 - enter) * 30}) scale(${s})`} opacity={enter}>
      <path d="M-30,40 C-30,14 -18,6 0,6 C18,6 30,14 30,40 Z" fill={cloth} />
      {robe ? <path d="M-6,8 L0,22 L6,8 Z" fill={C.paper} /> : null}
      <circle cx={0} cy={-12} r={16} fill={back ? "#2c333d" : skin} />
      {back ? <path d="M-16,-12 C-16,-30 16,-30 16,-12 C14,-4 -14,-4 -16,-12 Z" fill="#20262e" /> : <path d="M-16,-14 C-16,-32 16,-32 16,-14 C10,-22 -10,-22 -16,-14 Z" fill={robe ? "#d8d4cc" : hair} />}
    </g>
  );
};

/** A courtroom interior: judge's bench with gavel, claimant and defendant tables, jury box, clerk and public gallery. */
export const Courtroom: React.FC<CourtroomProps> = ({ claimant = "Claimant", defendant = "Defendant", caption, sub, eyebrow, card, accent = C.brick, at = 0.8, gavelAt, cardAt, railClear }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const ease = (a: number, d: number) => interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const room = ease(0, 0.8);
  const bench = ease(0.1, 0.8);
  const strike = gavelAt ?? Math.min(at + 1.2, dur - 2);
  // gavel: raised, one eased strike, settles slightly up
  const raise = interpolate(t, [0.4, strike - 0.35], [0, -38], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const hit = interpolate(t, [strike - 0.35, strike], [0, 38], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const settle = interpolate(t, [strike + 0.1, strike + 0.8], [0, -12], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const gavel = raise + hit + settle;
  const ring = interpolate(t, [strike, strike + 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const cap = usePop(at);
  const cAt = cardAt ?? Math.max(at + 1.5, Math.min(dur * 0.58, dur - 2.2));
  const cardP = ease(cAt, 0.7);

  const jury: React.ReactNode[] = [];
  for (let r = 0; r < 2; r++)
    for (let k = 0; k < 6; k++) {
      const i = r * 6 + k;
      jury.push(<Figure key={i} x={1372 + k * 74 + r * 37} y={378 + r * 52} s={0.9} i={i + 3} enter={ease(0.5 + i * 0.07, 0.5)} />);
    }
  const gallery: React.ReactNode[] = [];
  for (let r = 0; r < 2; r++)
    for (let k = 0; k < (r ? 11 : 13); k++) {
      const i = r * 13 + k;
      gallery.push(<Figure key={i} x={(r ? 150 : 120) + k * (r ? 165 : 140) + ((k * 37) % 23)} y={r ? 1010 : 920} s={r ? 1.6 : 1.3} i={i} back enter={ease(0.2 + k * 0.03, 0.6)} />);
    }

  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 40%", opacity: room }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          {/* back wall with static panels */}
          <rect x={0} y={0} width={1920} height={600} fill="#1d232b" />
          {[...Array(12)].map((_, i) => (
            <rect key={i} x={20 + i * 160} y={40} width={140} height={500} rx={6} fill="#222932" stroke="#2c343f" strokeWidth={3} />
          ))}
          <rect x={0} y={540} width={1920} height={60} fill="#262d37" />
          {/* floor */}
          <rect x={0} y={600} width={1920} height={480} fill="#171c22" />
          {/* seal above the bench */}
          <g transform={`translate(960, 150)`} opacity={bench}>
            <circle r={78} fill="#232a33" stroke={C.paper} strokeWidth={5} />
            <circle r={60} fill="none" stroke={accent} strokeWidth={4} />
            <path d="M0,-34 L10,-10 L36,-10 L15,6 L23,32 L0,16 L-23,32 L-15,6 L-36,-10 L-10,-10 Z" fill={C.paper} />
          </g>
          {/* judge behind the bench */}
          <Figure x={960} y={268} s={1.5} i={0} robe enter={bench} />
          {/* bench */}
          <g transform={`translate(0, ${(1 - bench) * 40})`} opacity={bench}>
            <rect x={690} y={330} width={540} height={230} fill={WOOD} />
            <rect x={676} y={318} width={568} height={22} fill={WOOD_TOP} />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={720 + i * 168} y={370} width={144} height={160} rx={4} fill="none" stroke={WOOD_DARK} strokeWidth={4} />
            ))}
            <rect x={860} y={432} width={200} height={44} rx={4} fill={WOOD_DARK} />
            <text x={960} y={462} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={22} letterSpacing={4} fill={C.paper}>
              JUDGE
            </text>
            {/* sound block and gavel */}
            <rect x={1090} y={306} width={56} height={14} rx={3} fill={WOOD_DARK} />
            <g transform={`translate(1040, 300) rotate(${gavel})`}>
              <rect x={0} y={-5} width={84} height={10} rx={4} fill="#7a5f48" />
              <rect x={70} y={-20} width={26} height={22} rx={4} fill="#8c6d52" />
            </g>
            <circle cx={1118} cy={306} r={20 + ring * 70} fill="none" stroke={C.paper} strokeWidth={4} opacity={(1 - ring) * (ring > 0 ? 0.8 : 0)} />
          </g>
          {/* clerk */}
          <Figure x={560} y={470} s={1.05} i={4} enter={ease(0.4, 0.5)} />
          <g opacity={ease(0.4, 0.5)}>
            <rect x={470} y={490} width={180} height={90} fill={WOOD} />
            <rect x={462} y={482} width={196} height={14} fill={WOOD_TOP} />
            <text x={560} y={548} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={22} fill={C.paper}>
              Clerk
            </text>
          </g>
          {/* jury box */}
          {jury}
          <g opacity={ease(0.4, 0.6)}>
            <rect x={1330} y={470} width={500} height={130} fill={WOOD} />
            <rect x={1320} y={460} width={520} height={16} fill={WOOD_TOP} />
            <text x={1580} y={548} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={24} letterSpacing={2} fill={C.paper}>
              Jury
            </text>
          </g>
          {/* counsel tables */}
          {[
            { x: 400, label: claimant, role: "Claimant", col: C.amber },
            { x: 1060, label: defendant, role: "Defendant", col: C.fog },
          ].map((tb, j) => {
            const e = ease(0.6 + j * 0.25, 0.7);
            return (
              <g key={j} transform={`translate(0, ${(1 - e) * 40})`} opacity={e}>
                <Figure x={tb.x + 130} y={652} s={1.25} i={j * 2 + 1} enter={e} />
                <Figure x={tb.x + 330} y={652} s={1.25} i={j * 2 + 2} enter={e} />
                <rect x={tb.x} y={690} width={460} height={100} fill={WOOD} />
                <rect x={tb.x - 10} y={680} width={480} height={16} fill={WOOD_TOP} />
                <rect x={tb.x + 130} y={712} width={200} height={56} rx={6} fill={C.ink} stroke={tb.col} strokeWidth={4} />
                <text x={tb.x + 230} y={752} textAnchor="middle" fontFamily="Archivo" fontWeight={800} fontSize={34} letterSpacing={2} fill={tb.col}>
                  {tb.label}
                </text>
                <text x={tb.x + 230} y={822} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={22} letterSpacing={3} fill={C.fog}>
                  {tb.role.toUpperCase()}
                </text>
              </g>
            );
          })}
          {/* the bar: rail between the well and the public gallery */}
          <g opacity={ease(0.3, 0.6)}>
            <rect x={60} y={846} width={1800} height={10} rx={4} fill={WOOD_TOP} />
            {[...Array(25)].map((_, i) => (
              <rect key={i} x={74 + i * 73} y={856} width={8} height={40} fill={WOOD_DARK} />
            ))}
          </g>
          {/* public gallery, seen from behind */}
          {gallery}
          <text x={1800} y={836} textAnchor="end" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={22} letterSpacing={3} fill={C.fog} opacity={ease(0.6, 0.6)}>
            PUBLIC GALLERY
          </text>
          <rect x={0} y={1040} width={1920} height={40} fill={WOOD_DARK} opacity={0.9} />
        </svg>
        {railClear ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 200, background: "linear-gradient(transparent, rgba(18,22,28,.7) 60%)" }} /> : null}
      </div>
      {/* caption on the wall, top left */}
      <div style={{ position: "absolute", left: 90, top: 60, width: 560, padding: "26px 30px", background: "rgba(18,22,28,.86)", borderRadius: 14, borderLeft: `8px solid ${accent}`, opacity: cap, transform: `translateY(${(1 - cap) * 20}px)` }}>
        {eyebrow ? <Eyebrow color={accent} style={{ fontSize: 24, marginBottom: 12 }}>{eyebrow}</Eyebrow> : null}
        {caption ? <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 52, lineHeight: 1.05, color: C.paper }}>{caption}</div> : null}
        {sub ? <div style={{ fontFamily: F.body, fontSize: 28, color: C.fog, marginTop: 10 }}>{sub}</div> : null}
      </div>
      {card ? (
        <div style={{ position: "absolute", right: 90, top: 70, width: 540, padding: "26px 32px", background: C.paper, borderRadius: 14, boxShadow: "0 30px 60px rgba(0,0,0,.5)", opacity: cardP, transform: `translateX(${(1 - cardP) * 160}px) rotate(${2 - 2 * cardP}deg)` }}>
          <div style={{ position: "absolute", left: 0, top: 22, bottom: 22, width: 10, background: accent, borderRadius: 5 }} />
          <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 22, letterSpacing: 4, color: "#5a606a", textTransform: "uppercase" }}>{card.title}</div>
          <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 54, color: C.ink, marginTop: 6, whiteSpace: "nowrap" }}>{card.value}</div>
        </div>
      ) : null}
    </Ground>
  );
};
