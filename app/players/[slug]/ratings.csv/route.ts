import { connection } from "next/server";
import { getPlayerMatches } from "@/sanity/lib/fetch";
import { playerCsv, playerSlug, seasonFromSlug, seasonSlug, withRunningTotals } from "@/lib/ratings/season";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const playerId = decodeURIComponent(slug);
  const season = seasonFromSlug(new URL(request.url).searchParams.get("season") ?? undefined);
  const rows = await getPlayerMatches(playerId, season);
  if (!rows.length) return new Response("لا توجد تقييمات لهذا اللاعب في هذا الموسم\n", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const player = rows[0].player;
  const csv = playerCsv({ player, team: rows[0].team, season, formulaVersion: rows[0].formulaVersion, rows: withRunningTotals(rows) });
  const filename = `${playerSlug(player)}_${seasonSlug(season)}_ratings.csv`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
