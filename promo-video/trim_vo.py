import subprocess, json, os, glob
FFMPEG = r"D:\Garix Projects\dental-garix-demo\promo-video\node_modules\ffmpeg-static\ffmpeg.exe"
OUT = os.path.join(os.path.dirname(__file__), "vo")

def duration(path):
    p = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    for line in p.stderr.splitlines():
        if "Duration:" in line:
            t = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = t.split(":")
            return int(h) * 3600 + int(m) * 60 + float(s)
    return None

meta = json.load(open(os.path.join(OUT, "meta.json")))
total = 0
for i in range(1, 11):
    src = os.path.join(OUT, f"line{i}.mp3")
    dst = os.path.join(OUT, f"line{i}_t.mp3")
    af = (
        "silenceremove=start_periods=1:start_duration=0:start_threshold=-45dB:detection=peak,"
        "areverse,"
        "silenceremove=start_periods=1:start_duration=0:start_threshold=-45dB:detection=peak,"
        "areverse,"
        "apad=pad_dur=0.08,aresample=48000"
    )
    subprocess.run([FFMPEG, "-y", "-i", src, "-af", af, "-b:a", "192k", dst], capture_output=True)
    d = duration(dst)
    meta[str(i)]["trimmed"] = round(d, 2)
    total += d
    print(f"line{i}: {d:.2f}s (was {meta[str(i)]['dur']})")
print("TRIMMED TOTAL:", round(total, 2))
json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=2)
