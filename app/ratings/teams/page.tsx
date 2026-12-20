import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { RatingsNav } from "@/components/RatingsNav";
import { computeRecentForm } from "@/lib/team-form";
import { getRecentFormMatches } from "@/sanity/lib/fetch";

export const metadata: Metadata = { title: "فرق لها نتائج حديثة | المدرج", description: "صفحات الفرق ذات النتائج النهائية في نافذة الأيام الثلاثة." };

async function RecentTeams() {
  await connection();
  const { matches } = await getRecentFormMatches();
  const ratings = computeRecentForm(matches);
  const format = new Intl.NumberFormat("ar-EG");
  return <div className="space-y-4">
    <RatingsNav active="/ratings/teams" />
    <p>هذه القائمة تشمل الفرق التي لديها نتيجة نهائية في نافذة الأيام الثلاثة. الدرجة مؤشر فورمة قصير المدى، وليست تقييم موسم.</p>
    {ratings.length ? <ul className="grid gap-3 sm:grid-cols-2">{ratings.map((rating) => <li key={rating.slug} className="rounded-xl border border-line bg-surface-raised p-4"><Link href={`/teams/${encodeURIComponent(rating.slug)}`} className="font-display text-lg font-bold text-lime hover:underline">{rating.team}</Link><p className="mt-2 text-sm">الدرجة {format.format(rating.score)} · {format.format(rating.matches)} مباراة · فارق الأهداف {format.format(rating.goalDifference)}</p></li>)}</ul> : <p className="rounded-xl border border-dashed border-line p-5">لا توجد نتائج نهائية في هذه النافذة حتى الآن.</p>}
    <Link href="/ratings" className="font-bold text-lime hover:underline">العودة إلى جدول الفورمة</Link>
  </div>;
}

export default function TeamRatingsIndexPage() {
  return <ContentPage title="فرق لها نتائج حديثة" active="/statistics">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل النتائج...</p>}><RecentTeams /></Suspense>
  </ContentPage>;
}
