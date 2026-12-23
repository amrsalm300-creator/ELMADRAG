import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { SITE, contactMailto } from "@/lib/site";
import { LegalPage, type LegalSection } from "@/components/LegalPage";
import { MailIcon } from "@/components/Icons";

export const metadata: Metadata = pageMetadata({
  title: "التواصل | المدرج",
  description: "تواصل مع فريق المدرج: تصحيح معلومة، خبر أو معلومة عندك، إعلان وشراكات، طلبات الخصوصية، والإبلاغ عن حقوق النشر.",
  path: "/contact",
});

const TOPICS = [
  { subject: "تصحيح معلومة", title: "تصحيح معلومة", text: "نتيجة أو موعد أو اسم أو رقم مش مظبوط في مقال أو جدول." },
  { subject: "خبر أو معلومة", title: "عندك خبر؟", text: "معلومة أو صورة من ملعب أو نادي تستاهل تتنشر، مع مصدرها." },
  { subject: "إعلان وشراكات", title: "إعلان وشراكات", text: "الإعلان على الموقع، أو تعاون في المحتوى، أو رعاية." },
  { subject: "طلب خصوصية", title: "طلبات الخصوصية", text: "سؤال عن بياناتك أو طلب مسح مراسلة سابقة." },
  { subject: "بلاغ عن محتوى", title: "حقوق النشر", text: "صورة أو نص منشور من غير إذن صاحبه." },
  { subject: "اقتراح", title: "اقتراح أو رأي", text: "قسم نفسك تشوفه، أو حاجة في الموقع محتاجة تتحسن." },
];

function Topics() {
  return (
    <ul className="!list-none !ps-0 grid gap-3 sm:grid-cols-2">
      {TOPICS.map((topic) => {
        const href = contactMailto(topic.subject);
        const inner = <>
          <span className="block font-bold text-ink">{topic.title}</span>
          <span className="mt-1 block text-sm leading-7">{topic.text}</span>
          {href && <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-lime"><MailIcon className="size-4" /> راسلنا ←</span>}
        </>;
        return (
          <li key={topic.subject}>
            {href ? (
              <a href={href} className="!font-normal !text-ink-muted hover:!no-underline block h-full rounded-lg border border-line bg-surface p-3 transition-colors hover:border-lime">{inner}</a>
            ) : (
              <div className="h-full rounded-lg border border-line bg-surface p-3">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const sections: LegalSection[] = [
  {
    id: "channels",
    title: "قنوات التواصل",
    body: SITE.contactEmail || SITE.social.length > 0 ? <>
      {SITE.contactEmail && <p>البريد الرسمي: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a></p>}
      {SITE.social.length > 0 && <ul>{SITE.social.map((item) => <li key={item.href}><a href={item.href} target="_blank" rel="noreferrer">{item.label}</a></li>)}</ul>}
      <p>دي القنوات الرسمية الوحيدة للمدرج. أي حساب تاني بيتكلم باسمنا مش تبعنا.</p>
    </> : <>
      <p>قنوات التواصل الرسمية بتتجهز، وهتظهر هنا أول ما تتعتمد. إحنا مش بننشر بريد أو حساب قبل ما نتأكد إنه رسمي ومتابَع.</p>
      <p>لحد ما ده يحصل، أي حساب بيتكلم باسم المدرج مش تبعنا.</p>
    </>,
  },
  {
    id: "topics",
    title: "تكلّمنا في إيه",
    body: <>
      <p>اختار موضوع رسالتك علشان توصل للشخص المناسب أسرع{SITE.contactEmail ? "، والموضوع بيتكتب في الرسالة لوحده" : ""}:</p>
      <Topics />
    </>,
  },
  {
    id: "tips",
    title: "علشان نرد أسرع",
    body: <ul>
      <li>ابعت <strong>رابط الصفحة</strong> اللي بتتكلم عنها بالظبط.</li>
      <li>في التصحيحات: اكتب المعلومة الصح و<strong>مصدرها</strong>.</li>
      <li>في الإعلانات والشراكات: عرّفنا بالجهة ونوع التعاون اللي في بالك.</li>
      <li>رسالة واحدة لكل موضوع أسهل من رسالة فيها كذا طلب.</li>
    </ul>,
  },
  {
    id: "privacy",
    title: "مراسلتك عندنا",
    body: <p>لما تراسلنا بنستخدم بريدك ومحتوى رسالتك علشان نرد عليك بس، ومش بنضيفك لأي قائمة بريدية. تفاصيل أكتر في <Link href="/privacy">سياسة الخصوصية</Link>.</p>,
  },
];

export default function ContactPage() {
  return (
    <LegalPage
      title="التواصل"
      active="/contact"
      intro={<p>عندك تصحيح، أو خبر، أو فكرة تعاون؟ يهمّنا نسمعك. كل رسالة بتوصل لفريق التحرير وبتتراجع.</p>}
      sections={sections}
    />
  );
}
