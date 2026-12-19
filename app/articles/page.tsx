import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ArticleGrid, CategoryNav } from "@/components/Articles";
import { SectionTitle } from "@/components/ui";
import { getCategories, getLatestPosts } from "@/sanity/lib/fetch";

export const metadata: Metadata = { title: "المقالات | المدرج" };

async function PublishedArticles() {
  const [categories, posts] = await Promise.all([getCategories(), getLatestPosts(24)]);
  return (
    <>
      <Link href="/articles/tomorrow-matches" className="block rounded-xl border border-line bg-surface-raised p-4 font-bold text-lime hover:bg-surface">مواعيد مباريات الغد بتوقيت القاهرة</Link>
      <SectionTitle>المقالات</SectionTitle>
      <CategoryNav categories={categories} />
      <ArticleGrid posts={posts} empty="لسه مفيش مقالات منشورة. ابدأ من لوحة التحكم على /studio" />
    </>
  );
}

export default function ArticlesPage() {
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
          <PublishedArticles />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
