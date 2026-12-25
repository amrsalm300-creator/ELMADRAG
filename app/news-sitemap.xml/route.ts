import { getLatestPosts } from "@/sanity/lib/fetch";
import { SITE, SITE_URL } from "@/lib/site";

/*
 * خريطة أخبار جوجل: آخر ٤٨ ساعة بس، بحد أقصى ١٠٠٠ رابط، بالتاريخ واللغة اللي
 * جوجل نيوز بيطلبها. المقالات بتتقرأ من Sanity في كل طلب، فأي نشر جديد بيدخلها
 * على طول من غير دبلوي.
 */

const esc = (value: string) =>
  value.replace(/&/gu, "&amp;").replace(/</gu, "&lt;").replace(/>/gu, "&gt;").replace(/"/gu, "&quot;").replace(/'/gu, "&apos;");

const HOURS = 48;
const MAX_ITEMS = 1000;

export async function GET() {
  const posts = await getLatestPosts(MAX_ITEMS);
  const since = Date.now() - HOURS * 60 * 60 * 1000;
  const recent = posts.filter((post) => new Date(post.publishedAt).getTime() >= since).slice(0, MAX_ITEMS);
  const items = recent.map((post) => {
    const link = `${SITE_URL}/articles/${encodeURIComponent(post.slug)}`;
    return `<url><loc>${esc(link)}</loc><news:news><news:publication><news:name>${esc(SITE.name)}</news:name><news:language>ar</news:language></news:publication><news:publication_date>${new Date(post.publishedAt).toISOString()}</news:publication_date><news:title>${esc(post.title)}</news:title></news:news></url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${items.join("")}</urlset>`;
  return new Response(xml, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=600" },
  });
}
