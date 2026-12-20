import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/ContentPage";
import { arabicSlug } from "@/lib/match-day";
import { getMatchByProviderId, getMatchRatingCount } from "@/sanity/lib/fetch";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return pageMetadata({ title: "تفاصيل المباراة | المدرج", path: `/matches/${encodeURIComponent(slug)}` });
}

async function MatchContents({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const match = await getMatchByProviderId(slug);
  if (!match) notFound();
  const ratingCount = await getMatchRatingCount(match.providerEventId);
  const format = new Intl.NumberFormat("ar-EG");
  const kickoff = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", dateStyle: "full", timeStyle: "short" }).format(new Date(match.kickoffAt));
  const status = match.status === "finished" ? "انتهت" : match.status === "inProgress" ? match.liveMinute ? `مباشر · ${match.liveMinute}` : "مباشر" : match.status === "postponed" ? "مؤجلة" : "لم تبدأ";
  const result = match.homeScore !== undefined && match.awayScore !== undefined
    ? `${format.format(match.homeScore)} - ${format.format(match.awayScore)}`
    : new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", hour: "numeric", minute: "2-digit" }).format(new Date(match.kickoffAt));

  return <div className="space-y-4">
    <section className="rounded-2xl border border-line bg-surface-raised p-5 text-center sm:p-8" dir="rtl">
      <p className="text-sm font-semibold text-ink-muted">{match.competition}</p>
      <p className="mt-2 text-sm text-ink-muted">{kickoff} · {status}</p>
      <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-8">
        <a href={`/teams/${encodeURIComponent(arabicSlug(match.homeTeam))}`} className="font-display text-lg text-ink hover:text-lime sm:text-2xl">{match.homeTeam}</a>
        <span className="font-display text-3xl text-lime tabular-nums">{result}</span>
        <a href={`/teams/${encodeURIComponent(arabicSlug(match.awayTeam))}`} className="font-display text-lg text-ink hover:text-lime sm:text-2xl">{match.awayTeam}</a>
      </div>
    </section>
    {ratingCount > 0 ? <Link href={`/ratings/matches/${encodeURIComponent(match.providerEventId)}`} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-raised p-4 hover:border-lime">
      <span>
        <span className="block text-xs font-bold text-ink-muted">تقييمات المباراة</span>
        <span className="mt-1 block text-base font-bold text-ink">{new Intl.NumberFormat("ar-EG").format(ratingCount)} لاعب بتقييم من هذه المباراة، وتقييمهم التراكمي في الموسم</span>
      </span>
      <span className="font-bold text-lime">افتح التقييمات ←</span>
    </Link> : <p className="rounded-xl border border-line bg-surface-raised p-4">تقييمات اللاعبين لهذه المباراة لسه ماتسجلتش من مصدر معتمد، فمش بنعرض أرقامًا تقديرية.</p>}
    {match.previewPublished && (
      <Link href={`/matches/${encodeURIComponent(match.providerEventId)}/preview`} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-raised p-4 hover:border-lime">
        <span>
          <span className="block text-xs font-bold text-ink-muted">معاينة المباراة</span>
          <span className="mt-1 block text-base font-bold text-ink">{match.previewTitle ?? `موعد مباراة ${match.homeTeam} و${match.awayTeam} والقنوات الناقلة`}</span>
        </span>
        <span className="font-bold text-lime">اقرأ المعاينة ←</span>
      </Link>
    )}
    {match.sourceUrl && <a href={match.sourceUrl} target="_blank" rel="noreferrer" className="font-bold text-lime underline">مصدر تفاصيل المباراة</a>}
  </div>;
}

export default function MatchPage({ params }: { params: Promise<{ slug: string }> }) {
  return <ContentPage title="تفاصيل المباراة" active="/matches">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل تفاصيل المباراة...</p>}><MatchContents params={params} /></Suspense>
  </ContentPage>;
}
