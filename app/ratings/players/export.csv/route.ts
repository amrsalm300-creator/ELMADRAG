import { connection } from "next/server";
import { getAllPlayerMatches } from "@/sanity/lib/fetch";
import { bulkCsv, seasonFromSlug, seasonSlug, withRunningTotals } from "@/lib/ratings/season";

export async function GET(request: Request) {
  await connection();
  const season = seasonFromSlug(new URL(request.url).searchParams.get("season") ?? undefined);
  const rows = await getAllPlayerMatches(season);
  const byPlayer = new Map<string, { player: string; team?: string; rows: typeof rows }>();
  for (const row of rows) {
    const entry = byPlayer.get(row.playerId) ?? { player: row.player, team: row.team, rows: [] };
    entry.rows.push(row);
    byPlayer.set(row.playerId, entry);
  }
  const groups = [...byPlayer.values()].map((entry) => ({ player: entry.player, team: entry.team, rows: withRunningTotals(entry.rows) }));
  const csv = bulkCsv({ season, groups });
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="elmadrag_players_${seasonSlug(season)}_ratings.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
