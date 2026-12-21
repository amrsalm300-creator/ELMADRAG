import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PostsPager, pageFromParam } from "@/components/PostsPager";
import { SectionTitle } from "@/components/ui";
import { getPostsCount, getPostsPage } from "@/sanity/lib/fetch";

export const metadata: Metadata = pageMetadata({ title: "التحليل | المدرج", description: "تحليل المباريات: قراءة في أداء الفرق واللاعبين بعد كل مباراة.", path: "/analysis" });

const PAGE_SIZE = 24;

async function AnalysisList({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  await connection();
  const ANALYSIS_CATEGORIES = ["matches", "analysis"];
  const total = await getPostsCount(ANALYSIS_CATEGORIES);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = pageFromParam(pageParam, pageCount);
  const posts = await getPostsPage((page - 1) * PAGE_SIZE, page * PAGE_SIZE, ANALYSIS_CATEGORIES);
  const format = new Intl.NumberFormat("ar-EG");
  return <>
    <SectionTitle>التحليل</SectionTitle>
    <p className="text-sm text-ink-muted">تحليل المباريات: قراءة في أداء الفريقين واللاعبين بعد صافرة النهاية، بمصدر لكل رقم.</p>
    <p className="text-xs text-ink-muted">{format.format(total)} تحليل منشور · صفحة {format.format(page)} من {format.format(pageCount)}</p>
    <PostsPager posts={posts} page={page} pageCount={pageCount} basePath="/analysis" empty="لسه مفيش تحليلات منشورة." />
  </>;
}

export default function AnalysisPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return <>
    <SiteHeader active="/analysis" />
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 pb-10">
      <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل التحليلات...</p>}>
        <AnalysisList searchParams={searchParams} />
      </Suspense>
    </main>
    <SiteFooter />
  </>;
}
