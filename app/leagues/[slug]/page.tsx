import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/ContentPage";
import { JsonLd, breadcrumbJsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { ArticleGrid } from "@/components/Articles";
import { getLatestPosts, getPublishedPreviews, getRecentFormMatches } from "@/sanity/lib/fetch";
import { arabicTeamName, matchTimeFormatter } from "@/lib/match-day";
import { getLeague, leagueDefs, postsByLeague } from "@/lib/leagues";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const league = getLeague(slug);
  if (!league) return pageMetadata({ title: "الدوريات | المدرج", path: `/leagues/${encodeURIComponent(slug)}`, noindex: true });
  const [posts, recent, previews] = await Promise.all([getLatestPosts(100), getRecentFormMatches(), getPublishedPreviews(30)]);
  // صفحة دوري لسه مفيهاش محتوى: بتفضل متاحة للزوار بس مش بتتأرشف لحد ما يتنشر فيها حاجة.
  const empty = !(postsByLeague(posts, recent.matches).get(league.slug)?.length) && !previews.some((match) => league.competitions.includes(match.competition));
  return pageMetadata({
    title: `${league.label}: الأخبار والمباريات | المدرج`,
    description: `أخبار ${league.label} ومقالاته ونتايج مبارياته الأخيرة ومعاينات الماتشات الجاية على المدرج.`,
    path: `/leagues/${encodeURIComponent(league.slug)}`,
    noindex: empty,
  });
}

async function LeagueContents({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const league = getLeague(slug);
  if (!league) notFound();
  await connection();
  const [posts, recent, previews] = await Promise.all([getLatestPosts(100), getRecentFormMatches(), getPublishedPreviews(30)]);
  const items = postsByLeague(posts, recent.matches).get(league.slug) ?? [];
  const leaguePreviews = previews.filter((match) => league.competitions.includes(match.competition)).slice(0, 6);

  return <div className="space-y-5">
    <JsonLd data={[
      { "@context": "https://schema.org", "@type": "SportsOrganization", name: league.label, url: absoluteUrl(`/leagues/${league.slug}`) },
      breadcrumbJsonLd([{ name: "الرئيسية", path: "/" }, { name: "الدوريات", path: "/leagues" }, { name: league.label, path: `/leagues/${league.slug}` }]),
    ]} />
    <h1 className="font-display text-3xl text-lime">{league.label}</h1>
    <nav aria-label="الدوريات" className="flex flex-wrap gap-2 text-sm">
      {leagueDefs.map((item) => <Link key={item.slug} href={`/leagues/${item.slug}`} className={`rounded-lg border border-line px-3 py-1 font-bold ${item.slug === league.slug ? "bg-lime text-on-lime" : "text-ink-muted hover:text-lime"}`}>{item.label}</Link>)}
    </nav>
    {leaguePreviews.length > 0 && <section className="space-y-2" aria-label={`معاينات ${league.label}`}>
      <h3 className="font-display text-xl text-lime">معاينات المباريات</h3>
      <ul className="rounded-xl border border-line bg-surface-raised">
        {leaguePreviews.map((match) => <li key={match._id} className="border-b border-line/60 px-3 py-2 last:border-0">
          <Link href={`/matches/${encodeURIComponent(match.providerEventId)}/preview`} className="text-sm font-bold text-lime hover:underline">{match.previewTitle}</Link>
          <span className="text-xs text-ink-muted"> · {arabicTeamName(match.homeTeam)} × {arabicTeamName(match.awayTeam)} · {matchTimeFormatter.format(new Date(match.kickoffAt))} بتوقيت القاهرة</span>
        </li>)}
      </ul>
    </section>}
    <ArticleGrid posts={items} empty="لسه مفيش مقالات منشورة لهذا الدوري." />
  </div>;
}

export default function LeaguePage({ params }: { params: Promise<{ slug: string }> }) {
  return <ContentPage title="الدوريات" active="/leagues" eyebrow>
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل مقالات الدوري...</p>}><LeagueContents params={params} /></Suspense>
  </ContentPage>;
}
