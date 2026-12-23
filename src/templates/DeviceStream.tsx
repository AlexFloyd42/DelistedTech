import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, usePop } from "../components/kit";
import { Device, Icon, type DeviceKind } from "../components/things";
import { rnd } from "../components/valueTrack";
import { C, F } from "../theme";

export type DeviceStreamProps = {
  /**
   * return: handsets leave a store shelf one by one and land in a returns crate.
   * pile: unsold handsets tumble onto a growing heap.
   * vanish: a shelf of handsets drops away; optionally a company name stays standing.
   */
  mode?: "return" | "pile" | "vanish";
  model?: DeviceKind;
  /** Several models cycle along the shelf (vanish) */
  models?: DeviceKind[];
  count?: number;
  /** return: how many stay on the shelf ("virtually every") */
  keep?: number;
  caption?: string;
  sub?: string;
  eyebrow?: string;
  accent?: string;
  /** Label on the crate */
  crateLabel?: string;
  /** vanish: a building with this name rises once the shelf is empty */
  remain?: string;
  remainAt?: number;
  at?: number;
  /** Seconds the stream must finish by (default 1.2 s before the end) */
  until?: number;
  railClear?: boolean;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Handsets on the move: returned to a crate, piling up unsold, or vanishing from the shelf. */
export const DeviceStream: React.FC<DeviceStreamProps> = ({
  mode = "return",
  model = "storm",
  models,
  count,
  keep = 1,
  caption,
  sub,
  eyebrow,
  accent = C.brick,
  crateLabel = "Returns",
  remain,
  remainAt,
  at = 0.6,
  until,
  railClear,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
  const end = Math.max(at + 1, until ?? dur - 1.2);
  const cap = usePop(0.2);
  const kinds = (i: number) => (models ? models[i % models.length] : model);
  const shelfIn = interpolate(t, [0, 0.6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const lift = railClear ? -50 : 0;

  let body: React.ReactNode = null;
  if (mode === "return") {
    const n = count ?? 12;
    const per = Math.ceil(n / 2);
    const H = 240;
    const leaving = n - keep;
    const gap = (end - 0.8 - at) / Math.max(1, leaving);
    // the order they leave: scattered, so the shelf empties unevenly
    const order = [...Array(n)].map((_, i) => i).sort((a, b) => rnd(a, 3) - rnd(b, 3));
    const crate = { x: 1260, y: 640 + lift, w: 520, h: 250 };
    const items = [...Array(n)].map((_, i) => {
      const k = order.indexOf(i);
      const sx = 190 + (i % per) * 150;
      const sy = (i < per ? 520 : 870) + lift;
      if (k >= leaving) return { i, x: sx, y: sy, rot: 0, o: shelfIn, tag: 0, inCrate: false };
      const go = at + k * gap;
      const tag = interpolate(t, [go - 0.35, go], [0, 1], clamp);
      const p = interpolate(t, [go, go + 0.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      const tx = crate.x + 90 + rnd(i, 6) * (crate.w - 180);
      const ty = crate.y + 120 + rnd(i, 8) * 40;
      return { i, x: sx + (tx - sx) * p, y: sy + (ty - sy) * p - Math.sin(p * Math.PI) * 260, rot: p * (rnd(i, 2) - 0.5) * 80, o: shelfIn, tag, inCrate: p > 0.85 };
    });
    const gone = items.filter((x) => x.inCrate).length;
    const piece = (x: (typeof items)[number]) => (
      <div key={x.i} style={{ position: "absolute", left: x.x, top: x.y, transform: `translate(-50%, -100%) rotate(${x.rot}deg)`, transformOrigin: "50% 60%", opacity: x.o, filter: "drop-shadow(0 16px 20px rgba(0,0,0,.5))" }}>
        <Device kind={kinds(x.i)} height={H} t={t} />
        {x.tag > 0 ? (
          <div style={{ position: "absolute", right: -18, top: 20, width: 58, height: 58, opacity: x.tag, transform: `scale(${0.6 + 0.4 * x.tag})` }}>
            <Icon kind="cross" size={58} color={accent} />
          </div>
        ) : null}
      </div>
    );
    body = (
      <>
        {/* store shelves */}
        {[520, 870].map((y) => (
          <div key={y} style={{ position: "absolute", left: 100, width: 920, top: y + lift, height: 22, borderRadius: 6, background: "#3a414c", opacity: shelfIn, boxShadow: "0 14px 20px rgba(0,0,0,.4)" }} />
        ))}
        {items.filter((x) => !x.inCrate).map(piece)}
        {/* the crate: back, the handsets inside, then the front */}
        <div style={{ position: "absolute", left: crate.x, top: crate.y, width: crate.w, height: crate.h, opacity: shelfIn }}>
          <div style={{ position: "absolute", inset: 0, background: "#5b4430", borderRadius: 10 }} />
        </div>
        {items.filter((x) => x.inCrate).map(piece)}
        <div style={{ position: "absolute", left: crate.x - 10, top: crate.y + 110, width: crate.w + 20, height: crate.h - 100, background: "#8a6a48", borderRadius: 10, border: "5px solid #5b4430", opacity: shelfIn, display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
          <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 52, color: C.paper, letterSpacing: 2, textTransform: "uppercase" }}>{crateLabel}</div>
          <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 46, color: C.ink, background: C.paper, borderRadius: 10, padding: "2px 16px", fontVariantNumeric: "tabular-nums" }}>{gone}</div>
        </div>
      </>
    );
  } else if (mode === "pile") {
    const n = count ?? 28;
    const rows = [7, 6, 5, 4, 3, 2, 1];
    const slots: { x: number; y: number; r: number }[] = [];
    rows.forEach((w, r) => [...Array(w)].forEach((_, c) => slots.push({ x: 640 + (c - (w - 1) / 2) * 118 + (rnd(r * 9 + c) - 0.5) * 20, y: 900 + lift - r * 96, r: (rnd(r * 7 + c, 4) - 0.5) * 50 })));
    const gap = (end - at) / n;
    body = (
      <>
        <div style={{ position: "absolute", left: 160, width: 960, top: 904 + lift, height: 6, borderRadius: 3, background: C.slate }} />
        {slots.slice(0, n).map((s, i) => {
          const go = at + i * gap;
          const p = interpolate(t, [go, go + 0.55], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.2)) });
          if (t < go) return null;
          return (
            <div key={i} style={{ position: "absolute", left: s.x, top: s.y - (1 - p) * 800, transform: `translate(-50%, -100%) rotate(${s.r * p + (1 - p) * 40}deg)`, filter: "drop-shadow(0 12px 16px rgba(0,0,0,.5))" }}>
              <Device kind={kinds(i)} height={170} t={t} />
            </div>
          );
        })}
      </>
    );
  } else {
    const n = count ?? 6;
    const gap = (Math.min(end, remainAt ?? end) - 0.6 - at) / n;
    const rp = remain ? interpolate(t, [remainAt ?? end - 0.6, (remainAt ?? end - 0.6) + 0.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
    body = (
      <>
        <div style={{ position: "absolute", left: 140, width: 1640, top: 760 + lift, height: 22, borderRadius: 6, background: "#3a414c", opacity: shelfIn * (1 - 0.6 * rp) }} />
        {[...Array(n)].map((_, i) => {
          const go = at + i * gap;
          const p = interpolate(t, [go, go + 0.9], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
          if (p >= 1) return null;
          const x = 960 + (i - (n - 1) / 2) * (1500 / n);
          return (
            <div key={i} style={{ position: "absolute", left: x, top: 760 + lift + p * 420, transform: `translate(-50%, -100%) rotate(${p * (i % 2 ? 30 : -30)}deg)`, opacity: shelfIn * (1 - p), filter: "drop-shadow(0 16px 20px rgba(0,0,0,.5))" }}>
              <Device kind={kinds(i)} height={330} t={t} />
            </div>
          );
        })}
        {remain ? (
          <div style={{ position: "absolute", left: 960, top: 780 + lift, transform: `translate(-50%, -100%) translateY(${(1 - rp) * 120}px)`, opacity: rp, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Icon kind="building" size={380} />
            <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 64, color: C.paper, marginTop: 6 }}>{remain}</div>
          </div>
        ) : null}
      </>
    );
  }

  const capRight = mode === "pile";
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
        {body}
        {capRight ? (
          <div style={{ position: "absolute", left: 1250, top: 500 + lift, width: 600, transform: "translateY(-50%)" }}>
            {eyebrow ? <Eyebrow color={accent} style={{ marginBottom: 20, opacity: cap }}>{eyebrow}</Eyebrow> : null}
            {caption ? <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 68, lineHeight: 1.05, color: C.paper, opacity: cap, transform: `translateY(${(1 - cap) * 20}px)` }}>{caption}</div> : null}
            {sub ? <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 40, color: accent, marginTop: 18, opacity: cap }}>{sub}</div> : null}
          </div>
        ) : (
          <div style={{ position: "absolute", left: mode === "return" ? 1180 : 0, right: mode === "return" ? 60 : 0, top: mode === "return" ? 220 + lift : 110, textAlign: "center" }}>
            {eyebrow ? <Eyebrow color={accent} style={{ marginBottom: 16, opacity: cap }}>{eyebrow}</Eyebrow> : null}
            {caption ? <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 62, lineHeight: 1.08, color: C.paper, opacity: cap, transform: `translateY(${(1 - cap) * 20}px)` }}>{caption}</div> : null}
            {sub ? <div style={{ fontFamily: F.body, fontSize: 32, color: C.fog, marginTop: 12, opacity: cap }}>{sub}</div> : null}
          </div>
        )}
      </div>
    </Ground>
  );
};
