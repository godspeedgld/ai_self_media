// Episode JSON -> HyperFrames project (scenes + captions + root)
// Usage: node build_episode.cjs --show shows/ai-cost --episode ep01
const fs = require("fs");
const path = require("path");

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith("--")) args[a.slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[++i] : true;
}
if (!args.show || !args.episode) {
  console.error("usage: node build_episode.cjs --show <show> --episode <ep01>");
  process.exit(2);
}

const epdir = path.resolve(args.show, "episodes", args.episode);
const epPath = path.join(epdir, `${args.episode}.json`);
const capPath = path.join(epdir, "captions.json");
if (!fs.existsSync(epPath)) { console.error("missing", epPath); process.exit(2); }
if (!fs.existsSync(capPath)) { console.error("missing", capPath, "- run tts.py first"); process.exit(2); }

const episode = JSON.parse(fs.readFileSync(epPath, "utf8"));
const captions = JSON.parse(fs.readFileSync(capPath, "utf8"));
const beats = (episode.beats || []).filter(b => b.audio && b.audio.start != null && b.audio.end != null);
if (!beats.length) { console.error("no beats with audio - run tts.py first"); process.exit(2); }

fs.mkdirSync(path.join(epdir, "compositions"), { recursive: true });
fs.mkdirSync(path.join(epdir, "assets"), { recursive: true });
const voiceSrc = path.join(epdir, "audio", "voice.wav");
const voiceDst = path.join(epdir, "assets", "voice.wav");
if (fs.existsSync(voiceSrc) && voiceSrc !== voiceDst) fs.copyFileSync(voiceSrc, voiceDst);

const total = Math.max(
  Number(episode.total_duration) || 0,
  beats[beats.length - 1].audio.end || 0,
  captions.length ? captions[captions.length - 1].end : 0
);

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const clampText = (s, n) => {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
};

const titleSize = (s) => {
  const n = String(s || "").length;
  if (n > 22) return 50;
  if (n > 16) return 58;
  if (n > 11) return 66;
  return 74;
};

const num = (s) => {
  const m = String(s == null ? "" : s).match(/-?\d+(?:\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
};

const CSS = `
  @font-face { font-family: "HFZh"; src: local("Microsoft YaHei"), local("微软雅黑"); }
  #root { position: absolute; inset: 0; background: #0A0F1A; color: #E6EDF3; font-family: "HFZh", "Noto Sans JP", sans-serif; overflow: hidden; }
  .grid { position: absolute; inset: 0; opacity: 0.55;
    background-image: linear-gradient(rgba(76,201,240,0.05) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(76,201,240,0.05) 1px, transparent 1px);
    background-size: 96px 96px; }
  .glowA { position: absolute; width: 1200px; height: 1200px; border-radius: 50%;
    background: radial-gradient(circle, rgba(76,201,240,0.11), transparent 62%); left: -380px; top: -420px; }
  .glowB { position: absolute; width: 1000px; height: 1000px; border-radius: 50%;
    background: radial-gradient(circle, rgba(244,185,66,0.075), transparent 62%); right: -300px; bottom: -360px; }
  .vig { position: absolute; inset: 0; background: radial-gradient(ellipse at center, transparent 45%, rgba(3,6,12,0.55) 100%); }
  .frame { position: absolute; inset: 28px; border: 1px solid rgba(76,201,240,0.14); pointer-events: none; }
  .kicker { position: absolute; left: 110px; top: 92px; font-size: 28px; letter-spacing: 0.16em; color: #4CC9F0; font-weight: 700; }
  .title { position: absolute; left: 110px; right: 110px; top: 142px; font-weight: 900; line-height: 1.2; color: #E6EDF3; }
  .sub { position: absolute; left: 112px; right: 110px; top: 250px; font-size: 30px; color: #8B98A9; }
  .card { position: absolute; background: rgba(17,26,43,0.8); border: 1px solid rgba(76,201,240,0.18);
    border-radius: 18px; box-shadow: 0 24px 60px rgba(0,0,0,0.35); }
  .num { font-family: "JetBrains Mono", "Consolas", monospace; font-variant-numeric: tabular-nums; }
  .gold { color: #F4B942; } .cyan { color: #4CC9F0; } .red { color: #EF476F; }
  .green { color: #06D6A0; } .dim { color: #8B98A9; }
`;

function shell(id, dur, body, js) {
  const anim = js || "";
  const amb = `
        tl.fromTo("#ga", { x: 0, y: 0 }, { x: 80, y: 46, duration: ${dur}, ease: "none" }, 0);
        tl.fromTo("#gb", { x: 0, y: 0 }, { x: -100, y: -54, duration: ${dur}, ease: "none" }, 0);`;
  return `<!doctype html>
<html>
  <head><meta charset="UTF-8" /></head>
  <body>
    <template>
      <style>${CSS}</style>
      <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080">
        <div class="clip" id="${id}-main" data-start="0" data-duration="${dur.toFixed(2)}" data-track-index="0">
          <div class="grid" data-layout-ignore></div>
          <div class="glowA" id="ga" data-layout-ignore></div>
          <div class="glowB" id="gb" data-layout-ignore></div>
          <div class="vig" data-layout-ignore></div>
          <div class="frame" data-layout-ignore></div>
${body}
        </div>
      </div>
      <script>
        const tl = gsap.timeline({ paused: true });
${anim}${amb}
        window.__timelines["${id}"] = tl;
      <\/script>
    </template>
  </body>
</html>
`;
}

const head = (beat, idx) => {
  const v = beat.visual || {};
  const kicker = v.kicker || `${String(beat.type || "beat").toUpperCase()} · ${String(idx).padStart(2, "0")}`;
  return { v, kicker };
};

function tplHookCard(beat, idx) {
  const { v, kicker } = head(beat, idx);
  const title = v.title || clampText(beat.line, 26);
  const sub = v.sub || "";
  const accent = v.accent || "";
  return {
    body: `
          <div class="kicker" id="kicker">${esc(kicker)}</div>
          <div class="title" id="title" style="font-size:${titleSize(title)}px;">${esc(title)}${accent ? ` <span class="gold">${esc(accent)}</span>` : ""}</div>
          ${sub ? `<div class="sub" id="sub">${esc(sub)}</div>` : `<div class="sub" id="sub"></div>`}
          <div class="card anim" id="lineCard" style="left:150px; right:150px; top:430px; height:250px; padding:38px 46px; display:flex; align-items:center;">
            <div style="font-size:40px; line-height:1.5; font-weight:700;">${esc(clampText(beat.line, 64))}</div>
          </div>`,
    js: `
        tl.fromTo("#kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.5);
        tl.fromTo(".anim", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: "power3.out" }, 0.7);`,
  };
}

function tplTwoForces(beat, idx) {
  const { v, kicker } = head(beat, idx);
  const title = v.title || clampText(beat.line, 22);
  return {
    body: `
          <div class="kicker" id="kicker">${esc(kicker)}</div>
          <div class="title" id="title" style="font-size:${titleSize(title)}px;">${esc(title)}</div>
          <div class="card anim" style="left:150px; top:430px; width:700px; height:300px; padding:40px 46px;">
            <div style="font-size:30px; color:#4CC9F0; font-weight:700;">${esc(v.leftLabel || "一边")}</div>
            <div style="font-size:52px; font-weight:900; margin-top:12px;">${esc(v.left || "重资产")}</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:16px;">${esc(v.leftSub || "")}</div>
          </div>
          <div class="card anim" style="left:1070px; top:430px; width:700px; height:300px; padding:40px 46px; border-color:rgba(244,185,66,0.45);">
            <div style="font-size:30px; color:#F4B942; font-weight:700;">${esc(v.rightLabel || "另一边")}</div>
            <div style="font-size:52px; font-weight:900; margin-top:12px;">${esc(v.right || "边际成本")}</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:16px;">${esc(v.rightSub || "")}</div>
          </div>
          <div class="anim" id="vs" style="position:absolute; left:900px; top:560px; font-size:44px; color:#8B98A9;">VS</div>`,
    js: `
        tl.fromTo("#kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo(".anim", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.14, ease: "power3.out" }, 0.6);`,
  };
}

function tplCompareBars(beat, idx) {
  const { v, kicker } = head(beat, idx);
  const title = v.title || clampText(beat.line, 24);
  const a = v.valueA || v.left || "A";
  const b = v.valueB || v.right || "B";
  const na = num(a), nb = num(b);
  let wa = 45, wb = 85;
  if (na != null && nb != null && Math.max(na, nb) > 0) {
    wa = Math.max(8, Math.min(92, (na / Math.max(na, nb)) * 92));
    wb = Math.max(8, Math.min(92, (nb / Math.max(na, nb)) * 92));
  }
  return {
    body: `
          <div class="kicker" id="kicker">${esc(kicker)}</div>
          <div class="title" id="title" style="font-size:${titleSize(title)}px;">${esc(title)}</div>
          <div class="anim" style="position:absolute; left:260px; top:430px; font-size:30px; color:#8B98A9;">${esc(v.labelA || "A")}</div>
          <div class="bar" id="barA" style="position:absolute; left:260px; top:480px; width:${(wa * 14).toFixed(0)}px; height:64px; border-radius:8px; background:linear-gradient(90deg, rgba(239,71,111,0.9), rgba(239,71,111,0.4)); transform-origin:left center;"></div>
          <div class="anim" style="position:absolute; left:${(270 + wa * 14).toFixed(0)}px; top:494px; font-size:40px; font-weight:700; color:#EF476F;">${esc(a)}</div>
          <div class="anim" style="position:absolute; left:260px; top:610px; font-size:30px; color:#8B98A9;">${esc(v.labelB || "B")}</div>
          <div class="bar" id="barB" style="position:absolute; left:260px; top:660px; width:${(wb * 14).toFixed(0)}px; height:64px; border-radius:8px; background:linear-gradient(90deg, rgba(76,201,240,0.9), rgba(76,201,240,0.35)); transform-origin:left center;"></div>
          <div class="anim" style="position:absolute; left:${(270 + wb * 14).toFixed(0)}px; top:674px; font-size:40px; font-weight:700; color:#4CC9F0;">${esc(b)}</div>`,
    js: `
        tl.fromTo("#kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo(".anim", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.1, ease: "power3.out" }, 0.5);
        tl.fromTo("#barA", { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power3.out", transformOrigin: "left center" }, 0.7);
        tl.fromTo("#barB", { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "power3.out", transformOrigin: "left center" }, 1.0);`,
  };
}

function tplTimeline(beat, idx) {
  const { v, kicker } = head(beat, idx);
  const title = v.title || clampText(beat.line, 24);
  const markers = Array.isArray(v.markers) && v.markers.length ? v.markers : [
    { label: "起点", value: 0 }, { label: "终点", value: 10 },
  ];
  const nums = markers.map(m => num(m.value)).filter(n => n != null);
  const max = nums.length ? Math.max(...nums) : 10;
  const items = markers.slice(0, 5).map((m, i) => {
    const n = num(m.value) || 0;
    const x = Math.max(120, Math.min(1660, 260 + (n / (max || 1)) * 1400));
    const top = i % 2 === 0 ? 460 : 690;
    return `<div class="card anim" style="left:${(x - 100).toFixed(0)}px; top:${top}px; width:200px; height:112px; padding:16px 18px;">
      <div class="num" style="font-size:34px; font-weight:700; color:#F4B942;">${esc(m.value)}</div>
      <div style="font-size:28px; color:#8B98A9; margin-top:4px;">${esc(m.label || "")}</div>
    </div>`;
  }).join("\n");
  return {
    body: `
          <div class="kicker" id="kicker">${esc(kicker)}</div>
          <div class="title" id="title" style="font-size:${titleSize(title)}px;">${esc(title)}</div>
          <div id="axis" style="position:absolute; left:260px; top:620px; width:1400px; height:3px; background:rgba(230,237,243,0.35);"></div>
${items}`,
    js: `
        tl.fromTo("#kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#axis", { opacity: 0, scaleX: 0.1 }, { opacity: 1, scaleX: 1, duration: 0.7, ease: "power3.out", transformOrigin: "left center" }, 0.4);
        tl.fromTo(".anim", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.12, ease: "power3.out" }, 0.7);`,
  };
}

function tplWaveCycle(beat, idx) {
  const { v, kicker } = head(beat, idx);
  const title = v.title || clampText(beat.line, 22);
  return {
    body: `
          <div class="kicker" id="kicker">${esc(kicker)}</div>
          <div class="title" id="title" style="font-size:${titleSize(title)}px;">${esc(title)}</div>
          <svg width="1920" height="1080" style="position:absolute; inset:0;" data-layout-ignore>
            <path id="wave" d="M 200 620 C 300 760 400 800 500 790 C 650 780 800 500 900 430 C 1000 360 1150 700 1300 780 C 1450 850 1600 600 1700 480"
              fill="none" stroke="#06D6A0" stroke-width="6" stroke-linecap="butt" pathLength="2400"
              stroke-dasharray="2400 2880" stroke-dashoffset="2640"/>
          </svg>
          <div class="anim" style="position:absolute; left:820px; top:350px; font-size:30px; color:#06D6A0; font-weight:700;">${esc(v.labelUp || "顺周期")}</div>
          <div class="anim" style="position:absolute; left:480px; top:700px; font-size:30px; color:#8B98A9;">${esc(v.labelDown || "周期底部")}</div>
          <div id="die" style="position:absolute; left:600px; top:820px; font-size:30px; color:#EF476F; font-weight:700; opacity:0;">熬不过 → 死掉</div>`,
    js: `
        tl.fromTo("#kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#wave", { strokeDashoffset: 2640 }, { strokeDashoffset: 0, duration: 5, ease: "none" }, 0.5);
        tl.fromTo(".anim", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.15, ease: "power3.out" }, 1.0);
        tl.fromTo("#die", { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }, 1.9);`,
  };
}

function tplDataChart(beat, idx) {
  const { v, kicker } = head(beat, idx);
  const value = v.value || "0";
  const unit = v.unit || "";
  const label = v.label || clampText(beat.line, 26);
  return {
    body: `
          <div class="kicker" id="kicker">${esc(kicker)}</div>
          <div class="title" id="title" style="font-size:${titleSize(label)}px;">${esc(label)}</div>
          <div class="card anim" style="left:560px; top:420px; width:800px; height:300px; padding:40px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
            <div class="num" style="font-size:120px; font-weight:900; color:#F4B942; line-height:1;">${esc(value)}<span style="font-size:44px; color:#8B98A9;"> ${esc(unit)}</span></div>
            <div style="font-size:30px; color:#8B98A9; margin-top:18px;">${esc(v.sub || "")}</div>
          </div>`,
    js: `
        tl.fromTo("#kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo(".anim", { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.55, ease: "power4.out" }, 0.7);`,
  };
}

function tplQuoteCard(beat, idx) {
  const { v, kicker } = head(beat, idx);
  const quote = v.quote || clampText(beat.line, 60);
  const source = v.source || "";
  return {
    body: `
          <div class="kicker" id="kicker">${esc(kicker)}</div>
          <div class="card anim" style="left:200px; right:200px; top:330px; height:420px; padding:56px 66px; display:flex; flex-direction:column; justify-content:center;">
            <div style="font-size:56px; line-height:1.45; font-weight:900;">“${esc(quote)}”</div>
            ${source ? `<div style="font-size:30px; color:#8B98A9; margin-top:26px;">— ${esc(source)}</div>` : ""}
          </div>`,
    js: `
        tl.fromTo("#kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo(".anim", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.65, ease: "power4.out" }, 0.3);`,
  };
}

function tplBridgeCard(beat, idx) {
  const { v, kicker } = head(beat, idx);
  const isCta = beat.type === "cta";
  const title = isCta ? "你怎么看？" : (v.title || clampText(beat.line, 24));
  const cardText = isCta ? (v.title || beat.line || "") : (v.next || beat.open_loop || "");
  const prefix = isCta ? "评论区" : "下一集";
  return {
    body: `
          <div class="kicker" id="kicker">${esc(kicker)}</div>
          <div class="title" id="title" style="font-size:${titleSize(title)}px;">${esc(title)}</div>
          <div class="card anim" style="left:300px; right:300px; top:430px; height:230px; padding:40px 50px; border-color:rgba(244,185,66,0.5); display:flex; align-items:center;">
            <div style="font-size:44px; font-weight:900; color:#F4B942;">${prefix} → ${esc(cardText)}</div>
          </div>`,
    js: `
        tl.fromTo("#kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo(".anim", { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }, 0.7);`,
  };
}

const TEMPLATES = {
  hook_card: tplHookCard,
  two_forces: tplTwoForces,
  compare_bars: tplCompareBars,
  timeline: tplTimeline,
  wave_cycle: tplWaveCycle,
  data_chart: tplDataChart,
  quote_card: tplQuoteCard,
  bridge_card: tplBridgeCard,
};

const fallbackForType = (type) => {
  if (type === "hook") return "hook_card";
  if (type === "context") return "compare_bars";
  if (type === "side_a" || type === "side_b" || type === "conflict" || type === "twist") return "two_forces";
  if (type === "escalation") return "wave_cycle";
  if (type === "resolution") return "data_chart";
  if (type === "cta" || type === "bridge") return "bridge_card";
  return "hook_card";
};

const beatStarts = beats.map(b => b.audio.start);
const sceneHosts = [];
for (let i = 0; i < beats.length; i++) {
  const id = `s${i + 1}`;
  const start = beatStarts[i];
  const nextStart = i + 1 < beats.length ? beatStarts[i + 1] : total;
  const dur = Math.max(1.2, nextStart - start);
  const beat = beats[i];
  const tplName = (beat.visual && beat.visual.template) || fallbackForType(beat.type);
  const fn = TEMPLATES[tplName] || tplHookCard;
  const { body, js } = fn(beat, i + 1);
  fs.writeFileSync(path.join(epdir, "compositions", `${id}.html`), shell(id, dur, body, js));
  sceneHosts.push(`      <div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${start.toFixed(2)}" data-duration="${dur.toFixed(2)}" data-track-index="${i + 1}" data-track-kind="graphics" data-width="1920" data-height="1080"></div>`);
}

// captions
const capDivs = captions.map((c, i) => {
  const open = Math.max(0, +(c.start - 0.08).toFixed(2));
  const nextOpen = i + 1 < captions.length ? Math.max(0, +(captions[i + 1].start - 0.08).toFixed(2)) : total;
  const close = Math.min(nextOpen, Math.max(open + 0.3, +(c.end + 0.15).toFixed(2)));
  return `    <div id="cg${i}" class="clip cap" data-start="${open}" data-duration="${(close - open).toFixed(2)}" data-track-index="0"><span class="ct">${esc(c.text)}</span></div>`;
}).join("\n");
const capTweens = captions.map((c, i) => {
  const open = Math.max(0, +(c.start - 0.08).toFixed(2));
  return `  tl.fromTo("#cg${i} .ct", { opacity: 0.45 }, { opacity: 1, duration: 0.12, ease: "power1.out" }, ${open});`;
}).join("\n");

const captionsHtml = `<!doctype html>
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
${capDivs}
      </div>
      <script>
        const tl = gsap.timeline({ paused: true });
${capTweens}
        window.__timelines["caps"] = tl;
      <\/script>
    </template>
  </body>
</html>
`;
fs.writeFileSync(path.join(epdir, "compositions", "captions.html"), captionsHtml);

const indexHtml = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      @font-face { font-family: "HFZh"; src: local("Microsoft YaHei"), local("微软雅黑"); }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #0A0F1A; }
      #root { width: 100%; height: 100%; position: relative; font-family: "HFZh", "Noto Sans JP", sans-serif; }
      #voiceover { display: none; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total.toFixed(2)}" data-width="1920" data-height="1080">
      <audio id="voiceover" class="clip" src="assets/voice.wav" data-start="0" data-volume="1" data-track-index="99"></audio>
${sceneHosts.join("\n")}
      <div id="caps" data-composition-id="caps" data-composition-src="compositions/captions.html" data-start="0" data-duration="${total.toFixed(2)}" data-track-index="20" data-track-kind="captions" data-width="1920" data-height="1080"></div>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
      window.__timelines.main.seek(0);
    <\/script>
  </body>
</html>
`;
fs.writeFileSync(path.join(epdir, "index.html"), indexHtml);

fs.writeFileSync(path.join(epdir, "hyperframes.json"), JSON.stringify({
  "$schema": "https://hyperframes.heygen.com/schema/hyperframes.json",
  "registry": "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry",
  "paths": { "blocks": "compositions", "components": "compositions/components", "assets": "assets" },
  "media": { "autoProxy": true }
}, null, 2) + "\n");

fs.writeFileSync(path.join(epdir, "package.json"), JSON.stringify({
  name: args.episode,
  private: true,
  type: "module",
  scripts: {
    check: "npx --yes hyperframes@0.9.7 check",
    snapshot: "npx --yes hyperframes@0.9.7 snapshot",
    render: "npx --yes hyperframes@0.9.7 render"
  }
}, null, 2) + "\n");

console.log(`episode ${args.episode}: ${beats.length} scenes, ${captions.length} captions, ${total.toFixed(2)}s`);
console.log(`  ${epdir}`);
console.log(`next: cd ${epdir} && npx --yes hyperframes@0.9.7 check`);
