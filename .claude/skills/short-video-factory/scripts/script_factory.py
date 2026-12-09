# -*- coding: utf-8 -*-
"""Step 2: DeepSeek turns the recording transcript into a series bible + episode scripts."""
import argparse
import json
import os
import re
import sys
from pathlib import Path

from env import ROOT, ensure_utf8, load_env

ensure_utf8()
load_env()

ALLOWED_TEMPLATES = {
    "hook_card", "two_forces", "compare_bars", "timeline",
    "wave_cycle", "data_chart", "quote_card", "bridge_card",
}
REQUIRED_BEATS = {"hook", "conflict", "twist", "resolution", "bridge"}


def parse_range(s):
    nums = [float(x) for x in re.findall(r"\d+(?:\.\d+)?", str(s or ""))]
    if len(nums) >= 2:
        return nums[0], nums[1]
    return None


def norm_text(s):
    return re.sub(r"[^一-鿿0-9A-Za-z]", "", s or "")


def similar(a, b):
    a, b = norm_text(a), norm_text(b)
    if not a or not b:
        return 0.0
    sa = {a[i:i + 2] for i in range(max(0, len(a) - 1))}
    sb = {b[i:i + 2] for i in range(max(0, len(b) - 1))}
    if not sa or not sb:
        return 0.0
    return len(sa & sb) / len(sa | sb)


PROMPT = """你是中文财经/科技短视频总编。下面是一段口播录音的转写稿。
请把它拆成一个 {episodes} 集的系列，每集约 {minutes} 分钟，输出严格 JSON。

硬性要求：
1. 系列必须有一个总命题 thesis、一条贯穿问题 throughline_question、受众 audience、语气 tone、3 个反复出现的 motif。
2. 每集有自己的 unique_question，不能与其他集重复；one_sentence_answer 必须回扣总命题。
3. 每集开头 5 秒内必须出现冲突/反常识/设问；60 秒内至少 2 次冲突或反转，120 秒内至少 3 次。
4. 每集结尾必须是 bridge，抛出一个 open_loop；下一集的 hook 必须回应上一集的 open_loop。
5. 中文口播按 4–5 字/秒：60 秒 240–300 字，120 秒 480–600 字。每集所有 line 的字数合计要落在区间内。
6. 不要编造转写稿里没有的数据；需要补充的数据写成 [待核实]。
7. 每集 beats 必须覆盖全片，类型包含 hook / conflict / explain / twist / resolution / bridge。
8. visual.template 只能从这些里选：{templates}。
9. 只输出 JSON，不要 markdown 代码块。

JSON 结构必须完全按下面这个形状：
{{
  "series": {{
    "title": "系列名",
    "thesis": "总命题",
    "throughline_question": "贯穿问题",
    "audience": "受众",
    "tone": "语气",
    "motifs": ["motif1", "motif2", "motif3"]
  }},
  "episodes": [
    {{
      "id": "ep01",
      "title": "本集标题",
      "duration_sec": {seconds},
      "unique_question": "本集唯一问题",
      "one_sentence_answer": "一句话答案",
      "callback": "上一集的哪句话/概念；ep01 写 开篇",
      "open_loop": "抛给下一集的问题",
      "beats": [
        {{"type": "hook", "range": "0-5", "line": "口播稿", "visual": {{"template": "hook_card", "title": "...", "sub": "...", "accent": "..."}}}},
        {{"type": "conflict", "range": "5-18", "line": "口播稿", "visual": {{"template": "two_forces", "left": "...", "right": "..."}}}},
        {{"type": "explain", "range": "18-30", "line": "口播稿", "visual": {{"template": "timeline", "title": "...", "markers": [{{"label": "...", "value": "..."}}]}}}},
        {{"type": "twist", "range": "30-42", "line": "口播稿", "visual": {{"template": "wave_cycle", "title": "...", "labelUp": "...", "labelDown": "..."}}}},
        {{"type": "resolution", "range": "42-55", "line": "口播稿", "visual": {{"template": "data_chart", "value": "...", "unit": "...", "label": "..."}}}},
        {{"type": "bridge", "range": "55-60", "line": "口播稿", "visual": {{"template": "bridge_card", "title": "...", "next": "..."}}}}
      ],
      "facts_to_verify": ["..."]
    }}
  ]
}}

转写稿：
\"\"\"
{transcript}
\"\"\"
"""


def build_prompt(transcript, episodes, minutes):
    seconds = 60 if minutes <= 1 else 120
    return PROMPT.format(
        episodes=episodes,
        minutes=minutes,
        seconds=seconds,
        templates=", ".join(sorted(ALLOWED_TEMPLATES)),
        transcript=transcript,
    )


def validate(data, episodes, minutes):
    errors = []
    series = data.get("series") or {}
    if not series.get("thesis"):
        errors.append("series.thesis 为空")
    if not series.get("throughline_question"):
        errors.append("series.throughline_question 为空")

    eps = data.get("episodes") or []
    if len(eps) != episodes:
        errors.append(f"集数不对：期望 {episodes}，实际 {len(eps)}")

    seen_questions = []
    for i, ep in enumerate(eps):
        tag = ep.get("id") or f"ep{i + 1:02d}"
        dur = float(ep.get("duration_sec") or (60 if minutes <= 1 else 120))
        q = ep.get("unique_question") or ""
        if not q:
            errors.append(f"{tag}: unique_question 为空")
        for prev in seen_questions:
            if similar(q, prev) > 0.75:
                errors.append(f"{tag}: unique_question 与前面的集过于相似：{q}")
        seen_questions.append(q)

        if i > 0 and not (ep.get("callback") or "").strip():
            errors.append(f"{tag}: callback 为空")
        if not (ep.get("open_loop") or "").strip():
            errors.append(f"{tag}: open_loop 为空")

        beats = ep.get("beats") or []
        types = {b.get("type") for b in beats}
        missing = REQUIRED_BEATS - types
        if missing:
            errors.append(f"{tag}: 缺少 beats 类型 {sorted(missing)}")

        chars = sum(len(norm_text(b.get("line"))) for b in beats)
        target = dur / 60.0 * 270
        if chars < target * 0.65 or chars > target * 1.35:
            errors.append(f"{tag}: 字数 {chars} 与时长 {dur:.0f}s 不匹配（目标约 {target:.0f} 字）")

        ranges = [parse_range(b.get("range")) for b in beats]
        ranges = [r for r in ranges if r]
        if ranges:
            if ranges[0][0] > 2:
                errors.append(f"{tag}: 第一个 beat 没有从 0 开始")
            if ranges[-1][1] < dur - 3:
                errors.append(f"{tag}: 最后一个 beat 没有覆盖到 {dur:.0f}s")
            for a, b in zip(ranges, ranges[1:]):
                if b[0] - a[1] > 4:
                    errors.append(f"{tag}: beat 之间有 {b[0] - a[1]:.1f}s 空档")

        for b in beats:
            visual = b.get("visual") or {}
            tpl = visual.get("template")
            if tpl not in ALLOWED_TEMPLATES:
                errors.append(f"{tag}: 未知 visual.template={tpl!r}（beat {b.get('type')}）")
    return errors


def write_review(show: Path, data):
    series = data["series"]
    lines = [f"# 系列脚本审核 — {series.get('title', '')}", ""]
    lines += [
        f"- **总命题**：{series.get('thesis', '')}",
        f"- **贯穿问题**：{series.get('throughline_question', '')}",
        f"- **受众**：{series.get('audience', '')}",
        f"- **语气**：{series.get('tone', '')}",
        f"- **母题**：{' / '.join(series.get('motifs') or [])}",
        "",
        "## 分集",
        "",
    ]
    for ep in data["episodes"]:
        lines += [
            f"### {ep.get('id')} · {ep.get('title')}（{ep.get('duration_sec')}s）",
            "",
            f"- 唯一问题：{ep.get('unique_question')}",
            f"- 一句话答案：{ep.get('one_sentence_answer')}",
            f"- 承接：{ep.get('callback')}",
            f"- 钩子：{ep.get('open_loop')}",
            "",
        ]
        for b in ep.get("beats") or []:
            lines.append(f"- `{b.get('range')}` **{b.get('type')}**：{b.get('line')}")
        if ep.get("facts_to_verify"):
            lines += ["", f"- 待核实：{'；'.join(ep['facts_to_verify'])}"]
        lines.append("")
    (show / "script-review.md").write_text("\n".join(lines), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--show", required=True)
    ap.add_argument("--episodes", type=int, default=6)
    ap.add_argument("--minutes", type=int, default=1, choices=[1, 2])
    ap.add_argument("--model", default=os.environ.get("DEEPSEEK_MODEL", "deepseek-chat"))
    ap.add_argument("--temperature", type=float, default=0.7)
    args = ap.parse_args()

    show = Path(args.show).resolve()
    transcript_path = show / "transcript.txt"
    if not transcript_path.exists():
        raise SystemExit(f"找不到 {transcript_path}，先跑 ingest.py")
    transcript = transcript_path.read_text(encoding="utf-8").strip()

    api_key = os.environ.get("DEEPSEEK_API_KEY")
    if not api_key:
        raise SystemExit("没有 DEEPSEEK_API_KEY。请在项目根目录 .env 里设置，不要发到聊天里。")

    try:
        from openai import OpenAI
    except ImportError:
        raise SystemExit("缺少 openai 包：pip install openai")

    client = OpenAI(
        api_key=api_key,
        base_url=os.environ.get("DEEPSEEK_BASE_URL", "https://api.deepseek.com"),
    )
    prompt = build_prompt(transcript, args.episodes, args.minutes)
    print(f"[1/3] 调用 DeepSeek（{args.model}）生成 {args.episodes} 集 × {args.minutes} 分钟脚本…")
    resp = client.chat.completions.create(
        model=args.model,
        messages=[
            {"role": "system", "content": "你是严谨的中文短视频总编，只输出 JSON。"},
            {"role": "user", "content": prompt},
        ],
        response_format={"type": "json_object"},
        temperature=args.temperature,
        max_tokens=16384,
    )
    raw = resp.choices[0].message.content or "{}"
    raw = raw.strip()
    if raw.startswith("```"):
        raw = re.sub(r"^```[a-zA-Z]*\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)
    (show / "script-raw.json").write_text(raw, encoding="utf-8")

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        raise SystemExit(f"DeepSeek 返回的不是合法 JSON：{e}\n原文见 script-raw.json")

    print("[2/3] 校验结构、时长、独立性与连续性…")
    errors = validate(data, args.episodes, args.minutes)
    if errors:
        (show / "script-validation.txt").write_text("\n".join(errors), encoding="utf-8")
        print("校验未通过：")
        for e in errors:
            print("  -", e)
        print("可以修改 script-raw.json 后重跑，或把错误反馈给 DeepSeek 重新生成。")
        sys.exit(1)

    epdir = show / "episodes"
    epdir.mkdir(exist_ok=True)
    (show / "series.json").write_text(
        json.dumps(data["series"], ensure_ascii=False, indent=2), encoding="utf-8"
    )
    for ep in data["episodes"]:
        ep["audio"] = ep.get("audio") or {}
        (epdir / f"{ep['id']}.json").write_text(
            json.dumps(ep, ensure_ascii=False, indent=2), encoding="utf-8"
        )
    write_review(show, data)

    print(f"[3/3] 完成：{show}")
    print(f"  series.json")
    print(f"  episodes/ep01.json … ep{args.episodes:02d}.json")
    print(f"  script-review.md  ← 先给用户审这一份，再进入配音")


if __name__ == "__main__":
    main()
