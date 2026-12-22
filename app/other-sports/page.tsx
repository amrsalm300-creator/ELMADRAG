import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { ArticleCard } from "@/components/Articles";
import { gridForCount, isFootballCategory, OTHER_SPORTS_HREF, OTHER_SPORTS_TITLE } from "@/lib/taxonomy";
import { getLatestPosts } from "@/sanity/lib/fetch";

export const metadata: Metadata = pageMetadata({ title: "ألعاب أخرى | المدرج", description: "مقالات وأخبار التنس وكرة اليد والطائرة والسلة وغيرها.", path: "/other-sports" });

async function OtherSportsContents() {
  await connection();
  const posts = await getLatestPosts(100);
  // قسم واحد لكل الرياضات غير الكورة: مفيش عنوان لكل رياضة، ومفيش شبكة فاضية.
  const other = posts.filter((post) => post.category && !isFootballCategory(post.category.slug));
  return <div className="space-y-4">
    <p>كل الرياضات غير كرة القدم في مكان واحد: التنس وكرة السلة واليد والطائرة وغيرها.</p>
    {other.length
      ? <div className={gridForCount(other.length > 3 ? 3 : other.length)}>
          {other.map((post) => <ArticleCard key={post._id} post={post} tag={{ title: OTHER_SPORTS_TITLE, href: OTHER_SPORTS_HREF }} wide={other.length === 1} />)}
        </div>
      : <p className="rounded-xl border border-dashed border-line bg-surface-raised px-4 py-6 text-center text-sm text-ink-muted">لسه مفيش مقالات منشورة في ألعاب أخرى.</p>}
  </div>;
}

export default function OtherSportsPage() {
  return <ContentPage title="ألعاب أخرى" active="/other-sports">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل المقالات...</p>}><OtherSportsContents /></Suspense>
  </ContentPage>;
}
