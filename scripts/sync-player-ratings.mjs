#!/usr/bin/env node
/**
 * بيرصد تقييم كل لاعب في كل مباراة من بيانات ESPN، ويحفظه في Sanity.
 * الصيغة ثابتة من أول الموسم: أساس للمشاركة + مساهمة لكل هدف وصناعة حسب المركز
 * − خصم للكروت وأهداف المرمى − عامل النتيجة. الرقم النهائي بيتجمّع مع كل مباراة.
 */
import { readFileSync } from "node:fs";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "rbs7if6x";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const apiVersion = process.env.SANITY_API_VERSION ?? "2026-12-01";
const token = process.env.SANITY_API_TOKEN ?? (process.env.SANITY_API_TOKEN_FILE ? readFileSync(process.env.SANITY_API_TOKEN_FILE, "utf8").trim() : "");
const SEASON = process.env.SEASON ?? "2026/2027";
const dryRun = process.argv.includes("--dry-run");
const args = new Map();
for (let index = 2; index < process.argv.length; index += 1) {
  if (process.argv[index].startsWith("--")) args.set(process.argv[index], process.argv[index + 1]);
}
const start = args.get("--start");
const end = args.get("--end");
if (!/^\d{4}-\d{2}-\d{2}$/.test(start ?? "") || !/^\d{4}-\d{2}-\d{2}$/.test(end ?? "") || start > end) {
  console.error("Usage: node scripts/sync-player-ratings.mjs --start YYYY-MM-DD --end YYYY-MM-DD [--dry-run]");
  process.exit(2);
}
if (!dryRun && !token) {
  console.error("Set SANITY_API_TOKEN_FILE or SANITY_API_TOKEN before a write.");
  process.exit(2);
}

export const FORMULA = {
  version: "1.0",
  base: 6,
  goal: { FW: 1.2, MF: 1.0, DF: 0.8, GK: 0.5 },
  assist: { FW: 0.6, MF: 0.6, DF: 0.5, GK: 0.3 },
  ownGoal: -0.8,
  yellow: -0.3,
  red: -1.0,
  result: { W: 0.5, D: 0, L: -0.5 },
  min: 1,
  max: 10,
};

function positionGroup(position = {}) {
  const text = `${position.name ?? ""} ${position.displayName ?? ""} ${position.abbreviation ?? ""}`.toLowerCase();
  if (/goalkeeper|\bgk?\b/.test(text)) return "GK";
  if (/defend|back|\b(cb|lb|rb|lwb|rwb|d)\b/.test(text)) return "DF";
  if (/midfield|\b(cm|dm|am|lm|rm|m)\b/.test(text)) return "MF";
  if (/forward|striker|wing|\b(f|cf|st|lw|rw)\b/.test(text)) return "FW";
  return "MF";
}

function statValue(stats, name) {
  const found = (stats ?? []).find((item) => item.name === name);
  const value = Number(found?.value ?? 0);
  return Number.isFinite(value) ? value : 0;
}


function clockMinutes(display) {
  const match = String(display ?? "").match(/^(\d+)(?:\+(\d+))?/);
  if (!match) return null;
  return Number(match[1]) + Number(match[2] ?? 0);
}

/** دقايق اللاعب من أحداث التبديل: داخل من دقيقة كام وخرج في كام. */
function minutesMap(summary) {
  const events = summary.keyEvents ?? [];
  const subs = new Map();
  let end = 90;
  for (const event of events) {
    const minute = clockMinutes(event.clock?.displayValue);
    if (minute !== null) end = Math.max(end, minute);
    if (!/substitution/i.test(event.type?.text ?? "")) continue;
    const [on, off] = (event.participants ?? []).map((item) => item.athlete?.displayName);
    if (minute === null) continue;
    if (on) subs.set(on, { in: minute });
    if (off) subs.set(off, { ...(subs.get(off) ?? {}), out: minute });
  }
  return { subs, end };
}

function ratingFor({ group, goals, assists, ownGoals, yellow, red, result }) {
  const raw = FORMULA.base
    + goals * (FORMULA.goal[group] ?? FORMULA.goal.MF)
    + assists * (FORMULA.assist[group] ?? FORMULA.assist.MF)
    + ownGoals * FORMULA.ownGoal
    + yellow * FORMULA.yellow
    + red * FORMULA.red
    + (FORMULA.result[result] ?? 0);
  return Math.round(Math.min(FORMULA.max, Math.max(FORMULA.min, raw)) * 10) / 10;
}

async function sanityQuery(query) {
  const response = await fetch(`https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}?query=${encodeURIComponent(query)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error(`Sanity query failed (${response.status})`);
  return (await response.json()).result;
}

async function mutate(mutations) {
  const response = await fetch(`https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ mutations }),
  });
  if (!response.ok) throw new Error(`Sanity mutate failed (${response.status}): ${(await response.text()).slice(0, 200)}`);
  return response.json();
}

async function getJson(url) {
  const response = await fetch(url, { headers: { "User-Agent": "ELMADRAG player ratings/1.0" } });
  if (!response.ok) throw new Error(`ESPN ${response.status}`);
  return response.json();
}

const matches = await sanityQuery(`*[_type=="matchDay" && status=="finished" && matchDate>="${start}" && matchDate<="${end}"]|order(matchDate asc){providerEventId,matchDate,competition,homeTeam,awayTeam,homeScore,awayScore,sourceUrl}`);
console.log(`finished matches: ${matches.length}`);

const docs = [];
const skipped = [];
for (const match of matches) {
  const before = docs.length;
  let summary;
  try {
    summary = await getJson(`https://site.api.espn.com/apis/site/v2/sports/soccer/all/summary?event=${match.providerEventId}`);
  } catch (error) {
    skipped.push({ match: match.providerEventId, reason: `summary: ${error.message}` });
    continue;
  }
  const rosters = summary.rosters ?? [];
  if (rosters.length !== 2) {
    skipped.push({ match: match.providerEventId, reason: "no rosters" });
    continue;
  }
  const competitors = summary.header?.competitions?.[0]?.competitors ?? [];
  const { subs, end: matchEnd } = minutesMap(summary);
  const scoreFor = (teamId) => Number(competitors.find((item) => String(item.team?.id) === String(teamId))?.score ?? NaN);
  for (const side of rosters) {
    const teamName = side.team?.displayName;
    const opponent = rosters.find((item) => item !== side)?.team?.displayName ?? "";
    const own = scoreFor(side.team?.id);
    const other = scoreFor(rosters.find((item) => item !== side)?.team?.id);
    const result = Number.isFinite(own) && Number.isFinite(other) ? (own > other ? "W" : own < other ? "L" : "D") : null;
    if (!result) {
      skipped.push({ match: match.providerEventId, reason: "no final score" });
      break;
    }
    for (const player of side.roster ?? []) {
      const stats = player.stats ?? [];
      const appearances = statValue(stats, "appearances");
      const started = player.starter === true;
      const cameOn = player.subbedIn === true || statValue(stats, "subIns") > 0;
      if (!started && !cameOn) continue;
      if (appearances === 0 && !started) continue;
      const group = positionGroup(player.position);
      const goals = statValue(stats, "totalGoals");
      const assists = statValue(stats, "goalAssists");
      const ownGoals = statValue(stats, "ownGoals");
      const yellow = statValue(stats, "yellowCards");
      const red = statValue(stats, "redCards");
      const rating = ratingFor({ group, goals, assists, ownGoals, yellow, red, result });
      const sub = subs.get(player.athlete?.displayName);
      const startMinute = started ? 0 : (sub?.in ?? null);
      const endMinute = sub?.out ?? matchEnd;
      const minutes = startMinute === null ? undefined : Math.max(0, Math.round(endMinute - startMinute));
      docs.push({
        _id: `player-match-${match.providerEventId}-${player.athlete?.id}`,
        _type: "playerMatch",
        season: SEASON,
        matchId: String(match.providerEventId),
        matchDate: match.matchDate,
        competition: match.competition,
        team: teamName,
        opponent,
        player: player.athlete?.displayName ?? "",
        playerId: String(player.athlete?.id ?? ""),
        positionGroup: group,
        started,
        goals,
        assists,
        ownGoals,
        yellowCards: yellow,
        redCards: red,
        result,
        rating,
        ...(minutes === undefined ? {} : { minutes }),
        formulaVersion: FORMULA.version,
        sourceName: "ESPN",
        sourceUrl: `https://www.espn.com/soccer/match/_/gameId/${match.providerEventId}`,
      });
    }
  }

  if (docs.length === before) {
    skipped.push({ match: match.providerEventId, reason: "no lineup rows for either side" });
    console.log(`match ${match.providerEventId} (${match.homeTeam} x ${match.awayTeam}): no lineup data, nothing written`);
  }
}

console.log(`player-match documents: ${docs.length}, matches skipped: ${skipped.length}`);
if (skipped.length) console.log(JSON.stringify(skipped.slice(0, 10)));
if (dryRun) {
  console.log(JSON.stringify(docs.slice(0, 2), null, 1));
  process.exit(0);
}
let written = 0;
for (let index = 0; index < docs.length; index += 100) {
  const chunk = docs.slice(index, index + 100);
  await mutate(chunk.map((doc) => ({ createOrReplace: doc })));
  written += chunk.length;
}
console.log(JSON.stringify({ season: SEASON, written, skipped: skipped.length }));
