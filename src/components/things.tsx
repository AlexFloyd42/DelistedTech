import React from "react";
import { C, F } from "../theme";
import { DeviceArt, type DeviceModelId, type ScreenKind } from "../templates/DeviceModel";
import { TouchPhone } from "./devices";

/**
 * Flat house-style pictograms for visual metaphors (rule 9c: show, don't write).
 * Each icon is drawn in a 100 x 100 box; <Thing> renders one at any size.
 */
export type IconKind =
  | "person"
  | "bag"
  | "cash"
  | "doc"
  | "trophy"
  | "tower"
  | "bulb"
  | "phone"
  | "keyboard"
  | "briefcase"
  | "lock"
  | "battery"
  | "envelope"
  | "computer"
  | "call"
  | "building"
  | "crate"
  | "check"
  | "cross"
  | "question";

/** A device as a thing: a like-for-like model, or "iphone" for the generic 2007 touchscreen phone */
export type DeviceKind = DeviceModelId | "iphone";

/** Muted figure colours for crowds */
export const CROWD = ["#7C8590", "#5d6b78", "#8f8a7e", "#6f7f7a", "#a39a8a", "#56606c", "#8a8f99", "#6b7480"];

const SW = 5;

export const IconArt: React.FC<{ kind: IconKind; color?: string; mark?: string; ink?: string }> = ({ kind, color, mark = "$", ink = C.ink }) => {
  switch (kind) {
    case "person": {
      const c = color ?? C.fog;
      return (
        <g>
          <circle cx={50} cy={24} r={17} fill={c} />
          <path d="M18,100 L18,74 C18,54 32,46 50,46 C68,46 82,54 82,74 L82,100 Z" fill={c} />
        </g>
      );
    }
    case "bag": {
      const c = color ?? C.verdigris;
      return (
        <g>
          <path d="M36,30 C30,22 34,12 42,16 C46,8 54,8 58,16 C66,12 70,22 64,30 Z" fill={c} />
          <path d="M38,30 C14,46 8,74 18,88 C26,98 74,98 82,88 C92,74 86,46 62,30 Z" fill={c} />
          <path d="M38,30 L62,30" stroke="#1f5c55" strokeWidth={6} strokeLinecap="round" />
          <path d="M26,84 C40,92 60,92 74,84" stroke="#1f5c55" strokeWidth={3} fill="none" opacity={0.6} />
          <text x={50} y={73} textAnchor="middle" fontFamily={F.head} fontWeight={900} fontSize={mark.length > 1 ? 24 : 34} fill={C.paper}>
            {mark}
          </text>
        </g>
      );
    }
    case "cash": {
      const c = color ?? C.verdigris;
      return (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(0, ${48 - i * 14})`}>
              <rect x={8} y={18} width={84} height={30} rx={4} fill={c} stroke="#1f5c55" strokeWidth={3} />
              <circle cx={50} cy={33} r={8} fill="none" stroke={C.paper} strokeWidth={3} opacity={0.7} />
            </g>
          ))}
          <rect x={42} y={18} width={16} height={60} fill={C.paper} opacity={0.85} transform="translate(0, 14)" />
        </g>
      );
    }
    case "doc": {
      const c = color ?? C.paper;
      return (
        <g>
          <path d="M20,6 L64,6 L82,24 L82,94 L20,94 Z" fill={c} stroke="#b9b2a4" strokeWidth={2} />
          <path d="M64,6 L64,24 L82,24 Z" fill="#c9c2b4" />
          {[36, 48, 60, 72].map((y, i) => (
            <rect key={y} x={30} y={y} width={i === 3 ? 26 : 42} height={5} rx={2.5} fill="#8d8779" />
          ))}
          <circle cx={66} cy={80} r={8} fill={C.brick} opacity={0.85} />
        </g>
      );
    }
    case "trophy": {
      const c = color ?? C.amber;
      return (
        <g>
          <path d="M28,10 L72,10 L70,40 C68,56 58,62 50,62 C42,62 32,56 30,40 Z" fill={c} />
          <path d="M28,16 C12,16 12,40 32,44" fill="none" stroke={c} strokeWidth={6} />
          <path d="M72,16 C88,16 88,40 68,44" fill="none" stroke={c} strokeWidth={6} />
          <rect x={45} y={60} width={10} height={16} fill={c} />
          <rect x={30} y={76} width={40} height={14} rx={3} fill={c} />
          <path d="M38,18 L40,40" stroke="#fff" strokeWidth={4} opacity={0.35} strokeLinecap="round" />
        </g>
      );
    }
    case "tower": {
      const c = color ?? C.paper;
      return (
        <g fill="none" stroke={c} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round">
          <path d="M50,34 L34,94 M50,34 L66,94 M40,70 L60,70 M37,82 L63,82" />
          <circle cx={50} cy={30} r={5} fill={c} />
          <path d="M34,16 C28,24 28,36 34,44 M66,16 C72,24 72,36 66,44" />
          <path d="M24,8 C14,22 14,38 24,52 M76,8 C86,22 86,38 76,52" opacity={0.6} />
        </g>
      );
    }
    case "bulb": {
      const c = color ?? C.amber;
      return (
        <g>
          <path d="M50,8 C28,8 18,26 22,42 C25,54 36,60 38,72 L62,72 C64,60 75,54 78,42 C82,26 72,8 50,8 Z" fill={c} />
          <rect x={38} y={76} width={24} height={7} rx={3} fill={C.fog} />
          <rect x={40} y={86} width={20} height={7} rx={3} fill={C.fog} />
          <path d="M44,70 L44,50 L50,56 L56,50 L56,70" fill="none" stroke="#8a5d1c" strokeWidth={3} />
        </g>
      );
    }
    case "phone": {
      const c = color ?? C.fog;
      return (
        <g>
          <rect x={26} y={4} width={48} height={92} rx={10} fill="#1c2027" stroke={c} strokeWidth={4} />
          <rect x={32} y={12} width={36} height={32} rx={3} fill={c} opacity={0.6} />
          {[0, 1, 2, 3].map((r) => (
            <rect key={r} x={33} y={56 + r * 9} width={34} height={5} rx={2.5} fill={c} opacity={0.7} />
          ))}
        </g>
      );
    }
    case "keyboard": {
      const c = color ?? C.paper;
      return (
        <g>
          <rect x={6} y={26} width={88} height={52} rx={8} fill="none" stroke={c} strokeWidth={SW} />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3, 4, 5].map((k) => <rect key={`${r}${k}`} x={15 + k * 12.5 + (r === 2 ? 6 : 0)} y={35 + r * 12} width={r === 2 && k > 3 ? 0 : 8} height={7} rx={2} fill={c} />),
          )}
        </g>
      );
    }
    case "briefcase": {
      const c = color ?? C.paper;
      return (
        <g>
          <path d="M38,30 L38,20 C38,16 40,14 44,14 L56,14 C60,14 62,16 62,20 L62,30" fill="none" stroke={c} strokeWidth={SW} />
          <rect x={10} y={30} width={80} height={58} rx={8} fill={c} />
          <rect x={10} y={52} width={80} height={5} fill={C.ink} opacity={0.35} />
          <rect x={44} y={48} width={12} height={12} rx={2} fill={C.ink} opacity={0.6} />
        </g>
      );
    }
    case "lock": {
      const c = color ?? C.brick;
      return (
        <g>
          <path d="M30,46 L30,28 C30,10 58,6 66,22" fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" />
          <rect x={20} y={46} width={60} height={46} rx={8} fill={c} />
          <circle cx={50} cy={64} r={6} fill={C.ink} />
          <rect x={47} y={66} width={6} height={14} rx={3} fill={C.ink} />
        </g>
      );
    }
    case "battery": {
      const c = color ?? C.brick;
      return (
        <g>
          <rect x={8} y={28} width={76} height={44} rx={8} fill="none" stroke={C.paper} strokeWidth={SW} />
          <rect x={84} y={40} width={8} height={20} rx={3} fill={C.paper} />
          <rect x={15} y={35} width={14} height={30} rx={3} fill={c} />
        </g>
      );
    }
    case "envelope": {
      const c = color ?? C.paper;
      return (
        <g>
          <rect x={8} y={22} width={84} height={58} rx={6} fill={c} />
          <path d="M10,26 L50,56 L90,26" fill="none" stroke={C.ink} strokeWidth={4} opacity={0.5} />
        </g>
      );
    }
    case "computer": {
      const c = color ?? C.paper;
      return (
        <g>
          <rect x={6} y={10} width={88} height={60} rx={6} fill="#1c2027" stroke={c} strokeWidth={SW} />
          <rect x={14} y={18} width={72} height={44} rx={2} fill={C.verdigris} opacity={0.5} />
          <path d="M40,70 L36,88 L64,88 L60,70" fill={c} />
          <rect x={28} y={88} width={44} height={6} rx={3} fill={c} />
        </g>
      );
    }
    case "call": {
      const c = color ?? C.verdigris;
      return (
        <path
          d="M26,12 L40,12 L46,32 L36,40 C42,54 48,60 60,66 L68,56 L88,62 L88,76 C88,84 82,90 74,88 C42,82 18,58 12,26 C10,18 18,12 26,12 Z"
          fill={c}
        />
      );
    }
    case "building": {
      const c = color ?? C.slate;
      return (
        <g>
          <rect x={18} y={14} width={64} height={84} rx={3} fill={c} stroke={C.fog} strokeWidth={2} />
          {[0, 1, 2, 3, 4].map((r) =>
            [0, 1, 2].map((k) => <rect key={`${r}${k}`} x={27 + k * 17} y={22 + r * 14} width={11} height={8} rx={1} fill={C.amber} opacity={(r + k) % 3 ? 0.7 : 0.3} />),
          )}
          <rect x={42} y={84} width={16} height={14} fill={C.ink} />
        </g>
      );
    }
    case "crate": {
      const c = color ?? "#8a6a48";
      return (
        <g>
          <rect x={6} y={30} width={88} height={64} rx={4} fill={c} stroke="#5b4430" strokeWidth={3} />
          <path d="M6,52 L94,52 M6,74 L94,74" stroke="#5b4430" strokeWidth={3} />
          <path d="M2,30 L98,30 L90,18 L10,18 Z" fill="#a07e58" />
        </g>
      );
    }
    case "check":
      return (
        <g>
          <circle cx={50} cy={50} r={44} fill={color ?? C.verdigris} />
          <path d="M28,52 L44,67 L73,35" fill="none" stroke={ink === C.ink ? C.paper : ink} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case "cross":
      return (
        <g>
          <circle cx={50} cy={50} r={44} fill={color ?? C.brick} />
          <path d="M32,32 L68,68 M68,32 L32,68" stroke={C.paper} strokeWidth={10} strokeLinecap="round" />
        </g>
      );
    case "question":
      return (
        <g>
          <circle cx={50} cy={50} r={42} fill="none" stroke={color ?? C.amber} strokeWidth={6} strokeDasharray="12 9" />
          <text x={50} y={66} textAnchor="middle" fontFamily={F.head} fontWeight={900} fontSize={48} fill={color ?? C.amber}>
            ?
          </text>
        </g>
      );
    default:
      return null;
  }
};

/** One pictogram as its own svg, `size` px square */
export const Icon: React.FC<{ kind: IconKind; size: number; color?: string; mark?: string; style?: React.CSSProperties }> = ({ kind, size, color, mark, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", ...style }}>
    <IconArt kind={kind} color={color} mark={mark} />
  </svg>
);

/** A device drawing by height: a like-for-like model or the generic 2007 touchscreen phone */
export const Device: React.FC<{ kind: DeviceKind; height: number; screen?: ScreenKind; t?: number; dark?: number; accent?: string }> = ({ kind, height, screen, t, dark = 0, accent }) => {
  if (kind === "iphone")
    return (
      <div style={{ position: "relative", width: height / 2, height }}>
        <TouchPhone width={height / 2} glow={1 - dark} />
      </div>
    );
  return <DeviceArt model={kind} height={height} screen={screen} t={t} dark={dark} accent={accent} />;
};
