import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

// Sanity بيكلم الرابط ده (Webhook) كل ما مقال أو تصنيف يتنشر أو يتعدل.
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ message: "SANITY_REVALIDATE_SECRET مش متظبط" }, { status: 500 });
  }

  const { isValidSignature } = await parseBody(req, secret);
  if (!isValidSignature) {
    return NextResponse.json({ message: "توقيع غلط" }, { status: 401 });
  }

  revalidateTag("sanity", "max");
  return NextResponse.json({ revalidated: true });
}
