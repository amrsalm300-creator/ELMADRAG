#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? process.env.SANITY_PROJECT_ID ?? "rbs7if6x";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? process.env.SANITY_DATASET ?? "production";
const apiVersion = process.env.SANITY_API_VERSION ?? "2026-12-01";
const token = process.env.SANITY_API_TOKEN ?? (process.env.SANITY_API_TOKEN_FILE ? readFileSync(process.env.SANITY_API_TOKEN_FILE, "utf8").trim() : "");
const dryRun = process.argv.includes("--dry-run");
const args = new Map();
for (let index = 2; index < process.argv.length; index += 1) {
  if (process.argv[index].startsWith("--")) args.set(process.argv[index], process.argv[index + 1]);
}
const start = args.get("--start");
const end = args.get("--end");

if (!/^\d{4}-\d{2}-\d{2}$/.test(start ?? "") || !/^\d{4}-\d{2}-\d{2}$/.test(end ?? "") || start > end) {
  console.error("Usage: node scripts/sync-match-day.mjs --start YYYY-MM-DD --end YYYY-MM-DD [--dry-run]");
  process.exit(2);
}
if (!dryRun && !token) {
  console.error("Set SANITY_API_TOKEN_FILE or SANITY_API_TOKEN before a write.");
  process.exit(2);
}

const competitionNames = new Map([
  ["English Premier League", "الدوري الإنجليزي الممتاز"],
  ["Spanish LALIGA", "الدوري الإسباني"],
  ["German Bundesliga", "الدوري الألماني"],
  ["Italian Serie A", "الدوري الإيطالي"],
  ["French Ligue 1", "الدوري الفرنسي"],
  ["Saudi Pro League", "الدوري السعودي"],
  ["Turkish Super Lig", "الدوري التركي الممتاز"],
  ["Egyptian Premier League", "الدوري المصري الممتاز"],
  ["Brazilian Serie A", "الدوري البرازيلي الممتاز"],
  ["Argentine Primera División", "الدوري الأرجنتيني"],
  ["CAF Champions League", "دوري أبطال أفريقيا"],
  ["CAF Confederation Cup", "كأس الكونفدرالية الأفريقية"],
  ["UEFA Champions League", "دوري أبطال أوروبا"],
  ["UEFA Europa League", "الدوري الأوروبي"],
  ["Italian Supercoppa", "كأس السوبر الإيطالي"],
]);

const supportedCompetition = /Premier League|LALIGA|Bundesliga|Serie A|Ligue 1|Saudi Pro League|Super Lig|Egypt|Brazil|Argentina|CAF|UEFA|Champions League|Europa League|Copa|Coupe|Cup|Supercoppa|Intercontinental/i;

function shiftDay(isoDay, offset) {
  const date = new Date(`${isoDay}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function cairoDate(value) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date(value));
  const read = (key) => parts.find((part) => part.type === key)?.value ?? "";
  return `${read("year")}-${read("month")}-${read("day")}`;
}

function decodeHtml(value = "") {
  return value.replaceAll("&amp;", "&").replaceAll("&#x27;", "'").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">");
}

function scoreboardCompetitions(html) {
  const headings = [...html.matchAll(/<header\b(?=[^>]*class="[^"]*Card__Header)(?=[^>]*aria-label="([^"]+)")[^>]*>/g)]
    .map((match) => ({ position: match.index ?? 0, label: decodeHtml(match[1]) }))
    .filter(({ label }) => !/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s+\w+\s+\d{1,2},\s+\d{4}$/i.test(label));
  const events = [...html.matchAll(/<section\b(?=[^>]*class="[^"]*\bScoreboard\b)(?=[^>]*\bid="([0-9]+)")[^>]*>/g)];
  const result = new Map();
  for (const event of events) {
    const eventPosition = event.index ?? 0;
    const heading = headings.filter((item) => item.position < eventPosition).at(-1);
    if (heading) result.set(event[1], heading.label);
  }
  return result;
}

async function getJson(url) {
  const response = await fetch(url, { headers: { "User-Agent": "ELMADRAG match-day refresh/1.0" } });
  if (!response.ok) throw new Error(`ESPN request failed (${response.status})`);
  return response.json();
}

async function getText(url) {
  const response = await fetch(url, { headers: { "User-Agent": "ELMADRAG match-day refresh/1.0" } });
  if (!response.ok) throw new Error(`ESPN scoreboard page failed (${response.status})`);
  return response.text();
}

function scoreNumber(value) {
  if (value === null || value === undefined || value === "") return undefined;
  const score = Number(value);
  return Number.isSafeInteger(score) && score >= 0 ? score : undefined;
}

function statusFor(event) {
  const state = event.status?.type?.state;
  if (event.status?.type?.completed === true) return "finished";
  if (state === "in") return "inProgress";
  const statusText = `${event.status?.type?.name ?? ""} ${event.status?.type?.description ?? ""}`.toLowerCase();
  if (/postpon|cancel|abandon|suspend/.test(statusText) || state === "post") return "postponed";
  return "scheduled";
}

function liveMinuteFor(event) {
  const clock = event.status?.displayClock ?? event.status?.type?.detail ?? "";
  return /^\d+(?:\+\d+)?['′]$/.test(clock.trim()) ? clock.trim() : undefined;
}

function makeDocument(event, competition, sourceUrl) {
  const matchDate = cairoDate(event.date);
  const status = statusFor(event);
  const competitors = event.competitions?.[0]?.competitors ?? [];
  const home = competitors.find((team) => team.homeAway === "home");
  const away = competitors.find((team) => team.homeAway === "away");
  if (!home?.team?.displayName || !away?.team?.displayName || !event.id || !event.date) return null;

  const finalOrLive = status === "finished" || status === "inProgress";
  const homeScore = finalOrLive ? scoreNumber(home.score) : undefined;
  const awayScore = finalOrLive ? scoreNumber(away.score) : undefined;
  const liveMinute = status === "inProgress" ? liveMinuteFor(event) : undefined;
  const hasBothScores = homeScore !== undefined && awayScore !== undefined
    && (status === "finished" || (status === "inProgress" && Boolean(liveMinute)));
  const doc = {
    _id: `espn-match-${event.id}`,
    _type: "matchDay",
    providerEventId: String(event.id),
    matchDate,
    competition: competitionNames.get(competition) ?? competition,
    homeTeam: home.team.displayName,
    awayTeam: away.team.displayName,
    kickoffAt: event.date,
    status,
    ...(hasBothScores ? { homeScore, awayScore } : {}),
    ...(liveMinute ? { liveMinute } : {}),
    providerUpdatedAt: new Date().toISOString(),
    sourceUrl,
  };
  return doc;
}

async function sourceDocuments() {
  const docsById = new Map();
  const sourceFailures = [];
  const queryDays = new Set();
  for (let day = shiftDay(start, -1); day <= shiftDay(end, 1); day = shiftDay(day, 1)) queryDays.add(day);

  for (const queryDay of queryDays) {
    const sourceDate = queryDay.replaceAll("-", "");
    const boardUrl = `https://www.espn.com/soccer/scoreboard/_/date/${sourceDate}`;
    const apiUrl = `https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard?dates=${sourceDate}&limit=500`;
    const [html, payload] = await Promise.all([getText(boardUrl), getJson(apiUrl)]);
    const competitionById = scoreboardCompetitions(html);
    const events = payload.events ?? [];
    if (!Array.isArray(events)) throw new Error(`ESPN returned an invalid event list for ${queryDay}`);

    for (const event of events) {
      const matchDate = cairoDate(event.date);
      if (matchDate < start || matchDate > end) continue;
      const competition = competitionById.get(String(event.id));
      if (!competition) {
        sourceFailures.push(String(event.id));
        continue;
      }
      if (!supportedCompetition.test(competition)) continue;
      const document = makeDocument(event, competition, boardUrl);
      if (document) docsById.set(document.providerEventId, document);
    }
  }

  if (sourceFailures.length > 0) {
    throw new Error(`ESPN page did not identify the competition for ${sourceFailures.length} events; no dataset writes were made.`);
  }
  return [...docsById.values()].sort((a, b) => a.kickoffAt.localeCompare(b.kickoffAt));
}

async function sanityRequest(path, options = {}) {
  const versionPath = apiVersion.startsWith("v") ? apiVersion : `v${apiVersion}`;
  const response = await fetch(`https://${projectId}.api.sanity.io/${versionPath}/${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Sanity request failed (${response.status}): ${body.slice(0, 800)}`);
  }
  return response.json();
}

async function existingDocuments() {
  // بنقرا حقول المعاينة مع المستند، لأن المزامنة بتستبدل المستند بالكامل:
  // من غير كده كانت المعاينات المنشورة بتتمسح مع كل تحديث لنتائج المباريات.
  const query = `*[_type == "matchDay" && matchDate >= $start && matchDate <= $end]{
    _id, providerEventId,
    previewPublished, previewTitle, previewBody, previewImage, previewImageAlt, previewChannels
  }`;
  const parameters = new URLSearchParams({ query, "$start": JSON.stringify(start), "$end": JSON.stringify(end) });
  const result = await sanityRequest(`data/query/${dataset}?${parameters}`);
  return result.result ?? [];
}

function summarize(docs) {
  const days = new Map();
  for (let date = start; date <= end; date = shiftDay(date, 1)) {
    days.set(date, { date, total: 0, scheduled: 0, inProgress: 0, finished: 0, postponed: 0 });
  }
  for (const doc of docs) {
    const day = days.get(doc.matchDate) ?? { date: doc.matchDate, total: 0, scheduled: 0, inProgress: 0, finished: 0, postponed: 0 };
    day.total += 1;
    day[doc.status] += 1;
    days.set(doc.matchDate, day);
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}

const docs = await sourceDocuments();
const summary = summarize(docs);
if (dryRun) {
  console.log(JSON.stringify({ mode: "dry-run", source: "ESPN Soccer Scoreboard", projectId, dataset, range: { start, end }, counts: summary }, null, 2));
  process.exit(0);
}

const current = await existingDocuments();
const ids = new Set(docs.map((doc) => doc._id));
const editorialById = new Map(current.map((document) => [document._id, {
  previewPublished: document.previewPublished,
  previewTitle: document.previewTitle,
  previewBody: document.previewBody,
  previewImage: document.previewImage,
  previewImageAlt: document.previewImageAlt,
  previewChannels: document.previewChannels,
}]));
const withEditorial = (document) => {
  const editorial = editorialById.get(document._id) ?? {};
  const merged = { ...document };
  for (const [key, value] of Object.entries(editorial)) {
    if (value !== undefined && value !== null) merged[key] = value;
  }
  return merged;
};
const mutations = [
  ...docs.map((document) => ({ createOrReplace: withEditorial(document) })),
  ...current.filter((document) => !ids.has(document._id)).map(({ _id }) => ({ delete: { id: _id } })),
];
if (mutations.length > 0) {
  await sanityRequest(`data/mutate/${dataset}?returnIds=true`, {
    method: "POST",
    body: JSON.stringify({ mutations }),
  });
}
console.log(JSON.stringify({ mode: "synced", source: "ESPN Soccer Scoreboard", projectId, dataset, range: { start, end }, stored: docs.length, removedStale: current.filter((document) => !ids.has(document._id)).length, counts: summary }, null, 2));

// تقييم اللاعبين جزء من نفس التشغيل: كل مباراة انتهت في النافذة بتاخد صفوف لاعبيها،
// وإعادة التشغيل بتستبدل الصفوف بنفس المعرّف فمفيش جمع مزدوج.
if (!process.argv.includes("--skip-ratings")) {
  const ratings = spawnSync(process.execPath, ["scripts/sync-player-ratings.mjs", "--start", start, "--end", end], { stdio: "inherit", env: process.env });
  if (ratings.status !== 0) {
    console.log(JSON.stringify({ mode: "ratings-step", status: "failed", exit: ratings.status }));
    process.exitCode = ratings.status ?? 1;
  }
}
