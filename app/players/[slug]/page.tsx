import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { arabicSlug, arabicTeamName, decodeRouteSlug } from "@/lib/match-day";
import { normalizeKey } from "@/lib/team-names";
import { getSeasonPlayerRatings } from "@/sanity/lib/fetch";

export const metadata: Metadata = { title: "تقييم اللاعب | المدرج" };

async function PlayerContents({ params }: { params: Promise<{ slug: string }> }) {
  // نفس قاعدة صفحة الفريق: نفك ترميز الرابط، والاسم من البيانات.
  const { slug: routeSlug } = await params;
  const slug = decodeRouteSlug(routeSlug);
  const records = await getSeasonPlayerRatings();
  const playerRecords = records.filter((record) =>
    record.slug === slug
    || normalizeKey(record.player) === normalizeKey(slug)
    || normalizeKey(record.player) === normalizeKey(slug.replace(/-/g, " ")),
  );
  const name = playerRecords[0]?.player ?? (/\p{Script=Arabic}/u.test(slug) ? slug.replace(/-/g, " ") : arabicTeamName(slug.replace(/-/g, " ")));
  const format = new Intl.NumberFormat("ar-EG");
  return <div className="space-y-4">
    <h2 className="font-display text-xl text-lime">{name}</h2>
    {playerRecords.length ? <>
      <p>تقييمات الموسم المسجلة للاعب، مع إظهار المصدر وطريقة الحساب عندما تكون متاحة.</p>
      <div className="space-y-3">{playerRecords.map((record) => <article key={record._id} className="rounded-xl border border-line bg-surface-raised p-4">
        <h3 className="font-display text-xl text-lime">{record.season} · {record.league}</h3>
        <p className="mt-1">الفريق: <Link className="font-bold hover:text-lime" href={`/teams/${encodeURIComponent(arabicSlug(record.club))}`}>{record.club}</Link></p>
        <p>التقييم: {format.format(record.score)} من ١٠٠ · الدقائق: {format.format(record.minutes ?? 0)} · المباريات: {format.format(record.appearances ?? 0)}</p>
        <p>الأهداف: {format.format(record.goals ?? 0)} · صناعة الأهداف: {format.format(record.assists ?? 0)}</p>
        {record.sourceUrl && <a className="text-xs font-bold text-lime underline" href={record.sourceUrl} target="_blank" rel="noreferrer">مصدر البيانات: {record.sourceName ?? "المصدر"}</a>}
      </article>)}</div>
    </> : <div className="rounded-xl border border-dashed border-line p-5"><p>صفحة اللاعب جاهزة، لكن لا توجد لها بيانات موسم منشورة من مصدر معتمد بعد.</p><Link className="mt-3 inline-block font-bold text-lime hover:underline" href="/ratings/teams">تصفح تقييمات الفرق</Link></div>}
  </div>;
}

export default function PlayerPage({ params }: { params: Promise<{ slug: string }> }) {
  return <ContentPage title="تقييم اللاعب" active="/statistics">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل تقييمات اللاعب...</p>}><PlayerContents params={params} /></Suspense>
  </ContentPage>;
}
