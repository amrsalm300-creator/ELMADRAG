import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { KeeperCard, MatchCredits, MatchHeader, TeamBoard } from "@/components/MatchRatings";
import { SectionTitle } from "@/components/ui";
import { keepers, match, matchExcluded, matchRatings } from "@/lib/ratings/match-data";
import { rawMatchPlayers } from "@/lib/ratings/match-raw";
import { MATCH_RATING } from "@/lib/ratings/match-score";

export const metadata: Metadata = { title: "إحصائيات وتقييم كل لاعب في الماتش | المدرج" };

export function generateStaticParams() {
  return [{ slug: match.slug }];
}

export default async function MatchRatingsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== match.slug) notFound();

  const home = rawMatchPlayers.filter((p) => p.team === match.home);
  const away = rawMatchPlayers.filter((p) => p.team === match.away);
  const homeRatings = matchRatings.filter((p) => p.team === match.home);
  const awayRatings = matchRatings.filter((p) => p.team === match.away);

  return (
    <>
      <SiteHeader active="/matches" />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-4 pb-10">
        <SectionTitle>إحصائيات وتقييم كل لاعب في الماتش</SectionTitle>
        <MatchHeader match={match} />
        <p className="text-sm leading-7 text-ink-muted">
          {matchRatings.length} لاعب عدّوا حد الـ {MATCH_RATING.minMinutes} دقيقة وسكورهم ظاهر. و{matchExcluded} لعبوا أقل من كده، ظاهرين بإحصائياتهم من غير سكور.
        </p>
        <p className="text-sm leading-7 text-ink-muted">
          الدرجة بتستخدم توزيع الموسم لنفس المركز للمقارنة، لكن الأرقام المعروضة هنا للماتش ده بس.
        </p>
        <p className="text-sm leading-7 text-ink-muted">
          محاولات التدخل والتدخلات الخاسرة لا تظهر في المصادر المجانية المفتوحة لهذه المباراة، لذلك تركناها خارج البلوك. وأي رقم لا ينشره المصدر متساب من غير تقدير.
        </p>
        <p className="text-sm leading-7 text-ink-muted">
          خد بالك: ده ماتش واحد. العينة صغيرة، والأرقام الهجومية هي اللي بتحرك السكور أكتر من أي حاجة، فالسكور
          هنا بيوصف الماتش ده، ومش حكم على مستوى اللاعب في الموسم.
        </p>
        <TeamBoard team={match.home} players={home} ratedPlayers={homeRatings} />
        <TeamBoard team={match.away} players={away} ratedPlayers={awayRatings} />
        <section className="space-y-2">
          <h2 className="font-display text-xl text-lime">حراس المرمى</h2>
          {keepers.map((k) => (
            <KeeperCard key={k.name} keeper={k} />
          ))}
        </section>
        <MatchCredits match={match} />
      </main>
      <SiteFooter />
    </>
  );
}
