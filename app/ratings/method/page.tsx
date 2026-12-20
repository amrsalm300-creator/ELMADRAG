import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { RatingsNav } from "@/components/RatingsNav";

export const metadata: Metadata = pageMetadata({ title: "طريقة حساب تقييم اللاعب | المدرج", description: "الصيغة الثابتة لتقييم كل لاعب في كل مباراة والتقييم التراكمي للموسم.", path: "/ratings/method" });

const rows: [string, string][] = [
  ["أساس المشاركة", "٦٫٠ لكل لاعب بيشارك في المباراة، أساسي أو داخل بديل."],
  ["هدف", "مهاجم +١٫٢ · وسط +١٫٠ · مدافع +٠٫٨ · حارس +٠٫٥."],
  ["صناعة هدف", "مهاجم +٠٫٦ · وسط +٠٫٦ · مدافع +٠٫٥ · حارس +٠٫٣."],
  ["هدف في مرماه", "−٠٫٨."],
  ["كارت أصفر", "−٠٫٣."],
  ["كارت أحمر", "−١٫٠."],
  ["النتيجة", "فوز +٠٫٥ · تعادل ٠ · خسارة −٠٫٥."],
  ["حدود التقييم", "بين ١ و١٠ في المباراة الواحدة."],
];

export default function MethodPage() {
  return <ContentPage title="طريقة حساب التقييم" active="/ratings">
    <div className="space-y-5">
      <RatingsNav active="/ratings/method" />
      <p>تقييم المباراة بيتحسب من الأرقام المسجلة في الماتش نفسه، وبعد كده بيتجمع مع كل مباراة قبلها عشان يطلع التقييم التراكمي للموسم. الموسم بيبدأ من صفر، والصيغة ثابتة من أول الموسم ومش بتتظبط في النص، عشان رقم ديسمبر يعني نفس الحاجة في مايو.</p>
      <section className="space-y-2">
        <h2 className="font-display text-xl text-lime">الصيغة · إصدار ١٫٠</h2>
        <ul className="space-y-2">{rows.map(([label, detail]) => <li key={label} className="rounded-lg border border-line bg-surface-raised p-3"><p className="font-bold text-ink">{label}</p><p className="mt-1 text-sm">{detail}</p></li>)}</ul>
        <p className="rounded-lg border border-line bg-surface-raised p-3 text-sm">تقييم المباراة = ٦٫٠ + (أهداف × قيمة الهدف للمركز) + (صناعة × قيمة الصناعة للمركز) − (أهداف في المرماه × ٠٫٨) − (أصفر × ٠٫٣) − (أحمر × ١٫٠) + عامل النتيجة، وبعدها بيتحدد بين ١ و١٠.</p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-xl text-lime">التقييم التراكمي</h2>
        <p>التقييم التراكمي = مجموع تقييمات كل المباريات اللي لعبها اللاعب في الموسم، بالترتيب. بيزيد مع كل مباراة كويسة وبيقل مع كل مباراة ضعيفة، وبيبدأ من صفر مع أول مباراة في الموسم الجديد. الموسم الحالي ٢٠٢٦/٢٠٢٧، والموسم الجاي بيبدأ من صفر لوحده.</p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-xl text-lime">البيانات</h2>
        <p>التشكيل والأهداف والصناعة والكروت وأحداث التبديل بتيجي من ESPN لنفس المباريات اللي في الموقع. الدقائق بتتحسب من أحداث التبديل: اللاعب الأساسي من بداية الماتش لحد خروجه أو نهاية الماتش، والبديل من دقيقة دخوله.</p>
        <p className="rounded-lg border border-dashed border-line p-3 text-sm">لو مباراة معينة ملهاش تشكيل أو أحداث مسجلة عند المصدر، اللاعب مش بياخد سطر فيها خالص — مش صفر. يعني غياب السطر معناه إن البيانات مش متاحة، مش إن اللاعب مقصّر.</p>
      </section>
      <div className="flex flex-wrap gap-4 text-sm font-bold">
        <Link href="/ratings/players" className="text-lime hover:underline">تقييمات اللاعبين</Link>
        <Link href="/ratings" className="text-lime hover:underline">تقييم الفرق</Link>
      </div>
    </div>
  </ContentPage>;
}
