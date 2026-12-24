import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { LegalPage, ContactLine, type LegalSection } from "@/components/LegalPage";
import { ACCOUNTABLE_EDITOR, authorPath } from "@/lib/authors";

export const metadata: Metadata = pageMetadata({
  title: "من نحن | المدرج",
  description: "المدرج موقع رياضي عربي بيقدّم أخبار الكورة ومواعيد المباريات بتوقيت القاهرة والتقييمات والتحليلات، بمصادر واضحة.",
  path: "/about",
});

const COVERAGE = [
  { title: "أخبار الكرة", href: "/articles", text: "أخبار الدوريات والفرق الكبرى، مصرية وعربية وعالمية." },
  { title: "المباريات", href: "/matches", text: "مواعيد ونتائج اليوم بتوقيت القاهرة، مع القنوات الناقلة ومعاينات المباريات المهمة." },
  { title: "الدوريات", href: "/leagues", text: "جداول الترتيب ومقالات كل دوري، وكل جدول مكتوب جنبه مصدره وتاريخ تحديثه." },
  { title: "التقييمات", href: "/ratings", text: "تقييم أداء اللاعبين بعد المباريات، بطريقة حساب منشورة للجميع." },
  { title: "التحليل", href: "/analysis", text: "قراءة فنية للمباريات والفرق بعيدًا عن العناوين السريعة." },
  { title: "ألعاب أخرى", href: "/other-sports", text: "متابعة لأبرز أحداث الرياضات غير كرة القدم." },
];

const sections: LegalSection[] = [
  {
    id: "who",
    title: "مين إحنا",
    body: <>
      <p><strong>المدرج</strong> موقع رياضي عربي معمول للمشجع. شعارنا «صوت الكورة.. نبض المدرج»، وفكرتنا بسيطة: الخبر يوصلك واضح، والموعد مظبوط بتوقيت القاهرة، والرأي مفصول عن المعلومة.</p>
      <p>بنكتب بلغة قريبة من لغة المدرجات من غير ما نتنازل عن الدقة. المقال بيقولك حصل إيه، وإمتى، ومصدره إيه، وبعدها التحليل والرأي لو موجودين.</p>
    </>,
  },
  {
    id: "responsible",
    title: "المسؤولية",
    body: <p>المسؤول عن المدرج: <Link href={authorPath(ACCOUNTABLE_EDITOR)}><strong>{ACCOUNTABLE_EDITOR.name}</strong></Link>. اسمه مكتوب في آخر كل مقال، وهو اللي بيراجع التصحيحات اللي بتوصلنا.</p>,
  },
  {
    id: "coverage",
    title: "بنغطّي إيه",
    body: <ul className="!list-none !ps-0 grid gap-3 sm:grid-cols-2">
      {COVERAGE.map((item) => (
        <li key={item.href} className="rounded-lg border border-line bg-surface p-3">
          <Link href={item.href}>{item.title}</Link>
          <span className="mt-1 block text-sm leading-7">{item.text}</span>
        </li>
      ))}
    </ul>,
  },
  {
    id: "principles",
    title: "مبادئنا التحريرية",
    body: <ul>
      <li><strong>المصدر قبل الرقم:</strong> مش بننشر نتيجة أو ترتيب أو إحصائية من غير مصدر نقدر نرجعله. الجداول مكتوب جنبها المصدر وتاريخ آخر تحديث.</li>
      <li><strong>الخبر غير الرأي:</strong> الأخبار بتنقل اللي حصل، والتقييمات والتحليلات رأي تحريري واضح إنه رأي.</li>
      <li><strong>طريقة التقييم منشورة:</strong> طريقة حساب تقييمات اللاعبين مكتوبة بالتفصيل في <Link href="/ratings/method">صفحة طريقة التقييم</Link>، علشان أي حد يقدر يراجعها.</li>
      <li><strong>توقيت واحد:</strong> كل المواعيد على الموقع بتوقيت القاهرة، ومكتوب ده جنب كل موعد.</li>
      <li><strong>التصحيح علني:</strong> لو غلطنا بنصحح المقال نفسه، ولو التصحيح بيغيّر المعنى بنوضّح ده في المقال.</li>
    </ul>,
  },
  {
    id: "sources",
    title: "مصادر البيانات",
    body: <>
      <p>مواعيد المباريات ونتائجها بتيجي من مزوّدي بيانات رياضية عامة، ورابط المصدر موجود في صفحة كل مباراة. جداول الترتيب بتتسجل من مصادر منشورة، واسم المصدر ورابطه مكتوبين على كل جدول.</p>
      <p>المواعيد ممكن تتغير بعد النشر لأسباب تنظيمية أو تلفزيونية، فلو الموعد مهم بالنسبالك راجعه مع الجهة المنظمة قبل المباراة.</p>
    </>,
  },
  {
    id: "corrections",
    title: "لقيت غلطة؟",
    body: <>
      <p>لو شفت معلومة غلط، أو نتيجة مش مظبوطة، أو صورة مستخدمة من غير حق، ابعتلنا رابط الصفحة والتصحيح ومصدره، وهنراجعه ونعدّل لو الملاحظة صحيحة.</p>
      <ContactLine subject="تصحيح معلومة" />
    </>,
  },
];

export default function AboutPage() {
  return (
    <LegalPage
      title="من نحن"
      active="/about"
      intro={<p>المدرج موقع رياضي عربي بيقدّم أخبار الكورة، ومواعيد المباريات ونتايجها بتوقيت القاهرة، وتقييمات اللاعبين، والتحليلات. كل ده بمصادر واضحة وبلغة المشجع.</p>}
      sections={sections}
    />
  );
}
