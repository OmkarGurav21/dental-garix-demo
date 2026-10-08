import asyncio, subprocess, json, os, re
import edge_tts

FFMPEG = r"D:\Garix Projects\dental-garix-demo\promo-video\node_modules\ffmpeg-static\ffmpeg.exe"
OUT = os.path.join(os.path.dirname(__file__), "vo")
VOICE = "en-US-ChristopherNeural"

LINES = {
    1: "Every dental clinic has the same silent problem.",
    2: "Walk-ins, tokens, phone calls. When will the doc arrive?",
    3: "Meet Garix Dental OS. The live operating system for your clinic.",
    4: "Your patient books on their phone in thirty seconds. No app, no password, just name and WhatsApp.",
    5: "Your front desk runs the whole day with one tap. Arrived, called, done.",
    6: "And the lobby TV calls every patient, so nobody shouts a token again.",
    7: "One change. Three screens. Instantly. Synced in real time.",
    8: "Three chairs, running in parallel. Ninety-six percent on-time. Zero waiting anxiety.",
    9: "White-label for your clinic. Your brand, your patients, your queue.",
    10: "Garix OS. This is what modern dentistry runs on.",
}

def leading_silence(path):
    p = subprocess.run(
        [FFMPEG, "-i", path, "-af", "silencedetect=noise=-45dB:d=0.05", "-f", "null", "-"],
        capture_output=True, text=True)
    m = re.search(r"silence_start: ([\d.]+)", p.stderr)
    m2 = re.search(r"silence_end: ([\d.]+)", p.stderr)
    if m2:
        return float(m2.group(1))
    if m:
        return float(m.group(1))
    return 0.0

async def main():
    timeline = {}
    for i, text in LINES.items():
        tts = edge_tts.Communicate(text, VOICE, boundary="WordBoundary")
        words = []
        async for chunk in tts.stream():
            if chunk["type"] == "WordBoundary":
                words.append({
                    "t": round(chunk["offset"] / 1e7, 3),
                    "d": round(chunk["duration"] / 1e7, 3),
                    "w": chunk["text"],
                })
        lead = leading_silence(os.path.join(OUT, f"line{i}.mp3"))
        for w in words:
            w["t"] = round(w["t"] - lead, 3)
        timeline[str(i)] = {"text": text, "lead": round(lead, 3), "words": words}
        print(f"line{i}: lead={lead:.3f} words={len(words)} first={words[0] if words else None}")
    with open(os.path.join(OUT, "words.json"), "w", encoding="utf-8") as f:
        json.dump(timeline, f, ensure_ascii=False, indent=1)

asyncio.run(main())
