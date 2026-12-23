import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ArticleGrid, CategoryNav } from "@/components/Articles";
import { SectionTitle } from "@/components/ui";
import { getCategories, getCategorySlugs, getCategoryWithPosts } from "@/sanity/lib/fetch";

const PLACEHOLDER = "__placeholder__";

export async function generateStaticParams() {
  const slugs = await getCategorySlugs();
  return slugs.length > 0 ? slugs : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = slug === PLACEHOLDER ? null : await getCategoryWithPosts(slug);
  return category
    ? pageMetadata({ title: `${category.title} | المدرج`, description: category.description, path: `/category/${encodeURIComponent(slug)}` })
    : { title: "المدرج", robots: { index: false, follow: true } };
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();

  const [category, categories] = await Promise.all([getCategoryWithPosts(slug), getCategories()]);
  if (!category) notFound();

  return (
    <>
      <SiteHeader active="/articles" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 pb-10">
        <div>
          <SectionTitle as="h1">{category.title}</SectionTitle>
          {category.description && <p className="mt-2 text-ink-muted">{category.description}</p>}
        </div>
        <CategoryNav categories={categories} active={category.slug} />
        <ArticleGrid posts={category.posts} empty="لسه مفيش مقالات في التصنيف ده." />
      </main>
      <SiteFooter />
    </>
  );
}
