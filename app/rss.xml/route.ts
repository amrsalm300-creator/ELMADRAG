import { connection } from "next/server";
import { getLatestPosts } from "@/sanity/lib/fetch";
import { urlFor } from "@/sanity/lib/image";
import { SITE, SITE_URL } from "@/lib/site";

/*
 * RSS للمقالات: آخر ٣٠ مقال منشور، بالعنوان واللينك والتاريخ والوصف وصورة الغلاف.
 * بيتقرأ من Sanity في كل طلب، فأي مقال جديد بيظهر فيه من غير دبلوي.
 */

const esc = (value: string) =>
  value
    .replace(/&/gu, "&amp;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;")
    .replace(/"/gu, "&quot;")
    .replace(/'/gu, "&apos;");

const FEED_LIMIT = 30;

export async function GET() {
  // الخريطة بتتقرأ وقت الطلب: مقال جديد يظهر في الـfeed من غير دبلوي.
  await connection();
  const posts = await getLatestPosts(FEED_LIMIT);
  const items = posts.map((post) => {
    const link = `${SITE_URL}/articles/${encodeURIComponent(post.slug)}`;
    const image = post.mainImage?.asset ? urlFor(post.mainImage).width(1200).height(675).url() : undefined;
    const parts = [
      `<title>${esc(post.title)}</title>`,
      `<link>${esc(link)}</link>`,
      `<guid isPermaLink="true">${esc(link)}</guid>`,
      `<pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>`,
      post.excerpt ? `<description>${esc(post.excerpt)}</description>` : "",
      image ? `<enclosure url="${esc(image)}" type="image/jpeg"/>` : "",
      image ? `<media:content url="${esc(image)}" medium="image"/>` : "",
      post.category?.title ? `<category>${esc(post.category.title)}</category>` : "",
    ];
    return `<item>${parts.filter(Boolean).join("")}</item>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
<channel>
<title>${esc(SITE.name)}</title>
<link>${SITE_URL}</link>
<description>${esc("أخبار الكورة ومواعيد المباريات بتوقيت القاهرة والتقييمات والتحليلات.")}</description>
<language>ar</language>
<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      // المقالات بتظهر من غير دبلوي، فالكاش قصير.
      "cache-control": "public, max-age=0, s-maxage=600",
    },
  });
}
