---
name: short-video-factory
description: 录音→系列短视频脚本→本地声音克隆→HyperFrames 成片。把一段中文口播录音拆成 1-2 分钟系列短视频：DeepSeek 生成冲突循环脚本，CosyVoice2 本地克隆声音，HyperFrames 渲染。触发：用录音做系列短视频、拆分口播、生成短视频脚本并成片。
---

# Short Video Factory

把"一段录音 = 一条长视频"改成：

```
录音（概要）
  → 转写＋结构提取
  → 系列 Bible（总命题 / 分集主题 / 贯穿问题）
  → 每集 1–2 分钟脚本（冲突循环 + 集间钩子）
  → 【人工审脚本】
  → CosyVoice2 本地声音克隆 + 字幕对齐
  → 【人工校字幕】
  → HyperFrames 逐集渲染
```

**视频只输出 HyperFrames，不用 MiniMax、不用 ComfyUI。**
**LLM 用 DeepSeek API；语音克隆和视频渲染全部本地。**

## 环境（本机已装好）

| 组件 | 位置 / 命令 |
|---|---|
| Python | `C:\Anaconda\envs\selfmedia_env_311\python.exe` |
| CosyVoice2 代码 | `tools/CosyVoice` |
| CosyVoice2 权重 | `tools/CosyVoice/pretrained_models/CosyVoice2-0.5B` |
| 默认参考音 | `tools/CosyVoice/asset/ref_ai2.wav`（取自 `records/ai/1207aa.mp3` 166.45–176.85s） |
| Whisper | `.hf-cache/hyperframes/whisper/bin/whisper-cli.exe` + `ggml-medium.bin` |
| HyperFrames | `npx --yes hyperframes@0.9.7` |
| LLM | DeepSeek：`.env` 里 `DEEPSEEK_API_KEY=...`，`DEEPSEEK_BASE_URL=https://api.deepseek.com` |
| 项目输出 | `shows/<slug>/` |

### 首次配置

1. 复制 `.env.example` 为 `.env`，填入 DeepSeek Key：
   ```
   DEEPSEEK_API_KEY=sk-...
   ```
   `.env` 已被 git 忽略，不要把 Key 发到聊天里。
2. 确认 CosyVoice2 权重存在：
   ```
   tools/CosyVoice/pretrained_models/CosyVoice2-0.5B/llm.pt
   ```
3. 如果要换主播声音，准备一段 **6–12 秒、干净、单说话人、完整句子** 的参考音，并把逐字稿写进命令的 `--ref-text`。

## 工作流（必须按顺序，两个人工闸门）

### ① 转写与理解
```bash
C:/Anaconda/envs/selfmedia_env_311/python.exe \
  .claude/skills/short-video-factory/scripts/ingest.py \
  "records/ai/1207aa.mp3" --show shows/ai-cost
```

产物：
- `shows/<slug>/assets/recording.wav`
- `shows/<slug>/assets/transcript.json`（逐词时间戳）
- `shows/<slug>/transcript.txt`
- `shows/<slug>/outline.md`

### ② 生成系列脚本（DeepSeek）
```bash
C:/Anaconda/envs/selfmedia_env_311/python.exe \
  .claude/skills/short-video-factory/scripts/script_factory.py \
  --show shows/ai-cost --episodes 6 --minutes 1
```

产物：
- `series.json`：总命题 / 贯穿问题 / 分集主题
- `episodes/ep01.json … ep06.json`
- `script-review.md`：给人看的审核稿

**闸门 1：停下，把 `script-review.md` 交给用户审。**
确认每集主题独立、有冲突循环、结尾有钩子、没有事实错误，再继续。
用户改完后，直接改 `episodes/*.json`，不要重新生成全部。

### ③ 配音 + 字幕
```bash
C:/Anaconda/envs/selfmedia_env_311/python.exe \
  .claude/skills/short-video-factory/scripts/tts.py \
  --show shows/ai-cost --episode ep01 \
  --ref-voice tools/CosyVoice/asset/ref_ai2.wav
```

配音使用 CosyVoice2 的 **cross-lingual** 模式：只喂参考音，不喂参考文稿，短句不会把参考音尾词带进输出。

声音克隆失败时自动回退到中性合成音（CosyVoice2 自带参考音）；也可以显式指定：
```bash
... --voice-mode neutral
```

产物：
- `episodes/ep01/audio/beat_XX.wav`
- `episodes/ep01/audio/voice.wav`（已响度归一）
- `episodes/ep01/captions.json`
- `episodes/ep01/captions-review.md`

**闸门 2：停下，把 `captions-review.md` 交给用户校字幕。**
中文专名、数字、外文名是高危区；确认后再渲染。

### ④ 构建 HyperFrames 场景
```bash
node .claude/skills/short-video-factory/scripts/build_episode.cjs \
  --show shows/ai-cost --episode ep01
```

产物：
- `episodes/ep01/index.html`
- `episodes/ep01/compositions/s1.html …`
- `episodes/ep01/compositions/captions.html`
- `episodes/ep01/package.json` / `hyperframes.json`

然后：
```bash
cd shows/ai-cost/episodes/ep01
npx --yes hyperframes@0.9.7 check
npx --yes hyperframes@0.9.7 snapshot --at 1,5,10,20,30
```

### ⑤ 渲染
```bash
cd shows/ai-cost/episodes/ep01
npx --yes hyperframes@0.9.7 render
```

产物在 `renders/`。确认 ffprobe 时长和音频存在后交付。

## 脚本结构（LLM 必须遵守）

每集 60 秒（默认）或 120 秒，按 **冲突循环** 写：

| 60s 时间 | Beat | 写作要求 |
|---|---|---|
| 0–5 | hook | 反常识 / 冲突 / 设问，一句话抓住 |
| 5–18 | conflict | 一个具体例子，摆出矛盾 |
| 18–30 | explain | 第一层解释，不要一次讲透 |
| 30–42 | twist | 但是…… 推翻或加深 |
| 42–55 | resolution | 机制 + 证据 + 回扣 hook |
| 55–60 | bridge | 指向下一集的问题，不总结收尾 |

120 秒重复两轮。中文口播按 **4–5 字/秒**：60s ≈ 240–300 字，120s ≈ 480–600 字。

每集必须有：
- `unique_question`：本集唯一问题，不能与其他集重复
- `one_sentence_answer`：一句话答案
- `callback`：承接上一集的哪句话
- `open_loop`：抛给下一集的问题，必须等于下一集 hook 的问题

完整 JSON schema 见 `references/script-schema.md`。
提示词见 `references/prompts.md`。

## 视觉模板

`build_episode.cjs` 支持 8 个模板，LLM 在 `beat.visual.template` 里指定：

| 模板 | 用途 | 关键字段 |
|---|---|---|
| `hook_card` | 开场冲突/设问 | `title`, `sub`, `accent` |
| `two_forces` | 两股力量对峙 | `left`, `right`, `leftSub`, `rightSub` |
| `compare_bars` | 横向对比 | `labelA`, `valueA`, `labelB`, `valueB` |
| `timeline` | 时间轴/折旧 | `title`, `markers[{label,value}]` |
| `wave_cycle` | 周期/波动 | `title`, `labelUp`, `labelDown` |
| `data_chart` | 大数字 | `value`, `unit`, `label` |
| `quote_card` | 金句/结论 | `quote`, `source` |
| `bridge_card` | 下一集钩子 | `title`, `next` |

模板会做字段兜底：缺字段时用 `beat.line` 当标题，不会崩。
默认视觉：深海军蓝 `#0A0F1A` / 文字 `#E6EDF3` / 青 `#4CC9F0` / 金 `#F4B942` / 红 `#EF476F` / 绿 `#06D6A0`。

## 声音克隆规则

- 参考音必须 **单说话人、无明显背景音乐、6–12 秒、完整句子**。
- cross-lingual 只用参考音，不需要逐字稿；参考音裁到完整句子边界，避免尾词串音。
- 同一集所有 beat 用同一个参考音，避免音色漂移。
- 生成后会自动用 whisper 回听，和脚本字数偏差过大时警告。
- 参考音只放在 `tools/` 下（已被 git 忽略），不要提交本人声音。

## 故障排查

| 现象 | 原因 / 处理 |
|---|---|
| `DEEPSEEK_API_KEY` 未设置 | 在 `.env` 里填 Key，不要发聊天 |
| CosyVoice 报 `mat1/mat2 dtype` | 已修：`llm.py` 以 float32 加载；不要退回 transformers 5.x |
| CosyVoice 报 `resolve_revision` | 版本必须：`transformers==4.51.3`、`diffusers==0.29.0`、`wetext==0.0.4` |
| `torchcodec` DLL 报错 | 已改为 `soundfile` 读写；不要重装 torchcodec |
| 克隆开头带参考音尾词 | 裁参考音到完整句子边界，重跑 |
| 生成音频是噪声 | 检查 transformers 版本；官方测试应为"你好 我是AI" |
| HyperFrames 字体报错 | 场景内已加 `@font-face local('Microsoft YaHei')` |
| 字幕和音频对不上 | 重新跑 `tts.py` 的 whisper 对齐；不要手改 captions.json 的时间 |

## 不做的事

- 不用 MiniMax / ComfyUI 生成视频。
- 不在脚本审核和字幕审核之前渲染。
- 不把 `.env`、参考音、模型权重提交到 git。
