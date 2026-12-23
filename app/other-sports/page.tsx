import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import { ContentPage } from "@/components/ContentPage";
import { KindArticles } from "@/components/KindArticles";

export const metadata: Metadata = pageMetadata({ title: "ألعاب أخرى | المدرج", description: "أخبار التنس وكرة اليد والطائرة والسلة وكل الرياضات غير الكرة.", path: "/other-sports" });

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
