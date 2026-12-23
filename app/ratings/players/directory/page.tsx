import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { RatingsNav } from "@/components/RatingsNav";
import { arabicSlug, arabicTeamName } from "@/lib/match-day";
import { arabicPlayerName } from "@/lib/player-names";
import { getAllPlayerMatches } from "@/sanity/lib/fetch";
import { CURRENT_SEASON, seasonSlug, withRunningTotals } from "@/lib/ratings/season";

export const metadata: Metadata = pageMetadata({ title: "اللاعبون بالفريق | المدرج", description: "كل لاعب له تقييمات هذا الموسم، مرتبًا تحت فريقه، مع رابط لصفحته.", path: "/ratings/players/directory" });

async function Directory() {
  await connection();
  const rows = await getAllPlayerMatches(CURRENT_SEASON);
  const format = new Intl.NumberFormat("ar-EG");
  const teams = new Map<string, { team: string; slug: string; players: Map<string, { player: string; playerId: string; rows: typeof rows }> }>();
  for (const row of rows) {
    const slug = arabicSlug(row.team ?? "") || "بدون-فريق";
    const entry = teams.get(slug) ?? { team: row.team ? arabicTeamName(row.team) : "بدون فريق", slug, players: new Map() };
    const player = entry.players.get(row.playerId) ?? { player: row.player, playerId: row.playerId, rows: [] };
    player.rows.push(row);
    entry.players.set(row.playerId, player);
    teams.set(slug, entry);
  }
  const ordered = [...teams.values()].sort((a, b) => a.team.localeCompare(b.team, "ar"));
  const totalPlayers = ordered.reduce((sum, team) => sum + team.players.size, 0);

  return <div className="space-y-4">
    <RatingsNav active="/ratings/players" />
    <p>كل لاعب عنده تقييمات في موسم {CURRENT_SEASON}، تحت فريقه. دوس على اسم اللاعب تفتح صفحته بتقييم كل مباراة والإجمالي التراكمي.</p>
    <p className="text-xs">{format.format(totalPlayers)} لاعب في {format.format(ordered.length)} فريق · <Link className="font-bold text-lime underline" href={`/ratings/players?season=${seasonSlug(CURRENT_SEASON)}`}>الترتيب الكامل</Link> · <Link className="font-bold text-lime underline" href="/ratings/teams">كل الفرق</Link></p>
    {/* الصفحة كانت بتعرض كل اللاعيبة (آلاف الروابط) فحجمها وصل ٣ ميجا. دلوقتي كل فريق بأحسن ٣ لاعيبة،
        والقايمة الكاملة في صفحة الفريق. كل صفحات اللاعيبة لسه موجودة في خريطة الموقع. */}
    <ul className="grid gap-3 sm:grid-cols-2 [&_a]:font-bold [&_a]:text-lime [&_a:hover]:underline">
      {ordered.map((team) => {
        const top = [...team.players.values()]
          .map((player) => ({ player: player.player, playerId: player.playerId, total: withRunningTotals(player.rows).at(-1)?.cumulative ?? 0 }))
          .sort((a, b) => b.total - a.total)
          .slice(0, 3);
        return <li key={team.slug} className="rounded-xl border border-line bg-surface-raised p-4">
          <p className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-display text-lg text-ink">{team.team}</span>
            <span className="text-xs text-ink-muted">{format.format(team.players.size)} لاعب</span>
          </p>
          <p className="mt-1 text-sm">الأعلى تقييمًا: {top.map((player, index) => <span key={player.playerId}>{index > 0 && " · "}<a href={`/players/${encodeURIComponent(player.playerId)}`}>{arabicPlayerName(player.player)}</a></span>)}</p>
          {team.slug !== "بدون-فريق" && <p className="mt-2 text-xs"><a href={`/teams/${encodeURIComponent(team.slug)}`}>كل لاعيبة {team.team} ←</a></p>}
        </li>;
      })}
    </ul>
  </div>;
}

export default function PlayersDirectoryPage() {
  return <ContentPage title="اللاعبون بالفريق" active="/ratings">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل اللاعبين...</p>}><Directory /></Suspense>
  </ContentPage>;
}
