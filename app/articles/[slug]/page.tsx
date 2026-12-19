import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ArticleGrid, ArticleView } from "@/components/Articles";
import { SectionTitle } from "@/components/ui";
import { getPost } from "@/sanity/lib/fetch";
import { urlFor } from "@/sanity/lib/image";

/**
 * مفيش generateStaticParams هنا بقصد: المقال اللي بيتنشر في Sanity لازم يفتح على طول
 * من غير ما نعمل deploy جديد. الكاش شغال على مستوى الطلب نفسه (use cache في sanity/lib/fetch).
 */
export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "المدرج" };
  return {
    title: `${post.title} | المدرج`,
    description: post.excerpt,
    openGraph: post.mainImage?.asset
      ? { images: [urlFor(post.mainImage).width(1200).height(630).url()] }
      : undefined,
  };
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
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
