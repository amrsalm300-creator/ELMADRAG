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
import { heroSlides } from "@/lib/sample-data";

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 pb-8">
        {/* الصف الأول: مباريات اليوم + الخبر الرئيسي */}
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <TodayMatches />
          <HeroSlider slides={heroSlides} />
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
