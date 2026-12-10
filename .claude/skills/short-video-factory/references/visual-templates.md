# 视觉模板字段

`build_episode.cjs` 按 `beat.visual.template` 选模板。缺字段时自动兜底，不会崩。

## hook_card

```json
{"template":"hook_card","title":"AI 明明是重资产，为什么更危险？","sub":"成本篇 · 第一集","accent":"更危险"}
```

## two_forces

```json
{"template":"two_forces","title":"两股力量","left":"重资产","leftSub":"算力中心 / 显卡","right":"边际成本","rightSub":"每回答一次都要付钱"}
```

## compare_bars

```json
{"template":"compare_bars","title":"折旧周期对比","labelA":"AI 算力","valueA":"5–8 年","labelB":"互联网光纤","valueB":"20–30 年"}
```

## timeline

```json
{"template":"timeline","title":"折旧时间轴","markers":[{"label":"保守","value":"3–4 年"},{"label":"乐观","value":"5 年"},{"label":"放宽","value":"8 年"}]}
```

## wave_cycle

```json
{"template":"wave_cycle","title":"折旧长，能熬过周期","labelUp":"顺周期","labelDown":"周期底部"}
```

## data_chart

```json
{"template":"data_chart","label":"推理成本","value":"≠ 0","unit":"","sub":"每回答一次都要付算力钱"}
```

## quote_card

```json
{"template":"quote_card","quote":"重资产、高风险、边际成本不为零。","source":"成本篇 · 上"}
```

## bridge_card

```json
{"template":"bridge_card","title":"下一集","next":"既然折旧这么短，那边际成本呢？"}
```

## 兜底规则

- 缺 `visual` 或未知 `template`：按 beat 类型回退
  - hook → hook_card
  - context → compare_bars
  - side_a / side_b / conflict / twist → two_forces
  - escalation → wave_cycle
  - resolution → data_chart
  - cta / bridge → bridge_card
  - 其他 → hook_card
- `cta` 类型的 bridge_card 会显示"评论区 → 你怎么看"，不是"下一集"。
- 缺 `title`：用 `beat.line` 截断
- 缺 `markers`：用起点/终点两个默认标记
