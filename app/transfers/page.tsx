import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PostsPager, pageFromParam } from "@/components/PostsPager";
import { SectionTitle } from "@/components/ui";
import { getPostsCount, getPostsPage } from "@/sanity/lib/fetch";

export const metadata: Metadata = pageMetadata({ title: "الانتقالات | المدرج", description: "أخبار انتقالات اللاعبين: مفاوضات الأندية والصفقات المرتقبة، بمصدر لكل خبر.", path: "/transfers" });

const PAGE_SIZE = 24;

async function TransferList({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  await connection();
  const total = await getPostsCount("transfers");
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = pageFromParam(pageParam, pageCount);
  const posts = await getPostsPage((page - 1) * PAGE_SIZE, page * PAGE_SIZE, "transfers");
  const format = new Intl.NumberFormat("ar-EG");
  return <>
    <SectionTitle>الانتقالات</SectionTitle>
    <p className="text-sm text-ink-muted">أخبار الانتقالات: مفاوضات جارية، وصفقات مرتقبة، وردود الأندية. كل خبر بمصدره المذكور داخل المقال.</p>
    <p className="text-xs text-ink-muted">{format.format(total)} خبر انتقال منشور · صفحة {format.format(page)} من {format.format(pageCount)}</p>
    <PostsPager posts={posts} page={page} pageCount={pageCount} basePath="/transfers" empty="لسه مفيش أخبار انتقالات منشورة في القسم ده." />
  </>;
}

export default function TransfersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return <>
    <SiteHeader active="/transfers" />
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 pb-10">
      <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل أخبار الانتقالات...</p>}>
        <TransferList searchParams={searchParams} />
      </Suspense>
    </main>
    <SiteFooter />
  </>;
}
