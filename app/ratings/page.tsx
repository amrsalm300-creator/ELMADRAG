import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { getRecentFormMatches } from "@/sanity/lib/fetch";
import { computeRecentForm } from "@/lib/team-form";

export const metadata: Metadata = { title: "تقييم الفرق | المدرج", description: "تقييم فورمة الفرق من النتائج المكتملة خلال آخر ثلاثة أيام." };

async function RecentFormIndex() {
  await connection();
  const { start, end, matches } = await getRecentFormMatches();
  const ratings = computeRecentForm(matches);
  const completedFixtures = matches.filter((match) => match.status === "finished" && match.homeScore !== undefined && match.awayScore !== undefined).length;
  const format = new Intl.NumberFormat("ar-EG");
  const dateFormat = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" });
  const startLabel = dateFormat.format(new Date(`${start}T12:00:00.000Z`));
  const endLabel = dateFormat.format(new Date(`${end}T12:00:00.000Z`));

  return <div className="space-y-4">
    <p>هذا تقييم فورمة من النتائج المكتملة المتاحة خلال الفترة {startLabel} إلى {endLabel}. العينة الإجمالية: {format.format(completedFixtures)} مباراة مكتملة. لا يمثّل ترتيب الموسم أو تقييمًا لكل فرق الدوريات.</p>
    <p className="rounded-lg border border-line bg-surface-raised p-4">الصيغة: ١٠٠ × (٣ × مرات الفوز + مرات التعادل) ÷ (٣ × عدد المباريات المكتملة). يظهر فارق الأهداف وعدد المباريات بجوار الدرجة. المباريات المجدولة لا تدخل في الحساب.</p>
    {ratings.length ? <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-[760px] text-sm">
        <caption className="sr-only">تقييم فورمة الفرق من النتائج المكتملة في الفترة المحددة</caption>
        <thead><tr className="border-b border-line bg-surface-sunken text-xs text-ink-muted"><th scope="col" className="px-3 py-2 text-start">ترتيب الفورمة</th><th scope="col" className="px-3 py-2 text-start">الفريق</th><th scope="col" className="px-3 py-2 text-end">مباريات</th><th scope="col" className="px-3 py-2 text-end">فوز</th><th scope="col" className="px-3 py-2 text-end">تعادل</th><th scope="col" className="px-3 py-2 text-end">خسارة</th><th scope="col" className="px-3 py-2 text-end">فارق الأهداف</th><th scope="col" className="px-3 py-2 text-end">الدرجة</th></tr></thead>
        <tbody>{ratings.map((rating, index) => <tr key={rating.slug} className="border-b border-line/60 last:border-0"><td className="px-3 py-2">{format.format(index + 1)}</td><td className="px-3 py-2"><Link href={`/teams/${encodeURIComponent(rating.slug)}`} className="font-bold text-lime hover:underline">{rating.team}</Link></td><td className="px-3 py-2 text-end">{format.format(rating.matches)}</td><td className="px-3 py-2 text-end">{format.format(rating.wins)}</td><td className="px-3 py-2 text-end">{format.format(rating.draws)}</td><td className="px-3 py-2 text-end">{format.format(rating.losses)}</td><td className="px-3 py-2 text-end">{format.format(rating.goalDifference)}</td><td className="px-3 py-2 text-end font-bold text-lime">{format.format(rating.score)}</td></tr>)}</tbody>
      </table>
    </div> : <p className="rounded-xl border border-dashed border-line p-5">لا توجد نتائج مكتملة في هذه الفترة حتى الآن.</p>}
    <p className="text-xs">التقييم لا يستخدم ترتيب الدوري أو نتائج البيت والخارج أو بيانات موسم كامل. صفحات تقييم الموسم واللاعبين ستُملأ فقط بعد اعتماد مصدر بيانات مناسب.</p>
    <div className="flex flex-wrap gap-4 text-sm font-bold">
      <Link href="/ratings/players" className="text-lime hover:underline">تقييمات اللاعبين التراكمية</Link>
      <Link href="/ratings/method" className="text-lime hover:underline">طريقة الحساب</Link>
      <Link href="/ratings/teams" className="text-lime hover:underline">صفحات الفرق ذات النتائج الحديثة</Link>
      <Link href="/statistics" className="text-lime hover:underline">إحصاءات اللاعبين</Link>
    </div>
  </div>;
}

export default function RatingsPage() {
  return <ContentPage title="تقييم فورمة الفرق" active="/statistics">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل نتائج الفترة...</p>}><RecentFormIndex /></Suspense>
  </ContentPage>;
}
