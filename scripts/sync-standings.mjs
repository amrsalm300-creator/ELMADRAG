#!/usr/bin/env node
/**
 * بيجيب جدول الترتيب الكامل لكل دوري من ESPN ويكتبه في مقال ترتيب واحد لكل دوري،
 * والبطاقة في الرئيسية بتقرأ منه. المصدر بيتكتب على كل بطاقة لوحدها.
 */
import { readFileSync } from "node:fs";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "rbs7if6x";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const apiVersion = process.env.SANITY_API_VERSION ?? "2026-12-01";
const token = process.env.SANITY_API_TOKEN ?? (process.env.SANITY_API_TOKEN_FILE ? readFileSync(process.env.SANITY_API_TOKEN_FILE, "utf8").trim() : "");
const season = process.env.STANDINGS_SEASON ?? "2026";
const dryRun = process.argv.includes("--dry-run");
if (!dryRun && !token) {
  console.error("Set SANITY_API_TOKEN_FILE or SANITY_API_TOKEN before a write.");
  process.exit(2);
}

const LEAGUES = [
  { key: "saudi", espn: "ksa.1", name: "الدوري السعودي" },
  { key: "turkey", espn: "tur.1", name: "الدوري التركي" },
  { key: "usa", espn: "usa.1", name: "الدوري الأمريكي" },
  { key: "brazil", espn: "bra.1", name: "الدوري البرازيلي" },
  { key: "argentina", espn: "arg.1", name: "الدوري الأرجنتيني" },
  { key: "england", espn: "eng.1", name: "الدوري الإنجليزي" },
  { key: "spain", espn: "esp.1", name: "الدوري الإسباني" },
  { key: "italy", espn: "ita.1", name: "الدوري الإيطالي" },
  { key: "germany", espn: "ger.1", name: "الدوري الألماني" },
  { key: "france", espn: "fra.1", name: "الدوري الفرنساوي" },
];

const statValue = (entry, name) => {
  const found = (entry.stats ?? []).find((item) => item.name === name || item.abbreviation === name);
  const value = Number(found?.value);
  return Number.isFinite(value) ? value : 0;
};

async function getJson(url) {
  const response = await fetch(url, { headers: { "User-Agent": "ELMADRAG standings/1.0" } });
  if (!response.ok) throw new Error(`ESPN ${response.status}`);
  return response.json();
}

async function tableFor(league) {
  const payload = await getJson(`https://site.api.espn.com/apis/v2/sports/soccer/${league.espn}/standings?season=${season}`);
  const entries = (payload.children ?? []).flatMap((child) => child.standings?.entries ?? []);
  const rows = entries.map((entry) => ({
    position: statValue(entry, "rank"),
    team: entry.team?.displayName ?? "",
    played: statValue(entry, "gamesPlayed"),
    won: statValue(entry, "wins"),
    drawn: statValue(entry, "ties"),
    lost: statValue(entry, "losses"),
    goalsFor: statValue(entry, "pointsFor"),
    goalsAgainst: statValue(entry, "pointsAgainst"),
    points: statValue(entry, "points"),
  })).filter((row) => row.team).sort((a, b) => (a.position || 99) - (b.position || 99));
  return { rows, name: payload.name ?? league.name };
}

async function mutate(mutations) {
  const response = await fetch(`https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ mutations }),
  });
  if (!response.ok) throw new Error(`Sanity ${response.status}: ${(await response.text()).slice(0, 200)}`);
  return response.json();
}

const results = [];
for (const league of LEAGUES) {
  let table;
  try {
    table = await tableFor(league);
  } catch (error) {
    results.push({ key: league.key, status: `failed: ${error.message}` });
    continue;
  }
  if (!table.rows.length) {
    results.push({ key: league.key, status: "no rows from ESPN" });
    continue;
  }
  const doc = {
    _id: `standings-${league.key}`,
    _type: "post",
    title: `ترتيب ${league.name} موسم ${season}/${Number(season) + 1}`,
    slug: { _type: "slug", current: `standings-${league.key}-${season}` },
    standingsCompetition: league.key,
    standingsSource: "ESPN",
    standingsSourceUrl: `https://www.espn.com/soccer/standings/_/league/${league.espn}`,
    publishedAt: new Date().toISOString(),
    leagueTable: table.rows.map((row) => ({ _key: `${league.key}-${row.position}-${row.team}`.replace(/\s+/g, "-").slice(0, 60), ...row })),
    body: [{ _type: "block", _key: `intro-${league.key}`, style: "normal", markDefs: [], children: [{ _type: "span", _key: `span-${league.key}`, text: `جدول ترتيب ${league.name} الكامل لموسم ${season}/${Number(season) + 1}، ${table.rows.length} فريقًا، كما ينشره ESPN.`, marks: [] }] }],
  };
  if (dryRun) {
    results.push({ key: league.key, status: "dry-run", rows: table.rows.length, sample: table.rows.slice(0, 2) });
    continue;
  }
  await mutate([{ createOrReplace: doc }]);
  results.push({ key: league.key, status: "written", rows: table.rows.length });
}
console.log(JSON.stringify({ mode: dryRun ? "dry-run" : "written", season, results }, null, 1));
