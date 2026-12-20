import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { getAllPlayerMatches, getRecentFormMatches } from "@/sanity/lib/fetch";
import { RATINGS_LEAGUES, rowsForLeague, teamsInLeague } from "@/lib/ratings/leagues";
import { CURRENT_SEASON, seasonSlug } from "@/lib/ratings/season";
import { RatingsNav } from "@/components/RatingsNav";
import { computeRecentForm } from "@/lib/team-form";

export const metadata: Metadata = { title: "التقييمات | المدرج", description: "تقييمات تراكمية للاعبين حسب الدوري والفريق، وطريقة الحساب المنشورة." };

async function LeagueCards() {
  await connection();
  const rows = await getAllPlayerMatches(CURRENT_SEASON);
  const format = new Intl.NumberFormat("ar-EG");
  return <div className="space-y-3">
    <h2 className="font-display text-xl text-lime">الدوريات · {CURRENT_SEASON}</h2>
    <p className="text-sm text-ink-muted">اختار الدوري، بعدها الفريق، وبعدها لاعب — وتشوف تقييمه التراكمي ومبارياته.</p>
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {RATINGS_LEAGUES.map((league) => {
        const leagueRows = rowsForLeague(rows, league);
        const teams = teamsInLeague(leagueRows);
        const players = new Set(leagueRows.map((row) => row.playerId)).size;
        return <li key={league.slug} className="rounded-xl border border-line bg-surface-raised p-4">
          <Link href={`/ratings/leagues/${league.slug}`} className="font-display text-lg font-bold text-lime hover:underline">{league.name}</Link>
          {teams.length ? <p className="mt-1 text-sm text-ink-muted">{format.format(teams.length)} فريق · {format.format(players)} لاعب · {format.format(new Set(leagueRows.map((row) => row.matchId)).size)} مباراة</p> : <p className="mt-1 text-sm text-ink-muted">مفيش تقييمات مسجلة للدوري ده لسه.</p>}
          <Link href={`/ratings/leagues/${league.slug}`} className="mt-3 inline-block text-sm font-bold text-lime hover:underline">فرق الدوري ←</Link>
        </li>;
      })}
    </ul>
    <p className="text-sm"><Link href={`/ratings/players?season=${seasonSlug(CURRENT_SEASON)}`} className="font-bold text-lime hover:underline">قائمة اللاعبين الكاملة بكل الدوريات ←</Link></p>
  </div>;
}

async function RecentFormIndex() {
  await connection();
  const { start, end, matches } = await getRecentFormMatches();
  const ratings = computeRecentForm(matches);
  const completedFixtures = matches.filter((match) => match.status === "finished" && match.homeScore !== undefined && match.awayScore !== undefined).length;
  const format = new Intl.NumberFormat("ar-EG");
  const dateFormat = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" });
  const startLabel = dateFormat.format(new Date(`${start}T12:00:00.000Z`));
  const endLabel = dateFormat.format(new Date(`${end}T12:00:00.000Z`));

  return <div className="space-y-4">
    <p>هذا تقييم فورمة من النتائج المكتملة المتاحة خلال الفترة {startLabel} إلى {endLabel}. العينة الإجمالية: {format.format(completedFixtures)} مباراة مكتملة. لا يمثّل ترتيب الموسم أو تقييمًا لكل فرق الدوريات.</p>
    <p className="rounded-lg border border-line bg-surface-raised p-4">الصيغة: ١٠٠ × (٣ × مرات الفوز + مرات التعادل) ÷ (٣ × عدد المباريات المكتملة). يظهر فارق الأهداف وعدد المباريات بجوار الدرجة. المباريات المجدولة لا تدخل في الحساب.</p>
    {ratings.length ? <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-[760px] text-sm">
        <caption className="sr-only">تقييم فورمة الفرق من النتائج المكتملة في الفترة المحددة</caption>
        <thead><tr className="border-b border-line bg-surface-sunken text-xs text-ink-muted"><th scope="col" className="px-3 py-2 text-start">ترتيب الفورمة</th><th scope="col" className="px-3 py-2 text-start">الفريق</th><th scope="col" className="px-3 py-2 text-end">مباريات</th><th scope="col" className="px-3 py-2 text-end">فوز</th><th scope="col" className="px-3 py-2 text-end">تعادل</th><th scope="col" className="px-3 py-2 text-end">خسارة</th><th scope="col" className="px-3 py-2 text-end">فارق الأهداف</th><th scope="col" className="px-3 py-2 text-end">الدرجة</th></tr></thead>
        <tbody>{ratings.map((rating, index) => <tr key={rating.slug} className="border-b border-line/60 last:border-0"><td className="px-3 py-2">{format.format(index + 1)}</td><td className="px-3 py-2"><Link href={`/teams/${encodeURIComponent(rating.slug)}`} className="font-bold text-lime hover:underline">{rating.team}</Link></td><td className="px-3 py-2 text-end">{format.format(rating.matches)}</td><td className="px-3 py-2 text-end">{format.format(rating.wins)}</td><td className="px-3 py-2 text-end">{format.format(rating.draws)}</td><td className="px-3 py-2 text-end">{format.format(rating.losses)}</td><td className="px-3 py-2 text-end">{format.format(rating.goalDifference)}</td><td className="px-3 py-2 text-end font-bold text-lime">{format.format(rating.score)}</td></tr>)}</tbody>
      </table>
    </div> : <p className="rounded-xl border border-dashed border-line p-5">لا توجد نتائج مكتملة في هذه الفترة حتى الآن.</p>}
    <p className="text-xs">التقييم لا يستخدم ترتيب الدوري أو نتائج البيت والخارج أو بيانات موسم كامل. صفحات تقييم الموسم واللاعبين ستُملأ فقط بعد اعتماد مصدر بيانات مناسب.</p>
  </div>;
}

export default function RatingsPage() {
  return <ContentPage title="التقييمات" active="/statistics">
    <div className="space-y-5">
      <RatingsNav active="/ratings" />
      <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل الدوريات...</p>}><LeagueCards /></Suspense>
      <section className="space-y-3 border-t border-line pt-5">
        <h2 className="font-display text-xl text-lime">فورمة آخر ثلاثة أيام</h2>
        <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل نتائج الفترة...</p>}><RecentFormIndex /></Suspense>
      </section>
    </div>
  </ContentPage>;
}
