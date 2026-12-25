import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { JsonLd, breadcrumbJsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { arabicTeamName, decodeRouteSlug } from "@/lib/match-day";
import { arabicPlayerName } from "@/lib/player-names";
import { getPlayerMatches } from "@/sanity/lib/fetch";
import { CURRENT_SEASON, SEASONS, seasonFromSlug, seasonSlug, seasonTotals, withRunningTotals } from "@/lib/ratings/season";
import { playerHasRealContent } from "@/lib/seo-indexing";

function statLine(row: { positionGroup?: string; stats?: { tacklesWon?: number; tacklesAttempted?: number; duelsWon?: number; duelsAttempted?: number; aerialWon?: number; aerialAttempted?: number; accuratePasses?: number; passesAttempted?: number; keyPasses?: number }; goals?: number; assists?: number }) {
  const pair = (label: string, won?: number, total?: number) => (won === undefined && total === undefined ? null : `${label} ${won ?? 0} من ${total ?? 0}`);
  const parts: (string | null)[] = [];
  if (row.positionGroup === "DF") {
    parts.push(pair("تدخلات", row.stats?.tacklesWon, row.stats?.tacklesAttempted));
    parts.push(pair("ثنائيات", row.stats?.duelsWon, row.stats?.duelsAttempted));
    parts.push(pair("هوائية", row.stats?.aerialWon, row.stats?.aerialAttempted));
    parts.push(pair("تمريرات", row.stats?.accuratePasses, row.stats?.passesAttempted));
  } else {
    parts.push(`مساهمات ${(row.goals ?? 0) + (row.assists ?? 0)}`);
    parts.push(row.stats?.keyPasses === undefined ? null : `تمريرات مفتاحية ${row.stats.keyPasses}`);
  }
  return parts.filter(Boolean).join(" · ");
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const playerId = decodeRouteSlug(slug);
  const path = `/players/${encodeURIComponent(playerId)}`;
  // الموسم الحالي الأول، ولو اللاعب مالوش تقييمات فيه بناخد أحدث موسم ليه فيه تقييمات.
  let season = CURRENT_SEASON;
  let rows = await getPlayerMatches(playerId, season);
  for (const item of SEASONS) {
    if (rows.length) break;
    season = item;
    rows = await getPlayerMatches(playerId, item);
  }
  if (!rows.length) {
    return pageMetadata({ title: "تقييم اللاعب | المدرج", description: "مفيش تقييمات مسجلة للاعب ده لحد دلوقتي.", path, noindex: true });
  }
  const name = arabicPlayerName(rows[0].player);
  const team = rows[0].team ? arabicTeamName(rows[0].team) : "";
  const totals = seasonTotals(rows);
  const format = new Intl.NumberFormat("ar-EG");
  return pageMetadata({
    title: `${name}: تقييمه مباراة بمباراة ${season} | المدرج`,
    description: `تقييم ${name}${team ? ` لاعب ${team}` : ""} في موسم ${season}: ${format.format(totals.matches)} مباراة، ${format.format(totals.minutes)} دقيقة، ${format.format(totals.goals)} أهداف، والتقييم التراكمي ${format.format(totals.rating)}.`,
    path,
    noindex: !playerHasRealContent({ prose: null }),
  });
}

async function PlayerContents({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ season?: string }> }) {
  const { slug: routeSlug } = await params;
  const playerId = decodeRouteSlug(routeSlug);
  const { season: seasonParam } = await searchParams;
  const season = seasonFromSlug(seasonParam);
  await connection();
  const rows = await getPlayerMatches(playerId, season);
  const running = withRunningTotals(rows);
  const totals = seasonTotals(rows);
  const format = new Intl.NumberFormat("ar-EG");
  const dates = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" });
  const player = rows[0]?.player ?? "";
  const team = rows[0]?.team ?? "";
  const formulaVersion = rows[0]?.formulaVersion ?? "1.0";
  const cards = (yellow: number, red: number) => [yellow ? `${format.format(yellow)} صفراء` : "", red ? `${format.format(red)} حمراء` : ""].filter(Boolean).join(" · ") || "—";

  if (!rows.length) {
    return <div className="space-y-4">
      <h1 className="font-display text-3xl text-lime">تقييم اللاعب</h1>
      <p className="rounded-xl border border-dashed border-line p-5">مفيش تقييمات مسجلة للاعب ده في موسم {season} لحد دلوقتي.</p>
      <Link className="font-bold text-lime hover:underline" href="/ratings/players">كل تقييمات اللاعبين</Link>
    </div>;
  }

  return <div className="space-y-5">
    <JsonLd data={[
      {
        "@context": "https://schema.org",
        "@type": "Person",
        name: arabicPlayerName(player),
        url: absoluteUrl(`/players/${encodeURIComponent(playerId)}`),
        ...(team ? { memberOf: { "@type": "SportsTeam", name: arabicTeamName(team) } } : {}),
      },
      breadcrumbJsonLd([{ name: "الرئيسية", path: "/" }, { name: "التقييمات", path: "/ratings" }, { name: arabicPlayerName(player), path: `/players/${encodeURIComponent(playerId)}` }]),
    ]} />
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-3xl text-lime">{arabicPlayerName(player)}</h1>
        <p className="mt-1 text-sm">{arabicTeamName(team)} · موسم {season}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {SEASONS.map((item) => <Link key={item} href={`/players/${encodeURIComponent(playerId)}?season=${seasonSlug(item)}`} className={`rounded-lg border border-line px-3 py-1 font-bold ${item === season ? "bg-lime text-on-lime" : "text-ink-muted hover:text-lime"}`}>{item}</Link>)}
        <a href={`/players/${encodeURIComponent(playerId)}/ratings.csv?season=${seasonSlug(season)}`} download className="rounded-lg bg-surface-raised px-3 py-1 font-bold text-lime hover:bg-surface">تنزيل ملف اللاعب CSV</a>
      </div>
    </div>

    <section className="grid gap-3 sm:grid-cols-4">
      {[["التقييم التراكمي", format.format(totals.rating)], ["مباريات", format.format(totals.matches)], ["دقائق", format.format(totals.minutes)], ["أهداف", format.format(totals.goals)]].map(([label, value]) => <div key={label} className="rounded-xl border border-line bg-surface-raised p-3"><p className="text-xs text-ink-muted">{label}</p><p className="mt-1 font-display text-2xl text-lime">{value}</p></div>)}
    </section>

    <section className="space-y-2">
      <h3 className="font-display text-xl text-ink">مباراة بمباراة</h3>
      <p className="text-xs">كل سطر بيضيف تقييم المباراة على الإجمالي اللي قبله. الصيغة ثابتة من أول الموسم (إصدار {formulaVersion}) وموجودة بالتفصيل في <Link className="font-bold text-lime underline" href="/ratings/method">طريقة الحساب</Link>.</p>
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[720px] text-sm">
          <thead><tr className="border-b border-line bg-surface-sunken text-xs text-ink-muted">
            <th scope="col" className="px-2 py-2 text-start">التاريخ</th>
            <th scope="col" className="px-2 py-2 text-start">المسابقة</th>
            <th scope="col" className="px-2 py-2 text-start">الخصم</th>
            <th scope="col" className="px-2 py-2 text-end">دقائق</th>
            <th scope="col" className="px-2 py-2 text-end">أهداف</th>
            <th scope="col" className="px-2 py-2 text-end">صناعة</th>
            <th scope="col" className="px-2 py-2 text-start">كروت</th>
            <th scope="col" className="px-2 py-2 text-start">إحصاءات المباراة</th>
            <th scope="col" className="px-2 py-2 text-end">تقييم المباراة</th>
            <th scope="col" className="px-2 py-2 text-end">الإجمالي التراكمي</th>
          </tr></thead>
          <tbody>{running.map((row) => <tr key={row._id} className="border-b border-line/60 last:border-0">
            <td className="px-2 py-2 whitespace-nowrap">{dates.format(new Date(`${row.matchDate}T12:00:00.000Z`))}</td>
            <td className="px-2 py-2">{row.competition ? arabicTeamName(row.competition) : "—"}</td>
            <td className="px-2 py-2">{row.opponent ? arabicTeamName(row.opponent) : "—"}</td>
            <td className="px-2 py-2 text-end tabular-nums">{row.minutes === undefined ? "—" : format.format(row.minutes)}</td>
            <td className="px-2 py-2 text-end tabular-nums">{format.format(row.goals ?? 0)}</td>
            <td className="px-2 py-2 text-end tabular-nums">{format.format(row.assists ?? 0)}</td>
            <td className="px-2 py-2 text-xs">{cards(row.yellowCards ?? 0, row.redCards ?? 0)}</td>
            <td className="px-2 py-2 text-xs">{statLine(row) || "—"}</td>
            <td className="px-2 py-2 text-end tabular-nums">{format.format(row.rating)}</td>
            <td className="px-2 py-2 text-end font-bold tabular-nums text-lime">{format.format(row.cumulative)}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p className="text-xs">إحصاءات المباراة من ESPN لنفس المباراة: للمدافع التدخلات والثنائيات والهوائية والتمريرات، وللمهاجم والوسط مساهمات الأهداف والتمريرات المفتاحية. أي إحصاء مش منشور بيسيب الخانة فاضية، مش صفر. المصدر: ESPN لبيانات المباريات والدقائق والكروت. الدقائق محسوبة من أحداث التبديل، ولو مفيش حدث تبديل للاعب بتتحسب من بداية أو نهاية الماتش.</p>
    </section>
    <Link className="font-bold text-lime hover:underline" href="/ratings/players">كل تقييمات اللاعبين</Link>
  </div>;
}

export default function PlayerPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ season?: string }> }) {
  return <ContentPage title="تقييم اللاعب" active="/ratings" eyebrow>
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل تقييمات اللاعب...</p>}><PlayerContents params={params} searchParams={searchParams} /></Suspense>
  </ContentPage>;
}
