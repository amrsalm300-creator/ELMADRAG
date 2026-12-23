import { arabicSlug } from "@/lib/match-day";
import { leagueDefs } from "@/lib/leagues";
import { getSitemapData } from "@/sanity/lib/fetch";
import { SITE_URL } from "@/lib/site";

/*
 * خريطة الموقع لمحركات البحث، بتتبني من Sanity في كل طلب (مع كاش ساعة على الـ CDN):
 * المقالات المنشورة، معاينات المباريات، المباريات، الفرق، اللاعيبة، والتصنيفات.
 * الروابط هنا لازم تبقى نفس الرابط الأساسي (canonical) للصفحة بالظبط، ومن غير روابط بتحوّل لصفحة تانية.
 */

const xmlEscape = (value: string) =>
  value.replace(/&/gu, "&amp;").replace(/</gu, "&lt;").replace(/>/gu, "&gt;").replace(/"/gu, "&quot;").replace(/'/gu, "&apos;");

function url(path: string, lastmod?: string, priority = "0.6", changefreq = "daily") {
  const entry = [`<loc>${xmlEscape(`${SITE_URL}${path}`)}</loc>`];
  if (lastmod) entry.push(`<lastmod>${lastmod.slice(0, 10)}</lastmod>`);
  entry.push(`<changefreq>${changefreq}</changefreq>`, `<priority>${priority}</priority>`);
  return `<url>${entry.join("")}</url>`;
}

/** الصفحات الثابتة. مش فيها /transfers (بيحوّل لـ /articles) ولا /search (noindex) ولا /videos (فاضية). */
const STATIC_PATHS: [string, string, string][] = [
  ["/", "1.0", "hourly"],
  ["/articles", "0.9", "hourly"],
  ["/matches", "0.9", "hourly"],
  ["/analysis", "0.8", "daily"],
  ["/leagues", "0.8", "daily"],
  ["/other-sports", "0.7", "daily"],
  ["/ratings", "0.8", "daily"],
  ["/ratings/players", "0.7", "daily"],
  ["/ratings/players/directory", "0.6", "weekly"],
  ["/ratings/teams", "0.7", "daily"],
  ["/ratings/method", "0.5", "monthly"],
  ["/statistics", "0.4", "weekly"],
  ["/about", "0.4", "monthly"],
  ["/contact", "0.4", "monthly"],
  ["/privacy", "0.3", "yearly"],
  ["/terms", "0.3", "yearly"],
];

export async function GET() {
  const data = await getSitemapData();
  const seen = new Set<string>();
  const entries: string[] = [];
  const add = (path: string, lastmod?: string, priority?: string, changefreq?: string) => {
    if (seen.has(path)) return;
    seen.add(path);
    entries.push(url(path, lastmod, priority, changefreq));
  };

  for (const [path, priority, changefreq] of STATIC_PATHS) add(path, undefined, priority, changefreq);
  for (const league of leagueDefs) add(`/leagues/${encodeURIComponent(league.slug)}`, undefined, "0.7", "daily");
  for (const post of data.posts) add(`/articles/${encodeURIComponent(post.slug)}`, post._updatedAt, "0.7", "weekly");
  for (const preview of data.previews) add(`/matches/${encodeURIComponent(preview.id)}/preview`, preview._updatedAt, "0.7", "daily");
  for (const matchId of data.matches) if (matchId) add(`/matches/${encodeURIComponent(matchId)}`, undefined, "0.4", "daily");
  for (const team of data.teams) {
    const slug = arabicSlug(team ?? "");
    if (slug) add(`/teams/${encodeURIComponent(slug)}`, undefined, "0.5", "weekly");
  }
  // صفحة اللاعب من غير ?season بتعرض الموسم الحالي، وده نفس الرابط الأساسي بتاعها.
  for (const playerId of data.players) if (playerId) add(`/players/${encodeURIComponent(playerId)}`, undefined, "0.4", "weekly");
  for (const category of data.categories) add(`/category/${encodeURIComponent(category.slug)}`, undefined, "0.5", "weekly");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join("")}</urlset>`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=3600" } });
}
