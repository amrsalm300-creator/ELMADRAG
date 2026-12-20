import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { MatchesPanel } from "@/components/MatchesPanel";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { arabicTeamName, matchDayWindowDates, matchTimeFormatter } from "@/lib/match-day";
import { getMatchDay, getPublishedPreviews } from "@/sanity/lib/fetch";
export const metadata: Metadata = pageMetadata({ title: "المباريات اليوم والأمس وغدًا | المدرج", path: "/matches" });

async function ResultsPanel() {
  await connection();
  const dates = matchDayWindowDates();
  const [yesterday, today, tomorrow] = await Promise.all([
    getMatchDay(dates.yesterday),
    getMatchDay(dates.today),
    getMatchDay(dates.tomorrow),
  ]);
  return <MatchesPanel window={{ dates, yesterday, today, tomorrow }} />;
}

async function PublishedPreviews() {
  await connection();
  const previews = await getPublishedPreviews(30);
  if (previews.length === 0) return null;
  return <section className="w-full space-y-2" aria-label="معاينات المباريات">
    <h2 className="font-display text-2xl text-lime">معاينات المباريات</h2>
    <ul className="rounded-xl border border-line bg-surface-raised">
      {previews.map((match) => <li key={match._id} className="border-b border-line/60 px-3 py-2 last:border-0">
        <Link href={`/matches/${encodeURIComponent(match.providerEventId)}/preview`} className="text-sm font-bold text-lime hover:underline">{match.previewTitle}</Link>
        <span className="text-xs text-ink-muted"> · {arabicTeamName(match.homeTeam)} × {arabicTeamName(match.awayTeam)} · {matchTimeFormatter.format(new Date(match.kickoffAt))} بتوقيت القاهرة</span>
      </li>)}
    </ul>
  </section>;
}

export default function MatchesPage() {
  return (
    <>
      <SiteHeader active="/matches" />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 pb-10">
        <header className="pt-1">
          <h1 className="font-display text-3xl text-lime">المباريات</h1>
          <p className="mt-2 text-sm leading-7 text-ink-muted">نتائج الأمس، مباريات اليوم، ومواعيد غدًا بتوقيت القاهرة.</p>
          <Link href="/articles/tomorrow-matches" className="mt-2 inline-block text-sm font-bold text-lime hover:underline">مواعيد مباريات الغد في صفحة مستقلة</Link>
        </header>
        <section className="w-full" aria-label="مواعيد ونتائج المباريات">
          <Suspense fallback={<div className="rounded-xl border border-line bg-surface-raised p-8 text-center text-ink-muted">بنحمّل المباريات...</div>}>
            <ResultsPanel />
          </Suspense>
        </section>
        <Suspense fallback={null}>
          <PublishedPreviews />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
