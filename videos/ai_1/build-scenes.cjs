// 生成 compositions/s1..s14.html —— 「AI 成本篇（上）」财经解说风
// 视觉系统: 深海军蓝 #0A0F1A / 文字 #E6EDF3 / 青 #4CC9F0 / 金 #F4B942 / 红 #EF476F / 绿 #06D6A0
const fs = require("fs");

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
  .kicker { position: absolute; left: 110px; top: 92px; font-size: 28px; letter-spacing: 0.18em; color: #4CC9F0; font-weight: 700; }
  .title { position: absolute; left: 110px; right: 110px; top: 142px; font-size: 64px; line-height: 1.2; font-weight: 900; color: #E6EDF3; }
  .sub { position: absolute; left: 112px; right: 110px; top: 238px; font-size: 30px; color: #8B98A9; }
  .card { position: absolute; background: rgba(17,26,43,0.8); border: 1px solid rgba(76,201,240,0.18);
    border-radius: 18px; box-shadow: 0 24px 60px rgba(0,0,0,0.35); }
  .num { font-family: "JetBrains Mono", "Consolas", monospace; font-variant-numeric: tabular-nums; }
  .gold { color: #F4B942; } .cyan { color: #4CC9F0; } .red { color: #EF476F; }
  .green { color: #06D6A0; } .dim { color: #8B98A9; }
`;

const shell = (id, body, js) => `<!doctype html>
<html>
  <head><meta charset="UTF-8" /></head>
  <body>
    <template>
      <style>${CSS}</style>
      <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080">
${body}
      </div>
      <script>
        const tl = gsap.timeline({ paused: true });
${js}
        window.__timelines["${id}"] = tl;
      <\/script>
    </template>
  </body>
</html>
`;

const ambience = (dur) => `
        tl.fromTo("#ga", { x: 0, y: 0 }, { x: 90, y: 50, duration: ${dur}, ease: "none" }, 0);
        tl.fromTo("#gb", { x: 0, y: 0 }, { x: -110, y: -60, duration: ${dur}, ease: "none" }, 0);`;

const ambientHtml = (dur) => `
        <div class="grid" data-layout-ignore></div>
        <div class="glowA" id="ga" data-layout-ignore></div>
        <div class="glowB" id="gb" data-layout-ignore></div>
        <div class="vig" data-layout-ignore></div>
        <div class="frame" data-layout-ignore></div>`;

const scenes = [];

// s1 0–24.7 标题 + 两个端
scenes.push({
  id: "s1", start: 0, dur: 25.0,
  body: `${ambientHtml(25.0)}
        <div class="clip" id="s1-main" data-start="0" data-duration="25.0" data-track-index="0">
          <div class="kicker" id="s1-kicker">AI 投资分析 · 成本篇（上）</div>
          <div class="title" id="s1-title">AI 到底是不是<span class="gold">一门好生意</span>？</div>
          <div class="sub" id="s1-sub">分析一个行业，先看两个端</div>
          <div class="card" id="s1-cost" style="left:150px; top:500px; width:760px; height:250px; padding:36px 44px; opacity:0;">
            <div style="font-size:28px; letter-spacing:0.14em; color:#4CC9F0; font-weight:700;">第一端</div>
            <div style="font-size:76px; font-weight:900; margin-top:6px;">成本端</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:12px;">供给端 · 成本特点决定行业特点</div>
          </div>
          <div class="card" id="s1-demand" style="left:1010px; top:500px; width:760px; height:250px; padding:36px 44px; opacity:0;">
            <div style="font-size:28px; letter-spacing:0.14em; color:#F4B942; font-weight:700;">第二端</div>
            <div style="font-size:76px; font-weight:900; margin-top:6px;">需求端</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:12px;">新技术 → 新岗位 / 新行业</div>
          </div>
          <div id="s1-focus" style="position:absolute; left:138px; top:488px; width:784px; height:274px; border:2px solid rgba(76,201,240,0.55); border-radius:24px; opacity:0;" data-layout-ignore></div>
        </div>`,
  js: `
        tl.fromTo("#s1-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.15);
        tl.fromTo("#s1-title", { opacity: 0.9, y: 26, filter: "blur(10px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "power4.out" }, 0.35);
        tl.fromTo("#s1-sub", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 2.2);
        tl.fromTo("#s1-cost", { opacity: 0, x: -46 }, { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }, 7.8);
        tl.fromTo("#s1-demand", { opacity: 0, x: 46 }, { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }, 12.8);
        tl.fromTo("#s1-focus", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 22.9);${ambience(25.0)}`,
});

// s2 24.7–41.6 成本端两把尺子
scenes.push({
  id: "s2", start: 25.0, dur: 17.4,
  body: `${ambientHtml(17.4)}
        <div class="clip" id="s2-main" data-start="0" data-duration="17.4" data-track-index="0">
          <div class="kicker" id="s2-kicker">成本端</div>
          <div class="title" id="s2-title">成本端，就看<span class="cyan">两条尺子</span></div>
          <div class="sub" id="s2-sub">固定成本 · 边际成本</div>
          <div id="s2-eq" style="position:absolute; left:0; right:0; top:470px; text-align:center; font-size:64px; font-weight:900; opacity:0;">供给端 <span class="cyan">=</span> 成本端</div>
          <div id="s2-axis" style="position:absolute; left:150px; top:352px; width:1620px; height:2px; background:linear-gradient(90deg, rgba(76,201,240,0.6), rgba(76,201,240,0.08)); opacity:0;" data-layout-ignore></div>
          <div class="card" id="s2-fixed" style="left:150px; top:430px; width:780px; height:310px; padding:40px 48px; opacity:0;">
            <div style="font-size:28px; letter-spacing:0.14em; color:#F4B942; font-weight:700;">第一把尺</div>
            <div style="font-size:58px; font-weight:900; margin-top:8px;">固定成本</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:14px;">固定资产投资 · 算力中心</div>
            <div style="font-size:30px; margin-top:26px; color:#E6EDF3;">先花一大笔，再慢慢摊</div>
          </div>
          <div class="card" id="s2-marginal" style="left:990px; top:430px; width:780px; height:310px; padding:40px 48px; opacity:0;">
            <div style="font-size:28px; letter-spacing:0.14em; color:#4CC9F0; font-weight:700;">第二把尺</div>
            <div style="font-size:58px; font-weight:900; margin-top:8px;">边际成本</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:14px;">每多一个用户 / 一次调用</div>
            <div style="font-size:30px; margin-top:26px; color:#E6EDF3;">每多做一笔，多花多少</div>
          </div>
          <div id="s2-hl" style="position:absolute; left:978px; top:418px; width:804px; height:334px; border:2px solid rgba(76,201,240,0.6); border-radius:24px; opacity:0;" data-layout-ignore></div>
        </div>`,
  js: `
        tl.fromTo("#s2-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s2-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s2-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.4);
        tl.fromTo("#s2-eq", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 1.2);
        tl.to("#s2-eq", { opacity: 0, duration: 0.35, ease: "power2.in" }, 11.2);
        tl.fromTo("#s2-axis", { opacity: 0, scaleX: 0.2 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: "power3.out", transformOrigin: "left center" }, 0.8);
        tl.fromTo("#s2-fixed", { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }, 12.4);
        tl.fromTo("#s2-marginal", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }, 14.0);
        tl.fromTo("#s2-hl", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 15.4);${ambience(17.4)}`,
});

// s3 41.6–57.8 固定成本 = 算力中心
scenes.push({
  id: "s3", start: 42.4, dur: 16.4,
  body: `${ambientHtml(16.4)}
        <div class="clip" id="s3-main" data-start="0" data-duration="16.4" data-track-index="0">
          <div class="kicker" id="s3-kicker">固定成本</div>
          <div class="title" id="s3-title">先砸下去的<span class="gold">重资产</span></div>
          <div class="sub" id="s3-sub">算力中心 = 电力 + 冷却 + 显卡</div>
          <div class="card" id="s3-hub" style="left:660px; top:390px; width:600px; height:150px; padding:26px 40px; text-align:center; opacity:0; border-color:rgba(244,185,66,0.45);">
            <div style="font-size:54px; font-weight:900;">算力中心</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:6px;">重资产投入</div>
          </div>
          <div class="card" id="s3-power" style="left:300px; top:640px; width:380px; height:150px; padding:24px 30px; opacity:0;">
            <div style="font-size:30px; color:#F4B942; font-weight:700;">电力</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:10px;">持续烧电</div>
          </div>
          <div class="card" id="s3-cool" style="left:770px; top:640px; width:380px; height:150px; padding:24px 30px; opacity:0;">
            <div style="font-size:30px; color:#4CC9F0; font-weight:700;">冷却</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:10px;">给机器降温</div>
          </div>
          <div class="card" id="s3-gpu" style="left:1240px; top:640px; width:380px; height:150px; padding:24px 30px; opacity:0;">
            <div style="font-size:30px; color:#06D6A0; font-weight:700;">显卡</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:10px;">最核心的投入</div>
          </div>
          <div id="s3-note" style="position:absolute; left:640px; top:830px; font-size:30px; color:#8B98A9; opacity:0;">
            回报周期 <span class="cyan">→</span> 折旧周期
          </div>
        </div>`,
  js: `
        tl.fromTo("#s3-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s3-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s3-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.6);
        tl.fromTo("#s3-hub", { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.55, ease: "power4.out" }, 6.5);
        tl.fromTo("#s3-power", { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 7.2);
        tl.fromTo("#s3-cool", { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 9.1);
        tl.fromTo("#s3-gpu", { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 11.8);
        tl.fromTo("#s3-note", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 14.8);${ambience(16.4)}`,
});

// s4 57.8–75.0 折旧周期时间轴
scenes.push({
  id: "s4", start: 58.8, dur: 17.4,
  body: `${ambientHtml(17.4)}
        <div class="clip" id="s4-main" data-start="0" data-duration="17.4" data-track-index="0">
          <div class="kicker" id="s4-kicker">折旧周期</div>
          <div class="title" id="s4-title">算力中心怎么<span class="cyan">折旧</span>？</div>
          <div class="sub" id="s4-sub">通用算法：乐观 5 年，保守 3–4 年，放宽到 8 年</div>
          <div id="s4-axis" style="position:absolute; left:260px; top:618px; width:1400px; height:3px; background:rgba(230,237,243,0.32); opacity:0;" data-layout-ignore></div>
          <div id="s4-band" style="position:absolute; left:750px; top:600px; width:630px; height:40px; background:rgba(76,201,240,0.10); border-radius:8px; opacity:0;" data-layout-ignore></div>
          <div class="num" id="s4-t0" style="position:absolute; left:250px; top:646px; font-size:28px; color:#8B98A9; opacity:0;">0 年</div>
          <div class="num" id="s4-t2" style="position:absolute; left:522px; top:646px; font-size:28px; color:#8B98A9; opacity:0;">2</div>
          <div class="num" id="s4-t4" style="position:absolute; left:794px; top:646px; font-size:28px; color:#8B98A9; opacity:0;">4</div>
          <div class="num" id="s4-t6" style="position:absolute; left:1066px; top:646px; font-size:28px; color:#8B98A9; opacity:0;">6</div>
          <div class="num" id="s4-t8" style="position:absolute; left:1338px; top:646px; font-size:28px; color:#8B98A9; opacity:0;">8</div>
          <div class="num" id="s4-t10" style="position:absolute; left:1600px; top:646px; font-size:28px; color:#8B98A9; opacity:0;">10 年</div>
          <div class="card" id="s4-m5" style="left:820px; top:430px; width:280px; height:150px; padding:20px 26px; opacity:0;">
            <div class="num" style="font-size:46px; font-weight:700; color:#06D6A0;">5 年</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:4px;">乐观</div>
          </div>
          <div class="card" id="s4-m34" style="left:560px; top:700px; width:300px; height:150px; padding:20px 26px; opacity:0;">
            <div class="num" style="font-size:46px; font-weight:700; color:#F4B942;">3–4 年</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:4px;">不乐观</div>
          </div>
          <div class="card" id="s4-m8" style="left:1240px; top:430px; width:280px; height:150px; padding:20px 26px; opacity:0;">
            <div class="num" style="font-size:46px; font-weight:700; color:#EF476F;">8 年</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:4px;">放宽算</div>
          </div>
        </div>`,
  js: `
        tl.fromTo("#s4-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s4-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s4-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.6);
        tl.fromTo("#s4-axis", { opacity: 0, scaleX: 0.1 }, { opacity: 1, scaleX: 1, duration: 0.7, ease: "power3.out", transformOrigin: "left center" }, 1.2);
        ["#s4-t0","#s4-t2","#s4-t4","#s4-t6","#s4-t8","#s4-t10"].forEach((s) => tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power1.out" }, 1.6));
        tl.fromTo("#s4-band", { opacity: 0, scaleX: 0.5 }, { opacity: 1, scaleX: 1, duration: 0.5, ease: "power2.out", transformOrigin: "left center" }, 2.2);
        tl.fromTo("#s4-m5", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 7.4);
        tl.fromTo("#s4-m34", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 8.8);
        tl.fromTo("#s4-m8", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 11.7);${ambience(17.4)}`,
});

// s5 75.0–102.2 互联网对照
scenes.push({
  id: "s5", start: 76.2, dur: 25.8,
  body: `${ambientHtml(25.8)}
        <div class="clip" id="s5-main" data-start="0" data-duration="25.8" data-track-index="0">
          <div class="kicker" id="s5-kicker">对照</div>
          <div class="title" id="s5-title">互联网的折旧：<span class="cyan">20–30 年</span></div>
          <div class="sub" id="s5-sub">海底光纤光缆，铺下去能用很久</div>
          <div id="s5-axis" style="position:absolute; left:260px; top:742px; width:1400px; height:3px; background:rgba(230,237,243,0.32); opacity:0;" data-layout-ignore></div>
          <div class="num" id="s5-t0" style="position:absolute; left:250px; top:770px; font-size:28px; color:#8B98A9; opacity:0;">0</div>
          <div class="num" id="s5-t10" style="position:absolute; left:710px; top:770px; font-size:28px; color:#8B98A9; opacity:0;">10</div>
          <div class="num" id="s5-t20" style="position:absolute; left:1170px; top:770px; font-size:28px; color:#8B98A9; opacity:0;">20</div>
          <div class="num" id="s5-t30" style="position:absolute; left:1590px; top:770px; font-size:28px; color:#8B98A9; opacity:0;">30 年</div>
          <div id="s5-ai-label" style="position:absolute; left:260px; top:392px; font-size:28px; color:#EF476F; font-weight:700; opacity:0;">AI 算力 · 5–8 年</div>
          <div id="s5-ai-bar" style="position:absolute; left:260px; top:440px; width:373px; height:56px; border-radius:8px; background:linear-gradient(90deg, rgba(239,71,111,0.85), rgba(239,71,111,0.45)); opacity:0;" data-layout-ignore></div>
          <div id="s5-net-label" style="position:absolute; left:260px; top:532px; font-size:28px; color:#4CC9F0; font-weight:700; opacity:0;">互联网光纤光缆 · 20–30 年</div>
          <div id="s5-net-bar" style="position:absolute; left:260px; top:580px; width:1400px; height:56px; border-radius:8px; background:linear-gradient(90deg, rgba(76,201,240,0.9), rgba(76,201,240,0.35)); opacity:0;" data-layout-ignore></div>
          <div class="card" id="s5-lucent" style="left:1180px; top:370px; width:480px; height:150px; padding:24px 30px; opacity:0;">
            <div style="font-size:28px; color:#F4B942; font-weight:700;">2000 年互联网泡沫</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:8px;">朗讯等公司拿钱去铺海底光缆</div>
          </div>
        </div>`,
  js: `
        tl.fromTo("#s5-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s5-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s5-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.6);
        tl.fromTo("#s5-ai-label", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.out" }, 0.6);
        tl.fromTo("#s5-ai-bar", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: "power3.out", transformOrigin: "left center" }, 0.8);
        tl.fromTo("#s5-axis", { opacity: 0, scaleX: 0.1 }, { opacity: 1, scaleX: 1, duration: 0.7, ease: "power3.out", transformOrigin: "left center" }, 1.5);
        ["#s5-t0","#s5-t10","#s5-t20","#s5-t30"].forEach((s) => tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power1.out" }, 1.9));
        tl.fromTo("#s5-net-label", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.out" }, 6.8);
        tl.fromTo("#s5-net-bar", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 1.0, ease: "power3.out", transformOrigin: "left center" }, 7.0);
        tl.fromTo("#s5-lucent", { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 11.3);${ambience(25.8)}`,
});

// s6 102.2–118.8 折旧短=风险高
scenes.push({
  id: "s6", start: 102.0, dur: 17.3,
  body: `${ambientHtml(17.3)}
        <div class="clip" id="s6-main" data-start="0" data-duration="17.3" data-track-index="0">
          <div class="kicker" id="s6-kicker">AI 不是</div>
          <div class="title" id="s6-title">折旧越短，<span class="red">风险越高</span></div>
          <div class="sub" id="s6-sub">船只也是 20–30 年的折旧周期</div>
          <div class="card" id="s6-ai" style="left:250px; top:420px; width:620px; height:220px; padding:30px 38px; opacity:0; border-color:rgba(239,71,111,0.5);">
            <div style="font-size:28px; color:#8B98A9;">AI 算力</div>
            <div class="num" style="font-size:64px; font-weight:700; color:#EF476F; margin-top:8px;">5–8 年</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:10px;">很快就要换新</div>
          </div>
          <div class="card" id="s6-ship" style="left:1050px; top:420px; width:620px; height:220px; padding:30px 38px; opacity:0; border-color:rgba(76,201,240,0.45);">
            <div style="font-size:28px; color:#8B98A9;">船只</div>
            <div class="num" style="font-size:64px; font-weight:700; color:#4CC9F0; margin-top:8px;">20–30 年</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:10px;">放很久也不坏</div>
          </div>
          <div id="s6-stamp" style="position:absolute; left:660px; top:720px; width:600px; height:130px; border:4px solid rgba(239,71,111,0.85); border-radius:18px; display:flex; align-items:center; justify-content:center; opacity:0;" data-layout-ignore>
            <div style="font-size:72px; font-weight:900; color:#EF476F; letter-spacing:0.2em;">风险高</div>
          </div>
        </div>`,
  js: `
        tl.fromTo("#s6-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s6-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s6-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.4);
        tl.fromTo("#s6-ai", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 0.5);
        tl.fromTo("#s6-ship", { opacity: 0, x: 36 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 4.0);
        tl.fromTo("#s6-stamp", { opacity: 0, scale: 1.18 }, { opacity: 1, scale: 1, duration: 0.4, ease: "power4.out" }, 12.3);${ambience(17.3)}`,
});

// s7 118.8–133.4 周期理论
scenes.push({
  id: "s7", start: 119.3, dur: 14.0,
  body: `${ambientHtml(14.0)}
        <div class="clip" id="s7-main" data-start="0" data-duration="14.0" data-track-index="0">
          <div class="kicker" id="s7-kicker">周期理论</div>
          <div class="title" id="s7-title">你在周期的<span class="gold">哪个位置</span>？</div>
          <div class="sub" id="s7-sub">康波 60 年 · 信贷周期 · 库存 3–5 年</div>
          <div id="s7-l1" style="position:absolute; left:150px; top:430px; font-size:30px; color:#8B98A9; opacity:0;">康波周期</div>
          <div id="s7-b1" style="position:absolute; left:480px; top:438px; width:1180px; height:38px; border-radius:8px; background:linear-gradient(90deg, rgba(244,185,66,0.85), rgba(244,185,66,0.2)); opacity:0;" data-layout-ignore></div>
          <div id="s7-v1" style="position:absolute; left:1580px; top:414px; font-size:34px; color:#F4B942; font-weight:700; opacity:0;">60 年</div>
          <div id="s7-l2" style="position:absolute; left:150px; top:550px; font-size:30px; color:#8B98A9; opacity:0;">信贷周期</div>
          <div id="s7-b2" style="position:absolute; left:480px; top:558px; width:620px; height:38px; border-radius:8px; background:linear-gradient(90deg, rgba(76,201,240,0.85), rgba(76,201,240,0.2)); opacity:0;" data-layout-ignore></div>
          <div id="s7-l3" style="position:absolute; left:150px; top:670px; font-size:30px; color:#8B98A9; opacity:0;">库存周期</div>
          <div id="s7-b3" style="position:absolute; left:480px; top:678px; width:170px; height:38px; border-radius:8px; background:linear-gradient(90deg, rgba(6,214,160,0.9), rgba(6,214,160,0.35)); opacity:0;" data-layout-ignore></div>
          <div id="s7-v3" style="position:absolute; left:670px; top:670px; font-size:30px; color:#06D6A0; font-weight:700; opacity:0;">3–5 年</div>
        </div>`,
  js: `
        tl.fromTo("#s7-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s7-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s7-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.4);
        tl.fromTo("#s7-l3", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" }, 1.3);
        tl.fromTo("#s7-b3", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.5, ease: "power3.out", transformOrigin: "left center" }, 1.4);
        tl.fromTo("#s7-l2", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" }, 2.2);
        tl.fromTo("#s7-b2", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: "power3.out", transformOrigin: "left center" }, 2.3);
        tl.fromTo("#s7-l1", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" }, 5.9);
        tl.fromTo("#s7-b1", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.8, ease: "power3.out", transformOrigin: "left center" }, 6.0);
        tl.fromTo("#s7-v1", { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.35, ease: "power2.out" }, 7.0);
        tl.fromTo("#s7-v3", { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.35, ease: "power2.out" }, 11.8);${ambience(14.0)}`,
});

// s8 133.4–165.6 长折旧熬周期 vs 短折旧死掉
scenes.push({
  id: "s8", start: 133.3, dur: 33.2,
  body: `${ambientHtml(33.2)}
        <div class="clip" id="s8-main" data-start="0" data-duration="33.2" data-track-index="0">
          <div class="kicker" id="s8-kicker">关键</div>
          <div class="title" id="s8-title">折旧长，<span class="green">能熬过周期</span></div>
          <div class="sub" id="s8-sub">折旧越短，越可能死在周期底部</div>
          <svg id="s8-svg" width="1920" height="1080" style="position:absolute; inset:0;" data-layout-ignore>
            <path id="s8-ghost" d="M 200 620 C 300 760 400 800 500 790 C 650 780 800 500 900 430 C 1000 360 1150 700 1300 780 C 1450 850 1600 600 1700 480"
              fill="none" stroke="rgba(230,237,243,0.16)" stroke-width="2" stroke-dasharray="10 9"/>
            <path id="s8-green" d="M 200 620 C 300 760 400 800 500 790 C 650 780 800 500 900 430 C 1000 360 1150 700 1300 780 C 1450 850 1600 600 1700 480"
              fill="none" stroke="#06D6A0" stroke-width="6" stroke-linecap="round" pathLength="2400"
              stroke-dasharray="2400 2880" stroke-dashoffset="2640" opacity="0.9"/>
            <path id="s8-red" d="M 200 620 C 300 760 400 800 500 790 C 580 782 620 800 650 812"
              fill="none" stroke="#EF476F" stroke-width="6" stroke-linecap="round" pathLength="600"
              stroke-dasharray="600 720" stroke-dashoffset="660" opacity="0.95"/>
            <line x1="200" y1="880" x2="1700" y2="880" stroke="rgba(230,237,243,0.18)" stroke-width="1.5"/>
          </svg>
          <div id="s8-invest" style="position:absolute; left:380px; top:850px; font-size:28px; color:#8B98A9; opacity:0;">投产建设</div>
          <div id="s8-bottom1" style="position:absolute; left:500px; top:700px; font-size:28px; color:#8B98A9; opacity:0;">周期底部</div>
          <div id="s8-endure" style="position:absolute; left:830px; top:470px; font-size:28px; color:#06D6A0; font-weight:700; opacity:0;">熬过这个周期</div>
          <div id="s8-up" style="position:absolute; left:930px; top:350px; font-size:28px; color:#8B98A9; opacity:0;">顺周期</div>
          <div id="s8-profit" style="position:absolute; left:1010px; top:300px; font-size:30px; color:#F4B942; font-weight:700; opacity:0;">赚钱</div>
          <div id="s8-bottom2" style="position:absolute; left:1250px; top:700px; font-size:28px; color:#8B98A9; opacity:0;">又一个底部</div>
          <div id="s8-payback" style="position:absolute; left:1380px; top:850px; font-size:28px; color:#8B98A9; opacity:0;">回本</div>
          <div id="s8-die" style="position:absolute; left:600px; top:860px; font-size:30px; color:#EF476F; font-weight:700; opacity:0;">熬不过 → 死掉</div>
        </div>`,
  js: `
        tl.fromTo("#s8-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s8-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s8-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.4);
        tl.fromTo("#s8-green", { opacity: 0, strokeDashoffset: 2640 }, { opacity: 0.9, strokeDashoffset: 0, duration: 30, ease: "none" }, 1.0);
        tl.fromTo("#s8-red", { opacity: 0, strokeDashoffset: 660 }, { opacity: 0.95, strokeDashoffset: 0, duration: 29, ease: "none" }, 2.0);
        tl.fromTo("#s8-invest", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.out" }, 4.7);
        tl.fromTo("#s8-bottom1", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.out" }, 8.0);
        tl.fromTo("#s8-endure", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 15.6);
        tl.fromTo("#s8-up", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.out" }, 16.6);
        tl.fromTo("#s8-profit", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 18.0);
        tl.fromTo("#s8-bottom2", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.out" }, 25.4);
        tl.fromTo("#s8-payback", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.out" }, 26.3);
        tl.fromTo("#s8-die", { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.4, ease: "power4.out" }, 30.4);${ambience(33.2)}`,
});

// s9 165.6–180.0 互联网固定成本小结
scenes.push({
  id: "s9", start: 166.5, dur: 14.3,
  body: `${ambientHtml(14.3)}
        <div class="clip" id="s9-main" data-start="0" data-duration="14.3" data-track-index="0">
          <div class="kicker" id="s9-kicker">小结</div>
          <div class="title" id="s9-title">AI：<span class="gold">重资产、高风险</span></div>
          <div class="sub" id="s9-sub">折旧 3–5 年，回本压力大</div>
          <div class="card" id="s9-t1" style="left:220px; top:430px; width:440px; height:170px; padding:24px 34px; opacity:0;">
            <div style="font-size:40px; font-weight:900;">重资产</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:8px;">算力中心、电力、显卡</div>
          </div>
          <div class="card" id="s9-t2" style="left:740px; top:430px; width:440px; height:170px; padding:24px 34px; opacity:0; border-color:rgba(239,71,111,0.45);">
            <div style="font-size:40px; font-weight:900; color:#EF476F;">高风险</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:8px;">折旧短，回本压力大</div>
          </div>
          <div class="card" id="s9-t3" style="left:1260px; top:430px; width:440px; height:170px; padding:24px 34px; opacity:0; border-color:rgba(76,201,240,0.45);">
            <div style="font-size:40px; font-weight:900; color:#4CC9F0;">3–5 年</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:8px;">很快就要换新</div>
          </div>
          <div id="s9-arrow" style="position:absolute; left:600px; top:700px; width:720px; height:110px; border:2px solid rgba(76,201,240,0.5); border-radius:18px; display:flex; align-items:center; justify-content:center; opacity:0;" data-layout-ignore>
            <div style="font-size:38px; color:#4CC9F0; font-weight:700;">再看边际成本 →</div>
          </div>
        </div>`,
  js: `
        tl.fromTo("#s9-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s9-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s9-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.4);
        tl.fromTo("#s9-t1", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 6.2);
        tl.fromTo("#s9-t2", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 7.9);
        tl.fromTo("#s9-t3", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 8.4);
        tl.fromTo("#s9-arrow", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 11.4);${ambience(14.3)}`,
});

// s10 180.0–203.9 边际成本
scenes.push({
  id: "s10", start: 180.8, dur: 23.8,
  body: `${ambientHtml(23.8)}
        <div class="clip" id="s10-main" data-start="0" data-duration="23.8" data-track-index="0">
          <div class="kicker" id="s10-kicker">边际成本</div>
          <div class="title" id="s10-title">多一个用户，<span class="cyan">多花多少钱</span>？</div>
          <div class="sub" id="s10-sub">互联网：几乎为零；除非极高并发</div>
          <div class="card" id="s10-add" style="left:210px; top:430px; width:520px; height:190px; padding:28px 36px; opacity:0;">
            <div style="font-size:28px; color:#8B98A9;">新增</div>
            <div class="num" style="font-size:64px; font-weight:700; margin-top:4px;">1 个用户</div>
          </div>
          <div id="s10-arrow1" style="position:absolute; left:748px; top:500px; font-size:64px; color:#4CC9F0; opacity:0;">→</div>
          <div class="card" id="s10-cost" style="left:830px; top:430px; width:520px; height:190px; padding:28px 36px; opacity:0;">
            <div style="font-size:28px; color:#8B98A9;">成本</div>
            <div class="num" style="font-size:64px; font-weight:700; margin-top:4px;">?</div>
          </div>
          <div id="s10-arrow2" style="position:absolute; left:1368px; top:500px; font-size:64px; color:#4CC9F0; opacity:0;">→</div>
          <div class="card" id="s10-zero" style="left:1450px; top:430px; width:340px; height:190px; padding:28px 30px; opacity:0; border-color:rgba(6,214,160,0.55);">
            <div style="font-size:28px; color:#8B98A9;">成本</div>
            <div class="num" style="font-size:72px; font-weight:700; color:#06D6A0; margin-top:2px;">≈ 0</div>
          </div>
          <div class="card" id="s10-ex" style="left:560px; top:700px; width:800px; height:120px; padding:22px 32px; opacity:0; border-color:rgba(244,185,66,0.4);">
            <div style="font-size:30px; color:#F4B942; font-weight:700;">例外：极高并发</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:6px;">算力才会变成瓶颈，成本才显著上升</div>
          </div>
          <div id="s10-more" style="position:absolute; left:560px; top:850px; font-size:30px; color:#06D6A0; font-weight:700; opacity:0;">所以用户量：多多益善</div>
        </div>`,
  js: `
        tl.fromTo("#s10-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s10-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s10-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.4);
        tl.fromTo("#s10-add", { opacity: 0, x: -32 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, 2.5);
        tl.fromTo("#s10-arrow1", { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.35, ease: "power3.out" }, 3.3);
        tl.fromTo("#s10-cost", { opacity: 0, x: -32 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, 3.7);
        tl.fromTo("#s10-arrow2", { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.35, ease: "power3.out" }, 4.5);
        tl.fromTo("#s10-zero", { opacity: 0, x: -32 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, 4.9);
        tl.fromTo("#s10-ex", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 14.2);
        tl.fromTo("#s10-more", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 20.6);${ambience(23.8)}`,
});

// s11 203.9–220.7 免费模式 + 漏斗
scenes.push({
  id: "s11", start: 204.6, dur: 16.9,
  body: `${ambientHtml(16.9)}
        <div class="clip" id="s11-main" data-start="0" data-duration="16.9" data-track-index="0">
          <div class="kicker" id="s11-kicker">免费模式</div>
          <div class="title" id="s11-title">边际成本≈0，<span class="green">就敢免费</span></div>
          <div class="sub" id="s11-sub">免费游戏 · 免费访问 · 免费服务</div>
          <div class="card" id="s11-c1" style="left:210px; top:400px; width:420px; height:120px; padding:24px 30px; opacity:0;">
            <div style="font-size:32px; font-weight:700;">免费游戏</div>
          </div>
          <div class="card" id="s11-c2" style="left:750px; top:400px; width:420px; height:120px; padding:24px 30px; opacity:0;">
            <div style="font-size:32px; font-weight:700;">免费访问</div>
          </div>
          <div class="card" id="s11-c3" style="left:1290px; top:400px; width:420px; height:120px; padding:24px 30px; opacity:0;">
            <div style="font-size:32px; font-weight:700;">免费服务</div>
          </div>
          <div id="s11-funnel" style="position:absolute; left:560px; top:580px; width:800px; height:240px; opacity:0;" data-layout-ignore>
            <div style="position:absolute; inset:0; clip-path: polygon(0 0, 100% 0, 72% 100%, 28% 100%); background:linear-gradient(180deg, rgba(76,201,240,0.30), rgba(76,201,240,0.08)); border-radius:6px;"></div>
            <div style="position:absolute; left:0; right:0; top:20px; text-align:center; font-size:30px; color:#E6EDF3;">大量免费用户</div>
            <div style="position:absolute; left:0; right:0; top:170px; text-align:center; font-size:30px; color:#4CC9F0; font-weight:700;">广告 / 付费</div>
          </div>
        </div>`,
  js: `
        tl.fromTo("#s11-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s11-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s11-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.4);
        tl.fromTo("#s11-c1", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.4);
        tl.fromTo("#s11-c2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 1.5);
        tl.fromTo("#s11-c3", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 2.6);
        tl.fromTo("#s11-funnel", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 8.5);${ambience(16.9)}`,
});

// s12 220.7–247.8 广告模式
scenes.push({
  id: "s12", start: 221.5, dur: 26.5,
  body: `${ambientHtml(26.5)}
        <div class="clip" id="s12-main" data-start="0" data-duration="26.5" data-track-index="0">
          <div class="kicker" id="s12-kicker">广告模式</div>
          <div class="title" id="s12-title">把人聚起来，<span class="gold">再卖广告</span></div>
          <div class="sub" id="s12-sub">互联网最成熟的商业模式</div>
          <div class="card" id="s12-c1" style="left:170px; top:400px; width:330px; height:140px; padding:26px 28px; opacity:0;">
            <div style="font-size:30px; font-weight:700;">游戏</div>
          </div>
          <div class="card" id="s12-c2" style="left:540px; top:400px; width:330px; height:140px; padding:26px 28px; opacity:0;">
            <div style="font-size:30px; font-weight:700;">短视频</div>
          </div>
          <div class="card" id="s12-c3" style="left:910px; top:400px; width:330px; height:140px; padding:26px 28px; opacity:0;">
            <div style="font-size:30px; font-weight:700;">社交媒体</div>
          </div>
          <div id="s12-a1" style="position:absolute; left:460px; top:456px; font-size:36px; color:#4CC9F0; opacity:0;">→</div>
          <div id="s12-a2" style="position:absolute; left:830px; top:456px; font-size:36px; color:#4CC9F0; opacity:0;">→</div>
          <div id="s12-a3" style="position:absolute; left:1245px; top:456px; font-size:36px; color:#4CC9F0; opacity:0;">→</div>
          <div class="card" id="s12-gather" style="left:1290px; top:400px; width:460px; height:140px; padding:26px 30px; opacity:0; border-color:rgba(76,201,240,0.5);">
            <div style="font-size:30px; font-weight:700; color:#4CC9F0;">用户聚集</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:6px;">有人，才有广告位</div>
          </div>
          <div id="s12-a4" style="position:absolute; left:1400px; top:552px; font-size:40px; color:#4CC9F0; opacity:0;">↓</div>
          <div class="card" id="s12-ad" style="left:1080px; top:620px; width:700px; height:140px; padding:26px 30px; opacity:0; border-color:rgba(244,185,66,0.5);">
            <div style="font-size:32px; font-weight:700; color:#F4B942;">投放广告</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:6px;">游戏、短视频、社交，都是流量入口</div>
          </div>
          <div id="s12-gate" style="position:absolute; left:360px; top:810px; width:1200px; height:70px; border:2px solid rgba(6,214,160,0.55); border-radius:14px; display:flex; align-items:center; justify-content:center; opacity:0;" data-layout-ignore>
            <div style="font-size:32px; color:#06D6A0; font-weight:700;">前提：边际成本 = 0，才敢多多益善</div>
          </div>
        </div>`,
  js: `
        tl.fromTo("#s12-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s12-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s12-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.4);
        tl.fromTo("#s12-c1", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.5);
        tl.fromTo("#s12-c2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 1.2);
        tl.fromTo("#s12-c3", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 1.9);
        tl.fromTo("#s12-a1", { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power1.out" }, 2.6);
        tl.fromTo("#s12-a2", { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power1.out" }, 3.0);
        tl.fromTo("#s12-a3", { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power1.out" }, 3.4);
        tl.fromTo("#s12-gather", { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 5.5);
        tl.fromTo("#s12-a4", { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power1.out" }, 5.8);
        tl.fromTo("#s12-ad", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 13.4);
        tl.fromTo("#s12-gate", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 23.7);${ambience(26.5)}`,
});

// s13 247.8–281.0 AI 的边际成本
scenes.push({
  id: "s13", start: 248.0, dur: 33.0,
  body: `${ambientHtml(33.0)}
        <div class="clip" id="s13-main" data-start="0" data-duration="33.0" data-track-index="0">
          <div class="kicker" id="s13-kicker">AI 的边际成本</div>
          <div class="title" id="s13-title">但 AI 不是：<span class="red">推理要花钱</span></div>
          <div class="sub" id="s13-sub">每回答一次，都要付算力钱</div>
          <div class="card" id="s13-m1" style="left:130px; top:380px; width:380px; height:150px; padding:26px 30px; opacity:0;">
            <div style="font-size:32px; font-weight:700;">DeepSeek</div>
          </div>
          <div class="card" id="s13-m2" style="left:570px; top:380px; width:380px; height:150px; padding:26px 30px; opacity:0;">
            <div style="font-size:32px; font-weight:700;">Anthropic</div>
          </div>
          <div class="card" id="s13-m3" style="left:1010px; top:380px; width:380px; height:150px; padding:26px 30px; opacity:0;">
            <div style="font-size:32px; font-weight:700;">OpenAI</div>
          </div>
          <div class="card" id="s13-m4" style="left:1450px; top:380px; width:380px; height:150px; padding:26px 30px; opacity:0;">
            <div style="font-size:32px; font-weight:700;">智谱</div>
          </div>
          <div class="card" id="s13-price" style="left:610px; top:590px; width:700px; height:210px; padding:28px 34px; opacity:0; border-color:rgba(244,185,66,0.5);">
            <div style="font-size:28px; color:#8B98A9;">套餐价格</div>
            <div class="num" style="font-size:58px; font-weight:700; color:#F4B942; margin-top:6px;">¥100–300 / 月</div>
            <div style="font-size:28px; color:#8B98A9; margin-top:6px;">一两百、两三百，不是白用</div>
          </div>
          <div id="s13-stamp" style="position:absolute; left:560px; top:818px; width:800px; height:80px; border:2px solid rgba(239,71,111,0.7); border-radius:14px; display:flex; align-items:center; justify-content:center; opacity:0;" data-layout-ignore>
            <div style="font-size:36px; color:#EF476F; font-weight:900;">推理成本 ≠ 0，甚至还挺贵</div>
          </div>
        </div>`,
  js: `
        tl.fromTo("#s13-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s13-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s13-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.4);
        tl.fromTo("#s13-m1", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 3.2);
        tl.fromTo("#s13-m2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 4.7);
        tl.fromTo("#s13-m3", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 5.9);
        tl.fromTo("#s13-m4", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 16.7);
        tl.fromTo("#s13-price", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 18.4);
        tl.fromTo("#s13-stamp", { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.4, ease: "power4.out" }, 25.4);${ambience(33.0)}`,
});

// s14 281.0–296.0 结论
scenes.push({
  id: "s14", start: 281.0, dur: 16.5,
  body: `${ambientHtml(16.5)}
        <div class="clip" id="s14-main" data-start="0" data-duration="16.5" data-track-index="0">
          <div class="kicker" id="s14-kicker">结论</div>
          <div class="title" id="s14-title" style="font-size:58px;">重资产 · 高风险 · <span class="red">边际成本不为零</span></div>
          <div class="sub" id="s14-sub">抛开高科技属性，只看生意本身</div>
          <div class="card" id="s14-t1" style="left:210px; top:420px; width:460px; height:150px; padding:26px 30px; opacity:0; border-color:rgba(244,185,66,0.5);">
            <div style="font-size:40px; font-weight:900; color:#F4B942;">重资产</div>
          </div>
          <div class="card" id="s14-t2" style="left:730px; top:420px; width:460px; height:150px; padding:26px 30px; opacity:0; border-color:rgba(239,71,111,0.5);">
            <div style="font-size:40px; font-weight:900; color:#EF476F;">高风险</div>
          </div>
          <div class="card" id="s14-t3" style="left:1250px; top:420px; width:460px; height:150px; padding:26px 30px; opacity:0; border-color:rgba(76,201,240,0.5);">
            <div style="font-size:38px; font-weight:900; color:#4CC9F0;">边际成本≠0</div>
          </div>
          <div id="s14-q" style="position:absolute; left:260px; top:660px; width:1400px; text-align:center; font-size:76px; font-weight:900; color:#E6EDF3; opacity:0;">它是不是<span class="gold">一门好生意</span>？</div>
        </div>`,
  js: `
        tl.fromTo("#s14-kicker", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.1);
        tl.fromTo("#s14-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power4.out" }, 0.25);
        tl.fromTo("#s14-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.4);
        tl.fromTo("#s14-t1", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 5.0);
        tl.fromTo("#s14-t2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 6.1);
        tl.fromTo("#s14-t3", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 6.8);
        tl.fromTo("#s14-q", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "power4.out" }, 12.8);${ambience(16.5)}`,
});

for (const s of scenes) {
  fs.writeFileSync(`compositions/${s.id}.html`, shell(s.id, s.body, s.js));
}
fs.writeFileSync("assets/scene-times.json", JSON.stringify(scenes.map((s) => ({ id: s.id, start: s.start, dur: s.dur })), null, 2));
console.log("scenes:", scenes.length, "total:", scenes.reduce((n, s) => n + s.dur, 0).toFixed(1) + "s");
