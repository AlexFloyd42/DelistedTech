import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, usePop } from "../components/kit";
import { C, F } from "../theme";

export type ChatMessage = { from: 0 | 1; text: string };
export type InboxItem = { from: string; subject: string };

export type DeviceScreenProps = {
  mode?: "chat" | "email" | "noservice";
  /** chat: the two people; the handset belongs to people[0] */
  people?: [string, string];
  messages?: ChatMessage[];
  /** email: newest last; the first `already` are in the inbox from the start */
  emails?: InboxItem[];
  already?: number;
  caption?: string;
  sub?: string;
  eyebrow?: string;
  accent?: string;
  /** Seconds (scene-relative) when the first new message lands */
  at?: number;
  /** Seconds the schedule must finish by (default: 1.4 s before the end) */
  until?: number;
  /** Keep the bottom clear for a TimelineRail */
  railClear?: boolean;
  /** Seconds (scene-relative) at which a frame draws on around the handset's screen; it follows the handset's tilt and float */
  markAt?: number[];
};

const SCREEN = { x: 34, y: 52, w: 352, h: 318 };

/** An original flat BlackBerry-style handset: screen above a trackball row and a QWERTY keyboard. */
const Handset: React.FC<{ children: React.ReactNode; accent: string; mark?: number }> = ({ children, accent, mark = 0 }) => {
  const keys: React.ReactNode[] = [];
  const rows = [10, 10, 9, 7];
  rows.forEach((n, r) => {
    const kw = 28;
    const gap = 6.4;
    const rowW = n * kw + (n - 1) * gap;
    for (let k = 0; k < n; k++) {
      const wide = r === 3 && k === 3;
      const x = (420 - rowW) / 2 + k * (kw + gap);
      keys.push(<rect key={`${r}-${k}`} x={wide ? x - 10 : x} y={478 + r * 46} width={wide ? kw + 20 : kw} height={32} rx={11} fill="#3a414c" stroke="#0b0e12" strokeWidth={2} />);
      keys.push(<rect key={`h${r}-${k}`} x={(wide ? x - 10 : x) + 6} y={482 + r * 46} width={(wide ? kw + 20 : kw) - 12} height={5} rx={2.5} fill="#4c5461" />);
    }
  });
  return (
    <div style={{ position: "relative", width: 420, height: 720 }}>
      <svg width={420} height={720} viewBox="0 0 420 720" style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 34px 44px rgba(0,0,0,.55))" }}>
        <rect x={6} y={6} width={408} height={708} rx={54} fill="#1c2027" stroke="#4a525e" strokeWidth={4} />
        <rect x={18} y={18} width={384} height={684} rx={44} fill="none" stroke="#2b313a" strokeWidth={2} />
        {/* earpiece */}
        <rect x={180} y={28} width={60} height={8} rx={4} fill="#0b0e12" />
        {/* screen bezel */}
        <rect x={SCREEN.x - 8} y={SCREEN.y - 8} width={SCREEN.w + 16} height={SCREEN.h + 16} rx={12} fill="#0b0e12" />
        {/* nav row: call, menu, trackball, back, end */}
        <rect x={34} y={392} width={352} height={66} rx={24} fill="#262b33" />
        <rect x={50} y={414} width={52} height={22} rx={11} fill="#2f5c4f" />
        <rect x={116} y={414} width={52} height={22} rx={11} fill="#3a414c" />
        <rect x={252} y={414} width={52} height={22} rx={11} fill="#3a414c" />
        <rect x={318} y={414} width={52} height={22} rx={11} fill="#6a2f27" />
        <circle cx={210} cy={425} r={20} fill="#4a525e" stroke="#0b0e12" strokeWidth={2} />
        <circle cx={204} cy={419} r={7} fill="#6b7482" />
        {keys}
        {/* status LED */}
        <circle cx={378} cy={32} r={5} fill={accent} opacity={0.8} />
      </svg>
      <div style={{ position: "absolute", left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, overflow: "hidden", borderRadius: 4, background: "#0f141b" }}>{children}</div>
      {mark > 0 ? (
        <svg width={420} height={720} viewBox="0 0 420 720" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <rect x={SCREEN.x - 22} y={SCREEN.y - 22} width={SCREEN.w + 44} height={SCREEN.h + 44} rx={18} fill="none" stroke={accent} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - mark} />
        </svg>
      ) : null}
    </div>
  );
};

const StatusBar: React.FC<{ bars: number; title: string; accent: string; right?: React.ReactNode }> = ({ bars, title, accent, right }) => (
  <div style={{ height: 40, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", background: "#1a212b", borderBottom: `2px solid ${accent}` }}>
    <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 19, color: C.paper }}>{title}</div>
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3 }}>
      {right}
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ width: 6, height: 6 + i * 4, background: C.paper, opacity: Math.max(0.18, Math.min(1, bars - i)), borderRadius: 1 }} />
      ))}
    </div>
  </div>
);

/** chat bubble metrics: 20 px Inter, ~19 chars a line at 250 px */
const lineCount = (t: string) => Math.max(1, Math.ceil(t.length / 19));
const bubbleH = (t: string) => lineCount(t) * 26 + 36;

const Chat: React.FC<{ people: [string, string]; messages: ChatMessage[]; times: number[]; accent: string }> = ({ people, messages, times, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const GAP = 10;
  const viewport = SCREEN.h - 40 - 16;
  const prog = times.map((s) => interpolate(t, [s, s + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));
  // typing indicator for the next message, shown in the slot it will take
  const next = times.findIndex((s) => t < s);
  const typingFor = next >= 0 ? next : -1;
  const typingIn = typingFor >= 0 ? interpolate(t, [times[typingFor] - 0.9, times[typingFor] - 0.6, times[typingFor] - 0.05, times[typingFor]], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const typingH = 38;
  let content = 0;
  messages.forEach((m, i) => (content += (bubbleH(m.text) + GAP) * prog[i]));
  content += (typingH + GAP) * typingIn;
  const scroll = Math.max(0, content - viewport);
  let y = 0;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <StatusBar bars={5} title={people[1]} accent={accent} right={<div style={{ fontFamily: F.mono, fontSize: 13, color: C.fog, marginRight: 8 }}>BBM</div>} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 48, height: viewport + 8, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: -scroll }}>
          {messages.map((m, i) => {
            const p = prog[i];
            const mine = m.from === 0;
            const top = y;
            y += (bubbleH(m.text) + GAP) * p;
            if (p <= 0) return null;
            const read = interpolate(t, [times[i] + 1.0, times[i] + 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <div key={i} style={{ position: "absolute", top, [mine ? "right" : "left"]: 12, maxWidth: 270, opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.92 + 0.08 * p})`, transformOrigin: mine ? "100% 100%" : "0% 100%" }}>
                <div style={{ fontFamily: F.body, fontSize: 13, color: C.fog, marginBottom: 2, textAlign: mine ? "right" : "left" }}>{people[m.from]}</div>
                <div style={{ background: mine ? accent : "#2d3540", color: mine ? C.ink : C.paper, fontFamily: F.body, fontWeight: 500, fontSize: 20, lineHeight: "26px", padding: "5px 12px", borderRadius: 14, width: "fit-content", marginLeft: mine ? "auto" : 0 }}>
                  {m.text}
                </div>
                {mine ? (
                  <div style={{ position: "absolute", right: -2, bottom: -16, fontFamily: F.mono, fontWeight: 500, fontSize: 12, color: C.fog, width: 20, textAlign: "right" }}>
                    <span style={{ position: "absolute", right: 0, opacity: 1 - read }}>D</span>
                    <span style={{ position: "absolute", right: 0, opacity: read, color: C.verdigris }}>R</span>
                  </div>
                ) : null}
              </div>
            );
          })}
          {typingIn > 0 ? (
            <div style={{ position: "absolute", top: y, [messages[typingFor].from === 0 ? "right" : "left"]: 12, opacity: typingIn, display: "flex", gap: 6, padding: "12px 14px", background: messages[typingFor].from === 0 ? `${accent}55` : "#2d3540", borderRadius: 14 }}>
              {[0, 1, 2].map((d) => (
                <div key={d} style={{ width: 9, height: 9, borderRadius: 5, background: C.paper, opacity: 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 7 - d * 0.9)) }} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const Inbox: React.FC<{ emails: InboxItem[]; already: number; times: number[]; accent: string }> = ({ emails, already, times, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const ROW = 70;
  const prog = emails.map((_, i) => (i < already ? 1 : interpolate(t, [times[i - already], times[i - already] + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })));
  const unread = Math.round(prog.reduce((a, p, i) => a + (i >= already ? p : 0), 0));
  // newest on top: each arrival pushes the older rows down
  let y = 0;
  const order = emails.map((e, i) => ({ e, i })).reverse();
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <StatusBar bars={5} title="Messages" accent={accent} right={unread > 0 ? <div style={{ fontFamily: F.mono, fontSize: 14, color: accent, marginRight: 10 }}>{unread} new</div> : null} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 42, bottom: 0, overflow: "hidden" }}>
        {order.map(({ e, i }) => {
          const p = prog[i];
          const top = y;
          y += ROW * p;
          if (p <= 0) return null;
          const fresh = i >= already;
          const glow = fresh ? interpolate(t, [times[i - already], times[i - already] + 0.4, times[i - already] + 2.4], [0, 1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
          return (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top, height: ROW, opacity: p, transform: `translateX(${(1 - p) * 40}px)`, borderBottom: "2px solid #1f2731", display: "flex", alignItems: "center", gap: 12, padding: "0 14px", background: `rgba(232,163,61,${0.14 * glow})` }}>
              <svg width={26} height={20} viewBox="0 0 26 20">
                <rect x={1.5} y={1.5} width={23} height={17} rx={2} fill={fresh ? accent : "none"} stroke={fresh ? accent : C.fog} strokeWidth={3} />
                <path d="M2,3 L13,11 L24,3" fill="none" stroke={fresh ? C.ink : C.fog} strokeWidth={2.5} />
              </svg>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: F.body, fontWeight: fresh ? 700 : 500, fontSize: 19, color: C.paper, whiteSpace: "nowrap" }}>{e.from}</div>
                <div style={{ fontFamily: F.body, fontSize: 16, color: C.fog, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", width: 270 }}>{e.subject}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const NoService: React.FC<{ at: number; accent: string }> = ({ at, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // five bars drain one by one over about two seconds
  const bars = interpolate(t, [at, at + 2.2], [5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const gone = interpolate(t, [at + 2.0, at + 2.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <StatusBar bars={bars} title="12:04" accent={gone > 0.5 ? C.brick : accent} right={<div style={{ fontFamily: F.mono, fontSize: 13, color: C.brick, marginRight: 8, opacity: gone }}>SOS only</div>} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", gap: 14, alignItems: "flex-end", height: 110 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ width: 22, height: 24 + i * 20, borderRadius: 3, background: Math.min(1, Math.max(0, bars - i)) > 0.5 ? C.paper : "#2a313b", opacity: 0.25 + 0.75 * Math.min(1, Math.max(0, bars - i)) }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", opacity: gone, transform: `translateY(${(1 - gone) * 10}px)` }}>
        <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 34, color: C.paper }}>No service</div>
        <div style={{ fontFamily: F.mono, fontSize: 16, color: C.brick, marginTop: 8 }}>Calls · Texts · 911 unavailable</div>
      </div>
    </div>
  );
};

/** An animated BlackBerry-style handset with a live screen: BBM chat, an inbox, or the network dropping away. */
export const DeviceScreen: React.FC<DeviceScreenProps> = ({
  mode = "chat",
  people = ["Sam", "Jess"],
  messages = [
    { from: 0, text: "u still at the office?" },
    { from: 1, text: "yep. board call ran late" },
    { from: 0, text: "drinks at 8?" },
    { from: 1, text: "make it 8:30" },
  ],
  emails = [
    { from: "Team", subject: "Minutes from Tuesday" },
    { from: "Client", subject: "Re: contract draft" },
    { from: "Office", subject: "Board pack for Monday" },
    { from: "Travel desk", subject: "Your flight is confirmed" },
    { from: "Client", subject: "Signed. Thanks!" },
  ],
  already = 2,
  caption,
  sub,
  eyebrow,
  accent = C.amber,
  at = 0.8,
  until,
  railClear,
  markAt = [],
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const dur = durationInFrames / fps;
  const t = frame / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const enter = interpolate(t, [0, 0.9], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const float = Math.sin(t * 1.1) * 8;
  const end = Math.max(at + 0.5, until ?? dur - 1.4);
  const n = mode === "chat" ? messages.length : Math.max(0, emails.length - already);
  const step = n > 1 ? (end - at) / (n - 1) : 0;
  const times = [...Array(n)].map((_, i) => at + i * step);
  const cap = usePop(Math.min(at + 0.2, dur - 1.2));
  const scale = railClear ? 1.1 : 1.18;
  return (
    <Ground>
      <div style={{ position: "absolute", left: 470, top: railClear ? 455 : 540, transform: `translate(-50%, -50%) translateY(${float + (1 - enter) * 120}px) scale(${scale * push}) rotate(-4deg)`, opacity: enter }}>
        <Handset accent={accent} mark={Math.max(0, ...markAt.map((m) => interpolate(t, [m, m + 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) })))}>
          {mode === "chat" ? <Chat people={people} messages={messages} times={times} accent={accent} /> : null}
          {mode === "email" ? <Inbox emails={emails} already={already} times={times} accent={accent} /> : null}
          {mode === "noservice" ? <NoService at={at} accent={accent} /> : null}
        </Handset>
      </div>
      <div style={{ position: "absolute", left: 880, top: railClear ? 470 : 540, transform: "translateY(-50%)", width: 940 }}>
        {eyebrow ? <Eyebrow color={accent} style={{ opacity: enter, marginBottom: 24 }}>{eyebrow}</Eyebrow> : null}
        {caption ? (
          <div style={{ opacity: cap, transform: `translateY(${(1 - cap) * 24}px)` }}>
            <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 68, lineHeight: 1.05, color: C.paper }}>{caption}</div>
            {sub ? <div style={{ fontFamily: F.body, fontSize: 34, color: C.fog, marginTop: 16 }}>{sub}</div> : null}
          </div>
        ) : null}
        {mode === "chat" ? (
          <div style={{ display: "flex", gap: 18, marginTop: 44, opacity: cap }}>
            {people.map((p, i) => (
              <div key={p} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 20px", borderRadius: 30, border: `3px solid ${i === 0 ? accent : C.slate}`, fontFamily: F.body, fontWeight: 600, fontSize: 28, color: C.paper }}>
                <div style={{ width: 16, height: 16, borderRadius: 8, background: i === 0 ? accent : C.fog }} />
                {p}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </Ground>
  );
};
