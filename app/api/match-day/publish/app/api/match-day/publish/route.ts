import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";
import batch from "@/content/posts.json";

/**
 * نشر دفعة المقالات المكتوبة في content/posts.json.
 *
 * المقالات بتتكتب وتتراجع في الريبو الأول (سطر لكل مقال + مصدره)، وبعدين
 * الرابط ده بينشرها لـSanity بنفس معرّف ثابت لكل slug، فإعادة التشغيل
 * بتحدّث نفس المقال مش بتعمل نسخة تانية.
 *
 * مفيش أي محتوى بييجي من الريكوست نفسه: اللي في الريبو بس هو اللي بيتنشر.
 */

export const maxDuration = 60;

type BatchPost = {
  slug: string;
  title: string;
  section?: string;
  footballType?: string;
  league?: string;
  team?: string;
  excerpt?: string;
  publishedAt?: string;
  author?: string;
  body?: string[];
};

function portableText(paragraphs: string[]) {
  return paragraphs.map((text) => ({
    _type: "block",
    _key: undefined,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", marks: [], text }],
  }));
}

export async function GET() {
  const token = process.env.SANITY_API_TOKEN;
  if (!isSanityConfigured || !token) {
    return NextResponse.json({ published: false, reason: "sanity-env-missing" }, { status: 503 });
  }

  const posts = (batch as BatchPost[]).filter((post) => post.slug && post.title);
  if (posts.length === 0) {
    return NextResponse.json({ published: false, reason: "empty-batch" }, { status: 400 });
  }

  const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: "published" });
  const now = new Date().toISOString();

  const mutations = posts.map((post) => ({
    createOrReplace: {
      _id: `post-${post.slug}`,
      _type: "post",
      title: post.title,
      slug: { _type: "slug", current: post.slug },
      section: post.section ?? "football",
      ...(post.footballType ? { footballType: post.footballType } : {}),
      ...(post.league ? { league: post.league } : {}),
      ...(post.team ? { team: post.team } : {}),
      ...(post.excerpt ? { excerpt: post.excerpt } : {}),
      ...(post.author ? { author: post.author } : {}),
      publishedAt: post.publishedAt ?? now,
      body: portableText(post.body ?? []),
    },
  }));

  await client.mutate(mutations as never);
  revalidateTag("sanity", "max");

  return NextResponse.json({
    published: true,
    count: posts.length,
    slugs: posts.map((post) => post.slug),
  });
}
