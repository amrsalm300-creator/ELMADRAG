import { Suspense } from "react";
import { connection } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { HeroSlider } from "@/components/HeroSlider";
import { HomeEditorial, Standings } from "@/components/HomeSections";
import { MatchesPanel } from "@/components/MatchesPanel";
import { Newsletter } from "@/components/Newsletter";
import { SiteFooter } from "@/components/SiteFooter";
import { getCategories, getCategoryWithPosts, getLatestEgyptStandings, getLatestPosts } from "@/sanity/lib/fetch";
import { matchDayWindowDates, getMatchDay } from "@/lib/match-day";

async function HeroAndMatches() {
  await connection();
  const dates = matchDayWindowDates();
  const [latestPosts, yesterday, today, tomorrow] = await Promise.all([
    getLatestPosts(10),
    getMatchDay(dates.yesterday),
    getMatchDay(dates.today),
    getMatchDay(dates.tomorrow),
  ]);
  return (
    <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1fr)_300px] lg:[direction:ltr]">
      <div dir="rtl"><HeroSlider posts={latestPosts} /></div>
      <div dir="rtl"><MatchesPanel window={{ dates, yesterday, today, tomorrow }} /></div>
    </div>
  );
}

async function PublishedStandings() {
  const standings = await getLatestEgyptStandings();
  return <Standings data={standings} />;
}

async function PublishedEditorial() {
  const [posts, categories] = await Promise.all([getLatestPosts(6), getCategories()]);
  const categoryFeeds = await Promise.all(categories.map((category) => getCategoryWithPosts(category.slug)));
  return <HomeEditorial posts={posts} categories={categoryFeeds.filter((category) => category !== null)} />;
}

const loadingPanel = (label: string) => (
  <div className="flex min-h-48 items-center justify-center rounded-xl border border-line bg-surface-raised p-8 text-center text-ink-muted">
    {label}
  </div>
);

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pb-8">
        <Suspense fallback={loadingPanel("بنحمّل أحدث المقالات ومباريات اليوم...")}>
          <HeroAndMatches />
        </Suspense>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <Suspense fallback={loadingPanel("بنحمّل جدول الدوري...")}>
            <PublishedStandings />
          </Suspense>
          <Suspense fallback={loadingPanel("بنحمّل المقالات...")}>
            <PublishedEditorial />
          </Suspense>
        </div>
      </main>
      <Newsletter />
      <SiteFooter />
    </>
  );
}
