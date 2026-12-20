import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ArticleGrid, ArticleView } from "@/components/Articles";
import { SectionTitle } from "@/components/ui";
import { getPost, getPostSlugs } from "@/sanity/lib/fetch";
import { urlFor } from "@/sanity/lib/image";

const PLACEHOLDER = "__placeholder__";

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.length > 0 ? slugs : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = slug === PLACEHOLDER ? null : await getPost(slug);
  if (!post) return { title: "المدرج", robots: { index: false, follow: true } };
  return pageMetadata({
    title: `${post.title} | المدرج`,
    description: post.excerpt,
    path: `/articles/${encodeURIComponent(slug)}`,
    type: "article",
    image: post.mainImage?.asset ? urlFor(post.mainImage).width(1200).height(630).url() : undefined,
  });
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();

  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <>
      <SiteHeader active="/articles" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-10 px-4 pb-10">
        <ArticleView post={post} />
        {post.related.length > 0 && (
          <section className="space-y-4">
            <SectionTitle>مقالات في نفس التصنيف</SectionTitle>
            <ArticleGrid posts={post.related} empty="" />
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
