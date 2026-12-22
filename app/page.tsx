import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/seo";
import { HeroSlider } from "@/components/HeroSlider";
import { HomeEditorial } from "@/components/HomeSections";
import { StandingsGrid } from "@/components/StandingsGrid";
import { HomeMatchesSection } from "@/components/HomeMatchesSection";
import type { StandingsCardData } from "@/components/StandingsGrid";
import { MatchesPanel } from "@/components/MatchesPanel";
import { Newsletter } from "@/components/Newsletter";
import { SiteFooter } from "@/components/SiteFooter";
import { getCategories, getCategoryWithPosts, getLatestEgyptStandings, getLatestPosts, getMatchDay, getStandingsCards } from "@/sanity/lib/fetch";
import { matchDayWindowDates } from "@/lib/match-day";
import { PRIMARY_STANDINGS_KEYS, STANDINGS_COMPETITIONS } from "@/lib/standings";
import { isCuratedTeamName, resolveTeamName } from "@/lib/team-names";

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
      {/* البانل بيتقاس على ارتفاع الهيرو بالظبط: الخانة بتاخد ارتفاع الصف من الهيرو،
          والبانل جواها مطلق فمش بيزود الصف طول، فمفيش مستطيل فاضي جنب الهيرو. */}
      <div dir="rtl" className="relative">
        <div className="lg:absolute lg:inset-0">
          <MatchesPanel window={{ dates, yesterday, today, tomorrow }} />
        </div>
      </div>
    </div>
  );
}

async function PublishedStandings() {
  await connection();
  const [cards, egyptFallback] = await Promise.all([getStandingsCards(), getLatestEgyptStandings()]);
  const latest = new Map<string, (typeof cards)[number]>();
  for (const card of cards) {
    const key = card.standingsCompetition;
    if (key && !latest.has(key)) latest.set(key, card);
  }
  const items: StandingsCardData[] = STANDINGS_COMPETITIONS.map((competition) => {
    const source = latest.get(competition.key);
    // أسماء الأندية اللاتينية بتتحول للعربي من قاموس team-names، واللي أصله عربي بيفضل زي ما هو.
    const rows = (source?.leagueTable?.filter((row) => row.team) ?? []).map((row) => ({
      ...row,
      team: /[A-Za-z]/.test(row.team ?? "") && isCuratedTeamName(row.team as string, competition.name)
        ? resolveTeamName(row.team as string, competition.name)
        : row.team,
    }));
    if (competition.key === "egypt" && rows.length === 0 && egyptFallback) {
      return { key: competition.key, name: competition.name, logo: competition.logo, rows: egyptFallback.rows, source: egyptFallback.sourceName, sourceUrl: egyptFallback.sourceUrl, updatedAt: egyptFallback.publishedAt.slice(0, 10), articleSlug: egyptFallback.slug };
    }
    return {
      key: competition.key,
      name: competition.name,
      logo: competition.logo,
      rows,
      source: source?.standingsSource ?? undefined,
      sourceUrl: source?.standingsSourceUrl ?? undefined,
      updatedAt: source?.standingsUpdatedAt ?? (source?.publishedAt ? source.publishedAt.slice(0, 10) : undefined),
      articleSlug: source?.slug,
    };
  });
  const primary = items.filter((item) => PRIMARY_STANDINGS_KEYS.includes(item.key));
  const secondary = items.filter((item) => !PRIMARY_STANDINGS_KEYS.includes(item.key));
  return <StandingsGrid primary={primary} secondary={secondary} />;
}

async function PublishedMatchesSection() {
  await connection();
  const dates = matchDayWindowDates();
  const [today, tomorrow] = await Promise.all([getMatchDay(dates.today), getMatchDay(dates.tomorrow)]);
  return <HomeMatchesSection today={today} tomorrow={tomorrow} />;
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

export const metadata: Metadata = pageMetadata({
  title: "المدرج | من قلب المدرج",
  description: "أخبار الكورة ونتايج الماتشات والتحليلات، من مكان المشجع.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pb-8">
        <Suspense fallback={loadingPanel("بنحمّل أحدث المقالات ومباريات اليوم...")}>
          <HeroAndMatches />
        </Suspense>

        <div className="space-y-6">
          <Suspense fallback={loadingPanel("بنحمّل جدول الدوري...")}>
            <PublishedStandings />
          </Suspense>
          <Suspense fallback={loadingPanel("بنحمّل المباريات بمواعيدها...")}>
            <PublishedMatchesSection />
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
