import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { arabicSlug, decodeRouteSlug } from "@/lib/match-day";
import { computeRecentForm } from "@/lib/team-form";
import { getRecentFormMatches, getSeasonPlayerRatings } from "@/sanity/lib/fetch";

export const metadata: Metadata = { title: "تقييم الفريق | المدرج" };

async function TeamDetails({ params }: { params: Promise<{ slug: string }> }) {
  // الرابط ممكن يوصل مرمّز (%D8%A7...)؛ بنفك الترميز قبل أي استخدام،
  // والاسم اللي بيتعرض بييجي من البيانات نفسها مش من الرابط.
  const { slug: routeSlug } = await params;
  const slug = decodeRouteSlug(routeSlug);
  await connection();
  const [recent, seasonRecords] = await Promise.all([getRecentFormMatches(), getSeasonPlayerRatings()]);
  const rating = computeRecentForm(recent.matches).find((item) => item.slug === slug);
  const seasonPlayers = seasonRecords.filter((record) => arabicSlug(record.club) === slug).sort((a, b) => b.score - a.score);
  const team = rating?.team ?? seasonPlayers[0]?.club ?? "";
  const format = new Intl.NumberFormat("ar-EG");
  const dates = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" });
  const dateRange = `${dates.format(new Date(`${recent.start}T12:00:00.000Z`))} – ${dates.format(new Date(`${recent.end}T12:00:00.000Z`))}`;

  if (!team) {
    return <div className="space-y-4">
      <p className="rounded-xl border border-dashed border-line p-5">مفيش بيانات مسجلة لهذا الفريق في نافذة المباريات الحالية. ممكن يكون الرابط قديم أو الفريق مش ضمن الدوريات المعروضة دلوقتي.</p>
      <Link className="font-bold text-lime hover:underline" href="/ratings">كل تقييمات الفورمة</Link>
    </div>;
  }

  return <div className="space-y-6">
    <h2 className="font-display text-xl text-lime">{team}</h2>
    {rating ? <section className="space-y-4 rounded-xl border border-line bg-surface-raised p-4">
      <h3 className="font-display text-xl text-ink">فورمة آخر ثلاثة أيام · {dateRange}</h3>
      <p>الدرجة {format.format(rating.score)} من ١٠٠. الصيغة: ١٠٠ × (٣ × الفوز + التعادل) ÷ (٣ × عدد المباريات المكتملة).</p>
      <p>لعب {format.format(rating.matches)} · فاز {format.format(rating.wins)} · تعادل {format.format(rating.draws)} · خسر {format.format(rating.losses)} · فارق الأهداف {format.format(rating.goalDifference)} · النقاط لكل مباراة {format.format(rating.pointsPerGame)}.</p>
      <p className="text-xs">هذا مؤشر قصير المدى من النتائج المنشورة فقط، وليس ترتيبًا أو تقييمًا للموسم. لا تتوفر منه حاليًا بيانات البيت والخارج أو آخر خمس مباريات لكل الفرق.</p>
      <h4 className="font-bold text-ink">النتائج الداخلة في الحساب</h4>
      <ul className="space-y-2">{rating.results.map((result) => <li key={`${result.matchId}-${result.venue}`} className="rounded-lg border border-line p-3">
        <p className="font-bold">{result.venue === "home" ? `${team} ${format.format(result.goalsFor)} - ${format.format(result.goalsAgainst)} ${result.opponent}` : `${result.opponent} ${format.format(result.goalsAgainst)} - ${format.format(result.goalsFor)} ${team}`}</p>
        <p className="mt-1 text-xs">{result.competition} · {result.matchDate}</p>
        <div className="mt-1 flex gap-3 text-xs"><Link className="font-bold text-lime underline" href={`/matches/${encodeURIComponent(result.providerEventId)}`}>تفاصيل المباراة</Link>{result.sourceUrl && <a className="font-bold text-lime underline" href={result.sourceUrl} target="_blank" rel="noreferrer">مصدر النتيجة</a>}</div>
      </li>)}</ul>
    </section> : <p className="rounded-xl border border-dashed border-line p-5">لا توجد نتيجة نهائية لهذا الفريق في نافذة المباريات المتاحة.</p>}
    <section className="space-y-3">
      <h3 className="font-display text-xl text-ink">تقييم لاعبي الموسم</h3>
      {seasonPlayers.length ? <div className="space-y-2">{seasonPlayers.map((player) => <article key={player._id} className="rounded-lg border border-line bg-surface-raised p-3"><Link className="font-bold text-lime hover:underline" href={`/players/${encodeURIComponent(player.slug)}`}>{player.player}</Link><p className="mt-1 text-xs">{player.season} · التقييم {format.format(player.score)} · {player.sourceName}</p></article>)}</div> : <p>تحليلات الموسم للاعبين لم تُنشر بعد من مصدر بيانات معتمد.</p>}
    </section>
    <Link className="font-bold text-lime hover:underline" href="/ratings">كل تقييمات الفورمة</Link>
  </div>;
}

export default function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  return <ContentPage title="صفحة الفريق" active="/statistics">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل بيانات الفريق...</p>}><TeamDetails params={params} /></Suspense>
  </ContentPage>;
}
