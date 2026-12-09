# -*- coding: utf-8 -*-
"""Thin dispatcher. Each step is intentionally separate because of the two human review gates."""
import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

from env import (
    COSYVOICE_MODEL,
    DEFAULT_REF_VOICE,
    PYTHON,
    ROOT,
    WHISPER_BIN,
    WHISPER_MODEL,
    ensure_utf8,
    load_env,
    npx,
)

ensure_utf8()
load_env()
HERE = Path(__file__).resolve().parent


def run(cmd, cwd=None):
    print("+", " ".join(str(x) for x in cmd))
    subprocess.run([str(x) for x in cmd], cwd=str(cwd) if cwd else None, check=True)


def check():
    ok = True
    items = [
        ("Python env", PYTHON.exists()),
        ("CosyVoice model", (COSYVOICE_MODEL / "llm.pt").exists()),
        ("Whisper bin", WHISPER_BIN.exists()),
        ("Whisper model", WHISPER_MODEL.exists()),
        ("Default ref voice", DEFAULT_REF_VOICE.exists()),
        ("Node/npx", bool(shutil.which("npx"))),
        ("ffmpeg", bool(shutil.which("ffmpeg"))),
        ("DEEPSEEK_API_KEY", bool(os.environ.get("DEEPSEEK_API_KEY"))),
    ]
    for name, good in items:
        print(("  OK   " if good else "  MISS ") + name)
        ok = ok and good
    if not os.environ.get("DEEPSEEK_API_KEY"):
        print("\n在项目根目录 .env 里写 DEEPSEEK_API_KEY=...（不要发到聊天里）")
    print("\n" + ("全部就绪" if ok else "有缺失，先补齐再继续"))
    return 0 if ok else 1


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)

    sub.add_parser("check")

    p = sub.add_parser("ingest")
    p.add_argument("recording")
    p.add_argument("--show", default=None)
    p.add_argument("--language", default="zh")
    p.add_argument("--model", default="medium")

    p = sub.add_parser("plan")
    p.add_argument("--show", required=True)
    p.add_argument("--episodes", type=int, default=6)
    p.add_argument("--minutes", type=int, default=1, choices=[1, 2])
    p.add_argument("--temperature", type=float, default=0.7)

    p = sub.add_parser("tts")
    p.add_argument("--show", required=True)
    p.add_argument("--episode", required=True)
    p.add_argument("--ref-voice", default=str(DEFAULT_REF_VOICE))
    p.add_argument("--ref-text", default=None)
    p.add_argument("--voice-mode", choices=["clone", "neutral"], default="clone")
    p.add_argument("--speed", type=float, default=1.0)

    p = sub.add_parser("build")
    p.add_argument("--show", required=True)
    p.add_argument("--episode", required=True)

    p = sub.add_parser("render")
    p.add_argument("--show", required=True)
    p.add_argument("--episode", required=True)

    args = ap.parse_args()
    if args.cmd == "check":
        sys.exit(check())

    if args.cmd == "ingest":
        cmd = [PYTHON, HERE / "ingest.py", args.recording, "--language", args.language, "--model", args.model]
        if args.show:
            cmd += ["--show", args.show]
        run(cmd)
    elif args.cmd == "plan":
        run([PYTHON, HERE / "script_factory.py", "--show", args.show, "--episodes", args.episodes,
             "--minutes", args.minutes, "--temperature", args.temperature])
        print("\n【闸门 1】先看 script-review.md，确认脚本后再跑 tts。")
    elif args.cmd == "tts":
        cmd = [PYTHON, HERE / "tts.py", "--show", args.show, "--episode", args.episode,
               "--ref-voice", args.ref_voice, "--voice-mode", args.voice_mode, "--speed", args.speed]
        if args.ref_text:
            cmd += ["--ref-text", args.ref_text]
        run(cmd)
        print("\n【闸门 2】先看 captions-review.md，确认字幕后再跑 build。")
    elif args.cmd == "build":
        epdir = Path(args.show).resolve() / "episodes" / args.episode
        run(["node", HERE / "build_episode.cjs", "--show", args.show, "--episode", args.episode])
        print(f"\nnext: cd {epdir} && {npx()} --yes hyperframes@0.9.7 check")
    elif args.cmd == "render":
        epdir = Path(args.show).resolve() / "episodes" / args.episode
        run([npx(), "--yes", "hyperframes@0.9.7", "check"], cwd=epdir)
        run([npx(), "--yes", "hyperframes@0.9.7", "render"], cwd=epdir)
        print(f"\n产物在 {epdir / 'renders'}")


if __name__ == "__main__":
    main()
