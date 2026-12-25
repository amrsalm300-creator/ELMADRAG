import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";
import { resolveTeamName } from "@/lib/team-names";
import { buildTable } from "@/lib/standings-table";

/**
 * نشر جدول الترتيب من النتايج المحفوظة في سانيتی.
 *
 *   GET /api/standings/publish?competition=egypt[&publish=1][&minMatches=90][&clear=1]
 *
 * مفيش أي نداء للمزوّد هنا: بنقرا مستندات matchDay المنتهية، نحسب الجدول،
 * ونكتب مستند الترتيب. الشغل كله قراءة + حساب + كتابة واحدة، فالوقت ثابت
 * ومش بيكبر مع عدد الجولات.
 *
 * من غير ?publish=1 النداء بيحسب ويرجّع بس من غير ما يكتب (معاينة).
 */

export const maxDuration = 60;
export const dynamic = "force-dynamic";

type CompetitionConfig = {
  /** الاسم اللي مستندات matchDay بتتخزن بيه. */
  competition: string;
  /** مفتاح الترتيب في سانيتی. */
  key: string;
  title: string;
  slug: string;
  source: string;
  sourceUrl: string;
};

const COMPETITIONS: Record<string, CompetitionConfig> = {
  egypt: {
    competition: "الدوري المصري الممتاز",
    key: "egypt",
    title: "ترتيب الدوري المصري الممتاز موسم 2026/2027",
    slug: "standings-egypt-2026",
    source: "نتايج المباريات المحفوظة في سانيتی",
    sourceUrl: "https://elmadrag.com/matches",
  },
};

export async function GET(request: Request) {
  const started = Date.now();
  const url = new URL(request.url);
  const competitionKey = url.searchParams.get("competition") ?? "egypt";
  const config = COMPETITIONS[competitionKey];

  if (!config) {
    return NextResponse.json({ published: false, reason: "unknown-competition", competition: competitionKey }, { status: 400 });
  }

  const token = process.env.SANITY_API_TOKEN;
  if (!isSanityConfigured || !token) {
    return NextResponse.json(
      { published: false, reason: "sanity-env-missing", hasToken: Boolean(token), hasProject: Boolean(projectId) },
      { status: 503 },
    );
  }

  const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: "published" });

  if (url.searchParams.get("clear") === "1") {
    await client.delete(`standings-${config.key}`);
    revalidateTag("sanity", "max");
    return NextResponse.json({ cleared: true, competition: config.key, totalMs: Date.now() - started });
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
  const minMatches = Number(url.searchParams.get("minMatches") ?? "90") || 90;
  const complete = stored.length >= minMatches;
  const shouldPublish = url.searchParams.get("publish") === "1" && complete && table.length > 0;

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

  return NextResponse.json({
    published: shouldPublish,
    competition: config.key,
    matchesUsed: stored.length,
    minMatches,
    complete,
    teams: table.length,
    timing: { readMs, computeMs, writeMs, totalMs: Date.now() - started },
    top: table.slice(0, 6).map((row, index) => ({ position: index + 1, team: row.team, played: row.played, points: row.points })),
  });
}
