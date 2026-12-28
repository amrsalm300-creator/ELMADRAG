import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { JsonLd, breadcrumbJsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { RatingsNav } from "@/components/RatingsNav";
import { arabicTeamName } from "@/lib/match-day";
import { arabicPlayerName } from "@/lib/player-names";
import { getAllPlayerMatches } from "@/sanity/lib/fetch";
import { listingMeta } from "@/lib/listings";
import { CURRENT_SEASON, SEASONS, seasonFromSlug, seasonSlug, withRunningTotals } from "@/lib/ratings/season";

const TITLE = "تقييمات اللاعبين | المدرج";
const DESCRIPTION = "تقييم تراكمي لكل لاعب من مبارياته في الموسم.";
/** عدد اللاعبين في صفحة واحدة. */
const PLAYERS_PAGE_SIZE = 100;

/**
 * الموسم الحالي هو الأصل (/ratings/players من غير باراميتر)، وأي موسم تاني ليه رابطه.
 * كل صفحة في الترقيم بتعمل canonical لنفسها، والصفحة اللي بعد آخر صفحة بترجع noindex,follow.
 */
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ season?: string; page?: string }> }): Promise<Metadata> {
  const { season: seasonParam, page: pageParam } = await searchParams;
  const season = seasonFromSlug(seasonParam);
  const rows = await getAllPlayerMatches(season);
  const players = new Set(rows.map((row) => row.playerId)).size;
  const basePath = season === CURRENT_SEASON ? "/ratings/players" : `/ratings/players?season=${seasonSlug(season)}`;
  const listing = listingMeta({ basePath, pageParam, count: players, pageSize: PLAYERS_PAGE_SIZE });
  return pageMetadata({ title: TITLE, description: DESCRIPTION, path: listing.path, noindex: listing.noindex });
}

async function PlayersIndex({ searchParams }: { searchParams: Promise<{ season?: string; page?: string }> }) {
  const { season: seasonParam, page: pageParam } = await searchParams;
  const season = seasonFromSlug(seasonParam);
  await connection();
  const rows = await getAllPlayerMatches(season);
  const format = new Intl.NumberFormat("ar-EG");
  const byPlayer = new Map<string, { player: string; team?: string; playerId: string; rows: typeof rows }>();
  for (const row of rows) {
    const entry = byPlayer.get(row.playerId) ?? { player: row.player, team: row.team, playerId: row.playerId, rows: [] };
    entry.rows.push(row);
    byPlayer.set(row.playerId, entry);
  }
  const players = [...byPlayer.values()].map((entry) => {
    const running = withRunningTotals(entry.rows);
    return { ...entry, matches: running.length, total: running.at(-1)?.cumulative ?? 0, minutes: entry.rows.reduce((sum, row) => sum + (row.minutes ?? 0), 0) };
  }).sort((a, b) => b.total - a.total);
  const pageSize = 100;
  const pageCount = Math.max(1, Math.ceil(players.length / pageSize));
  const requestedPage = Number.parseInt(pageParam ?? "1", 10);
  const page = Number.isFinite(requestedPage) ? Math.min(Math.max(requestedPage, 1), pageCount) : 1;
  const pagePlayers = players.slice((page - 1) * pageSize, page * pageSize);
  const pageHref = (target: number) => `/ratings/players?season=${seasonSlug(season)}&page=${target}`;
  const pageNumbers = Array.from({ length: pageCount }, (_, index) => index + 1)
    .filter((number) => number === 1 || number === pageCount || Math.abs(number - page) <= 2);

  return <div className="space-y-4">
    <RatingsNav active="/ratings/players" />
    <p>التقييم تراكمي: كل مباراة بتضيف تقييمها على إجمالي اللاعب من المباريات اللي قبلها. الموسم بيبدأ من صفر، والصيغة ثابتة من أول الموسم — <Link className="font-bold text-lime underline" href="/ratings/method">طريقة الحساب</Link>.</p>
    <div className="flex flex-wrap items-center gap-2 text-sm">
      {SEASONS.map((item) => <Link key={item} href={`/ratings/players?season=${seasonSlug(item)}`} className={`rounded-lg border border-line px-3 py-1 font-bold ${item === season ? "bg-lime text-on-lime" : "text-ink-muted hover:text-lime"}`}>{item}</Link>)}
      <a href={`/ratings/players/export.csv?season=${seasonSlug(season)}`} download className="rounded-lg bg-surface-raised px-3 py-1 font-bold text-lime hover:bg-surface">تنزيل كل اللاعبين CSV</a>
    </div>
    {players.length ? <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-[640px] text-sm">
        <thead><tr className="border-b border-line bg-surface-sunken text-xs text-ink-muted">
          <th scope="col" className="px-3 py-2 text-start">#</th>
          <th scope="col" className="px-3 py-2 text-start">اللاعب</th>
          <th scope="col" className="px-3 py-2 text-start">الفريق</th>
          <th scope="col" className="px-3 py-2 text-end">مباريات</th>
          <th scope="col" className="px-3 py-2 text-end">دقائق</th>
          <th scope="col" className="px-3 py-2 text-end">الإجمالي التراكمي</th>
        </tr></thead>
        <tbody>{pagePlayers.map((entry, index) => <tr key={entry.playerId} className="border-b border-line/60 last:border-0">
          <td className="px-3 py-2">{format.format((page - 1) * pageSize + index + 1)}</td>
          <td className="px-3 py-2"><Link href={`/players/${encodeURIComponent(entry.playerId)}?season=${seasonSlug(season)}`} className="font-bold text-lime hover:underline">{arabicPlayerName(entry.player)}</Link></td>
          <td className="px-3 py-2">{entry.team ? arabicTeamName(entry.team) : "—"}</td>
          <td className="px-3 py-2 text-end tabular-nums">{format.format(entry.matches)}</td>
          <td className="px-3 py-2 text-end tabular-nums">{format.format(entry.minutes)}</td>
          <td className="px-3 py-2 text-end font-bold tabular-nums text-lime">{format.format(entry.total)}</td>
        </tr>)}</tbody>
      </table>
    </div> : <p className="rounded-xl border border-dashed border-line p-5">مفيش تقييمات لاعبين مسجلة لموسم {season} لحد دلوقتي.</p>}
    {players.length > pageSize && <nav aria-label="صفحات اللاعبين" className="flex flex-wrap items-center gap-1 text-sm">
      {page > 1 && <Link href={pageHref(page - 1)} className="rounded-lg border border-line px-3 py-1 font-bold text-lime hover:bg-surface">السابق</Link>}
      {pageNumbers.map((number, position) => <span key={number} className="flex items-center gap-1">
        {position > 0 && number - pageNumbers[position - 1] > 1 && <span className="px-1 text-ink-muted">…</span>}
        <Link href={pageHref(number)} aria-current={number === page ? "page" : undefined} className={`rounded-lg border border-line px-3 py-1 font-bold ${number === page ? "bg-lime text-on-lime" : "text-ink-muted hover:text-lime"}`}>{format.format(number)}</Link>
      </span>)}
      {page < pageCount && <Link href={pageHref(page + 1)} className="rounded-lg border border-line px-3 py-1 font-bold text-lime hover:bg-surface">التالي</Link>}
    </nav>}
    <p className="text-xs">{format.format(players.length)} لاعب في القائمة · صفحة {format.format(page)} من {format.format(pageCount)} · <Link className="font-bold text-lime underline" href="/ratings/players/directory">اللاعبون بالفريق</Link> · الموسم الحالي {CURRENT_SEASON}.</p>
    <Link className="font-bold text-lime hover:underline" href="/ratings">العودة إلى تقييم الفرق</Link>
  </div>;
}

export default function PlayersRatingsPage({ searchParams }: { searchParams: Promise<{ season?: string }> }) {
  return <ContentPage title="تقييمات اللاعبين" active="/ratings">
    <JsonLd data={[
      { "@context": "https://schema.org", "@type": "CollectionPage", name: "تقييمات اللاعبين", url: absoluteUrl("/ratings/players") },
      breadcrumbJsonLd([{ name: "الرئيسية", path: "/" }, { name: "التقييمات", path: "/ratings" }, { name: "تقييمات اللاعبين", path: "/ratings/players" }]),
    ]} />
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل تقييمات اللاعبين...</p>}><PlayersIndex searchParams={searchParams} /></Suspense>
  </ContentPage>;
}
