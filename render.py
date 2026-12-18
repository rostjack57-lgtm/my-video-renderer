import subprocess, os
from playwright.sync_api import sync_playwright

with open("script.txt", "r", encoding="utf-8") as f:
    text = f.read().strip()

# 1. Generate voiceover + auto-synced subtitles
subprocess.run([
    "edge-tts", "--voice", "en-US-ChristopherNeural",
    "--text", text, "--write-media", "voice.mp3",
    "--write-subtitles", "subs.srt"
], check=True)

raw_dur = float(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", "voice.mp3"
]).decode().strip())

# Enforce 10s minimum and 120s (2-minute) maximum
dur = max(10.0, min(120.0, raw_dur))

# 2. Capture 1080x1920 frames with WebGL 3D + external image support
os.makedirs("frames", exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(args=[
        "--use-gl=angle", "--use-angle=swiftshader", "--disable-web-security"
    ])
    page = browser.new_page(viewport={"width": 1080, "height": 1920})
    page.goto(f"file://{os.path.abspath('animation.html')}", wait_until="networkidle")
    page.wait_for_timeout(1500)

    fps = 24
    total_frames = int(dur * fps)
    for i in range(total_frames):
        page.evaluate(f"if(window.seekTo) window.seekTo({i / fps});")
        page.screenshot(path=f"frames/f_{i:05d}.png")
    browser.close()

# 3. Render final MP4 (capped at 120s) with burned-in subtitles
subprocess.run([
    "ffmpeg", "-y", "-framerate", "24", "-i", "frames/f_%05d.png",
    "-i", "voice.mp3", "-t", str(dur),
    "-vf", "subtitles=subs.srt:force_style='Alignment=2,MarginV=240,FontSize=20,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,Outline=3'",
    "-c:v", "libx264", "-preset", "veryfast",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", "final_video.mp4"
], check=True)

