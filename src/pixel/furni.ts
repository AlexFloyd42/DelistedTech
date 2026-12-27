import { G, INKLINE, mixHex, shade, type Pt } from "./engine";

/** Furniture and fittings. x, y = back corner in tiles; z = pixels above the floor (for dropping things in). */
export type Piece = (g: G, x: number, y: number, z?: number, c?: string) => void;

const shadow = (g: G, x: number, y: number, w: number, d: number, z: number) => g.alpha(z > 1 ? Math.max(0.08, 0.3 - z / 500) : 0.25, () => g.tile(x - 0.04, y - 0.04, w + 0.12, d + 0.12, "#000000"));

export const chair: Piece = (g, x, y, z = 0, c = "#c2523c") => {
  shadow(g, x + 0.15, y + 0.15, 0.7, 0.7, z);
  g.box(x + 0.15, y + 0.15, z + 8, 0.7, 0.12, 22, c);
  g.box(x + 0.15, y + 0.2, z, 0.7, 0.65, 11, c);
};
export const sofa: Piece = (g, x, y, z = 0, c = "#3c9a8f") => {
  shadow(g, x, y, 2, 0.95, z);
  g.box(x, y, z, 2, 0.25, 25, c);
  g.box(x, y + 0.2, z, 0.22, 0.75, 17, c);
  g.box(x + 0.22, y + 0.25, z, 0.78, 0.68, 11, shade(c, 1.1));
  g.box(x + 1, y + 0.25, z, 0.78, 0.68, 11, shade(c, 1.1));
  g.box(x + 1.78, y + 0.2, z, 0.22, 0.75, 17, c);
};
export const lamp: Piece = (g, x, y, z = 0, c = "#e8a33d") => {
  const [a, b] = g.iso(x + 0.5, y + 0.5, z);
  shadow(g, x + 0.25, y + 0.25, 0.5, 0.5, z);
  g.disc(a, b - 1, 7, INKLINE, 3); g.disc(a, b - 2, 6, "#5a6472", 2);
  g.rect(a - 1, b - 38, 3, 36, "#7c8590");
  g.poly([[a - 6, b - 56], [a + 7, b - 56], [a + 12, b - 38], [a - 11, b - 38]], INKLINE);
  g.poly([[a - 5, b - 55], [a + 6, b - 55], [a + 10, b - 39], [a - 9, b - 39]], c);
  g.poly([[a - 5, b - 55], [a - 1, b - 55], [a - 2, b - 39], [a - 9, b - 39]], shade(c, 1.35));
};
/** A glass column lamp with slow drifting blobs: the "rare" */
export const rareLamp = (g: G, x: number, y: number, z = 0, t = 0, c = "#8e7cc3") => {
  const [a, b] = g.iso(x + 0.5, y + 0.5, z);
  shadow(g, x + 0.2, y + 0.2, 0.6, 0.6, z);
  g.poly([[a - 7, b - 12], [a + 8, b - 12], [a + 11, b], [a - 10, b]], INKLINE);
  g.poly([[a - 6, b - 11], [a + 7, b - 11], [a + 10, b - 1], [a - 9, b - 1]], "#e8a33d");
  g.rect(a - 8, b - 50, 17, 39, INKLINE); g.rect(a - 7, b - 49, 15, 37, shade(c, 0.6)); g.rect(a - 5, b - 49, 2, 37, shade(c, 1.2));
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.16 + i * 0.27) % 1;
    g.disc(a + [-2, 3, 1, -3][i], b - 17 - p * 27, 3, shade(c, 1.55), 3);
  }
  g.poly([[a - 4, b - 58], [a + 5, b - 58], [a + 9, b - 49], [a - 8, b - 49]], INKLINE);
  g.poly([[a - 3, b - 57], [a + 4, b - 57], [a + 7, b - 50], [a - 6, b - 50]], "#e8a33d");
};
export const throne: Piece = (g, x, y, z = 0, c = "#e8a33d") => {
  shadow(g, x, y, 1.1, 1.1, z);
  g.box(x, y, z, 1.1, 0.2, 48, c);
  g.box(x, y + 0.2, z, 0.18, 0.85, 22, c);
  g.box(x + 0.18, y + 0.2, z, 0.75, 0.85, 14, "#c2523c");
  g.box(x + 0.92, y + 0.2, z, 0.18, 0.85, 22, c);
  const q: Pt = g.iso(x + 0.3, y + 0.2, z + 42);
  g.poly([q, [q[0] + 10, q[1] + 5], [q[0] + 10, q[1] + 26], [q[0], q[1] + 21]], "#c2523c");
  for (const k of [0, 0.5, 1]) { const [a, b] = g.iso(x + k * 1.05, y + 0.1, z + 48); g.disc(a, b - 3, 3, INKLINE); g.disc(a, b - 3, 2, "#fff0c0"); }
};
export const table: Piece = (g, x, y, z = 0, c = "#8f5a3a") => {
  shadow(g, x + 0.1, y + 0.1, 1.2, 0.9, z);
  g.box(x + 0.5, y + 0.35, z, 0.3, 0.3, 13, shade(c, 0.8));
  g.box(x + 0.05, y + 0.05, z + 13, 1.2, 0.9, 4, c);
};
export const plant: Piece = (g, x, y, z = 0, c = "#6a9a55") => {
  const [a, b] = g.iso(x + 0.5, y + 0.5, z);
  shadow(g, x + 0.25, y + 0.25, 0.5, 0.5, z);
  for (const [dx, dy, r] of [[-7, -30, 6], [7, -32, 6], [0, -40, 7], [-4, -22, 6], [5, -22, 6]] as const) { g.disc(a + dx, b + dy, r + 1, INKLINE); }
  for (const [dx, dy, r] of [[-7, -30, 6], [7, -32, 6], [0, -40, 7], [-4, -22, 6], [5, -22, 6]] as const) { g.disc(a + dx, b + dy, r, dx > 0 ? shade(c, 0.85) : c); }
  g.disc(a - 2, b - 42, 2, shade(c, 1.3)); g.disc(a - 8, b - 32, 2, shade(c, 1.3));
  g.poly([[a - 8, b - 15], [a + 9, b - 15], [a + 6, b], [a - 5, b]], INKLINE); g.poly([[a - 7, b - 14], [a + 8, b - 14], [a + 5, b - 1], [a - 4, b - 1]], "#c2523c");
};
export const bed: Piece = (g, x, y, z = 0, c = "#4f7cac") => {
  shadow(g, x, y, 1.2, 2.2, z);
  g.box(x, y, z, 1.2, 0.15, 24, "#8f5a3a");
  g.box(x, y + 0.15, z, 1.2, 2, 11, c);
  g.box(x + 0.1, y + 0.25, z + 11, 1, 0.45, 4, "#efeae0");
};
export const tv: Piece = (g, x, y, z = 0, c = "#5a6472") => {
  shadow(g, x, y, 1.1, 0.6, z);
  g.box(x, y, z, 1.1, 0.6, 10, "#8f5a3a");
  g.box(x + 0.1, y + 0.05, z + 10, 0.9, 0.5, 24, c);
  const p = g.iso(x + 0.2, y + 0.55, z + 31);
  g.poly([p, [p[0] + 14, p[1] + 7], [p[0] + 14, p[1] + 23], [p[0], p[1] + 16]], "#9fd8d0");
};
export const crate: Piece = (g, x, y, z = 0, c = "#b58a55") => { shadow(g, x + 0.1, y + 0.1, 0.8, 0.8, z); g.box(x + 0.1, y + 0.1, z, 0.8, 0.8, 18, c); };
export const speaker: Piece = (g, x, y, z = 0, c = "#2f3641") => {
  g.box(x, y, z, 0.8, 0.8, 46, c);
  const [a, b] = g.iso(x + 0.4, y + 0.8, z);
  g.disc(a, b - 14, 6, "#11151c"); g.disc(a, b - 14, 3, "#5a6472"); g.disc(a, b - 33, 4, "#11151c"); g.disc(a, b - 33, 1, "#5a6472");
};
export const bar = (g: G, x: number, y: number, len = 4, z = 0, c = "#8f5a3a") => {
  g.box(x, y, z, len, 0.7, 24, c, INKLINE, "#d9c08a");
  for (let i = 0; i < len * 2; i++) { const [a, b] = g.iso(x + 0.3 + i * 0.5, y + 0.3, z + 24); if (i % 2) { g.rect(a - 1, b - 9, 3, 9, ["#3c9a8f", "#c2523c", "#e8a33d"][i % 3]); g.rect(a, b - 12, 1, 3, "#efeae0"); } else g.rect(a - 2, b - 5, 4, 5, "#9fd8d0"); }
};
export const desk = (g: G, x: number, y: number, on = 1, z = 0, c = "#6b5a48") => {
  shadow(g, x, y, 1.5, 0.9, z);
  g.box(x, y, z, 1.5, 0.9, 16, c);
  g.box(x + 0.35, y + 0.15, z + 16, 0.8, 0.25, 19, "#3a4250");
  const p = g.iso(x + 0.42, y + 0.4, z + 33);
  g.poly([p, [p[0] + 13, p[1] + 6.5], [p[0] + 13, p[1] + 20.5], [p[0], p[1] + 14]], mixHex("#141920", "#9fd8d0", on));
};
export const pokerTable: Piece = (g, x, y, z = 0, c = "#2f6f5e") => {
  shadow(g, x, y, 2.4, 1.6, z);
  g.box(x + 0.2, y + 0.2, z, 2, 1.2, 14, "#5b3b25");
  g.box(x, y, z + 14, 2.4, 1.6, 6, "#8f5a3a", INKLINE, c);
};
export const candle = (g: G, x: number, y: number, z: number, t: number, i: number) => {
  const [a, b] = g.iso(x, y, z);
  g.rect(a - 1, b - 6, 3, 6, "#efeae0");
  const f = Math.sin(t * 2.2 + i * 1.7) > 0 ? 0 : 1;
  g.rect(a - 0, b - 10 + f, 2, 4 - f, "#ffd070"); g.rect(a, b - 8, 1, 2, "#fff3c8");
};
export const die = (g: G, x: number, y: number, z: number, n: number, c = "#efeae0") => {
  g.box(x, y, z, 0.5, 0.5, 10, c);
  const [a, b] = g.iso(x + 0.25, y + 0.25, z + 10);
  const P = [[], [[0, 0]], [[-4, 0], [4, 0]], [[-5, 0], [0, 0], [5, 0]], [[-5, 0], [5, 0], [0, -2], [0, 2]], [[-5, 0], [5, 0], [0, -3], [0, 3], [0, 0]], [[-5, 0], [5, 0], [-2, -2], [2, -2], [-2, 2], [2, 2]]][n] ?? [];
  for (const [dx, dy] of P) g.rect(a + dx, b + dy, 2, 1, "#c2523c");
};

/** Flat pictograms */
export const coin = (g: G, x: number, y: number, r = 5, c = "#e8a33d") => {
  g.disc(x, y, r + 1, INKLINE); g.disc(x, y, r, c); g.disc(x - 1, y - 1, Math.max(1, r - 2), shade(c, 1.35)); g.rect(x - (r > 4 ? 1 : 0), y - r + 3, r > 4 ? 2 : 1, 2 * r - 5, shade(c, 0.6));
};
export const bag = (g: G, x: number, y: number, c = "#3c9a8f", mark = "€") => {
  g.disc(x, y - 9, 11, INKLINE, 10); g.disc(x, y - 9, 10, c, 9); g.disc(x - 4, y - 12, 3, shade(c, 1.3));
  g.rect(x - 4, y - 24, 9, 5, INKLINE); g.rect(x - 3, y - 23, 7, 4, shade(c, 1.2)); g.rect(x - 5, y - 20, 11, 2, "#e8a33d");
  g.text(mark, x + 1, y - 12, "#efeae0", 1, "c");
};
export const priceTag = (g: G, x: number, y: number, s: string, c = "#e8a33d", k = 1, ink = "#20262e") => {
  const w = g.textW(s, k) + 14 + 2 * k, h = 9 * k + 5;
  g.card(x - w / 2, y - h, w, h, c);
  g.rect(x - w / 2 + 4, y - h / 2 - 1, 3, 3, INKLINE);
  g.text(s, x - w / 2 + 11, y - h + 4, ink, k);
};
export const cross = (g: G, x: number, y: number, r: number, p = 1, c = "#c2523c", t = 4) => {
  const a = Math.min(1, p * 2), b = Math.max(0, p * 2 - 1);
  if (a > 0) { g.line(x - r, y - r, x - r + 2 * r * a, y - r + 2 * r * a, INKLINE, t + 2); g.line(x - r + 1, y - r + 1, x - r + 2 * r * a + 1, y - r + 2 * r * a + 1, c, t); }
  if (b > 0) { g.line(x + r, y - r, x + r - 2 * r * b, y - r + 2 * r * b, INKLINE, t + 2); g.line(x + r + 1, y - r + 1, x + r - 2 * r * b + 1, y - r + 2 * r * b + 1, c, t); }
};
export const tick = (g: G, x: number, y: number, r: number, c = "#3c9a8f", t = 3) => {
  g.line(x - r, y, x - r / 3, y + r * 0.7, c, t); g.line(x - r / 3, y + r * 0.7, x + r, y - r * 0.8, c, t);
};
export const padlock = (g: G, x: number, y: number, c = "#e8a33d", open = 0) => {
  const l = Math.round(open * 6);
  g.rect(x - 7, y - 20 - l, 14, 3, INKLINE); g.rect(x - 7, y - 20 - l, 4, 12, INKLINE); if (!open) g.rect(x + 3, y - 20, 4, 12, INKLINE); else g.rect(x + 3, y - 20 - l, 4, 6, INKLINE);
  g.rect(x - 6, y - 19 - l, 12, 1, "#aab0b8"); g.rect(x - 6, y - 19 - l, 2, 10, "#aab0b8"); g.rect(x + 4, y - 19 - l, 2, open ? 5 : 10, "#aab0b8");
  g.card(x - 10, y - 11, 20, 15, c); g.disc(x, y - 5, 2, INKLINE); g.rect(x, y - 4, 1, 5, INKLINE);
};
/** A flip-era handset; the screen is painted by the callback in screen coordinates */
export const handset = (g: G, x: number, y: number, screen: (g: G, x: number, y: number, w: number, h: number) => void, c = "#4f6a8c") => {
  g.card(x - 36, y - 78, 72, 156, c); g.rect(x - 35, y - 74, 3, 148, shade(c, 1.25));
  g.rect(x - 9, y - 70, 18, 2, INKLINE);
  g.card(x - 29, y - 62, 58, 58, "#b9cdb0"); screen(g, x - 27, y - 60, 54, 54);
  g.card(x - 8, y + 2, 16, 9, "#e9e4da");
  for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) g.card(x - 27 + i * 19, y + 17 + r * 14, 16, 10, "#e9e4da");
};
/** A chunky desktop monitor */
export const monitor = (g: G, x: number, y: number, w: number, h: number, screen: (g: G, x: number, y: number, w: number, h: number) => void, c = "#b9b2a2") => {
  g.card(x - w / 2 - 9, y - 9, w + 18, h + 24, c); g.rect(x - w / 2 - 8, y - 8, w + 16, 2, shade(c, 1.2));
  g.rect(x - w / 2 - 1, y - 1, w + 2, h + 2, INKLINE);
  g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(Math.round(x - w / 2), Math.round(y), Math.round(w), Math.round(h)); g.ctx.clip();
  screen(g, Math.round(x - w / 2), y, w, h);
  g.ctx.restore();
  g.rect(x + w / 2 - 4, y + h + 6, 5, 3, "#3c9a8f");
  g.poly([[x - 26, y + h + 15], [x + 26, y + h + 15], [x + 38, y + h + 27], [x - 38, y + h + 27]], INKLINE); g.poly([[x - 25, y + h + 15], [x + 25, y + h + 15], [x + 36, y + h + 26], [x - 36, y + h + 26]], shade(c, 0.85));
};
/** Mobile phone, touch era */
export const slab = (g: G, x: number, y: number, w: number, h: number, screen: (g: G, x: number, y: number, w: number, h: number) => void) => {
  g.card(x - w / 2, y, w, h, "#2a313b"); g.rect(x - w / 2 + 3, y + 5, w - 6, h - 12, "#0f1318"); screen(g, x - w / 2 + 3, y + 5, w - 6, h - 12);
  g.rect(x - 3, y + h - 5, 6, 2, "#7c8590");
};
