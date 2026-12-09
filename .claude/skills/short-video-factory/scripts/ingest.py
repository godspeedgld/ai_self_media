# -*- coding: utf-8 -*-
"""Step 1: extract audio + word-level transcript + readable outline."""
import argparse
import json
import re
import subprocess
from pathlib import Path

from env import (
    ROOT,
    WHISPER_BIN,
    WHISPER_MODEL,
    ensure_utf8,
    hyperframes_env,
    npx,
    require,
)

ensure_utf8()


def slugify(text: str) -> str:
    text = re.sub(r"[^0-9A-Za-z一-鿿]+", "-", text).strip("-")
    return text or "show"


def tx(t: float) -> str:
    m = int(t // 60)
    s = t - m * 60
    return f"{m}:{s:04.1f}"


def read_words(path: Path):
    data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(data, dict):
        data = data.get("words") or data.get("transcription") or []
    words = []
    for w in data:
        if not isinstance(w, dict):
            continue
        text = w.get("text") or w.get("word") or ""
        if not text:
            continue
        start = w.get("start", w.get("offsets", {}).get("from", 0) if isinstance(w.get("offsets"), dict) else 0)
        end = w.get("end", w.get("offsets", {}).get("to", start) if isinstance(w.get("offsets"), dict) else start)
        if isinstance(w.get("offsets"), dict):
            start = start / 1000.0
            end = end / 1000.0
        words.append({"text": text, "start": float(start), "end": float(end)})
    return words


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("recording")
    ap.add_argument("--show", default=None, help="output show dir, default shows/<slug>")
    ap.add_argument("--language", default="zh")
    ap.add_argument("--model", default="medium")
    args = ap.parse_args()

    require(WHISPER_BIN, "whisper-cli")
    require(WHISPER_MODEL, "whisper medium model")

    src = Path(args.recording).resolve()
    require(src, "录音")
    show = Path(args.show).resolve() if args.show else ROOT / "shows" / slugify(src.stem)
    assets = show / "assets"
    assets.mkdir(parents=True, exist_ok=True)

    wav = assets / "recording.wav"
    print(f"[1/3] 提取音轨 -> {wav}")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(src), "-vn", "-ac", "1", "-ar", "16000", str(wav)],
        check=True,
    )

    print("[2/3] whisper 转写（逐词时间戳）")
    cmd = [
        npx(),
        "--yes",
        "hyperframes@0.9.7",
        "transcribe",
        "assets/recording.wav",
        "--engine",
        "whisper",
        "--model",
        args.model,
        "--language",
        args.language,
        "--json",
        "--timeout",
        "1800000",
    ]
    subprocess.run(cmd, cwd=str(show), env=hyperframes_env(), check=True)

    candidates = [assets / "transcript.json", show / "transcript.json"]
    tpath = next((p for p in candidates if p.exists()), None)
    if not tpath:
        raise SystemExit("转写完成但找不到 transcript.json")
    if tpath != assets / "transcript.json":
        (assets / "transcript.json").write_text(tpath.read_text(encoding="utf-8"), encoding="utf-8")

    words = read_words(assets / "transcript.json")
    if not words:
        raise SystemExit("transcript.json 为空或格式不对")

    print("[3/3] 生成 transcript.txt / outline.md")
    lines = []
    cur = []
    prev = None
    for w in words:
        if prev is not None and w["start"] - prev["end"] >= 0.35 and cur:
            lines.append(cur)
            cur = []
        cur.append(w)
        if re.search(r"[。！？!?]$", w["text"]):
            lines.append(cur)
            cur = []
        prev = w
    if cur:
        lines.append(cur)

    transcript_txt = "\n".join("".join(x["text"] for x in line) for line in lines)
    (show / "transcript.txt").write_text(transcript_txt + "\n", encoding="utf-8")

    duration = words[-1]["end"]
    outline = [
        f"# 录音概要 — {src.name}",
        "",
        f"- 时长：{duration:.1f}s",
        f"- 词块：{len(words)}",
        f"- 起点：{tx(words[0]['start'])}",
        f"- 终点：{tx(words[-1]['end'])}",
        "",
        "## 分段（按 ≥1.5s 停顿）",
        "",
    ]
    seg = []
    prev = None
    for w in words:
        if prev is not None and w["start"] - prev["end"] >= 1.5 and seg:
            outline.append(f"- {tx(seg[0]['start'])}–{tx(seg[-1]['end'])}：{''.join(x['text'] for x in seg)[:80]}")
            seg = []
        seg.append(w)
        prev = w
    if seg:
        outline.append(f"- {tx(seg[0]['start'])}–{tx(seg[-1]['end'])}：{''.join(x['text'] for x in seg)[:80]}")
    (show / "outline.md").write_text("\n".join(outline) + "\n", encoding="utf-8")

    print(f"完成：{show}")
    print(f"  transcript.txt  {len(transcript_txt)} 字")
    print(f"  outline.md      {len(lines)} 行")


if __name__ == "__main__":
    main()
