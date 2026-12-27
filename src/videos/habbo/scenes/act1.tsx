import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { G, INKLINE, Scene, clamp01, drop, easeInOut, easeOut, mixHex, pop, ramp, rand, shade, type Pt } from "../../../pixel/engine";
import { bar, bed, candle, chair, coin, crate, cross, handset, lamp, plant, bag, priceTag, rareLamp, sofa, speaker, table, throne, tv } from "../../../pixel/furni";
import { along, chat, crowd, night, put, room, tower, wallSign, wander } from "../../../pixel/hotel";
import { guest, HEAD, person, type Look } from "../../../pixel/people";
import { Card } from "../../../pixel/Stage";
import { Avatar2D } from "../../../templates/Avatar2D";
import { CalendarDate } from "../../../templates/CalendarDate";
import { MotionMap } from "../../../templates/MotionMap";
import { PointMap } from "../../../templates/PointMap";
import { C } from "../../../theme";
import { coinStream, dropIn, label, pad, px, type Shot } from "../px";

export const SUIT: Look = { skin: "#e0a878", hair: "short", hairC: "#3a2c22", top: "#3a4250", legs: "#2a313b", suit: true, tie: "#c2523c" };

/** Paved ground running back to a horizon just behind the origin */
export const plaza = (g: G, c = "#2b3340", back = 34) => {
  const y = g.oy - back;
  g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(0, y, 640, 360 - y); g.ctx.clip();
  g.rect(0, y, 640, 360 - y, c);
  for (let i = -20; i < 34; i++) { const a = g.iso(i, -20), b = g.iso(i, 34); g.line(a[0], a[1], b[0], b[1], shade(c, 1.07)); const p = g.iso(-20, i), q = g.iso(34, i); g.line(p[0], p[1], q[0], q[1], shade(c, 1.07)); }
  g.rect(0, y, 640, 2, shade(c, 0.7));
  g.ctx.restore();
};

/** Guests streaming to the hotel door from the front and the right */
const stream = (g: G, s: Scene, t: number, rate: number, seed = 0) => {
  const A: Pt[] = [[1.9, 15], [1.9, 5.4]], B: Pt[] = [[17, 6.4], [2.6, 6.4], [2.6, 5.4]], D: Pt[] = [[3.2, 16], [3.2, 5.4]], E: Pt[] = [[17, 7.6], [3.2, 7.6], [3.2, 5.4]];
  [A, B, D, E].forEach((path, k) => {
    const T = path.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0) / 3.1;
    for (let i = -20; i < 40; i++) {
      const st = i / rate + k * 0.13 + rand(i, k + 4) * 0.2;
      if (t < st || t > st + T) continue;
      const m = along(t, path, 3.1, 0, st);
      put(g, s, { ...m, pose: "walk", f: t * 9 + i }, guest(i * 7 + k * 3 + seed + 200), { a: Math.min(1, (st + T - t) * 5) });
    }
  });
};

const s01 = px((g, t) => {
  night(g, 1);
  g.origin(410, 205); plaza(g);
  tower(g, 0, 0, { floors: 6, sign: "HOTEL", lit: (i) => clamp01((t + 0.9 - rand(i, 2) * 4.4) * 4) });
  const s = new Scene(); stream(g, s, t, 1.7); s.flush();
}, (c) => <Card at={c.w("thirteen")} y={96} size={112} sub="guests a month, 2011">13 million</Card>);

const RAIN: [typeof chair, number, number, string, string][] = [
  [sofa, 1, 1, "#3c9a8f", "€€"], [throne, 5, 1, "#e8a33d", "€€€"], [chair, 3, 4, "#c2523c", "€"], [lamp, 7, 1, "#e8a33d", "€"], [plant, 0, 4, "#6a9a55", "€"], [tv, 3, 1, "#5a6472", "€€"], [bed, 6, 4, "#4f7cac", "€€"],
  [table, 1, 5, "#8f5a3a", "€"], [chair, 4, 6, "#8e7cc3", "€"], [sofa, 3, 2.6, "#c2523c", "€€"], [plant, 7, 7, "#6a9a55", "€"], [chair, 1, 3, "#e8a33d", "€"], [lamp, 0, 6, "#d06a8c", "€"], [crate, 5, 3, "#b58a55", "€"], [chair, 5, 5.6, "#3c9a8f", "€"],
];
const s02 = px((g, t) => {
  g.origin(250, 98); room(g, 8, 8, { wall: "#8e7cc3", floor: "#c9a06a", door: true, windows: 3 });
  const s = new Scene();
  RAIN.forEach(([f, x, y, col, p], i) => dropIn(g, s, t, -0.35 + i * 0.4, f, x, y, col, { price: p, d: f === sofa ? 1.5 : 0.9 }));
  s.flush();
  coinStream(g, t, 0, 6.6, [250, 200], [438, 215], 5, 60);
  const n = Math.min(26, Math.floor(t * 4.5)); for (let i = 0; i < n; i++) coin(g, 420 + (i % 4) * 14, 238 - Math.floor(i / 4) * 5, 6);
}, (c) => <Card at={c.w("56")} size={104} sub="in a year">€56 million</Card>, "#231f33", 4);

const s03 = px((g, t) => {
  const p = ramp(t, 0.4, 3);
  night(g, 1);
  g.origin(410, 205); plaza(g, mixHex("#2b3340", "#20262f", p));
  tower(g, 0, 0, { floors: 6, sign: "HOTEL", dim: p * 0.75, lit: (i) => (i % 19 === 4 ? 1 : 1 - clamp01((t - 0.3 - rand(i, 2) * 2.6) * 5)) });
  const s = new Scene();
  for (let i = 0; i < 46; i++) {
    const m = wander(i + 300, t, 13, 8, 2.2), gone = i % 16 === 3 ? 1 : 1 - clamp01((t - 0.3 - rand(i, 6) * 2.7) * 2.5);
    if (gone > 0) put(g, s, { ...m, x: m.x - 1.5, y: m.y + 5.8 }, guest(i + 400), { a: gone });
  }
  s.flush();
  const yr = 2011 + Math.round(easeInOut(ramp(t, 0.3, 2.3)) * 10);
  g.card(52, 250, 110, 52, "#efeae0"); g.rect(53, 251, 108, 12, "#c2523c"); g.text(String(yr), 107, 271, "#20262e", 4, "c");
  if (t < 2.8) for (const k of [0, 14]) for (let i = 0; i < 12; i++) g.rect(176 + k + i, 266 + i, 1, 24 - i * 2, "#e8a33d");
}, (c) => <Card at={c.w("eight")} y={96} size={112} accent={C.brick} sub="a month, 2021">800,000</Card>);

const s04 = px((g, t, c) => {
  night(g, 2, "#12171f");
  g.origin(340, 185); plaza(g, "#242b35");
  tower(g, 0, 0, { floors: 2, fh: 24, dx: 4, dy: 4, dim: 0.35, lit: (i) => (i % 5 === 1 ? 1 : 0.05) });
  const s = new Scene(), k = c.w("hands") - 0.3, p = easeInOut(ramp(t, k, 1.1));
  const L = along(t, [[-5, 6], [-0.6, 6]], 4), R = along(t, [[11, 6.2], [5.6, 6.2]], 4);
  put(g, s, L, SUIT, { dir: "se", item: p < 0.5 ? undefined : "case" });
  put(g, s, R, { ...SUIT, top: "#5b3b45", hair: "bob", hairC: "#8a5a30" }, { dir: t > 1.5 ? "nw" : R.dir, item: p < 0.5 ? "case" : undefined });
  s.flush();
  const a = g.iso(-0.2, 6), b = g.iso(5.2, 6.2), X = a[0] + (b[0] - a[0]) * p, Y = a[1] + (b[1] - a[1]) * p - 66 - Math.sin(p * Math.PI) * 24;
  if (t > 0.7) { g.disc(X, Y, 8, INKLINE); g.disc(X, Y, 7, "#e8a33d"); g.disc(X, Y, 3, "#242b35"); g.rect(X + 7, Y - 2, 22, 5, INKLINE); g.rect(X + 7, Y - 1, 21, 3, "#e8a33d"); g.rect(X + 20, Y + 2, 3, 5, "#e8a33d"); g.rect(X + 26, Y + 2, 2, 5, "#e8a33d"); }
  for (let i = 0; i < 3; i++) { const z = drop(t, c.w("three") + i * 0.28, 200); if (z !== null) { const q = g.iso(1.4 + i * 1.2, 7.4); bag(g, q[0], q[1] - z); } }
}, (c) => <Card at={c.w("three")} size={104} accent={C.brick} sub="for a controlling stake">€3 million</Card>);

const s05 = px((g, t) => {
  g.origin(240, 98); room(g, 8, 8, { wall: "#3a4a63", floor: "#6b5a48", door: true, windows: 3 });
  const s = new Scene();
  s.add(1.5, () => sofa(g, 1, 0.3, 0, "#3c6f6a")); s.add(6, () => lamp(g, 6, 0.2)); s.add(7.6, () => plant(g, 7, 6)); s.add(5, () => chair(g, 0.4, 6, 0, "#7a4a40"));
  s.flush();
  g.alpha(0.25 + 0.4 * ramp(t, 0.6, 2), () => g.rect(0, 0, 640, 360, "#0b0e13"));
  const m = along(t, [[0.8, 4], [4.2, 4], [4.2, 5.6]], 2.4);
  const [X, Y] = g.iso(m.x, m.y); g.alpha(0.16, () => g.disc(X, Y, 62, "#ffe0a0", 30));
  put(g, s, m, guest(7, { hat: undefined }), { pose: t > 2.6 ? "sad" : undefined, bubble: t > 1.9 ? { text: t > 2.9 ? "?" : "hello?", pop: pop(t, t > 2.9 ? 2.9 : 1.9), k: t > 2.9 ? 3 : 1 } : undefined }); s.flush();
}, undefined, "#0d1116", 4);

const s06: Shot = () => <MotionMap lon={25.5} lat={62.6} label="Finland" sub="1999" country="Finland" toScale={2500} fromCenter={[-10, 40]} zoomStart={0.1} zoomDur={1.8} />;

const s07: Shot = (c) => (
  <Avatar2D
    people={[
      { name: "Sampo Karjalainen", role: "Designer", skin: "#eec3a0", hair: "short", hairColour: "#6b4a30", suit: C.verdigris, tie: C.verdigris },
      { name: "Aapo Kyrölä", role: "Programmer", skin: "#f0c8a4", hair: "swept", hairColour: "#a8804a", suit: C.amber, tie: C.amber },
    ]}
    eyebrow="Helsinki, 1999" enterAt={0.1}
    steps={[{ spotlight: [0], says: "Draws it" }, { spotlight: [1], says: "Codes it" }, { spotlight: [1, 0], says: "For a friend's band" }]}
    beats={[c.w("designer."), c.w("wrote"), c.w("friend")]}
  />
);

const DISCO = ["#e8a33d", "#c2523c", "#3c9a8f", "#8e7cc3"];
const s08 = px((g, t, c) => {
  const b0 = c.w("room,") - 0.3;
  g.origin(240, 100);
  const s = new Scene();
  if (t < b0) {
    // the band asks for a nightclub, then a flat web page tries and fails
    room(g, 8, 8, { wall: "#2c2540", floor: "#3a3350", h: 92 });
    const L: [Look, "guitar" | "mic" | "sticks"][] = [[guest(31, { hat: "beanie" }), "guitar"], [guest(12), "mic"], [guest(45), "guitar"]];
    L.forEach(([l, it], i) => put(g, s, { x: 2 + i * 1.7, y: 4.4 - i * 0.6 }, l, { item: it, pose: "dance", f: Math.floor(t * 3 + i), dir: "sw" })); s.flush();
    const z = drop(t, c.w("Not") - 0.2, 260), out = ramp(t, c.w("nightclub.", 1) + 0.6, 0.35);
    if (z !== null) { const y = 44 - z + out * 330; g.card(110, y, 260, 176, "#e9e4da"); g.rect(111, y + 1, 258, 14, "#5a6472"); for (let i = 0; i < 3; i++) g.disc(120 + i * 9, y + 8, 2, ["#c2523c", "#e8a33d", "#3c9a8f"][i]); g.rect(150, y + 4, 180, 8, "#efeae0"); g.text("Mobiles", 126, y + 26, "#20262e", 3); for (let i = 0; i < 6; i++) g.rect(126, y + 62 + i * 12, 120 - (i % 3) * 20, 4, "#aab0b8"); g.rect(266, y + 62, 84, 64, "#c4bca9"); cross(g, 240, y + 92, 46, clamp01((t - c.w("nightclub.", 1)) * 3), "#c2523c", 8); }
    return;
  }
  const u = t - b0;
  // the room assembles tile by tile
  const full = u > 1.15;
  if (full) room(g, 8, 8, { wall: "#54407a", floor: "#6f5a86", stripe: true, door: true });
  else for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) { const p = pop(u, (x + y) * 0.05, 0.25); if (p > 0) g.box(x + (1 - p) / 2, y + (1 - p) / 2, -7, p, p, 7, (x + y) % 2 ? "#6f5a86" : "#645179", null); }
  if (full) {
    for (let x = 2; x < 7; x++) for (let y = 3; y < 8; y++) { const k = Math.floor(t * 1.4 + x + y) % 4; g.tile(x + 0.04, y + 0.04, 0.92, 0.92, shade(DISCO[k], 0.8)); }
    wallSign(g, 2.9, 56, "MOBILES", "#e8a33d", "#20262e", 2);
  }
  const zb = drop(t, c.w("bar") - 0.2, 140); if (zb !== null) s.add(3.2, () => bar(g, 1, 0.5, 3, zb));
  const zs = drop(t, c.w("bar") + 0.3, 140); if (zs !== null) { s.add(1, () => speaker(g, 7, 0.2, zs)); s.add(7.4, () => speaker(g, 0.2, 7, zs)); }
  const tv0 = c.w("visitor") - 0.2, dn = c.w("dance.") - 0.1, tk = c.w("talk") - 0.1;
  for (let i = 0; i < 13; i++) {
    const at = tv0 + i * 0.16; if (t < at) continue;
    const m = wander(i + 40, t, 8, 7.6), p = chat(i, t, 1.6, 1.2);
    put(g, s, { ...m, x: Math.max(1.6, m.x), y: Math.max(1.8, m.y) }, guest(i + 70), { a: ramp(t, at, 0.25), ...(t > dn ? { pose: "dance" as const, f: Math.floor(t * 4 + i) } : {}), bubble: t > tk && t < dn + 0.2 && i % 2 === 0 ? { pop: pop(t, tk), lines: 1, w: 24 } : p > 0 && t < tk - 2 ? { pop: p, lines: 1, w: 24 } : undefined });
  }
  s.flush();
}, undefined, "#15121f", 4);

const HEL: [number, number] = [25, 61.5];
const s09: Shot = (c) => (
  <PointMap
    hub={HEL} center={[-12, 28]} scale={330} pin="hotel" pinScale={1.25}
    points={[
      { lon: 25, lat: 61.5, country: "Finland", label: "Finnish only", at: 0.3, dx: 54, dy: -90 },
      { lon: -0.5, lat: 52, country: "United Kingdom", at: c.w("matter.") - 0.2, flow: 5, color: C.verdigris },
      { lon: -98, lat: 39, country: "United States of America", at: c.w("Strangers"), flow: 4, color: C.verdigris },
      { lon: -4, lat: 40, country: "Spain", at: c.w("other"), flow: 5, color: C.verdigris },
      { lon: 134, lat: -25, country: "Australia", at: c.w("countries"), flow: 3, color: C.verdigris },
      { lon: -52, lat: -11, country: "Brazil", label: "Brazil", at: c.w("crowd") - 0.1, flow: 11, dx: 40, dy: 20 },
    ]}
  />
);

const snowRoom = (g: G) => { g.origin(240, 74); room(g, 9, 9, { wall: "#8fb4c9", floor: "#e4ebef", floor2: "#d6e0e6", h: 60 }); };
const flake = (g: G, t: number) => { for (let i = 0; i < 70; i++) g.rect((rand(i, 7) * 480 + Math.sin(t + i) * 8) % 480, (rand(i, 8) * 270 + t * (18 + (i % 5) * 5)) % 270, 2, 2, "#f4f8fa"); };
const fort = (g: G, s: Scene) => { for (let i = 0; i < 3; i++) { s.add(1.6 + 2.2 + i * 0.9, () => g.box(1.7 + i * 0.85, 2.4, 0, 0.8, 0.5, 16, "#f4f8fa")); s.add(4.3 + i * 0.85 + 6, () => g.box(4.3 + i * 0.85, 6.1, 0, 0.8, 0.5, 16, "#f4f8fa")); } };
const s10 = px((g, t, c) => {
  snowRoom(g);
  const s = new Scene(); fort(g, s);
  const A = (i: number): Pt => [1.4 + i * 1.3, 1.3], B = (i: number): Pt => [4.2 + i * 1.3, 7.7];
  const pay = c.w("text");
  for (let i = 0; i < 3; i++) {
    const ca = (t + i * 0.45) % 1.35, cb = (t + 0.6 + i * 0.5) % 1.5;
    const boost = i === 1 && t > pay + 0.4;
    put(g, s, { x: A(i)[0], y: A(i)[1] }, guest(i + 11, { top: "#c2523c", hat: "beanie", hatC: "#c2523c" }), { dir: "sw", pose: ca < 0.4 ? "throw" : "stand", item: ca > 0.9 ? "snowball" : undefined });
    put(g, s, { x: B(i)[0], y: B(i)[1] }, guest(i + 24, { top: "#4f7cac", hat: "beanie", hatC: "#4f7cac" }), { dir: "ne", pose: cb < 0.4 ? "throw" : "stand" });
    const fly = (p: number, a: Pt, b: Pt, r: number) => { if (p > 0 && p < 1) s.add(50, () => { const x = a[0] + (b[0] - a[0]) * p, y = a[1] + (b[1] - a[1]) * p, q = g.iso(x, y); g.alpha(0.2, () => g.disc(q[0], q[1], r, "#000000", r / 2)); g.disc(q[0], q[1] - 34 - 50 * p * (1 - p) * 2, r + 1, INKLINE); g.disc(q[0], q[1] - 34 - 50 * p * (1 - p) * 2, r, boost && r > 5 ? "#e8a33d" : "#ffffff"); }); };
    fly((ca - 0.2) / 0.8, A(i), B((i + 1) % 3), boost ? 11 : 4); fly((cb - 0.2) / 0.8, B(i), A((i + 2) % 3), 4);
  }
  s.flush(); flake(g, t);
  const p = easeOut(ramp(t, c.w("pay") - 0.4, 0.4));
  if (p > 0) handset(g, 436, 370 - p * 180, (q, x, y) => { q.text("SMS", x + 4, y + 4, "#20262e", 1); q.text("POWER", x + 6, y + 18, "#20262e", 1); if (t > pay) q.text("Sent!", x + 6, y + 34, "#a8402c", 1); });
}, undefined, "#2a3a46", 4);

const s11 = px((g, t, c) => {
  snowRoom(g);
  const s = new Scene();
  const hit = 1.05, p = ramp(t, 0.35, hit - 0.35);
  put(g, s, { x: 1.6, y: 3 }, guest(12, { top: "#c2523c", hat: "crown" }), { dir: "se", pose: t < 0.6 ? "throw" : "wave" });
  const k = easeOut(ramp(t, hit, 0.4));
  put(g, s, { x: 5.6 + k * 0.8, y: 3.4 }, guest(25, { top: "#4f7cac", hat: undefined }), { dir: "nw", pose: "sad" });
  put(g, s, { x: 6.2, y: 6.6 }, guest(52), { dir: "nw", pose: "sad", bubble: { text: "unfair!", pop: pop(t, 1.5) } });
  s.flush();
  if (t < hit) { const x = 1.6 + 4 * p, q = g.iso(x, 3.1); g.disc(q[0], q[1] - 34 - 60 * p * (1 - p), 17, INKLINE); g.disc(q[0], q[1] - 34 - 60 * p * (1 - p), 16, "#ffffff"); }
  else for (let i = 0; i < 22; i++) { const q = g.iso(5.6, 3.4), a = i * 0.9, r = (t - hit) * (60 + (i % 5) * 26); const y = q[1] - 30 + Math.sin(a) * r * 0.6 + (t - hit) ** 2 * 130; if (y < q[1] + 20) g.rect(q[0] + Math.cos(a) * r, y, 5, 5, "#ffffff"); }
  { const q = g.iso(5.6 + k * 0.8, 3.4); if (t > hit) { g.disc(q[0] - 2, q[1] - 44, 9, "#ffffff", 5); } }
  flake(g, t);
  const b = easeOut(ramp(t, c.w("somebody") - 0.2, 1.7));
  if (b > 0) { const h = 40 + b * 205; g.card(14, -4, 118, h, "#efeae0"); g.text("PHONE BILL", 73, 6, "#a8402c", 1, "c"); for (let i = 0; i < Math.floor((h - 30) / 14); i++) { g.text("SMS", 24, 20 + i * 14, "#5a6472"); g.text("€", 122, 20 + i * 14, "#20262e", 1, "r"); } for (let i = 0; i < 15; i++) g.poly([[15 + i * 8, h - 5], [23 + i * 8, h - 5], [19 + i * 8, h + 2]], "#efeae0"); }
}, undefined, "#2a3a46", 4);

const s12 = px((g, t, c) => {
  g.rect(0, 0, 480, 270, "#1c232d"); g.rect(238, 0, 4, 270, "#11151b");
  const adv = c.w("advantage."), show = c.w("Sell");
  const s = new Scene();
  g.origin(118, 140);
  g.tile(-2.7, -2.7, 5.7, 5.7, t > show ? "#262c35" : "#3a4654");
  put(g, s, { x: 0, y: 0 }, guest(12, { top: "#c2523c", hat: "crown" }), { pose: Math.floor(t * 1.6) % 2 ? "throw" : "stand", dir: "se", item: Math.floor(t * 1.6) % 2 ? undefined : "snowball" });
  put(g, s, { x: 2.6, y: 0.3 }, guest(25), { pose: "sad", dir: "nw" }); s.flush();
  const u = (t % 1.25) / 0.6; if (u < 1 && t < adv) { const a = g.iso(0.3, 0), b = g.iso(2.5, 0.3); g.disc(a[0] + (b[0] - a[0]) * u, a[1] - 44 + (b[1] - a[1]) * u, 9, INKLINE); g.disc(a[0] + (b[0] - a[0]) * u, a[1] - 44 + (b[1] - a[1]) * u, 8, "#ffffff"); }
  cross(g, 118, 126, 70, clamp01((t - adv) * 2.6), "#c2523c", 12);
  if (t > adv + 0.4) g.alpha(0.45 * ramp(t, adv + 0.4, 0.4), () => g.rect(0, 0, 238, 270, "#12161c"));
  const on = ramp(t, show - 0.4, 0.4);
  g.origin(360, 134); g.alpha(0.3 + 0.7 * on, () => { g.tile(-2.7, -2.7, 5.7, 5.7, "#5b4a78"); });
  const z = drop(t, show, 220); if (z !== null) s.add(1, () => throne(g, -0.5, -0.5, z));
  [[2.6, 0.4], [1.8, 1.8], [0.3, 2.7], [-1, 3], [3, -1]].forEach(([x, y], i) => { const m = along(t, [[x + 4, y + (i % 2) * 2], [x, y]], 5, 0, c.w("way") - 0.8 + i * 0.1); if (t > c.w("way") - 0.8 + i * 0.1) put(g, s, m, guest(i + 90), { dir: x > y ? "nw" : "ne", pose: m.pose === "walk" ? "walk" : "wave", bubble: t > c.w("show") + i * 0.12 ? { text: ["wow", "!!", "nice", "wow", "!"][i], pop: pop(t, c.w("show") + i * 0.12) } : undefined }); });
  s.flush();
  if (z !== null && z < 1) { const q = g.iso(0.1, 0); for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 0.8; g.rect(q[0] + Math.cos(a) * 46, q[1] - 34 + Math.sin(a) * 26, 3, 3, "#fff0c0"); } }
}, undefined, "#1c232d", 4);

const Fuse: React.FC<{ from: number }> = ({ from }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const p = clamp01((t - from) / 5.4), x = 520 - p * 330, y = 200 + Math.sin(x / 48) * 26;
  const d = Array.from({ length: 60 }, (_, i) => { const X = 170 + (i / 59) * (x - 170); return `${i ? "L" : "M"}${X},${200 + Math.sin(X / 48) * 26}`; }).join(" ");
  return (
    <svg width={560} height={340} style={{ overflow: "visible" }}>
      <path d={d} stroke={C.ink} strokeWidth={18} fill="none" strokeLinecap="round" /><path d={d} stroke="#c9b48a" strokeWidth={11} fill="none" strokeDasharray="14 6" />
      <circle cx={110} cy={212} r={86} fill={C.ink} stroke={C.fog} strokeWidth={5} /><circle cx={82} cy={182} r={17} fill="#3a4250" /><rect x={160} y={182} width={26} height={36} fill={C.fog} />
      {t > from - 0.4 && p < 1 ? <g transform={`translate(${x},${y})`}>{Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + Math.floor(t * 6) * 0.4, r = 44 + ((i * 17) % 34); return <line key={i} x1={Math.cos(a) * 8} y1={Math.sin(a) * 8} x2={Math.cos(a) * r} y2={Math.sin(a) * r} stroke={i % 2 ? "#ffe7a8" : C.amber} strokeWidth={8} strokeLinecap="round" />; })}<circle r={62} fill={C.amber} opacity={0.28} /><circle r={18} fill="#fff3c8" /></g> : null}
    </svg>
  );
};
const s13: Shot = (c) => <CalendarDate year={2000} month={5} at={0.9} caption="Sulake" sub="Finnish for “fuse”" side={<Fuse from={c.w("they")} />} />;

const s14 = px((g, t) => {
  night(g, 4, "#16263a");
  g.origin(400, 190); plaza(g, "#30414a");
  tower(g, 0, 0, { floors: 3, wall: "#b0743c", glow: "#ffe0a0", lit: (i) => clamp01((t - rand(i, 5) * 1.6) * 5) });
  const s = new Scene();
  // fountain with a leaping goldfish
  s.add(12.5, () => { const [x, y] = g.iso(6.2, 8.2); g.disc(x, y, 62, INKLINE, 25); g.disc(x, y, 60, "#aab0b8", 24); g.disc(x, y - 3, 54, "#3f7f9a", 20); g.disc(x - 8, y - 6, 30, "#5b9cb5", 9); });
  for (let i = 0; i < 7; i++) put(g, s, along(t, [[2.4 + (i % 2) * 0.7, 12 + i * 1.3], [2.4 + (i % 2) * 0.7, 5.4]], 2.3), guest(i + 120));
  s.flush();
  const u = (t % 1.5) / 1.5, [fx, fy] = g.iso(6.2, 8.2), X = fx - 40 + u * 80, Y = fy - 8 - 90 * 4 * u * (1 - u) * 0.8, up = u < 0.5 ? -1 : 1;
  const c1 = "#e8882d"; g.poly([[X - 24, Y - 9 - up * 7], [X - 24, Y + 9 - up * 7], [X - 8, Y]], INKLINE); g.poly([[X - 22, Y - 7 - up * 7], [X - 22, Y + 7 - up * 7], [X - 8, Y]], "#e8a33d"); g.disc(X, Y, 13, INKLINE, 9); g.disc(X, Y, 12, c1, 8); g.disc(X + 1, Y + 3, 7, shade(c1, 1.4), 3); g.disc(X + 7, Y - 2, 2, "#ffffff"); g.rect(X + 7, Y - 2, 2, 2, "#20262e");
  g.disc(fx - 40, fy - 6, 6 + u * 16, "#9fd0e0", 2);
}, (c) => <Card at={c.w("Hotelli")} y={96} size={88} sub="August 2000">Hotelli Kultakala</Card>);

const s15 = px((g, t, c) => {
  g.origin(190, 98); room(g, 8, 8, { wall: "#c98a5c", floor: "#8a6a4a", door: true });
  const s = new Scene(), at = c.w("appeared");
  const m = along(t, [[0.8, 4], [3.4, 4]], 2.2);
  put(g, s, m, guest(3, { hat: undefined }), { item: t > 3 && t < at ? "phone" : undefined, dir: t > at ? "ne" : m.dir, pose: t > at + 0.5 ? "wave" : undefined, bubble: t > 1.6 && t < 3 ? { text: "...", pop: pop(t, 1.6) } : undefined });
  const zz = drop(t, at, 200); if (zz !== null) s.add(5.6, () => g.origin(190, 98) && big2(g, zz));
  s.flush();
  const p = easeOut(ramp(t, c.w("If") - 0.3, 0.45));
  if (p > 0) handset(g, 420, 380 - p * 220, (q, x, y) => { const s0 = "BUY CHAIR", n = Math.floor(ramp(t, c.w("wanted"), 1.4) * s0.length); q.text(s0.slice(0, Math.min(3, n)), x + 5, y + 6, "#20262e"); q.text(s0.slice(4, n), x + 5, y + 18, "#20262e"); if (t > c.w("message,") - 0.2) q.text("Sent!", x + 5, y + 36, "#a8402c"); });
  const f = (t - c.w("message,") + 0.1) / 0.8; if (f > 0 && f < 1) { const x = 395 - f * 170, y = 130 - Math.sin(f * Math.PI) * 60; g.card(x - 12, y - 8, 24, 16, "#efeae0"); g.line(x - 11, y - 7, x, y + 2, "#7c8590"); g.line(x + 10, y - 7, x, y + 2, "#7c8590"); }
}, undefined, "#1d1a1a", 4);
const big2 = (g: G, z: number) => chair(g, 4.6, 1.6, z);

const MON: [string, string][] = [["AUG", "2000"], ["SEP", "2000"], ["OCT", "2000"], ["NOV", "2000"], ["DEC", "2000"], ["JAN", "2001"]];
const s16 = px((g, t, c) => {
  night(g, 4, "#16263a"); g.origin(180, 200); plaza(g, "#30414a");
  const off = ramp(t, c.w("lucky.") - 0.2, 0.8);
  tower(g, 0, 0, { floors: 3, dx: 4, dy: 4, wall: "#b0743c", dim: 0.6 * off, lit: (i) => 1 - off * (i % 4 ? 1 : 0.4) });
  const s = new Scene(); for (let i = 0; i < 5; i++) put(g, s, along(t, [[2 + (i % 2) * 0.6, 5 + i * 0.9], [2 + (i % 2) * 0.6, 5.2], [8.5 + i, 5.2 + (i % 2)]], 1.8, 0.5), guest(i + 120)); s.flush();
  pad(g, 440, 96, 3, MON, Math.min(5, Math.max(0, (t - 0.7) * 1.35)));
}, (c) => <Card at={c.w("three")} x={1030} y={820} size={76} sub="if they were lucky">3 to 5 months</Card>);

export const ACT1: Record<string, Shot> = { s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13, s14, s15, s16 };
export { bed, candle, HEAD, label, person, rareLamp, crowd, priceTag };
