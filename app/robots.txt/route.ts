import { SITE_URL } from "@/lib/site";

/*
 * روبوتات أدوات تحليل الروابط: بتلف على آلاف صفحات اللاعبين ومابتجيبش زوار ولا بتأثر على
 * الترتيب في جوجل. MJ12bot لوحده كان أكتر من نص طلبات صفحات اللاعبين (قياس ١ يناير ٢٠٢٧).
 */
const BLOCKED_BOTS = ["MJ12bot", "AhrefsBot", "SemrushBot", "DotBot", "BLEXBot", "DataForSeoBot", "PetalBot"];

export function GET() {
  const body = [
    ...BLOCKED_BOTS.map((bot) => `User-agent: ${bot}`),
    "Disallow: /",
    "",
    "User-agent: *",
    "Allow: /",
    "Disallow: /studio",
    "Disallow: /api/",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    `Sitemap: ${SITE_URL}/news-sitemap.xml`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=3600" } });
}
