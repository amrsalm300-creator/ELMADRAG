import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { RatingsNav } from "@/components/RatingsNav";
import { arabicPlayerName } from "@/lib/player-names";
import { arabicTeamName } from "@/lib/match-day";
import { withRunningTotals } from "@/lib/ratings/season";
import { getMatchByProviderId, getPlayerMatchesByMatch } from "@/sanity/lib/fetch";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const match = await getMatchByProviderId(id);
  return pageMetadata({
    title: match ? `تقييم لاعبي ${match.homeTeam} و${match.awayTeam} | المدرج` : "تقييم لاعبي المباراة | المدرج",
    description: match ? `تقييم كل لاعب في مباراة ${match.homeTeam} و${match.awayTeam} (${match.competition})، وإجماليه التراكمي في الموسم بطريقة حساب منشورة.` : undefined,
    path: `/ratings/matches/${id}`,
    noindex: !match,
  });
}

type Side = { team: string; rows: ReturnType<typeof withRunningTotals>; best?: ReturnType<typeof withRunningTotals>[number] };

async function MatchRatings({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const matchId = decodeURIComponent(id);
  const [rows, match] = await Promise.all([getPlayerMatchesByMatch(matchId), getMatchByProviderId(matchId)]);
  const format = new Intl.NumberFormat("ar-EG");
  const dates = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" });

  const byTeam = new Map<string, typeof rows>();
  for (const row of rows) {
    const team = row.team ?? "";
    if (!team) continue;
    byTeam.set(team, [...(byTeam.get(team) ?? []), row]);
  }
  const sides: Side[] = [...byTeam.entries()].map(([team, teamRows]) => {
    const ordered = [...teamRows].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    return { team, rows: ordered as ReturnType<typeof withRunningTotals>, best: ordered[0] as ReturnType<typeof withRunningTotals>[number] | undefined };
  }).sort((a, b) => b.rows.length - a.rows.length);

  const home = match?.homeTeam ? arabicTeamName(match.homeTeam) : sides[0] ? arabicTeamName(sides[0].team) : "";
  const away = match?.awayTeam ? arabicTeamName(match.awayTeam) : sides[1] ? arabicTeamName(sides[1].team) : "";
  const scoreline = match && match.homeScore !== undefined && match.awayScore !== undefined ? `${home} ${format.format(match.homeScore)}-${format.format(match.awayScore)} ${away}` : `${home} × ${away}`;
  const complete = sides.length >= 2 && sides.every((side) => side.rows.length >= 11);
  const formulaVersion = rows[0]?.formulaVersion ?? "1.0";
  const matchDate = rows[0]?.matchDate ?? match?.matchDate ?? "";

  if (!rows.length) {
    return <div className="space-y-3">
      <h1 className="font-display text-2xl text-lime">تقييم لاعبي المباراة</h1>
      <p className="rounded-xl border border-dashed border-line p-5">مفيش تقييمات مسجلة للمباراة دي.</p>
      <Link href="/ratings" className="font-bold text-lime hover:underline">كل التقييمات</Link>
    </div>;
  }

  return <div className="space-y-4">
    <header className="space-y-1">
      <h1 className="font-display text-2xl text-lime">تقييم لاعبي {home} و{away}: {scoreline}</h1>
      <p className="text-sm text-ink-muted">{rows[0]?.competition ? arabicTeamName(rows[0].competition) : ""}{matchDate ? ` · ${dates.format(new Date(`${matchDate}T12:00:00.000Z`))}` : ""} · إصدار الصيغة {formulaVersion} · المصدر: ESPN</p>
      {!complete ? <p className="rounded-lg border border-dashed border-line p-2 text-xs">التقييمات لسه مش كاملة على الفريقين، والصفحة دي بتتعرض للمراجعة بس.</p> : null}
    </header>
    {sides.map((side) => <section key={side.team} className="space-y-2 rounded-xl border border-line bg-surface-raised p-3">
      <h3 className="font-display text-lg text-ink">{arabicTeamName(side.team)}</h3>
      {side.best ? <p className="text-sm">الأفضل في المباراة: <Link href={`/players/${encodeURIComponent(side.best.playerId)}`} className="font-bold text-lime hover:underline">{arabicPlayerName(side.best.player)}</Link> بتقييم {format.format(side.best.rating)}</p> : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead><tr className="border-b border-line text-xs text-ink-muted">
            <th scope="col" className="px-2 py-1 text-start">اللاعب</th>
            <th scope="col" className="px-2 py-1 text-end">دقائق</th>
            <th scope="col" className="px-2 py-1 text-end">أهداف</th>
            <th scope="col" className="px-2 py-1 text-end">صناعة</th>
            <th scope="col" className="px-2 py-1 text-end">تقييم المباراة</th>
          </tr></thead>
          <tbody>{side.rows.map((row) => <tr key={row._id} className="border-b border-line/60 last:border-0">
            <td className="px-2 py-1"><Link href={`/players/${encodeURIComponent(row.playerId)}`} className="font-bold text-lime hover:underline">{arabicPlayerName(row.player)}</Link></td>
            <td className="px-2 py-1 text-end tabular-nums">{row.minutes === undefined ? "—" : format.format(row.minutes)}</td>
            <td className="px-2 py-1 text-end tabular-nums">{format.format(row.goals ?? 0)}</td>
            <td className="px-2 py-1 text-end tabular-nums">{format.format(row.assists ?? 0)}</td>
            <td className="px-2 py-1 text-end font-bold tabular-nums text-lime">{format.format(row.rating)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>)}
    <p className="text-xs">تقييم كل لاعب من الصيغة المنشورة إصدار {formulaVersion}، والصيغة نفسها على صفحة <Link href="/ratings/method" className="text-lime underline">طريقة الحساب</Link>. البيانات من ESPN لنفس المباراة.</p>
    <Link href="/ratings" className="font-bold text-lime hover:underline">كل التقييمات</Link>
  </div>;
}

export default function MatchRatingsPage({ params }: { params: Promise<{ id: string }> }) {
  return <ContentPage title="التقييمات" active="/statistics" eyebrow>
    <div className="space-y-5">
      <RatingsNav active="/ratings" />
      <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل تقييمات المباراة...</p>}><MatchRatings params={params} /></Suspense>
    </div>
  </ContentPage>;
}
