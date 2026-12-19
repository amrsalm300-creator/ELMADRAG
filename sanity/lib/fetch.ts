import { cacheLife, cacheTag } from "next/cache";
import { client } from "./client";
import { isSanityConfigured } from "../env";
import {
  CATEGORIES_QUERY,
  CATEGORY_SLUGS_QUERY,
  CATEGORY_WITH_POSTS_QUERY,
  LATEST_POSTS_QUERY,
  POST_QUERY,
  POST_SLUGS_QUERY,
  SEARCH_POSTS_QUERY,
} from "./queries";
import type { Category, CategoryWithPosts, Post, PostCard } from "./types";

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

export const getCategories = () => sanityFetch<Category[]>(CATEGORIES_QUERY, {}, []);

export const getLatestPosts = (limit = 12) =>
  sanityFetchLatest<PostCard[]>(LATEST_POSTS_QUERY, { limit }, []);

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
