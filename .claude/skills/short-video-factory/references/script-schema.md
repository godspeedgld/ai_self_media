# 脚本 JSON Schema

新的脚本逻辑是：**观点要点 → 争议话题 → 争议脚本**。录音只提供观点，不提供顺序。

## 1. keypoints.json

```json
[
  {
    "id": "kp01",
    "claim": "一句可以被支持、也可以被反对的判断",
    "evidence": "转写稿里的证据/例子；没有就 [待核实]",
    "tension": "最容易和什么常识/哪类人冲突",
    "quote": "转写稿里最有代表性的一句原话"
  }
]
```

## 2. topics.json

```json
{
  "series": {
    "title": "系列名",
    "thesis": "总命题",
    "throughline_question": "贯穿问题",
    "tone": "语气"
  },
  "topics": [
    {
      "id": "topic01",
      "title": "话题名",
      "key_point_id": "kp01",
      "audience": "股民 / 宝妈 / 年轻女性 / 中年失业 / 老登 / 创业者",
      "life_event": "股票涨跌 / 孩子成长 / 婚恋市场 / 职场裁员 / 房贷",
      "hot_event": "黄仁勋事件 / 机器人春晚表演",
      "controversial_claim": "一句话，听起来刺耳，但有事实/逻辑支撑",
      "sides": [
        {"name": "一方", "stance": "一句话立场"},
        {"name": "另一方", "stance": "一句话立场"}
      ],
      "why_controversial": "为什么两边都能自圆其说",
      "promise": "观众看完能得到什么"
    }
  ]
}
```

规则：
- 每个话题必须绑定一个 `key_point_id`。
- `audience` 必填；`life_event` 和 `hot_event` 至少一个。
- `sides` 至少两个，且都要站得住，不能是稻草人。
- 有 `--events` 时优先用热点事件。

## 3. 单集脚本

```json
{
  "id": "ep01",
  "topic_id": "topic01",
  "title": "本集标题",
  "duration_sec": 60,
  "audience": "股民",
  "event": "黄仁勋事件",
  "controversial_claim": "本集开头那句争议断言",
  "unique_question": "本集唯一问题",
  "one_sentence_answer": "一句话答案",
  "cta": "把问题抛给观众",
  "beats": [
    {"type": "hook",       "range": "0-5",   "line": "争议断言/反问", "visual": {"template": "hook_card", "title": "...", "sub": "...", "accent": "..."}},
    {"type": "context",    "range": "5-18",  "line": "...", "visual": {"template": "two_forces", "left": "...", "right": "..."}},
    {"type": "side_a",     "range": "18-30", "line": "...", "visual": {"template": "two_forces", "left": "...", "right": "..."}},
    {"type": "side_b",     "range": "30-42", "line": "...", "visual": {"template": "compare_bars", "labelA": "...", "valueA": "...", "labelB": "...", "valueB": "..."}},
    {"type": "escalation", "range": "42-55", "line": "...", "visual": {"template": "wave_cycle", "title": "...", "labelUp": "...", "labelDown": "..."}},
    {"type": "cta",        "range": "55-60", "line": "你站哪边？", "visual": {"template": "bridge_card", "title": "你怎么看？", "next": "..."}}
  ],
  "facts_to_verify": []
}
```

## 4. Beat 结构

| type | 作用 | 典型时间（60s） |
|---|---|---|
| `hook` | 争议断言/反问，前 5 秒 | 0–5 |
| `context` | 为什么有人信这个争议 | 5–18 |
| `side_a` | 一方证据 | 18–30 |
| `side_b` | 另一方证据 | 30–42 |
| `escalation` | 真正的矛盾/反转 | 42–55 |
| `cta` | 把问题抛给观众，引导评论 | 55–60 |

120 秒可重复一轮，或把每段拉长。

## 5. 时长与字数

- 中文口播 4–5 字/秒
- 60s：所有 `line` 合计 240–300 字
- 120s：480–600 字
- 校验器允许 ±40% 偏差

## 6. 校验规则

- 要点 ≥ 4 个
- 话题数 = `--topics`
- 脚本数 = 话题数 × `--scripts-per-topic`
- 每个话题绑定存在的 `key_point_id`
- 两个以上 `sides`
- 每集包含 hook / context / side_a / side_b / escalation / cta
- 开头不能是"今天聊聊"式铺垫；不能出现"转写稿说/录音里说"
- 不能出现未知 `visual.template`
- 不能编造数据；缺数据标 `[待核实]`
