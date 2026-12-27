import { G, INKLINE, Scene, clamp01, drop, easeInOut, easeOut, mixHex, pop, ramp, rand, shade } from "../../../pixel/engine";
import { bag, bar, bed, chair, coin, crate, cross, desk, handset, lamp, plant, priceTag, rareLamp, sofa, speaker, table, throne, tick, tv, type Piece } from "../../../pixel/furni";
import { along, chat, crowd, night, put, room, wallSign, wander } from "../../../pixel/hotel";
import { guest, person, type Look } from "../../../pixel/people";
import { Card } from "../../../pixel/Stage";
import { Avatar2D } from "../../../templates/Avatar2D";
import { MoneyPile } from "../../../templates/MoneyPile";
import { MotionMap } from "../../../templates/MotionMap";
import { PointMap } from "../../../templates/PointMap";
import { C } from "../../../theme";
import { big, coinStream, confetti, dropIn, label, px, type Shot } from "../px";
import { plaza } from "./act1";

const s17: Shot = () => <MotionMap lon={-0.12} lat={51.5} label="Habbo Hotel" sub="Britain, January 2001" country="United Kingdom" toScale={3400} fromScale={900} fromCenter={[18, 58]} zoomStart={0.1} zoomDur={2.3} />;

const FITS = [guest(3, { hat: undefined }), guest(18, { hat: "cap" }), guest(61, { hair: "spike", hairC: "#8e7cc3" }), guest(9, { hair: "bob", hairC: "#c2523c", top: "#3c9a8f", hat: undefined, skirt: false })];
const s18 = px((g, t, c) => {
  const go = c.w("walked") - 0.2, talk = c.w("talked.") - 1.4;
  if (t < go) {
    g.card(60, 34, 360, 204, "#2a313b"); g.rect(61, 35, 358, 16, "#e8a33d"); g.text("NEW GUEST", 70, 39, "#20262e");
    const nm = "pixelkid", n = Math.floor(ramp(t, c.w("picked"), 0.7) * nm.length);
    g.card(200, 64, 200, 24, "#efeae0"); g.text(nm.slice(0, n), 208, 69, "#20262e", 2);
    const k = t < c.w("built") ? 0 : Math.min(3, Math.floor((t - c.w("built")) * 3.4) + 1);
    ["Hair", "Top", "Legs", "Shoes"].forEach((s, i) => { g.text(s, 200, 104 + i * 30, "#aab0b8"); for (let j = 0; j < 7; j++) { const on = (k * 2 + i * 3) % 7 === j; if (on) g.rect(238 + j * 23, 98 + i * 30, 20, 20, "#efeae0"); g.rect(240 + j * 23, 100 + i * 30, 16, 16, ["#e8a33d", "#3c9a8f", "#c2523c", "#4f7cac", "#8e7cc3", "#5b3b25", "#d06a8c"][j]); } });
    big(g, 128, 220, 3, () => person(g, 0, 0, { look: FITS[k], shadow: false }));
    return;
  }
  g.origin(240, 98); room(g, 8, 8, { wall: "#c98a5c", floor: "#b9b2a2", floor2: "#a89f8c", door: true, windows: 3 });
  const s = new Scene(); s.add(2.6, () => sofa(g, 1.2, 0.4)); s.add(6.4, () => sofa(g, 4.6, 0.4, 0, "#c2523c")); s.add(8.2, () => plant(g, 7, 0.3)); s.add(7.7, () => plant(g, 0.2, 6.8)); s.add(8, () => table(g, 3.2, 3.6));
  put(g, s, along(t, [[0.6, 4], [2.6, 4], [2.6, 5.6]], 2, 0, go), FITS[3], { bubble: t > talk ? { text: "hi!", pop: pop(t, talk) } : undefined });
  crowd(g, s, t, 10, 8, 8, { seed: 5, talk: t > c.w("what") ? true : false, every: 2.6 }); s.flush();
}, undefined, "#2b211c", 4);

const s19 = px((g, t, c) => {
  g.origin(240, 98); room(g, 8, 8, { wall: "#3c6f6a", floor: "#c9a06a", windows: 3 });
  const s = new Scene(), b = c.w('"bobba".'), e = c.w("everybody");
  s.add(1.2, () => sofa(g, 0.6, 0.3, 0, "#8e7cc3")); s.add(7, () => plant(g, 6.9, 0.2));
  const on = t > c.w("swore,") - 0.2;
  put(g, s, { x: 3.4, y: 3.4 }, guest(44, { hat: undefined, top: "#c2523c" }), { dir: "se", bubble: on ? { text: t < b ? "@#%!&" : "bobba", k: 2, pop: t < b ? pop(t, c.w("swore,") - 0.2) : pop(t, b), fill: t < b ? "#e0a090" : "#efeae0" } : undefined });
  ([[5.8, 2.2], [1.4, 5.2], [6.2, 5.4], [3.8, 6.8], [1.2, 2.6], [6.9, 3.9], [2.9, 5.6]] as const).forEach(([x, y], i) => put(g, s, { x, y }, guest(i + 140), { dir: x > 3.4 ? "sw" : "se", pose: t > e ? "wave" : "stand", bubble: t > e + i * 0.13 ? { text: i % 3 ? "bobba" : "bobba!", pop: pop(t, e + i * 0.13) } : undefined }));
  s.flush();
  // the filter: a roller that stamps over the word
  const f = ramp(t, c.w("filter") - 0.1, b - c.w("filter"));
  if (f > 0 && f < 1) { const [X, Y] = g.iso(3.4, 3.4), x = X - 44 + f * 88; g.rect(x - 7, Y - 88, 15, 42, INKLINE); g.rect(x - 6, Y - 87, 13, 40, "#e8a33d"); g.rect(x - 4, Y - 87, 3, 40, "#ffd98a"); }
}, undefined, "#16211f", 4);

type Cell = { wall: string; f: (g: G, x: number, y: number) => void };
const flat = {
  sofa: (g: G, x: number, y: number, c: string) => { g.card(x, y - 14, 34, 14, c); g.rect(x + 1, y - 20, 32, 9, shade(c, 0.8)); g.rect(x + 3, y - 9, 28, 1, shade(c, 0.7)); },
  lamp: (g: G, x: number, y: number, c: string) => { g.rect(x, y - 34, 2, 34, "#aab0b8"); g.poly([[x - 4, y - 44], [x + 6, y - 44], [x + 10, y - 33], [x - 8, y - 33]], c); },
  plant: (g: G, x: number, y: number) => { g.disc(x, y - 20, 9, "#6a9a55"); g.rect(x - 5, y - 11, 11, 11, "#c2523c"); },
  pic: (g: G, x: number, y: number, c: string) => { g.card(x, y, 22, 16, "#e8a33d"); g.rect(x + 2, y + 2, 18, 12, c); },
};
const CELLS: Cell[] = ["#4f7cac", "#8e7cc3", "#3c9a8f", "#c98a5c", "#c2523c", "#5a7a4a", "#d06a8c", "#7a6a9a", "#b98a3a", "#4a6a8a", "#9a5a4a", "#4a8a7a"].map((wall, i) => ({
  wall, f: (g, x, y) => { flat.sofa(g, x + 8 + (i % 3) * 14, y, shade(wall, 1.4)); if (i % 2) flat.lamp(g, x + 82, y, "#e8a33d"); else flat.plant(g, x + 82, y); flat.pic(g, x + 14 + (i % 4) * 12, y - 52, shade(wall, 0.6)); },
}));
/** The hotel in cross-section, 4 x 3 rooms. `extra` draws each room's guests. */
export const cutaway = (g: G, extra: (i: number, x: number, floorY: number) => void, o: { empty?: number; dark?: number; ox?: number; oy?: number } = {}) => {
  const X0 = o.ox ?? 32, Y0 = o.oy ?? 18, W = 104, H = 78;
  g.rect(X0 - 6, Y0 - 8, 4 * W + 12, 3 * H + 14, INKLINE); g.rect(X0 - 4, Y0 - 6, 4 * W + 8, 3 * H + 10, "#7a5a50");
  CELLS.forEach((k, i) => {
    const x = X0 + (i % 4) * W, y = Y0 + Math.floor(i / 4) * H, wall = mixHex(k.wall, "#141920", o.dark ?? 0);
    g.rect(x + 1, y, W - 3, H - 4, INKLINE); g.rect(x + 2, y + 1, W - 5, H - 14, wall); g.rect(x + 2, y + H - 17, W - 5, 11, mixHex("#b98a5a", "#141920", o.dark ?? 0)); g.rect(x + 2, y + H - 19, W - 5, 2, shade(wall, 0.6));
    if (i !== o.empty) k.f(g, x, y + H - 12);
    extra(i, x, y + H - 8);
  });
};
const s20 = px((g, t, c) => {
  const e = c.w("room") - 0.3, em = c.w("empty.") - 0.3;
  cutaway(g, (i, x, y) => {
    if (i === 6) { if (t > e) { const m = clamp01((t - e) / 1.5); person(g, x + 14 + m * 36, y, { look: FITS[3], pose: m < 1 ? "walk" : t > em ? "sad" : "stand", f: t * 7 }); } return; }
    const u = Math.sin(t * 0.7 + i * 1.9), X = x + 52 + u * 22, p = chat(i, t, 3.2);
    person(g, X, y, { look: guest(i + 150), pose: i % 3 === 0 ? "dance" : "walk", f: i % 3 === 0 ? t * 3 + i : t * 5 + i, dir: Math.cos(t * 0.7 + i * 1.9) > 0 ? "se" : "sw" });
    if (p > 0) g.bubble(X, y - 46, { pop: p, w: 24 });
  }, { empty: 6 });
  const a = ramp(t, e, 0.4); if (a > 0) { for (let k = 0; k < 3; k++) g.frame(32 + 208 - k, 18 + 78 - k - 1, 103 + 2 * k, 76 + 2 * k, "#ffd37a"); g.alpha(0.5 * ramp(t, em, 0.5), () => { g.rect(26, 10, 214, 250, "#0f1318"); g.rect(343, 10, 120, 250, "#0f1318"); g.rect(240, 10, 103, 85, "#0f1318"); g.rect(240, 172, 103, 88, "#0f1318"); }); }
}, undefined, "#141b27", 4);

const s21 = px((g, t, c) => {
  g.origin(240, 98); room(g, 8, 8, { wall: "#d06a8c", floor: "#8a6a4a", door: true });
  const s = new Scene(), f = c.w("friend") - 0.5, r = c.w("rarer");
  put(g, s, { x: 3.4, y: 4.4 }, FITS[3], { dir: t > f ? "nw" : "ne", pose: t < c.w("bought") - 0.4 ? "sad" : t > r ? "wave" : "stand" });
  dropIn(g, s, t, c.w("sofa.") - 0.25, sofa, 2.6, 0.6, "#3c9a8f", { price: "€€", d: 1.4 });
  dropIn(g, s, t, c.w("lamp.") - 0.25, lamp, 5.4, 0.5, "#e8a33d", { price: "€" });
  const z = drop(t, r); if (z !== null) { s.add(10.6, () => rareLamp(g, 6.2, 3.6, z, t)); if (z < 1) s.add(11, () => { const [x, y] = g.iso(6.7, 4.1); for (let i = 0; i < 7; i++) { const a = i * 0.9 + t; g.rect(x + Math.cos(a) * 24, y - 32 + Math.sin(a) * 34, 3, 3, "#fff0c0"); } priceTag(g, x, y - 66, "RARE", "#efeae0"); }); }
  if (t > f) put(g, s, along(t, [[0.6, 4], [2.2, 4]], 3, 0, f), guest(25), { dir: "se", bubble: { text: "wow", pop: pop(t, f + 0.5) } });
  s.flush();
}, undefined, "#271a20", 4);

const s22 = px((g, t, c) => {
  const hun = c.w("hundred") - 0.3;
  if (t < hun) {
    // three ways to pay, one jar of credits
    const jar = [240, 236] as const;
    const w1 = c.w("text,") - 0.1, w2 = c.w("phone,"), w3 = c.w("card");
    const early = c.w("credits,") - 0.3;
    if (t < early + 0.4) {
      // chairs are out: three drop in, get crossed off, and fall away as the first credit lands
      const no = c.w("all.") - 0.5, out = easeInOut(ramp(t, early - 0.3, 0.5));
      for (let i = 0; i < 3; i++) { const z = drop(t, 0.15 + i * 0.4, 170); if (z === null) continue; g.ctx.save(); g.ctx.translate(100 + i * 140, Math.round(190 - z + out * 200)); g.ctx.scale(3, 3); g.origin(0, 0); chair(g, -0.5, -0.5, 0, ["#c2523c", "#3c9a8f", "#8e7cc3"][i]); g.ctx.restore(); cross(g, 100 + i * 140, 150 + out * 200, 40, clamp01((t - no - i * 0.2) * 3), "#c2523c", 9); }
    }
    if (t > early) {
      const n = Math.min(40, Math.floor((t - early) * 5));
      const J = ramp(t, early, 0.3); g.alpha(J, () => { g.card(jar[0] - 42, jar[1] - 88, 84, 92, "#31414f"); g.rect(jar[0] - 46, jar[1] - 92, 92, 7, "#9fd8d0"); });
      for (let i = 0; i < n; i++) coin(g, jar[0] - 28 + (i % 5) * 14, jar[1] - 8 - Math.floor(i / 5) * 9 , 6);
      if (n > 2) label(g, jar[0], jar[1] + 16, "CREDITS", 1, "#e8a33d");
      if (t < w1) coinStream(g, t, early, w1, [240, 40], [240, 150], 5, 0, 6);
    }
    const slide = (at: number) => easeOut(ramp(t, at - 0.35, 0.4));
    const p1 = slide(w1), p2 = slide(w2), p3 = slide(w3);
    if (p1 > 0) { handset(g, 70, 330 - p1 * 200, (q, x, y) => { q.text("BUY 10", x + 5, y + 8, "#20262e"); q.text("credits", x + 5, y + 22, "#20262e"); if (t > w1 + 0.4) q.text("OK", x + 5, y + 38, "#a8402c"); }); coinStream(g, t, w1 + 0.3, hun, [110, 110], [225, 155], 2.4, 40, 6); }
    if (p2 > 0) { const y = -80 + p2 * 120, x = 240; g.card(x - 46, y - 16, 92, 34, "#c2523c"); g.disc(x, y + 1, 12, "#efeae0"); g.disc(x, y + 1, 5, "#c2523c"); g.card(x - 54, y - 32, 108, 15, "#a8402c"); g.disc(x - 46, y - 24, 9, "#a8402c"); g.disc(x + 46, y - 24, 9, "#a8402c"); coinStream(g, t, w2 + 0.3, hun, [240, 66], [240, 150], 2.4, 0, 6); }
    if (p3 > 0) { const x = 580 - p3 * 170, y = 130; g.card(x - 46, y - 32, 92, 62, "#3c9a8f"); g.rect(x - 45, y - 18, 90, 10, "#20262e"); g.text("CREDITS", x - 38, y - 1, "#efeae0", 1); coin(g, x + 30, y + 16, 8); g.rect(x - 38, y + 14, 40, 6, "#cfe6e0"); coinStream(g, t, w3 + 0.3, hun, [370, 110], [255, 155], 2.4, 40, 6); }
    return;
  }
  for (let i = 0; i < 100; i++) {
    const p = pop(t, hun + i * 0.007, 0.2), x = 77 + (i % 10) * 36.4, y = 31 + Math.floor(i / 10) * 23.4; if (p <= 0) continue;
    const k = i % 5; big(g, x, y, p, () => {
      g.card(-15, -10, 30, 20, ["#4f6a8c", "#c2523c", "#3c9a8f", "#e8a33d", "#8e7cc3"][k]);
      if (k === 0) { g.rect(-5, -7, 10, 14, "#20262e"); g.rect(-4, -5, 8, 6, "#b9cdb0"); } if (k === 1) { g.rect(-9, -4, 18, 4, "#efeae0"); g.rect(-9, 0, 4, 3, "#efeae0"); g.rect(5, 0, 4, 3, "#efeae0"); } if (k === 2) { g.rect(-14, -5, 28, 4, "#20262e"); } if (k === 3) coin(g, 0, 0, 6); if (k === 4) { g.card(-8, -6, 16, 12, "#efeae0"); g.line(-7, -5, 0, 1, "#7c8590"); g.line(7, -5, 0, 1, "#7c8590"); }
    });
  }
}, undefined, "#1c232d", 4);

const HOTELS1 = [["Japan", 138, 37, "Japan"], ["Spain", -4, 40, "Spain"], ["Italy", 12.5, 42.5, "Italy"], ["Sweden", 15, 62, "Sweden"]] as const;
const s23: Shot = (c) => (
  <PointMap center={[58, 45]} scale={560} eyebrow="2003" pinScale={1.7}
    points={[{ lon: 26, lat: 63, country: "Finland", at: -5, color: C.fog }, { lon: -1.5, lat: 53, country: "United Kingdom", at: -5, color: C.fog }, ...HOTELS1.map(([label, lon, lat, country]) => ({ lon, lat, country, label, at: c.w(label === "Sweden" ? "Sweden" : label === "Italy" ? "Italy" : label + ",") - 0.15, dx: label === "Spain" ? -210 : label === "Japan" ? -220 : label === "Sweden" ? -250 : 60, dy: -100 }))]} />
);
const HOTELS2 = [["Canada", -100, 57], ["United States of America", -98, 39], ["Netherlands", 5.5, 52.3], ["Germany", 10.4, 51], ["Denmark", 9.5, 56], ["France", 2.5, 46.6], ["Singapore", 103.8, 1.35], ["Australia", 134, -25]] as const;
const s24: Shot = (c) => (
  <PointMap center={[18, 26]} scale={318} eyebrow="2004"
    points={[...([["Finland", 26, 63], ["United Kingdom", -1.5, 53], ["Japan", 138, 37], ["Spain", -4, 40], ["Italy", 12.5, 42.5], ["Sweden", 15, 62]] as const).map(([country, lon, lat]) => ({ lon, lat, country, at: -5, color: C.fog })), ...HOTELS2.map(([country, lon, lat], i) => ({ lon, lat, country, at: 0.25 + (i / 7) * (c.w("Australia.") - 0.35), label: i === 0 ? "Canada" : i === 7 ? "Australia" : undefined }))]} />
);
const s25: Shot = (c) => <MoneyPile value={18} prefix="€" suffix=" million" mark="€" label="from investors" eyebrow="January 2005" source="Investors" tone="gain" at={c.w("investors") - 0.4} dur={3} />;

const BAND: Look[] = [guest(201, { hair: "spike", hairC: "#3c9a8f", top: "#2a313b", hat: undefined }), guest(212, { hair: "long", hairC: "#c2523c", top: "#8e7cc3", hat: undefined }), guest(223, { hair: "bald", top: "#e8a33d", tall: 3, hat: undefined }), guest(234, { hair: "curly", top: "#c2523c", hat: undefined })];
const s26 = px((g, t, c) => {
  const gh = clamp01((t - c.w("didn't")) * 1.5) , ho = clamp01((t - c.w("didn't", 1)) * 1.5);
  g.origin(240, 92); room(g, 8, 8, { wall: "#3a2f55", floor: "#4a4066", stripe: true });
  if (ho > 0) { g.alpha(ho * 0.75, () => g.rect(0, 0, 480, 270, "#12161c")); }
  const s = new Scene();
  s.add(0, () => { g.box(0.4, 0.3, 0, 7, 2.4, 12, "#5b3b25", INKLINE, "#8f5a3a"); speaker(g, 0.3, 0.2, 12); speaker(g, 6.7, 0.2, 12); for (let i = 0; i < 4; i++) { const p = g.iso(1.5 + i * 1.4, 0.1, 96), q = g.iso(1.4 + i * 1.5 + Math.sin(t * 0.9 + i) * 0.7, 2.6, 12); g.alpha(0.2 * (1 - ho), () => g.poly([[p[0] - 3, p[1]], [p[0] + 3, p[1]], [q[0] + 20, q[1]], [q[0] - 20, q[1]]], ["#e8a33d", "#3c9a8f", "#d06a8c", "#9fd8d0"][i])); } });
  BAND.forEach((l, i) => put(g, s, { x: 1.6 + i * 1.45, y: 1.3 }, l, { z: 12, dir: "sw", pose: "dance", f: Math.floor(t * 3.2 + i), item: (["guitar", "mic", "guitar", "guitar"] as const)[i], a: 1 - gh * (0.72 - 0.12 * Math.sin(t * 3)), shadow: gh < 0.5 }));
  for (let i = 0; i < 12; i++) { const m = { x: 0.9 + (i % 6) * 1.2, y: 4.3 + Math.floor(i / 6) * 1.6 + (i % 2) * 0.5 }; put(g, s, m, guest(i + 160), { dir: "ne", pose: "dance", f: Math.floor(t * 2.6 + i * 0.7), a: 1 - ho * 0.6 }); }
  s.flush();
  // eleven tour stops light up
  const e0 = c.w("made") - 0.1; for (let i = 0; i < 11; i++) { const p = pop(t, e0 + i * 0.13, 0.25); g.disc(110 + i * 26, 254, 8, INKLINE); g.disc(110 + i * 26, 254, 7, "#3a4250"); if (p > 0) { g.disc(110 + i * 26, 254, Math.round(6 * Math.min(1.2, p)), "#e8a33d"); g.text(String(i + 1), 110 + i * 26 + 1, 251, "#20262e", 1, "c"); } if (i < 10) g.rect(119 + i * 26, 253, 8, 2, "#3a4250"); }
}, undefined, "#17131f", 4);

const shop = (g: G, x: number, w: number, name: string, c1: string, t: number, at: number, k: number) => {
  const p = easeOut(ramp(t, at - 0.35, 0.45)); if (p <= 0) return; const y = 214 + (1 - p) * 220, h = 128;
  g.rect(x, y - h, w, h, INKLINE); g.rect(x + 2, y - h + 2, w - 4, h - 2, "#4a4550"); g.rect(x + 2, y - h + 2, w - 4, 28, c1); g.text(name, x + w / 2, y - h + 9, "#f4f0e6", k, "c");
  for (let i = 0; i < w / 12; i++) g.poly([[x + i * 12, y - h + 30], [x + i * 12 + 12, y - h + 30], [x + i * 12 + 12, y - h + 44], [x + i * 12, y - h + 44]].map(([a, b]) => [Math.min(a, x + w), b] as [number, number]), i % 2 ? "#efeae0" : c1);
  g.rect(x + 12, y - 74, w - 62, 56, INKLINE); g.rect(x + 14, y - 72, w - 66, 52, "#ffe0a0"); g.rect(x + w - 40, y - 66, 28, 66, INKLINE); g.rect(x + w - 38, y - 64, 24, 64, "#2a313b");
};
const s27 = px((g, t, c) => {
  night(g, 6, "#1a2436"); g.rect(0, 212, 640, 148, "#343c48"); g.rect(0, 212, 640, 3, "#20262e"); for (let i = 0; i < 12; i++) g.line(i * 70 - 60, 360, i * 56, 214, "#2c333e");
  shop(g, 40, 170, "NIKE", "#c2703c", t, c.w("Nike."), 2); shop(g, 226, 180, "COCA-COLA", "#a8402c", t, c.w("Coca-Cola."), 2); shop(g, 422, 180, "McDONALD'S", "#b98a2a", t, c.w("Canada,"), 2);
  if (t > c.w("Canada,")) label(g, 512, 74, "CANADA", 1);
  for (let i = 0; i < 16; i++) { const d = i % 2 ? 1 : -1, x = ((i * 61 + d * t * (38 + (i % 4) * 9)) % 720 + 720) % 720 - 40; person(g, x, 262 + (i % 5) * 18, { look: guest(i + 180), pose: "walk", f: t * 7 + i, dir: d > 0 ? "se" : "sw" }); }
});

const COP: Look = { skin: "#e0a878", hair: "short", hairC: "#3a2c22", top: "#27405f", legs: "#1d2c42", hat: "police" };
const s28 = px((g, t, c) => {
  const a = c.w("Players") - 0.2, b = c.w("They") - 0.2, m = c.w("mafias.") - 0.4, d = c.w("They", 1) - 0.2, s = new Scene();
  if (t < a) {
    g.origin(240, 98); room(g, 8, 8, { wall: "#4f7cac", floor: "#b9b2a2", door: true, windows: 3 });
    s.add(1.5, () => sofa(g, 1, 0.3)); s.add(5, () => sofa(g, 4.4, 0.3, 0, "#c2523c"));
    for (let i = 0; i < 9; i++) { const at = 1.2 + i * 0.33, q = wander(i + 20, t, 8, 8), k = pop(t, at); put(g, s, q, guest(i + 210), { bubble: k > 0 && t < at + 1.6 ? { text: ["idea!", "!", "army?", "café?", "police?", "mafia?", "!", "burgers?", "idea!"][i].replace("é", "e"), pop: k } : undefined }); }
    s.flush(); return;
  }
  if (t < b) {
    g.origin(120, 60); room(g, 13, 4, { wall: "#6b5a8a", floor: "#8a3f3a", floor2: "#7c3833", windows: 0 });
    for (let i = 0; i < 6; i++) { const x = 0.9 + i * 2.1; const p = g.iso(x, 0, 60), q = g.iso(x + 1, 0, 60), r = g.iso(x + 1, 0, 0), u = g.iso(x, 0, 0); g.poly([p, q, r, u], INKLINE); const e = 0.08; g.poly([g.iso(x + e, 0, 57), g.iso(x + 1 - e, 0, 57), g.iso(x + 1 - e, 0, 0), g.iso(x + e, 0, 0)], "#5b3b25"); const n = g.iso(x + 0.5, 0, 44); g.rect(n[0] - 3, n[1], 6, 4, "#e8a33d"); }
    for (let i = 0; i < 3; i++) put(g, s, { x: Math.min(12, (t - a) * 2.3 + i * 1.6 + 0.6), y: 1.4 + (i % 2) * 0.5, pose: "walk", dir: "se", f: t * 7 + i }, { ...COP, skin: ["#e0a878", "#9a6240", "#f0c8a4"][i], hair: (["short", "bun", "long"] as const)[i] }, { item: i === 1 ? "torch" : undefined });
    for (let i = 0; i < 4; i++) put(g, s, along(t, [[2 + i * 3, 3], [1.2 + i * 3, 3]], 1, 0, a + i * 0.4), guest(i + 240), { dir: "ne", bubble: i === 2 && t > a + 1.4 ? { text: "evening, officer", pop: pop(t, a + 1.4) } : undefined }); s.flush(); return;
  }
  if (t < d) {
    const maf = t > m;
    g.origin(240, 98); room(g, 8, 8, maf ? { wall: "#5b2f35", floor: "#3a2c28", windows: 2 } : { wall: "#5a7a4a", floor: "#a89a72" });
    if (!maf) for (let i = 0; i < 15; i++) put(g, s, { x: 1.4 + (i % 5) * 1.15 + (t - b) * 0.5, y: 2 + Math.floor(i / 5) * 1.9, pose: "walk", dir: "se", f: t * 6 }, { skin: ["#e0a878", "#9a6240", "#f0c8a4"][i % 3], hair: "short", hairC: "#3a2c22", top: "#5a7a4a", legs: "#46603a", hat: "helmet", hatC: "#4a6a3c" });
    else { s.add(7.4, () => table(g, 3.2, 3.4)); ([[3.8, 2.2], [5.4, 3.8], [2.2, 4], [3.8, 5.8], [6.6, 1.8], [1.4, 1.8]] as const).forEach(([x, y], i) => put(g, s, { x, y }, { ...guest(i + 250), top: "#23272f", legs: "#1b1f26", suit: true, tie: "#c2523c", hat: "fedora", hatC: "#23272f", skirt: false }, { dir: x > 4 ? "sw" : "se", bubble: i === 0 && t > m + 0.2 ? { lines: 1, pop: pop(t, m + 0.2), text: "family." } : undefined })); }
    s.flush(); return;
  }
  g.origin(240, 98); room(g, 8, 8, { wall: "#c2703c", floor: "#efe4cc", floor2: "#c2523c", windows: 2 }); wallSign(g, 2.6, 74, "BURGERS", "#e8a33d", "#20262e", 1);
  s.add(4.4, () => bar(g, 1.2, 2.2, 5, 0, "#a8402c"));
  for (let i = 0; i < 3; i++) put(g, s, { x: 1.9 + i * 1.6 + Math.sin(t * 1.6 + i) * 0.35, y: 1.4 }, { ...guest(i + 260), top: "#c2523c", hat: "burger" }, { dir: "sw", item: "tray" });
  for (let i = 0; i < 6; i++) { const u = ((t - d) * 0.35 + i / 6) % 1; put(g, s, u < 0.5 ? along(u * 6, [[6.8 - (i % 3) * 1.8, 7.6], [6.4 - (i % 3) * 1.8, 3.6]], 2.4) : { x: 6.4 - (i % 3) * 1.8, y: 3.6 + (u - 0.5) * 7, pose: "walk", dir: "sw", f: t * 7 }, guest(i + 270), { item: u < 0.5 ? undefined : "tray" }); }
  s.flush();
  const w0 = c.w("no") - 0.1; if (t > w0) { const p = pop(t, w0); big(g, 400, 60, p, () => { g.card(-52, -24, 104, 48, "#efeae0"); g.text("WAGES", 0, -18, "#5a6472", 1, "c"); g.text("€0", 0, -5, "#a8402c", 3, "c"); }); }
}, undefined, "#1d1f27", 4);

const s29: Shot = (c) => <Avatar2D people={[{ name: "Sulka Haro", role: "Lead designer", skin: "#f0c8a4", hair: "short", hairColour: "#8a6a44", suit: "#5a6472", beard: true }]} enterAt={0.1} steps={[{ fact: "No score. No goal." }, { says: "“A gameless game”" }]} beats={[c.w('had') - 0.1, c.w('"gameless') - 0.1]} />;

const GREY: Look = { skin: "#7a4c34", hair: "curly", hairC: "#23252b", top: "#8a919b", legs: "#6b727c", suit: true, tie: "#20242b" };
const s30 = px((g, t, c) => {
  g.origin(240, 98); room(g, 8, 8, { wall: "#8fc0c9", floor: "#d9d2c2", floor2: "#cbc3b1", windows: 3 });
  const s = new Scene();
  const [pa, pb, pc, pd] = [g.iso(2.4, 2.4), g.iso(7.4, 2.4), g.iso(7.4, 6.4), g.iso(2.4, 6.4)];
  g.poly([pa, pb, pc, pd], INKLINE); const q = 0.12; g.poly([g.iso(2.4 + q, 2.4 + q), g.iso(7.4 - q, 2.4 + q), g.iso(7.4 - q, 6.4 - q), g.iso(2.4 + q, 6.4 - q)], "#3f8fb0");
  for (let i = 0; i < 9; i++) { const x = 2.9 + rand(i, 4) * 3.6, y = 2.9 + ((rand(i, 5) * 3 + t * 0.25) % 3); const p = g.iso(x, y); g.rect(p[0] - 6, p[1], 12, 1, "#8fd0e4"); }
  const at = c.w("turned") - 2.2;
  // swimmers first, then a wall of identical suits round the edge
  for (let i = 0; i < 4; i++) { const a = t * 0.5 + i * 1.6, p = g.iso(4.9 + Math.cos(a) * 1.6, 4.4 + Math.sin(a) * 1.3); s.add(9 + i * 0.01, () => { g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(0, 0, 480, p[1] + 2); g.ctx.clip(); person(g, p[0], p[1] + 26, { look: guest(i + 280), shadow: false }); g.ctx.restore(); }); }
  const spots: [number, number][] = []; for (let i = 0; i < 7; i++) spots.push([1.7, 1.6 + i * 0.85]); for (let i = 0; i < 7; i++) spots.push([2.4 + i * 0.8, 1.6]); for (let i = 0; i < 6; i++) spots.push([2.6 + i * 0.85, 7.1]);
  spots.forEach(([x, y], i) => { const st = at + i * 0.15; if (t > st) put(g, s, along(t, [[0.5, 4], [0.9, y], [x, y]], 5, 0, st), GREY, { dir: i < 7 ? "se" : i < 14 ? "sw" : "ne" }); });
  for (let i = 0; i < 3; i++) if (t > c.w("blocked")) put(g, s, along(t, [[0.4, 7 - i * 0.2], [0.9, 7.6 - i * 0.9]], 1.2, 0, c.w("blocked") + i * 0.2), guest(i + 290), { dir: "se", bubble: { text: "?!", pop: pop(t, c.w("blocked") + 0.5 + i * 0.2) } });
  s.flush();
}, (c) => <><Card at={c.w("July")} until={c.w("They") - 0.3} size={64} eyebrow="July 2006">Pool closed</Card><Card at={c.w("claimed")} size={54} accent={C.fog} eyebrow="Their claim">“Moderators ban Black characters”</Card></>, "#17242a", 4);

const VAULT: [Piece, string][] = [[throne, "#e8a33d"], [sofa, "#3c9a8f"], [chair, "#c2523c"], [bed, "#4f7cac"], [tv, "#5a6472"], [lamp, "#e8a33d"], [crate, "#b58a55"], [plant, "#6a9a55"], [table, "#8f5a3a"], [sofa, "#8e7cc3"]];
const s31 = px((g, t) => {
  g.origin(330, 116); room(g, 11, 11, { wall: "#39434f", floor: "#59636f", h: 90 });
  // the vault door, on the left wall
  const D = g.iso(0, 5.5, 44); g.disc(D[0], D[1], 26, INKLINE, 34); g.disc(D[0], D[1], 24, "#7c8590", 32); g.disc(D[0], D[1], 9, "#aab0b8", 12); for (let i = 0; i < 5; i++) { const a = t * 0.8 + i * 1.257; g.line(D[0], D[1], D[0] + Math.cos(a) * 15, D[1] + Math.sin(a) * 21, "#20262e", 2); }
  const s = new Scene();
  for (let i = 0; i < 42; i++) { const x = 0.6 + (i % 6) * 1.75, y = 0.5 + Math.floor(i / 6) * 1.45, ord = (i * 17) % 42, [f, col] = VAULT[(i * 7) % 10]; const z = drop(t, 0.1 + ord * 0.17, 260); if (z !== null) s.add(x + y + 1, () => f(g, x, y, z, col)); }
  s.flush();
}, (c) => <Card at={c.w("550") - 0.1} size={104} accent={C.verdigris} sub="lead designer’s estimate, 2007">$550 million</Card>);

const HOOD: Look = { skin: "#f0c8a4", hair: "short", hairC: "#23252b", top: "#2a313b", legs: "#20262e", hat: "beanie", hatC: "#23272f" };
const LOOT: [Piece, number, number, string, number][] = [[sofa, 1, 0.6, "#3c9a8f", 0.9], [throne, 4, 0.5, "#e8a33d", 1.7], [lamp, 6.6, 1, "#e8a33d", 2.4], [tv, 0.6, 3.4, "#5a6472", 3]];
const s32 = px((g, t, c) => {
  g.origin(240, 98); room(g, 8, 8, { wall: "#3a4a63", floor: "#5b4a3c", door: true, windows: 2 });
  const s = new Scene(), po = c.w("Dutch") - 0.1, ar = c.w("arrested") - 0.1, ev = c.w("four") - 0.2;
  if (t < ev) {
    LOOT.forEach(([f, x, y, col, off]) => { const u = t - off; if (u < 0) s.add(x + y + 0.9, () => f(g, x, y, 0, col)); else if (u < 0.35) s.add(20, () => g.alpha(1 - u / 0.35, () => f(g, x, y, u * 90, col))); });
    const m = t < po ? along(t, [[2, 2.4], [4.6, 2.4], [6.4, 2.6], [6.4, 4.4], [3, 4.4]], 3.6, 0.15) : { x: 4.2, y: 4.4, pose: "stand" as const, dir: "nw" as const, f: 0 };
    put(g, s, m, HOOD, { item: t < po ? "torch" : undefined, pose: t > ar ? "sad" : undefined, bubble: t > c.w("seventeen-year-old,") - 0.2 ? { text: "17", k: 2, pop: pop(t, c.w("seventeen-year-old,") - 0.2) } : undefined });
    if (t > po) for (let i = 0; i < 2; i++) put(g, s, along(t, [[0.6, 4], [2.6, 3.8 + i * 1.4]], 3.6, 0, po + i * 0.2), { ...COP, skin: ["#f0c8a4", "#9a6240"][i] }, { item: "torch" });
    s.flush(); g.alpha(t > po ? 0.18 : 0.42, () => g.rect(0, 0, 480, 270, "#0b0e16"));
    return;
  }
  const all: [Piece, number, number, string][] = [[throne, 1.2, 1, "#e8a33d"], [sofa, 3, 0.8, "#3c9a8f"], [lamp, 5.8, 0.8, "#e8a33d"], [tv, 1, 3.4, "#5a6472"], [bed, 3, 3, "#4f7cac"], [chair, 5, 3.2, "#c2523c"], [plant, 6.4, 3, "#6a9a55"], [table, 1.4, 5.6, "#8f5a3a"], [chair, 3.4, 6, "#8e7cc3"], [sofa, 5, 5.4, "#d06a8c"]];
  all.forEach(([f, x, y, col], i) => dropIn(g, s, t, ev + i * 0.24, f, x, y, col, { d: 1, price: "€", keep: true })); s.flush();
}, (c) => <Card at={c.w("four") - 0.1} size={96} accent={C.brick} sub="of furniture, allegedly">€4,000</Card>, "#10151d", 4);

const s33 = px((g, t, c) => {
  g.origin(240, 98); const wire = ramp(t, c.w("real.") - 0.3, 0.5), back = ramp(t, c.w("All") - 0.2, 0.4), k = wire * (1 - back);
  room(g, 8, 8, { wall: "#8e7cc3", floor: "#c9a06a", windows: 3 }); g.alpha(k, () => g.rect(0, 0, 480, 270, "#12161c"));
  if (k > 0.3) for (let i = 0; i <= 8; i++) { const a = g.iso(i, 0), b = g.iso(i, 8), d = g.iso(0, i), e = g.iso(8, i); g.alpha(k, () => { g.line(a[0], a[1], b[0], b[1], "#24564f"); g.line(d[0], d[1], e[0], e[1], "#24564f"); }); }
  const s = new Scene(); ([[sofa, 1, 0.8, "#3c9a8f", 2, 0.95, 24], [throne, 5, 0.8, "#e8a33d", 1.1, 1.1, 48], [bed, 5.4, 4, "#4f7cac", 1.2, 2.2, 20], [table, 2.6, 3.6, "#8f5a3a", 1.3, 1, 17], [chair, 1.2, 5.6, "#c2523c", 0.8, 0.8, 30], [tv, 3.6, 6.4, "#5a6472", 1.1, 0.6, 34]] as [Piece, number, number, string, number, number, number][]).forEach(([f, x, y, col, dx, dy, h], i) => s.add(x + y + 1, () => {
    g.alpha(1 - k, () => f(g, x, y, 0, col));
    if (k > 0) g.alpha(k, () => { const P = (a: number, b: number, z: number) => g.iso(x + a * dx, y + b * dy, z); const E: [number[], number[]][] = [[[0, 0, 0], [1, 0, 0]], [[1, 0, 0], [1, 1, 0]], [[1, 1, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 0]], [[0, 0, h], [1, 0, h]], [[1, 0, h], [1, 1, h]], [[1, 1, h], [0, 1, h]], [[0, 1, h], [0, 0, h]], [[0, 0, 0], [0, 0, h]], [[1, 0, 0], [1, 0, h]], [[1, 1, 0], [1, 1, h]], [[0, 1, 0], [0, 1, h]]]; E.forEach(([a, b]) => { const p = P(a[0], a[1], a[2]), q = P(b[0], b[1], b[2]); g.line(p[0], p[1], q[0], q[1], "#5fd0bf"); }); });
    const z = pop(t, c.w("paid") - 0.5 + i * 0.1); if (z > 0) { const p = g.iso(x + dx / 2, y + dy / 2, h + 16); big(g, p[0], p[1], z, () => priceTag(g, 0, 0, ["€€", "€€€", "€€", "€", "€", "€€"][i], "#e8a33d", 2)); }
  })); s.flush();
}, undefined, "#1c1a2a", 4);

export const ACT2: Record<string, Shot> = { s17, s18, s19, s20, s21, s22, s23, s24, s25, s26, s27, s28, s29, s30, s31, s32, s33 };
export { COP, bag, confetti, desk, plaza, tick, wander };
