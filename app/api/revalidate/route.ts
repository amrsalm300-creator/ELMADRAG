import { revalidateTag } from "next/cache";
import { after, type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { absoluteUrl } from "@/lib/site";
import { pingPublishedUrl } from "@/lib/indexing";

// Sanity بيكلم الرابط ده (Webhook) كل ما مقال أو تصنيف يتنشر أو يتعدل.
// بعد ما الكاش بيتجدد، لو اللي اتنشر مقال، بنبلّغ محركات البحث بالرابط
// (Google Indexing API لو المفاتيح متظبطة، وIndexNow دايمًا) بعد ما الرد يخرج.
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ message: "SANITY_REVALIDATE_SECRET مش متظبط" }, { status: 500 });
  }

  const { isValidSignature, body } = await parseBody<{ _type?: string; slug?: { current?: string } | string }>(req, secret);
  if (!isValidSignature) {
    return NextResponse.json({ message: "توقيع غلط" }, { status: 401 });
  }

  revalidateTag("sanity", "max");

  const slug = typeof body?.slug === "string" ? body.slug : body?.slug?.current;
  if (body?._type === "post" && slug) {
    const url = absoluteUrl(`/articles/${encodeURIComponent(slug)}`);
    after(() => pingPublishedUrl(url));
  }

  return NextResponse.json({ revalidated: true });
}
