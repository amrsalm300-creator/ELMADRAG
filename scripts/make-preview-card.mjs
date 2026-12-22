#!/usr/bin/env node
// Renders a 1200×630 match-preview card.
//
// Layout rules (learned the hard way: the old cards had a 14px left margin and a
// 10px bottom margin, so any crop, any 16:9 container, or any slightly longer
// team name clipped the text):
//   1. A 56px safe area on all four sides. Nothing is drawn outside it.
//   2. The bottom block is anchored to the bottom of the safe area (flex
//      space-between), so it can never overflow: it grows upward, not downward.
//   3. Every text run is measured in the browser and its font-size shrinks until
//      it fits the space it is given. Nothing is clipped, ever.
//
// Usage:
//   node scripts/make-preview-card.mjs --home "طرابزون سبور" --away "كوجايلي سبور" \
//     --home-logo https://.../997.png --away-logo https://.../995.png \
//     --league "الدوري التركي" --round "الجولة 16" \
//     --date "الاثنين 21 ديسمبر 2026" --venue "ملعب بابارا" \
//     --out /tmp/card.png
import { writeFile, readFile, mkdtemp } from "node:fs/promises";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const args = {};
for (let i = 2; i < process.argv.length; i += 2) {
  const key = process.argv[i].replace(/^--/, "");
  args[key] = process.argv[i + 1];
}

const required = ["home", "away", "league", "out"];
for (const key of required) {
  if (!args[key]) {
    console.error(`missing --${key}`);
    process.exit(2);
  }
}

// The logo is inlined so the temp HTML can be opened straight from disk.
const logoPath = args.logo || new URL("../public/brand/elmadrag-logo.webp", import.meta.url).pathname;
const logoData = `data:image/webp;base64,${(await readFile(logoPath)).toString("base64")}`;

const SAFE = 56;
const W = 1200;
const H = 630;

// أرقام عربية-هندية زي باقي الموقع
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const arDigits = (s = "") => String(s).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);

const esc = (s = "") =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// The card is right-to-left: home team on the right, away team on the left.
const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: ${W}px; height: ${H}px; }
  body {
    font-family: "Cairo", "Noto Sans Arabic", sans-serif;
    background:
      radial-gradient(900px 620px at 12% 108%, rgba(168,224,60,.20), transparent 62%),
      radial-gradient(700px 520px at 92% -12%, rgba(168,224,60,.10), transparent 60%),
      linear-gradient(158deg, #0e2a16 0%, #08190d 52%, #04120a 100%);
    color: #ffffff;
    -webkit-font-smoothing: antialiased;
  }
  .card {
    width: ${W}px; height: ${H}px;
    padding: ${SAFE}px;
    display: flex; flex-direction: column; justify-content: space-between;
    position: relative; overflow: hidden;
  }
  .top { display: flex; flex-direction: column; align-items: flex-end; gap: 14px; }
  .logo { height: 84px; width: auto; display: block; }
  .label { display: inline-block; }
  .label .txt { font-size: 40px; font-weight: 900; color: #c6f24a; line-height: 1.15; }
  .label .rule { height: 6px; border-radius: 3px; background: #a8e03c; margin-top: 6px; }
  .middle { display: flex; align-items: center; justify-content: center; gap: 64px; }
  .crest { width: 150px; height: 150px; object-fit: contain; filter: drop-shadow(0 8px 18px rgba(0,0,0,.45)); }
  .vs { font-size: 64px; font-weight: 900; color: #ffffff; }
  .bottom { display: flex; flex-direction: column; align-items: center; gap: 18px; }
  .names { width: 100%; display: flex; align-items: flex-end; justify-content: space-between; gap: 32px; }
  .name { font-size: 54px; font-weight: 900; line-height: 1.1; white-space: nowrap; }
  .name .rule { height: 7px; border-radius: 4px; background: #a8e03c; margin-top: 8px; }
  .name.home { text-align: right; }
  .name.away { text-align: left; }
  .league { font-size: 38px; font-weight: 900; color: #c6f24a; line-height: 1.2; white-space: nowrap; }
  .meta { font-size: 30px; font-weight: 400; color: #f1f5ef; line-height: 1.25; white-space: nowrap; }
</style>
</head>
<body>
  <div class="card">
    <div class="top">
      <img class="logo" src="${logoData}" alt="ELMADRAG">
      <div class="label"><div class="txt" id="label">موعد المباراة</div><div class="rule" id="labelRule"></div></div>
    </div>

    <div class="middle">
      ${args["away-logo"] ? `<img class="crest" src="${esc(args["away-logo"])}" alt="" onerror="this.style.visibility='hidden'">` : ""}
      <div class="vs">ضد</div>
      ${args["home-logo"] ? `<img class="crest" src="${esc(args["home-logo"])}" alt="" onerror="this.style.visibility='hidden'">` : ""}
    </div>

    <div class="bottom">
      <div class="names">
        <div class="name home"><span id="homeName">${esc(args.home)}</span><div class="rule" id="homeRule"></div></div>
        <div class="name away"><span id="awayName">${esc(args.away)}</span><div class="rule" id="awayRule"></div></div>
      </div>
      <div class="league" id="league">${esc(arDigits(args.league))}${args.round ? `، ${esc(arDigits(args.round))}` : ""}</div>
      ${args.date || args.venue ? `<div class="meta" id="meta">${esc(arDigits([args.date, args.venue].filter(Boolean).join("، ")))}</div>` : ""}
    </div>
  </div>
<script>
  // Measure, then shrink. Nothing is ever clipped by a fixed box: each run is
  // given a width and the font-size drops until the text fits inside it.
  const SAFE = ${SAFE};
  const inner = ${W} - SAFE * 2;
  function fit(el, maxWidth, minSize) {
    if (!el) return;
    let size = parseFloat(getComputedStyle(el).fontSize);
    el.style.whiteSpace = "nowrap";
    while (el.scrollWidth > maxWidth && size > minSize) {
      size -= 1;
      el.style.fontSize = size + "px";
    }
  }
  function ruleFor(spanId, ruleId) {
    const span = document.getElementById(spanId);
    const rule = document.getElementById(ruleId);
    if (span && rule) rule.style.width = Math.min(span.getBoundingClientRect().width, inner / 2 - 16) + "px";
  }
  document.fonts.ready.then(() => {
    const half = inner / 2 - 24;
    fit(document.getElementById("homeName"), half, 26);
    fit(document.getElementById("awayName"), half, 26);
    fit(document.getElementById("league"), inner, 20);
    fit(document.getElementById("meta"), inner, 18);
    fit(document.getElementById("label"), inner, 24);
    ruleFor("homeName", "homeRule");
    ruleFor("awayName", "awayRule");
    ruleFor("label", "labelRule");
    document.body.dataset.ready = "1";
  });
</script>
</body>
</html>`;

const dir = await mkdtemp(join(tmpdir(), "card-"));
const htmlPath = join(dir, "card.html");
await writeFile(htmlPath, html, "utf8");

const out = resolve(args.out);
const chrome = process.env.CHROME_BIN || "google-chrome";
const chromeArgs = [
  "--headless=new",
  "--disable-gpu",
  "--no-sandbox",
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
  "--default-background-color=00000000",
  `--window-size=${W},${H}`,
  "--virtual-time-budget=8000",
  `--screenshot=${out}`,
  `file://${htmlPath}`,
];

const code = await new Promise((res) => {
  const p = spawn(chrome, chromeArgs, { stdio: ["ignore", "ignore", "pipe"] });
  let err = "";
  p.stderr.on("data", (d) => (err += d));
  p.on("close", (c) => {
    if (c !== 0) console.error(err.slice(0, 1200));
    res(c);
  });
});

if (code !== 0) process.exit(code);
console.log(out);
