import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/ContentPage";
import { ArticleGrid } from "@/components/Articles";
import { getLatestPosts, getRecentFormMatches } from "@/sanity/lib/fetch";
import { getLeague, leagueDefs, postsByLeague } from "@/lib/leagues";

export const metadata: Metadata = { title: "الدوريات | المدرج" };

async function LeagueContents({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const league = getLeague(slug);
  if (!league) notFound();
  await connection();
  const [posts, recent] = await Promise.all([getLatestPosts(100), getRecentFormMatches()]);
  const items = postsByLeague(posts, recent.matches).get(league.slug) ?? [];

  return <div className="space-y-5">
    <h2 className="font-display text-2xl text-lime">{league.label}</h2>
    <nav aria-label="الدوريات" className="flex flex-wrap gap-2 text-sm">
      {leagueDefs.map((item) => <Link key={item.slug} href={`/leagues/${item.slug}`} className={`rounded-lg border border-line px-3 py-1 font-bold ${item.slug === league.slug ? "bg-lime text-on-lime" : "text-ink-muted hover:text-lime"}`}>{item.label}</Link>)}
    </nav>
    <ArticleGrid posts={items} empty="لسه مفيش مقالات منشورة لهذا الدوري." />
  </div>;
}

export default function LeaguePage({ params }: { params: Promise<{ slug: string }> }) {
  return <ContentPage title="الدوريات" active="/leagues">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل مقالات الدوري...</p>}><LeagueContents params={params} /></Suspense>
  </ContentPage>;
}
