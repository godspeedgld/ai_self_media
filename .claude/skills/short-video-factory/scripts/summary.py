# -*- coding: utf-8 -*-
"""Step 7: per-episode summary.md — posting time, audience, key point, assets."""
import argparse
import json
import os
import re
import subprocess
from pathlib import Path

from env import ROOT, ensure_utf8, load_env

ensure_utf8()
load_env()


def read_json(path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def pick_times(audience, event, hot_event=""):
    text = f"{audience or ''} {event or ''} {hot_event or ''}"
    if any(k in text for k in ("股民", "股票", "投资", "基金")):
        rows = [
            ("交易日 18:00–19:30", "收盘后复盘、晚饭前刷手机，避开盘中噪音"),
            ("交易日 21:00–22:00", "晚间深度内容时段，适合争议讨论"),
            ("周末 10:00–11:30", "周末复盘和消息面发酵时段"),
        ]
    elif any(k in text for k in ("宝妈", "孩子", "教育", "育儿", "鸡娃")):
        rows = [
            ("20:30–22:00", "孩子睡后，宝妈集中刷手机的高峰"),
            ("07:00–08:30", "送娃/早餐后的碎片时间"),
            ("12:00–13:30", "午休时段，适合轻量争议内容"),
        ]
    elif any(k in text for k in ("打工人", "中年失业", "职场", "裁员", "工资")):
        rows = [
            ("18:30–20:00", "下班通勤/晚饭时段，情绪共鸣最强"),
            ("12:00–13:30", "午休刷手机，适合短平快争议"),
            ("21:30–22:30", "睡前焦虑时段，评论互动高"),
        ]
    elif any(k in text for k in ("创业者", "创业", "老板")):
        rows = [
            ("07:30–09:00", "早间信息摄取，适合算账型内容"),
            ("21:00–23:00", "晚间复盘，适合长一点的讨论"),
        ]
    else:
        rows = [
            ("12:00–13:30", "午休通用高峰"),
            ("20:00–22:00", "晚间通用高峰"),
        ]
    if hot_event:
        rows.insert(0, ("热点发生后 2–6 小时内", f"热点“{hot_event}”时效最强，先发先吃流量"))
    return [{"window": w, "reason": r} for w, r in rows[:3]]


def video_duration(path: Path):
    try:
        out = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1", str(path)],
            text=True, timeout=20,
        )
        return float(out.strip().split("=")[-1])
    except Exception:
        return None


def latest_render(epdir: Path):
    renders = sorted((epdir / "renders").glob("*.mp4"), key=lambda p: p.stat().st_mtime, reverse=True) if (epdir / "renders").exists() else []
    return renders[0] if renders else None


def rel(p):
    try:
        return str(Path(p).resolve().relative_to(ROOT)).replace("\\", "/")
    except Exception:
        return str(p).replace("\\", "/")


def write_summary(show: Path, episode_id: str):
    show = Path(show).resolve()
    epdir = show / "episodes" / episode_id
    ep = read_json(epdir / f"{episode_id}.json", {})
    desc = read_json(epdir / "description.json", {})
    topics_doc = read_json(show / "topics.json", {})
    keypoints = read_json(show / "keypoints.json", [])
    topics = topics_doc.get("topics", [])
    topic = next((t for t in topics if t.get("id") == ep.get("topic_id")), {})
    kp = next((k for k in keypoints if k.get("id") == topic.get("key_point_id")), {})

    times = pick_times(ep.get("audience"), ep.get("event"), topic.get("hot_event"))
    video = latest_render(epdir)
    vd = video_duration(video) if video else None
    cover = epdir / "cover.png"
    cover_w = epdir / "cover_16x9.png"
    desc_md = epdir / "description.md"
    cap_md = epdir / "captions-review.md"

    lines = [
        f"# {episode_id} 总结",
        "",
        "## 基本信息",
        "",
        f"- **标题**：{ep.get('title', '')}",
        (f"- **时长**：{vd:.1f}s（成片 {video.stat().st_size / 1048576:.1f} MB）"
         if vd else
         f"- **时长**：计划 {ep.get('duration_sec', '')}s（成片未生成）"),
        f"- **目标用户**：{ep.get('audience', '')}",
        f"- **生活/热点事件**：{ep.get('event') or topic.get('life_event') or topic.get('hot_event') or '—'}",
        f"- **争议断言**：{ep.get('controversial_claim', '')}",
        f"- **一句话答案**：{ep.get('one_sentence_answer', '')}",
        "",
        "## 建议提交时间",
        "",
    ]
    for t in times:
        lines.append(f"- **{t['window']}**：{t['reason']}")
    lines += [
        "",
        "## 内容摘要",
        "",
        desc.get("body") or ep.get("one_sentence_answer") or "",
        "",
        "## 观点要点",
        "",
    ]
    if kp:
        lines += [
            f"- `{kp.get('id')}` **{kp.get('claim')}**",
            f"  - 证据：{kp.get('evidence')}",
            f"  - 冲突点：{kp.get('tension')}",
        ]
    else:
        lines.append("- 未找到绑定要点")
    lines += ["", "## 两方立场", ""]
    for s in topic.get("sides") or []:
        lines.append(f"- **{s.get('name')}**：{s.get('stance')}")
    lines += ["", "## 发布物料", ""]
    if video:
        lines.append(f"- 视频：`{rel(video)}`")
    if cover.exists():
        lines.append(f"- 封面（竖版）：`{rel(cover)}`")
    if cover_w.exists():
        lines.append(f"- 封面（横版）：`{rel(cover_w)}`")
    if desc_md.exists():
        lines.append(f"- 作品描述：`{rel(desc_md)}`")
    if cap_md.exists():
        lines.append(f"- 字幕审核：`{rel(cap_md)}`")
    if desc.get("hashtags"):
        lines.append(f"- 标签：{' '.join(desc['hashtags'])}")
    if desc.get("pinned_comment"):
        lines.append(f"- 置顶评论：{desc['pinned_comment']}")
    if desc.get("cover_text"):
        lines.append(f"- 封面文案：{desc['cover_text']}")
    lines += ["", "## 待核实", ""]
    facts = ep.get("facts_to_verify") or []
    lines += [f"- {f}" for f in facts] if facts else ["- 无"]
    lines.append("")

    (epdir / "summary.md").write_text("\n".join(lines), encoding="utf-8")
    (epdir / "summary.json").write_text(json.dumps({
        "episode": episode_id,
        "title": ep.get("title", ""),
        "audience": ep.get("audience", ""),
        "event": ep.get("event", ""),
        "posting_times": times,
        "summary": desc.get("body") or ep.get("one_sentence_answer", ""),
        "key_point": kp,
        "sides": topic.get("sides", []),
        "files": {
            "video": rel(video) if video else None,
            "cover": rel(cover) if cover.exists() else None,
            "cover_16x9": rel(cover_w) if cover_w.exists() else None,
            "description": rel(desc_md) if desc_md.exists() else None,
        },
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"完成：{epdir / 'summary.md'}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--show", required=True)
    ap.add_argument("--episode", required=True)
    args = ap.parse_args()
    write_summary(Path(args.show), args.episode)


if __name__ == "__main__":
    main()
