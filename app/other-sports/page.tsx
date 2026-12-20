import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { ArticleCard } from "@/components/Articles";
import { otherSports } from "@/lib/sample-data";
import { getLatestPosts } from "@/sanity/lib/fetch";

export const metadata: Metadata = pageMetadata({ title: "ألعاب أخرى | المدرج", description: "مقالات وأخبار التنس وكرة اليد والطائرة والسلة وغيرها.", path: "/other-sports" });

async function OtherSportsContents() {
  await connection();
  const posts = await getLatestPosts(100);
  return <div className="space-y-4">
    <p>كل رياضة ليها صفحة مقالات زي الكورة بالظبط: آخر الأخبار والتحليلات، من غير تصنيفات ولا جداول فاضية.</p>
    <div className="space-y-5">
      {otherSports.map((sport) => {
        const sportPosts = posts.filter((post) => post.category?.slug === sport.slug);
        return <section key={sport.slug} className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl text-lime"><Link href={`/other-sports/${sport.slug}`} className="hover:underline">{sport.label}</Link></h2>
            <Link href={`/other-sports/${sport.slug}`} className="text-sm font-bold text-lime hover:underline">كل مقالات {sport.label}</Link>
          </div>
          {sportPosts.length
            ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{sportPosts.slice(0, 3).map((post) => <ArticleCard key={post._id} post={post} />)}</div>
            : <p className="rounded-lg border border-dashed border-line px-4 py-3 text-sm">لسه مفيش مقالات منشورة في {sport.label}.</p>}
        </section>;
      })}
    </div>
  </div>;
}

export default function OtherSportsPage() {
  return <ContentPage title="ألعاب أخرى" active="/other-sports">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل المقالات...</p>}><OtherSportsContents /></Suspense>
  </ContentPage>;
}
