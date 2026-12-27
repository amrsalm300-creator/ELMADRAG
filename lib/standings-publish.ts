import { revalidateTag } from "next/cache";
import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";
import { resolveTeamName } from "@/lib/team-names";
import { buildTable } from "@/lib/standings-table";

/**
 * حساب جدول الترتيب من نتايج المباريات المحفوظة في سانيتی ونشره.
 *
 * مفيش أي نداء للمزوّد هنا: قراءة مستندات matchDay المنتهية، حساب الجدول،
 * وكتابة مستند الترتيب مرة واحدة. الوقت ثابت ومش بيكبر مع عدد الجولات.
 *
 * الدالة دي بتتنادى من مكانين:
 *   - مسار /api/standings/publish (نداء يدوي أو كرون).
 *   - مسار المزامنة /api/match-day/sync بعد ما يكتب نتايج جديدة (import مباشر، مش HTTP).
 */

export type StandingsPublishOptions = {
  /** مفتاح المسابقة: egypt. */
  competition?: string;
  /** true = اكتب المستند، false = احسب وارجع بس (معاينة). */
  publish?: boolean;
  /** أقل عدد نتايج نقبل نحسب منها. أقل من كده = مفيش كتابة. */
  minMatches?: number;
  /** امسح مستند الترتيب بدل ما تحسبه. */
  clear?: boolean;
};

export type StandingsPublishResult = {
  status: number;
  body: Record<string, unknown>;
};

type CompetitionConfig = {
  /** الاسم اللي مستندات matchDay بتتخزن بيه. */
  competition: string;
  /** مفتاح الترتيب في سانيتی. */
  key: string;
  title: string;
  slug: string;
  source: string;
  sourceUrl: string;
  /** أقل عدد نتايج نقبل نحسب منها جدول المسابقة دي. */
  minMatches: number;
};

const COMPETITIONS: Record<string, CompetitionConfig> = {
  egypt: {
    competition: "الدوري المصري الممتاز",
    key: "egypt",
    title: "ترتيب الدوري المصري الممتاز موسم 2026/2027",
    slug: "standings-egypt-2026",
    source: "نتايج المباريات المحفوظة في سانيتی",
    sourceUrl: "https://elmadrag.com/matches",
    minMatches: 90,
  },
  england: {
    competition: "الدوري الإنجليزي الممتاز",
    key: "england",
    title: "ترتيب الدوري الإنجليزي موسم 2026/2027",
    slug: "standings-england-2026",
    source: "نتايج المباريات المحفوظة في سانيتی",
    sourceUrl: "https://elmadrag.com/matches",
    minMatches: 160,
  },
};

/** أقل عدد نتايج محفوظة نقبل نحسب منها جدول. أقل من كده الجدول بيطلع ناقص. */
export const STANDINGS_MIN_MATCHES = 90;
export const STANDINGS_MIN_MATCHES_ENGLAND = 160;

export function isKnownCompetition(key: string): boolean {
  return Boolean(COMPETITIONS[key]);
}

export async function publishStandings(options: StandingsPublishOptions = {}): Promise<StandingsPublishResult> {
  const started = Date.now();
  const competitionKey = options.competition ?? "egypt";
  const config = COMPETITIONS[competitionKey];

  if (!config) {
    return { status: 400, body: { published: false, reason: "unknown-competition", competition: competitionKey } };
  }

  const token = process.env.SANITY_API_TOKEN;
  if (!isSanityConfigured || !token) {
    return {
      status: 503,
      body: { published: false, reason: "sanity-env-missing", hasToken: Boolean(token), hasProject: Boolean(projectId) },
    };
  }

  const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: "published" });

  if (options.clear) {
    await client.delete(`standings-${config.key}`);
    revalidateTag("sanity", "max");
    return { status: 200, body: { cleared: true, competition: config.key, totalMs: Date.now() - started } };
  }

  const readStart = Date.now();
  const stored = await client.fetch<
    { homeTeam: string; awayTeam: string; homeScore: number; awayScore: number }[]
  >(
    `*[_type == "matchDay" && competition == $competition && status == "finished" && defined(homeScore) && defined(awayScore)]{ homeTeam, awayTeam, homeScore, awayScore }`,
    { competition: config.competition },
  );
  const readMs = Date.now() - readStart;

  const computeStart = Date.now();
  const table = buildTable(
    stored.map((row) => ({
      strHomeTeam: row.homeTeam,
      strAwayTeam: row.awayTeam,
      intHomeScore: row.homeScore,
      intAwayScore: row.awayScore,
      strStatus: "FT",
    })),
  );
  const computeMs = Date.now() - computeStart;

  // مش بننشر جدول ناقص: لو النتايج المحفوظة أقل من الحد، بنرجّع الأرقام من غير كتابة.
  const minMatches = options.minMatches ?? config.minMatches;
  const complete = stored.length >= minMatches;
  const shouldPublish = options.publish === true && complete && table.length > 0;

  let writeMs = 0;
  if (shouldPublish) {
    const writeStart = Date.now();
    const now = new Date().toISOString();
    await client.createOrReplace({
      _id: `standings-${config.key}`,
      _type: "post",
      title: config.title,
      slug: { _type: "slug", current: config.slug },
      publishedAt: now,
      standingsCompetition: config.key,
      standingsSource: config.source,
      standingsSourceUrl: config.sourceUrl,
      standingsUpdatedAt: now,
      body: [{
        _type: "block",
        style: "normal",
        markDefs: [],
        children: [{
          _type: "span",
          marks: [],
          text: `جدول ترتيب ${config.competition} موسم 2026/2027، ${table.length} فريقًا، محسوب من ${stored.length} مباراة منتهية محفوظة في الموقع.`,
        }],
      }],
      leagueTable: table.map((row, index) => ({
        _key: `${config.key}-${index + 1}-${row.team.replace(/[^\p{L}\p{N}]+/gu, "-")}`,
        position: index + 1,
        team: resolveTeamName(row.team, config.competition),
        played: row.played,
        won: row.won,
        drawn: row.drawn,
        lost: row.lost,
        goalsFor: row.goalsFor,
        goalsAgainst: row.goalsAgainst,
        points: row.points,
      })),
    });
    writeMs = Date.now() - writeStart;
    revalidateTag("sanity", "max");
  }

  return {
    status: 200,
    body: {
      published: shouldPublish,
      competition: config.key,
      matchesUsed: stored.length,
      minMatches,
      complete,
      teams: table.length,
      ...(shouldPublish ? {} : { reason: complete ? "nothing-to-publish" : "below-min-matches" }),
      timing: { readMs, computeMs, writeMs, totalMs: Date.now() - started },
      top: table.slice(0, 6).map((row, index) => ({ position: index + 1, team: row.team, played: row.played, points: row.points })),
    },
  };
}
