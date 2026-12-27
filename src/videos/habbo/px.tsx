import React from "react";
import { PixelStage } from "../../pixel/Stage";
import { G, INKLINE, Scene, drop, easeOut, pop, ramp } from "../../pixel/engine";
import { coin, priceTag, type Piece } from "../../pixel/furni";

/** What every shot receives: its length and a lookup from a spoken word to scene-relative seconds */
export type Ctx = { dur: number; w: (word: string, nth?: number) => number };
export type Shot = React.FC<Ctx>;

/** A shot drawn on the pixel stage, with optional Ledger cards on top */
export const px = (draw: (g: G, t: number, c: Ctx) => void, over?: (c: Ctx) => React.ReactNode, bg?: string, k: 3 | 4 | 5 = 3): Shot =>
  function PixelShot(c) {
    return (
      <>
        <PixelStage bg={bg} k={k} draw={(g, t) => draw(g, t, c)} />
        {over ? over(c) : null}
      </>
    );
  };

/** Draws at k x size around (x, y); inside the callback that point is (0, 0) */
export const big = (g: G, x: number, y: number, k: number, f: () => void) => {
  g.ctx.save();
  g.ctx.translate(Math.round(x), Math.round(y));
  g.ctx.scale(k, k);
  f();
  g.ctx.restore();
};

/** A furniture piece that falls in at `at`, optionally with a price tag that pops off it */
export const dropIn = (g: G, s: Scene, t: number, at: number, f: Piece, x: number, y: number, c?: string, o: { price?: string; d?: number; keep?: boolean } = {}) => {
  const z = drop(t, at);
  if (z === null) return;
  s.add(x + y + (o.d ?? 0.9), () => f(g, x, y, z, c));
  if (o.price) {
    const u = t - at - 0.45;
    if (u > 0 && (o.keep || u < 1.3)) s.add(99, () => { const [a, b] = g.iso(x + 0.5, y + 0.5); g.alpha(o.keep ? 1 : 1 - ramp(u, 0.95, 0.35), () => priceTag(g, a, b - 52 - (o.keep ? 0 : easeOut(Math.min(1, u)) * 14), o.price!)); });
  }
};

/** n coins flying in sequence from a to b along an arc */
export const coinStream = (g: G, t: number, from: number, to: number, a: [number, number], b: [number, number], rate = 6, lift = 40, r = 5) => {
  for (let k = 0; k < (to - from) * rate; k++) {
    const u = (t - from - k / rate) / 0.8;
    if (u <= 0 || u >= 1) continue;
    coin(g, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - lift * 4 * u * (1 - u), r);
  }
};

/** Confetti falling from the top */
export const confetti = (g: G, t: number, at: number, n = 60) => {
  if (t < at) return;
  for (let i = 0; i < n; i++) {
    const s = Math.sin(i * 91.7) * 1000, q = s - Math.floor(s), v = 60 + q * 70;
    const y = -10 - ((i * 13) % 90) + (t - at) * v;
    if (y < 362) g.rect((i * 97.3) % 640 + Math.sin(t * 2 + i) * 6, y, 4, 3, ["#e8a33d", "#3c9a8f", "#c2523c", "#e9e4da"][i % 4]);
  }
};

/** Plain box label in pixel type */
export const label = (g: G, x: number, y: number, s: string, k = 1, c = "#e9e4da", ink = "#20262e") => {
  const w = g.textW(s, k) + 8 * k, h = 7 * k + 6 + 2 * k;
  g.card(x - w / 2, y - h / 2, w, h, c);
  g.text(s, x, y - (7 * k) / 2, ink, k, "c");
};

/** Tear-off month pad. `u` counts sheets torn so far (fractional while one flies off). */
export const pad = (g: G, x: number, y: number, k: number, months: [string, string][], u: number, accent = "#c2523c") => {
  const W = 48 * k, H = 50 * k;
  const i = Math.min(months.length - 1, Math.floor(u)), f = u - i;
  const sheet = (m: [string, string], X: number, Y: number, a = 1) => g.alpha(a, () => {
    g.card(X - W / 2, Y, W, H, "#efeae0"); g.rect(X - W / 2 + 1, Y + 1, W - 2, 13 * k, accent);
    g.text(m[1], X, Y + 3 * k, "#efeae0", k, "c"); g.text(m[0], X, Y + 21 * k, "#20262e", 2 * k, "c");
  });
  g.card(x - W / 2 + 3, y + 4, W, H, "#b9b2a2");
  const nxt = months[Math.min(months.length - 1, i + 1)];
  if (f > 0.55 && i < months.length - 1) { sheet(nxt, x, y); const q = (f - 0.55) / 0.45; sheet(months[i], x + q * q * 90, y - 30 * q + 190 * q * q, 1 - q); } else sheet(months[i], x, y);
  for (const d of [-14, 14]) { g.rect(x + d * k - 2, y - 5, 5, 9, INKLINE); g.rect(x + d * k - 1, y - 4, 3, 7, "#aab0b8"); }
};

/** Scale-in for flat items */
export const popAt = (g: G, x: number, y: number, t: number, at: number, f: () => void) => {
  const p = pop(t, at);
  if (p <= 0) return;
  g.ctx.save(); g.ctx.translate(Math.round(x), Math.round(y)); g.ctx.scale(p, p); f(); g.ctx.restore();
};
