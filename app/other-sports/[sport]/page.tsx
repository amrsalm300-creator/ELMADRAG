import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/ContentPage";
import { otherSports } from "@/lib/sample-data";
import { getLatestPosts, getSportsCompetitions } from "@/sanity/lib/fetch";

export const metadata: Metadata = { title: "رياضات أخرى | المدرج" };

async function SportContents({ params }: { params: Promise<{ sport: string }> }) {
  const { sport: slug } = await params;
  const sport = otherSports.find((item) => item.slug === slug);
  if (!sport) notFound();
  const [posts, competitions] = await Promise.all([getLatestPosts(100), getSportsCompetitions()]);
  const sportPosts = posts.filter((post) => post.category?.slug === sport.slug);
  const sportCompetitions = competitions.filter((competition) => competition.sportSlug === sport.slug);

  return <div className="space-y-5">
    <h2 className="font-display text-xl text-lime">{sport.label}</h2>
    <Link href="/other-sports" className="font-bold text-lime hover:underline">كل الرياضات</Link>
    <section className="space-y-3">
      <h3 className="font-display text-xl text-ink">البطولات والترتيب</h3>
      {sportCompetitions.length ? <ul className="space-y-2">{sportCompetitions.map((competition) => <li key={competition._id}><Link className="font-bold text-lime hover:underline" href={`/other-sports/${sport.slug}/${competition.slug}`}>{competition.title}{competition.season ? ` · ${competition.season}` : ""}</Link></li>)}</ul> : <p>لا توجد صفحة بطولة بجدول موثق لهذه الرياضة حتى الآن.</p>}
    </section>
    <section className="space-y-3">
      <h3 className="font-display text-xl text-ink">المقالات</h3>
      {sportPosts.length ? <ul className="space-y-3">{sportPosts.map((post) => <li key={post._id} className="rounded-lg border border-line bg-surface-raised p-4"><Link className="font-bold text-lime hover:underline" href={`/articles/${post.slug}`}>{post.title}</Link>{post.excerpt && <p className="mt-2 text-sm">{post.excerpt}</p>}</li>)}</ul> : <p>لا توجد مقالات منشورة في هذا القسم حاليًا.</p>}
    </section>
  </div>;
}

export default function SportPage({ params }: { params: Promise<{ sport: string }> }) {
  return <ContentPage title="رياضات أخرى" active="/other-sports">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل الصفحة...</p>}><SportContents params={params} /></Suspense>
  </ContentPage>;
}
