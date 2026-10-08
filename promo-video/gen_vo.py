import asyncio, subprocess, json, sys, os
import edge_tts

FFMPEG = r"D:\Garix Projects\dental-garix-demo\promo-video\node_modules\ffmpeg-static\ffmpeg.exe"
OUT = os.path.join(os.path.dirname(__file__), "vo")
os.makedirs(OUT, exist_ok=True)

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

def duration(path):
    p = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    for line in p.stderr.splitlines():
        if "Duration:" in line:
            t = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = t.split(":")
            return int(h) * 3600 + int(m) * 60 + float(s)
    return None

async def gen():
    results = {}
    for i, text in LINES.items():
        path = os.path.join(OUT, f"line{i}.mp3")
        tts = edge_tts.Communicate(text, VOICE)
        await tts.save(path)
        d = duration(path)
        results[i] = {"text": text, "dur": round(d, 2)}
        print(f"line{i}: {d:.2f}s  {text}")
    print("TOTAL VO:", round(sum(r["dur"] for r in results.values()), 2))
    with open(os.path.join(OUT, "meta.json"), "w") as f:
        json.dump(results, f, indent=2)

asyncio.run(gen())
