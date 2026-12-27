import type { Metadata } from "next";
import { JsonLd, articleJsonLd, matchJsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { PortableText } from "next-sanity";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { bodyComponents } from "@/components/Articles";
import { ChevronLeft } from "@/components/Icons";
import { arabicSlug, matchTimeFormatter, type MatchDayItem } from "@/lib/match-day";
import { leagueForCompetition } from "@/lib/leagues";
import { postSideItem, SidePostList, WithSidebars, type SideItem } from "@/components/SidePostList";
import { filterByKind } from "@/lib/taxonomy";
import { getLatestPosts, getMatchByProviderId, getPublishedPreviews } from "@/sanity/lib/fetch";
import { urlFor } from "@/sanity/lib/image";

const fullDate = new Intl.DateTimeFormat("ar-EG", {
  timeZone: "Africa/Cairo",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function statusLabel(match: MatchDayItem) {
  if (match.status === "finished") return "انتهت";
  if (match.status === "inProgress") return match.liveMinute ? `مباشر · ${match.liveMinute}` : "مباشر";
  if (match.status === "postponed") return "مؤجلة أو ملغاة";
  return "لم تبدأ";
}

function Missing({ slug }: { slug: string }) {
  return <div className="mx-auto max-w-3xl space-y-3 rounded-xl border border-line bg-surface-raised p-6">
    <h1 className="font-display text-2xl text-lime">المعاينة دي مش منشورة</h1>
    <p className="text-sm text-ink-muted">مفيش معاينة منشورة للمباراة دي، أو الرابط مش صح. تقدر تشوف كل المباريات والمعاينات المنشورة من صفحة المباريات.</p>
    <p className="flex flex-wrap gap-4 text-sm font-bold text-lime">
      <Link href="/matches" className="hover:underline">كل المباريات ←</Link>
      <Link href={`/matches/${encodeURIComponent(slug)}`} className="hover:underline">تفاصيل المباراة ←</Link>
    </p>
  </div>;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const match = await getMatchByProviderId(slug);
  if (!match?.previewPublished) return { title: "معاينة المباراة | المدرج", robots: { index: false, follow: true } };
  return pageMetadata({
    title: `${match.previewTitle ?? `${match.homeTeam} × ${match.awayTeam}`} | المدرج`,
    description: `${match.homeTeam} × ${match.awayTeam} · ${match.competition} · ${fullDate.format(new Date(match.kickoffAt))}`,
    path: `/matches/${encodeURIComponent(slug)}/preview`,
    type: "article",
    image: match.previewImage?.asset ? urlFor(match.previewImage).width(1200).height(630).url() : undefined,
  });
}

async function PreviewArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const match = await getMatchByProviderId(slug);
  if (!match || !match.previewPublished || !match.previewTitle) return <Missing slug={slug} />;

  const league = leagueForCompetition(match.competition);
  const kickoff = `${fullDate.format(new Date(match.kickoffAt))} · ${matchTimeFormatter.format(new Date(match.kickoffAt))} بتوقيت القاهرة`;
  const channels = (match.previewChannels ?? []).filter((entry) => entry.channel || entry.commentator);

  const path = `/matches/${encodeURIComponent(match.providerEventId)}/preview`;
  const image = match.previewImage?.asset ? urlFor(match.previewImage).width(1200).height(630).url() : undefined;
  // المعاينة كانت بتطلع من غير location (الملعب مش متمرر) فجوجل كان بيرفض الحدث.
  const event = matchJsonLd({ path, competition: match.competition, homeTeam: match.homeTeam, awayTeam: match.awayTeam, kickoffAt: match.kickoffAt, status: match.status, venue: match.venue, venueCity: match.venueCity, image, description: `${match.homeTeam} × ${match.awayTeam} · ${match.competition} · ${kickoff}` });
  return <article className="mx-auto max-w-3xl space-y-6">
    <JsonLd data={[
      articleJsonLd({ title: match.previewTitle, description: `${match.homeTeam} × ${match.awayTeam} · ${match.competition} · ${kickoff}`, path, image, publishedAt: match.providerUpdatedAt ?? match.kickoffAt, section: "مواعيد المباريات" }),
      ...(event ? [event] : []),
    ]} />
    <nav aria-label="مسار الصفحة" className="flex flex-wrap items-center gap-1 text-sm text-ink-muted">
      <Link href="/matches" className="hover:text-lime">المباريات</Link>
      <ChevronLeft className="size-4" />
      <Link href={`/matches/${encodeURIComponent(match.providerEventId)}`} className="hover:text-lime">
        {match.homeTeam} × {match.awayTeam}
      </Link>
      <ChevronLeft className="size-4" />
      <span>معاينة</span>
    </nav>

    <header className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-lg border border-line px-3 py-1 font-bold text-lime">{match.competition}</span>
        <span className="text-ink-muted">{kickoff}</span>
        <span className="text-ink-muted">· {statusLabel(match)}</span>
      </div>
      <h1 className="font-display text-3xl leading-snug md:text-4xl">{match.previewTitle}</h1>
    </header>

    {match.previewImage?.asset && (() => {
      // الصورة بتتعرض بنسبتها هي، مش مقصوصة على 16:9:
      // الكارت الأصلي 1200×630، وأي طلب بمقاس 16:9 كان بيقص 40 بكسل من كل ناحية
      // فيقطع «موعد المباراة» والشعار. بنقرا مقاس الأصل من سانيتي ونعرضه كما هو.
      const dims = match.previewImage.asset.metadata?.dimensions;
      const width = 1200;
      const height = dims?.width ? Math.round((width * dims.height) / dims.width) : 630;
      return (
        <Image
          src={urlFor(match.previewImage).width(width).height(height).url()}
          alt={match.previewImageAlt ?? ""}
          width={width}
          height={height}
          preload
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 768px) 768px, 100vw"
          className="h-auto w-full rounded-xl"
        />
      );
    })()}

    <section className="grid gap-3 rounded-xl border border-line bg-surface-raised p-4 sm:grid-cols-2" aria-label="بيانات المباراة">
      <div>
        <p className="text-xs font-bold text-ink-muted">المباراة</p>
        <p className="mt-1 text-base font-bold">
          <Link href={`/teams/${encodeURIComponent(arabicSlug(match.homeTeam))}`} className="hover:text-lime">{match.homeTeam}</Link>
          <span className="mx-1 text-lime">×</span>
          <Link href={`/teams/${encodeURIComponent(arabicSlug(match.awayTeam))}`} className="hover:text-lime">{match.awayTeam}</Link>
        </p>
      </div>
      <div>
        <p className="text-xs font-bold text-ink-muted">الموعد</p>
        <p className="mt-1 text-base font-bold">{kickoff}</p>
      </div>
      <div className="sm:col-span-2">
        <p className="text-xs font-bold text-ink-muted">القنوات الناقلة</p>
        {channels.length > 0 ? (
          <ul className="mt-1 flex flex-wrap gap-2">
            {channels.map((entry, index) => (
              <li key={`${entry.channel ?? "channel"}-${index}`} className="rounded-lg bg-surface px-3 py-1 text-sm">
                {entry.channel}
                {entry.commentator && <span className="text-ink-muted"> · {entry.commentator}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-ink-muted">المصدر ما حددش قناة ناقلة للمباراة دي لحد دلوقتي.</p>
        )}
      </div>
    </section>

    <div className="text-lg leading-loose [overflow-wrap:anywhere]">
      {match.previewBody && match.previewBody.length > 0 ? (
        <PortableText value={match.previewBody} components={bodyComponents} />
      ) : (
        <p className="rounded-xl border border-dashed border-line p-4 text-sm text-ink-muted">
          نص المعاينة لسه ماوصلش من المحرر، والعنوان والموعد والقنوات من بيانات المباراة المنشورة.
        </p>
      )}
    </div>

    <footer className="flex flex-wrap items-center gap-4 border-t border-line pt-4 text-sm">
      <Link href={`/matches/${encodeURIComponent(match.providerEventId)}`} className="font-bold text-lime hover:underline">
        تفاصيل المباراة ←
      </Link>
      {league && (
        <Link href={`/leagues/${league.slug}`} className="font-bold text-lime hover:underline">
          كل مباريات ومقالات {league.label} ←
        </Link>
      )}
      {match.sourceUrl && (
        <a href={match.sourceUrl} target="_blank" rel="noreferrer" className="text-ink-muted underline">
          مصدر بيانات المباراة
        </a>
      )}
    </footer>
  </article>;
}

const SIDE_COUNT = 5;

function previewSideItem(match: MatchDayItem): SideItem {
  return {
    key: match._id,
    href: `/matches/${encodeURIComponent(match.providerEventId)}/preview`,
    title: match.previewTitle ?? `${match.homeTeam} × ${match.awayTeam}`,
    image: match.previewImage?.asset ? urlFor(match.previewImage).width(240).height(135).url() : undefined,
    imageAlt: match.previewImageAlt,
    meta: `${match.competition} · ${matchTimeFormatter.format(new Date(match.kickoffAt))}`,
    dateTime: match.kickoffAt,
  };
}

/** يمين: أحدث المقالات. شمال: معاينات مباريات تانية والتقييمات. */
async function PreviewWithSidebars({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [posts, previews] = await Promise.all([getLatestPosts(200), getPublishedPreviews(30)]);
  const otherPreviews = previews.filter((match) => match.providerEventId !== slug).slice(-SIDE_COUNT).reverse();
  const ratings = filterByKind(posts, { section: "football", type: "ratings" }).slice(0, SIDE_COUNT);
  return <WithSidebars
    right={<SidePostList title="أحدث المقالات" href="/articles" items={posts.slice(0, SIDE_COUNT).map(postSideItem)} />}
    left={<>
      <SidePostList title="معاينات تانية" href="/matches" items={otherPreviews.map(previewSideItem)} />
      <SidePostList title="التقييمات" href="/articles?type=ratings" items={ratings.map(postSideItem)} />
    </>}
  >
    <PreviewArticle params={params} />
  </WithSidebars>;
}

export default function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <SiteHeader active="/matches" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-10 pt-2">
        <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل المعاينة...</p>}>
          <PreviewWithSidebars params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
