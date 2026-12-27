#!/bin/sh
# Rebuilds cues, beats and the music plan from breaks.json. The break before s55 holds 3.2 s: the hotel is silent.
set -e
python3 - <<'PY'
import json
p="videos/habbo/breaks.json"; d=json.load(open(p))
for b in d["breaks"]:
    if b["id"]=="s55": b["minGap"]=3.2
json.dump(d,open(p,"w"),indent=1)
PY
node scripts/pad-gaps.mjs public/vo/habbo-raw.mp3 videos/habbo/breaks.json public/vo/habbo.mp3 videos/habbo/cues.json 1
node scripts/music-plan.mjs habbo
# word times on the padded take
python3 - <<'PY'
import json
c=json.load(open("videos/habbo/cues.json")); w=json.load(open("videos/habbo/words-raw.json"))
def sh(t):
    a=0
    for s in c["shifts"]:
        if s["from"]<=t: a=s["add"]
    return t+a
json.dump([[x["scene"],x["text"],round(sh(x["start"])-c["scenes"][x["scene"]],2)] for x in w],open("videos/habbo/words.json","w"),ensure_ascii=False)
PY
