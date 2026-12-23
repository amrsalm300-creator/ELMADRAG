import { leagueDefs } from "@/lib/leagues";
import { classifyPost, kindLabel } from "@/lib/taxonomy";
import { SITE_URL } from "@/lib/site";
import { getLatestPosts } from "@/sanity/lib/fetch";

/*
 * llms.txt: ملخص للموقع بصيغة Markdown لأدوات الذكاء الاصطناعي (https://llmstxt.org).
 * الأقسام ثابتة، وآخر المقالات بتتسحب من Sanity في كل طلب (مع كاش ساعة على الـ CDN).
 */

const LATEST_COUNT = 30;

const link = (title: string, path: string, note?: string) => `- [${title}](${SITE_URL}${path})${note ? `: ${note}` : ""}`;

/** الأقواس المربعة في العنوان بتكسر صيغة الرابط في Markdown. */
const clean = (value: string) => value.replace(/[[\]]/gu, "").replace(/\s+/gu, " ").trim();

export async function GET() {
  const posts = await getLatestPosts(LATEST_COUNT);

  const body = [
    "# المدرج (ElMadrag)",
    "",
    "> موقع رياضي عربي من مصر لأخبار كرة القدم، ومواعيد المباريات ونتائجها بتوقيت القاهرة، وتقييمات اللاعبين، والتحليلات، وجداول ترتيب الدوريات، مع ذكر مصدر كل رقم.",
    "",
    "المحتوى مكتوب بالعربي (عامية مصرية قريبة من الفصحى). كل المواعيد بتوقيت القاهرة. جداول الترتيب مكتوب جنبها المصدر وتاريخ آخر تحديث. التقييمات رأي تحريري بطريقة حساب منشورة.",
    "",
    "## الأقسام الرئيسية",
    "",
    link("أخبار الكرة", "/articles", "كل أخبار كرة القدم، وفيها فلاتر للأخبار والتقييمات والدوريات والتحليل"),
    link("المباريات", "/matches", "مواعيد ونتائج كل يوم بتوقيت القاهرة، والقنوات الناقلة، ومعاينات المباريات"),
    link("الدوريات", "/leagues", "صفحة لكل دوري فيها مقالاته ومبارياته"),
    link("التقييمات", "/ratings", "تقييمات أداء اللاعبين والفرق بعد المباريات"),
    link("طريقة التقييم", "/ratings/method", "إزاي بتتحسب تقييمات اللاعبين"),
    link("التحليل", "/analysis", "مقالات التحليل الفني"),
    link("ألعاب أخرى", "/other-sports", "التنس وكرة السلة واليد والطائرة وباقي الرياضات"),
    "",
    "## الدوريات",
    "",
    ...leagueDefs.map((league) => link(league.label, `/leagues/${encodeURIComponent(league.slug)}`)),
    "",
    "## أحدث المقالات",
    "",
    ...(posts.length
      ? posts.map((post) => link(clean(post.title), `/articles/${encodeURIComponent(post.slug)}`, kindLabel(classifyPost(post))))
      : ["- لسه مفيش مقالات منشورة."]),
    "",
    "## عن الموقع",
    "",
    link("من نحن", "/about", "مين إحنا ومبادئنا التحريرية ومصادر البيانات"),
    link("التواصل", "/contact"),
    link("سياسة الخصوصية", "/privacy"),
    link("شروط الاستخدام", "/terms", "تشمل شروط نقل المحتوى واستخدامه"),
    link("خريطة الموقع", "/sitemap.xml", "كل روابط الموقع"),
    "",
  ].join("\n");

  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=3600" } });
}
