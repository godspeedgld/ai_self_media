# -*- coding: utf-8 -*-
"""Shared paths and helpers for short-video-factory."""
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]

PYTHON = Path(r"C:\Anaconda\envs\selfmedia_env_311\python.exe")

COSYVOICE_DIR = ROOT / "tools" / "CosyVoice"
COSYVOICE_MODEL = COSYVOICE_DIR / "pretrained_models" / "CosyVoice2-0.5B"
MATCHA_DIR = COSYVOICE_DIR / "third_party" / "Matcha-TTS"

WHISPER_BIN = ROOT / ".hf-cache" / "hyperframes" / "whisper" / "bin" / "whisper-cli.exe"
WHISPER_MODEL = ROOT / ".hf-cache" / "hyperframes" / "whisper" / "models" / "ggml-medium.bin"

DEFAULT_REF_VOICE = COSYVOICE_DIR / "asset" / "ref_ai2.wav"
DEFAULT_REF_TEXT = "所以AI在固定成本这一块，可以看作是什么呢，可以看作是重资产、高风险的一个状态"

NEUTRAL_REF_VOICE = COSYVOICE_DIR / "asset" / "zero_shot_prompt.wav"
NEUTRAL_REF_TEXT = "希望你以后能够做的比我还好呦。"

HYPERFRAMES_VERSION = "0.9.7"


def load_env():
    """Load project .env without overriding existing OS env vars."""
    env_path = ROOT / ".env"
    if not env_path.exists():
        return
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key:
            os.environ.setdefault(key, value)


def ensure_utf8():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass


def npx() -> str:
    import shutil
    return shutil.which("npx") or "npx"


def hyperframes_env() -> dict:
    env = os.environ.copy()
    env["HYPERFRAMES_WHISPER_PATH"] = str(WHISPER_BIN)
    env["HYPERFRAMES_CACHE_DIR"] = str(WHISPER_BIN.parent.parent.parent)
    return env


def require(path: Path, label: str):
    if not path.exists():
        raise SystemExit(f"缺少{label}: {path}")
