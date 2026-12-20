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
    {ordered.map((team) => <details key={team.slug} className="rounded-xl border border-line bg-surface-raised">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 p-4">
        <span className="font-display text-lg text-ink">{team.team}</span>
        <span className="text-xs text-ink-muted">{format.format(team.players.size)} لاعب · <Link className="font-bold text-lime underline" href={`/teams/${encodeURIComponent(team.slug)}`}>صفحة الفريق</Link></span>
      </summary>
      <ul className="grid gap-1 border-t border-line p-3 sm:grid-cols-2">
        {[...team.players.values()]
          .map((player) => {
            const running = withRunningTotals(player.rows);
            return { player: player.player, playerId: player.playerId, matches: running.length, total: running.at(-1)?.cumulative ?? 0 };
          })
          .sort((a, b) => b.total - a.total)
          .map((player) => <li key={player.playerId} className="flex items-center justify-between gap-2 border-b border-line/40 px-1 py-1 text-sm last:border-0">
            <Link href={`/players/${encodeURIComponent(player.playerId)}?season=${seasonSlug(CURRENT_SEASON)}`} className="font-bold text-lime hover:underline">{arabicPlayerName(player.player)}</Link>
            <span className="text-xs text-ink-muted">{format.format(player.matches)} مباراة · {format.format(player.total)}</span>
          </li>)}
      </ul>
    </details>)}
  </div>;
}

export default function PlayersDirectoryPage() {
  return <ContentPage title="اللاعبون بالفريق" active="/ratings">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل اللاعبين...</p>}><Directory /></Suspense>
  </ContentPage>;
}
