import { G, INKLINE, Scene, clamp01, drop, easeIn, easeInOut, easeOut, mixHex, pop, ramp, rand, shade } from "../../../pixel/engine";
import { bag, chair, coin, crate, cross, desk, lamp, monitor, padlock, plant, slab, sofa, tick } from "../../../pixel/furni";
import { along, crowd, night, put, room, tower, wallSign, wander } from "../../../pixel/hotel";
import { guest, person, type Look } from "../../../pixel/people";
import { Card } from "../../../pixel/Stage";
import { Avatar2D } from "../../../templates/Avatar2D";
import { CalendarDate } from "../../../templates/CalendarDate";
import { MoneyPile } from "../../../templates/MoneyPile";
import { C } from "../../../theme";
import { big, coinStream, confetti, label, pad, popAt, px, type Shot } from "../px";
import { plaza, SUIT } from "./act1";
import { cutaway } from "./act2";

/* ---------- peak ---------- */
const s34 = px((g, t, c) => {
  night(g, 8, "#1b2a44"); g.origin(320, 236); plaza(g, "#34404f", 40);
  const at = [c.w("Three"), c.w("Seven"), c.w("eleven") - 0.4], yr = [c.w("2005."), c.w("2007."), c.w("2008.")], fl = [2, 4, 6], X = [100, 300, 510];
  at.forEach((a, i) => {
    if (t < a - 0.3) return;
    const p = easeOut(ramp(t, a - 0.3, 1.1));
    g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(0, 0, 640, 312); g.ctx.clip();
    g.origin(X[i], 232 + (1 - p) * (fl[i] * 22 + 80));
    tower(g, 0, 0, { floors: fl[i], fh: 22, dx: 4, dy: 4, wall: ["#6b5a78", "#4f6a8c", "#a8683c"][i], lit: (k) => clamp01((t - a - rand(k, i + 3) * 1.2) * 5) });
    g.ctx.restore();
    const n = [5, 9, 16][i], s = new Scene(); g.origin(X[i], 232);
    for (let k = 0; k < n; k++) { const m = wander(k + i * 50 + 500, t, 6.5, 2.2, 2); if (t > a + 0.3 + k * 0.08) put(g, s, { ...m, y: m.y + 4.2, x: m.x - 1 }, guest(k + i * 40 + 300)); } s.flush();
    popAt(g, X[i], 340, t, a, () => label(g, 0, 0, ["3 million", "7.5 million", "11 million+"][i], 2, "#e8a33d"));
    popAt(g, X[i], 232 - (fl[i] * 22 + 74), t, yr[i] - 0.2, () => label(g, 0, 0, ["2005", "2007", "2008"][i], 2));
  });
  if (t < at[0]) { const s = new Scene(); g.origin(320, 200); for (let k = 0; k < 22; k++) { const st = k * 0.12; put(g, s, { x: -5 + (t - st) * 3.2 + (k % 3), y: 3.4 + (k % 4) * 0.8 - ((t - st) * 0.4), pose: "walk", dir: "se", f: t * 8 + k }, guest(k + 330)); } s.flush(); }
});

const s35 = px((g, t, c) => {
  const hit = c.w("character."), sp = c.w("Plenty") - 0.1, ev = c.w("Even") - 0.2;
  g.origin(240, 98); room(g, 8, 8, { wall: "#a8683c", floor: "#e0d6c0", floor2: "#8f5a3a", door: true });
  const n = Math.min(200_000_000, Math.floor(199_999_000 + ramp(t, 0.3, hit - 0.3) * 1000)); wallSign(g, 1.0, 58, n.toLocaleString("en-GB"), t > hit ? "#e8a33d" : "#20262e", t > hit ? "#20262e" : "#e8a33d", 2);
  const s = new Scene();
  s.add(4.6, () => { g.box(3, 1.6, 0, 4, 0.8, 24, "#8f5a3a", INKLINE, "#d9c08a"); const q = g.iso(5, 2, 24); g.card(q[0] - 12, q[1] - 8, 24, 11, "#efeae0"); });
  put(g, s, { x: 4.2, y: 1 }, { ...SUIT, top: "#c2523c" }, { dir: "sw" }); put(g, s, { x: 6.2, y: 1 }, { ...SUIT, top: "#c2523c", hair: "bun" }, { dir: "sw" });
  if (t < sp + 0.05) for (let i = 0; i < 12; i++) { const k = i - t * 1.9; if (k > -4) put(g, s, k > 0 ? { x: 4.4, y: 3.1 + k * 0.9, pose: "walk", dir: "ne", f: t * 7 } : { x: 4.4 - k * 1.2, y: 3.1, pose: "walk", dir: "se", f: t * 7 }, guest(i + 350)); }
  else if (t < ev) { const u = easeOut(ramp(t, sp + 0.5, 0.7)); for (let i = -2; i <= 2; i++) if (i === 0 || u > 0.02) put(g, s, { x: 4 + i * 1.15 * u, y: 5 - i * 1.15 * u * 0.9 }, guest(9, { hat: undefined, top: ["#c2523c", "#3c9a8f", "#e8a33d", "#8e7cc3", "#4f7cac"][i + 2], hair: (["spike", "long", "short", "curly", "bob"] as const)[i + 2] }), { dir: i < 0 ? "sw" : "se", pose: t > sp + 1.3 ? "wave" : "stand" }); }
  else crowd(g, s, t, Math.min(26, 9 + Math.floor((t - ev) * 8)), 8, 5.5, { seed: 7, every: 5 });
  s.flush();
  if (t < ev) confetti(g, t, hit - 0.1, 50);
}, (c) => <Card at={c.w("thirteen")} size={104} sub="visitors a month">13 million+</Card>, "#241a14", 4);

const ERA: [string, (g: G, x: number, y: number) => void][] = [
  ["TODAY", (g, x, y) => { g.rect(x - 24, y - 90, 48, 90, "#7a5a50"); for (let i = 0; i < 12; i++) g.rect(x - 18 + (i % 3) * 14, y - 84 + Math.floor(i / 3) * 18, 9, 11, "#ffd37a"); }],
  ["1,000", (g, x, y) => { g.rect(x - 50, y - 58, 100, 58, "#7c8590"); for (const d of [-50, 34]) { g.rect(x + d, y - 88, 18, 88, "#8a919b"); for (let i = 0; i < 3; i++) g.rect(x + d + i * 7, y - 94, 4, 7, "#8a919b"); } for (let i = 0; i < 7; i++) g.rect(x - 30 + i * 9, y - 64, 5, 7, "#7c8590"); g.rect(x - 10, y - 28, 20, 28, "#20262e"); g.disc(x, y - 28, 10, "#20262e"); }],
  ["2,000", (g, x, y) => { g.poly([[x - 56, y - 62], [x + 56, y - 62], [x, y - 92]], "#e0d6c0"); g.rect(x - 56, y - 62, 112, 8, "#c9bfa6"); for (let i = 0; i < 7; i++) g.rect(x - 52 + i * 16, y - 54, 9, 46, "#e0d6c0"); g.rect(x - 60, y - 8, 120, 8, "#c9bfa6"); }],
  ["3,000", (g, x, y) => { g.rect(x - 9, y - 96, 18, 96, "#c98a5c"); g.poly([[x - 9, y - 96], [x + 9, y - 96], [x, y - 112]], "#e8a33d"); for (let i = 0; i < 6; i++) g.rect(x - 4 + (i % 2) * 3, y - 84 + i * 13, 5, 5, "#8f5a3a"); }],
  ["4,500", (g, x, y) => { g.poly([[x - 78, y], [x + 78, y], [x, y - 92]], "#d9a85c"); g.poly([[x + 10, y], [x + 78, y], [x, y - 92]], "#b0803c"); for (let i = 1; i < 7; i++) g.rect(x - 78 + i * 11, y - i * 13, 156 - i * 22, 1, "#8f6a3e"); }],
  ["5,000+", (g, x, y) => { for (const d of [-54, -18, 18]) { g.rect(x + d, y - 62, 13, 62, "#8a919b"); g.rect(x + d + 23, y - 62, 13, 62, "#7c8590"); g.rect(x + d - 3, y - 72, 42, 11, "#aab0b8"); } }],
];
const s36 = px((g, t, c) => {
  const k = c.w("That's") - 0.3;
  if (t < k) {
    // hours pile up as spinning clocks
    const n = Math.min(60, Math.floor(6 + t * 15));
    for (let i = 0; i < n; i++) { const x = 40 + (i % 12) * 51, y = 42 + Math.floor(i / 12) * 66; const p = pop(t, i < 6 ? -1 : (i - 6) / 15, 0.25); g.disc(x, y, Math.round(23 * Math.min(1.1, p)), INKLINE); g.disc(x, y, Math.round(21 * Math.min(1.1, p)), "#efeae0"); if (p < 0.8) continue; for (let q = 0; q < 4; q++) g.rect(x + [0, 17, 0, -17][q] - 1, y + [-17, 0, 17, 0][q] - 1, 2, 2, "#7c8590"); const a = t * 3.4 + i, b = a / 12; g.line(x, y, x + Math.sin(a) * 15, y - Math.cos(a) * 15, "#c2523c", 2); g.line(x, y, x + Math.sin(b) * 10, y - Math.cos(b) * 10, "#20262e", 2); }
    return;
  }
  const u = easeInOut(ramp(t, k + 0.1, 2.1)), sh = u * 5 * 210;
  g.rect(0, 0, 640, 360, mixHex("#1b2a44", "#6b4a3c", u)); g.disc(520 - u * 60, 80 + u * 30, 30, mixHex("#e9e4da", "#e8a33d", u)); g.rect(0, 270, 640, 90, mixHex("#343c48", "#a88350", u));
  ERA.forEach(([n, f], i) => { const x = 320 - (5 - 0) * 0 + i * -210 + sh; if (x < -100 || x > 740) return; f(g, x, 270); label(g, x, 296, i ? n + " years ago" : n, 1); });
  person(g, 320 + (u < 1 ? 0 : 0) + 78, 300 + 18, { look: guest(3, { hat: undefined }), pose: u < 1 ? "walk" : "stand", f: t * 9, dir: "sw" });
}, (c) => <><Card at={c.w("45") - 0.1} until={c.w("That's") - 0.6} x={600} y={440} size={120} sub="every month">45 million hours</Card><Card at={c.w("five")} size={96} sub="lived every month">5,000 years</Card></>);

const s37: Shot = (c) => <MoneyPile value={56} from={47} prefix="€" suffix=" million" mark="€" label="revenue, 2010" eyebrow="Up about 20%" tone="gain" at={c.w("jumped") - 0.3} dur={2.6} />;

const s38 = px((g, t, c) => {
  g.rect(0, 0, 640, 360, "#171c24"); g.rect(0, 290, 640, 70, "#2a313b"); g.rect(0, 290, 640, 3, "#3a4250");
  // 56 stacks of coins; a broom of costs clears all but one and a bit
  const sweep = c.w("was") - 0.1, p = ramp(t, sweep, 1.5);
  for (let i = 0; i < 56; i++) {
    const col = i % 14, row = Math.floor(i / 14), x = 74 + col * 36 + (row % 2) * 10, y = 282 - row * 17;
    const keep = i === 0; const e = clamp01((p - (1 - col / 14) * 0.75) * 5);
    const dy = keep ? 0 : easeIn(e); if (dy >= 1) continue;
    for (let k = 0; k < 4; k++) coin(g, x - dy * 330, y - k * 4 + (keep ? 0 : dy * dy * 60 - Math.sin(dy * 3.1) * 60), 7);
  }
  if (p > 0 && p < 1) { const x = 590 - p * 560; g.line(x + 70, 110, x + 14, 262, INKLINE, 9); g.line(x + 71, 111, x + 16, 262, "#8f5a3a", 5); g.poly([[x - 16, 258], [x + 34, 258], [x + 44, 296], [x - 30, 296]], INKLINE); g.poly([[x - 14, 260], [x + 32, 260], [x + 41, 294], [x - 27, 294]], "#c9a06a"); for (let i = 0; i < 9; i++) g.rect(x - 20 + i * 7, 274, 1, 20, "#8f6a3e"); label(g, x + 96, 120, "COSTS", 2, "#c2523c", "#efeae0"); }
  const r = c.w("record.") - 0.4; if (t > c.w("1.6") - 0.2) { const q = pop(t, c.w("1.6") - 0.2); big(g, 74, 200, q, () => { g.poly([[-7, 0], [7, 0], [0, 12]], "#3c9a8f"); }); big(g, 146, 312, 2, () => person(g, 0, 0, { look: SUIT, dir: "sw", pose: t > r ? "wave" : "stand" })); }
  const z = drop(t, r, 180); if (z !== null) { const X = 226, Y = 300 - z; g.card(X - 20, Y - 12, 40, 12, "#5b3b25"); g.rect(X - 3, Y - 26, 6, 15, "#e8a33d"); g.poly([[X - 17, Y - 56], [X + 17, Y - 56], [X + 9, Y - 26], [X - 9, Y - 26]], INKLINE); g.poly([[X - 15, Y - 54], [X + 15, Y - 54], [X + 8, Y - 27], [X - 8, Y - 27]], "#e8a33d"); g.rect(X - 10, Y - 52, 4, 18, "#ffd98a"); confetti(g, t, r + 0.3, 30); }
}, (c) => <Card at={c.w("1.6") - 0.1} x={760} y={330} size={120} accent={C.verdigris} sub="profit for the year">€1.6 million</Card>);

const DOORC = ["#4f7cac", "#8e7cc3", "#5a7a4a", "#c98a5c", "#e8a33d", "#d06a8c", "#6a8a9a", "#9a6a4a", "#7a6a9a"];
const s39 = px((g, t, c) => {
  const nine = c.w("nine") - 0.3, put1 = c.w("Habbo") - 0.2;
  g.rect(0, 0, 640, 360, "#22303a"); g.rect(0, 262, 640, 98, "#5b4a3c"); g.rect(0, 262, 640, 4, "#3a2f26");
  // parent and child on the sofa first
  const w = easeInOut(ramp(t, nine - 1, 0.8));
  g.ctx.save(); g.ctx.translate(Math.round(-640 * w), 0);
  g.card(210, 176, 220, 92, "#3c9a8f"); g.card(198, 206, 28, 66, "#357f77"); g.card(414, 206, 28, 66, "#357f77"); g.rect(228, 224, 184, 3, "#2f6f68");
  big(g, 280, 292, 2, () => person(g, 0, 0, { look: { ...guest(60), hat: undefined, tall: 4 }, pose: "sit", shadow: false })); big(g, 362, 292, 2, () => person(g, 0, 0, { look: guest(9, { hat: undefined }), pose: "sit", dir: "sw", shadow: false }));
  const by = Math.sin(t * 1.6) * 2; if (t > 1.2) popAt(g, 280, 160 + by, t, 1.2, () => g.bubble(0, 0, { text: "phew", k: 2 }));
  g.ctx.restore();
  if (w > 0) for (let i = 0; i < 9; i++) {
    const x = 46 + i * 68.5 + (1 - w) * 640, hb = i === 4, up = hb ? easeOut(ramp(t, put1, 0.5)) * 20 : 0, y = 262 - up;
    if (hb) { g.rect(x - 32, 262 - up, 64, up, "#e8a33d"); }
    g.rect(x - 26, y - 104, 52, 104, INKLINE); g.rect(x - 24, y - 102, 48, 102, t > put1 && !hb ? shade(DOORC[i], 0.6) : DOORC[i]); g.rect(x - 17, y - 94, 34, 34, shade(DOORC[i], 0.75)); g.rect(x + 14, y - 48, 4, 7, "#efeae0"); label(g, x, y - 114, hb ? "HABBO" : "NETWORK", 1, hb ? "#e8a33d" : "#aab0b8");
    const l = pop(t, nine + 0.4 + i * 0.13); if (l > 0) big(g, x, y - 30, l * (hb ? 1.4 : 1), () => padlock(g, 0, 0, hb && t > put1 ? "#3c9a8f" : "#e8a33d"));
  }
  if (t > c.w("children.") - 0.3) confetti(g, t, c.w("children.") - 0.3, 24);
}, (c) => <Card at={c.w("October")} until={c.w("nine") - 1.2} size={56} eyebrow="October 2011">European Commission study</Card>);

const M8: [string, string][] = [["OCT", "2011"], ["NOV", "2011"], ["DEC", "2011"], ["JAN", "2012"], ["FEB", "2012"], ["MAR", "2012"], ["APR", "2012"], ["MAY", "2012"], ["JUN", "2012"]];
const s40 = px((g, t) => {
  // every other month, about 0.75 s a page: eight fast flips read as flicker
  const v = ramp(t, 0.2, 3.1) * 4, u = v * 2;
  night(g, 9, mixHex("#1b2a44", "#1a1216", u / 8)); g.origin(190, 210); plaza(g, "#2b3340");
  tower(g, 0, 0, { floors: 5, sign: "HOTEL", dim: (u / 8) * 0.6, lit: (i) => (rand(i, 4) < 1 - u / 11 ? 1 : 0.1), glow: mixHex("#ffd37a", "#c2523c", u / 8) });
  const s = new Scene(); for (let i = 0; i < 6; i++) put(g, s, { ...wander(i + 600, t, 8, 3), y: wander(i + 600, t, 8, 3).y + 5.4 }, guest(i + 20)); s.flush();
  pad(g, 480, 90, 3, M8.filter((_, i) => i % 2 === 0), v);
});

/* ---------- turn ---------- */
const FIVE = ["UK", "US", "CA", "AU", "SG"];
const s41 = px((g, t, c) => {
  const f = c.w("folded") - 0.3, names = [c.w("Britain,"), c.w("America,"), c.w("Canada,"), c.w("Australia"), c.w("Singapore,")], all = c.w("all") - 0.2;
  night(g, 10, "#16202e"); g.origin(320, 215); plaza(g, "#2b3340");
  const p = easeInOut(ramp(t, f, 2)), cr = t < f ? ramp(t, 1.3, 2) : 0;
  FIVE.forEach((n, i) => {
    const X = 70 + i * 125, x = X + (320 - X) * (i === 2 ? 1 : p), q = i === 2 ? 0 : p;
    if (q >= 1) return;
    g.origin(x, 214 + (i % 2) * 14); const tilt = Math.round(cr * (i % 2 ? 5 : 3));
    g.alpha(1 - easeIn(q) * 0.6, () => { tower(g, 0, 0, { floors: 3, dx: 2, dy: 2, fh: 24, wall: ["#7a5a50", "#5a6a8a", "#8a5a5a", "#6a7a5a", "#7a6a8a"][i], lit: (k) => (k % 7 === 3 ? 1 - cr : 1), door: true }); if (cr > 0) for (let k = 0; k < cr * 9; k++) { const y = -96 + k * 9; g.line(x + 10 + (k % 2) * 6, g.oy + 40 + y + k, x + 10 + ((k + 1) % 2) * 6, g.oy + 49 + y + k, "#12161c", 2); } label(g, x, g.oy - 138 - tilt, n, 1); });
  });
  if (p > 0.85) { const k = ramp(p, 0.85, 0.15); g.origin(320, 200); g.alpha(k, () => tower(g, 0, 0, { floors: 5, dx: 4, dy: 4, sign: "HOTEL" })); }
  if (t > f + 2) {
    const s = new Scene(); g.origin(320, 200);
    names.forEach((a, i) => { for (let k = 0; k < 9; k++) { const st = a - 0.2 + k * 0.3; if (t < st) continue; const L = i % 2 === 0; const m = along(t, L ? [[1.6 + (k % 3) * 0.4, 15 + i * 0.4], [1.6 + (k % 3) * 0.4, 4.6]] : [[16, 5 + (k % 3) * 0.5], [2.2, 5 + (k % 3) * 0.5], [2.2, 4.4]], 3.4, 0, st); if (m.pose === "walk") put(g, s, m, guest(k + i * 10 + 400, { top: ["#c2523c", "#4f7cac", "#e8a33d", "#3c9a8f", "#d06a8c"][i] })); } });
    s.flush();
    names.forEach((a, i) => { if (t > a - 0.2 && t < Math.max(a + 1.1, all + 0.4)) popAt(g, 66 + i * 127, 30, t, a - 0.15, () => label(g, 0, 0, ["BRITAIN", "AMERICA", "CANADA", "AUSTRALIA", "SINGAPORE"][i], 2, ["#c2523c", "#4f7cac", "#e8a33d", "#3c9a8f", "#d06a8c"][i], "#12161c")); });
  }
});

const s42 = px((g, t, c) => {
  g.rect(0, 0, 640, 360, "#3a3442"); for (let i = 0; i < 16; i++) g.rect(i * 40, 0, 20, 270, "#3f394a"); g.rect(0, 270, 640, 90, "#6b4f3a"); g.rect(0, 268, 640, 4, "#2a2430");
  const hb = c.w("Habbo") - 0.2;
  // the family computer
  g.rect(40, 236, 250, 12, INKLINE); g.rect(42, 238, 246, 8, "#8f5a3a"); g.rect(56, 248, 10, 70, "#6f452b"); g.rect(262, 248, 10, 70, "#6f452b");
  monitor(g, 165, 92, 150, 112, (q, x, y, w, h) => { q.rect(x, y, w, h, "#22384f"); q.origin(x + 72, y + 26); for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) q.tile(a * 0.62, b * 0.62, 0.62, 0.62, (a + b) % 2 ? "#c9a06a" : "#b98a5a"); const s = new Scene(); for (let i = 0; i < 3; i++) { const m = wander(i + 610, t, 3.4, 3.4, 1); s.add(m.x + m.y, () => { const P = q.iso(m.x * 0.8, m.y * 0.8); q.ctx.save(); q.ctx.translate(P[0], P[1]); q.ctx.scale(0.6, 0.6); person(q, 0, 0, { look: guest(i + 20), pose: m.pose, dir: m.dir, f: m.f }); q.ctx.restore(); }); } s.flush(); });
  if (t > hb) { const a = easeOut(ramp(t, c.w("family") - 0.3, 0.4)); g.alpha(a, () => { g.frame(76, 78, 178, 160, "#e8a33d"); g.frame(75, 77, 180, 162, "#e8a33d"); }); }
  // teenagers heading out with phones
  for (let i = 0; i < 6; i++) { const m = 300 + i * 56, out = Math.max(0, t - 0.4 - (5 - i) * 0.22) * 34; const x = m + out; if (x > 700) continue; big(g, x, 322 + (i % 2) * 12, 1.6, () => person(g, 0, 0, { look: guest(i + 630, { hat: undefined }), pose: "walk", f: t * 5 + i, item: "phone" })); }
  const pp = easeOut(ramp(t, 0.5, 0.6)); slab(g, 500, 400 - pp * 372, 104, 196, (q, x, y, w, h) => { q.rect(x, y, w, h, "#1b2a3a"); const n = Math.floor(clamp01((t - 1.2) / 4.5) * 9); for (let i = 0; i < n; i++) { const L = i % 2 === 0, k = n > 7 ? i - (n - 7) : i; if (k < 0) continue; q.card(L ? x + 5 : x + w - 63, y + 8 + k * 24, 58, 18, L ? "#efeae0" : "#3c9a8f"); q.rect((L ? x + 5 : x + w - 63) + 7, y + 14 + k * 24, 30 + (i * 13) % 16, 2, L ? "#7c8590" : "#cfe6e0"); q.rect((L ? x + 5 : x + w - 63) + 7, y + 19 + k * 24, 20 + (i * 7) % 16, 2, L ? "#7c8590" : "#cfe6e0"); } });
});

const s43: Shot = (c) => <Avatar2D people={[{ name: "Paul LaFontaine", role: "New chief executive", skin: "#e8b894", hair: "receding", hairColour: "#6b5a48", suit: "#33475f", tie: C.brick }]} eyebrow="September 2011" enterAt={0.1} steps={[{ fact: "Takes over Sulake" }]} beats={[c.w("chief")]} />;

const s44 = px((g, t, c) => {
  g.origin(240, 78); room(g, 9, 9, { wall: "#5a6472", floor: "#8a919b", floor2: "#7f8690", h: 74, windows: 4 });
  const s = new Scene(), cut = c.w("cutting") - 0.2, gone = [2, 7, 9];
  for (let i = 0; i < 12; i++) {
    const x = 0.6 + (i % 4) * 2.1, y = 0.7 + Math.floor(i / 4) * 2.9, k = gone.indexOf(i), a = cut + k * 0.45, off = k >= 0 && t > a;
    s.add(x + y + 1, () => desk(g, x, y, off ? 0 : 1));
    if (!off) put(g, s, { x: x + 0.8, y: y + 1.35 + Math.sin(t * 2 + i) * 0.04 }, { ...guest(i + 660), hat: undefined }, { dir: "ne" });
    else put(g, s, along(t, [[x + 0.8, y + 1.35], [x + 0.8, y + 1.8], [8.9, y + 1.8], [11, y + 1.8]], 2.4, 0, a), { ...guest(i + 660), hat: undefined }, { item: "box" });
  }
  s.flush();
}, undefined, "#1a1f26", 4);

const s45: Shot = (c) => <Avatar2D people={[{ name: "Rachel Seifert", role: "Television producer", skin: "#f0c8a4", hair: "long", hairColour: "#7a4a30", suit: "#5b3b55" }]} eyebrow="Channel 4 News" enterAt={0.1} steps={[{ fact: "Two months inside Habbo" }, { fact: "Posing as a young girl", sub: "Channel 4 News, 2012" }]} beats={[c.w("two") - 0.1, c.w("posing") - 0.1]} />;

const SHADE: Look = { skin: "#3a4250", hair: "short", hairC: "#2f3641", top: "#343c48", legs: "#2a313b", shoes: "#20262e" };
const s46 = px((g, t, c) => {
  g.origin(240, 98); room(g, 8, 8, { wall: "#33404f", floor: "#4a4550", door: true });
  const s = new Scene(), k = c.w("met") - 0.3;
  g.alpha(0.13, () => { const p = g.iso(4, 4.2); g.disc(p[0], p[1], 50, "#ffe0a0", 24); });
  put(g, s, { x: 4, y: 4.2 }, guest(9, { hat: undefined, tall: -2, skin: "#f0c8a4", hair: "bob" }), { pose: t > k + 1 ? "sad" : "stand", dir: "sw" });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.3, st = k + i * 0.17; if (t < st) continue; put(g, s, along(t, [[4 + Math.cos(a) * 5, 4.2 + Math.sin(a) * 5], [4 + Math.cos(a) * 2.5, 4.2 + Math.sin(a) * 2.5]], 3, 0, st), SHADE, { dir: Math.cos(a) > 0.3 ? "nw" : Math.sin(a) > 0 ? "ne" : "se", a: ramp(t, st, 0.4) }); }
  s.flush();
  for (let i = 0; i < 6; i++) { const st = k + 0.9 + i * 0.4; if (t < st) continue; const x = 118 + (i % 3) * 118 + (i > 2 ? 30 : 0), y = 78 + Math.floor(i / 3) * 34; popAt(g, x, y, t, st, () => { g.card(-34, -11, 68, 22, "#aab0b8"); g.rect(-28, -5, 40 + (i * 7) % 16, 4, "#12161c"); g.rect(-28, 2, 28 + (i * 11) % 24, 4, "#12161c"); }); }
  const wb = c.w("webcam.") - 0.5; popAt(g, 420, 86, t, wb, () => { g.disc(0, 0, 24, INKLINE); g.disc(0, 0, 22, "#5a6472"); g.disc(0, 0, 12, "#20262e"); g.disc(-3, -3, 4, "#7c8590"); g.rect(-12, 22, 24, 6, INKLINE); }); cross(g, 420, 86, 26, clamp01((t - wb - 0.3) * 3), "#c2523c", 6);
  // fifty log-ins, tallied in fives
  const n = Math.floor(ramp(t, 0.5, c.w("times.") - 0.4) * 50); for (let i = 0; i < n; i++) { const G5 = Math.floor(i / 5), q = i % 5, x = 20 + (G5 % 2) * 34, y = 26 + Math.floor(G5 / 2) * 26; if (q < 4) g.rect(x + q * 5, y, 2, 16, "#e9e4da"); else g.line(x - 3, y + 13, x + 19, y + 3, "#c2523c", 2); }
}, undefined, "#11151b", 4);

const s47 = px((g, t, c) => {
  const one = c.w("that's") - 0.3;
  g.rect(0, 0, 640, 360, "#161b23");
  if (t < one) {
    // a wall of moderators, then a flood of chat lines
    const fl = c.w("tracking") - 0.2, n = Math.floor(ramp(t, 0.5, 2.2) * 225);
    for (let i = 0; i < n; i++) { const x = 24 + (i % 25) * 24.4, y = 150 + Math.floor(i / 25) * 22; const k = i % 5; g.disc(x, y, 4, ["#f0c8a4", "#9a6240", "#e0a878", "#c98a5c", "#6f4630"][k]); g.rect(x - 6, y + 5, 13, 9, "#3c9a8f"); g.rect(x - 4, y + 9, 9, 6, "#20262e"); }
    if (t > fl) for (let i = 0; i < 260; i++) { const v = 70 + rand(i, 3) * 80, y = ((rand(i, 1) * 400 + (t - fl) * v) % 420) - 30, lim = 40 + (t - fl) * 95; if (y > lim) continue; const w = 26 + rand(i, 2) * 44, x = rand(i, 4) * 640 - 20; g.rect(x, y, w, 7, INKLINE); g.rect(x + 1, y + 1, w - 2, 5, ["#efeae0", "#d9d2c2", "#c4bca9"][i % 3]); }
    return;
  }
  const s = new Scene(); g.ctx.save(); g.ctx.translate(170, 190); g.ctx.scale(2, 2); g.origin(0, 0); g.tile(-3, -3, 7, 7, "#232b36"); s.add(1, () => desk(g, 0, 0)); put(g, s, { x: 0.8, y: 1.4 }, guest(664, { hat: undefined }), { dir: "ne", pose: t > c.w("each.") ? "sad" : "stand" }); s.flush(); g.ctx.restore();
  const h = Math.floor(ramp(t, one + 0.2, 2.6) * 78);
  for (let i = 0; i < h; i++) { const q = i % 2; g.rect(360 + ((i * 7) % 9) - 4, 330 - i * 4.2, 130, 5, INKLINE); g.rect(361 + ((i * 7) % 9) - 4, 330 - i * 4.2 + 1, 128, 3, q ? "#efeae0" : "#d0c8b6"); }
  for (let k = 0; k < 6; k++) { const u = ((t * 0.9 + k / 6) % 1); g.rect(400 + (k % 3) * 24, -10 + u * (340 - h * 4.2), 40, 5, "#efeae0"); }
}, (c) => <><Card at={c.w("225")} until={c.w("70") - 0.35} size={96} accent={C.verdigris} sub="moderators">225+</Card><Card at={c.w("70") - 0.05} until={c.w("that's") - 0.6} size={96} sub="lines of chat a day">70 million</Card><Card at={c.w("three")} size={96} accent={C.brick} sub="lines each, every day">300,000</Card></>);

const s48 = px((g, t, c) => {
  g.rect(0, 0, 640, 360, "#141a22"); const pr = c.w("one") - 0.2, tr = c.w("Police") - 0.2, all = c.w("first") - 0.2;
  if (t < tr) {
    const tvOut = ramp(t, pr - 0.1, 0.35);
    if (tvOut < 1) { g.ctx.save(); g.ctx.translate(0, Math.round(-tvOut * 380)); g.card(200, 90, 240, 164, "#5a6472"); g.card(212, 102, 190, 138, "#1b2a3a"); g.origin(307, 160); for (let i = 0; i < 3; i++) { person(g, 262 + i * 44, 224, { look: i === 1 ? guest(9, { hat: undefined }) : SHADE, pose: "stand", shadow: false }); } g.rect(214, 226, 186, 12, "#c2523c"); const q = (t * 26) % 60; for (let i = 0; i < 5; i++) g.rect(218 + i * 38 - (q % 38) + 10, 230, 22, 4, "#efeae0"); g.disc(420, 124, 6, "#20262e"); g.disc(420, 146, 6, "#20262e"); g.rect(240, 254, 20, 16, INKLINE); g.rect(380, 254, 20, 16, INKLINE); g.ctx.restore(); }
    if (tvOut > 0) { g.origin(320, 170); room(g, 6, 6, { wall: "#4a525e", floor: "#3a424e", h: 100 }); person(g, 320, 262, { look: { ...SHADE, skin: "#7c8590", top: "#6b727c", legs: "#59636f" }, pose: "sad", dir: "sw" }); const d = drop(t, c.w("prison.") - 0.45, 260, 0.35); if (d !== null) { for (let i = 0; i < 11; i++) { g.rect(218 + i * 20, 80 - d, 6, 230, INKLINE); g.rect(219 + i * 20, 80 - d, 3, 230, "#8a919b"); } g.rect(212, 110 - d, 216, 8, INKLINE); g.rect(212, 112 - d, 216, 4, "#8a919b"); g.rect(212, 270 - d, 216, 8, INKLINE); g.rect(212, 272 - d, 216, 4, "#8a919b"); } }
    return;
  }
  // more than eighty small lights, each one traced back to the hotel
  const n = 84, m = easeInOut(ramp(t, all, 0.9));
  for (let i = 0; i < n; i++) {
    const p = pop(t, tr - 0.1 + i * 0.022, 0.25); if (p <= 0) continue;
    const L = i < 42, x = L ? 30 + (i % 6) * 34 : 440 + (i % 6) * 34, y = 60 + Math.floor((i % 42) / 6) * 40;
    if (m > 0) { const u = clamp01(m * 1.6 - (i % 42) / 80); g.line(x, y + 4, x + (320 - x) * u, y + 4 + (214 - y) * u, "#5a4030"); }
    g.disc(x, y, 4, "#8a919b"); g.rect(x - 6, y + 5, 13, 9, "#6b727c");
  }
  if (t > all - 0.1) popAt(g, 320, 262, t, all - 0.1, () => { g.card(-34, -84, 68, 84, "#7a5a50"); for (let i = 0; i < 9; i++) g.rect(-25 + (i % 3) * 18, -76 + Math.floor(i / 3) * 18, 12, 11, "#ffd37a"); g.rect(-8, -18, 16, 18, INKLINE); label(g, 0, 12, "HABBO", 1, "#e8a33d"); });
}, (c) => <Card at={c.w("eighty") - 0.1} until={c.w("first") - 0.5} x={700} y={420} size={110} accent={C.brick} sub="victims traced by police">80+</Card>);

const s49: Shot = (c) => <CalendarDate year={2012} month={6} day={12} at={1.6} caption="Report due to air" sub="Channel 4 News" accent={C.brick} notes={[{ text: "One investor leaves first", color: C.brick }]} beats={[c.w("investor")]} />;

/** The company as a hotel of 100 blocks; each investor's share pulls away */
const shares = (gone: (i: number) => number, t: number) => (g: G) => {
  night(g, 11, "#171d28"); g.origin(300, 216); plaza(g, "#2a313c"); g.origin(300, 210);
  for (let z = 0; z < 4; z++) for (let q = 0; q < 25; q++) {
    const x = q % 5, y = Math.floor(q / 5), i = 99 - (z * 25 + q), u = gone(i); if (u >= 1) continue;
    const s = 0.98, X = x + (u > 0 ? easeIn(u) * 11 : 0), Y = y - (u > 0 ? easeIn(u) * 5 : 0), Z = z * 30 + (u > 0 ? Math.sin(u * 3.1) * 40 : 0);
    g.box(X, Y, Z, s, s, 29, i < 13 ? "#c2523c" : i < 29 ? "#8e7cc3" : "#8a6a5a");
    const a = g.iso(X + 0.3, Y + s, Z + 20), b = g.iso(X + s, Y + 0.7, Z + 20); g.poly([a, [a[0] + 8, a[1] + 4], [a[0] + 8, a[1] + 14], [a[0], a[1] + 10]], (i + Math.floor(t * 0.7)) % 6 ? "#ffd37a" : "#3a4250"); g.poly([b, [b[0] + 8, b[1] - 4], [b[0] + 8, b[1] + 6], [b[0], b[1] + 10]], "#d9b060");
  }
};
const s50 = px((g, t, c) => {
  const a = c.w("handed") - 0.2;
  shares((i) => (i < 13 ? clamp01((t - a - i * 0.09) / 1.1) : 0), t)(g);
  const s = new Scene(); const m = t < a + 1.6 ? along(t, [[14, 5.6], [6.6, 5.6]], 3) : along(t, [[6.6, 5.6], [16, 5.6]], 3, 0, a + 1.6);
  put(g, s, m, SUIT, { dir: t < a + 1.6 && t > 2.7 ? "nw" : undefined, pose: t > a && t < a + 1.6 ? "wave" : undefined, item: "case", bubble: t > c.w('"profoundly') - 0.1 && t < a + 0.2 ? { text: '"profoundly\nshocked"', pop: pop(t, c.w('"profoundly') - 0.1), k: 2 } : undefined });
  for (let i = 0; i < 4; i++) put(g, s, { ...wander(i + 670, t, 6, 2), x: wander(i + 670, t, 6, 2).x - 2, y: wander(i + 670, t, 6, 2).y + 6 }, guest(i + 30)); s.flush();
  const f = c.w("nothing.") - 0.2; popAt(g, 520, 120, t, f, () => { g.card(-46, -26, 92, 52, "#efeae0"); g.text("€0", 0, -13, "#a8402c", 4, "c"); });
}, (c) => <Card at={c.w("thirteen") - 0.5} size={84} accent={C.brick} eyebrow="Balderton Capital">13% given back</Card>);
const s51 = px((g, t, c) => {
  const a = c.w("heading") - 0.6;
  shares((i) => (i < 13 ? 1 : i < 29 ? (t < a ? 0 : clamp01((t - a - (i - 13) * 0.03) / 2.6) * 0.62) : 0), t)(g);
  const s = new Scene(); put(g, s, along(t, [[6.6, 5.6], [6.6, 5.61], [17, 5.6]], 4.4, 0.8), { ...SUIT, top: "#4a3f63", hair: "bun", tie: "#8e7cc3" }, { item: "case" });
  for (let i = 0; i < 4; i++) put(g, s, { ...wander(i + 670, t + 9.7, 6, 2), x: wander(i + 670, t + 9.7, 6, 2).x - 2, y: wander(i + 670, t + 9.7, 6, 2).y + 6 }, guest(i + 30)); s.flush();
}, (c) => <Card at={c.w("3i,") - 0.1} size={84} accent="#8e7cc3" eyebrow="3i">16% on its way out</Card>);

const s52 = px((g, t, c) => {
  g.rect(0, 0, 640, 360, "#39434f"); g.rect(0, 300, 640, 60, "#8a919b"); g.rect(0, 298, 640, 4, "#20262e");
  const at = [c.w("Tesco,"), c.w("WHSmith"), c.w("GAME")], st = c.w("stopped") - 0.1;
  ["TESCO", "WHSMITH", "GAME"].forEach((n, i) => {
    const x = 112 + i * 208; popAt(g, x, 46, t, at[i] - 0.35, () => label(g, 0, 0, n, 3, ["#4f7cac", "#3a5a8c", "#8e7cc3"][i], "#f4f0e6"));
    g.rect(x - 84, 78, 168, 222, INKLINE); g.rect(x - 82, 80, 164, 218, "#5a6472");
    for (let k = 0; k < 12; k++) {
      const X = x - 60 + (k % 4) * 40, Y = 94 + Math.floor(k / 4) * 68, u = clamp01((t - st - (k * 0.1 + i * 0.12)) * 3.4);
      g.rect(X - 1, Y - 6, 3, 8, "#aab0b8"); g.rect(x - 82, Y + 58, 164, 3, "#3a4250");
      if (u < 1) { const w = Math.max(2, Math.round(32 * (1 - u))); g.card(X - w / 2, Y + u * 40, w, 50, "#e8a33d"); if (w > 24) { g.rect(X - 11, Y + 8 + u * 40, 22, 16, "#7a5a50"); for (let q = 0; q < 6; q++) g.rect(X - 8 + (q % 3) * 6, Y + 10 + u * 40 + Math.floor(q / 3) * 7, 4, 4, "#ffd37a"); g.rect(X - 11, Y + 32 + u * 40, 22, 3, "#20262e"); g.rect(X - 11, Y + 39 + u * 40, 14, 3, "#20262e"); } }
    }
  });
  person(g, 220 + t * 30, 344, { look: guest(25), pose: "walk", f: t * 6 }); person(g, 520 - t * 26, 350, { look: guest(61), pose: "walk", f: t * 6 + 1, dir: "sw" });
});

const BOSS: Look = { skin: "#e8b894", hair: "short", hairC: "#6b5a48", top: "#33475f", legs: "#26364a", suit: true, tie: "#c2523c" };
const lever = (g: G, x: number, y: number, p: number) => {
  g.card(x - 46, y - 8, 92, 130, "#5a6472"); g.card(x - 34, y + 6, 68, 100, "#2a313b"); g.text("VOICES", x, y + 110, "#efeae0", 1, "c"); g.text("ON", x - 22, y + 14, p < 0.5 ? "#3c9a8f" : "#5a6472", 1, "c"); g.text("OFF", x - 21, y + 92, p > 0.5 ? "#e07058" : "#5a6472", 1, "c");
  const a = -0.95 + p * 1.9, X = x + 6 + Math.cos(a) * 62, Y = y + 56 + Math.sin(a) * 62; g.disc(x + 6, y + 56, 13, INKLINE); g.disc(x + 6, y + 56, 11, "#aab0b8"); g.line(x + 3, y + 53, X, Y, INKLINE, 10); g.line(x + 5, y + 55, X + 2, Y + 2, "#c4bca9", 6); g.disc(X + 3, Y + 3, 12, INKLINE); g.disc(X + 3, Y + 3, 10, "#c2523c"); g.disc(X, Y, 3, "#e58a76"); return [X, Y] as const;
};
const s53 = px((g, t, c) => {
  const pull = c.w("muted") - 0.1, p = easeInOut(ramp(t, pull, 0.35));
  g.rect(0, 0, 480, 270, mixHex("#3a3f4a", "#22262e", p)); g.rect(0, 216, 480, 54, mixHex("#59636f", "#333a44", p)); g.rect(0, 214, 480, 3, "#12161c");
  for (let i = 0; i < 7; i++) { g.rect(20 + i * 66, 0, 8, 214, mixHex("#454b57", "#282d36", p)); }
  // a rack of chat lights, one per hotel
  for (let i = 0; i < 40; i++) { const x = 34 + (i % 10) * 19, y = 34 + Math.floor(i / 10) * 19; g.card(x - 7, y - 7, 14, 13, "#20262e"); g.rect(x - 4, y - 4, 8, 7, p > 0.6 ? "#3a4250" : (Math.floor(t * 1.5 + i * 0.7) % 4 ? "#6fd0a8" : "#e8a33d")); }
  const [hx] = lever(g, 330, 66, p);
  const w = along(t, [[0, 0], [3.3, 0]], 1.25, 0, 0.5), x = 80 + w.x * 48, reach = t > c.w("reached") - 0.1;
  big(g, Math.min(x, hx - 140), 246, 2, () => person(g, 0, 0, { look: BOSS, pose: reach ? "throw" : w.pose, f: t * 5 }));
  if (p >= 1) popAt(g, 126, 160, t, pull + 0.4, () => label(g, 0, 0, "SILENCE", 3, "#c2523c", "#efeae0"));
}, undefined, "#3a3f4a", 4);

const s54 = px((g, t, c) => {
  const go = (i: number) => c.w("room.") - 0.2 + i * 0.14, lang = ["hello", "hola", "hei", "ciao", "ola", "hallo", "salut", "hej", "oi", "hey", "hoi", "moi"], none = c.w("not") - 0.2;
  cutaway(g, (i, x, y) => { for (let k = 0; k < 2; k++) { const X = x + 34 + k * 34; person(g, X, y, { look: guest(i * 2 + k + 700, { hat: undefined }), pose: t > go(i) + 0.4 ? (t > none ? "sad" : "stand") : k ? "wave" : "stand", dir: k ? "sw" : "se" }); const off = go(i) + k * 0.1; if (t < off + 0.2) g.bubble(X, y - 46, { text: k ? "!" : lang[i], pop: t < off ? 1 : 1 - (t - off) / 0.2 }); else if (t > none && (Math.floor((t - none) * 1.1 + i * 0.37 + k * 0.5) % 3) === 0) g.bubble(X, y - 46, { text: "   ", fill: "#7c8590", pop: 1 }); } }, { dark: 0.45 * ramp(t, 0.6, 2.4) });
}, undefined, "#10141b", 4);

const s55 = px((g, t, c) => {
  const lit = c.w("candles,") - 0.5, d = 0.55;
  g.origin(240, 92); room(g, 9, 9, { wall: "#33404f", floor: "#54483f", door: true, windows: 3, h: 82 });
  g.alpha(d, () => g.rect(0, 0, 480, 270, "#0b0e14"));
  const s = new Scene();
  const N = 24, pos = Array.from({ length: N }, (_, i) => { const r = Math.floor(i / 6), q = i % 6; return [1.5 + q * 1.25 + (r % 2) * 0.35, 2 + r * 1.75] as const; });
  pos.forEach(([x, y], i) => { const st = 0.2 + rand(i, 3) * 3.6, on = t > lit + rand(i, 5) * 1.3; const m = along(t, [[0.5, 4.5], [0.9, y + 0.5], [x, y]], 2.6, 0, st); if (t < st) return; if (on) g.alpha(0.24, () => { const p = g.iso(m.x, m.y); g.disc(p[0] + 6, p[1] - 6, 26, "#ffd070", 14); }); put(g, s, m, guest(i + 730, { hat: undefined }), { item: on ? "candle" : undefined, dir: m.pose === "walk" ? undefined : i % 6 < 3 ? "se" : "sw" }); });
  s.flush();
}, undefined, "#0b0e14", 4);

const s56 = px((g, t) => {
  night(g, 12, "#10151e"); g.origin(420, 205); plaza(g, "#1c222b"); tower(g, 0, 0, { floors: 6, dim: 0.8, lit: (i) => 0.16 + 0.3 * rand(i, 6) + 0.06 * Math.sin(t * 2 + i) , glow: "#ffb050" });
  const s = new Scene(); for (let i = 0; i < 16; i++) { const x = -3 + (i % 8) * 1.5, y = 6.4 + Math.floor(i / 8) * 1.6; g.alpha(0.12, () => { const p = g.iso(x, y); g.disc(p[0] + 6, p[1] - 6, 26, "#ffd070", 14); }); put(g, s, { x, y }, guest(i + 740, { hat: undefined }), { item: "candle", dir: i % 2 ? "se" : "sw" }); } s.flush();
  for (let i = 0; i < 26; i++) { const u = (t * 0.13 + rand(i, 1)) % 1; g.alpha(0.7 * (1 - u), () => g.rect(rand(i, 2) * 640 + Math.sin(t + i) * 5, 330 - u * 260, 2, 2, "#ffc870")); }
}, (c) => <Card at={c.w("Great") - 0.1} size={92} sub="June 2012">The Great Mute</Card>);

export const ACT3: Record<string, Shot> = { s34, s35, s36, s37, s38, s39, s40, s41, s42, s43, s44, s45, s46, s47, s48, s49, s50, s51, s52, s53, s54, s55, s56 };
export { BOSS, bag, chair, coinStream, crate, lamp, plant, sofa, tick };
