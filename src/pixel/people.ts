import { G, INKLINE, pick, rand, shade } from "./engine";

export type Hair = "short" | "long" | "bun" | "curly" | "spike" | "bald" | "bob";
export type Hat = "police" | "burger" | "cap" | "crown" | "beanie" | "helmet" | "party" | "fedora" | "band";
export type Item = "candle" | "torch" | "box" | "phone" | "tray" | "case" | "snowball" | "coin" | "placard" | "guitar" | "sticks" | "mic" | "camera";
export type Look = { skin: string; hair: Hair; hairC: string; top: string; legs: string; shoes?: string; hat?: Hat; hatC?: string; beard?: boolean; glasses?: boolean; tie?: string; skirt?: boolean; suit?: boolean; tall?: number };
export type Pose = "stand" | "walk" | "sit" | "wave" | "dance" | "hold" | "throw" | "sad";
export type Dir = "se" | "sw" | "ne" | "nw";

const SKINS = ["#f0c8a4", "#e0a878", "#c98a5c", "#9a6240", "#6f4630", "#f4d6b8"];
const HAIRC = ["#3a2c22", "#5b3b25", "#8a5a30", "#c98f3f", "#23252b", "#a84a32", "#6b6f78", "#d9c08a"];
const TOPS = ["#e8a33d", "#3c9a8f", "#c2523c", "#4f7cac", "#8e7cc3", "#d98c7a", "#6a9a55", "#e9e4da", "#d06a8c", "#5a6472"];
const LEGS = ["#2f3a4a", "#4a3b32", "#3a4a63", "#5a6472", "#6b4a5a", "#28303a"];

/** A made-up guest; the same seed always gives the same guest */
export const guest = (i: number, over: Partial<Look> = {}): Look => ({
  skin: pick(SKINS, i, 1),
  hair: pick<Hair>(["short", "long", "bun", "curly", "spike", "bob", "short"], i, 2),
  hairC: pick(HAIRC, i, 3),
  top: pick(TOPS, i, 4),
  legs: pick(LEGS, i, 5),
  hat: rand(i, 6) > 0.86 ? pick<Hat>(["cap", "beanie"], i, 7) : undefined,
  hatC: pick(TOPS, i, 8),
  glasses: rand(i, 9) > 0.88,
  skirt: rand(i, 10) > 0.8,
  ...over,
});

const W = 34, H = 58, AX = 17, AY = 54;

class Bits {
  px = new Map<number, string>();
  set(x: number, y: number, c: string) {
    if (x >= 0 && y >= 0 && x < W && y < H) this.px.set(y * W + x, c);
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }
  /** Rounded block */
  blob(x: number, y: number, w: number, h: number, c: string, r = 2) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, i - (w - 1 - r), 0), dy = Math.max(r - j, j - (h - 1 - r), 0);
        if (dx + dy <= r) this.set(x + i, y + j, c);
      }
  }
}

/** Paints one guest, facing right (front "se" or back "ne"). Left-facing guests are mirrored. */
const build = (l: Look, pose: Pose, f: number, back: boolean, item?: Item): Bits => {
  const b = new Bits();
  const sk = l.skin, skD = shade(sk, 0.82), tp = l.top, tpD = shade(tp, 0.76), lg = l.legs, lgD = shade(lg, 0.76), sh = l.shoes ?? "#20242b";
  const tall = l.tall ?? 0;
  const base = AY - 1; // sole row
  const sit = pose === "sit";
  // walk: 4 frames; legs swing, body bobs on the passing frames
  const step = pose === "walk" ? [0, 1, 0, -1][f % 4] : 0;
  const bob = pose === "walk" ? (f % 2 ? 0 : -1) : pose === "dance" ? (f % 2 ? 0 : -1) : 0;
  const legH = 11 + tall;
  const hipY = base - legH - 2 + bob;
  const Y = sit ? base - 11 : hipY; // top of the legs
  // --- legs
  if (sit) {
    b.rect(12, Y, 5, 4, lgD); b.rect(18, Y + 1, 6, 4, lg);
    b.rect(16, Y + 3, 4, 7, lgD); b.rect(21, Y + 4, 4, 6, lg);
    b.rect(16, base - 2, 5, 2, sh); b.rect(21, base - 1, 5, 2, sh);
  } else {
    const a = step * 3;
    const liftA = step > 0 ? 2 : 0, liftB = step < 0 ? 2 : 0;
    b.rect(12 - Math.round(a / 2), Y, 5, legH - liftA, lgD);
    b.rect(12 - a, Y + 6, 4, legH - 6 - liftA, lgD);
    b.rect(12 - a, base - 2 - liftA, 5, 3, sh);
    b.rect(17 + Math.round(a / 2), Y, 5, legH - liftB, lg);
    b.rect(18 + a, Y + 6, 4, legH - 6 - liftB, lg);
    b.rect(18 + a, base - 2 - liftB, 5, 3, sh);
    if (l.skirt) { b.rect(11, Y - 1, 12, 5, shade(tp, 0.9)); b.rect(10, Y + 3, 14, 2, shade(tp, 0.8)); }
  }
  // --- far arm
  const ty = Y - 13;
  const swing = step * 2;
  const armC = l.suit ? tpD : tpD;
  const upArm = pose === "wave" || pose === "throw" || (pose === "dance" && f % 2 === 0);
  if (pose === "dance" && f % 2 === 1) { b.rect(8, ty - 7, 3, 9, armC); b.rect(8, ty - 9, 3, 3, skD); }
  else { b.rect(9 - swing, ty + 1, 3, 9, armC); b.rect(9 - swing, ty + 10, 3, 3, skD); }
  // --- torso
  b.blob(11, ty, 12, 14, tp, 1);
  b.rect(11, ty + 1, 4, 12, tpD);
  if (!back) {
    if (l.suit) { b.rect(18, ty, 3, 5, "#efeae0"); b.rect(19, ty + 2, 1, 7, l.tie ?? "#c2523c"); }
    else b.rect(16, ty, 5, 1, skD);
  }
  // --- near arm + item
  const hand = (x: number, y: number) => b.rect(x, y, 3, 3, sk);
  if (upArm) { b.rect(23, ty - 6, 3, 8, tp); hand(23, ty - 9); }
  else if (pose === "hold" || item === "candle" || item === "phone" || item === "tray" || item === "box" || item === "torch") { b.rect(22, ty + 2, 3, 6, tp); b.rect(23, ty + 6, 4, 3, tp); hand(26, ty + 6); }
  else { b.rect(22 + swing, ty + 1, 3, 9, shade(tp, 1.06)); hand(22 + swing, ty + 10); }
  // --- head
  const droop = pose === "sad" ? 1 : 0;
  const hy = ty - 14 + droop, hx = 10;
  b.blob(hx, hy, 15, 14, sk, 2);
  b.rect(hx, hy + 3, 3, 8, skD);
  if (!back) {
    const ey = hy + 7 + droop;
    b.rect(hx + 7, ey, 2, 2, "#1c2027"); b.rect(hx + 12, ey, 2, 2, "#1c2027");
    b.set(hx + 7, ey, "#5a6068"); b.set(hx + 12, ey, "#5a6068");
    if (l.glasses) { for (const gx of [hx + 6, hx + 11]) { b.rect(gx, ey - 1, 4, 1, "#20242b"); b.rect(gx, ey + 2, 4, 1, "#20242b"); } b.rect(hx + 3, ey - 1, 3, 1, "#20242b"); }
    if (pose === "sad") b.rect(hx + 9, ey + 4, 3, 1, shade(sk, 0.55));
    else b.rect(hx + 9, ey + 3, 3, 1, shade(sk, 0.55));
    if (l.beard) { b.rect(hx + 5, hy + 11, 10, 3, l.hairC); b.rect(hx + 3, hy + 8, 2, 5, l.hairC); b.rect(hx + 9, hy + 11, 3, 1, shade(sk, 0.55)); }
  }
  // --- hair
  const hc = l.hairC, hD = shade(hc, 0.78);
  if (l.hair !== "bald") {
    b.blob(hx - 1, hy - 2, 17, 6, hc, 2);
    b.rect(hx - 1, hy + 1, 4, back ? 9 : 7, hD);
    if (back) b.blob(hx - 1, hy - 2, 17, 12, hc, 3);
    if (!back) b.rect(hx + 3, hy + 3, 11, 1, hc);
    if (l.hair === "long") { b.rect(hx - 2, hy + 1, 5, 17, hD); if (back) b.blob(hx - 1, hy, 17, 18, hc, 2); }
    if (l.hair === "bob") { b.rect(hx - 2, hy + 1, 5, 11, hD); if (!back) b.rect(hx + 13, hy + 2, 3, 6, hc); }
    if (l.hair === "bun") b.blob(hx + 1, hy - 7, 8, 7, hD, 2);
    if (l.hair === "spike") for (let i = 0; i < 5; i++) b.rect(hx + i * 3, hy - 4 - (i % 2), 2, 3, hc);
    if (l.hair === "curly") { b.blob(hx - 2, hy - 4, 19, 9, hc, 3); b.rect(hx - 2, hy + 1, 4, 9, hD); }
  }
  // --- hats
  const hat = l.hatC ?? "#c2523c";
  if (l.hat === "cap") { b.blob(hx - 1, hy - 3, 16, 6, hat, 2); if (!back) b.rect(hx + 10, hy + 2, 8, 2, shade(hat, 0.75)); }
  if (l.hat === "beanie") { b.blob(hx - 1, hy - 4, 17, 8, hat, 3); b.rect(hx - 1, hy + 2, 17, 2, shade(hat, 0.75)); b.rect(hx + 6, hy - 6, 3, 3, "#efeae0"); }
  if (l.hat === "police") { b.blob(hx - 2, hy - 5, 18, 6, "#27405f", 2); b.rect(hx - 1, hy + 0, 17, 2, "#171d28"); if (!back) { b.rect(hx + 8, hy + 2, 9, 2, "#11151c"); b.rect(hx + 9, hy - 3, 3, 3, "#e8a33d"); } }
  if (l.hat === "burger") { b.blob(hx, hy - 6, 15, 8, "#efeae0", 1); b.rect(hx, hy - 1, 15, 2, "#c2523c"); }
  if (l.hat === "crown") { b.rect(hx, hy - 3, 15, 4, "#e8a33d"); for (const i of [0, 6, 12]) b.rect(hx + i, hy - 6, 3, 3, "#e8a33d"); b.rect(hx + 6, hy - 2, 2, 2, "#c2523c"); }
  if (l.hat === "helmet") { b.blob(hx - 2, hy - 4, 19, 10, hat, 3); b.rect(hx - 2, hy + 4, 19, 2, shade(hat, 0.7)); }
  if (l.hat === "party") for (let i = 0; i < 9; i++) b.rect(hx + 3 + Math.floor(i / 2), hy - 10 + (9 - i) - 1 + 0, 1, 1, hat);
  if (l.hat === "party") for (let i = 0; i < 9; i++) b.rect(hx + 7 - Math.floor(i / 2), hy - 11 + i, 1 + 2 * Math.floor(i / 2), 1, i % 3 ? hat : "#efeae0");
  if (l.hat === "fedora") { b.blob(hx + 1, hy - 5, 13, 6, hat, 2); b.rect(hx - 2, hy + 0, 19, 2, shade(hat, 0.7)); b.rect(hx + 1, hy - 1, 13, 1, "#e8a33d"); }
  if (l.hat === "band") b.rect(hx - 1, hy + 2, 16, 2, hat);
  // --- things in the near hand (hand at 26, ty+6 when held out)
  const ix = 26, iy = ty + 6;
  if (item === "candle") { b.rect(ix, iy - 6, 3, 7, "#efeae0"); b.rect(ix + 1, iy - 8, 1, 2, "#5a4a3a"); }
  if (item === "phone") { b.rect(ix, iy - 5, 5, 8, "#20242b"); b.rect(ix + 1, iy - 4, 3, 5, "#9fd8d0"); }
  if (item === "torch") { b.rect(ix, iy, 6, 3, "#5a6068"); b.rect(ix + 6, iy - 1, 2, 5, "#ffe7a8"); }
  if (item === "box") { b.rect(ix - 6, iy - 6, 13, 10, "#b58a55"); b.rect(ix - 6, iy - 6, 13, 2, "#d0a66e"); b.rect(ix - 1, iy - 6, 2, 10, "#8f6a3e"); }
  if (item === "tray") { b.rect(ix - 4, iy - 1, 12, 2, "#8a919b"); b.blob(ix - 2, iy - 6, 8, 5, "#d79a4a", 1); b.rect(ix - 2, iy - 4, 8, 1, "#6a9a55"); }
  if (item === "case") { b.rect(20, ty + 13, 10, 9, "#8f5a3a"); b.rect(20, ty + 13, 10, 1, "#b87a52"); b.rect(23, ty + 11, 4, 2, "#20242b"); b.rect(24, ty + 16, 2, 2, "#e8a33d"); }
  if (item === "snowball") b.blob(22, ty - 14, 6, 6, "#f4f6f8", 2);
  if (item === "coin") { b.blob(23, ty - 15, 7, 7, "#e8a33d", 2); b.rect(26, ty - 13, 1, 3, "#a86f1e"); }
  if (item === "guitar") { b.blob(14, ty + 5, 10, 8, "#c2523c", 2); for (let i = 0; i < 9; i++) b.rect(22 + i, ty + 6 - i, 3, 2, "#5a3a26"); }
  if (item === "mic") { b.rect(24, ty - 5, 2, 7, "#20242b"); b.blob(23, ty - 9, 4, 4, "#aab0b8", 1); }
  if (item === "camera") { b.rect(ix - 5, iy - 7, 11, 7, "#20242b"); b.rect(ix + 6, iy - 6, 3, 5, "#5a6068"); }
  return b;
};

const paint = (bits: Bits) => (g: G) => {
  // soft shadow first, then a one-pixel outline round the figure
  const has = (x: number, y: number) => bits.px.has(y * W + x);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const c = bits.px.get(y * W + x);
      if (c) g.rect(x, y, 1, 1, c);
      else if ((x > 0 && has(x - 1, y)) || (x < W - 1 && has(x + 1, y)) || (y > 0 && has(x, y - 1)) || (y < H - 1 && has(x, y + 1))) g.rect(x, y, 1, 1, INKLINE);
    }
};

export type Who = { look: Look; pose?: Pose; dir?: Dir; f?: number; item?: Item; shadow?: boolean };

/** Draws a guest with its feet at screen point (x, y) */
export const person = (g: G, x: number, y: number, o: Who) => {
  const pose = o.pose ?? "stand", dir = o.dir ?? "se", f = pose === "walk" ? Math.floor(o.f ?? 0) % 4 : pose === "dance" ? Math.floor(o.f ?? 0) % 2 : 0;
  const back = dir === "ne" || dir === "nw";
  const flip = dir === "sw" || dir === "nw";
  if (o.shadow !== false) g.alpha(0.28, () => g.disc(x, y, 9, "#000000", 4));
  const key = "p" + JSON.stringify([o.look, pose, f, back, o.item]);
  g.sprite(key, W, H, AX, AY, (q) => paint(build(o.look, pose, f, back, o.item))(q), x, y, flip);
  if (o.item === "candle") {
    const s = flip ? -1 : 1;
    const cy = y - AY + (AY - 1 - 11 - 2 - 13) + 6 - 11;
    g.rect(x + s * 10 - (flip ? 1 : 0), cy, 2, 3, "#ffd070");
    g.rect(x + s * 10 - (flip ? 1 : 0), cy + 1, 1, 2, "#fff3c8");
  }
};

/** Where the top of a standing guest's head is, for bubbles */
export const HEAD = 46;

/** Direction of travel for a floor move */
export const heading = (dx: number, dy: number): Dir => (Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? "se" : "nw") : dy >= 0 ? "sw" : "ne");
