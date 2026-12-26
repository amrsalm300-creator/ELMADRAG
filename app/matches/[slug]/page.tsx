import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/ContentPage";
import { MatchVideoEmbed } from "@/components/MatchVideoEmbed";
import { JsonLd, matchJsonLd } from "@/components/JsonLd";
import { arabicSlug } from "@/lib/match-day";
import { getMatchByProviderId, getMatchRatingCount } from "@/sanity/lib/fetch";
import { matchHasRealContent } from "@/lib/seo-indexing";
import { urlFor } from "@/sanity/lib/image";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const path = `/matches/${encodeURIComponent(slug)}`;
  const match = await getMatchByProviderId(slug);
  if (!match) return pageMetadata({ title: "تفاصيل المباراة | المدرج", path, noindex: true });
  const format = new Intl.NumberFormat("ar-EG");
  const day = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long", year: "numeric" }).format(new Date(match.kickoffAt));
  const time = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", hour: "numeric", minute: "2-digit" }).format(new Date(match.kickoffAt));
  const scored = match.status === "finished" && match.homeScore !== undefined && match.awayScore !== undefined;
  const title = scored
    ? `${match.homeTeam} ${format.format(match.homeScore!)}-${format.format(match.awayScore!)} ${match.awayTeam} | المدرج`
    : `${match.homeTeam} ضد ${match.awayTeam}: الموعد والتفاصيل | المدرج`;
  const description = scored
    ? `نتيجة مباراة ${match.homeTeam} و${match.awayTeam} في ${match.competition} يوم ${day}، وتقييمات اللاعبين ومصدر التفاصيل.`
    : `موعد مباراة ${match.homeTeam} و${match.awayTeam} في ${match.competition} يوم ${day} الساعة ${time} بتوقيت القاهرة.`;
  // صفحة من غير معاينة منشورة = صفحة رقيقة: بتشتغل للناس بس مش بتتفهرس.
  return pageMetadata({ title, description, path, noindex: !matchHasRealContent(match) });
}

/*
 * تجربة: فيديو أهداف مضمّن في صفحة النتيجة. مربوطة بالـproviderEventId
 * لحد ما يبقى ليها حقل في سانيتی. المتاح دلوقتي: الأهلي × سيراميكا (٢-٢، ٢٤ ديسمبر ٢٠٢٦).
 */
const MATCH_VIDEOS: Record<string, string> = {
  "tsdb-2561189": "https://www.facebook.com/reel/2218035548791452/",
};

async function MatchContents({ slug }: { slug: string }) {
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
    <JsonLd data={matchJsonLd({ path: `/matches/${encodeURIComponent(match.providerEventId)}`, competition: match.competition, homeTeam: match.homeTeam, awayTeam: match.awayTeam, kickoffAt: match.kickoffAt, status: match.status, venue: match.venue, venueCity: match.venueCity, image: match.previewImage?.asset ? urlFor(match.previewImage).width(1200).height(675).url() : undefined })} />
    <section className="rounded-2xl border border-line bg-surface-raised p-5 text-center sm:p-8" dir="rtl">
      <h1 className="sr-only">{match.homeTeam} ضد {match.awayTeam}، {match.competition}</h1>
      <p className="text-sm font-semibold text-ink-muted">{match.competition}</p>
      <p className="mt-2 text-sm text-ink-muted">{kickoff} · {status}</p>
      <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-8">
        <a href={`/teams/${encodeURIComponent(arabicSlug(match.homeTeam))}`} className="font-display text-lg text-ink hover:text-lime sm:text-2xl">{match.homeTeam}</a>
        <span className="font-display text-3xl text-lime tabular-nums">{result}</span>
        <a href={`/teams/${encodeURIComponent(arabicSlug(match.awayTeam))}`} className="font-display text-lg text-ink hover:text-lime sm:text-2xl">{match.awayTeam}</a>
      </div>
    </section>
    {MATCH_VIDEOS[match.providerEventId] && <MatchVideoEmbed href={MATCH_VIDEOS[match.providerEventId]} title={`أهداف ${match.homeTeam} و${match.awayTeam}`} />}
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

/**
 * سكيلتون بنفس ارتفاع المحتوى الحقيقي.
 * صفحة المباراة بتتبني جوه Suspense (streaming)، فلو الفولباك أقصر من المحتوى
 * الصفحة بتتحرك لتحت أول ما المحتوى يوصل (CLS). كارت الفيديو بالذات بيضيف
 * ~٤٨٥ بكسل على الديسكتوب، عشان كده بيرسم هنا بنفس كلاسات الكارت الحقيقي.
 */
function MatchFallback({ hasVideo }: { hasVideo: boolean }) {
  return <div className="space-y-4" aria-busy="true" aria-label="بنحمّل تفاصيل المباراة">
    <section className="rounded-2xl border border-line bg-surface-raised p-5 sm:p-8">
      <div className="mx-auto h-4 w-32 animate-pulse rounded bg-surface" />
      <div className="mx-auto mt-2 h-4 w-48 animate-pulse rounded bg-surface" />
      <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-8">
        <div className="mx-auto h-6 w-24 animate-pulse rounded bg-surface" />
        <div className="mx-auto h-8 w-16 animate-pulse rounded bg-surface" />
        <div className="mx-auto h-6 w-24 animate-pulse rounded bg-surface" />
      </div>
    </section>
    {hasVideo && (
      <section className="overflow-hidden rounded-xl border border-line bg-surface-raised" aria-hidden="true">
        <div className="relative aspect-[9/16] max-h-[70vh] w-full animate-pulse overflow-hidden bg-surface md:aspect-video md:max-h-none" />
      </section>
    )}
    <div className="rounded-xl border border-line bg-surface-raised p-4">
      <div className="h-3 w-24 animate-pulse rounded bg-surface" />
      <div className="mt-2 h-4 w-full animate-pulse rounded bg-surface" />
    </div>
  </div>;
}

export default async function MatchPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ContentPage title="تفاصيل المباراة" active="/matches" eyebrow>
    <Suspense fallback={<MatchFallback hasVideo={Boolean(MATCH_VIDEOS[slug])} />}><MatchContents slug={slug} /></Suspense>
  </ContentPage>;
}
