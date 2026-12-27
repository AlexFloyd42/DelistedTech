#!/usr/bin/env python3
"""Joins per-act voiceover takes and times every word of the script.

Usage: python3 scripts/align-script.py <slug> <dir with <act>.mp3 and optional <act>.words.json>

Reads  videos/<slug>/script.md ([[act: id | label]], [[scene: label | para]] markers)
Writes public/vo/<slug>-raw.mp3        the takes joined, 0.8 s apart, each levelled to -18 LUFS
       videos/<slug>/breaks.json       scene breaks tied to the pauses (input of pad-gaps.mjs)
       videos/<slug>/words-raw.json    [{ scene, text, start, end }] on the raw take
       videos/<slug>/scene-list.json   [{ id, act, label, para, text }]

Word times come from <act>.words.json (ElevenLabs) when it exists. Otherwise sentence ends
are matched to the take's own pauses (dynamic programming on the expected pace) and the
words in between are spaced by length.
"""
import json, os, re, subprocess, sys

slug, src = sys.argv[1], sys.argv[2]
GAP = 0.8
md = open(f"videos/{slug}/script.md", encoding="utf8").read()
scenes, act = [], None
for m in re.finditer(r"\[\[act: (\w+) \| (.*?)\]\]|\[\[scene: (.*?)\]\]\n(.*?)(?=\n\n|\Z)", md, re.S):
    if m[1]:
        act = m[1]
        continue
    parts = [x.strip() for x in m[3].split("|")]
    scenes.append(dict(id=f"s{len(scenes) + 1:02d}", act=act, label=parts[0], para="para" in parts, text=m[4].strip()))
acts = list(dict.fromkeys(s["act"] for s in scenes))

def run(*a):
    return subprocess.run(a, capture_output=True, text=True)

def silences(f):
    log = run("ffmpeg", "-hide_banner", "-i", f, "-af", "silencedetect=n=-36dB:d=0.12", "-f", "null", "-").stderr
    a = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    b = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    return [(max(0, x), y) for x, y in zip(a, b)]

def duration(f):
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f).stdout)

def weight(w):
    core = re.sub(r"[^\w]", "", w)
    if re.fullmatch(r"(19|20)\d\d", core): n = 11
    elif core.isdigit(): n = 5 + 5 * len(core)
    else: n = len(core)
    return n + 1.6

def sentence_end(w):
    return re.search(r"[.?!:][\"']?$", w) is not None

def align(tokens, f):
    """tokens: list of words -> list of (start, end)"""
    dur, sil = duration(f), silences(f)
    head = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    inner = [s for s in sil if s[0] > 0.3 and s[1] < dur - 0.25]
    tail = next((s[0] for s in sil if s[1] > dur - 0.25), dur)
    ends = [i for i, w in enumerate(tokens) if sentence_end(w) and i < len(tokens) - 1]
    cum, c = [], 0
    for i, w in enumerate(tokens):
        c += weight(w) + (4 if w.endswith(",") else 0)
        cum.append(c)
        c += 9 if sentence_end(w) else 0
    k = (tail - head) / c
    # DP: pause j for sentence end i, increasing; cost = pace error between neighbours, minus a bonus for long pauses
    INF = 1e18
    best = [[INF] * len(inner) for _ in ends]
    back = [[-1] * len(inner) for _ in ends]
    seg = lambda a, b: ((cum[b] - (cum[a] if a >= 0 else 0)) * k)
    for i, e in enumerate(ends):
        for j, (s0, s1) in enumerate(inner):
            bonus = -min(s1 - s0, 0.8) * 3
            if i == 0:
                want = seg(-1, e); got = s0 - head
                best[i][j] = ((got - want) ** 2) / (0.3 + 0.12 * want) + bonus
            else:
                for q in range(j):
                    if best[i - 1][q] >= INF: continue
                    want = seg(ends[i - 1], e) - 9 * k; got = s0 - inner[q][1]
                    if got <= 0.15: continue
                    v = best[i - 1][q] + ((got - want) ** 2) / (0.3 + 0.12 * max(want, .1)) + bonus
                    if v < best[i][j]: best[i][j], back[i][j] = v, q
    pick = []
    if ends:
        lastw = [seg(ends[-1], len(tokens) - 1) - 9 * k for _ in inner]
        j = min(range(len(inner)), key=lambda j: best[-1][j] + ((tail - inner[j][1] - lastw[j]) ** 2) / 0.6)
        for i in range(len(ends) - 1, -1, -1):
            pick.append(inner[j]); j = back[i][j]
        pick.reverse()
    out, t0, a = [], head, 0
    bounds = list(zip(ends, pick)) + [(len(tokens) - 1, (tail, dur))]
    for e, (s0, s1) in bounds:
        tw = [weight(tokens[i]) + (5 if tokens[i].endswith(",") else 0) for i in range(a, e + 1)]
        tot, t = sum(tw), t0
        for w in tw:
            d = (s0 - t0) * w / tot
            out.append([t, t + d]); t += d
        a, t0 = e + 1, s1
    return out

words, offset, parts = [], 0.0, []
for a in acts:
    f = f"{src}/{a}.mp3"
    lev = f"{src}/{a}-lev.wav"
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", run("ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-").stderr)[-1])
    run("ffmpeg", "-y", "-v", "error", "-i", f, "-af", f"volume={-18 - lufs:.2f}dB,alimiter=limit=0.95:level=false,apad=pad_dur={GAP}", "-ar", "44100", "-ac", "1", lev)
    toks = [(s["id"], w) for s in scenes if s["act"] == a for w in s["text"].split()]
    wf = f"{src}/{a}.words.json"
    given = json.load(open(wf)) if os.path.exists(wf) else None
    given = [w for w in given if w.get("type") == "word"] if given else None
    exact = bool(given) and len(given) == len(toks)
    times = [[w["start"], w["end"]] for w in given] if exact else align([w for _, w in toks], f)
    # snap each sentence end to the real start of its pause (word ends from the API include the pause)
    for (sid, w), (s, e) in zip(toks, times):
        words.append(dict(scene=sid, text=w, start=round(s + offset, 3), end=round(e + offset, 3)))
    print(f"{a}: {duration(f):.1f} s, {lufs} LUFS, {'exact word times' if exact else f'aligned ({len(given or [])} vs {len(toks)} words)'}")
    parts.append(lev)
    offset += duration(lev)

os.makedirs("public/vo", exist_ok=True)
raw = f"public/vo/{slug}-raw.mp3"
inp = sum([["-i", p] for p in parts], [])
r = run("ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", "".join(f"[{i}:a]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=0:a=1", "-c:a", "libmp3lame", "-b:a", "192k", raw)
if r.returncode: sys.exit(r.stderr)

sil = silences(raw)
breaks, prev_act = [], scenes[0]["act"]
for p, s in zip(scenes, scenes[1:]):
    last = [w for w in words if w["scene"] == p["id"]][-1]
    first = next(w for w in words if w["scene"] == s["id"])
    lo, hi = last["start"] + 0.05, first["end"]
    cand = [(min(y, hi + .3) - max(x, lo - .3), x, y) for x, y in sil if y > lo and x < hi]
    mid = (last["end"] + first["start"]) / 2
    _, x, y = max(cand, key=lambda c: c[0] - 0.25 * abs((c[1] + c[2]) / 2 - first["start"])) if cand else (0, mid - .02, mid + .02)
    b = dict(id=s["id"], pauseStart=round(x, 3), pauseEnd=round(y, 3))
    if y - x < 0.2: print("short pause before", s["id"], b)
    if s["para"]: b["paragraph"] = True
    if s["act"] != prev_act: b["act"] = s["act"]; prev_act = s["act"]
    last["end"] = min(last["end"], round(x, 3)); first["start"] = max(first["start"], round(y, 3)) if first["start"] < y else first["start"]
    breaks.append(b)
d = f"videos/{slug}"
json.dump(dict(first=scenes[0]["id"], firstAct=scenes[0]["act"], breaks=breaks), open(f"{d}/breaks.json", "w"), indent=1)
json.dump(words, open(f"{d}/words-raw.json", "w"), ensure_ascii=False)
json.dump(scenes, open(f"{d}/scene-list.json", "w"), ensure_ascii=False, indent=1)
print(f"{len(scenes)} scenes, {len(words)} words, raw {duration(raw):.1f} s")
