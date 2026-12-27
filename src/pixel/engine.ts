/**
 * Pixel-room engine: draws isometric rooms, furniture and little guests as hard-edged pixel art on a
 * small canvas that is scaled up without smoothing. Everything is original art in the Ledger palette.
 * All drawing is a pure function of time, so renders are frame-exact.
 */

/** Half a floor tile, in logical pixels (a tile is 40 x 20) */
export const TW = 20;
export const TH = 10;
export const INKLINE = "#171b22";

const cache = new Map<string, HTMLCanvasElement>();

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const memoShade = new Map<string, string>();
/** Lighten (k > 1) or darken (k < 1) a #rrggbb colour */
export const shade = (c: string, k: number) => {
  const key = c + k;
  let v = memoShade.get(key);
  if (!v) {
    v = "#" + hex(c).map((x) => Math.max(0, Math.min(255, Math.round(k > 1 ? x + (255 - x) * (k - 1) : x * k))).toString(16).padStart(2, "0")).join("");
    memoShade.set(key, v);
  }
  return v;
};
export const mixHex = (a: string, b: string, p: number) => {
  const x = hex(a), y = hex(b), q = Math.max(0, Math.min(1, p));
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * q).toString(16).padStart(2, "0")).join("");
};

export type Pt = [number, number];

/** 5 x 7 pixel font, one byte per column (bit 0 = top) */
const FONT: Record<string, number[]> = {
  " ": [0, 0, 0], "!": [0x5f], '"': [7, 0, 7], "#": [0x14, 0x7f, 0x14, 0x7f, 0x14], $: [0x24, 0x2a, 0x7f, 0x2a, 0x12], "%": [0x23, 0x13, 8, 0x64, 0x62],
  "&": [0x36, 0x49, 0x55, 0x22, 0x50], "'": [7], "(": [0x1c, 0x22, 0x41], ")": [0x41, 0x22, 0x1c], "*": [0x14, 8, 0x3e, 8, 0x14], "+": [8, 8, 0x3e, 8, 8],
  ",": [0x50, 0x30], "-": [8, 8, 8, 8], ".": [0x60, 0x60], "/": [0x20, 0x10, 8, 4, 2], ":": [0x36, 0x36], "?": [2, 1, 0x51, 9, 6], "@": [0x32, 0x49, 0x79, 0x41, 0x3e],
  "0": [0x3e, 0x51, 0x49, 0x45, 0x3e], "1": [0x42, 0x7f, 0x40], "2": [0x42, 0x61, 0x51, 0x49, 0x46], "3": [0x21, 0x41, 0x45, 0x4b, 0x31], "4": [0x18, 0x14, 0x12, 0x7f, 0x10],
  "5": [0x27, 0x45, 0x45, 0x45, 0x39], "6": [0x3c, 0x4a, 0x49, 0x49, 0x30], "7": [1, 0x71, 9, 5, 3], "8": [0x36, 0x49, 0x49, 0x49, 0x36], "9": [6, 0x49, 0x49, 0x29, 0x1e],
  A: [0x7e, 0x11, 0x11, 0x11, 0x7e], B: [0x7f, 0x49, 0x49, 0x49, 0x36], C: [0x3e, 0x41, 0x41, 0x41, 0x22], D: [0x7f, 0x41, 0x41, 0x22, 0x1c], E: [0x7f, 0x49, 0x49, 0x49, 0x41],
  F: [0x7f, 9, 9, 9, 1], G: [0x3e, 0x41, 0x49, 0x49, 0x7a], H: [0x7f, 8, 8, 8, 0x7f], I: [0x41, 0x7f, 0x41], J: [0x20, 0x40, 0x41, 0x3f, 1], K: [0x7f, 8, 0x14, 0x22, 0x41],
  L: [0x7f, 0x40, 0x40, 0x40, 0x40], M: [0x7f, 2, 0xc, 2, 0x7f], N: [0x7f, 4, 8, 0x10, 0x7f], O: [0x3e, 0x41, 0x41, 0x41, 0x3e], P: [0x7f, 9, 9, 9, 6], Q: [0x3e, 0x41, 0x51, 0x21, 0x5e],
  R: [0x7f, 9, 0x19, 0x29, 0x46], S: [0x46, 0x49, 0x49, 0x49, 0x31], T: [1, 1, 0x7f, 1, 1], U: [0x3f, 0x40, 0x40, 0x40, 0x3f], V: [0x1f, 0x20, 0x40, 0x20, 0x1f], W: [0x3f, 0x40, 0x38, 0x40, 0x3f],
  X: [0x63, 0x14, 8, 0x14, 0x63], Y: [7, 8, 0x70, 8, 7], Z: [0x61, 0x51, 0x49, 0x45, 0x43], "€": [0x14, 0x3e, 0x55, 0x55, 0x41], "£": [0x48, 0x7e, 0x49, 0x41, 0x42],
  a: [0x20, 0x54, 0x54, 0x54, 0x78], b: [0x7f, 0x48, 0x44, 0x44, 0x38], c: [0x38, 0x44, 0x44, 0x44], d: [0x38, 0x44, 0x44, 0x48, 0x7f], e: [0x38, 0x54, 0x54, 0x54, 0x18],
  f: [8, 0x7e, 9, 1], g: [0x18, 0xa4, 0xa4, 0xa4, 0x7c], h: [0x7f, 8, 4, 4, 0x78], i: [0x7d], j: [0x80, 0x80, 0x7d], k: [0x7f, 0x10, 0x28, 0x44], l: [0x7f],
  m: [0x7c, 4, 0x18, 4, 0x78], n: [0x7c, 8, 4, 4, 0x78], o: [0x38, 0x44, 0x44, 0x44, 0x38], p: [0xfc, 0x24, 0x24, 0x24, 0x18], q: [0x18, 0x24, 0x24, 0x18, 0xfc], r: [0x7c, 8, 4, 4],
  s: [0x48, 0x54, 0x54, 0x54, 0x20], t: [4, 0x3f, 0x44, 0x40], u: [0x3c, 0x40, 0x40, 0x20, 0x7c], v: [0x1c, 0x20, 0x40, 0x20, 0x1c], w: [0x3c, 0x40, 0x30, 0x40, 0x3c],
  x: [0x44, 0x28, 0x10, 0x28, 0x44], y: [0x1c, 0xa0, 0xa0, 0xa0, 0x7c], z: [0x44, 0x64, 0x54, 0x4c, 0x44],
};

export class G {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Screen position of floor point (0, 0, 0) */
  ox = 0;
  oy = 0;
  constructor(ctx: CanvasRenderingContext2D, w: number, h: number) {
    this.ctx = ctx;
    this.w = w;
    this.h = h;
    ctx.imageSmoothingEnabled = false;
  }
  origin(x: number, y: number) {
    this.ox = Math.round(x);
    this.oy = Math.round(y);
    return this;
  }
  iso(x: number, y: number, z = 0): Pt {
    return [this.ox + (x - y) * TW, this.oy + (x + y) * TH - z];
  }
  alpha(a: number, f: () => void) {
    if (a <= 0) return;
    const old = this.ctx.globalAlpha;
    this.ctx.globalAlpha = old * Math.min(1, a);
    f();
    this.ctx.globalAlpha = old;
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    this.ctx.fillStyle = c;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  frame(x: number, y: number, w: number, h: number, c: string) {
    this.rect(x, y, w, 1, c);
    this.rect(x, y + h - 1, w, 1, c);
    this.rect(x, y, 1, h, c);
    this.rect(x + w - 1, y, 1, h, c);
  }
  /** Rounded (2 px corner) box with a dark outline */
  card(x: number, y: number, w: number, h: number, c: string, o = INKLINE) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    this.rect(x + 2, y, w - 4, h, o);
    this.rect(x, y + 2, w, h - 4, o);
    this.rect(x + 1, y + 1, w - 2, h - 2, o);
    this.rect(x + 2, y + 1, w - 4, h - 2, c);
    this.rect(x + 1, y + 2, w - 2, h - 4, c);
  }
  /** Convex polygon, hard-edged */
  poly(pts: Pt[], c: string) {
    const ys = pts.map((p) => p[1]);
    const y0 = Math.max(-2000, Math.round(Math.min(...ys)));
    const y1 = Math.min(2000, Math.round(Math.max(...ys)));
    this.ctx.fillStyle = c;
    for (let y = y0; y < y1; y++) {
      const m = y + 0.5;
      let a = Infinity, b = -Infinity;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        if (p[1] === q[1]) continue;
        if (m < Math.min(p[1], q[1]) || m > Math.max(p[1], q[1])) continue;
        const x = p[0] + ((m - p[1]) / (q[1] - p[1])) * (q[0] - p[0]);
        if (x < a) a = x;
        if (x > b) b = x;
      }
      if (b > a) {
        const l = Math.round(a);
        this.ctx.fillRect(l, y, Math.max(1, Math.round(b) - l), 1);
      }
    }
  }
  line(x0: number, y0: number, x1: number, y1: number, c: string, t = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    this.ctx.fillStyle = c;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), t, t);
  }
  disc(cx: number, cy: number, r: number, c: string, ry = r) {
    this.ctx.fillStyle = c;
    for (let y = -Math.floor(ry); y <= Math.floor(ry); y++) {
      const hw = Math.round(r * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.3)) ** 2)));
      if (hw > 0) this.ctx.fillRect(Math.round(cx) - hw, Math.round(cy) + y, hw * 2 + 1, 1);
    }
  }
  /** Floor diamond covering tiles x..x+w, y..y+d */
  tile(x: number, y: number, w: number, d: number, c: string, z = 0) {
    this.poly([this.iso(x, y, z), this.iso(x + w, y, z), this.iso(x + w, y + d, z), this.iso(x, y + d, z)], c);
  }
  /** Isometric box. x, y, dx, dy in tiles; z, dz in pixels. */
  box(x: number, y: number, z: number, dx: number, dy: number, dz: number, c: string, o: string | null = INKLINE, top?: string) {
    const A = this.iso(x, y, z + dz), B = this.iso(x + dx, y, z + dz), D = this.iso(x + dx, y + dy, z + dz), E = this.iso(x, y + dy, z + dz);
    const b = this.iso(x + dx, y, z), d = this.iso(x + dx, y + dy, z), e = this.iso(x, y + dy, z);
    if (dz > 0) {
      this.poly([E, D, d, e], c);
      this.poly([D, B, b, d], shade(c, 0.74));
    }
    this.poly([A, B, D, E], top ?? shade(c, 1.22));
    if (o) {
      const L = (p: Pt, q: Pt, k = o) => this.line(p[0], p[1], q[0], q[1], k);
      L(A, B); L(A, E); L(E, e); L(B, b); L(e, d); L(d, b);
      const hi = shade(c, 1.42);
      L(E, D, hi); L(D, B, hi); L(D, d, shade(c, 0.6));
    }
  }
  /** A drawing cached on its own canvas; (ax, ay) is the anchor inside it. Returns nothing; blits at (x, y). */
  sprite(key: string, w: number, h: number, ax: number, ay: number, paint: (g: G) => void, x: number, y: number, flip = false) {
    let cv = cache.get(key);
    if (!cv) {
      cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const g = new G(cv.getContext("2d")!, w, h);
      g.origin(ax, ay);
      paint(g);
      cache.set(key, cv);
    }
    const X = Math.round(x), Y = Math.round(y);
    if (flip) {
      this.ctx.save();
      this.ctx.translate(X, 0);
      this.ctx.scale(-1, 1);
      this.ctx.drawImage(cv, -ax, Y - ay);
      this.ctx.restore();
    } else this.ctx.drawImage(cv, X - ax, Y - ay);
  }
  textW(s: string, k = 1) {
    return [...s].reduce((a, ch) => a + ((FONT[ch] ?? FONT["?"]).length + 1) * k, -k);
  }
  text(s: string, x: number, y: number, c: string, k = 1, align: "l" | "c" | "r" = "l") {
    let X = Math.round(align === "c" ? x - this.textW(s, k) / 2 : align === "r" ? x - this.textW(s, k) : x);
    const Y = Math.round(y);
    this.ctx.fillStyle = c;
    for (const ch of s) {
      const cols = FONT[ch] ?? FONT["?"];
      cols.forEach((bits, i) => {
        for (let r = 0; r < 8; r++) if (bits & (1 << r)) this.ctx.fillRect(X + i * k, Y + r * k, k, k);
      });
      X += (cols.length + 1) * k;
    }
  }
  /** Text sheared along an isometric wall: dir 1 runs right-down (the y = 0 side), -1 runs right-up (the front-right face) */
  isoText(s: string, x: number, y: number, c: string, k = 1, dir: 1 | -1 = 1) {
    let X = Math.round(x);
    this.ctx.fillStyle = c;
    for (const ch of s) {
      const cols = FONT[ch] ?? FONT["?"];
      cols.forEach((bits, i) => {
        for (let q = 0; q < k; q++) {
          const px = X + i * k + q, dy = Math.floor((px - Math.round(x)) / 2) * dir;
          for (let r = 0; r < 8; r++) if (bits & (1 << r)) this.ctx.fillRect(px, Math.round(y) + r * k + dy, 1, k);
        }
      });
      X += (cols.length + 1) * k;
    }
  }
  /** Speech bubble whose tail points at (x, y). `text` is real pixel type; without it the bubble holds `lines` grey bars. */
  bubble(x: number, y: number, o: { text?: string; lines?: number; w?: number; fill?: string; ink?: string; pop?: number; seed?: number; k?: number } = {}) {
    const p = o.pop ?? 1;
    if (p <= 0.02) return;
    const k = o.k ?? 1;
    const n = o.lines ?? 1;
    const rows = o.text ? o.text.split("\n") : [];
    const w0 = o.w ?? (o.text ? Math.max(...rows.map((r) => this.textW(r, k))) + 10 : 26);
    const h0 = o.text ? rows.length * 9 * k + 6 : 6 + n * 5;
    const w = Math.max(6, Math.round(w0 * Math.min(1, p))), h = Math.max(5, Math.round(h0 * Math.min(1, p)));
    const X = Math.round(x - w / 2), Y = Math.round(y - h - 5);
    const fill = o.fill ?? "#efeae0";
    this.card(X, Y, w, h, fill);
    this.rect(x - 2, Y + h - 1, 5, 1, fill);
    this.rect(x - 2, Y + h, 4, 1, fill); this.rect(x - 3, Y + h, 1, 1, INKLINE); this.rect(x + 2, Y + h, 1, 1, INKLINE);
    this.rect(x - 1, Y + h + 1, 2, 1, fill); this.rect(x - 2, Y + h + 1, 1, 1, INKLINE); this.rect(x + 1, Y + h + 1, 1, 1, INKLINE);
    this.rect(x - 1, Y + h + 2, 2, 1, INKLINE);
    if (p < 0.9) return;
    if (o.text) rows.forEach((r, i) => this.text(r, X + w / 2, Y + 4 * Math.min(k, 1) + 0 + i * 9 * k, o.ink ?? "#20262e", k, "c"));
    else for (let i = 0; i < n; i++) this.rect(X + 4, Y + 4 + i * 5, Math.max(6, (w - 8) * (0.55 + 0.45 * (((o.seed ?? 1) * 37 + i * 53) % 100) / 100)), 2, o.ink ?? "#8a919b");
  }
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** 0..1 between two times */
export const ramp = (t: number, a: number, d: number) => clamp01((t - a) / d);
export const easeOut = (p: number) => 1 - (1 - p) ** 3;
export const easeIn = (p: number) => p ** 3;
export const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
/** Pop with a small overshoot */
export const pop = (t: number, at: number, d = 0.35) => {
  const p = clamp01((t - at) / d);
  return p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
};
/** Height of a thing dropped at time `at`: falls from h, lands with one small bounce */
export const drop = (t: number, at: number, h = 160, d = 0.45) => {
  if (t < at) return null;
  const p = (t - at) / d;
  if (p < 1) return h * (1 - p * p);
  const q = (p - 1) / 0.5;
  return q < 1 ? 7 * 4 * q * (1 - q) : 0;
};
/** Repeatable 0..1 noise for item i (integers), one stream per salt */
export const rand = (i: number, salt = 1) => {
  let h = Math.imul(Math.floor(i) + 1, 0x9e3779b1) ^ Math.imul(salt + 11, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
export const pick = <T,>(a: T[], i: number, salt = 1) => a[Math.floor(rand(i, salt) * a.length) % a.length];

/** Collects things standing on the floor and draws them back to front */
export class Scene {
  items: { d: number; f: () => void }[] = [];
  add(depth: number, f: () => void) {
    this.items.push({ d: depth, f });
  }
  flush() {
    this.items.sort((a, b) => a.d - b.d).forEach((i) => i.f());
    this.items = [];
  }
}
