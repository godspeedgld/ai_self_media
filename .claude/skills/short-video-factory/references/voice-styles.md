# 声音模式与风格

`tts.py` 有三种模式，风格由 `--style` 控制；`--punch` 做 EQ + 压缩 + 限幅。

## 三种模式

| 模式 | 命令 | 音色来源 | 适合 |
|---|---|---|---|
| `clone` | `--voice-mode clone` | 参考音（cross-lingual） | 想保留自己的音色，先试这个 |
| `instruct` | `--voice-mode instruct` | 参考音 + 风格指令 | **推荐**：保留音色，同时控制语速/语气/句尾 |
| `neutral` | `--voice-mode neutral` | CosyVoice2 中性参考音 + 风格指令 | 不想用自己的声音，或克隆效果不满意 |

## 风格指令

`instruct` / `neutral` 模式把自然语言指令传给 CosyVoice2 的 `inference_instruct2`。
指令必须以 `<|endofprompt|>` 结尾。

```text
用沉稳有力、语速偏快的财经解说语气，吐字清晰，句尾干脆，不要拖音<|endofprompt|>
```

可直接替换的预设：

| 风格 | 指令 |
|---|---|
| 财经解说 | 用沉稳有力、语速偏快的财经解说语气，吐字清晰，句尾干脆，不要拖音 |
| 犀利评论 | 用犀利、克制的评论语气，重音清楚，关键数字放慢 |
| 科普叙述 | 用清晰、平缓、耐心的科普语气，像在给普通人解释 |
| 故事感 | 用讲故事的语气，略带悬念，句尾轻收 |
| 新闻播报 | 用标准新闻播报语气，语速均匀，吐字清楚 |

风格遵循度是"中等"，同一句话建议试 2–3 条指令再定。

## 后处理

`--punch` 的链路：

```
highpass 80Hz
→ 300Hz -2dB（去闷）
→ 3.2kHz +3dB（提存在感）
→ 压缩 3:1（收起伏）
→ 限幅
→ loudnorm -16 LUFS
```

对当前参考音的实测：

| 版本 | 时长 | 频谱重心 | f0 均值 | f0 标准差 |
|---|---|---|---|---|
| clone（cross-lingual） | 4.80s | 1541Hz | 163Hz | 36.1 |
| instruct | 4.16s | 1440Hz | 142Hz | 20.3 |
| instruct + punch | 4.16s | 1657Hz | 146Hz | **16.1** |

`f0 标准差` 越低，音高起伏越小；频谱重心越高，听感越"亮"。
试听文件在 `tools/CosyVoice/asset/compare/`。

## 参考音

- 6–12 秒、单说话人、无背景音乐、完整句子。
- 可选：
  - `asset/ref_ai2.wav`：2:46 段，平稳
  - `asset/ref_conclusion.wav`：4:42 段，结论语气
  - `asset/ref_intro.wav`：开场段，较轻
- 换参考音只改 `--ref-voice`，不需要改脚本。

## 推荐顺序

1. `instruct + punch`（G 版）：先听是否够硬、够稳。
2. 如果音色不像你：换 `ref_conclusion` / `ref_intro` 再试。
3. 如果还是不满意：`neutral + 风格` 用合成音，或换 IndexTTS2 / GPT-SoVITS。
