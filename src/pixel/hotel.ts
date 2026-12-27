import { G, INKLINE, clamp01, easeOut, mixHex, pick, rand, shade, Scene, type Pt } from "./engine";
import { guest, HEAD, heading, person, type Dir, type Look, type Pose, type Who } from "./people";

export type RoomLook = { wall?: string; floor?: string; floor2?: string; h?: number; door?: boolean; windows?: number; skirting?: string; stripe?: boolean; dark?: number };

const wallR = (g: G, x0: number, x1: number, z0: number, z1: number, c: string) => g.poly([g.iso(x0, 0, z1), g.iso(x1, 0, z1), g.iso(x1, 0, z0), g.iso(x0, 0, z0)], c);
const wallL = (g: G, y0: number, y1: number, z0: number, z1: number, c: string) => g.poly([g.iso(0, y1, z1), g.iso(0, y0, z1), g.iso(0, y0, z0), g.iso(0, y1, z0)], c);

/** An open-fronted isometric room, w x d tiles; g.origin is its back corner */
export const room = (g: G, w: number, d: number, o: RoomLook = {}) => {
  const { wall = "#4f7cac", floor = "#b98a5a", floor2 = shade(floor, 0.9), h = 92, door = false, windows = 0, stripe = false } = o;
  const ox = g.ox, oy = g.oy;
  g.sprite("room" + JSON.stringify([w, d, wall, floor, floor2, h, door, windows, stripe, ox, oy]), g.w, g.h, 0, 0, (q) => {
    q.origin(ox, oy);
    const top = shade(wall, 1.25);
    // slab
    q.poly([q.iso(0, d), q.iso(w, d), q.iso(w, d, -7), q.iso(0, d, -7)], shade(floor, 0.55));
    q.poly([q.iso(w, d), q.iso(w, 0), q.iso(w, 0, -7), q.iso(w, d, -7)], shade(floor, 0.42));
    for (let x = 0; x < w; x++) for (let y = 0; y < d; y++) q.tile(x, y, 1, 1, (x + y) % 2 ? floor2 : floor);
    wallL(q, 0, d, 0, h, shade(wall, 0.82)); wallR(q, 0, w, 0, h, wall);
    if (stripe) { for (let x = 0; x < w; x++) wallR(q, x, x + 0.5, 0, h, shade(wall, 1.08)); for (let y = 0; y < d; y++) wallL(q, y, y + 0.5, 0, h, shade(wall, 0.88)); }
    wallR(q, 0, w, 0, 6, shade(wall, 0.6)); wallL(q, 0, d, 0, 6, shade(wall, 0.5));
    wallR(q, 0, w, h, h + 5, top); wallL(q, 0, d, h, h + 5, shade(top, 0.9));
    if (door) { const m = d / 2; wallL(q, m - 0.75, m + 0.75, 0, 62, INKLINE); wallL(q, m - 0.65, m + 0.65, 0, 59, "#0c0f13"); wallL(q, m - 0.65, m - 0.1, 0, 59, "#5b3b25"); }
    for (let i = 0; i < windows; i++) {
      const a = ((i + 0.5) * w) / windows; wallR(q, a - 0.62, a + 0.62, 34, 72, INKLINE); wallR(q, a - 0.55, a + 0.55, 36, 70, "#22384f"); wallR(q, a - 0.03, a + 0.03, 36, 70, "#e9e4da"); wallR(q, a - 0.55, a + 0.55, 52, 54, "#e9e4da");
      const p = q.iso(a + 0.25, 0, 64); q.rect(p[0], p[1], 2, 2, "#e9e4da");
    }
    const L = (p: Pt, r: Pt) => q.line(p[0], p[1], r[0], r[1], INKLINE);
    L(q.iso(0, 0, h + 5), q.iso(w, 0, h + 5)); L(q.iso(0, 0, h + 5), q.iso(0, d, h + 5)); L(q.iso(w, 0, h + 5), q.iso(w, 0, 0)); L(q.iso(0, d, h + 5), q.iso(0, d, -7)); L(q.iso(0, d, -7), q.iso(w, d, -7)); L(q.iso(w, d, -7), q.iso(w, 0, -7)); L(q.iso(w, 0, 0), q.iso(w, 0, -7));
  }, 0, 0);
};

/** Something hung on the right-hand wall: a panel with pixel text */
export const wallSign = (g: G, x: number, z: number, s: string, c = "#e8a33d", ink = "#20262e", k = 1, y = 0) => {
  const w = (g.textW(s, k) + 10) / 20;
  const p = (a: number, b: number) => g.iso(a, y, b);
  const hh = 9 * k + 6;
  g.poly([p(x - 0.05, z + hh + 1), p(x + w + 0.05, z + hh + 1), p(x + w + 0.05, z - 1), p(x - 0.05, z - 1)], INKLINE);
  g.poly([p(x, z + hh), p(x + w, z + hh), p(x + w, z), p(x, z)], c);
  const [a, b] = p(x + 0.25, z + hh - 4);
  g.isoText(s, a, b, ink, k, 1);
};

export type TowerLook = { floors: number; dx?: number; dy?: number; fh?: number; wall?: string; sign?: string; signC?: string; lit?: (i: number) => number; door?: boolean; glow?: string; dim?: number; roof?: boolean };
/** The hotel from outside. x, y = back corner of its footprint in tiles. */
export const tower = (g: G, x: number, y: number, o: TowerLook) => {
  const { floors, dx = 5, dy = 5, fh = 24, wall = "#7a5a50", sign, signC = "#e8a33d", lit = () => 1, door = true, glow = "#ffd37a", dim = 0, roof = true } = o;
  const H = floors * fh + (door ? 34 : 0) + 6;
  const base = door ? 34 : 0;
  const W = mixHex(wall, "#141920", dim);
  g.box(x, y, 0, dx, dy, H, W);
  g.box(x - 0.12, y - 0.12, H, dx + 0.24, dy + 0.24, 6, shade(W, 1.12));
  if (roof) { g.box(x + dx * 0.3, y + dy * 0.3, H + 6, dx * 0.35, dy * 0.35, 14, shade(W, 0.9)); }
  let n = 0;
  const off = mixHex("#26303d", "#10141a", dim);
  for (let f = floors - 1; f >= 0; f--) {
    const z = base + f * fh + 6;
    for (let i = 0; i < dx; i++) {
      const p = lit(n++), a = x + i + 0.27, b = a + 0.46, Y = y + dy;
      g.poly([g.iso(a - 0.05, Y, z + 15), g.iso(b + 0.05, Y, z + 15), g.iso(b + 0.05, Y, z - 1), g.iso(a - 0.05, Y, z - 1)], INKLINE);
      g.poly([g.iso(a, Y, z + 14), g.iso(b, Y, z + 14), g.iso(b, Y, z), g.iso(a, Y, z)], mixHex(off, glow, p));
    }
    for (let i = 0; i < dy; i++) {
      const p = lit(n++), a = y + dy - i - 0.27, b = a - 0.46, X = x + dx;
      g.poly([g.iso(X, a + 0.05, z + 15), g.iso(X, b - 0.05, z + 15), g.iso(X, b - 0.05, z - 1), g.iso(X, a + 0.05, z - 1)], INKLINE);
      g.poly([g.iso(X, a, z + 14), g.iso(X, b, z + 14), g.iso(X, b, z), g.iso(X, a, z)], mixHex(shade(off, 0.9), shade(glow, 0.86), p));
    }
  }
  if (door) {
    const Y = y + dy, m = x + dx / 2;
    g.poly([g.iso(m - 0.85, Y, 32), g.iso(m + 0.85, Y, 32), g.iso(m + 0.85, Y, 0), g.iso(m - 0.85, Y, 0)], INKLINE);
    g.poly([g.iso(m - 0.75, Y, 30), g.iso(m + 0.75, Y, 30), g.iso(m + 0.75, Y, 0), g.iso(m - 0.75, Y, 0)], mixHex("#ffe0a0", "#1a2028", dim));
    g.box(m - 1.1, Y, 33, 2.2, 0.6, 5, "#c2523c");
  }
  if (sign) {
    const [a, b] = g.iso(x + dx, y + dy, H + 2);
    const k = 2, h = sign.length * 17 + 8;
    g.card(a - 10, b + 6, 21, h, mixHex(signC, "#2a313b", dim)); [...sign].forEach((ch, i) => g.text(ch, a + 1, b + 11 + i * 17, dim > 0.6 ? "#7c8590" : "#20262e", k, "c"));
  }
  return H;
};

/** Night sky with fixed stars and a far skyline */
export const night = (g: G, seed = 1, sky = "#141b27", skyline = true) => {
  g.sprite("night" + seed + sky + skyline, g.w, g.h, 0, 0, (q) => {
    q.rect(0, 0, q.w, q.h, sky);
    for (let i = 0; i < 70; i++) q.rect(rand(i, seed) * q.w, rand(i, seed + 5) * q.h * 0.6, 1 + (i % 7 === 0 ? 1 : 0), 1, i % 5 ? "#4a5566" : "#9aa4b2");
    if (skyline) for (let i = 0; i < 34; i++) { const h = 40 + rand(i, seed + 9) * 70, X = i * 20 - 10; q.rect(X, 235 - h, 19, h + 200, i % 2 ? "#1b2330" : "#18202b"); for (let k = 0; k < 5; k++) if (rand(i * 9 + k, 3) > 0.62) q.rect(X + 4 + (k % 2) * 7, 243 - h + k * 9, 3, 4, "#3d4654"); }
  }, 0, 0);
};

/** Position of a guest moving along waypoints at `speed` tiles a second, resting between legs */
export type Mover = { x: number; y: number; pose: Pose; dir: Dir; f: number };
export const along = (t: number, pts: Pt[], speed = 2, rest = 0, start = 0): Mover => {
  let u = Math.max(0, t - start);
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), T = len / speed;
    if (u <= T) { const p = T ? u / T : 1; return { x: a[0] + (b[0] - a[0]) * p, y: a[1] + (b[1] - a[1]) * p, pose: u > 0 ? "walk" : "stand", dir: heading(b[0] - a[0], b[1] - a[1]), f: t * 7 }; }
    u -= T;
    if (u <= rest || i === pts.length - 2) return { x: b[0], y: b[1], pose: "stand", dir: heading(b[0] - a[0], b[1] - a[1]), f: 0 };
    u -= rest;
  }
  return { x: pts[0][0], y: pts[0][1], pose: "stand", dir: "se", f: 0 };
};

/** A guest pottering about a w x d room for ever, one axis at a time, always inside the room */
export const wander = (i: number, t: number, w: number, d: number, speed = 1.7): Mover => {
  const at = (k: number): Pt => [0.7 + rand(i * 31 + k, 11) * (w - 1.4), 0.7 + rand(i * 31 + k, 12) * (d - 1.4)];
  let u = t + rand(i, 13) * 6 + 0.001, k = 0;
  for (;;) {
    const a = at(k), b = at(k + 1);
    const l1 = Math.abs(b[0] - a[0]) / speed, l2 = Math.abs(b[1] - a[1]) / speed, r = 0.7 + rand(i * 7 + k, 14) * 2.2;
    if (u < l1) return { x: a[0] + ((b[0] - a[0]) * u) / l1, y: a[1], pose: "walk", dir: heading(b[0] - a[0], 0), f: t * 7 + i };
    u -= l1;
    if (u < l2) return { x: b[0], y: a[1] + ((b[1] - a[1]) * u) / l2, pose: "walk", dir: heading(0, b[1] - a[1]), f: t * 7 + i };
    u -= l2;
    if (u < r) return { x: b[0], y: b[1], pose: "stand", dir: rand(i + k, 15) > 0.5 ? "se" : "sw", f: 0 };
    u -= r;
    k++;
  }
};

export const put = (g: G, s: Scene, m: { x: number; y: number; pose?: Pose; dir?: Dir; f?: number }, look: Look, extra: Partial<Who> & { z?: number; bubble?: Parameters<G["bubble"]>[2]; a?: number } = {}) =>
  s.add(m.x + m.y, () => {
    const [X, Y] = g.iso(m.x, m.y, extra.z ?? 0);
    g.alpha(extra.a ?? 1, () => {
      person(g, X, Y, { look, pose: extra.pose ?? m.pose, dir: extra.dir ?? m.dir, f: extra.f ?? m.f, item: extra.item, shadow: extra.shadow });
      if (extra.bubble) g.bubble(X, Y - HEAD - (extra.pose === "sit" ? -6 : 2), extra.bubble);
    });
  });

/** Pop-up amount of an intermittent chat bubble for guest i (0 = none) */
export const chat = (i: number, t: number, every = 4.2, hold = 1.9) => {
  const u = (t + rand(i, 21) * every) % every;
  return u < hold ? (u < 0.18 ? u / 0.18 : u > hold - 0.15 ? (hold - u) / 0.15 : 1) : 0;
};

/** n guests chatting and wandering in a room */
export const crowd = (g: G, s: Scene, t: number, n: number, w: number, d: number, o: { seed?: number; talk?: boolean | ((i: number) => string | undefined); lookOf?: (i: number) => Look; alpha?: (i: number) => number; every?: number } = {}) => {
  for (let i = 0; i < n; i++) {
    const k = i + (o.seed ?? 0) * 100;
    const m = wander(k, t, w, d);
    const p = o.talk === false ? 0 : chat(k, t, o.every ?? 4.2);
    const text = typeof o.talk === "function" ? o.talk(i) : undefined;
    put(g, s, m, o.lookOf ? o.lookOf(i) : guest(k), { a: o.alpha ? clamp01(o.alpha(i)) : 1, bubble: p > 0 ? { pop: easeOut(p), lines: 1 + (k % 2), w: 22 + (k % 3) * 7, seed: k, text } : undefined });
  }
};

export { guest, person, pick, HEAD };
