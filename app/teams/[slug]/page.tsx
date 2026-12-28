import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/ContentPage";
import { JsonLd, breadcrumbJsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { arabicSlug, arabicTeamName, decodeRouteSlug } from "@/lib/match-day";
import { arabicPlayerName } from "@/lib/player-names";
import { computeRecentForm } from "@/lib/team-form";
import { ArticleGrid } from "@/components/Articles";
import { BIG_TEAMS, filterByKind } from "@/lib/taxonomy";
import { getLatestPosts, getAllPlayerMatches, getRecentFormMatches, getSeasonPlayerRatings } from "@/sanity/lib/fetch";
import { CURRENT_SEASON, seasonSlug, withRunningTotals } from "@/lib/ratings/season";
import { teamHasRealContent } from "@/lib/seo-indexing";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug: routeSlug } = await params;
  const slug = decodeRouteSlug(routeSlug);
  // الـ slug معمول من اسم الفريق بالعربي والمسافات شرط، فبنرجّعه اسم مقروء.
  const name = BIG_TEAMS.find((item) => arabicSlug(item.title) === slug)?.title ?? slug.replace(/-/gu, " ");
  return pageMetadata({
    title: `${name}: الفورمة وتقييم اللاعبين ${CURRENT_SEASON} | المدرج`,
    description: `صفحة ${name} على المدرج: فورمة آخر المباريات ونتايجها، وتقييمات لاعبي ${name} التراكمية في موسم ${CURRENT_SEASON}، وآخر التحليلات.`,
    path: `/teams/${encodeURIComponent(slug)}`,
    // صفحات الفرق لسه من غير نص مكتوب، فبتفضل noindex,follow ومش في خريطة الموقع.
    // الشرط في lib/seo-indexing.ts (teamHasRealContent).
    noindex: !teamHasRealContent(),
  });
}

async function TeamDetails({ params }: { params: Promise<{ slug: string }> }) {
  // الرابط ممكن يوصل مرمّز (%D8%A7...)؛ بنفك الترميز قبل أي استخدام،
  // والاسم اللي بيتعرض بييجي من البيانات نفسها مش من الرابط.
  const { slug: routeSlug } = await params;
  const slug = decodeRouteSlug(routeSlug);
  await connection();
  const [recent, seasonRecords, matchRows] = await Promise.all([getRecentFormMatches(), getSeasonPlayerRatings(), getAllPlayerMatches(CURRENT_SEASON)]);
  const rating = computeRecentForm(recent.matches).find((item) => item.slug === slug);
  const seasonPlayers = seasonRecords.filter((record) => arabicSlug(record.club) === slug).sort((a, b) => b.score - a.score);
  const teamFromRatings = matchRows.find((row) => arabicSlug(row.team ?? "") === slug)?.team;
  const team = rating?.team ?? seasonPlayers[0]?.club ?? (teamFromRatings ? arabicTeamName(teamFromRatings) : "");
  const format = new Intl.NumberFormat("ar-EG");
  const teamPlayerRows = new Map<string, { player: string; playerId: string; rows: typeof matchRows }>();
  for (const row of matchRows) {
    if (arabicSlug(row.team ?? "") !== slug) continue;
    const entry = teamPlayerRows.get(row.playerId) ?? { player: row.player, playerId: row.playerId, rows: [] };
    entry.rows.push(row);
    teamPlayerRows.set(row.playerId, entry);
  }
  const teamPlayers = [...teamPlayerRows.values()].map((entry) => {
    const running = withRunningTotals(entry.rows);
    const last = running.at(-1);
    return { player: entry.player, playerId: entry.playerId, matches: running.length, total: last?.cumulative ?? 0, minutes: entry.rows.reduce((sum, row) => sum + (row.minutes ?? 0), 0), lastRating: last?.rating, lastOpponent: last?.opponent, lastDate: last?.matchDate };
  }).sort((a, b) => b.total - a.total);
  const dates = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" });
  const dateRange = `${dates.format(new Date(`${recent.start}T12:00:00.000Z`))} – ${dates.format(new Date(`${recent.end}T12:00:00.000Z`))}`;

  // فريق مالوش أي بيانات: صفحة 404 (والـ proxy بيرجّع الحالة 404 قبلها في الغالب).
  if (!team) notFound();

  return <div className="space-y-6">
    <JsonLd data={[
      { "@context": "https://schema.org", "@type": "SportsTeam", name: team, url: absoluteUrl(`/teams/${encodeURIComponent(slug)}`) },
      breadcrumbJsonLd([{ name: "الرئيسية", path: "/" }, { name: "التقييمات", path: "/ratings" }, { name: team, path: `/teams/${encodeURIComponent(slug)}` }]),
    ]} />
    <h1 className="font-display text-3xl text-lime">{team}</h1>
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
      <h3 className="font-display text-xl text-ink">تقييمات اللاعبين التراكمية · {CURRENT_SEASON}</h3>
      {teamPlayers.length ? <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[520px] text-sm">
          <thead><tr className="border-b border-line bg-surface-sunken text-xs text-ink-muted">
            <th scope="col" className="px-3 py-2 text-start">اللاعب</th>
            <th scope="col" className="px-3 py-2 text-end">مباريات</th>
            <th scope="col" className="px-3 py-2 text-end">دقائق</th>
            <th scope="col" className="px-3 py-2 text-end">آخر مباراة</th>
            <th scope="col" className="px-3 py-2 text-end">الإجمالي التراكمي</th>
          </tr></thead>
          <tbody>{teamPlayers.map((player) => <tr key={player.playerId} className="border-b border-line/60 last:border-0">
            <td className="px-3 py-2"><Link href={`/players/${encodeURIComponent(player.playerId)}?season=${seasonSlug(CURRENT_SEASON)}`} className="font-bold text-lime hover:underline">{arabicPlayerName(player.player)}</Link></td>
            <td className="px-3 py-2 text-end tabular-nums">{format.format(player.matches)}</td>
            <td className="px-3 py-2 text-end tabular-nums">{format.format(player.minutes)}</td>
            <td className="px-3 py-2 text-end tabular-nums">{player.lastRating === undefined ? "—" : format.format(player.lastRating)}</td>
            <td className="px-3 py-2 text-end font-bold tabular-nums text-lime">{format.format(player.total)}</td>
          </tr>)}</tbody>
        </table>
      </div> : <p>مفيش تقييمات تراكمية مسجلة للاعبي الفريق في {CURRENT_SEASON} لحد دلوقتي.</p>}
      <h3 className="font-display text-xl text-ink">تقييم لاعبي الموسم</h3>
      {seasonPlayers.length ? <div className="space-y-2">{seasonPlayers.map((player) => <article key={player._id} className="rounded-lg border border-line bg-surface-raised p-3"><Link className="font-bold text-lime hover:underline" href={`/players/${encodeURIComponent(player.slug)}`}>{player.player}</Link><p className="mt-1 text-xs">{player.season} · التقييم {format.format(player.score)} · {player.sourceName}</p></article>)}</div> : <p>تحليلات الموسم للاعبين لم تُنشر بعد من مصدر بيانات معتمد.</p>}
    </section>
    <Link className="font-bold text-lime hover:underline" href="/ratings">كل تقييمات الفورمة</Link>
  </div>;
}

/** التقييمات والتحليلات اللي اتنشرت للفريق ده من لوحة التحكم (لو من الفرق الكبرى). */
async function TeamArticles({ params }: { params: Promise<{ slug: string }> }) {
  const slug = decodeRouteSlug((await params).slug);
  await connection();
  const team = BIG_TEAMS.find((item) => arabicSlug(item.title) === slug || (item.aliases ?? []).some((alias) => arabicSlug(alias) === slug));
  if (!team) return null;
  const posts = await getLatestPosts(1000);
  const ratings = filterByKind(posts, { section: "football", type: "ratings", team: team.value });
  const analysis = filterByKind(posts, { section: "football", type: "analysis", team: team.value });
  return <div className="mt-6 space-y-6">
    <section className="space-y-3">
      <h3 className="font-display text-xl text-lime">تقييمات {team.title}</h3>
      <ArticleGrid posts={ratings.slice(0, 6)} empty={`لسه مفيش تقييمات منشورة لـ${team.title}.`} />
      {ratings.length > 6 && <Link className="font-bold text-lime hover:underline" href={`/articles?type=ratings&team=${team.value}`}>كل التقييمات ←</Link>}
    </section>
    <section className="space-y-3">
      <h3 className="font-display text-xl text-lime">تحليلات {team.title}</h3>
      <ArticleGrid posts={analysis.slice(0, 6)} empty={`لسه مفيش تحليلات منشورة لـ${team.title}.`} />
      {analysis.length > 6 && <Link className="font-bold text-lime hover:underline" href={`/analysis?team=${team.value}`}>كل التحليلات ←</Link>}
    </section>
  </div>;
}

export default function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  return <ContentPage title="صفحة الفريق" active="/statistics" eyebrow>
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل بيانات الفريق...</p>}><TeamDetails params={params} /></Suspense>
    <Suspense fallback={null}><TeamArticles params={params} /></Suspense>
  </ContentPage>;
}
