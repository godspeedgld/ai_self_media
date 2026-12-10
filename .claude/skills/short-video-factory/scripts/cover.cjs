// Generate conflict-driven cover images for one episode.
// Output: episodes/<ep>/cover.png (1080x1440) and cover_16x9.png (1920x1080)
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith("--")) args[a.slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[++i] : true;
}
if (!args.show || !args.episode) {
  console.error("usage: node cover.cjs --show <show> --episode <ep01>");
  process.exit(2);
}

const show = path.resolve(args.show);
const epdir = path.join(show, "episodes", args.episode);
const ep = JSON.parse(fs.readFileSync(path.join(epdir, `${args.episode}.json`), "utf8"));
let desc = {};
try { desc = JSON.parse(fs.readFileSync(path.join(epdir, "description.json"), "utf8")); } catch (e) {}
let topics = [];
try { topics = JSON.parse(fs.readFileSync(path.join(show, "topics.json"), "utf8")).topics || []; } catch (e) {}
const topic = topics.find(t => t.id === ep.topic_id) || {};

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const clip = (s, n) => {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
};

function coverStance(s, n = 30) {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n);
  const p = Math.max(
    cut.lastIndexOf("，"), cut.lastIndexOf("；"), cut.lastIndexOf("。"),
    cut.lastIndexOf("！"), cut.lastIndexOf("？")
  );
  return p > 8 ? cut.slice(0, p + 1) : cut + "…";
}

const title = clip(desc.cover_text || desc.title || ep.title || ep.controversial_claim, 24);
const kicker = "AI 成本 · 争议";
const tag = "争议";
const cta = clip(ep.cta || "你站哪边？评论区见", 44);

function splitLines(text, maxLen = 10) {
  const raw = String(text || "").replace(/\s+/g, " ").trim();
  if (!raw) return [""];
  const parts = raw.split(/(?<=[ 　、，。！？；])/).map(s => s.trim()).filter(Boolean);
  const lines = [];
  for (let p of parts) {
    while (p.length > maxLen) {
      lines.push(p.slice(0, maxLen));
      p = p.slice(maxLen);
    }
    if (p) lines.push(p);
  }
  return lines.length ? lines : [raw];
}
const titleLines = splitLines(title, 10);
const ctaLines = (() => {
  const parts = String(cta || "").split(/(?<=[。！？])/).map(s => s.trim()).filter(Boolean);
  const out = [];
  for (let p of parts.length ? parts : [cta]) {
    while (p.length > 26) { out.push(p.slice(0, 26)); p = p.slice(26); }
    if (p) out.push(p);
  }
  return out.length ? out : [cta];
})();
const ctaMax = Math.max(...ctaLines.map(l => l.length));

const sides = Array.isArray(topic.sides) && topic.sides.length >= 2
  ? topic.sides.slice(0, 2)
  : [
      { name: "一方", stance: (ep.beats || []).find(b => b.type === "side_a")?.line || "" },
      { name: "另一方", stance: (ep.beats || []).find(b => b.type === "side_b")?.line || "" },
    ];

function coverHtml(W, H) {
  const portrait = H > W;
  const pad = portrait ? 64 : 90;
  const titleMax = Math.max(...titleLines.map(l => l.length));
  const titleSize = portrait
    ? (titleMax > 10 ? 66 : titleMax > 8 ? 76 : 92)
    : (titleMax > 10 ? 78 : titleMax > 8 ? 90 : 104);
  const sidesTop = portrait ? 640 : 500;
  const sidesH = portrait ? 400 : 300;
  const bottomTop = portrait ? 1120 : 840;
  const bottomH = portrait ? 170 : 140;
  const cardTitle = portrait ? 40 : 42;
  const cardBody = portrait ? 32 : 34;
  const vsSize = portrait ? 48 : 54;
  const bottomSize = portrait ? (ctaMax > 26 ? 28 : ctaMax > 22 ? 31 : 34) : (ctaMax > 26 ? 32 : 36);
  const kickerSize = portrait ? 30 : 32;
  const tagSize = portrait ? 28 : 30;

  const card = (s) => `
      <div class="card">
        <div class="cardName">${esc(clip(s.name, 10))}</div>
        <div class="cardBody">${esc(coverStance(s.stance, 30))}</div>
      </div>`;

  return `<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      @font-face { font-family: "HFZh"; src: local("Microsoft YaHei"), local("微软雅黑"); }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #0A0F1A; }
      #root { position: relative; width: 100%; height: 100%; color: #E6EDF3; font-family: "HFZh", "Noto Sans JP", sans-serif; overflow: hidden; }
      .grid { position: absolute; inset: 0; opacity: 0.55;
        background-image: linear-gradient(rgba(76,201,240,0.06) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(76,201,240,0.06) 1px, transparent 1px);
        background-size: ${portrait ? 72 : 96}px ${portrait ? 72 : 96}px; }
      .glowA { position: absolute; width: 900px; height: 900px; border-radius: 50%;
        background: radial-gradient(circle, rgba(76,201,240,0.16), transparent 62%); left: -300px; top: -340px; }
      .glowB { position: absolute; width: 900px; height: 900px; border-radius: 50%;
        background: radial-gradient(circle, rgba(239,71,111,0.14), transparent 62%); right: -280px; bottom: -300px; }
      .vig { position: absolute; inset: 0; background: radial-gradient(ellipse at center, transparent 42%, rgba(3,6,12,0.6) 100%); }
      .frame { position: absolute; inset: ${portrait ? 24 : 32}px; border: 2px solid rgba(76,201,240,0.18); }
      .kicker { position: absolute; left: ${pad}px; top: ${portrait ? 60 : 54}px; font-size: ${kickerSize}px; letter-spacing: 0.16em; color: #4CC9F0; font-weight: 700; }
      .tag { position: absolute; right: ${pad}px; top: ${portrait ? 52 : 46}px; font-size: ${tagSize}px; font-weight: 900; color: #EF476F;
        border: 3px solid rgba(239,71,111,0.8); border-radius: 12px; padding: 6px 18px; letter-spacing: 0.18em; }
      .title { position: absolute; left: ${pad}px; right: ${pad}px; top: ${portrait ? 150 : 120}px; font-size: ${titleSize}px;
        line-height: 1.18; font-weight: 900; letter-spacing: 0.01em; }
      .title .accent { color: #F4B942; }
      .sides { position: absolute; left: ${pad}px; right: ${pad}px; top: ${sidesTop}px; height: ${sidesH}px; display: flex; align-items: stretch; gap: ${portrait ? 28 : 44}px; }
      .card { flex: 1; background: rgba(17,26,43,0.86); border: 2px solid rgba(76,201,240,0.24); border-radius: 22px; padding: ${portrait ? 30 : 34}px; display: flex; flex-direction: column; justify-content: center; }
      .card:last-child { border-color: rgba(239,71,111,0.42); }
      .cardName { font-size: ${cardTitle}px; font-weight: 900; color: #4CC9F0; margin-bottom: 18px; }
      .card:last-child .cardName { color: #EF476F; }
      .cardBody { font-size: ${cardBody}px; line-height: 1.45; color: #C9D3E0; }
      .vs { align-self: center; font-size: ${vsSize}px; font-weight: 900; color: #8B98A9; letter-spacing: 0.08em; }
      .bottom { position: absolute; left: ${pad}px; right: ${pad}px; top: ${bottomTop}px; height: ${bottomH}px;
        background: rgba(244,185,66,0.10); border: 2px solid rgba(244,185,66,0.55); border-radius: 20px;
        display: flex; align-items: center; justify-content: center; padding: 0 28px; }
      .bottomText { font-size: ${bottomSize}px; font-weight: 900; color: #F4B942; text-align: center; line-height: 1.35; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="cover" data-width="${W}" data-height="${H}" data-duration="1" data-no-timeline>
      <div class="grid" data-layout-ignore></div>
      <div class="glowA" data-layout-ignore></div>
      <div class="glowB" data-layout-ignore></div>
      <div class="vig" data-layout-ignore></div>
      <div class="frame" data-layout-ignore></div>
      <div class="kicker">${esc(kicker)}</div>
      <div class="tag">${esc(tag)}</div>
      <div class="title">${titleLines.map(esc).join("<br>")}</div>
      <div class="sides">
        ${card(sides[0])}
        <div class="vs">VS</div>
        ${card(sides[1])}
      </div>
      <div class="bottom"><div class="bottomText">${ctaLines.map(esc).join("<br>")}</div></div>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["cover"] = gsap.timeline({ paused: true });
    <\/script>
  </body>
</html>
`;
}

const NF = { "$schema": "https://hyperframes.heygen.com/schema/hyperframes.json", paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } };
const PKG = { name: "cover", private: true, type: "module", scripts: { snapshot: "npx --yes hyperframes@0.9.7 snapshot" } };

function newestPng(dir) {
  if (!fs.existsSync(dir)) return null;
  let best = null;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const v = newestPng(p);
      if (v && (!best || v.mtime > best.mtime)) best = v;
    } else if (/\.png$/i.test(entry.name) && /frame|cover/i.test(entry.name)) {
      const mtime = fs.statSync(p).mtimeMs;
      if (!best || mtime > best.mtime) best = { path: p, mtime };
    }
  }
  return best;
}

function makeCover(dirName, W, H, outName) {
  const dir = path.join(epdir, dirName);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), coverHtml(W, H));
  fs.writeFileSync(path.join(dir, "hyperframes.json"), JSON.stringify(NF, null, 2) + "\n");
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(PKG, null, 2) + "\n");
  const r = spawnSync("npx", ["--yes", "hyperframes@0.9.7", "snapshot", "--at", "0"], {
    cwd: dir, stdio: "inherit", shell: true,
  });
  if (r.status !== 0) {
    console.error(`cover snapshot failed (${dirName}), exit=${r.status}`);
    return false;
  }
  const shot = newestPng(path.join(dir, ".hyperframes", "artifacts", "snapshots"));
  if (!shot) {
    console.error(`cover snapshot produced no PNG (${dirName})`);
    return false;
  }
  fs.copyFileSync(shot.path, path.join(epdir, outName));
  console.log(`${outName}: ${shot.path}`);
  return true;
}

makeCover("cover", 1080, 1440, "cover.png");
makeCover("cover_16x9", 1920, 1080, "cover_16x9.png");
