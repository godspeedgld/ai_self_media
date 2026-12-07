// 生成 compositions/captions.html —— 1207aa 口播字幕（已按人工校验修正）
const fs = require("fs");
const raw = require("./assets/transcript.json");
const HOST_DUR = 297.5;

// 人工校验确认的修正（在词序列上跨词替换；长词优先）
const FIXES = [
  ["AIAI", "AI，AI"],
  ["deep-seq", "DeepSeek"],
  ["deepsick", "DeepSeek"],
  ["DeepSick", "DeepSeek"],
  ["AUSTOPIC", "Anthropic"],
  ["osotopic", "Anthropic"],
  ["制谱", "智谱"],
  ["质谱", "智谱"],
  ["多多一算", "多多益善"],
  ["多多一三", "多多益善"],
  ["编辑成本", "边际成本"],
  ["周期旅人", "周期理论"],
  ["竞学", "经济学"],
  ["2030年", "二三十年"],
  ["包餐", "套餐"],
  ["折旧周期折旧周期", "折旧周期，折旧周期"],
  ["折旧周期,还现在", "折旧周期,现在"],
  ["折旧周期还现在", "折旧周期,现在"],
  ["折旧周期走", "折旧周期"],
  ["折旧期还", "折旧周期"],
  ["只要你付费了,免费了", "只要你免费进入"],
  ["只要你付费了免费了", "只要你免费进入"],
];

// 把 from 在词序列里命中的字符区间替换为 to；跨越的整词合并，词内前后缀保留
function replacePhrase(list, from, to, minStart = -Infinity, maxStart = Infinity) {
  let full = "";
  const map = [];
  const wstart = [];
  for (let wi = 0; wi < list.length; wi++) {
    wstart[wi] = full.length;
    for (const ch of list[wi].text) map.push(wi);
    full += list[wi].text;
  }
  const hits = [];
  let idx = full.indexOf(from);
  while (idx >= 0) {
    const end = idx + from.length;
    const ws = map[idx];
    const we = map[end - 1];
    if (list[ws].start >= minStart && list[ws].start <= maxStart) hits.push([idx, end, ws, we]);
    idx = full.indexOf(from, end);
  }
  // 从后往前替换，前面的索引不受影响
  for (let h = hits.length - 1; h >= 0; h--) {
    const [cs, ce, ws, we] = hits[h];
    const first = list[ws];
    const last = list[we];
    const prefix = first.text.slice(0, cs - wstart[ws]);
    const suffixStart = ce - wstart[we];
    const suffix = last.text.slice(suffixStart);
    const repl = [];
    if (prefix) {
      const t = first.end - first.start;
      repl.push({
        text: prefix,
        start: first.start,
        end: first.start + (t * prefix.length) / first.text.length,
      });
    }
    repl.push({ text: to, start: first.start, end: last.end });
    if (suffix) {
      const t = last.end - last.start;
      repl.push({
        text: suffix,
        start: last.end - (t * suffix.length) / last.text.length,
        end: last.end,
      });
    }
    list.splice(ws, we - ws + 1, ...repl);
  }
}

const words = raw.map((w) => ({ ...w }));
for (const [from, to] of FIXES) replacePhrase(words, from, to);
// 2:46 口误（旧录音）：这句总结的对象是 AI，不是互联网；新录音已改，保留兜底
replacePhrase(words, "互联网", "AI", 165, 168);
// 结论句：AI 的边际成本不为零（互联网那句仍为零）
replacePhrase(words, "边际成本为零", "边际成本不为零", 280, 999);
// 合并被逐字切开的常用词，避免字幕在词中间断行
replacePhrase(words, "重资产", "重资产");
replacePhrase(words, "高风险", "高风险");

const SAFE = /[的了吗嘛吧呢啊就也都还去个条上来了后过先从那是地方要守北东在零年本]/;

const groups = [];
let g = [];
let chars = 0;
for (let i = 0; i < words.length; i++) {
  const w = words[i];
  g.push(w);
  chars += w.text.replace(/[，。？!?,.\s]/g, "").length;
  const nxt = words[i + 1];
  const punct = /[，。？！?!,.]$/.test(w.text);
  const pause = nxt ? nxt.start - w.end : 9;
  const soft = chars >= 9 && SAFE.test(w.text) && nxt && !punct && pause < 0.15;
  if (punct || pause >= 0.15 || soft || chars >= 12) {
    groups.push(g);
    g = [];
    chars = 0;
  }
}
if (g.length) groups.push(g);

const rawWins = groups.map((g, i) => {
  const open = Math.max(0, +(g[0].start - 0.08).toFixed(2));
  const nextOpen = groups[i + 1] ? Math.max(0, +(groups[i + 1][0].start - 0.08).toFixed(2)) : HOST_DUR;
  const close = Math.min(nextOpen, +(g[g.length - 1].end + 0.3).toFixed(2));
  return { open, close: Math.max(close, open + 0.3), text: g.map((x) => x.text).join("") };
});

// 去掉首尾标点；纯标点组并入上一组，避免屏幕上只剩一个逗号
const wins = [];
for (const w of rawWins) {
  w.text = w.text.replace(/^[，。！？、,.!?\s]+|[，。！？、,.!?\s]+$/g, "");
  if (!w.text) {
    if (wins.length) wins[wins.length - 1].close = Math.max(wins[wins.length - 1].close, w.close);
    continue;
  }
  wins.push(w);
}

const divs = wins
  .map(
    (w, i) =>
      `    <div id="cg${i}" class="clip cap" data-start="${w.open}" data-duration="${(w.close - w.open).toFixed(2)}" data-track-index="0"><span class="ct">${w.text}</span></div>`
  )
  .join("\n");
const tweens = wins
  .map((w, i) => `  tl.fromTo("#cg${i} .ct", { opacity: 0.45 }, { opacity: 1, duration: 0.12, ease: "power1.out" }, ${w.open});`)
  .join("\n");

const html = `<!doctype html>
<html>
  <head><meta charset="UTF-8" /></head>
  <body>
    <template>
      <style>
        @font-face { font-family: "HFZh"; src: local("Microsoft YaHei"), local("微软雅黑"); }
        #root { position: absolute; inset: 0; }
        .cap { position: absolute; left: 0; right: 0; bottom: 100px; display: flex; justify-content: center; font-family: "HFZh", "Noto Sans JP", sans-serif; overflow: visible; }
        .ct { font-size: 46px; font-weight: 700; color: #E6EDF3; letter-spacing: 0.01em; white-space: nowrap; text-shadow: 0 2px 14px rgba(3,6,12,0.95), 0 0 2px rgba(3,6,12,1); }
      </style>
      <div id="root" data-composition-id="caps" data-width="1920" data-height="1080" data-track-kind="captions">
${divs}
      </div>
      <script>
        const tl = gsap.timeline({ paused: true });
${tweens}
        window.__timelines["caps"] = tl;
      <\/script>
    </template>
  </body>
</html>
`;

fs.writeFileSync("compositions/captions.html", html);
console.log("captions.html 完成, 组数:", wins.length, "末组尾:", wins[wins.length - 1].close + "s");
