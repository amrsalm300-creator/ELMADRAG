import { cacheLife, cacheTag } from "next/cache";
import { arabicCompetitionName, arabicTeamName, dateInCairo, offsetDate } from "@/lib/match-day";
import { client } from "./client";
import { withVenueOverride } from "@/lib/match-venue";
import { isSanityConfigured } from "../env";
import {
  CATEGORIES_QUERY,
  CATEGORY_SLUGS_QUERY,
  CATEGORY_WITH_POSTS_QUERY,
  LATEST_EGYPT_STANDINGS_QUERY,
  LATEST_POSTS_QUERY,
  MATCH_DAY_QUERY,
  MATCH_BY_PROVIDER_ID_QUERY,
  MOST_VIEWED_POSTS_QUERY,
  PUBLISHED_PREVIEWS_QUERY,
  SITEMAP_QUERY,
  MATCH_DAYS_IN_MONTH_QUERY,
  MATCHES_BETWEEN_QUERY,
  POSTS_PAGE_QUERY,
  POSTS_PAGE_COUNT_QUERY,
  MATCH_RATING_COUNT_QUERY,
  PLAYER_RATINGS_QUERY,
  PLAYER_MATCHES_BY_PLAYER_QUERY,
  ALL_PLAYER_MATCHES_QUERY,
  SPORTS_COMPETITIONS_QUERY,
  SPORT_COMPETITION_QUERY,
  POST_QUERY,
  POST_SLUGS_QUERY,
  SEARCH_POSTS_QUERY,
  STANDINGS_CARDS_QUERY,
  PLAYER_MATCHES_BY_MATCH_QUERY,
  RATED_MATCHES_QUERY,
} from "./queries";
import type {
  Category,
  CategoryWithPosts,
  MatchDayItem,
  PlayerRatingRecord,
  Post,
  PostCard,
  PublishedStandings,
  SportsCompetition,
  StandingsArticle,
  StandingsRow,
} from "./types";

/**
 * كل الطلبات من Sanity بتتكاش وبتتعلّم بتاج "sanity".
 * لما تنشر مقال، الـ Webhook بيبعت لـ /api/revalidate فالكاش يتجدد فورًا،
 * ولو الـ Webhook مش متظبط الكاش بيتجدد لوحده كل كام دقيقة.
 */
async function sanityFetch<T>(query: string, params: Record<string, unknown>, fallback: T): Promise<T> {
  "use cache";
  cacheLife("minutes");
  cacheTag("sanity");
  if (!isSanityConfigured) return fallback;
  return (await client.fetch<T>(query, params)) ?? fallback;
}

/**
 * Article feeds use a short cache window because new publishes need to appear on
 * both the index and homepage hero quickly. The existing `sanity` tag still
 * lets the publish webhook invalidate these entries immediately when configured.
 */
async function sanityFetchLatest<T>(query: string, params: Record<string, unknown>, fallback: T): Promise<T> {
  "use cache";
  cacheLife("minutes");
  cacheTag("sanity");
  if (!isSanityConfigured) return fallback;
  return (await client.fetch<T>(query, params)) ?? fallback;
}

function parseStandingsRows(article: StandingsArticle): StandingsRow[] | null {
  const structured = (article.leagueTable ?? []).flatMap((row) => {
    if (!Number.isSafeInteger(row.position) || row.position < 1 || !row.team.trim()) return [];
    const numericValues = [row.played, row.won, row.drawn, row.lost, row.goalsFor, row.goalsAgainst, row.points];
    if (numericValues.some((value) => value !== undefined && (!Number.isSafeInteger(value) || value < 0))) return [];
    return [{ ...row, team: arabicTeamName(row.team, article.title) }];
  }).sort((a, b) => a.position - b.position);
  const structuredComplete = structured.length >= 2 && structured.every((row, index) => row.position === index + 1);
  const structuredTeamsUnique = new Set(structured.map((row) => row.team)).size === structured.length;
  if (structuredComplete && structuredTeamsUnique) return structured;

  const rows = (article.tableRows ?? []).flatMap((block) => {
    const text = (block.segments ?? []).filter((segment): segment is string => typeof segment === "string").join("").trim();
    const match = text.match(/^\s*(\d+)\.\s*(.+?)\s*[—–-]\s*(\d+)\s*(?:نقطة|نقاط)\s*$/u);
    if (!match) return [];

    const position = Number(match[1]);
    const team = arabicTeamName(match[2].trim(), article.title);
    const points = Number(match[3]);
    if (!Number.isSafeInteger(position) || position < 1 || !team || !Number.isSafeInteger(points) || points < 0) {
      return [];
    }
    return [{ position, team, points }];
  });

  rows.sort((a, b) => a.position - b.position);
  const positionsAreComplete = rows.length >= 2 && rows.every((row, index) => row.position === index + 1);
  const teamsAreUnique = new Set(rows.map((row) => row.team)).size === rows.length;
  return positionsAreComplete && teamsAreUnique ? rows : null;
}

// كل اسم فريق بيتحوّل للعربي في سياق مسابقته، عشان الأسماء الملتبسة تتحل صح.
const toArabicMatch = (match: MatchDayItem): MatchDayItem => ({
  ...withVenueOverride(match),
  competition: arabicCompetitionName(match.competition),
  homeTeam: arabicTeamName(match.homeTeam, match.competition),
  awayTeam: arabicTeamName(match.awayTeam, match.competition),
});

export const getMatchDay = async (date: string) =>
  (await sanityFetchLatest<MatchDayItem[]>(MATCH_DAY_QUERY, { date }, [])).map(toArabicMatch);

export type MatchDaySummary = { date: string; status: string };

export const getMatchDaysInMonth = async (start: string, end: string) =>
  sanityFetchLatest<MatchDaySummary[]>(MATCH_DAYS_IN_MONTH_QUERY, { start, end }, []);

/**
 * مباريات نافذة أيام بأسمائها العربية وبياناتها الكاملة (الملعب والقنوات).
 * بتستخدم في ربط مقال «موعد المباراة» بالمباراة بتاعتها.
 */
export const getMatchesBetween = async (start: string, end: string) =>
  (await sanityFetchLatest<MatchDayItem[]>(MATCHES_BETWEEN_QUERY, { start, end }, [])).map(toArabicMatch);

export const getRecentFormMatches = async () => {
  const end = dateInCairo();
  const dates = [offsetDate(end, -2), offsetDate(end, -1), end];
  const days = await Promise.all(dates.map((date) => getMatchDay(date)));
  return { start: dates[0], end, matches: days.flat() };
};

export const getPublishedPreviews = async (limit = 30) =>
  (await sanityFetchLatest<MatchDayItem[]>(PUBLISHED_PREVIEWS_QUERY, { limit }, [])).map(toArabicMatch);

export const getMatchByProviderId = async (providerEventId: string) => {
  const match = await sanityFetch<MatchDayItem | null>(MATCH_BY_PROVIDER_ID_QUERY, { providerEventId }, null);
  return match ? toArabicMatch(match) : null;
};

export const getSeasonPlayerRatings = async () => {
  const records = await sanityFetch<PlayerRatingRecord[]>(PLAYER_RATINGS_QUERY, {}, []);
  return records
    .filter((record) => record.sourceName === "TheStatsAPI" && Boolean(record.sourceUrl))
    .map((record) => ({
      ...record,
      player: arabicTeamName(record.player),
      club: arabicTeamName(record.club),
      league: arabicCompetitionName(record.league),
    }));
};

export const getSportsCompetitions = async () => {
  const competitions = await sanityFetch<SportsCompetition[]>(SPORTS_COMPETITIONS_QUERY, {}, []);
  return competitions.map((competition) => ({
    ...competition,
    title: arabicCompetitionName(competition.title),
    standings: competition.standings.map((row) => ({ ...row, team: arabicTeamName(row.team) })),
  }));
};

export const getSportCompetition = async (slug: string) => {
  const competition = await sanityFetch<SportsCompetition | null>(SPORT_COMPETITION_QUERY, { slug }, null);
  return competition ? {
    ...competition,
    title: arabicCompetitionName(competition.title),
    standings: competition.standings.map((row) => ({ ...row, team: arabicTeamName(row.team) })),
  } : null;
};
export const getCategories = () => sanityFetch<Category[]>(CATEGORIES_QUERY, {}, []);

/**
 * قائمة المقالات اللي محتاجة كل المنشور (صفحات الكتّاب): كاش دقايق مش ثواني.
 * السبب: الصفحة دي بتقرا القائمة في generateMetadata كمان، و«use cache» بعمر ثواني
 * بيعمل cache miss بين تمرينة البناء والتمريرة النهائية، والبناء بيفشل عليه.
 */
export const getPostsForBylines = () => sanityFetch<PostCard[]>(LATEST_POSTS_QUERY, { limit: 200 }, []);

export const getLatestPosts = (limit = 12) =>
  sanityFetchLatest<PostCard[]>(LATEST_POSTS_QUERY, { limit }, []);

export type SitemapData = {
  posts: { slug: string; _updatedAt: string }[];
  categories: { slug: string }[];
  teams: (string | null)[];
  previews: { id: string; _updatedAt: string }[];
  players: (string | null)[];
  matches: string[];
};

export const getSitemapData = () =>
  sanityFetchLatest<SitemapData>(SITEMAP_QUERY, {}, { posts: [], categories: [], teams: [], players: [], matches: [], previews: [] });

const categoryFilter = (categories: string | string[] | null) =>
  categories === null ? null : Array.isArray(categories) ? categories : [categories];

export const getPostsPage = (start: number, end: number, categories: string | string[] | null = null) =>
  sanityFetchLatest<PostCard[]>(POSTS_PAGE_QUERY, { start, end, categories: categoryFilter(categories) }, []);

export const getPostsCount = (categories: string | string[] | null = null) =>
  sanityFetchLatest<number>(POSTS_PAGE_COUNT_QUERY, { categories: categoryFilter(categories) }, 0);

export const getMatchRatingCount = (matchId: string) =>
  sanityFetchLatest<number>(MATCH_RATING_COUNT_QUERY, { matchId }, 0);

export const getLatestEgyptStandings = async (): Promise<PublishedStandings | null> => {
  const article = await sanityFetchLatest<StandingsArticle | null>(LATEST_EGYPT_STANDINGS_QUERY, {}, null);
  if (!article) return null;

  const rows = parseStandingsRows(article);
  if (!rows) return null;

  return {
    title: article.title,
    slug: article.slug,
    publishedAt: article.publishedAt,
    rows,
    sourceName: article.standingsSource,
    sourceUrl: article.standingsSourceUrl,
  };
};

export const searchPosts = (query: string) => {
  const normalizedQuery = query.trim().replace(/[?*]/g, " ").slice(0, 80);
  if (!normalizedQuery) return Promise.resolve([] as PostCard[]);
  return sanityFetch<PostCard[]>(SEARCH_POSTS_QUERY, { pattern: `*${normalizedQuery}*` }, []);
};

export const getCategoryWithPosts = (slug: string) =>
  sanityFetch<CategoryWithPosts | null>(CATEGORY_WITH_POSTS_QUERY, { slug }, null);

export type MostViewedPost = { count: number; post: PostCard };

/** المشاهدات بتتغير طول الوقت، فالكاش بيتجدد كل كام دقيقة من غير ما يستنى Webhook. */
export const getMostViewedPosts = (limit = 5) =>
  sanityFetch<MostViewedPost[]>(MOST_VIEWED_POSTS_QUERY, { limit }, []);

export const getPost = (slug: string) => sanityFetch<Post | null>(POST_QUERY, { slug }, null);

export const getPostSlugs = () => sanityFetch<{ slug: string }[]>(POST_SLUGS_QUERY, {}, []);

export const getCategorySlugs = () => sanityFetch<{ slug: string }[]>(CATEGORY_SLUGS_QUERY, {}, []);

export const getPlayerMatches = (playerId: string, season: string) =>
  sanityFetch<import("@/lib/ratings/season").PlayerMatchRow[]>(PLAYER_MATCHES_BY_PLAYER_QUERY, { playerId, season }, []);

export const getAllPlayerMatches = (season: string) =>
  sanityFetch<import("@/lib/ratings/season").PlayerMatchRow[]>(ALL_PLAYER_MATCHES_QUERY, { season }, []);

export type StandingsCardRow = { position?: number; team?: string; played?: number; won?: number; drawn?: number; lost?: number; goalsFor?: number; goalsAgainst?: number; points?: number };
export type StandingsCardSource = { standingsCompetition?: string; title?: string; slug?: string; publishedAt?: string; standingsSource?: string; standingsSourceUrl?: string; standingsUpdatedAt?: string; leagueTable?: StandingsCardRow[] };

export const getStandingsCards = async (): Promise<StandingsCardSource[]> => {
  const rows = await sanityFetchLatest<StandingsCardSource[]>(STANDINGS_CARDS_QUERY, {}, []);
  return rows ?? [];
};

export const getPlayerMatchesByMatch = (matchId: string) =>
  sanityFetch<import("@/lib/ratings/season").PlayerMatchRow[]>(PLAYER_MATCHES_BY_MATCH_QUERY, { matchId }, []);

export type RatedMatchRow = { matchId: string; matchDate: string; competition?: string; team?: string };

export const getRatedMatches = (season: string) =>
  sanityFetch<RatedMatchRow[]>(RATED_MATCHES_QUERY, { season }, []);
