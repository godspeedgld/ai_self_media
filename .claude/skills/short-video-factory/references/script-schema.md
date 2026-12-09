# 脚本 JSON Schema

`script_factory.py` 让 DeepSeek 输出这个结构；下游 `tts.py`、`build_episode.cjs` 都只读它。

## 顶层

```json
{
  "series": {
    "title": "系列名",
    "thesis": "一句总命题",
    "throughline_question": "贯穿全系列的问题",
    "audience": "受众",
    "tone": "语气",
    "motifs": ["母题1", "母题2", "母题3"]
  },
  "episodes": []
}
```

## 单集

| 字段 | 必填 | 说明 |
|---|---|---|
| `id` | ✓ | `ep01` |
| `title` | ✓ | 本集标题 |
| `duration_sec` | ✓ | 60 或 120 |
| `unique_question` | ✓ | 本集唯一问题；不能与其他集相似 |
| `one_sentence_answer` | ✓ | 一句话答案，回扣总命题 |
| `callback` | ep02+ | 承接上一集的哪句话/概念 |
| `open_loop` | ✓ | 抛给下一集的问题 |
| `beats` | ✓ | 见下 |
| `facts_to_verify` | | 需要核对的数字/专名 |

## Beats

| type | 作用 | 典型时间（60s） |
|---|---|---|
| `hook` | 冲突/反常识/设问 | 0–5 |
| `conflict` | 摆出现象和矛盾 | 5–18 |
| `explain` | 第一层解释 | 18–30 |
| `twist` | 反转/加深冲突 | 30–42 |
| `resolution` | 机制 + 证据 + 结论 | 42–55 |
| `bridge` | 下一集钩子 | 55–60 |

120 秒重复两轮，可加 `conflict2` / `explain2` / `twist2`。

每个 beat：

```json
{
  "type": "hook",
  "range": "0-5",
  "line": "口播稿，TTS 会直接读这一句",
  "visual": {
    "template": "hook_card",
    "title": "画面标题",
    "sub": "副标题",
    "accent": "高亮词"
  }
}
```

`line` 是唯一会被 TTS 读出来的文本；`visual` 只用于画面，不会读。
`visual.template` 必须是 `visual-templates.md` 里的 8 个之一。

## 时长与字数

- 中文口播 4–5 字/秒
- 60s：所有 `line` 合计 240–300 字
- 120s：480–600 字
- 校验器允许 ±35% 偏差，超出会报错

## 连续性与独立性

- 每集 `unique_question` 两两语义相似度 < 0.75（按二元字组 Jaccard）
- `ep02` 起 `callback` 不能为空
- 每集 `open_loop` 不能为空，且应等于下一集 `hook` 里要回应的问题
- 每集必须包含 hook / conflict / twist / resolution / bridge 五类 beat
