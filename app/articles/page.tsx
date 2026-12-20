import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CategoryNav } from "@/components/Articles";
import { PostsPager, pageFromParam } from "@/components/PostsPager";
import { SectionTitle } from "@/components/ui";
import { getCategories, getPostsCount, getPostsPage } from "@/sanity/lib/fetch";

export const metadata: Metadata = pageMetadata({ title: "المقالات | المدرج", path: "/articles" });

const PAGE_SIZE = 24;

async function PublishedArticles({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  await connection();
  const total = await getPostsCount();
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = pageFromParam(pageParam, pageCount);
  const [categories, posts] = await Promise.all([
    getCategories(),
    getPostsPage((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  ]);
  return (
    <>
      <Link href="/articles/tomorrow-matches" className="block rounded-xl border border-line bg-surface-raised p-4 font-bold text-lime hover:bg-surface">مواعيد مباريات الغد بتوقيت القاهرة</Link>
      <nav aria-label="أقسام أخبار الكرة" className="flex flex-wrap gap-2 text-sm">
        <span aria-current="page" className="rounded-lg bg-lime px-3 py-1 font-bold text-on-lime">أخبار الكرة</span>
        <Link href="/analysis" className="rounded-lg border border-line px-3 py-1 font-bold text-ink-muted hover:text-lime">التحليل</Link>
      </nav>
      <SectionTitle>المقالات</SectionTitle>
      <p className="text-xs text-ink-muted">{new Intl.NumberFormat("ar-EG").format(total)} مقال منشور · صفحة {new Intl.NumberFormat("ar-EG").format(page)} من {new Intl.NumberFormat("ar-EG").format(pageCount)}</p>
      <CategoryNav categories={categories} />
      <PostsPager posts={posts} page={page} pageCount={pageCount} basePath="/articles" empty="لسه مفيش مقالات منشورة. ابدأ من لوحة التحكم على /studio" />
    </>
  );
}

export default function ArticlesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return (
    <>
      <SiteHeader active="/articles" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 pb-10">
        <Suspense
          fallback={
            <div aria-label="جاري تحميل المقالات" className="min-h-64 rounded-xl border border-line bg-surface-raised p-8 text-center text-ink-muted">
              بنحمّل المقالات...
            </div>
          }
        >
          <PublishedArticles searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
