import subprocess, os
from playwright.sync_api import sync_playwright

with open("script.txt", "r", encoding="utf-8") as f:
    text = f.read().strip()

# 1. Generate voiceover + auto-synced SRT subtitles
subprocess.run([
    "edge-tts", "--voice", "en-US-ChristopherNeural",
    "--text", text, "--write-media", "voice.mp3",
    "--write-subtitles", "subs.srt"
], check=True)

raw_dur = float(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", "voice.mp3"
]).decode().strip())

dur = max(10.0, min(120.0, raw_dur))
fps = 24
total_frames = int(dur * fps)

# 2. Synthesize subtle ambient background pad + rhythmic pop/whoosh SFX pulses every 4s
subprocess.run([
    "ffmpeg", "-y",
    "-f", "lavfi", "-i", f"anoisesrc=color=pink:amplitude=0.012:d={dur}",
    "-f", "lavfi", "-i", f"sine=f=110:d={dur}",
    "-f", "lavfi", "-i", f"sine=f=520:d=0.08",
    "-filter_complex",
    "[0:a]lowpass=f=400[pad1];"
    "[1:a]volume=0.025,lowpass=f=220[pad2];"
    "[2:a]afade=t=out:st=0.01:d=0.07,volume=0.14,aloop=loop=-1:size=96000[pops];"
    "[pad1][pad2][pops]amix=inputs=3:duration=first:normalize=0[bg]",
    "-map", "[bg]", "-t", str(dur), "bg_sfx.wav"
], check=True)

# 3. Pipe 720x1280 JPEG frames -> Lanczos 1080x1920 upscale + voiceover + SFX + burned subtitles
ffmpeg_proc = subprocess.Popen([
    "ffmpeg", "-y",
    "-f", "image2pipe", "-vcodec", "mjpeg", "-r", str(fps), "-i", "-",
    "-i", "voice.mp3",
    "-i", "bg_sfx.wav",
    "-t", str(dur),
    "-filter_complex",
    "[0:v]scale=1080:1920:flags=lanczos,"
    "subtitles=subs.srt:force_style='Alignment=2,MarginV=240,FontSize=20,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,Outline=3'[v];"
    "[1:a][2:a]amix=inputs=2:duration=first:normalize=0[a]",
    "-map", "[v]", "-map", "[a]",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", "final_video.mp4"
], stdin=subprocess.PIPE)

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--disable-web-security", "--disable-gpu"])
    page = browser.new_page(viewport={"width": 720, "height": 1280})
    page.goto(f"file://{os.path.abspath('animation.html')}", wait_until="domcontentloaded")
    page.wait_for_timeout(400)

    for i in range(total_frames):
        page.evaluate(f"if(window.seekTo) window.seekTo({i / fps});")
        ffmpeg_proc.stdin.write(page.screenshot(type="jpeg", quality=92))
    browser.close()

ffmpeg_proc.stdin.close()
ffmpeg_proc.wait()
