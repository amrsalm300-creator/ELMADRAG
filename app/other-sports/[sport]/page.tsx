import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/ContentPage";
import { ArticleGrid } from "@/components/Articles";
import { otherSports } from "@/lib/sample-data";
import { getLatestPosts } from "@/sanity/lib/fetch";

export async function generateMetadata({ params }: { params: Promise<{ sport: string }> }): Promise<Metadata> {
  const { sport } = await params;
  const slug = sport;
  return pageMetadata({ title: "ألعاب أخرى | المدرج", path: `/other-sports/${slug}` });
}

async function SportContents({ params }: { params: Promise<{ sport: string }> }) {
  const { sport: slug } = await params;
  const sport = otherSports.find((item) => item.slug === slug);
  if (!sport) notFound();
  await connection();
  const posts = await getLatestPosts(100);
  const sportPosts = posts.filter((post) => post.category?.slug === sport.slug);

  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-display text-2xl text-lime">{sport.label}</h2>
      <Link href="/other-sports" className="font-bold text-lime hover:underline">كل الرياضات</Link>
    </div>
    <ArticleGrid posts={sportPosts} empty={`لسه مفيش مقالات منشورة في ${sport.label}.`} />
  </div>;
}

export default function SportPage({ params }: { params: Promise<{ sport: string }> }) {
  return <ContentPage title="ألعاب أخرى" active="/other-sports">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل مقالات الرياضة...</p>}><SportContents params={params} /></Suspense>
  </ContentPage>;
}
