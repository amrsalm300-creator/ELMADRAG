#!/usr/bin/env node
// حقائق يوم واحد من ESPN للدوريات اللي الموقع بيغطيها، وترتيب الماتشات بالطلب المتوقع. مفيش كتابة هنا.
const date = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) { console.error("Usage: node scripts/preview-facts.mjs YYYY-MM-DD [--morning-hour 8] [--lead-hours 4] [--evening-hour 21]"); process.exit(2); }
const flags = new Map();
for (let i = 3; i < process.argv.length; i += 1) if (process.argv[i].startsWith("--")) flags.set(process.argv[i], Number(process.argv[i + 1]));
// جدول النشر قابل للضبط: النهارده الصبح للماتشات اللي بعد الضهر، وقبل الانطلاق بـ4 ساعات على الأقل،
// والماتشات البدري بتطلع في الليل اللي قبله.
const MORNING_HOUR = flags.get("--morning-hour") ?? 8;
const LEAD_HOURS = flags.get("--lead-hours") ?? 4;
const EVENING_HOUR = flags.get("--evening-hour") ?? 21;

const cairoParts = (iso) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date(iso));
  const read = (k) => parts.find((x) => x.type === k)?.value ?? "00";
  return { day: `${read("year")}-${read("month")}-${read("day")}`, hour: Number(read("hour")), minute: Number(read("minute")) };
};
const isoAt = (day, hour) => `${day}T${String(hour).padStart(2, "0")}:00:00+02:00`;
const shift = (day, days) => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };

function publishSlot(kickoffIso) {
  const kick = cairoParts(kickoffIso);
  const kickoffLocal = isoAt(kick.day, kick.hour);
  const kickoffMs = Date.parse(kickoffLocal) + kick.minute * 60000;
  const morning = Date.parse(isoAt(kick.day, MORNING_HOUR));
  const leadCutoff = kickoffMs - LEAD_HOURS * 3600000;
  if (morning <= leadCutoff) return { publishAt: isoAt(kick.day, MORNING_HOUR), why: `صبح يوم الماتش (${MORNING_HOUR}:00 القاهرة)، قبل الانطلاق بـ${Math.round((kickoffMs - morning) / 3600000)} ساعة` };
  const evening = Date.parse(isoAt(shift(kick.day, -1), EVENING_HOUR));
  if (evening <= leadCutoff) return { publishAt: isoAt(shift(kick.day, -1), EVENING_HOUR), why: `الليلة اللي قبل الماتش (${EVENING_HOUR}:00)، لأن الانطلاق بدري` };
  return { publishAt: new Date(leadCutoff).toISOString(), why: `قبل الانطلاق بـ${LEAD_HOURS} ساعات بالظبط` };
}

const LEAGUES = [
  { slug: "egy.1", arabic: "الدوري المصري", weight: 1.0 },
  { slug: "ksa.1", arabic: "الدوري السعودي", weight: 0.95 },
  { slug: "eng.1", arabic: "الدوري الإنجليزي الممتاز", weight: 0.85 },
  { slug: "esp.1", arabic: "الدوري الإسباني", weight: 0.8 },
  { slug: "ita.1", arabic: "الدوري الإيطالي", weight: 0.75 },
  { slug: "ger.1", arabic: "الدوري الألماني", weight: 0.7 },
  { slug: "fra.1", arabic: "الدوري الفرنسي", weight: 0.65 },
  { slug: "tur.1", arabic: "الدوري التركي", weight: 0.6 },
  { slug: "caf.champions_league", arabic: "دوري أبطال أفريقيا", weight: 0.7 },
  { slug: "caf.confederation", arabic: "كأس الكونفدرالية الأفريقية", weight: 0.65 },
];
const BIG = new Set(["Al Ahly","Zamalek","Pyramids","Al Hilal","Al Nassr","Al Ittihad","Al Ahli","Real Madrid","Barcelona","Atlético Madrid","Manchester City","Liverpool","Arsenal","Manchester United","Chelsea","Tottenham","Bayern Munich","Borussia Dortmund","Juventus","Inter Milan","AC Milan","Napoli","Roma","Paris Saint-Germain","Marseille"]);
const DERBIES = [["Al Ahly","Zamalek"],["Al Hilal","Al Nassr"],["Al Ittihad","Al Ahli"],["Real Madrid","Barcelona"],["Manchester City","Manchester United"],["Liverpool","Everton"],["Arsenal","Tottenham"],["Inter Milan","AC Milan"],["Juventus","Torino"],["Roma","Lazio"],["Bayern Munich","Borussia Dortmund"],["Paris Saint-Germain","Marseille"]];
const cairo = (iso) => new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", hour: "numeric", minute: "2-digit" }).format(new Date(iso));
const headers = { "User-Agent": "ELMADRAG match-day refresh/1.0", Accept: "application/json" };

async function get(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) return null;
  return res.json();
}

const all = [];
for (const league of LEAGUES) {
  const board = await get(`https://site.api.espn.com/apis/site/v2/sports/soccer/${league.slug}/scoreboard?dates=${date.replace(/-/g, "")}&limit=200`);
  for (const event of board?.events ?? []) {
    const comp = event.competitions?.[0] ?? {};
    const home = comp.competitors?.find((c) => c.homeAway === "home") ?? {};
    const away = comp.competitors?.find((c) => c.homeAway === "away") ?? {};
    all.push({
      id: event.id,
      league: league.arabic,
      leagueWeight: league.weight,
      leagueSlug: league.slug,
      kickoffUtc: event.date,
      kickoffCairo: cairo(event.date),
      status: event.status?.type?.name,
      home: home.team?.displayName,
      away: away.team?.displayName,
      venue: comp.venue?.fullName ?? null,
      city: comp.venue?.address?.city ?? null,
    });
  }
}

const ranked = all.map((event) => {
  const reasons = [`${event.league} (وزن ${event.leagueWeight})`];
  let score = event.leagueWeight * 40;
  for (const side of [event.home, event.away]) if (BIG.has(side)) { score += 15; reasons.push(`فريق كبير: ${side}`); }
  const pair = [event.home, event.away];
  if (DERBIES.some(([a, b]) => pair.includes(a) && pair.includes(b))) { score += 25; reasons.push("ديربي"); }
  if (event.status === "STATUS_SCHEDULED") { score += 5; reasons.push("لسه ماتلعبتش"); }
  const slot = publishSlot(event.kickoffUtc);
  return { ...event, demandScore: Math.round(score), reasons, publishAt: slot.publishAt, publishWhy: slot.why };
}).sort((a, b) => b.demandScore - a.demandScore);

// تفاصيل أعلى 6 ماتشات: الملعب، الفورمة، الترشيحات، المواجهات المباشرة
for (const event of ranked.slice(0, 6)) {
  const sum = await get(`https://site.api.espn.com/apis/site/v2/sports/soccer/${event.leagueSlug}/summary?event=${event.id}`);
  if (!sum) continue;
  event.venue = event.venue ?? sum.gameInfo?.venue?.fullName ?? null;
  event.attendance = sum.gameInfo?.attendance || null;
  event.odds = sum.odds?.[0] ? { provider: sum.odds[0].provider?.name ?? null, details: sum.odds[0].details ?? null, overUnder: sum.odds[0].overUnder ?? null } : null;
  event.form = (sum.lastFiveGames ?? []).map((block) => ({ team: block.team?.displayName ?? null, results: (block.events ?? []).map((e) => `${e.gameResult ?? ""} ${e.score ?? ""}`.trim()).slice(0, 5) }));
  event.h2h = (sum.seasonseries ?? []).map((s) => ({ summary: s.summary ?? null, events: (s.events ?? []).length }));
  event.standings = (sum.standings?.groups ?? []).flatMap((g) => (g.entries ?? []).slice(0, 20).map((e) => ({ team: e.team?.displayName, rank: e.stats?.find((x) => x.name === "rank")?.displayValue, points: e.stats?.find((x) => x.name === "points")?.displayValue })));
}

console.log(JSON.stringify({ date, coveredLeagues: LEAGUES.length, total: all.length, ranked }, null, 2));
