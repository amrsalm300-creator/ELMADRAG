import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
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
const MATCH_VIDEOS: Record<string, { href: string; poster: string; posterPortrait?: string; label: string }> = {
  "tsdb-2561189": {
    href: "https://www.facebook.com/reel/2218035548791452/",
    poster: "/videos/ceramica-ahly-reel.jpg",
    posterPortrait: "/videos/ceramica-ahly-reel-portrait.jpg",
    label: "شاهد ملخص المباراة",
  },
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

  const event = matchJsonLd({ path: `/matches/${encodeURIComponent(match.providerEventId)}`, competition: match.competition, homeTeam: match.homeTeam, awayTeam: match.awayTeam, kickoffAt: match.kickoffAt, status: match.status, venue: match.venue, venueCity: match.venueCity, image: match.previewImage?.asset ? urlFor(match.previewImage).width(1200).height(675).url() : undefined });

  return <div className="space-y-4">
    {event && <JsonLd data={event} />}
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
    {MATCH_VIDEOS[match.providerEventId] && <MatchVideoEmbed {...MATCH_VIDEOS[match.providerEventId]} title={`أهداف ${match.homeTeam} و${match.awayTeam}`} />}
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
 * الصفحة دي بتتغذّى من سانيتی وقت الطلب، ومفيش فيها Suspense.
 * instant=false بتسمح للـsegment إنه يحجب لحد ما البيانات توصل بدل ما الـbuild
 * يفشل أو الصفحة تترسم فاضية.
 */
export const instant = false;

export default async function MatchPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ContentPage title="تفاصيل المباراة" active="/matches" eyebrow>
    <MatchContents slug={slug} />
  </ContentPage>;
}
