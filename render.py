#!/usr/bin/env python3
"""Render the explained short: edge-tts voice (word-timed) + in-page captions
+ per-cut sound design + Playwright frame capture -> final_video.mp4 (locked duration)."""
import asyncio
import json
import math
import os
import pathlib
import re
import subprocess
import sys
import tempfile

import edge_tts
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent
HTML_PATH = ROOT / "animation.html"
SCRIPT_PATH = ROOT / "script.txt"

VOICE = os.environ.get("VOICE", "en-US-AndrewNeural")
BASE_RATE = int(os.environ.get("RATE", "0"))        # percent, e.g. 0 -> "+0%"
MAX_RATE = 60
FPS = 24
CAP_W, CAP_H = 720, 1280
OUT_W, OUT_H = 1080, 1920

sfx_dir = pathlib.Path(tempfile.mkdtemp(prefix="sfx_"))


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, **kw)


def probe_duration(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ]).decode().strip()
    return float(out)


# ---------------------------------------------------------------- voice + words
async def tts_once(text, voice, rate_str, mp3_path):
    comm = edge_tts.Communicate(text, voice, rate=rate_str, boundary="WordBoundary")
    words = []
    with open(mp3_path, "wb") as fh:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                fh.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "w": chunk["text"],
                    "s": round(chunk["offset"] / 1e7, 3),
                    "e": round((chunk["offset"] + chunk["duration"]) / 1e7, 3),
                })
    return words


def make_voice(text, mp3_path, target, start_rate=BASE_RATE):
    """Speak the script at the requested pace, then speed up only if it does not fit."""
    rate = start_rate
    words = []
    for attempt in range(5):
        rate_str = f"{rate:+d}%"
        words = asyncio.run(tts_once(text, VOICE, rate_str, str(mp3_path)))
        vd = probe_duration(mp3_path)
        over = vd - (target - 0.25)
        print(f"[voice] try {attempt + 1}: {VOICE} rate {rate_str} -> {vd:.2f}s (target {target}s)")
        if over <= 0:
            break
        if rate >= MAX_RATE:
            break
        rate = min(MAX_RATE, rate + math.ceil(100 * over / max(vd, 1.0)) + 2)
    return words, rate


def build_cues(words):
    """Group words into 1-2 word captions; hold each cue until the next one starts."""
    cues = []
    i = 0
    while i < len(words):
        a = words[i]
        b = words[i + 1] if i + 1 < len(words) else None
        join = bool(
            b and (b["s"] - a["e"]) < 0.16
            and (len(a["w"]) + len(b["w"])) < 14
            and not a["w"].endswith((".", ",", "!", "?", ":", ";"))
        )
        cues.append({
            "t": a["w"] + (" " + b["w"] if join else ""),
            "s": a["s"],
            "e": (b["e"] if join else a["e"]),
        })
        i += 2 if join else 1
    for k in range(len(cues) - 1):
        cues[k]["e"] = max(cues[k]["e"], cues[k + 1]["s"])
    if cues:
        cues[-1]["e"] += 0.3
    return cues


# ---------------------------------------------------------------- sound design
def _hit(kind, out):
    """One synthesised hit per scene cut, 48 kHz stereo."""
    stereo = "aformat=channel_layouts=stereo,aresample=48000"
    if kind == "boom":
        cmd = ["ffmpeg", "-y", "-f", "lavfi", "-i", "sine=f=46:d=0.9",
               "-f", "lavfi", "-i", "anoisesrc=color=brown:amplitude=0.9:d=0.35",
               "-filter_complex",
               f"[0:a]afade=t=out:st=0.05:d=0.85[s];[1:a]lowpass=f=150,afade=t=out:st=0.01:d=0.34[n];"
               f"[s][n]amix=inputs=2:duration=longest:normalize=0,volume=1.15,{stereo}[o]",
               "-map", "[o]", str(out)]
    elif kind == "whoosh":
        cmd = ["ffmpeg", "-y", "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.9:d=0.55",
               "-filter_complex",
               f"[0:a]highpass=f=350,lowpass=f=2800,afade=t=in:st=0:d=0.16,afade=t=out:st=0.28:d=0.27,"
               f"volume=0.5,{stereo}[o]", "-map", "[o]", str(out)]
    elif kind == "water":
        cmd = ["ffmpeg", "-y", "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.9:d=2.4",
               "-filter_complex",
               f"[0:a]highpass=f=140,lowpass=f=950,afade=t=in:st=0:d=0.5,afade=t=out:st=1.2:d=1.2,"
               f"volume=0.5,{stereo}[o]", "-map", "[o]", str(out)]
    elif kind == "rise":
        cmd = ["ffmpeg", "-y", "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.9:d=1.4",
               "-filter_complex",
               f"[0:a]highpass=f=500,lowpass=f=5200,afade=t=in:st=0:d=0.9,afade=t=out:st=1.1:d=0.3,"
               f"volume=0.4,{stereo}[o]", "-map", "[o]", str(out)]
    elif kind == "chime":
        cmd = ["ffmpeg", "-y", "-f", "lavfi", "-i", "sine=f=880:d=0.7",
               "-f", "lavfi", "-i", "sine=f=1320:d=0.7",
               "-filter_complex",
               f"[0:a][1:a]amix=inputs=2:normalize=0,afade=t=out:st=0.1:d=0.6,volume=0.3,{stereo}[o]",
               "-map", "[o]", str(out)]
    else:  # pop
        cmd = ["ffmpeg", "-y", "-f", "lavfi", "-i", "sine=f=620:d=0.1",
               "-filter_complex", f"[0:a]afade=t=out:st=0.01:d=0.09,volume=0.5,{stereo}[o]",
               "-map", "[o]", str(out)]
    run(cmd)
    return out


def build_bed(scenes, target, out_wav):
    """Ambient pad + one hit per scene start (scene['sfx']: boom|whoosh|water|rise|chime|pop)."""
    hits = []
    for idx, s in enumerate(scenes):
        kind = s.get("sfx")
        if not kind:
            continue
        ms = max(0, int(round(float(s["start"]) * 1000)))
        f = _hit(kind, sfx_dir / f"hit_{idx}_{kind}.wav")
        hits.append((ms, f))

    args = ["ffmpeg", "-y",
            "-f", "lavfi", "-i", f"anoisesrc=color=pink:amplitude=0.022:d={target}",
            "-f", "lavfi", "-i", f"sine=f=82:d={target}"]
    for _, f in hits:
        args += ["-i", str(f)]

    parts = ["[0:a]lowpass=f=300,volume=0.55[p1]",
             "[1:a]tremolo=f=0.22:d=0.35,volume=0.5[p2]",
             "[p1][p2]amix=inputs=2:normalize=0[pad]"]
    tail = "[pad]"
    for i, (ms, _) in enumerate(hits):
        parts.append(f"[{i + 2}:a]adelay={ms}|{ms}[h{i}]")
        tail += f"[h{i}]"
    if hits:
        parts.append(f"{tail}amix=inputs={len(hits) + 1}:duration=first:normalize=0,"
                     f"atrim=0:{target},aresample=48000,aformat=channel_layouts=stereo[bed]")
    else:
        parts.append(f"[pad]atrim=0:{target},aresample=48000,aformat=channel_layouts=stereo[bed]")
    args += ["-filter_complex", ";".join(parts), "-map", "[bed]", "-ar", "48000", "-ac", "2", str(out_wav)]
    run(args)
    return len(hits)


# ---------------------------------------------------------------- main
def main():
    html = HTML_PATH.read_text(encoding="utf-8")
    text = SCRIPT_PATH.read_text(encoding="utf-8").strip()
    # DATA sits alone on one line; a greedy line match survives "};" inside SVG text
    m = re.search(r"^const DATA = (.+);\s*$", html, re.M)
    if not m:
        sys.exit("animation.html has no DATA block — rebuild it with push_video.sh")
    data = json.loads(m.group(1))
    scenes = sorted(data["scenes"], key=lambda s: s["start"])
    target = float(data.get("duration") or scenes[-1]["end"])
    total_frames = int(round(target * FPS))
    print(f"[plan] {len(scenes)} scenes, locked duration {target:.2f}s, {total_frames} frames @ {FPS} fps")

    voice_mp3 = sfx_dir / "voice.mp3"
    # optional "pace" in scenes.json: percent voice-rate offset (-10 = slower, +10 = faster)
    pace = int(data.get("pace", BASE_RATE))
    words, rate = make_voice(text, voice_mp3, target, pace)
    vd = probe_duration(voice_mp3)
    cues = build_cues(words)
    derived = False
    if not cues:                       # no word boundaries came back: fall back to even 2-word cues
        toks = re.findall(r"\S+", text)
        step_t = target / max(1, len(toks))
        cues = [{"t": " ".join(toks[i:i + 2]), "s": round(i * step_t, 3), "e": round((i + 2) * step_t, 3)}
                for i in range(0, len(toks), 2)]
        print(f"[voice] WARNING: no word boundaries returned — using {len(cues)} fallback cues spread over the scenes")
        words = [{"w": c["t"], "s": c["s"], "e": c["e"]} for c in cues]
        derived = True
    # only the spoken part matters: trailing silence in the mp3 is trimmed by atrim
    speech_end = vd if derived else (max(w["e"] for w in words) if words else vd)
    speech_end = max(speech_end, vd - 1.0)      # mp3 silence tail is usually < 1 s
    speed = 1.0
    if speech_end > target - 0.1:      # voice itself is too long -> time-compress it (keep captions in sync)
        speed = min(2.0, speech_end / (target - 0.15))
        print(f"[voice] voice runs to {speech_end:.2f}s > {target}s: time-compressing x{speed:.3f}")
        words = [dict(w, s=round(w["s"] / speed, 3), e=round(w["e"] / speed, 3)) for w in words]
        cues = [dict(c, s=round(c["s"] / speed, 3), e=round(c["e"] / speed, 3)) for c in cues]
    (ROOT / "words.json").write_text(json.dumps({"voice": VOICE, "rate": f"{rate:+d}%", "tempo": round(speed, 4),
                                                   "words": words, "cues": cues}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"[voice] final: {VOICE} {rate:+d}%  {vd:.2f}s  {len(words)} words  {len(cues)} caption cues")

    bed_wav = sfx_dir / "bed.wav"
    nhits = build_bed(scenes, target, bed_wav)
    print(f"[audio] bed with {nhits} scene hits -> {probe_duration(bed_wav):.2f}s")

    out_mp4 = ROOT / "final_video.mp4"
    vf = f"[0:v]scale={OUT_W}:{OUT_H}:flags=lanczos,format=yuv420p[v]"
    af = (f"[1:a]atempo={speed:.4f},aresample=48000,apad,atrim=0:{target},asetpts=PTS-STARTPTS,aformat=channel_layouts=stereo[vo];"
          f"[2:a]volume=1.0[bed];"
          f"[vo][bed]amix=inputs=2:duration=first:normalize=0,volume=1.3,alimiter=limit=0.95,atrim=0:{target}[a]")
    ff = subprocess.Popen([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "image2pipe", "-vcodec", "mjpeg", "-r", str(FPS), "-i", "-",
        "-i", str(voice_mp3), "-i", str(bed_wav),
        "-filter_complex", vf + ";" + af,
        "-map", "[v]", "-map", "[a]", "-t", f"{target}",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(FPS),
        "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart", str(out_mp4)
    ], stdin=subprocess.PIPE)

    with sync_playwright() as p:
        launch_kw = dict(args=["--disable-web-security", "--disable-gpu"])
        if os.environ.get("CHROME_PATH"):
            launch_kw["executable_path"] = os.environ["CHROME_PATH"]
        browser = p.chromium.launch(**launch_kw)
        page = browser.new_page(viewport={"width": CAP_W, "height": CAP_H})
        page.goto(HTML_PATH.as_uri(), wait_until="domcontentloaded")
        page.wait_for_timeout(300)
        page.evaluate("c => window.setCues(c)", cues)
        page.evaluate("w => window.setWords(w)", words)
        page.evaluate("window.seekTo(0)")
        for i in range(total_frames):
            page.evaluate(f"window.seekTo({(i + 0.0001) / FPS})")
            ff.stdin.write(page.screenshot(type="jpeg", quality=95))
            if i and i % 240 == 0:
                print(f"[frames] {i}/{total_frames}", flush=True)
        browser.close()

    ff.stdin.close()
    if ff.wait() != 0:
        sys.exit("ffmpeg failed")
    print(f"[done] {out_mp4} -> {probe_duration(out_mp4):.2f}s")


if __name__ == "__main__":
    main()
