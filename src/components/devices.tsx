import React from "react";
import { C } from "../theme";

/** Original flat illustration of a 2000s keyboard smartphone (no logos). */
export const KeyboardPhone: React.FC<{ width?: number; glow?: number; screenText?: string }> = ({
  width = 420,
  glow = 0,
  screenText,
}) => {
  const keys: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++) {
    const n = r === 3 ? 7 : 10;
    for (let k = 0; k < n; k++) {
      const kw = r === 3 && k === 3 ? 66 : 26;
      const x = 40 + (r === 3 ? (k > 3 ? k * 30.5 + 40 : k * 30.5) : k * 30.5);
      keys.push(
        <rect key={`${r}-${k}`} x={x} y={392 + r * 34} width={kw} height={24} rx={9} fill="#3a414c" stroke="#0b0e12" strokeWidth={2} />,
      );
    }
  }
  return (
    <svg width={width} viewBox="0 0 380 560" style={{ filter: `drop-shadow(0 30px 40px rgba(0,0,0,.55))` }}>
      <rect x={10} y={10} width={360} height={540} rx={46} fill="#1c2027" stroke="#4a525e" strokeWidth={4} />
      <rect x={22} y={22} width={336} height={516} rx={38} fill="none" stroke="#2b313a" strokeWidth={2} />
      {/* screen */}
      <rect x={40} y={46} width={300} height={232} rx={10} fill="#0b0e12" />
      <rect x={48} y={54} width={284} height={216} rx={6} fill={`rgba(232,163,61,${0.12 + glow * 0.5})`} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={64} y={80 + i * 36} width={i % 2 ? 190 : 240} height={14} rx={7} fill={`rgba(233,228,218,${0.35 + glow * 0.4})`} />
      ))}
      {screenText ? (
        <text x={190} y={250} textAnchor="middle" fontFamily="IBM Plex Mono" fontSize={18} fill={C.paper}>
          {screenText}
        </text>
      ) : null}
      {/* nav row */}
      <rect x={40} y={298} width={300} height={70} rx={22} fill="#262b33" />
      <circle cx={190} cy={333} r={18} fill="#4a525e" stroke="#0b0e12" strokeWidth={2} />
      <rect x={70} y={322} width={60} height={22} rx={11} fill="#3a414c" />
      <rect x={250} y={322} width={60} height={22} rx={11} fill="#3a414c" />
      {keys}
    </svg>
  );
};

/** Original flat illustration of a 2007-era touchscreen phone (no logos). */
export const TouchPhone: React.FC<{ width?: number; glow?: number }> = ({ width = 300, glow = 1 }) => {
  const icons: React.ReactNode[] = [];
  const cols = [C.amber, C.verdigris, C.brick, "#5b8bd6", C.paper, "#9b7bd0"];
  for (let i = 0; i < 16; i++) {
    const r = Math.floor(i / 4);
    const c = i % 4;
    icons.push(<rect key={i} x={38 + c * 54} y={110 + r * 70} width={40} height={40} rx={10} fill={cols[(i * 7) % cols.length]} opacity={0.35 + glow * 0.6} />);
  }
  return (
    <svg width={width} viewBox="0 0 280 560" style={{ filter: `drop-shadow(0 30px 40px rgba(0,0,0,.55))` }}>
      <rect x={10} y={10} width={260} height={540} rx={44} fill="#c9ccd1" />
      <rect x={16} y={16} width={248} height={528} rx={40} fill="#14171c" />
      <rect x={30} y={84} width={220} height={380} rx={4} fill="#0d1420" />
      <rect x={110} y={46} width={60} height={8} rx={4} fill="#2b313a" />
      {icons}
      <circle cx={140} cy={505} r={22} fill="none" stroke="#3a414c" strokeWidth={3} />
      <rect x={131} y={496} width={18} height={18} rx={4} fill="none" stroke="#3a414c" strokeWidth={2} />
    </svg>
  );
};
