import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { HeroSlider } from "@/components/HeroSlider";
import {
  FeatureCards,
  LatestVideos,
  LeaguesStrip,
  Standings,
  TodayMatches,
  TopNews,
} from "@/components/HomeSections";
import { Newsletter } from "@/components/Newsletter";
import { SiteFooter } from "@/components/SiteFooter";
import { getLatestPosts } from "@/sanity/lib/fetch";

async function LatestArticlesHero() {
  const latestPosts = await getLatestPosts(10);
  return <HeroSlider posts={latestPosts} />;
}

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 pb-8">
        {/* الصف الأول: مباريات اليوم + أحدث مقال منشور */}
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <TodayMatches />
          <Suspense
            fallback={
              <div className="flex min-h-80 items-center rounded-xl border border-line bg-surface-raised p-8 text-ink-muted">
                بنحمّل أحدث المقالات...
              </div>
            }
          >
            <LatestArticlesHero />
          </Suspense>
        </div>

        {/* الصف التاني: الترتيب + كروت الانتقالات والتحليل */}
        <div className="grid gap-4 lg:grid-cols-[320px_1fr_1fr]">
          <Standings />
          <FeatureCards />
        </div>

        <LeaguesStrip />

        {/* الصف التالت: أهم الأخبار + الفيديوهات */}
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <TopNews />
          <LatestVideos />
        </div>
      </main>

      <Newsletter />
      <SiteFooter />
    </>
  );
}
