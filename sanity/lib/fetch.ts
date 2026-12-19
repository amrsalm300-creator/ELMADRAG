import { cacheLife, cacheTag } from "next/cache";
import { client } from "./client";
import { isSanityConfigured } from "../env";
import {
  CATEGORIES_QUERY,
  CATEGORY_SLUGS_QUERY,
  CATEGORY_WITH_POSTS_QUERY,
  LATEST_EGYPT_STANDINGS_QUERY,
  LATEST_POSTS_QUERY,
  MATCH_DAY_QUERY,
  POST_QUERY,
  POST_SLUGS_QUERY,
  SEARCH_POSTS_QUERY,
} from "./queries";
import type {
  Category,
  CategoryWithPosts,
  MatchDayItem,
  Post,
  PostCard,
  PublishedStandings,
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
  cacheLife("seconds");
  cacheTag("sanity");
  if (!isSanityConfigured) return fallback;
  return (await client.fetch<T>(query, params)) ?? fallback;
}

function parseStandingsRows(article: StandingsArticle): StandingsRow[] | null {
  const rows = (article.tableRows ?? []).flatMap((block) => {
    const text = (block.segments ?? []).filter((segment): segment is string => typeof segment === "string").join("").trim();
    const match = text.match(/^\s*(\d+)\.\s*(.+?)\s*[—–-]\s*(\d+)\s*(?:نقطة|نقاط)\s*$/u);
    if (!match) return [];

    const position = Number(match[1]);
    const team = match[2].trim();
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

export const getMatchDay = (date: string) =>
  sanityFetchLatest<MatchDayItem[]>(MATCH_DAY_QUERY, { date }, []);

export const getCategories = () => sanityFetch<Category[]>(CATEGORIES_QUERY, {}, []);

export const getLatestPosts = (limit = 12) =>
  sanityFetchLatest<PostCard[]>(LATEST_POSTS_QUERY, { limit }, []);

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
  };
};

export const searchPosts = (query: string) => {
  const normalizedQuery = query.trim().replace(/[?*]/g, " ").slice(0, 80);
  if (!normalizedQuery) return Promise.resolve([] as PostCard[]);
  return sanityFetch<PostCard[]>(SEARCH_POSTS_QUERY, { pattern: `*${normalizedQuery}*` }, []);
};

export const getCategoryWithPosts = (slug: string) =>
  sanityFetch<CategoryWithPosts | null>(CATEGORY_WITH_POSTS_QUERY, { slug }, null);

export const getPost = (slug: string) => sanityFetch<Post | null>(POST_QUERY, { slug }, null);

export const getPostSlugs = () => sanityFetch<{ slug: string }[]>(POST_SLUGS_QUERY, {}, []);

export const getCategorySlugs = () => sanityFetch<{ slug: string }[]>(CATEGORY_SLUGS_QUERY, {}, []);
