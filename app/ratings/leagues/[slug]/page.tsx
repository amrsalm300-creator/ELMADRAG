import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { RatingsNav } from "@/components/RatingsNav";
import { arabicTeamName } from "@/lib/match-day";
import { leagueFromSlug, rowsForLeague, teamsInLeague } from "@/lib/ratings/leagues";
import { CURRENT_SEASON, seasonSlug } from "@/lib/ratings/season";
import { getAllPlayerMatches } from "@/sanity/lib/fetch";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const league = leagueFromSlug(slug);
  return pageMetadata({
    title: `تقييمات لاعبي ${league.name} ${CURRENT_SEASON} | المدرج`,
    description: `تقييمات لاعبي فرق ${league.name} التراكمية في موسم ${CURRENT_SEASON}، فريق بفريق ومباراة بمباراة، بطريقة حساب منشورة.`,
    path: `/ratings/leagues/${league.slug}`,
  });
}

async function LeagueTeams({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const league = leagueFromSlug(slug);
  const rows = rowsForLeague(await getAllPlayerMatches(CURRENT_SEASON), league);
  const teams = teamsInLeague(rows);
  const format = new Intl.NumberFormat("ar-EG");
  const dates = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" });
  const label = (value: string) => (value ? dates.format(new Date(`${value}T12:00:00.000Z`)) : "—");

  if (!teams.length) {
    return <div className="space-y-3">
      <p className="rounded-xl border border-dashed border-line p-5">مفيش تقييمات مسجلة لفرق {league.name} في {CURRENT_SEASON} لحد دلوقتي. الفريق بيظهر هنا أول ما مبارياته تتسجل.</p>
      <Link href="/ratings" className="font-bold text-lime hover:underline">كل الدوريات</Link>
    </div>;
  }

  return <div className="space-y-4">
    <h1 className="font-display text-2xl text-lime">تقييمات {league.name} · {CURRENT_SEASON}</h1>
    <p className="text-sm text-ink-muted">اضغط على الفريق تشوف لاعبيه، ولكل لاعب تقييم آخر مباراة وإجماليه التراكمي.</p>
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-[640px] text-sm">
        <thead><tr className="border-b border-line bg-surface-sunken text-xs text-ink-muted">
          <th scope="col" className="px-3 py-2 text-start">#</th>
          <th scope="col" className="px-3 py-2 text-start">الفريق</th>
          <th scope="col" className="px-3 py-2 text-end">لاعبين</th>
          <th scope="col" className="px-3 py-2 text-end">مباريات</th>
          <th scope="col" className="px-3 py-2 text-end">آخر مباراة</th>
          <th scope="col" className="px-3 py-2 text-end">مجموع التقييمات</th>
        </tr></thead>
        <tbody>{teams.map((team, index) => <tr key={team.teamSlug} className="border-b border-line/60 last:border-0">
          <td className="px-3 py-2">{format.format(index + 1)}</td>
          <td className="px-3 py-2"><Link href={`/teams/${encodeURIComponent(team.teamSlug)}`} className="font-bold text-lime hover:underline">{arabicTeamName(team.team)}</Link></td>
          <td className="px-3 py-2 text-end tabular-nums">{format.format(team.players)}</td>
          <td className="px-3 py-2 text-end tabular-nums">{format.format(team.matches)}</td>
          <td className="px-3 py-2 text-end">{label(team.lastMatchDate)}</td>
          <td className="px-3 py-2 text-end font-bold tabular-nums text-lime">{format.format(team.total)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <div className="flex flex-wrap gap-4 text-sm font-bold">
      <Link href={`/ratings/players?season=${seasonSlug(CURRENT_SEASON)}`} className="text-lime hover:underline">قائمة اللاعبين الكاملة ←</Link>
      <Link href="/ratings" className="text-lime hover:underline">كل الدوريات</Link>
    </div>
  </div>;
}

export default function LeaguePage({ params }: { params: Promise<{ slug: string }> }) {
  return <ContentPage title="التقييمات" active="/statistics" eyebrow>
    <div className="space-y-5">
      <RatingsNav active="/ratings" />
      <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل فرق الدوري...</p>}><LeagueTeams params={params} /></Suspense>
    </div>
  </ContentPage>;
}
