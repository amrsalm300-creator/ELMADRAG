import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { JsonLd, breadcrumbJsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { RatingsNav } from "@/components/RatingsNav";
import { arabicSlug, arabicTeamName } from "@/lib/match-day";
import { computeRecentForm } from "@/lib/team-form";
import { getAllPlayerMatches, getRecentFormMatches } from "@/sanity/lib/fetch";
import { CURRENT_SEASON, seasonSlug } from "@/lib/ratings/season";

export const metadata: Metadata = pageMetadata({ title: "كل الفرق · تقييمات الموسم | المدرج", description: "كل فريق له تقييمات لاعبين في الموسم، ولكل فريق صفحة بلاعبيه.", path: "/ratings/teams" });

type TeamEntry = { team: string; slug: string; players: number; matches: number; minutes: number };

function buildTeams(rows: Awaited<ReturnType<typeof getAllPlayerMatches>>): TeamEntry[] {
  const teams = new Map<string, { team: string; slug: string; players: Set<string>; matches: Set<string>; minutes: number }>();
  for (const row of rows) {
    if (!row.team) continue;
    const slug = arabicSlug(row.team);
    if (!slug) continue;
    const entry = teams.get(slug) ?? { team: arabicTeamName(row.team), slug, players: new Set<string>(), matches: new Set<string>(), minutes: 0 };
    entry.players.add(row.playerId);
    entry.matches.add(row.matchId);
    entry.minutes += row.minutes ?? 0;
    teams.set(slug, entry);
  }
  return [...teams.values()]
    .map((entry) => ({ team: entry.team, slug: entry.slug, players: entry.players.size, matches: entry.matches.size, minutes: entry.minutes }))
    .sort((a, b) => b.players - a.players || a.team.localeCompare(b.team, "ar"));
}

async function AllTeams() {
  await connection();
  const [rows, recent] = await Promise.all([getAllPlayerMatches(CURRENT_SEASON), getRecentFormMatches()]);
  const teams = buildTeams(rows);
  const form = new Map(computeRecentForm(recent.matches).map((item) => [item.slug, item]));
  const format = new Intl.NumberFormat("ar-EG");
  return <div className="space-y-4">
    <RatingsNav active="/ratings/teams" />
    <p>كل فريق عنده تقييمات لاعبين في موسم {CURRENT_SEASON}، ولكل فريق صفحة بلاعبيه وتقييم كل لاعب في الموسم. الفرق اللي ليها نتائج مكتملة في آخر ثلاثة أيام بيظهر جنبها مؤشر الفورمة القصير.</p>
    <p className="text-xs">{format.format(teams.length)} فريق · <Link className="font-bold text-lime underline" href={`/ratings/players?season=${seasonSlug(CURRENT_SEASON)}`}>كل اللاعبين</Link> · <Link className="font-bold text-lime underline" href="/ratings/players/directory">اللاعبون بالفريق</Link></p>
    {teams.length ? <ul className="grid gap-3 sm:grid-cols-2">{teams.map((team) => {
      const recentForm = form.get(team.slug);
      return <li key={team.slug} className="rounded-xl border border-line bg-surface-raised p-4">
        <Link href={`/teams/${encodeURIComponent(team.slug)}`} className="font-display text-lg font-bold text-lime hover:underline">{team.team}</Link>
        <p className="mt-2 text-sm">{format.format(team.players)} لاعب · {format.format(team.matches)} مباراة · {format.format(team.minutes)} دقيقة</p>
        {recentForm && <p className="mt-1 text-xs text-ink-muted">فورمة آخر ثلاثة أيام {format.format(recentForm.score)} من ١٠٠ · {format.format(recentForm.matches)} مباراة</p>}
      </li>;
    })}</ul> : <p className="rounded-xl border border-dashed border-line p-5">مفيش فرق لها تقييمات مسجلة لحد دلوقتي.</p>}
    <Link href="/ratings" className="font-bold text-lime hover:underline">العودة إلى تقييم الفرق</Link>
  </div>;
}

export default function TeamRatingsIndexPage() {
  return <ContentPage title="كل الفرق" active="/statistics">
    <JsonLd data={[
      { "@context": "https://schema.org", "@type": "CollectionPage", name: "كل الفرق", url: absoluteUrl("/ratings/teams") },
      breadcrumbJsonLd([{ name: "الرئيسية", path: "/" }, { name: "التقييمات", path: "/ratings" }, { name: "كل الفرق", path: "/ratings/teams" }]),
    ]} />
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل الفرق...</p>}><AllTeams /></Suspense>
  </ContentPage>;
}
