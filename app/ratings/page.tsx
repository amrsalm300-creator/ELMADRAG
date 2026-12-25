import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { JsonLd, breadcrumbJsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { arabicTeamName } from "@/lib/match-day";
import { getAllPlayerMatches, getRatedMatches, getRecentFormMatches } from "@/sanity/lib/fetch";
import { RATINGS_LEAGUES, rowsForLeague, teamsInLeague } from "@/lib/ratings/leagues";
import { CURRENT_SEASON, seasonSlug } from "@/lib/ratings/season";
import { RatingsNav } from "@/components/RatingsNav";
import { computeRecentForm } from "@/lib/team-form";

export const metadata: Metadata = pageMetadata({ title: "التقييمات | المدرج", description: "تقييمات تراكمية للاعبين حسب الدوري والفريق، وطريقة الحساب المنشورة.", path: "/ratings" });

async function LeagueCards() {
  await connection();
  const rows = await getAllPlayerMatches(CURRENT_SEASON);
  const format = new Intl.NumberFormat("ar-EG");
  const dates = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" });
  const lastLabel = (value: string) => (value ? dates.format(new Date(`${value}T12:00:00.000Z`)) : "—");
  const sections = RATINGS_LEAGUES.map((league) => ({ league, teams: teamsInLeague(rowsForLeague(rows, league)) }))
    .filter((section) => section.teams.length > 0 || section.league.slug !== "other");

  return <div className="space-y-6">
    <div className="space-y-1">
      <h2 className="font-display text-xl text-lime">كروت الأندية · {CURRENT_SEASON}</h2>
      <p className="text-sm text-ink-muted">اضغط على كارت النادي تفتح صفحته: تقييم كل لاعب في آخر مباراة، وتقييمه التراكمي على مدار الموسم.</p>
    </div>
    {sections.map(({ league, teams }) => <section key={league.slug} className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg text-ink">{league.name}</h3>
        {teams.length > 0 && <Link href={`/ratings/leagues/${league.slug}`} className="text-xs font-bold text-lime hover:underline">{format.format(teams.length)} فريق ←</Link>}
      </div>
      {teams.length ? <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {teams.slice(0, 9).map((team) => <li key={team.teamSlug} className="rounded-xl border border-line bg-surface-raised p-4">
          <Link href={`/teams/${encodeURIComponent(team.teamSlug)}`} className="font-display text-lg font-bold text-lime hover:underline">{arabicTeamName(team.team)}</Link>
          <p className="mt-1 text-sm text-ink-muted">{format.format(team.players)} لاعب · {format.format(team.matches)} مباراة</p>
          <p className="mt-1 text-xs text-ink-muted">آخر مباراة {lastLabel(team.lastMatchDate)} · مجموع التقييمات {format.format(team.total)}</p>
        </li>)}
      </ul> : <p className="rounded-xl border border-dashed border-line p-4 text-sm">
        {league.slug === "egypt"
          ? "المصدر الحالي لبيانات المباريات مابيوفرش تقييمات لاعبين للدوري المصري، فمفيش أرقام نعرضها هنا. الفريق بيظهر أول ما تبقى بياناته متاحة من مصدر معتمد."
          : `مفيش تقييمات مسجلة لفرق ${league.name} في ${CURRENT_SEASON} لحد دلوقتي.`}
      </p>}
      {teams.length > 9 && <p className="text-xs"><Link href={`/ratings/leagues/${league.slug}`} className="font-bold text-lime hover:underline">كل فرق {league.name} ←</Link></p>}
    </section>)}
    <p className="text-sm"><Link href={`/ratings/players?season=${seasonSlug(CURRENT_SEASON)}`} className="font-bold text-lime hover:underline">قائمة اللاعبين الكاملة بكل الدوريات ←</Link> · <Link href="/ratings/players/directory" className="font-bold text-lime hover:underline">اللاعبون بالفريق ←</Link></p>
  </div>;
}

async function MatchReports() {
  await connection();
  const rows = await getRatedMatches(CURRENT_SEASON);
  const format = new Intl.NumberFormat("ar-EG");
  const dates = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" });
  const grouped = new Map<string, { matchDate: string; competition?: string; teams: Set<string>; players: number }>();
  for (const row of rows) {
    const entry = grouped.get(row.matchId) ?? { matchDate: row.matchDate, competition: row.competition, teams: new Set<string>(), players: 0 };
    if (row.team) entry.teams.add(row.team);
    entry.players += 1;
    grouped.set(row.matchId, entry);
  }
  const reports = [...grouped.entries()]
    .filter(([, entry]) => entry.teams.size >= 2 && entry.players >= 22)
    .sort((a, b) => b[1].matchDate.localeCompare(a[1].matchDate))
    .slice(0, 12);

  if (!reports.length) return <p className="rounded-xl border border-dashed border-line p-5">لسه مفيش مباريات مكتملة التقييم على الفريقين.</p>;
  return <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
    {reports.map(([matchId, entry]) => <li key={matchId} className="rounded-xl border border-line bg-surface-raised p-3">
      <Link href={`/ratings/matches/${encodeURIComponent(matchId)}`} className="font-bold text-lime hover:underline">
        {[...entry.teams].map((team) => arabicTeamName(team)).join(" × ")}
      </Link>
      <p className="mt-1 text-xs text-ink-muted">{entry.competition ? arabicTeamName(entry.competition) : ""} · {dates.format(new Date(`${entry.matchDate}T12:00:00.000Z`))} · {format.format(entry.players)} لاعب</p>
    </li>)}
  </ul>;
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
    <JsonLd data={[
      { "@context": "https://schema.org", "@type": "CollectionPage", name: "التقييمات", url: absoluteUrl("/ratings") },
      breadcrumbJsonLd([{ name: "الرئيسية", path: "/" }, { name: "التقييمات", path: "/ratings" }]),
    ]} />
    <div className="space-y-5">
      <RatingsNav active="/ratings" />
      <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل الدوريات...</p>}><LeagueCards /></Suspense>
      <section className="space-y-3 border-t border-line pt-5">
        <h2 className="font-display text-xl text-lime">تقارير تقييم المباريات</h2>
        <p className="text-sm text-ink-muted">كل مباراة انتهت واتقيّم لاعبوها على الفريقين ليها تقرير بيتولّد من نفس البيانات.</p>
        <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل تقارير المباريات...</p>}><MatchReports /></Suspense>
      </section>
      <section className="space-y-3 border-t border-line pt-5">
        <h2 className="font-display text-xl text-lime">فورمة آخر ثلاثة أيام</h2>
        <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل نتائج الفترة...</p>}><RecentFormIndex /></Suspense>
      </section>
    </div>
  </ContentPage>;
}
