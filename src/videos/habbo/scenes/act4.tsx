import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { G, INKLINE, Scene, clamp01, drop, easeIn, easeInOut, easeOut, mixHex, pop, ramp, rand, shade } from "../../../pixel/engine";
import { bed, chair, coin, crate, cross, desk, die, lamp, monitor, plant, pokerTable, priceTag, rareLamp, sofa, table, throne, tick, tv, type Piece } from "../../../pixel/furni";
import { along, chat, crowd, night, put, room, tower, wallSign, wander } from "../../../pixel/hotel";
import { guest, person, type Look } from "../../../pixel/people";
import { Card } from "../../../pixel/Stage";
import { Acquisition } from "../../../templates/Acquisition";
import { BarLineChart } from "../../../templates/BarLineChart";
import { CellTower } from "../../../templates/CellTower";
import { MoneyPile } from "../../../templates/MoneyPile";
import { PeopleSwarm } from "../../../templates/PeopleSwarm";
import { PointMap } from "../../../templates/PointMap";
import { C } from "../../../theme";
import { big, confetti, dropIn, label, popAt, px, type Shot } from "../px";
import { plaza, SUIT } from "./act1";
import { BOSS } from "./act3";

/* ---------- fall ---------- */
const s57: Shot = (c) => (
  <PointMap center={[-14, 26]} scale={360} pinScale={1.5} eyebrow="Voices back, 2012"
    points={[
      ...([[26, 63], [-4, 40], [-52, -11], [-1.5, 53], [-98, 39], [134, -25]] as const).map(([lon, lat], i) => ({ lon, lat, at: 0.2 + i * 0.5, color: C.fog })),
      { lon: 26, lat: 63, country: "Finland", label: "25 June", at: c.w("Finland,") - 0.1, color: C.verdigris, dx: 56, dy: -110 },
      { lon: -4, lat: 40, country: "Spain", at: c.w("Spain") - 0.1, color: C.verdigris },
      { lon: -52, lat: -11, country: "Brazil", label: "25 June", at: c.w("Brazil") - 0.1, color: C.verdigris, dx: 60, dy: -80 },
      { lon: -1.5, lat: 53, country: "United Kingdom", label: "July, with limits", at: c.w("English") - 0.1, dx: -450, dy: -100 },
      { lon: -98, lat: 39, country: "United States of America", at: c.w("hotel") + 0.1 },
      { lon: 134, lat: -25, country: "Australia", at: c.w("followed") + 0.1 },
    ]} />
);

const s58 = px((g, t, c) => {
  g.origin(150, 150); g.tile(-2.6, -2.6, 6.4, 6.4, "#3a4654");
  const s = new Scene(); s.add(0.4, () => table(g, 0.1, 0.8, 0)); const ok = c.w("behave.") - 0.1;
  put(g, s, { x: 0.6, y: 0.4 }, guest(3, { hat: undefined }), { dir: "se", pose: t > ok ? "wave" : "stand", bubble: t > ok ? { text: "hi!", k: 2, pop: pop(t, ok) } : { text: "...", fill: "#7c8590", pop: 1 } }); s.flush();
  const y0 = 28 + (1 - easeOut(ramp(t, 0, 0.4))) * 260; g.card(262, y0, 196, 214, "#efeae0"); g.rect(263, y0 + 1, 194, 20, "#3c9a8f"); g.text("QUIZ", 360, y0 + 7, "#efeae0", 1, "c");
  ["Be kind", "Share nothing", "Report trouble", "Stay safe"].forEach((q, i) => { const y = y0 + 40 + i * 42, a = c.w("could") + i * 0.62; g.card(276, y, 24, 24, "#ffffff"); g.text(q, 312, y + 8, "#20262e", 1); if (t > a) tick(g, 288, y + 11, 8 * Math.min(1, pop(t, a)), "#3c9a8f", 4); });
}, undefined, "#1c232d", 4);

const s59: Shot = (c) => <PeopleSwarm value={9} from={0} max={9} suffix=" million" label="visitors a month" eyebrow="Before the scandal" count={180} at={0.2} dur={c.w("nine") - 0.2} steps={[{ value: 4, label: "by November 2012" }]} beats={[c.w("November,") - 0.1]} />;

const s60 = px((g, t, c) => {
  const cut = c.w("sixty") - 0.2;
  g.rect(0, 0, 640, 360, "#242b35"); g.origin(0, 0);
  for (let i = 0; i < 90; i++) {
    const r = Math.floor(i / 15), x = 40 + (i % 15) * 40, y = 74 + r * 54, k = i >= 30, d = clamp01((t - cut - ((i - 30) % 15) * 0.035 - (r - 2) * 0.1) * 3);
    g.rect(x - 16, y + 2, 32, 1, "#323b48"); if (k && d > 0) { g.alpha(1 - 0.85 * d, () => person(g, x, y, { look: guest(i + 800, { hat: undefined }), pose: "sad", shadow: false })); g.alpha(d, () => cross(g, x, y - 22, 7, 1, "#c2523c", 2)); }
    else person(g, x, y, { look: guest(i + 800, { hat: undefined }), pose: Math.sin(t * 1.1 + i * 2.3) > 0.8 ? "wave" : "stand", dir: i % 2 ? "se" : "sw", shadow: false });
  }
}, (c) => <Card at={c.w("sixty") - 0.1} x={560} y={430} size={96} accent={C.brick} sub="jobs at risk">Up to 60 of 90</Card>);

const s61 = px((g, t) => {
  night(g, 13, "#181e29"); g.origin(330, 190); plaza(g, "#2a313c"); tower(g, 0, 0, { floors: 4, sign: "HOTEL", dim: 0.45, lit: (i) => (rand(i, 7) > 0.55 ? 1 : 0.05) });
  const s = new Scene(); put(g, s, along(t, [[2.5, 5.2], [2.5, 7], [14, 7]], 3.6), BOSS, { item: "box" });
  for (let i = 0; i < 3; i++) put(g, s, { x: 0.4 - i * 1.2, y: 7.4 + i * 0.4 }, guest(i + 60), { dir: "ne", pose: "stand" }); s.flush();
});

const s62: Shot = (c) => <MoneyPile value={22} from={56} prefix="€" suffix=" million" mark="€" label="revenue, 2012" eyebrow="Two years earlier: €56 million" tone="loss" at={0.4} dur={c.w("22") + 0.3} steps={[{ value: 22, label: "revenue, 2012", tone: "loss" }]} beats={[c.w("earlier,")]} />;
const s63: Shot = (c) => <CellTower name="Elisa" sub="Finnish phone company" eyebrow="February 2013" at={c.w("Finnish")} accent={C.verdigris} />;

const s64 = px((g, t, c) => {
  g.origin(240, 98); room(g, 8, 8, { wall: "#7a2f3a", floor: "#3f6a55", floor2: "#38604c", stripe: true, windows: 0 }); wallSign(g, 2.6, 60, "CASINO", "#e8a33d", "#20262e", 2);
  const s = new Scene(), ban = c.w("banned") - 0.1;
  s.add(8, () => {
    pokerTable(g, 2.6, 3.2);
    for (let i = 0; i < 3; i++) { const u = ((t * 0.6 + i * 0.21) % 1.0), rolling = t < ban && u < 0.5; const f = rolling ? Math.floor(t * 9 + i * 2) % 6 + 1 : (Math.floor(t * 0.6 + i * 0.21) * 5 + i * 3) % 6 + 1; die(g, 3 + i * 0.6, 3.7 + (i % 2) * 0.3, 20 + (rolling ? Math.sin(u * 2 * Math.PI) * 16 : 0), f); }
  });
  const L: [number, number][] = [[2, 3.8], [3.4, 2.7], [4.9, 2.7], [5.6, 4], [3.2, 5.5], [4.6, 5.5]];
  L.forEach(([x, y], i) => put(g, s, { x, y }, guest(i + 830), { dir: y < 3 ? "sw" : x < 3 ? "se" : x > 5 ? "nw" : "ne", pose: t > ban ? "sad" : Math.sin(t * 2 + i * 2) > 0.5 ? "wave" : "stand" }));
  // furniture staked round the table
  ([[chair, 0.5, 1.4, "#e8a33d"], [throne, 6.6, 5.4, "#e8a33d"], [sofa, 0.6, 6.4, "#8e7cc3"], [lamp, 6.8, 2.2, "#3c9a8f"], [chair, 5.4, 6.9, "#d06a8c"]] as [Piece, number, number, string][]).forEach(([f, x, y, col], i) => { const at = c.w("betting") - 0.4 + i * 0.24; dropIn(g, s, t, at, f, x, y, col, { price: "BET", keep: t < ban }); });
  s.flush();
  if (t > ban) { g.alpha(0.45 * ramp(t, ban, 0.4), () => g.rect(0, 0, 480, 270, "#12161c")); popAt(g, 240, 140, t, ban, () => { g.disc(0, 0, 58, INKLINE); g.disc(0, 0, 55, "#c2523c"); g.disc(0, 0, 41, "#efeae0"); big(g, 0, 2, 2, () => { g.origin(-0, -5); die(g, -0.25, -0.25, 0, 5); }); for (let i = 0; i < 12; i++) g.line(-34 + i, -36 - i + 12, 24 + i, 34 - i, "#c2523c", 2); }); }
}, (c) => <Card at={c.w("April") - 0.1} until={c.w("banned") - 0.3} size={60} eyebrow="April 2014">Complaints: teaching teens to gamble</Card>, "#1d1416", 4);

const s65 = px((g, t, c) => {
  g.origin(240, 98); room(g, 8, 8, { wall: "#5a6472", floor: "#8a6a4a", door: true, windows: 2 });
  const s = new Scene(), p = easeInOut(ramp(t, c.w("price") - 0.2, 1.9)), out = c.w("some") - 0.2;
  s.add(4, () => throne(g, 2.2, 1.6)); s.add(6.4, () => rareLamp(g, 4.6, 1.2, 0, t)); s.add(8.2, () => throne(g, 5.8, 2.4, 0, "#8e7cc3"));
  [[2.7, 2.1, 58, 250], [5.1, 1.7, 68, 180], [6.3, 2.9, 58, 300]].forEach(([x, y, z, v]) => s.add(30, () => { const q = g.iso(x, y, z); priceTag(g, q[0], q[1] + p * 8, "€".repeat(Math.max(1, Math.round((v / 60) * (1 - 0.72 * p)))), mixHex("#e8a33d", "#c2523c", p), 2); }));
  for (let i = 0; i < 5; i++) { const st = out + i * 0.3, x = 2 + i * 1.1, y = 5.6 + (i % 2) * 0.8; put(g, s, t < st ? { x, y } : along(t, [[x, y], [x, 4], [0.4, 4]], 2.6, 0, st), guest(i + 850, { hat: i === 1 ? "crown" : undefined }), { dir: t < st ? "ne" : undefined, item: "case", pose: t < st ? "sad" : undefined }); }
  s.flush();
  for (let k = 0; k < 3; k++) { const u = (t * 0.8 + k / 3) % 1; const q = g.iso(2.7 + k * 1.8, 2.4, 20); g.alpha(1 - u, () => { g.rect(q[0] + 26, q[1] - 60 + u * 30, 4, 10, "#c2523c"); g.poly([[q[0] + 22, q[1] - 51 + u * 30], [q[0] + 34, q[1] - 51 + u * 30], [q[0] + 28, q[1] - 44 + u * 30]], "#c2523c"); }); }
}, undefined, "#1a1f26", 4);

const s66: Shot = (c) => <Acquisition mode="split" from="Elisa" to="Azerion" piece="51%" price="€3 million" caption="Azerion takes 51%" eyebrow="2018" at={c.w("took") - 0.5} />;

const s67 = px((g, t, c) => {
  g.rect(0, 0, 640, 360, "#171c24"); g.rect(0, 306, 640, 54, "#2a313b"); g.rect(0, 306, 640, 3, "#3a4250");
  // one coin = €1 million. 65 for the whole company in 2005; 3 for 51 per cent in 2018
  for (let i = 0; i < 65; i++) { const a = c.w("investors") - 0.6 + i * 0.035, z = drop(t, a, 260, 0.35); if (z === null) continue; coin(g, 300 + (i % 5) * 30, 296 - Math.floor(i / 5) * 17 - z, 10); g.rect(295 + (i % 5) * 30, 303 - Math.floor(i / 5) * 17 - z, 10, 2, "#b9782a"); }
  for (let i = 0; i < 3; i++) coin(g, 90 + i * 30, 296 , 10, "#c2523c");
  person(g, 220, 318, { look: SUIT, dir: "se", pose: t > c.w("65") ? "wave" : "stand" });
  label(g, 120, 334, "2018: 51%", 2); label(g, 372, 334, "2005: ALL OF IT", 2);
}, (c) => <><Card at={0.05} x={190} y={690} size={56} accent={C.brick}>€3 million</Card><Card at={c.w("65") - 0.1} x={1370} y={300} size={72}>€65 million</Card></>);

const s68 = px((g, t, c) => {
  const a = c.w("floor") + 0.2, off = c.w("switched") - 0.1;
  g.origin(240, 98);
  room(g, 8, 8, { wall: mixHex("#8e7cc3", "#3a4250", ramp(t, off, 0.4)), floor: "#1a1f26", floor2: "#151a20" });
  const s = new Scene(), order = (x: number, y: number) => (rand(x * 9 + y, 5) * 0.75 + (x + y) / 60);
  const flash = c.w("Flash.") - 0.2;
  for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) {
    const early = (x * 5 + y * 3) % 13 === 0, st = early ? a + order(x, y) : off + order(x, y) * 1.4, u = t - st;
    if (u > 1.1) continue; const z = u > 0 ? -u * u * 330 : 0;
    g.alpha(u > 0.5 ? 1 - (u - 0.5) / 0.6 : 1, () => { const q = g.iso(x, y, z); void q; g.tile(x, y, 1, 1, (x + y) % 2 ? "#c9a06a" : "#b98a5a", z); if (t > flash && t < st + 0.2) { const p = g.iso(x + 0.5, y + 0.5, z); if ((x + y) % 2 === 0) g.rect(p[0] - 3, p[1] - 1, 6, 2, "#c2523c"); } if (u > 0) { g.poly([g.iso(x, y + 1, z), g.iso(x + 1, y + 1, z), g.iso(x + 1, y + 1, z - 6), g.iso(x, y + 1, z - 6)], "#7a5836"); } });
  }
  ([[sofa, 1, 0.8, "#3c9a8f"], [throne, 5.2, 0.8, "#e8a33d"], [plant, 0.4, 5.4, "#6a9a55"], [bed, 5.6, 4.6, "#4f7cac"]] as [Piece, number, number, string][]).forEach(([f, x, y, col], i) => { const u = t - off - 0.5 - i * 0.2; if (u < 1) s.add(x + y + 1, () => g.alpha(u > 0.4 ? 1 - (u - 0.4) / 0.6 : 1, () => f(g, x, y, u > 0 ? -u * u * 300 : 0, col))); });
  for (let i = 0; i < 4; i++) { const u = t - off - 0.8 - i * 0.22, m = wander(i + 860, Math.min(t, off), 6, 6, 1.4); if (u < 0.9) put(g, s, { ...m, x: m.x + 1, y: m.y + 1, pose: t > off ? "wave" : m.pose }, guest(i + 860), { z: u > 0 ? -u * u * 330 : 0, a: u > 0.3 ? 1 - (u - 0.3) / 0.6 : 1, shadow: u <= 0, bubble: t > off && u < 0.2 ? { text: "!", k: 2 } : undefined }); }
  s.flush();
  if (t > flash) { const p = pop(t, flash), dead = t > off; big(g, 412, 214, p, () => { g.card(-46, -20, 92, 40, dead ? "#3a4250" : "#c2523c"); g.text("FLASH", 0, -13, "#efeae0", 2, "c"); g.text(dead ? "OFF" : "ON", 0, 6, dead ? "#e07058" : "#ffe0a0", 1, "c"); }); }
}, (c) => <Card at={c.w("end") - 0.1} size={76} accent={C.brick} sub="Adobe ends Flash">End of 2020</Card>, "#0f1318", 4);

const s69 = px((g, t, c) => {
  g.origin(240, 98); const tr = c.w("Two") - 0.4;
  room(g, 8, 8, { wall: "#7c8590", floor: "#59636f" });
  // half the walls still bare studs
  for (let i = 0; i < 8; i += 1) { const a = g.iso(i + 0.5, 0, 92), b = g.iso(i + 0.5, 0, 0); if (i > 3) { g.poly([g.iso(i, 0, 92), g.iso(i + 1, 0, 92), g.iso(i + 1, 0, 0), g.iso(i, 0, 0)], "#1a1f26"); g.rect(a[0] - 2, a[1], 4, b[1] - a[1], "#c9a06a"); } }
  { const a = g.iso(4, 0, 46), b = g.iso(8, 0, 46); g.line(a[0], a[1], b[0], b[1], "#c9a06a", 4); }
  const s = new Scene();
  s.add(2, () => crate(g, 6.4, 0.6)); s.add(2.4, () => crate(g, 6.4, 0.6, 18)); s.add(3, () => { const p = g.iso(1.4, 0.8); g.line(p[0] - 10, p[1], p[0] - 2, p[1] - 70, "#c9a06a", 3); g.line(p[0] + 8, p[1] + 4, p[0] + 16, p[1] - 66, "#c9a06a", 3); for (let i = 0; i < 6; i++) g.line(p[0] - 8 + i * 1.2, p[1] - 6 - i * 11, p[0] + 10 + i * 1.2, p[1] - 2 - i * 11, "#e0bf8a", 2); });
  s.add(8, () => { const p = g.iso(7.2, 3.4); g.poly([[p[0] - 12, p[1]], [p[0] + 12, p[1]], [p[0], p[1] - 24]], INKLINE); g.poly([[p[0] - 10, p[1] - 1], [p[0] + 10, p[1] - 1], [p[0], p[1] - 22]], "#e8a33d"); g.rect(p[0] - 1, p[1] - 15, 2, 7, "#20262e"); g.rect(p[0] - 1, p[1] - 6, 2, 2, "#20262e"); });
  if (t < tr) for (let i = 0; i < 4; i++) put(g, s, wander(i + 870, t, 8, 8), guest(i + 870), { bubble: t > 1.4 + i * 0.3 ? { text: ["?", "where?", "hm", "?"][i], pop: pop(t, 1.4 + i * 0.3) } : undefined });
  else {
    const no = c.w("longer") - 0.2, A = g.iso(2.6, 4), B = g.iso(5.4, 4);
    put(g, s, { x: 2.2, y: 4 }, guest(3), { dir: "se", pose: t > no + 0.6 ? "sad" : "hold" }); put(g, s, { x: 5.8, y: 4 }, guest(61), { dir: "nw", pose: t > no + 0.6 ? "sad" : "hold" });
    s.flush(); const u = Math.sin(clamp01((t - tr) / (no - tr + 0.2)) * Math.PI) * 0.4;
    g.ctx.save(); const sx = A[0] + 14 + (B[0] - A[0] - 40) * u, sy = A[1] - 26 + (B[1] - A[1]) * u; g.ctx.translate(sx, sy); g.ctx.scale(0.8, 0.8); g.origin(0, 0); chair(g, -0.5, -0.5, 0, "#e8a33d"); g.ctx.restore(); g.origin(240, 98);
    const tx = B[0] - 16 - (B[0] - A[0] - 40) * u, ty = B[1] - 26 - (B[1] - A[1]) * u; g.ctx.save(); g.ctx.translate(tx, ty); g.ctx.scale(0.7, 0.7); g.origin(0, 0); lamp(g, -0.5, -0.5, 0, "#3c9a8f"); g.ctx.restore(); g.origin(240, 98);
    const M = g.iso(4, 4); cross(g, M[0], M[1] - 34, 34, clamp01((t - no) * 3), "#c2523c", 9);
  }
  s.flush();
}, undefined, "#14181e", 4);

const placard = (g: G, x: number, y: number, s: string, c: string) => { const w = g.textW(s) + 12; g.rect(x - 1, y, 3, 34, "#8f5a3a"); g.card(x - w / 2, y - 18, w, 19, c); g.text(s, x, y - 13, "#20262e", 1, "c"); };
const s70 = px((g, t, c) => {
  const dl = c.w("Within") - 0.2;
  if (t < dl) {
    night(g, 14, "#1d2738"); g.origin(400, 190); plaza(g, "#343c48"); tower(g, 0, 0, { floors: 5, sign: "HOTEL", dim: 0.3, lit: (i) => (rand(i, 9) > 0.5 ? 1 : 0.1) });
    const s = new Scene(), sl = c.w("Save") - 0.4;
    for (let i = 0; i < 30; i++) { const m = along(t, [[-6 - (i % 10) * 0.4, 6.8 + Math.floor(i / 10) * 1.7], [-3 + (i % 10) * 1.25, 6.8 + Math.floor(i / 10) * 1.7]], 7, 0, i * 0.03 - 0.3); const hop = Math.abs(Math.sin(t * 4 + i * 1.3)) * 4; const sign = i % 3 === 0; put(g, s, m, guest(i + 880), { z: m.pose === "stand" ? hop : 0, dir: "ne", pose: m.pose === "stand" ? (sign ? "wave" : "dance") : "walk", f: Math.floor(t * 4 + i) }); if (sign) s.add(m.x + m.y + 0.05, () => { const p = g.iso(m.x, m.y); placard(g, p[0] + 4, p[1] - 62 - hop, t > sl ? "SAVE HABBO" : ["NO!", "WHY?", "BRING IT BACK"][Math.floor(i / 3) % 3], ["#efeae0", "#e8a33d", "#9fd8d0"][Math.floor(i / 3) % 3]); }); else if (t > c.w("shout.") - 0.2 && i % 4 === 1) s.add(60, () => { const p = g.iso(m.x, m.y); g.bubble(p[0], p[1] - 50, { text: "!!", pop: pop(t, c.w("shout.") - 0.2 + (i % 5) * 0.08) }); }); }
    s.flush(); return;
  }
  g.rect(0, 0, 640, 360, "#2a313b"); g.rect(0, 300, 640, 60, "#6b4f3a"); g.rect(0, 298, 640, 4, "#2a2430");
  const done = c.w("download.") - 0.3, p = ramp(t, dl + 0.4, done - dl - 0.4);
  monitor(g, 320, 32, 330, 216, (q, x, y, w, h) => {
    q.rect(x, y, w, h, "#141b27");
    q.origin(x + w / 2, y + 74); q.ctx.save(); q.ctx.beginPath(); q.ctx.rect(x, y + h - h * easeInOut(p), w, h); q.ctx.clip(); room(q, 6, 6, { wall: "#4f7cac", floor: "#c9a06a", h: 62, windows: 2 }); const s = new Scene(); s.add(2, () => sofa(q, 1, 0.4)); s.add(6, () => plant(q, 5, 0.2)); for (let i = 0; i < 5; i++) { const pc = t > done ? 1 : 0; put(q, s, wander(i + 40, t, 6, 6), guest(i + 900), { bubble: pc && i % 2 === 0 ? { text: "yes!", pop: pop(t, done + i * 0.05) } : undefined }); } s.flush(); q.ctx.restore();
    q.card(x + 50, y + h - 26, w - 100, 16, "#efeae0"); q.rect(x + 53, y + h - 23, (w - 106) * p, 10, "#3c9a8f");
  });
});

const ROWS = [{ x: 2005, m: 3 }, { x: 2007, m: 7.5 }, { x: 2008, m: 11.5 }, { x: 2011, m: 13 }, { x: 2012, m: 9, label: "2012" }, { x: 2012.85, m: 4, label: " " }, { x: 2021, m: 0.8 }];
const s71: Shot = (c) => (
  <BarLineChart title="Habbo: visitors a month (millions)" rows={ROWS} series={[{ key: "m", label: "Visitors", color: C.amber }]} xDomain={[2005, 2021]} yMax={15} yStep={5} ySuffix="m" drawTo={2021} drawAt={0.2} drawDur={3.4} focus="m"
    callouts={[{ x: 2011, key: "m", title: "13 million", sub: "2011", at: c.w("Ten"), side: "above" }, { x: 2021, key: "m", title: "800,000", sub: "2021", at: 3.4, side: "above", dx: -120 }]}
    source="Company figures as reported: Sulake, Channel 4 News, Azerion" />
);

/* ---------- aftermath ---------- */
const s72 = px((g, t) => {
  night(g, 15, "#121823"); g.origin(330, 205); plaza(g, "#222933"); tower(g, 0, 0, { floors: 6, sign: "HOTEL", dim: 0.55, lit: (i) => (i % 9 === 4 ? clamp01((t - 0.3 - (i % 7) * 0.35) * 3) : 0.03) });
  const s = new Scene(); for (let i = 0; i < 4; i++) put(g, s, along(t, [[-3 - i * 1.5, 7 + i * 0.4], [2.5, 7 + i * 0.4], [2.5, 5.4]], 2.2, 0, i * 0.2 - 0.6), guest(i + 910)); s.flush();
});

const s73 = px((g, t, c) => {
  const q0 = c.w("On") - 0.3, ad = c.w("Adults") - 0.2, or = c.w("copy") - 0.2;
  if (t < q0) {
    g.origin(240, 98); room(g, 8, 8, { wall: mixHex("#4f7cac", "#c98a5c", ramp(t, or, 0.8)), floor: "#c9a06a", door: true, windows: 3 }); if (t > 0.6) wallSign(g, 3.1, 72, "ORIGINS", "#e8a33d", "#20262e", 1);
    const s = new Scene();
    ([[sofa, 1, 0.6, "#3c9a8f"], [lamp, 3.4, 0.3, "#e8a33d"], [tv, 6.4, 0.8, "#5a6472"], [chair, 0.8, 6, "#c2523c"], [table, 3.6, 3.4, "#8f5a3a"], [plant, 6.8, 6.6, "#6a9a55"]] as [Piece, number, number, string][]).forEach(([f, x, y, col], i) => dropIn(g, s, t, 0.9 + i * 0.45, f, x, y, col));
    for (let i = 0; i < 9; i++) if (t > 3.4 + i * 0.3) put(g, s, (() => { const st = 3.4 + i * 0.3, m = wander(i + 920, t, 8, 7.6), k = clamp01((t - st) / 0.4); return { ...m, x: Math.max(1, m.x) * k + 0.5 * (1 - k) }; })(), guest(i + 920, { tall: 3, beard: i % 3 === 0 }), { bubble: chat(i, t, 3) > 0 && t < ad ? { pop: chat(i, t, 3), lines: 1 } : undefined });
    s.flush();
    popAt(g, 100, 78, t, ad, () => { g.disc(0, 0, 32, INKLINE); g.disc(0, 0, 30, "#c2523c"); g.disc(0, 0, 23, "#efeae0"); g.text("18+", 1, -6, "#20262e", 2, "c"); });
    return;
  }
  // a letterbox buried in sign-up emails
  g.rect(0, 0, 480, 270, "#222b36"); g.rect(0, 226, 480, 44, "#343f4c");
  const n = Math.floor((t - q0) * 34);
  g.card(196, 120, 88, 108, "#c2523c"); g.rect(208, 140, 64, 8, "#20262e"); g.text("SIGN-UPS", 240, 160, "#efeae0", 1, "c"); g.disc(240, 190, 13, "#efeae0"); const a = (t - q0) * 1.6; g.line(240, 190, 240 + Math.sin(a) * 10, 190 - Math.cos(a) * 10, "#c2523c", 2); g.line(240, 190, 240, 183, "#20262e", 2);
  for (let i = 0; i < n; i++) { const st = q0 + i / 34, u = clamp01((t - st) / 0.75), L = i % 2, tx = L ? 24 + rand(i, 1) * 160 : 298 + rand(i, 1) * 160, ty = 240 - Math.min(150, Math.floor(i / 14) * 11) * (1 - Math.abs(tx - 240) / 380) - rand(i, 2) * 14; const x = (L ? -30 : 510) + (tx - (L ? -30 : 510)) * u, y = 60 + rand(i, 4) * 40 + (ty - 60 - rand(i, 4) * 40) * u * u; g.card(x - 11, y - 7, 22, 14, ["#efeae0", "#d9d2c2", "#cfe6e0"][i % 3]); g.line(x - 9, y - 5, x, y + 2, "#7c8590"); g.line(x + 9, y - 5, x, y + 2, "#7c8590"); }
}, (c) => <Card at={c.w("June") - 0.1} until={c.w("Adults") - 0.5} size={58} eyebrow="June 2024">Habbo Hotel: Origins</Card>, "#1c232d", 4);

const s74 = px((g, t, c) => {
  g.origin(240, 98); room(g, 8, 8, { wall: "#8e7cc3", floor: "#8a6a4a", windows: 3 });
  const s = new Scene(), gr = c.w("grown") - 0.2; s.add(1.6, () => bed(g, 6.2, 0.4)); s.add(1, () => sofa(g, 1, 0.4, 0, "#c2523c")); s.add(12.6, () => plant(g, 0.2, 7));
  for (let i = 0; i < 5; i++) { const x = 1.8 + i * 1.1, y = 5.6 - i * 0.5, p = clamp01((t - gr - i * 0.12) * 4), base = guest(i + 930, { hat: undefined }); const L: Look = p < 1 ? { ...base, tall: -4 } : { ...base, tall: 5, beard: i % 2 === 0, glasses: i === 1, suit: i === 3 }; put(g, s, { x, y }, L, { dir: i % 2 ? "sw" : "se", pose: t > c.w("wanted") ? "wave" : "stand" }); if (p > 0 && p < 1) s.add(50, () => { const q = g.iso(x, y); for (let k = 0; k < 8; k++) g.rect(q[0] + Math.cos(k * 0.8) * 26 * p, q[1] - 26 + Math.sin(k * 0.8) * 30 * p, 4, 4, "#fff0c0"); }); }
  s.flush();
}, undefined, "#1c1a2a", 4);

const s75 = px((g, t, c) => {
  g.origin(240, 98); room(g, 8, 8, { wall: "#3c9a8f", floor: "#c9a06a", door: true, stripe: true });
  for (let i = 0; i < 9; i++) { const q = g.iso(i * 0.9 + 0.3, 0, 82 - Math.sin((i % 3) * 1.57) * 6); g.poly([[q[0], q[1]], [q[0] + 12, q[1] + 6], [q[0] + 5, q[1] + 16]], ["#e8a33d", "#c2523c", "#efeae0"][i % 3]); }
  const s = new Scene(), cake = c.w("turned") - 0.6, many = c.w("hundreds") - 0.3;
  s.add(7.8, () => { table(g, 3, 3.4, 0); const z = drop(t, cake, 200); if (z !== null) { g.box(3.1, 3.45, 17 + z, 1.05, 0.8, 14, "#d06a8c", INKLINE, "#efeae0"); g.box(3.3, 3.6, 31 + z, 0.7, 0.5, 10, "#efeae0", INKLINE, "#d06a8c"); const q = g.iso(3.65, 3.85, 41 + z); g.text("25", q[0], q[1] - 17, "#e8a33d", 2, "c"); g.rect(q[0] - 6, q[1] - 21, 2, 3, "#ffe7a8"); g.rect(q[0] + 5, q[1] - 21, 2, 3, "#ffe7a8"); } });
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; put(g, s, { x: 3.7 + Math.cos(a) * 1.9, y: 3.9 + Math.sin(a) * 1.9 }, guest(i + 940, { hat: "party", hatC: ["#e8a33d", "#c2523c", "#8e7cc3"][i % 3] }), { dir: Math.cos(a) > 0.2 ? "nw" : Math.sin(a) > 0.2 ? "ne" : "se", pose: t > cake + 0.5 ? "dance" : "stand", f: Math.floor(t * 3 + i) }); }
  for (let i = 0; i < 16; i++) if (t > many + i * 0.12) put(g, s, along(t, [[0.5, 4], [0.7 + (i % 8) * 0.9, 4 + (i < 8 ? 3.5 : -3.2)]], 4, 0, many + i * 0.12), guest(i + 960));
  s.flush(); confetti(g, t, c.w("twenty-five.") - 0.2, 60);
}, (c) => <Card at={c.w("August") - 0.1} until={c.w("hundreds") - 0.2} size={64} eyebrow="August 2025">Built to last months</Card>, "#122320", 4);

const s76 = px((g, t, c) => {
  night(g, 16, "#182131"); g.origin(330, 200); plaza(g, "#2b3340"); tower(g, 0, 0, { floors: 5, sign: "HOTEL", dim: 0.3, lit: (i) => (rand(i, 8) > 0.6 ? 1 : 0.08) });
  const s = new Scene(), z = drop(t, c.w("November") - 0.2, 220), sold = c.w("signed") - 0.1, b = c.w("buyer") - 0.4;
  if (z !== null) s.add(13, () => { const p = g.iso(5.4, 7.2, z); g.rect(p[0] - 2, p[1] - 84, 5, 84, INKLINE); g.rect(p[0] - 1, p[1] - 83, 3, 82, "#8f5a3a"); const sd = t > sold + 0.6; g.card(p[0] - 48, p[1] - 92, 96, 34, sd ? "#c2523c" : "#efeae0"); g.text(sd ? "DEAL" : "FOR SALE", p[0], p[1] - 83, sd ? "#efeae0" : "#20262e", 2, "c"); });
  put(g, s, along(t, [[-6, 7.6], [1.4, 7.6]], 4, 0, 0.6), SUIT, { dir: "se", pose: t > sold && t < b ? "wave" : undefined, item: t > sold ? undefined : "case" });
  if (t > b) { const m = along(t, [[16, 6], [8.4, 6]], 5, 0, b); s.add(m.x + m.y, () => { const p = g.iso(m.x, m.y); person(g, p[0], p[1], { look: { ...SUIT, skin: "#1d232c", hairC: "#1d232c", top: "#1d232c", legs: "#1d232c", tie: "#1d232c", hat: "fedora", hatC: "#1d232c", suit: false }, pose: m.pose, dir: "nw", f: t * 7 }); popAt(g, p[0], p[1] - 66, t, b + 0.7, () => g.text("?", 0, -12, "#e8a33d", 4, "c")); }); }
  s.flush();
}, (c) => <Card at={c.w("November") - 0.1} until={c.w("made") + 0.2} size={60} eyebrow="November 2026">A deal to sell</Card>);

const FUR: [Piece, number, number, string][] = [[sofa, 1, 0.8, "#3c9a8f"], [throne, 5, 0.8, "#e8a33d"], [lamp, 3.6, 0.4, "#e8a33d"], [plant, 0.2, 6, "#6a9a55"], [tv, 6.6, 3, "#5a6472"], [table, 3.2, 3.6, "#8f5a3a"], [chair, 1, 3.6, "#c2523c"], [bed, 6, 5, "#4f7cac"]];
const s77 = px((g, t, c) => {
  g.origin(240, 98); const f = c.w("But") - 0.1, k = c.w("They") - 0.2; room(g, 8, 8, { wall: "#c98a5c", floor: "#b98a5a", windows: 3 });
  const s = new Scene(); FUR.forEach(([p, x, y, col], i) => { const u = clamp01((t - f - i * 0.2) * 1.8); if (u < 1) { s.add(x + y + 1, () => g.alpha(1 - u, () => p(g, x, y, u * 26, col))); if (t < f) s.add(40, () => { const q = g.iso(x + 0.5, y + 0.5, 56); priceTag(g, q[0], q[1], ["€€", "€€€", "€", "€", "€€", "€", "€", "€€"][i]); }); } });
  for (let i = 0; i < 8; i++) { const pr = Math.floor(i / 2), cx = [2.2, 5.4, 2.6, 5.8][pr], cy = [2.4, 2.8, 5.8, 5.6][pr], x = cx + (i % 2 ? 0.65 : -0.65); const turn = Math.floor((t + pr * 0.6) * 0.9) % 2 === i % 2; put(g, s, { x, y: cy }, guest(i + 980), { dir: i % 2 ? "nw" : "se", bubble: t > k && turn ? { pop: 1, lines: 1 + (i % 2), w: 28 } : undefined }); }
  s.flush();
}, undefined, "#211a16", 4);

const EmptyRoom = px((g, t, c) => {
  g.origin(240, 98); const stop = c.w("stopped,") - 0.2, dark = c.w("empty") - 0.1; room(g, 8, 8, { wall: "#4f7cac", floor: "#c9a06a", door: true, windows: 3 });
  const s = new Scene(); FUR.forEach(([p, x, y, col], i) => { const z = i % 2 ? drop(t, -1) : drop(t, c.w("lot") - 0.4 + i * 0.12); if (z !== null) s.add(x + y + 1, () => p(g, x, y, z, col)); }); { const z = drop(t, c.w("well-decorated,") - 0.1); if (z !== null) s.add(12, () => rareLamp(g, 3.6, 6.4, z, t)); }
  for (let i = 0; i < 9; i++) { const st = 1.6 + i * 0.3, m0 = { x: 1.6 + (i % 3) * 1.8, y: 2.6 + Math.floor(i / 3) * 2 }; if (t < st) put(g, s, m0, guest(i + 990), { dir: i % 2 ? "sw" : "se", bubble: t < stop && chat(i, t, 2.2, 1.4) > 0 ? { pop: chat(i, t, 2.2, 1.4), lines: 1 } : undefined }); else { const m = along(t, [[m0.x, m0.y], [m0.x, 4], [0.1, 4]], 3, 0, st); const d = (Math.abs(m0.y - 4) + m0.x) / 3; if (t < st + d) put(g, s, m, guest(i + 990)); } }
  s.flush(); g.alpha(0.72 * ramp(t, dark, 1.6), () => g.rect(0, 0, 480, 270, "#0b0e14"));
}, undefined, "#141b27", 4);
const Closing: Shot = (c) => {
  const t = useCurrentFrame() / useVideoConfig().fps, at = 9.7;
  const o = interpolate(t, [at, at + 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <><EmptyRoom {...c} /><AbsoluteFill style={{ background: C.ink, opacity: o * 0.9 }} /><AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}><Img src={staticFile("brand/wordmark-on-ink.svg")} style={{ width: 860 }} /></AbsoluteFill></>;
};

export const ACT4: Record<string, Shot> = { s57, s58, s59, s60, s61, s62, s63, s64, s65, s66, s67, s68, s69, s70, s71, s72, s73, s74, s75, s76, s77, s78: Closing };
export { crowd, desk, shade, easeIn };
