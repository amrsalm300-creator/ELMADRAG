import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ArticleGrid, CategoryNav } from "@/components/Articles";
import { SectionTitle } from "@/components/ui";
import { getCategories, getLatestPosts } from "@/sanity/lib/fetch";

export const metadata: Metadata = { title: "المقالات | المدرج" };

export default async function ArticlesPage() {
  const [categories, posts] = await Promise.all([getCategories(), getLatestPosts(24)]);
  return (
    <>
      <SiteHeader active="/articles" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 pb-10">
        <SectionTitle>المقالات</SectionTitle>
        <CategoryNav categories={categories} />
        <ArticleGrid posts={posts} empty="لسه مفيش مقالات منشورة. ابدأ من لوحة التحكم على /studio" />
      </main>
      <SiteFooter />
    </>
  );
}
