import { createClient } from "next-sanity";
import { type NextRequest, NextResponse } from "next/server";
import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";

/** معرّفات Sanity العادية بس، ومن غير نقط: المسودات (drafts.) والمسارات الخاصة مرفوضة. */
const POST_ID = /^[A-Za-z0-9_-]{1,128}$/;

/**
 * بيزوّد عدّاد مشاهدات المقال بواحد. صفحة المقال بتكلمه مرة واحدة في الجلسة.
 * محتاج SANITY_API_TOKEN بصلاحية كتابة (Editor)، ولو مش موجود بيرجع من غير ما يعد.
 */
export async function POST(req: NextRequest) {
  const token = process.env.SANITY_API_TOKEN;
  if (!isSanityConfigured || !token) return NextResponse.json({ counted: false }, { status: 503 });

  const body = (await req.json().catch(() => null)) as { postId?: unknown } | null;
  const postId = typeof body?.postId === "string" ? body.postId : "";
  if (!POST_ID.test(postId)) return NextResponse.json({ counted: false }, { status: 400 });

  const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: "published" });
  // ما نعدّش لمعرّف مش لمقال منشور، علشان محدش يملّى الداتا بعدادات وهمية.
  const exists = await client.fetch<boolean>(`defined(*[_type == "post" && _id == $postId && publishedAt <= now()][0]._id)`, { postId });
  if (!exists) return NextResponse.json({ counted: false }, { status: 404 });

  const id = `postViews-${postId}`;
  await client
    .transaction()
    .createIfNotExists({ _id: id, _type: "postViews", post: { _type: "reference", _ref: postId, _weak: true }, count: 0 })
    .patch(id, (patch) => patch.inc({ count: 1 }))
    .commit({ visibility: "async" });

  return NextResponse.json({ counted: true });
}
