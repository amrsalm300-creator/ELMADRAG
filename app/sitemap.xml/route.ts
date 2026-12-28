import { arabicSlug } from "@/lib/match-day";
import { leagueDefs, postsByLeague } from "@/lib/leagues";
import { getLatestPosts, getPublishedPreviews, getRecentFormMatches, getSeasonPlayerRatings, getSitemapData } from "@/sanity/lib/fetch";
import { SITE_URL } from "@/lib/site";
import { AUTHORS, authorForPost, authorPath } from "@/lib/authors";
import { teamHasRealContent } from "@/lib/seo-indexing";

/*
 * خريطة الموقع لمحركات البحث، بتتبني من Sanity في كل طلب (مع كاش ساعة على الـ CDN):
 * المقالات المنشورة، معاينات المباريات، المباريات، والتصنيفات والكتّاب.
 * الروابط هنا لازم تبقى نفس الرابط الأساسي (canonical) للصفحة بالظبط، ومن غير روابط بتحوّل لصفحة تانية.
 *
 * كل رابط ليه lastmod حقيقي من البيانات: آخر تعديل في الصفحة أو في المحتوى اللي بتعرضه.
 * الروابط اللي مش من مقال أو معاينة بتاخد آخر تعديل في المحتوى كله، لأنها صفحات بتعرض المحتوى ده.
 */

const xmlEscape = (value: string) =>
  value.replace(/&/gu, "&amp;").replace(/</gu, "&lt;").replace(/>/gu, "&gt;").replace(/"/gu, "&quot;").replace(/'/gu, "&apos;");

function url(path: string, lastmod?: string, priority = "0.6", changefreq = "daily") {
  const entry = [`<loc>${xmlEscape(`${SITE_URL}${path}`)}</loc>`];
  if (lastmod) entry.push(`<lastmod>${lastmod.slice(0, 10)}</lastmod>`);
  entry.push(`<changefreq>${changefreq}</changefreq>`, `<priority>${priority}</priority>`);
  return `<url>${entry.join("")}</url>`;
}

/** أحدث تاريخ في قائمة، أو undefined لو كلها فاضية. */
const newest = (values: (string | undefined)[]) =>
  values.filter((value): value is string => Boolean(value)).sort().at(-1);

/** الصفحات الثابتة. مش فيها /transfers (بيحوّل لـ /articles) ولا /search (noindex) ولا /videos (فاضية)، و/statistics بتتضاف تحت لو فيها بيانات. */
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
  ["/about", "0.4", "monthly"],
  ["/contact", "0.4", "monthly"],
  ["/privacy", "0.3", "yearly"],
  ["/terms", "0.3", "yearly"],
];

export async function GET() {
  const [data, latest, recent, previews, seasonRatings] = await Promise.all([getSitemapData(), getLatestPosts(100), getRecentFormMatches(), getPublishedPreviews(30), getSeasonPlayerRatings()]);
  // صفحة الدوري اللي مفيهاش ولا مقال ولا معاينة صفحة فاضية، فمش بنقدّمها لجوجل لحد ما يبقى فيها محتوى.
  const grouped = postsByLeague(latest, recent.matches);
  const leaguesWithContent = leagueDefs.filter((league) => (grouped.get(league.slug)?.length ?? 0) > 0 || previews.some((match) => league.competitions.includes(match.competition)));
  // آخر تعديل في أي محتوى منشور: lastmod للصفحات اللي بتعرض المحتوى ده من غير ما يكون ليها سجل تعديل لوحدها.
  const contentLastmod = newest([...data.posts.map((post) => post._updatedAt), ...data.previews.map((preview) => preview._updatedAt)]);
  const previewLastmod = new Map(data.previews.map((preview) => [preview.id, preview._updatedAt]));
  const seen = new Set<string>();
  const entries: string[] = [];
  const add = (path: string, lastmod?: string, priority?: string, changefreq?: string) => {
    if (seen.has(path)) return;
    seen.add(path);
    entries.push(url(path, lastmod, priority, changefreq));
  };

  for (const [path, priority, changefreq] of STATIC_PATHS) add(path, contentLastmod, priority, changefreq);
  // الإحصائيات بتبقى صفحة فاضية لحد ما يتنشر تقييمات موسم.
  if (seasonRatings.length) add("/statistics", contentLastmod, "0.4", "weekly");
  for (const league of leaguesWithContent) add(`/leagues/${encodeURIComponent(league.slug)}`, contentLastmod, "0.7", "daily");
  for (const post of data.posts) add(`/articles/${encodeURIComponent(post.slug)}`, post._updatedAt, "0.7", "weekly");
  for (const preview of data.previews) add(`/matches/${encodeURIComponent(preview.id)}/preview`, preview._updatedAt, "0.7", "daily");
  // صفحة المباراة بتتفهرس بس لو فيها معاينة منشورة (محتوى مكتوب). الباقي noindex ومش هنا.
  const previewIds = new Set(data.previews.map((preview) => preview.id).filter((id): id is string => Boolean(id)));
  for (const matchId of data.matches) if (matchId && previewIds.has(matchId)) add(`/matches/${encodeURIComponent(matchId)}`, previewLastmod.get(matchId), "0.4", "daily");
  // صفحات الفرق لسه من غير نص مكتوب عن الفريق، فمش بتتفهرس ومش بتدخل الخريطة.
  // الشرط في lib/seo-indexing.ts (teamHasRealContent) — لما يبقى للفريق نص بترجع تظهر هنا.
  if (teamHasRealContent()) for (const team of data.teams) {
    const slug = arabicSlug(team ?? "");
    if (slug) add(`/teams/${encodeURIComponent(slug)}`, contentLastmod, "0.5", "weekly");
  }
  // صفحات اللاعيبة كلها جدول إحصاءات من غير نص مكتوب، فمش بتتفهرس ومش بتتدخل الخريطة
  // لحد ما يبقى للاعب نص (سيرة أو تحليل). الشرط في lib/seo-indexing.ts.
  // صفحات الكتّاب: كل كاتب ليه صفحة فيها مقالاته، وبتدخل الخريطة بس لو ليها مقالات.
  for (const author of AUTHORS) {
    const byAuthor = latest.filter((post) => authorForPost(post).slug === author.slug);
    if (byAuthor.length) add(authorPath(author), newest(byAuthor.map((post) => post._updatedAt)), "0.4", "monthly");
  }
  for (const category of data.categories) add(`/category/${encodeURIComponent(category.slug)}`, contentLastmod, "0.5", "weekly");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join("")}</urlset>`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=3600" } });
}
