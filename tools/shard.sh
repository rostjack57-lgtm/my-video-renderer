#!/bin/sh
# shard.sh <index> <count> <output.mp4>
# Renders one time slice of the film in an isolated copy of the project, so several machines can render in parallel.
# The film is a pure function of time: the slice maps local time 0..D onto film time t0..t0+D by an offset in the clock tween.
# Usage (from the project root):  sh tools/shard.sh 0 8 /abs/out/shard-0.mp4
set -e
I="$1"; N="$2"; OUT="$3"
[ -n "$I" ] && [ -n "$N" ] && [ -n "$OUT" ] || { echo "usage: shard.sh <index> <count> <abs-output.mp4>"; exit 2; }
SRC="$(cd "$(dirname "$0")/.." && pwd)"
WORK="${RUNNER_TEMP:-/tmp}/shard-$$-$I"
mkdir -p "$WORK"
tar -C "$SRC" --exclude=./out --exclude=./stills --exclude=./.git -cf - . | tar -C "$WORK" -xf -
python3 - "$WORK" "$I" "$N" <<'PY'
import sys, re, math
work, i, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
FPS, TOTAL = 30, 1896
per = math.ceil(TOTAL / n)
f0 = i * per
frames = min(per, TOTAL - f0)
if frames <= 0:
    sys.exit("shard %d is past the end of the film" % i)
t0 = f0 / FPS
dur = frames / FPS
p = work + "/index.html"
s = open(p).read()
s = s.replace('data-duration="63.17"', 'data-duration="%.6f"' % dur)
s = re.sub(r'\s*<audio id="voice".*?</audio>', '', s, flags=re.S)   # the voice is muxed at the end, not per shard
open(p, "w").write(s)
p = work + "/compositions/short.html"
s = open(p).read()
s = s.replace('data-duration="63.17"', 'data-duration="%.6f"' % dur)
old = 'tl.to(stage.clock, { t: D, duration: D,'
new = 'tl.fromTo(stage.clock, { t: %.6f }, { t: %.6f, duration: %.6f,' % (t0, t0 + dur, dur)
if old not in s:
    sys.exit("short.html: the clock tween line was not found")
s = s.replace(old, new)
if 'data-duration="%.6f"' % dur not in s:
    sys.exit("short.html: data-duration was not replaced")
open(p, "w").write(s)
print("shard %d/%d: film frames %d..%d  t0=%.4f dur=%.4f (%d frames)" % (i, n, f0, f0 + frames - 1, t0, dur, frames))
PY
cd "$WORK"
export HYPERFRAMES_NO_TELEMETRY=1 HYPERFRAMES_NO_UPDATE_CHECK=1 HYPERFRAMES_SKIP_SKILLS=1 CI=1
mkdir -p "$(dirname "$OUT")"
npx --yes hyperframes@0.8.189 render --quality looks --fps 30 --workers 1 --player-ready-timeout=300000 --output "$OUT"
