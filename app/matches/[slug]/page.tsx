import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { KeeperCard, MatchHeader, MatchMethodology, TeamBoard } from "@/components/MatchRatings";
import { SectionTitle } from "@/components/ui";
import { cohortSizes, keepers, match, matchExcluded, matchRatings } from "@/lib/ratings/match-data";
import { MATCH_RATING } from "@/lib/ratings/match-score";

export const metadata: Metadata = { title: "تقييم المدرج لكل لاعب في الماتش | المدرج" };

export function generateStaticParams() {
  return [{ slug: match.slug }];
}

export default async function MatchRatingsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== match.slug) notFound();

  const home = matchRatings.filter((p) => p.team === match.home);
  const away = matchRatings.filter((p) => p.team === match.away);

  return (
    <>
      <SiteHeader active="/matches" />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-4 pb-10">
        <SectionTitle>تقييم كل لاعب في الماتش</SectionTitle>
        <MatchHeader match={match} />
        <MatchMethodology match={match} />
        <p className="text-sm leading-7 text-ink-muted">
          {matchRatings.length} لاعب عدّوا حد الـ {MATCH_RATING.minMinutes} دقيقة وداخلين التقييم، و{matchExcluded}{" "}
          لعبوا أقل من كده فمش داخلين المقارنة. وكل لاعب بيتقارن بتوزيع الموسم لنفس مركزه: دفاع{" "}
          {cohortSizes.DF}، وسط {cohortSizes.MF}، هجوم {cohortSizes.FW} لاعب عدّوا {MATCH_RATING.cohortMinMinutes}{" "}
          دقيقة في الموسم.
        </p>
        <TeamBoard team={match.home} players={home} />
        <TeamBoard team={match.away} players={away} />
        <section className="space-y-2">
          <h2 className="font-display text-xl text-lime">حراس المرمى</h2>
          {keepers.map((k) => (
            <KeeperCard key={k.name} keeper={k} />
          ))}
        </section>
        <p className="pt-2 text-xs leading-6 text-ink-muted">
          البيانات: FBref · أوبتا. التقييم: المدرج. الصفحة دي بايلوت لماتش واحد.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
