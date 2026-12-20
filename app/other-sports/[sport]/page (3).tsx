import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/ContentPage";
import { ArticleGrid } from "@/components/Articles";
import { otherSports } from "@/lib/sample-data";
import { getLatestPosts } from "@/sanity/lib/fetch";

export const metadata: Metadata = { title: "ألعاب أخرى | المدرج" };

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
    <nav aria-label="الرياضات" className="flex flex-wrap gap-2 text-sm">
      {otherSports.map((item) => <Link key={item.slug} href={`/other-sports/${item.slug}`} className={`rounded-lg border border-line px-3 py-1 font-bold ${item.slug === sport.slug ? "bg-lime text-on-lime" : "text-ink-muted hover:text-lime"}`}>{item.label}</Link>)}
    </nav>
    <ArticleGrid posts={sportPosts} empty={`لسه مفيش مقالات منشورة في ${sport.label}.`} />
  </div>;
}

export default function SportPage({ params }: { params: Promise<{ sport: string }> }) {
  return <ContentPage title="ألعاب أخرى" active="/other-sports">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل مقالات الرياضة...</p>}><SportContents params={params} /></Suspense>
  </ContentPage>;
}
