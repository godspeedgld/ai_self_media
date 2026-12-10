# -*- coding: utf-8 -*-
"""Step 6: generate a publish-ready description for one episode."""
import argparse
import json
import os
import re
import sys
from pathlib import Path

from env import ensure_utf8, load_env

ensure_utf8()
load_env()

PROMPT = """你是中文短视频运营。根据下面的分集脚本，写一段可直接发布的作品描述。

要求：
1. title：不超过 30 字，保留争议感，但不要标题党到失真。
2. body：**不超过 50 个汉字（不含标点）**。只留：一句钩子 + 一句争议 + 一个提问。不要出现"本期视频/大家好/今天聊聊"。
3. hashtags：5-8 个，中文，带 #。
4. pinned_comment：一句能引发站队的置顶评论。
5. cover_text：8-14 字，封面大字。
6. platform_notes：一句话发布建议（可选）。

只输出 JSON：
{
  "title": "...",
  "body": "...",
  "hashtags": ["#...", "#..."],
  "pinned_comment": "...",
  "cover_text": "...",
  "platform_notes": "..."
}

分集脚本：
{episode_json}
"""


def hanzi_count(text: str) -> int:
    return len(re.findall(r"[一-鿿]", text or ""))


def clamp_body(text: str, limit: int = 50) -> str:
    """Keep the body within `limit` Han characters, preferring sentence boundaries."""
    text = re.sub(r"\s+", "", text or "")
    if hanzi_count(text) <= limit:
        return text
    parts = re.split(r"(?<=[。！？；])", text)
    out = ""
    for p in parts:
        if hanzi_count(out + p) > limit:
            break
        out += p
    if not out:
        out = "".join(re.findall(r"[一-鿿]", text))[:limit]
    return out


def fallback(ep):
    beats = ep.get("beats") or []
    hook = next((b.get("line", "") for b in beats if b.get("type") == "hook"), "")
    sides = [b.get("line", "") for b in beats if b.get("type") in ("side_a", "side_b")]
    body = hook + "\n" + "\n".join(sides[:2]) + "\n" + (ep.get("cta") or "")
    tags = ["#AI", "#短视频"]
    for x in (ep.get("audience"), ep.get("event")):
        if x:
            tags.append("#" + re.sub(r"[^\w一-鿿]", "", str(x))[:12])
    return {
        "title": ep.get("title", ""),
        "body": body.strip(),
        "hashtags": tags[:8],
        "pinned_comment": ep.get("cta", ""),
        "cover_text": ep.get("title", "")[:14],
        "platform_notes": "适合抖音/视频号；发布后把置顶评论置顶。",
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--show", required=True)
    ap.add_argument("--episode", required=True)
    ap.add_argument("--model", default=os.environ.get("DEEPSEEK_MODEL", "deepseek-chat"))
    ap.add_argument("--temperature", type=float, default=0.7)
    args = ap.parse_args()

    show = Path(args.show).resolve()
    epdir = show / "episodes" / args.episode
    ep_path = epdir / f"{args.episode}.json"
    if not ep_path.exists():
        raise SystemExit(f"找不到 {ep_path}，先跑 script_factory.py")
    episode = json.loads(ep_path.read_text(encoding="utf-8"))

    data = None
    api_key = os.environ.get("DEEPSEEK_API_KEY")
    if api_key:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=api_key, base_url=os.environ.get("DEEPSEEK_BASE_URL", "https://api.deepseek.com"))
            prompt = PROMPT.replace("{episode_json}", json.dumps(episode, ensure_ascii=False, indent=2))
            resp = client.chat.completions.create(
                model=args.model,
                messages=[
                    {"role": "system", "content": "你是中文短视频运营，只输出 JSON。"},
                    {"role": "user", "content": prompt},
                ],
                response_format={"type": "json_object"},
                temperature=args.temperature,
                max_tokens=4096,
            )
            raw = (resp.choices[0].message.content or "").strip()
            if raw.startswith("```"):
                raw = re.sub(r"^```[a-zA-Z]*\s*", "", raw)
                raw = re.sub(r"\s*```$", "", raw)
            data = json.loads(raw)
        except Exception as e:
            print(f"LLM 生成失败，用脚本兜底：{e}")
    if not data:
        data = fallback(episode)

    data.setdefault("title", episode.get("title", ""))
    data.setdefault("body", "")
    data.setdefault("hashtags", [])
    data.setdefault("pinned_comment", episode.get("cta", ""))
    data.setdefault("cover_text", episode.get("title", "")[:14])
    data.setdefault("platform_notes", "")
    data["body"] = clamp_body(data.get("body", ""), 50)

    (epdir / "description.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    md = [
        f"# 作品描述 — {args.episode}",
        "",
        "## 标题",
        data["title"],
        "",
        "## 正文",
        data["body"],
        "",
        "## 标签",
        " ".join(data["hashtags"]),
        "",
        "## 置顶评论",
        data["pinned_comment"],
        "",
        "## 封面文案",
        data["cover_text"],
        "",
        "## 发布建议",
        data["platform_notes"],
        "",
    ]
    (epdir / "description.md").write_text("\n".join(md), encoding="utf-8")
    print(f"完成：{epdir / 'description.md'}")


if __name__ == "__main__":
    main()
