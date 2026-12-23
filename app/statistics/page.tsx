import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { getSeasonPlayerRatings } from "@/sanity/lib/fetch";

export async function generateMetadata(): Promise<Metadata> {
  const records = await getSeasonPlayerRatings();
  // من غير بيانات موسم الصفحة مجرد روابط، فمش بنأرشفها لحد ما البيانات تتنشر.
  return pageMetadata({ title: "الإحصائيات | المدرج", description: "إحصائيات المباريات وتقييم اللاعبين والفرق.", path: "/statistics", noindex: records.length === 0 });
}

async function StatisticsContents() {
  const records = await getSeasonPlayerRatings();
  return <div className="space-y-4">
    {records.length ? <p>تقييمات الموسم المتاحة: {records.length}.</p> : <p>إحصائيات الموسم وتقييمات الفرق مش متاحة حاليًا. اختيار مصدر بيانات مرخّص لسه عند صاحب الموقع، ومش هننشر أرقام من غير مصدر موثوق.</p>}
    <ul className="list-inside list-disc space-y-2">
      <li><Link className="font-bold text-lime hover:underline" href="/ratings">تقييم فورمة الفرق من النتائج الأخيرة</Link></li>
      <li><Link className="font-bold text-lime hover:underline" href="/ratings/teams">الفرق ذات النتائج الحديثة</Link></li>
      <li><Link className="font-bold text-lime hover:underline" href="/matches">نتائج ومواعيد المباريات</Link></li>
    </ul>
  </div>;
}

export default function StatisticsPage() {
  return <ContentPage title="الإحصائيات" active="/statistics">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل الإحصائيات...</p>}><StatisticsContents /></Suspense>
  </ContentPage>;
}
