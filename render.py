import subprocess, os
from playwright.sync_api import sync_playwright

with open("script.txt", "r", encoding="utf-8") as f:
    text = f.read().strip()

subprocess.run([
    "edge-tts", "--voice", "en-US-ChristopherNeural",
    "--text", text, "--write-media", "voice.mp3"
], check=True)

dur = float(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", "voice.mp3"
]).decode().strip())

os.makedirs("frames", exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1080, "height": 1920})
    page.goto(f"file://{os.path.abspath('animation.html')}")
    fps = 24
    for i in range(int(dur * fps)):
        page.evaluate(f"if(window.seekTo) window.seekTo({i / fps});")
        page.screenshot(path=f"frames/f_{i:05d}.png")
    browser.close()

subprocess.run([
    "ffmpeg", "-y", "-framerate", "24", "-i", "frames/f_%05d.png",
    "-i", "voice.mp3", "-c:v", "libx264", "-preset", "veryfast",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", "final_video.mp4"
], check=True)

