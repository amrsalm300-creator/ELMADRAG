import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import { ContentPage } from "@/components/ContentPage";
import { KindArticles } from "@/components/KindArticles";
import { listingMeta, POST_POOL } from "@/lib/listings";
import { filterByKind } from "@/lib/taxonomy";
import { getLatestPosts } from "@/sanity/lib/fetch";

const TITLE = "ألعاب أخرى | المدرج";
const DESCRIPTION = "أخبار التنس وكرة اليد والطائرة والسلة وكل الرياضات غير الكرة.";

/** نفس قاعدة القوائم: صفحة بعد آخر صفحة أو قائمة فاضية = noindex,follow، والباقي canonical لنفسه. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ page?: string }> }): Promise<Metadata> {
  const { page: pageParam } = await searchParams;
  const posts = filterByKind(await getLatestPosts(POST_POOL), { section: "other" });
  const listing = listingMeta({ basePath: "/other-sports", pageParam, count: posts.length });
  return pageMetadata({ title: TITLE, description: DESCRIPTION, path: listing.path, noindex: listing.noindex });
}

/** الألعاب الأخرى من غير تصنيفات جوّاها: كل مقالاتها في قائمة واحدة، الأحدث الأول. */
async function OtherSportsContents({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page } = await searchParams;
  await connection();
  return <div className="space-y-4">
    <p>أخبار التنس وكرة اليد والطائرة والسلة وكل الرياضات غير الكرة.</p>
    <KindArticles filter={{ section: "other" }} page={page} basePath="/other-sports" empty="لسه مفيش مقالات منشورة في الألعاب الأخرى." />
  </div>;
}

export default function OtherSportsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return <ContentPage title="ألعاب أخرى" active="/other-sports">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل المقالات...</p>}><OtherSportsContents searchParams={searchParams} /></Suspense>
  </ContentPage>;
}
