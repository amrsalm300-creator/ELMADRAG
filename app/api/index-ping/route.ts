import { type NextRequest, NextResponse } from "next/server";
import { absoluteUrl } from "@/lib/site";
import { pingPublishedUrl } from "@/lib/indexing";

/*
 * بلاغ يدوي لمحركات البحث عن رابط اتنشر.
 * POST /api/index-ping  {"slug": "coventry-city-chelsea-2026-12-27"}
 *   أو {"url": "https://elmadrag.com/articles/..."}
 * الهيدر x-ping-secret لازم يطابق INDEX_PING_SECRET أو SANITY_REVALIDATE_SECRET.
 * بيستخدمه سكريبت النشر (scripts/publish-match-article.mjs) أو أي بلاغ يدوي.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.INDEX_PING_SECRET ?? process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ message: "مفيش سر متظبط للبلاغ" }, { status: 500 });
  if (req.headers.get("x-ping-secret") !== secret) {
    return NextResponse.json({ message: "سر غلط" }, { status: 401 });
  }

  const payload = (await req.json().catch(() => ({}))) as { slug?: string; url?: string };
  const url = payload.url
    ? payload.url
    : payload.slug
      ? absoluteUrl(`/articles/${encodeURIComponent(payload.slug)}`)
      : "";
  if (!url.startsWith(absoluteUrl("/"))) {
    return NextResponse.json({ message: "الرابط لازم يكون على الدومين" }, { status: 400 });
  }

  const results = await pingPublishedUrl(url);
  return NextResponse.json({ url, results });
}
