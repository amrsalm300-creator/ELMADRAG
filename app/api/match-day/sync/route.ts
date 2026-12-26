import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";
import batch from "@/content/posts.json";
// هدافو الدوري المصري: المصدر المجاني مش بيبعثهم، فبيتكتبوا هنا من تقارير المباريات.
import manualScorers from "@/content/egyptian-scorers.json";
import { resolveTeamName } from "@/lib/team-names";
import { SITE_URL } from "@/lib/site";

/**
 * مزامنة مواعيد المباريات من ESPN (مصدر عام مجاني) إلى Sanity.
 *
 * الرابط ده بيشتغل من Vercel Cron كل يوم، وبيقدر يتشغّل بإيد من غيره:
 *   GET /api/match-day/sync
 * النافذة: من إمبارح لحد 7 أيام قدام بتوقيت القاهرة، والمستندات اللي بتتكتب
 * هي نفسها اللي الموقع بيقرا منها (matchDay)، فالكارت وصفحة المباريات بتتحدث لوحدها.
 *
 * المصدر التاني (الدوري المصري) هيتضاف هنا: TheSportsDB (مفتاح اختبار عام) — لسه.
 */

export const maxDuration = 60;

const COMPETITION_NAMES: Record<string, string> = {
  "English Premier League": "الدوري الإنجليزي الممتاز",
  "Spanish LALIGA": "الدوري الإسباني",
  "German Bundesliga": "الدوري الألماني",
  "Italian Serie A": "الدوري الإيطالي",
  "French Ligue 1": "الدوري الفرنسي",
  "Saudi Pro League": "الدوري السعودي",
  "Turkish Super Lig": "الدوري التركي الممتاز",
  "Egyptian Premier League": "الدوري المصري الممتاز",
  "Brazilian Serie A": "الدوري البرازيلي الممتاز",
  "Argentine Primera División": "الدوري الأرجنتيني",
  "CAF Champions League": "دوري أبطال أفريقيا",
  "CAF Confederation Cup": "كأس الكونفدرالية الأفريقية",
  "UEFA Champions League": "دوري أبطال أوروبا",
  "UEFA Europa League": "الدوري الأوروبي",
  "MLS": "الدوري الأمريكي",
  "Major League Soccer": "الدوري الأمريكي",
};

/**
 * اسم البطولة بيتحدد من رقم البطولة في ESPN، مش من عنوان صفحة الـHTML.
 * أي رقم مش معروف = المباراة بتتساب، عشان ما نسميش مباراة باسم بطولة غلط.
 */
const ESPN_LEAGUE_IDS: Record<string, string> = {
  "700": "English Premier League",
  "740": "Spanish LALIGA",
  "730": "Italian Serie A",
  "720": "German Bundesliga",
  "710": "French Ligue 1",
  "3946": "Turkish Super Lig",
  "630": "Brazilian Serie A",
  "745": "Argentine Liga Profesional de Fútbol",
  "770": "MLS",
  "3914": "English League Championship",
};

/** بطولات بنسأل ESPN عنها بنفسها عشان نتعلم رقمها بدل ما نخمّنه. */
const ESPN_PROBE_LEAGUES: { slug: string; name: string }[] = [
  { slug: "ksa.1", name: "Saudi Pro League" },
  { slug: "uefa.champions", name: "UEFA Champions League" },
  { slug: "uefa.europa", name: "UEFA Europa League" },
];

/** رقم البطولة من uid بالشكل s:600~l:700~e:401878737 */
function espnLeagueId(event: EspnEvent): string | null {
  const match = /~l:(\d+)~/.exec(event.uid ?? "");
  return match ? match[1] : null;
}

/**
 * بنتعلم رقم البطولة من الـendpoint بتاعها (سعودي/أبطال أوروبا/الدوري الأوروبي).
 * بنسأل عن نفس اليوم اللي ظهر فيه رقم مجهول، والاسم لازم يطابق اللي طلبناه.
 */
async function probeLeagueIds(dates: string[]): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  const pending = [...ESPN_PROBE_LEAGUES];
  for (const date of dates) {
    if (pending.length === 0) break;
    for (let index = pending.length - 1; index >= 0; index -= 1) {
      const league = pending[index];
      try {
        const response = await fetch(
          `https://site.api.espn.com/apis/site/v2/sports/soccer/${league.slug}/scoreboard?dates=${date}&limit=100`,
          { cache: "no-store" },
        );
        if (!response.ok) continue;
        const json = (await response.json()) as { leagues?: { id?: string; name?: string }[]; events?: EspnEvent[] };
        if (!json.events || json.events.length === 0) continue;
        const id = json.leagues?.[0]?.id;
        const name = json.leagues?.[0]?.name;
        if (id && name === league.name) {
          found.set(id, name);
          pending.splice(index, 1);
        }
      } catch {
        // مش متاحة في اليوم ده: بنجرب يوم تاني.
      }
    }
  }
  return found;
}

/**
 * الدوري المصري مش موجود في ESPN، فبنقراه من TheSportsDB (مفتاح اختبار عام مجاني).
 * النسخة المجانية بترجّع عدد محدود من الماتشات لكل نداء، فبناخد اللي متاح بس
 * وما بنخترعش أي حاجة ناقصة.
 */
const TSDB_KEY = "123";
const TSDB_LEAGUES: { id: string; name: string; rounds?: number[] }[] = [
  // النافذة اليومية بتحتاج الجولات القريبة بس؛ التعبئة بتحدد الجولات بالباراميتر rounds.
  { id: "4829", name: "الدوري المصري الممتاز", rounds: [12, 13, 14] },
  { id: "5185", name: "كأس الرابطة المصرية" },
];

type TsdbEvent = {
  idEvent?: string;
  strStatus?: string | null;
  strTimestamp?: string;
  dateEvent?: string;
  strTime?: string;
  strHomeTeam?: string;
  strAwayTeam?: string;
  intHomeScore?: string | null;
  intAwayScore?: string | null;
};

async function fetchTsdb(path: string): Promise<TsdbEvent[]> {
  const response = await fetch(`https://www.thesportsdb.com/api/v1/json/${TSDB_KEY}/${path}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`TheSportsDB ${response.status} ${path}`);
  const json = (await response.json()) as { events?: TsdbEvent[] | null };
  return json.events ?? [];
}

function tsdbDocuments(leagueId: string, leagueName: string, events: TsdbEvent[], updatedAt: string): MatchDoc[] {
  const documents: MatchDoc[] = [];
  for (const event of events) {
    // rounds بترجع dateEvent + strTime من غير strTimestamp، فبنبني التوقيت منهم.
    const stamp = event.strTimestamp || (event.dateEvent && event.strTime ? `${event.dateEvent}T${event.strTime}` : "");
    if (!event.idEvent || !stamp || !event.strHomeTeam || !event.strAwayTeam) continue;
    const kickoffAt = stamp.endsWith("Z") ? stamp : `${stamp}Z`;
    const home = event.intHomeScore === null || event.intHomeScore === undefined ? undefined : Number(event.intHomeScore);
    const away = event.intAwayScore === null || event.intAwayScore === undefined ? undefined : Number(event.intAwayScore);
    // المصدر بيدي نتيجة حتى والماتش شغال، فالحالة بتتحدد من strStatus مش من وجود الأرقام.
    const rawStatus = String(event.strStatus ?? "").toUpperCase();
    // الدوري المصري: مواعيد ونتايج نهائية بس. المصدر بيدي أرقام وهو شغال وبتتغير،
    // فمفيش نتيجة مصرية بتظهر غير لما الحالة تبقى FT.
    const finished = /^(FT|AET|PEN|FINISHED)/.test(rawStatus)
      && home !== undefined && away !== undefined && Number.isFinite(home) && Number.isFinite(away);
    documents.push({
      _id: `tsdb-match-${event.idEvent}`,
      _type: "matchDay",
      providerEventId: `tsdb-${event.idEvent}`,
      matchDate: cairoDate(kickoffAt),
      competition: leagueName,
      homeTeam: event.strHomeTeam,
      awayTeam: event.strAwayTeam,
      kickoffAt,
      status: finished ? "finished" : "scheduled",
      ...(finished ? { homeScore: home, awayScore: away } : {}),
      // TheSportsDB المجاني مش بيبعث هدافين، فالماتش المصري بينزل ولسه محتاج أسماء الهدافين من الصحافة.
      ...(finished && (home ?? 0) + (away ?? 0) > 0 ? { scorersPending: true } : {}),
      // الدوري المصري بيتنقل على أون سبورت، ومفيش قناة تانية معتمدة لكل مباراة.
      ...(leagueName === "الدوري المصري الممتاز" ? { previewChannels: [{ _key: "on-sport", channel: "أون سبورت" }] } : {}),
      providerUpdatedAt: updatedAt,
      sourceUrl: `https://www.thesportsdb.com/league/${leagueId}`,
    });
  }
  return documents;
}

type TableRow = { team: string; played: number; won: number; drawn: number; lost: number; goalsFor: number; goalsAgainst: number; points: number };

/** جدول الدوري من النتايج نفسها: كل مباراة خلصت بتتحسب مرة واحدة لكل فريق. */
function buildTable(events: TsdbEvent[]): TableRow[] {
  const rows = new Map<string, TableRow>();
  const rowFor = (team: string) => {
    let row = rows.get(team);
    if (!row) {
      row = { team, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 };
      rows.set(team, row);
    }
    return row;
  };
  for (const event of events) {
    const status = String(event.strStatus ?? "").toUpperCase();
    if (!/^(FT|AET|PEN)/.test(status)) continue;
    if (!event.strHomeTeam || !event.strAwayTeam) continue;
    const home = event.intHomeScore === null || event.intHomeScore === undefined ? undefined : Number(event.intHomeScore);
    const away = event.intAwayScore === null || event.intAwayScore === undefined ? undefined : Number(event.intAwayScore);
    if (home === undefined || away === undefined || !Number.isFinite(home) || !Number.isFinite(away)) continue;
    const homeRow = rowFor(event.strHomeTeam);
    const awayRow = rowFor(event.strAwayTeam);
    homeRow.played += 1;
    awayRow.played += 1;
    homeRow.goalsFor += home;
    homeRow.goalsAgainst += away;
    awayRow.goalsFor += away;
    awayRow.goalsAgainst += home;
    if (home > away) {
      homeRow.won += 1;
      homeRow.points += 3;
      awayRow.lost += 1;
    } else if (home < away) {
      awayRow.won += 1;
      awayRow.points += 3;
      homeRow.lost += 1;
    } else {
      homeRow.drawn += 1;
      awayRow.drawn += 1;
      homeRow.points += 1;
      awayRow.points += 1;
    }
  }
  return [...rows.values()].sort((a, b) =>
    b.points - a.points
    || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst)
    || b.goalsFor - a.goalsFor
    || a.team.localeCompare(b.team));
}

/** المسابقات اللي الموقع بيعتمدها، ومعاها بطولات كبار تانية بتلعب في نفس الأيام. */
const SUPPORTED =
  /Premier League|LALIGA|Bundesliga|Serie A|Ligue 1|Saudi Pro League|Super Lig|Egypt|Brazil|Argentina|CAF|UEFA|Champions League|Europa League|Copa|Coupe|Cup|Supercoppa|Intercontinental|Eredivisie|Primeira Liga|Pro League|Super League|Championship|Premiership|Primera Division|Liga MX|MLS/i;

/**
 * الدوريات اللي تظهر في كارت المباريات، بالترتيب اللي عمرو طلبه.
 * أي مسابقة برّه القايمة دي مش بتظهر، إلا لو اليوم كله مفيهوش ولا ماتش منها.
 */
const WHITELIST = [
  "الدوري المصري الممتاز",
  "كأس الرابطة المصرية",
  "دوري أبطال أفريقيا",
  "كأس الكونفدرالية الأفريقية",
  "الدوري الإنجليزي الممتاز",
  "الدوري الإسباني",
  "الدوري الإيطالي",
  "الدوري الألماني",
  "الدوري الفرنسي",
  "دوري أبطال أوروبا",
  "الدوري الأوروبي",
  "الدوري التركي الممتاز",
  "الدوري السعودي",
  "الدوري البرازيلي الممتاز",
  "الدوري الأرجنتيني",
  "الدوري الأمريكي",
];
const WHITELIST_SET = new Set(WHITELIST);
const isWhitelisted = (competition: string) => WHITELIST_SET.has(competition);
/** ترتيب العرض: مصر الأول، بعدها أوروبا الكبيرة، بعدها الباقي. */
const LEAGUE_PRIORITY: Record<string, number> = {
  "الدوري المصري الممتاز": 0,
  "كأس الرابطة المصرية": 0,
  "دوري أبطال أفريقيا": 0,
  "كأس الكونفدرالية الأفريقية": 0,
  "دوري أبطال أوروبا": 1,
  "الدوري الأوروبي": 1,
  "الدوري الإنجليزي الممتاز": 1,
  "الدوري الإسباني": 1,
  "الدوري الإيطالي": 1,
  "الدوري الألماني": 1,
  "الدوري الفرنسي": 1,
  "الدوري التركي الممتاز": 2,
  "الدوري السعودي": 2,
  "الدوري البرازيلي الممتاز": 2,
  "الدوري الأرجنتيني": 2,
  "الدوري الأمريكي": 2,
};
const leagueRank = (competition: string) => LEAGUE_PRIORITY[competition] ?? 3;

/** مباريات ودية أو فرق صغيرة: مش مكانها في كارت مواعيد المباريات. */
const EXCLUDED = /Club Friendly|Friendly|Reserve|Youth|U19|U21|U23|Women|Feminine|Academy/i;

type EspnCompetitor = { id?: string; homeAway?: string; score?: string; team?: { id?: string; displayName?: string } };

type EspnDetail = {
  type?: { text?: string };
  clock?: { displayValue?: string };
  team?: { id?: string };
  scoringPlay?: boolean;
  ownGoal?: boolean;
  penaltyKick?: boolean;
  shootout?: boolean;
  athletesInvolved?: { displayName?: string }[];
};
type EspnEvent = {
  id?: string;
  uid?: string;
  date?: string;
  name?: string;
  status?: { displayClock?: string; type?: { state?: string; completed?: boolean; name?: string; description?: string; detail?: string } };
  competitions?: { competitors?: EspnCompetitor[]; details?: EspnDetail[]; venue?: { fullName?: string; address?: { city?: string } } }[];
};

/** هدف واحد زي ما المصدر بيديه: الدقيقة واللاعب والجهة. */
type Scorer = { minute: string; player: string; side?: "home" | "away"; ownGoal?: boolean; penalty?: boolean };

type MatchDoc = {
  _id: string;
  _type: "matchDay";
  providerEventId: string;
  matchDate: string;
  competition: string;
  homeTeam: string;
  awayTeam: string;
  kickoffAt: string;
  status: string;
  homeScore?: number;
  awayScore?: number;
  liveMinute?: string;
  scorers?: Scorer[];
  scorersPending?: boolean;
  providerUpdatedAt: string;
  sourceUrl: string;
  /** الملعب زي ما المصدر بيديه. لو المصدر مش بيبعته، الحقل مايتكتبش خالص. */
  venue?: string;
  venueCity?: string;
};

const EDITORIAL_KEYS = [
  "previewPublished",
  "previewTitle",
  "previewBody",
  "previewImage",
  "previewImageAlt",
  "previewChannels",
] as const;

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}


/** تاريخ القاهرة من غير أي مكتبات: Intl بيرجع الأجزاء بتوقيت المنطقة. */
function cairoDate(value: Date | string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(value));
  const read = (key: string) => parts.find((part) => part.type === key)?.value ?? "";
  return `${read("year")}-${read("month")}-${read("day")}`;
}

function shiftDay(day: string, offset: number): string {
  const date = new Date(`${day}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return isoDate(date);
}



function scoreNumber(value?: string): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const score = Number(value);
  return Number.isSafeInteger(score) && score >= 0 ? score : undefined;
}

function statusFor(event: EspnEvent): string {
  const state = event.status?.type?.state;
  if (event.status?.type?.completed === true) return "finished";
  if (state === "in") return "inProgress";
  const text = `${event.status?.type?.name ?? ""} ${event.status?.type?.description ?? ""}`.toLowerCase();
  if (/postpon|cancel|abandon|suspend/.test(text) || state === "post") return "postponed";
  return "scheduled";
}

function liveMinuteFor(event: EspnEvent): string | undefined {
  const clock = event.status?.displayClock ?? event.status?.type?.detail ?? "";
  return /^\d+(?:\+\d+)?['′]$/.test(clock.trim()) ? clock.trim() : undefined;
}

/**
 * أهداف المباراة من تفاصيل ESPN: الدقيقة واللاعب والجهة.
 * ركلات الترجيح برّه لأن نتيجتها مش جزء من النتيجة الأصلية.
 */
function scorersFor(event: EspnEvent, homeId?: string, awayId?: string): Scorer[] {
  const details = event.competitions?.[0]?.details ?? [];
  const scorers: Scorer[] = [];
  for (const detail of details) {
    if (!detail.scoringPlay || detail.shootout) continue;
    const player = detail.athletesInvolved?.[0]?.displayName?.trim();
    const minute = detail.clock?.displayValue?.trim() ?? "";
    if (!player) continue;
    const teamId = detail.team?.id ? String(detail.team.id) : "";
    const side = homeId && teamId === String(homeId) ? "home" : awayId && teamId === String(awayId) ? "away" : undefined;
    scorers.push({
      minute,
      player,
      ...(side ? { side } : {}),
      ...(detail.ownGoal ? { ownGoal: true } : {}),
      ...(detail.penaltyKick ? { penalty: true } : {}),
    });
  }
  return scorers;
}

function buildDocument(event: EspnEvent, competition: string, sourceUrl: string, updatedAt: string): MatchDoc | null {
  const competitors = event.competitions?.[0]?.competitors ?? [];
  const home = competitors.find((team) => team.homeAway === "home");
  const away = competitors.find((team) => team.homeAway === "away");
  if (!home?.team?.displayName || !away?.team?.displayName || !event.id || !event.date) return null;

  const status = statusFor(event);
  const scored = status === "finished" || status === "inProgress";
  const homeScore = scored ? scoreNumber(home.score) : undefined;
  const awayScore = scored ? scoreNumber(away.score) : undefined;
  const liveMinute = status === "inProgress" ? liveMinuteFor(event) : undefined;
  const venue = event.competitions?.[0]?.venue;
  const venueName = venue?.fullName?.trim() || undefined;
  const venueCity = venue?.address?.city?.trim() || undefined;
  const hasBoth = homeScore !== undefined && awayScore !== undefined
    && (status === "finished" || (status === "inProgress" && Boolean(liveMinute)));

  return {
    _id: `espn-match-${event.id}`,
    _type: "matchDay",
    providerEventId: String(event.id),
    matchDate: cairoDate(event.date),
    competition: COMPETITION_NAMES[competition] ?? competition,
    homeTeam: home.team.displayName,
    awayTeam: away.team.displayName,
    kickoffAt: event.date,
    status,
    ...(hasBoth ? { homeScore, awayScore } : {}),
    ...(liveMinute ? { liveMinute } : {}),
    ...(scored ? { scorers: scorersFor(event, home.id, away.id) } : {}),
    providerUpdatedAt: updatedAt,
    sourceUrl,
    // الملعب من نفس الرد بتاع المصدر، مش من مصدر تاني ومش مخترع.
    ...(venueName ? { venue: venueName } : {}),
    ...(venueCity ? { venueCity } : {}),
  };
}

async function fetchDay(day: string) {
  const sourceDate = day.replaceAll("-", "");
  const boardUrl = `https://www.espn.com/soccer/scoreboard/_/date/${sourceDate}`;
  const apiUrl = `https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard?dates=${sourceDate}&limit=500`;
  const headers = { "User-Agent": "ELMADRAG match-day sync/1.0" };
  const payload = await fetch(apiUrl, { headers, cache: "no-store" });
  if (!payload.ok) throw new Error(`ESPN api ${payload.status} for ${day}`);
  const json = (await payload.json()) as { events?: EspnEvent[] };
  return { events: json.events ?? [], boardUrl };
}

type BatchPost = {
  slug: string;
  title: string;
  section?: string;
  footballType?: string;
  league?: string;
  team?: string;
  excerpt?: string;
  publishedAt?: string;
  author?: string;
  cover?: string;
  body?: (string | { _type?: string; videoId?: string; title?: string })[];
};

/** المقالات بتتكتب وتتراجع في content/posts.json، والرابط ده بينشرها بنفس المعرّف. */
function postMutations(posts: BatchPost[], fallbackDate: string) {
  // createIfNotExists + patch بدل createOrReplace: المستند ما بيختفيش ولا لحظة،
  // فالصفحة ما بترجعش 404 وقت المزامنة.
  const mutations: Record<string, unknown>[] = [];
  for (const post of posts) {
    if (!post.slug || !post.title) continue;
    const id = `post-${post.slug}`;
    mutations.push({
      createIfNotExists: {
        _id: id,
        _type: "post",
        title: post.title,
        slug: { _type: "slug", current: post.slug },
        publishedAt: post.publishedAt ?? fallbackDate,
      },
    });
    mutations.push({
      patch: {
        id,
        set: {
          title: post.title,
          slug: { _type: "slug", current: post.slug },
          section: post.section ?? "football",
          ...(post.footballType ? { footballType: post.footballType } : {}),
          ...(post.league ? { league: post.league } : {}),
          ...(post.team ? { team: post.team } : {}),
          ...(post.excerpt ? { excerpt: post.excerpt } : {}),
          ...(post.author ? { author: post.author } : {}),
          publishedAt: post.publishedAt ?? fallbackDate,
          body: (post.body ?? []).map((item, index) =>
            typeof item === "string"
              ? {
                  _type: "block",
                  style: "normal",
                  markDefs: [],
                  children: [{ _type: "span", marks: [], text: item }],
                }
              : { ...item, _key: `b${index}`, _type: item._type ?? "block" },
          ),
        },
      },
    });
  }
  return mutations;
}

/** مفتاح المباراة في ملف الهدافين: التاريخ والفريقين، بعد تطبيع المسافات. */
function manualKey(...parts: string[]): string {
  return parts.map((part) => String(part ?? "").trim().replace(/\s+/gu, " ")).join("|");
}

const manualScorerIndex = new Map<string, Scorer[]>();
for (const [key, value] of Object.entries(manualScorers as Record<string, Scorer[]>)) {
  manualScorerIndex.set(manualKey(...key.split("|")), value);
}

function manualScorersFor(matchDate: string, homeTeam: string, awayTeam: string): Scorer[] {
  return manualScorerIndex.get(manualKey(matchDate, homeTeam, awayTeam)) ?? [];
}

export async function GET(request: Request) {
  // ?from=YYYY-MM-DD&to=YYYY-MM-DD: لتعبئة شهر كامل (الشهر اللي فات نتايج، واللي جاي مواعيد).
  // من غير الباراميترز: النافذة اليومية المعتادة.
  const url = new URL(request.url);
  const fromParam = url.searchParams.get("from");
  const toParam = url.searchParams.get("to");
  const isDate = (value: string | null): value is string => Boolean(value && /^\d{4}-\d{2}-\d{2}$/u.test(value));
  // ?rounds=8,9 لتعبئة جولات معينة (المفتاح المجاني بيدّي 429 لو زودنا الطلبات).
  const roundsParam = (url.searchParams.get("rounds") ?? "")
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isSafeInteger(value) && value > 0);
  const token = process.env.SANITY_API_TOKEN;
  if (!isSanityConfigured || !token) {
    return NextResponse.json(
      { synced: false, reason: "sanity-env-missing", hasToken: Boolean(token), hasProject: Boolean(projectId) },
      { status: 503 },
    );
  }

  const today = cairoDate(new Date());
  const customRange = isDate(fromParam) && isDate(toParam) && fromParam <= toParam;
  const start = customRange ? fromParam : shiftDay(today, -1);
  const end = customRange ? toParam : shiftDay(today, 7);
  if (customRange) {
    const span = (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000;
    if (span > 45) {
      return NextResponse.json({ synced: false, reason: "range-too-long", max: 45, start, end }, { status: 400 });
    }
  }
  const updatedAt = new Date().toISOString();

  const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: "published" });

  /*
   * ?standings=egypt&rounds=12[&publish=1]
   * جدول الدوري المصري: نتايج الموقع المحفوظة الأول (هي الأحدث والأكمل)،
   * وبعدها جولات TheSportsDB اللي مش عندنا، من غير تكرار لنفس المباراة.
   */
  /*
   * ?standings=all: جدول كل الدوريات من ESPN (نفس المصدر اللي بيسقي البطاقات)،
   * بيتكتب في سانيتي بنفس شكل مستند الترتيب، فالصفحات بتتحدث لوحدها.
   * الدوري المصري ليه فرعه الخاص تحت لأنه محسوب من نتايجنا المخزنة + TheSportsDB.
   */
  if (url.searchParams.get("standings") === "all") {
    const season = url.searchParams.get("season") ?? "2026";
    const leagues: { key: string; espn: string; name: string }[] = [
      { key: "england", espn: "eng.1", name: "الدوري الإنجليزي" },
      { key: "spain", espn: "esp.1", name: "الدوري الإسباني" },
      { key: "italy", espn: "ita.1", name: "الدوري الإيطالي" },
      { key: "germany", espn: "ger.1", name: "الدوري الألماني" },
      { key: "france", espn: "fra.1", name: "الدوري الفرنساوي" },
      { key: "saudi", espn: "ksa.1", name: "الدوري السعودي" },
      { key: "turkey", espn: "tur.1", name: "الدوري التركي" },
      { key: "brazil", espn: "bra.1", name: "الدوري البرازيلي" },
      { key: "argentina", espn: "arg.1", name: "الدوري الأرجنتيني" },
      { key: "usa", espn: "usa.1", name: "الدوري الأمريكي" },
    ];
    type EspnStat = { name?: string; abbreviation?: string; value?: number };
    type EspnEntry = { team?: { displayName?: string }; stats?: EspnStat[] };
    const stat = (entry: EspnEntry, name: string) => {
      const found = (entry.stats ?? []).find((item) => item.name === name || item.abbreviation === name);
      const value = Number(found?.value);
      return Number.isFinite(value) ? value : 0;
    };
    const written: string[] = [];
    const failed: string[] = [];
    for (const league of leagues) {
      try {
        const response = await fetch(
          `https://site.api.espn.com/apis/v2/sports/soccer/${league.espn}/standings?season=${season}`,
          { cache: "no-store" },
        );
        if (!response.ok) throw new Error(`ESPN ${response.status}`);
        const payload = (await response.json()) as { children?: { standings?: { entries?: EspnEntry[] } }[] };
        const entries = (payload.children ?? []).flatMap((child) => child.standings?.entries ?? []);
        const rows = entries
          .map((entry) => ({
            position: stat(entry, "rank"),
            team: entry.team?.displayName ?? "",
            played: stat(entry, "gamesPlayed"),
            won: stat(entry, "wins"),
            drawn: stat(entry, "ties"),
            lost: stat(entry, "losses"),
            goalsFor: stat(entry, "pointsFor"),
            goalsAgainst: stat(entry, "pointsAgainst"),
            points: stat(entry, "points"),
          }))
          .filter((row) => row.team)
          .sort((a, b) => (a.position || 99) - (b.position || 99));
        if (rows.length < 2) throw new Error("no rows");
        const now = new Date().toISOString();
        await client.createOrReplace({
          _id: `standings-${league.key}`,
          _type: "post",
          title: `ترتيب ${league.name} موسم ${season}/${Number(season) + 1}`,
          slug: { _type: "slug", current: `standings-${league.key}-${season}` },
          publishedAt: now,
          standingsCompetition: league.key,
          standingsSource: "ESPN",
          standingsSourceUrl: `https://www.espn.com/soccer/standings/_/league/${league.espn}`,
          standingsUpdatedAt: now,
          body: [{ _type: "block", style: "normal", markDefs: [], children: [{ _type: "span", marks: [], text: `جدول ترتيب ${league.name} الكامل لموسم ${season}/${Number(season) + 1}، ${rows.length} فريقًا، كما ينشره ESPN.` }] }],
          leagueTable: rows.map((row, index) => ({
            _key: `${league.key}-${index + 1}`,
            position: index + 1,
            team: resolveTeamName(row.team, league.name),
            played: row.played,
            won: row.won,
            drawn: row.drawn,
            lost: row.lost,
            goalsFor: row.goalsFor,
            goalsAgainst: row.goalsAgainst,
            points: row.points,
          })),
        });
        written.push(league.key);
      } catch (error) {
        failed.push(`${league.key}: ${error instanceof Error ? error.message : "unknown"}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
    if (written.length > 0) revalidateTag("sanity", "max");
    return NextResponse.json({ standingsAll: true, season, written, failed });
  }

  if (url.searchParams.get("standings") === "egypt") {
    const competition = "الدوري المصري الممتاز";
    const rounds = Number(url.searchParams.get("rounds") ?? "12") || 12;
    const errors: string[] = [];
    const key = (home: string, away: string) => `${home.trim().toLowerCase()}|${away.trim().toLowerCase()}`;
    const seen = new Set<string>();
    const events: TsdbEvent[] = [];

    const stored = await client.fetch<{ homeTeam: string; awayTeam: string; homeScore: number; awayScore: number }[]>(
      `*[_type == "matchDay" && competition == $competition && status == "finished" && defined(homeScore) && defined(awayScore)]{ homeTeam, awayTeam, homeScore, awayScore }`,
      { competition },
    );
    for (const row of stored) {
      const matchKey = key(row.homeTeam, row.awayTeam);
      if (seen.has(matchKey)) continue;
      seen.add(matchKey);
      events.push({
        strHomeTeam: row.homeTeam,
        strAwayTeam: row.awayTeam,
        intHomeScore: String(row.homeScore),
        intAwayScore: String(row.awayScore),
        strStatus: "FT",
      });
    }
    const fromSite = events.length;

    for (let round = 1; round <= rounds; round += 1) {
      let fetched: TsdbEvent[] | null = null;
      for (let attempt = 0; attempt < 2 && fetched === null; attempt += 1) {
        try {
          fetched = await fetchTsdb(`eventsround.php?id=4829&r=${round}&s=2026-2027`);
        } catch (error) {
          if (attempt === 1) errors.push(`round ${round}: ${error instanceof Error ? error.message : "unknown"}`);
          else await new Promise((resolve) => setTimeout(resolve, 4000));
        }
      }
      for (const event of fetched ?? []) {
        if (!/^(FT|AET|PEN)/.test(String(event.strStatus ?? "").toUpperCase())) continue;
        if (!event.strHomeTeam || !event.strAwayTeam) continue;
        const matchKey = key(event.strHomeTeam, event.strAwayTeam);
        if (seen.has(matchKey)) continue;
        seen.add(matchKey);
        events.push(event);
      }
      await new Promise((resolve) => setTimeout(resolve, 2200));
    }

    const table = buildTable(events);

    // ?standings=egypt&clear=1: مسح الجدول المنشور (للتراجع السريع لو الأرقام ناقصة).
    if (url.searchParams.get("clear") === "1") {
      await client.delete("standings-egypt");
      revalidateTag("sanity", "max");
      return NextResponse.json({ cleared: true });
    }

    // مش بننشر جدول ناقص: لازم عدد مباريات كافي، وإلا الفريق كله بيطلع بنقط غلط.
    const minMatches = Number(url.searchParams.get("minMatches") ?? "90") || 90;
    const complete = events.length >= minMatches;
    const published = url.searchParams.get("publish") === "1" && table.length > 0 && complete;
    if (published) {
      const now = new Date().toISOString();
      await client.createOrReplace({
        _id: "standings-egypt",
        _type: "post",
        title: "ترتيب الدوري المصري الممتاز موسم 2026/2027",
        slug: { _type: "slug", current: "standings-egypt-2026" },
        publishedAt: now,
        standingsCompetition: "egypt",
        standingsSource: "نتايج المباريات من ESPN و TheSportsDB",
        standingsSourceUrl: "https://www.thesportsdb.com/league/4829",
        standingsUpdatedAt: now,
        body: [{
          _type: "block",
          style: "normal",
          markDefs: [],
          children: [{
            _type: "span",
            marks: [],
            text: `جدول ترتيب الدوري المصري الممتاز موسم 2026/2027، ${table.length} فريقًا، محسوب من نتايج المباريات المنتهية.`,
          }],
        }],
        leagueTable: table.map((row, index) => ({
          _key: `egypt-${index + 1}-${row.team.replace(/[^\p{L}\p{N}]+/gu, "-")}`,
          position: index + 1,
          team: resolveTeamName(row.team, competition),
          played: row.played,
          won: row.won,
          drawn: row.drawn,
          lost: row.lost,
          goalsFor: row.goalsFor,
          goalsAgainst: row.goalsAgainst,
          points: row.points,
        })),
      });
      revalidateTag("sanity", "max");
    }

    return NextResponse.json({
      standings: table,
      rounds,
      fromSite,
      matchesUsed: events.length,
      published,
      complete,
      minMatches,
      ...(errors.length > 0 ? { errors } : {}),
    });
  }

  const byId = new Map<string, MatchDoc>();
  const days: { date: string; source: number; kept: number; skipped?: number; failed?: string }[] = [];

  // المرور الأول: بنجيب أيام النافذة كلها ونحفظ الأحداث، عشان نعرف أرقام البطولات المجهولة.
  const fetched: { day: string; events: EspnEvent[]; boardUrl: string }[] = [];
  const unknownDates = new Set<string>();
  for (let day = shiftDay(start, -1); day <= shiftDay(end, 1); day = shiftDay(day, 1)) {
    const label = { date: day, source: 0, kept: 0, skipped: 0 } as { date: string; source: number; kept: number; skipped?: number; failed?: string };
    try {
      const { events, boardUrl } = await fetchDay(day);
      label.source = events.length;
      fetched.push({ day, events, boardUrl });
      for (const event of events) {
        const id = espnLeagueId(event);
        if (id && !ESPN_LEAGUE_IDS[id]) unknownDates.add(day.replaceAll("-", ""));
      }
    } catch (error) {
      label.failed = error instanceof Error ? error.message : "unknown";
    }
    days.push(label);
  }

  // المرور التاني: بنتعلم أرقام البطولات المجهولة من الـendpoint بتاعها، وبعدها بنبني المستندات.
  const probed = unknownDates.size > 0 ? await probeLeagueIds([...unknownDates].sort()) : new Map<string, string>();
  const byDay = new Map(days.map((label) => [label.date, label]));
  for (const { day, events, boardUrl } of fetched) {
    const label = byDay.get(day);
    if (!label) continue;
    for (const event of events) {
      if (!event.date) continue;
      const matchDate = cairoDate(event.date);
      if (matchDate < start || matchDate > end) continue;
      const id = espnLeagueId(event);
      if (!id) continue;
      const competition = ESPN_LEAGUE_IDS[id] ?? probed.get(id);
      // رقم بطولة مش متأكدين منه: بنسيب المباراة بدل ما نسميها باسم غلط.
      if (!competition) {
        label.skipped = (label.skipped ?? 0) + 1;
        continue;
      }
      if (EXCLUDED.test(competition)) continue;
      if (!SUPPORTED.test(competition)) continue;
      const document = buildDocument(event, competition, boardUrl, updatedAt);
      if (!document) continue;
      byId.set(document.providerEventId, document);
      label.kept += 1;
    }
  }

  // الدوري المصري من TheSportsDB: القادم + آخر النتايج + جولات محددة.
  // المفتاح المجاني بيرفض الطلبات السريعة (429)، فبنمشي طلب ورا طلب بفاصل، وبنطلع الأخطاء في الرد.
  const tsdbErrors: string[] = [];
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  for (const league of TSDB_LEAGUES) {
    const rounds = roundsParam.length > 0 ? roundsParam : league.rounds ?? [];
    // الجولات الأول: هي اللي فيها النتايج والمواعيد، ولو المفتاح رد 429 يبقى ما ضيّعناش الطلب عليها.
    const paths = [
      ...rounds.map((round) => `eventsround.php?id=${league.id}&r=${round}&s=2026-2027`),
      `eventsnextleague.php?id=${league.id}`,
      `eventspastleague.php?id=${league.id}`,
    ];
    for (const path of paths) {
      try {
        const events = await fetchTsdb(path);
        for (const document of tsdbDocuments(league.id, league.name, events, updatedAt)) {
          if (document.matchDate < start || document.matchDate > end) continue;
          byId.set(document.providerEventId, document);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "unknown";
        tsdbErrors.push(`${path}: ${message}`);
        // 429 معناها إننا زوّدنا الطلبات: بنستنى شوية ونحاول مرة واحدة، وبعدها بنوقف.
        if (message.includes("429")) {
          await sleep(5000);
          try {
            const retry = await fetchTsdb(path);
            for (const document of tsdbDocuments(league.id, league.name, retry, updatedAt)) {
              if (document.matchDate < start || document.matchDate > end) continue;
              byId.set(document.providerEventId, document);
            }
          } catch (retryError) {
            tsdbErrors.push(`${path} (retry): ${retryError instanceof Error ? retryError.message : "unknown"}`);
            break;
          }
        }
      }
      await sleep(1200);
    }
  }

  // القايمة البيضاء: الدوريات المعتمدة بس، والترتيب مصر ثم أوروبا ثم الباقي.
  // أي مباراة رقم بطولتها مش معروف بتتساب من الأول، فمافيش لابل مخمّن.
  const allDocuments = [...byId.values()];
  const documents = allDocuments
    .filter((document) => isWhitelisted(document.competition))
    .sort((a, b) => leagueRank(a.competition) - leagueRank(b.competition) || a.kickoffAt.localeCompare(b.kickoffAt));
  if (documents.length === 0) {
    return NextResponse.json({ synced: false, reason: "no-fixtures-from-source", range: { start, end }, days }, { status: 502 });
  }

  const existing = await client.fetch<{ _id: string; providerEventId: string; matchDate?: string; status?: string; homeScore?: number; awayScore?: number; kickoffAt?: string; scorers?: Scorer[] }[]>(
    `*[_type == "matchDay" && matchDate >= $start && matchDate <= $end]{ _id, providerEventId, matchDate, status, homeScore, awayScore, kickoffAt, scorers }`,
    { start, end },
  );
  const editorial = await client.fetch<({ _id: string } & Record<string, unknown>)[]>(
    `*[_type == "matchDay" && matchDate >= $start && matchDate <= $end && previewPublished == true]{
      _id, previewPublished, previewTitle, previewBody, previewImage, previewImageAlt, previewChannels
    }`,
    { start, end },
  );

  const keep = new Set(documents.map((document) => document._id));
  const editorialById = new Map(editorial.map((row) => [String(row._id), row]));
  const mutations: Record<string, unknown>[] = [];

  const scorersById = new Map<string, Scorer[]>();
  for (const row of existing) scorersById.set(String(row._id), row.scorers ?? []);
  for (const document of documents) {
    const merged: Record<string, unknown> = { ...document };
    // المصدر مش بيبعت هدافين لكل المسابقات: اللي اتجمع قبل كده بيفضل مكانه.
    const manual = manualScorersFor(document.matchDate, document.homeTeam, document.awayTeam);
    const keptScorers = document.scorers && document.scorers.length > 0
      ? document.scorers
      : manual.length > 0
        ? manual
        : scorersById.get(document._id) ?? [];
    if (keptScorers.length > 0) merged.scorers = keptScorers;
    const goals = (document.homeScore ?? 0) + (document.awayScore ?? 0);
    if (document.status === "finished" && goals > 0 && keptScorers.length === 0) merged.scorersPending = true;
    else delete merged.scorersPending;
    const extra = editorialById.get(document._id);
    if (extra) for (const key of EDITORIAL_KEYS) if (extra[key] !== undefined) merged[key] = extra[key];
    mutations.push({ createOrReplace: merged });
  }
  // بنمسح بس لو كل الأيام رجعت من المصدر: لو يوم فشل، مسح مبارياته يبقى فقد بيانات.
  const anyDayFailed = days.some((day) => day.failed);
  let removed = 0;
  if (!anyDayFailed) {
    for (const row of existing) {
      const rowDate = String((row as { matchDate?: string }).matchDate ?? "");
      // بنمسح جوه النافذة اللي مزامنتها بس، عشان تعبئة شهر قديم ما تمسحش شهر تاني.
      if (!keep.has(row._id) && row._id.startsWith("espn-match-") && rowDate >= start && rowDate <= end) {
        mutations.push({ delete: { id: row._id } });
        removed += 1;
      }
    }
  }

  // بنقارن اللي جاي باللي عندنا: لو مفيش تغيير حقيقي (نتيجة/حالة/موعد)، مش بنفضّي كاش الموقع كله.
  const existingById = new Map(existing.map((row) => [String(row._id), row]));
  let changed = removed > 0;
  for (const document of documents) {
    const prev = existingById.get(document._id);
    if (!prev || prev.status !== document.status || prev.homeScore !== document.homeScore || prev.awayScore !== document.awayScore || prev.kickoffAt !== document.kickoffAt) {
      changed = true;
      break;
    }
  }

  await client.mutate(mutations as never);

  // دفعة المقالات المكتوبة في الريبو: نفس المعرّف لكل slug، فتحديث مش تكرار.
  const posts = batch as BatchPost[];
  const published = postMutations(posts, updatedAt);
  if (published.length > 0) await client.mutate(published as never);

  // كوفر لكل مقال: الصورة في public/covers/<slug>.jpg، بترفع لـSanity مرة واحدة وبتتربط بالـmainImage.
  const coversAttached: string[] = [];
  try {
    const ids = posts.map((post) => `post-${post.slug}`);
    const current = await client.fetch<{ _id: string; coverFile?: string; hasImage?: boolean }[]>(
      `*[_id in $ids]{ _id, coverFile, "hasImage": defined(mainImage.asset) }`,
      { ids },
    );
    const state = new Map(current.map((row) => [row._id, row]));
    for (const post of posts) {
      const id = `post-${post.slug}`;
      const coverFile = post.cover || `${post.slug}.jpg`;
      const row = state.get(id);
      // لو نفس ملف الكوفر اتربط قبل كده، مش بنرفعه تاني.
      if (row?.hasImage && row.coverFile === coverFile) continue;
      // نفس الدومين الرسمي (SITE_URL) مش رابط Vercel القديم، علشان الكوفرات ما تتعلقش بدومين بيتقفل.
      const response = await fetch(`${SITE_URL}/covers/${coverFile}`, { cache: "no-store" });
      if (!response.ok) continue;
      const buffer = Buffer.from(await response.arrayBuffer());
      const asset = await client.assets.upload("image", buffer, { filename: `${post.slug}.jpg` });
      await client
        .patch(id)
        .set({ mainImage: { _type: "image", asset: { _type: "reference", _ref: asset._id }, alt: post.title }, coverFile })
        .commit();
      coversAttached.push(post.slug);
    }
  } catch {
    // الكوفر مش أساسي: فشله مايوقفش نشر المقالات.
  }

  if (changed || published.length > 0 || coversAttached.length > 0) revalidateTag("sanity", "max");

  return NextResponse.json({
    synced: true,
    changed,
    ...(tsdbErrors.length > 0 ? { tsdbErrors } : {}),
    postsPublished: published.length,
    manualScorerKeys: manualScorerIndex.size,
    coversAttached: coversAttached.length,
    source: "ESPN Soccer Scoreboard (public)",
    range: { start, end },
    stored: documents.length,
    removed,
    days,
  });
}
