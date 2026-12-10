# -*- coding: utf-8 -*-
"""Step 3: local zero-shot voice clone + loudness normalize + script-based captions."""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

from env import (
    COSYVOICE_DIR,
    COSYVOICE_MODEL,
    DEFAULT_REF_VOICE,
    MATCHA_DIR,
    NEUTRAL_REF_VOICE,
    WHISPER_BIN,
    ensure_utf8,
    hyperframes_env,
    npx,
    require,
)

ensure_utf8()

try:
    from opencc import OpenCC
    _CC = OpenCC("t2s")
except Exception:
    _CC = None

CAP_FIXES = [
    ("编辑成本", "边际成本"),
    ("兵器成本", "边际成本"),
    ("多多一算", "多多益善"),
    ("多多一三", "多多益善"),
    ("质谱", "智谱"),
    ("制谱", "智谱"),
    ("包餐", "套餐"),
]


def clean_caption(text: str) -> str:
    text = text or ""
    if _CC:
        text = _CC.convert(text)
    for a, b in CAP_FIXES:
        text = text.replace(a, b)
    return text


def tx(t):
    m = int(t // 60)
    return f"{m}:{t - m * 60:04.1f}"


DEFAULT_STYLE = "用沉稳有力、语速偏快的财经解说语气，吐字清晰，句尾干脆，不要拖音<|endofprompt|>"
PUNCH_FILTER = (
    "highpass=f=80,"
    "equalizer=f=300:t=q:w=1:g=-2,"
    "equalizer=f=3200:t=q:w=1.1:g=3,"
    "acompressor=threshold=-18dB:ratio=3:attack=5:release=80:makeup=2,"
    "alimiter=limit=0.95,"
    "loudnorm=I=-16:TP=-1.5:LRA=7"
)


def split_line(text: str, max_chars: int = 18):
    """Split the reviewed script line at punctuation, then cap length."""
    text = clean_caption(text)
    parts = re.split(r"(?<=[，。！？；：])", text)
    out = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        while len(p) > max_chars:
            out.append(p[:max_chars])
            p = p[max_chars:]
        if p:
            out.append(p)
    return out


def build_captions(beats):
    """Use the approved script text; distribute each beat's audio duration by character count."""
    caps = []
    for beat in beats:
        line = beat.get("line") or ""
        audio = beat.get("audio") or {}
        start, end = audio.get("start"), audio.get("end")
        if start is None or end is None or not line:
            continue
        parts = split_line(line)
        if not parts:
            continue
        weights = [len(re.sub(r"[，。！？；：、,.!?]", "", p)) or len(p) for p in parts]
        total = sum(weights) or 1
        cur = float(start)
        for p, w in zip(parts, weights):
            dur = (float(end) - float(start)) * w / total
            caps.append({
                "start": round(cur, 2),
                "end": round(cur + dur, 2),
                "text": p,
            })
            cur += dur
    return caps


def verify_with_whisper(epdir: Path):
    """Optional: transcribe the generated audio to catch TTS misreads."""
    audio = epdir / "audio" / "voice.wav"
    if not audio.exists():
        return
    cmd = [
        npx(), "--yes", "hyperframes@0.9.7", "transcribe", "audio/voice.wav",
        "--engine", "whisper", "--model", "medium", "--language", "zh",
        "--json", "--timeout", "900000",
    ]
    subprocess.run(cmd, cwd=str(epdir), env=hyperframes_env(), check=True)
    candidates = [epdir / "assets" / "transcript.json", epdir / "audio" / "transcript.json", epdir / "transcript.json"]
    tpath = next((p for p in candidates if p.exists()), None)
    if not tpath:
        return
    data = json.loads(tpath.read_text(encoding="utf-8"))
    words = data if isinstance(data, list) else data.get("words", [])
    heard = "".join(w.get("text", "") for w in words)
    (epdir / "tts-check.md").write_text(
        f"# TTS 回听（可选）\n\n{clean_caption(heard)}\n", encoding="utf-8"
    )


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--show", required=True)
    ap.add_argument("--episode", required=True)
    ap.add_argument("--ref-voice", default=str(DEFAULT_REF_VOICE))
    ap.add_argument("--ref-text", default="", help="clone/instruct 模式不使用；保留兼容")
    ap.add_argument("--voice-mode", choices=["clone", "instruct", "neutral"], default="instruct")
    ap.add_argument("--style", default=DEFAULT_STYLE, help="instruct/neutral 模式的风格指令")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--no-punch", action="store_true", help="关闭 EQ + 压缩 + 限幅")
    ap.add_argument("--verify", action="store_true", help="生成后再用 whisper 回听一遍")
    args = ap.parse_args()

    show = Path(args.show).resolve()
    epdir = show / "episodes" / args.episode
    ep_path = epdir / f"{args.episode}.json"
    if not ep_path.exists():
        raise SystemExit(f"找不到 {ep_path}，先跑 script_factory.py")
    episode = json.loads(ep_path.read_text(encoding="utf-8"))

    require(COSYVOICE_MODEL / "llm.pt", "CosyVoice2 权重")
    if args.verify:
        require(WHISPER_BIN, "whisper-cli")

    ref_voice = Path(args.ref_voice)
    if args.voice_mode == "neutral" or not ref_voice.exists():
        if args.voice_mode == "clone":
            print("参考音不存在，回退到中性合成音")
        ref_voice = NEUTRAL_REF_VOICE
    require(ref_voice, "参考音")

    sys.path.insert(0, str(COSYVOICE_DIR))
    sys.path.insert(0, str(MATCHA_DIR))
    import torch
    from cosyvoice.cli.cosyvoice import AutoModel

    print("[1/4] 加载 CosyVoice2…")
    model = AutoModel(model_dir=str(COSYVOICE_MODEL))
    sr = model.sample_rate
    print(f"      sample_rate={sr}, cuda={torch.cuda.is_available()}")

    print(f"[2/4] 音色模式：{args.voice_mode}，参考音 {ref_voice.name}")
    audio_dir = epdir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    beats = [b for b in (episode.get("beats") or []) if (b.get("line") or "").strip()]
    if not beats:
        raise SystemExit("episode.json 没有带 line 的 beats")

    print(f"[3/4] 逐 beat 合成（{len(beats)} 段，cross-lingual）…")
    pieces = []
    cursor = 0.0
    silence = np.zeros(int(sr * 0.25), dtype=np.float32)
    for idx, beat in enumerate(beats, 1):
        text = beat["line"].strip()
        chunks = []
        try:
            if args.voice_mode == "clone":
                # cross-lingual：只吃参考音，不喂参考文稿；短句不会把参考音尾词带进输出
                gen = model.inference_cross_lingual(text, str(ref_voice), speed=args.speed)
            else:
                # instruct2：参考音定音色，自然语言指令定风格（沉稳/语速/句尾）
                gen = model.inference_instruct2(text, args.style, str(ref_voice), speed=args.speed)
            for j in gen:
                chunks.append(j["tts_speech"].detach().cpu())
        except Exception as e:
            raise SystemExit(f"beat {idx} 合成失败：{e}")
        if not chunks:
            raise SystemExit(f"beat {idx} 没有生成音频")
        speech = torch.cat(chunks, dim=1).squeeze(0).numpy().astype(np.float32)
        beat_wav = audio_dir / f"beat_{idx:02d}.wav"
        sf.write(str(beat_wav), speech, sr)
        start = cursor
        end = start + len(speech) / sr
        beat["audio"] = {"start": round(start, 3), "end": round(end, 3), "seconds": round(end - start, 3)}
        pieces.append(speech)
        pieces.append(silence)
        cursor = end + 0.25
        print(f"      beat {idx:02d}  {end - start:5.1f}s  {text[:30]}")

    if pieces:
        pieces = pieces[:-1]
    tail = 1.5
    pieces.append(np.zeros(int(sr * tail), dtype=np.float32))
    voice_raw = audio_dir / "voice_raw.wav"
    sf.write(str(voice_raw), np.concatenate(pieces), sr)
    episode["total_duration"] = round(beats[-1]["audio"]["end"] + tail, 3)

    print("[4/4] 响度归一 + 按脚本生成字幕…")
    voice = audio_dir / "voice.wav"
    voice_clean = audio_dir / "voice_clean.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(voice_raw),
         "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(sr), "-ac", "1", str(voice_clean)],
        check=True,
    )
    if not args.no_punch:
        print("      punch: EQ + 压缩 + 限幅")
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(voice_clean), "-af", PUNCH_FILTER,
             "-ar", str(sr), "-ac", "1", str(voice)],
            check=True,
        )
    else:
        voice.write_bytes(voice_clean.read_bytes())

    captions = build_captions(beats)
    (epdir / "captions.json").write_text(json.dumps(captions, ensure_ascii=False, indent=2), encoding="utf-8")

    review = [f"# 字幕审核 — {args.episode}", "", f"- 音频：`audio/voice.wav`（{episode['total_duration']:.1f}s）", f"- 字幕组数：{len(captions)}", ""]
    for c in captions:
        review.append(f"- `{tx(c['start'])}–{tx(c['end'])}` {c['text']}")
    (epdir / "captions-review.md").write_text("\n".join(review), encoding="utf-8")

    ep_path.write_text(json.dumps(episode, ensure_ascii=False, indent=2), encoding="utf-8")

    if args.verify:
        print("      可选回听：whisper…")
        verify_with_whisper(epdir)

    print(f"完成：{epdir}")
    print("  audio/voice.wav")
    print(f"  captions.json（{len(captions)} 组）")
    print("  captions-review.md  ← 先给用户校字幕，再 build")


if __name__ == "__main__":
    main()
