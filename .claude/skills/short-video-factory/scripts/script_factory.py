# -*- coding: utf-8 -*-
"""Step 2: transcript -> key points -> controversial topics -> 1-2 min scripts.

The recording is treated as a source of viewpoints, not a timeline to split.
"""
import argparse
import json
import os
import re
import sys
from pathlib import Path

from env import ensure_utf8, load_env

ensure_utf8()
load_env()

ALLOWED_TEMPLATES = {
    "hook_card", "two_forces", "compare_bars", "timeline",
    "wave_cycle", "data_chart", "quote_card", "bridge_card",
}
REQUIRED_BEATS = {"hook", "context", "side_a", "side_b", "escalation", "cta"}
BANNED_PHRASES = ["转写稿说", "录音里说", "转写稿里", "原录音"]


def fill(template: str, **kwargs) -> str:
    """Replace only named placeholders; leave literal JSON braces alone."""
    out = template
    for key, value in kwargs.items():
        out = out.replace("{" + key + "}", str(value))
    return out


def parse_range(s):
    nums = [float(x) for x in re.findall(r"\d+(?:\.\d+)?", str(s or ""))]
    return (nums[0], nums[1]) if len(nums) >= 2 else None


def norm_text(s):
    return re.sub(r"[^一-鿿0-9A-Za-z]", "", s or "")


def similar(a, b):
    a, b = norm_text(a), norm_text(b)
    if not a or not b:
        return 0.0
    sa = {a[i:i + 2] for i in range(max(0, len(a) - 1))}
    sb = {b[i:i + 2] for i in range(max(0, len(b) - 1))}
    return len(sa & sb) / len(sa | sb) if sa and sb else 0.0


KEYPOINTS_PROMPT = """你是中文财经/科技内容策划。下面是一段口播录音的转写稿。
请提炼 6-10 个"可以被争议"的观点要点。不要按时间顺序分段，要点是观点，不是章节。

每个要点输出：
- id: kp01, kp02 ...
- claim: 一句可以被支持、也可以被反对的判断
- evidence: 转写稿里支撑它的证据/例子；没有就写 [待核实]
- tension: 这个判断最容易和什么常识、哪类人冲突
- quote: 转写稿里最有代表性的一句原话（可截断）

只输出 JSON：{"key_points":[...]}

转写稿：
\"\"\"
{transcript}
\"\"\"
"""

TOPICS_PROMPT = """你是短视频选题总编。下面是录音提炼出的观点要点，以及三类选题维度。

观点要点：
{key_points}

受众候选：{audiences}
生活事件候选：{life_events}
热点事件候选：{events}

三类维度是启发，不是清单：不需要每个都沾边，逻辑合理优先。
请生成 {topics} 个有争议的话题。每个话题必须：
1. 绑定一个 key_point_id；
2. 写清楚它和哪类受众相关；
3. 如果生活事件/热点事件能自然增强冲突，就选 1-2 个；不相关就不强行凑；
4. 提出 controversial_claim：一句话，听起来刺耳，但有事实或逻辑支撑；
5. 列出两个都站得住的立场 sides（name + stance），不要稻草人；
6. 写 why_controversial：为什么两边都能自圆其说；
7. 写 promise：观众看完能得到什么。

争议不是造谣，不要人身攻击，不要编造数据；缺数据标 [待核实]。
同时给一个系列壳子：title / thesis / throughline_question / tone。

只输出 JSON：
{
  "series": {"title": "...", "thesis": "...", "throughline_question": "...", "tone": "..."},
  "topics": [
    {
      "id": "topic01",
      "title": "...",
      "key_point_id": "kp01",
      "audience": "...",
      "life_event": "...",
      "hot_event": "...",
      "controversial_claim": "...",
      "sides": [{"name": "...", "stance": "..."}, {"name": "...", "stance": "..."}],
      "why_controversial": "...",
      "promise": "..."
    }
  ]
}
"""

SCRIPTS_PROMPT = """你是中文短视频主编。下面是 {topics} 个争议话题。
请为每个话题生成 {scripts_per_topic} 段 {minutes} 分钟短视频脚本。

每段脚本必须：
1. 前 5 秒用争议性断言或反问开头，不要先铺垫、不要"今天聊聊"；
2. 结构固定：hook（争议）→ context（为什么有人信）→ side_a（一方证据）→ side_b（另一方证据）→ escalation（真正的矛盾）→ cta（把问题抛给观众）；
3. 每 20-30 秒有一次立场反转或新证据；
4. 口语、短句，适合 TTS；不要出现"转写稿说/录音里说/原录音"；
5. 60 秒 240-300 字，120 秒 480-600 字；
6. 每个 beat 给 visual.template，只能从 {templates} 里选；字段尽量填；
7. 不要编造数据，缺数据标 [待核实]。

只输出 JSON：
{
  "episodes": [
    {
      "id": "ep01",
      "topic_id": "topic01",
      "title": "...",
      "duration_sec": {seconds},
      "audience": "...",
      "event": "...",
      "controversial_claim": "...",
      "unique_question": "...",
      "one_sentence_answer": "...",
      "cta": "...",
      "beats": [
        {"type": "hook", "range": "0-5", "line": "...", "visual": {"template": "hook_card", "title": "...", "sub": "...", "accent": "..."}},
        {"type": "context", "range": "5-18", "line": "...", "visual": {"template": "two_forces", "left": "...", "right": "..."}},
        {"type": "side_a", "range": "18-30", "line": "...", "visual": {"template": "two_forces", "left": "...", "right": "..."}},
        {"type": "side_b", "range": "30-42", "line": "...", "visual": {"template": "compare_bars", "labelA": "...", "valueA": "...", "labelB": "...", "valueB": "..."}},
        {"type": "escalation", "range": "42-55", "line": "...", "visual": {"template": "wave_cycle", "title": "...", "labelUp": "...", "labelDown": "..."}},
        {"type": "cta", "range": "55-60", "line": "你站哪边？", "visual": {"template": "bridge_card", "title": "你站哪边？", "next": "..."}}
      ],
      "facts_to_verify": []
    }
  ]
}

话题：
{topics_json}
"""


def call_json(client, model, system, prompt, max_tokens=16384, temperature=0.7):
    resp = client.chat.completions.create(
        model=model,
        messages=[{"role": "system", "content": system}, {"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        temperature=temperature,
        max_tokens=max_tokens,
    )
    raw = (resp.choices[0].message.content or "{}").strip()
    if raw.startswith("```"):
        raw = re.sub(r"^```[a-zA-Z]*\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)
    return json.loads(raw), raw


def validate(key_points, topics, episodes, n_topics, per_topic, minutes):
    errors = []
    if len(key_points) < 4:
        errors.append(f"要点太少：{len(key_points)}")
    if len(topics) != n_topics:
        errors.append(f"话题数不对：期望 {n_topics}，实际 {len(topics)}")
    if len(episodes) != n_topics * per_topic:
        errors.append(f"脚本数不对：期望 {n_topics * per_topic}，实际 {len(episodes)}")

    kp_ids = {k.get("id") for k in key_points}
    topic_ids = {t.get("id") for t in topics}
    for t in topics:
        tag = t.get("id", "?")
        if t.get("key_point_id") not in kp_ids:
            errors.append(f"{tag}: key_point_id 不存在")
        if not t.get("audience"):
            errors.append(f"{tag}: audience 为空")
        if not t.get("controversial_claim"):
            errors.append(f"{tag}: controversial_claim 为空")
        if len(t.get("sides") or []) < 2:
            errors.append(f"{tag}: sides 少于两个")

    seen_questions = []
    dur = 60 if minutes <= 1 else 120
    for ep in episodes:
        tag = ep.get("id", "?")
        if ep.get("topic_id") not in topic_ids:
            errors.append(f"{tag}: topic_id 不存在")
        q = ep.get("unique_question") or ""
        for prev in seen_questions:
            if similar(q, prev) > 0.75:
                errors.append(f"{tag}: unique_question 与其他集过于相似")
        seen_questions.append(q)
        if not (ep.get("cta") or "").strip():
            errors.append(f"{tag}: cta 为空")
        beats = ep.get("beats") or []
        types = {b.get("type") for b in beats}
        missing = REQUIRED_BEATS - types
        if missing:
            errors.append(f"{tag}: 缺少 beat 类型 {sorted(missing)}")
        for b in beats:
            line = b.get("line") or ""
            if any(p in line for p in BANNED_PHRASES):
                errors.append(f"{tag}: 出现元话语 {b.get('type')}: {line[:20]}")
            tpl = (b.get("visual") or {}).get("template")
            if tpl not in ALLOWED_TEMPLATES:
                errors.append(f"{tag}: 未知 visual.template={tpl!r} ({b.get('type')})")
        chars = sum(len(norm_text(b.get("line"))) for b in beats)
        target = dur / 60.0 * 270
        if chars < target * 0.6 or chars > target * 1.45:
            errors.append(f"{tag}: 字数 {chars} 与时长 {dur}s 不匹配（目标约 {target:.0f}）")
        ranges = [parse_range(b.get("range")) for b in beats]
        ranges = [r for r in ranges if r]
        if ranges:
            if ranges[0][0] > 2:
                errors.append(f"{tag}: 第一个 beat 没从 0 开始")
            if ranges[-1][1] < dur - 4:
                errors.append(f"{tag}: 最后一个 beat 没覆盖到 {dur}s")
            for a, b in zip(ranges, ranges[1:]):
                if b[0] - a[1] > 4:
                    errors.append(f"{tag}: beat 之间有 {b[0]-a[1]:.1f}s 空档")
    return errors


def write_review(show, series, key_points, topics, episodes):
    lines = [f"# 争议选题与脚本审核 — {series.get('title', '')}", ""]
    lines += [
        f"- **总命题**：{series.get('thesis', '')}",
        f"- **贯穿问题**：{series.get('throughline_question', '')}",
        f"- **语气**：{series.get('tone', '')}",
        "",
        "## 观点要点",
        "",
    ]
    for k in key_points:
        lines.append(f"- `{k.get('id')}` {k.get('claim')}  \n  证据：{k.get('evidence')}  \n  冲突点：{k.get('tension')}")
    lines += ["", "## 争议话题", ""]
    for t in topics:
        lines += [
            f"### {t.get('id')} · {t.get('title')}",
            "",
            f"- 要点：`{t.get('key_point_id')}`",
            f"- 受众 / 事件：{t.get('audience')} / {t.get('hot_event') or t.get('life_event') or '—'}",
            f"- 争议断言：**{t.get('controversial_claim')}**",
            f"- 为什么有争议：{t.get('why_controversial')}",
            f"- 承诺：{t.get('promise')}",
        ]
        for s in t.get("sides") or []:
            lines.append(f"  - {s.get('name')}：{s.get('stance')}")
        lines.append("")
    lines += ["## 脚本", ""]
    for ep in episodes:
        lines += [
            f"### {ep.get('id')} · {ep.get('title')}（{ep.get('duration_sec')}s）",
            "",
            f"- 话题：{ep.get('topic_id')} / 受众：{ep.get('audience')} / 事件：{ep.get('event')}",
            f"- 争议断言：{ep.get('controversial_claim')}",
            f"- 唯一问题：{ep.get('unique_question')}",
            f"- CTA：{ep.get('cta')}",
            "",
        ]
        for b in ep.get("beats") or []:
            lines.append(f"- `{b.get('range')}` **{b.get('type')}**：{b.get('line')}")
        if ep.get("facts_to_verify"):
            lines += ["", f"- 待核实：{'；'.join(ep['facts_to_verify'])}"]
        lines.append("")
    (show / "topics-review.md").write_text("\n".join(lines), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--show", required=True)
    ap.add_argument("--topics", type=int, default=3)
    ap.add_argument("--scripts-per-topic", type=int, default=1)
    ap.add_argument("--minutes", type=int, default=1, choices=[1, 2])
    ap.add_argument("--audiences", default="股民,宝妈,年轻女性,中年失业,老登,创业者")
    ap.add_argument("--life-events", default="股票涨跌,孩子成长,婚恋市场,职场裁员,房贷,相亲")
    ap.add_argument("--events", default="", help="热点事件，逗号分隔；可留空")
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
    from openai import OpenAI
    client = OpenAI(
        api_key=api_key,
        base_url=os.environ.get("DEEPSEEK_BASE_URL", "https://api.deepseek.com"),
    )

    print("[1/3] 提炼观点要点…")
    kp_prompt = fill(KEYPOINTS_PROMPT, transcript=transcript)
    kp_data, kp_raw = call_json(client, args.model, "你是严谨的中文内容策划，只输出 JSON。", kp_prompt, max_tokens=8192, temperature=0.5)
    key_points = kp_data.get("key_points") or []
    (show / "keypoints.json").write_text(json.dumps(key_points, ensure_ascii=False, indent=2), encoding="utf-8")
    (show / "keypoints-raw.json").write_text(kp_raw, encoding="utf-8")
    print(f"      {len(key_points)} 个要点")

    print("[2/3] 生成争议话题…")
    topics_prompt = fill(
        TOPICS_PROMPT,
        key_points=json.dumps(key_points, ensure_ascii=False, indent=2),
        audiences=args.audiences,
        life_events=args.life_events,
        events=args.events or "（无指定热点，可从常识热点里选一个，并标明）",
        topics=args.topics,
    )
    topic_data, topic_raw = call_json(client, args.model, "你是短视频选题总编，只输出 JSON。", topics_prompt, max_tokens=8192, temperature=0.8)
    series = topic_data.get("series") or {}
    topics = topic_data.get("topics") or []
    (show / "topics.json").write_text(json.dumps({"series": series, "topics": topics}, ensure_ascii=False, indent=2), encoding="utf-8")
    (show / "topics-raw.json").write_text(topic_raw, encoding="utf-8")
    print(f"      {len(topics)} 个话题")

    print("[3/3] 生成争议脚本…")
    scripts_prompt = fill(
        SCRIPTS_PROMPT,
        topics=len(topics),
        scripts_per_topic=args.scripts_per_topic,
        minutes=args.minutes,
        seconds=60 if args.minutes <= 1 else 120,
        templates=", ".join(sorted(ALLOWED_TEMPLATES)),
        topics_json=json.dumps(topics, ensure_ascii=False, indent=2),
    )
    script_data, script_raw = call_json(client, args.model, "你是中文短视频主编，只输出 JSON。", scripts_prompt, max_tokens=16384, temperature=0.8)
    episodes = script_data.get("episodes") or []
    (show / "scripts-raw.json").write_text(script_raw, encoding="utf-8")

    errors = validate(key_points, topics, episodes, args.topics, args.scripts_per_topic, args.minutes)
    if errors:
        (show / "script-validation.txt").write_text("\n".join(errors), encoding="utf-8")
        print("校验未通过：")
        for e in errors:
            print("  -", e)
        print("原始返回在 scripts-raw.json / topics-raw.json；改完再跑，或把错误反馈给 DeepSeek。")
        sys.exit(1)

    (show / "series.json").write_text(json.dumps(series, ensure_ascii=False, indent=2), encoding="utf-8")
    epdir = show / "episodes"
    epdir.mkdir(exist_ok=True)
    for ep in episodes:
        ep["audio"] = ep.get("audio") or {}
        d = epdir / ep["id"]
        d.mkdir(parents=True, exist_ok=True)
        (d / f"{ep['id']}.json").write_text(json.dumps(ep, ensure_ascii=False, indent=2), encoding="utf-8")
    write_review(show, series, key_points, topics, episodes)
    try:
        from summary import write_summary
        for ep in episodes:
            write_summary(show, ep["id"])
    except Exception as e:
        print(f"summary 生成跳过：{e}")

    print(f"完成：{show}")
    print("  keypoints.json / topics.json / series.json")
    print("  episodes/ep01.json …")
    print("  topics-review.md  ← 先给用户审选题和脚本")


if __name__ == "__main__":
    main()
