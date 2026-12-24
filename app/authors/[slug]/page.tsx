import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ArticleGrid } from "@/components/Articles";
import { JsonLd } from "@/components/JsonLd";
import { AUTHORS, authorBySlug, authorForPost, authorPath, type Author } from "@/lib/authors";
import { getLatestPosts } from "@/sanity/lib/fetch";

export function generateStaticParams() {
  return AUTHORS.map((author) => ({ slug: author.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const author = authorBySlug(slug);
  if (!author) return pageMetadata({ title: "الكاتب | المدرج", path: `/authors/${encodeURIComponent(slug)}`, noindex: true });
  const posts = (await getLatestPosts(200)).filter((post) => authorForPost(post.author).slug === author.slug);
  return pageMetadata({
    title: `${author.name} | المدرج`,
    description: `مقالات ${author.name} على المدرج. ${author.role}.`,
    path: authorPath(author),
    // صفحة كاتب من غير ولا مقال متفهاش تتفهرس.
    noindex: posts.length === 0,
  });
}

async function AuthorPosts({ author }: { author: Author }) {
  // نفس التوقيع اللي على المقال: الاسم المسجل في Sanity لو من الكتّاب، وإلا المسؤول عن المدرج.
  const posts = (await getLatestPosts(200)).filter((post) => authorForPost(post.author).slug === author.slug);
  return <ArticleGrid posts={posts} empty="مفيش مقالات منشورة باسم الكاتب ده لحد دلوقتي." />;
}

export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const author = authorBySlug(slug);
  if (!author) notFound();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 pb-10">
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          mainEntity: { "@type": "Person", name: author.name, url: absoluteUrl(authorPath(author)), jobTitle: author.role },
        }} />
        <header className="space-y-2">
          <p className="text-sm font-bold text-lime">{author.role}</p>
          <h1 className="font-display text-4xl text-ink">{author.name}</h1>
          <p className="text-ink-muted">
            <Link href="/about" className="font-bold text-lime hover:underline">عن المدرج</Link>
          </p>
        </header>
        <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5 text-ink-muted">بنحمّل مقالات الكاتب...</p>}>
          <AuthorPosts author={author} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
