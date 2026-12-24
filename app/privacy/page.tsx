import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { SITE, privacyUpdatedLabel } from "@/lib/site";
import { LegalPage, ContactLine, type LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = pageMetadata({
  title: "سياسة الخصوصية | المدرج",
  description: "إيه البيانات اللي بيتعامل معاها موقع المدرج، وليه، ومين بيشوفها، وإزاي تتحكم فيها.",
  path: "/privacy",
});

/*
 * الصفحة دي لازم تفضل مطابقة لسلوك الموقع الفعلي. أي إضافة لأدوات تحليلات أو إعلانات أو كوكيز
 * أو تفعيل للنشرة البريدية لازم تتكتب هنا قبل ما تتفعل.
 */
const sections: LegalSection[] = [
  {
    id: "summary",
    title: "الخلاصة في سطور",
    body: <ul>
      <li>تقدر تتصفح المدرج كله من غير حساب ومن غير ما تدّينا أي بيانات شخصية.</li>
      <li>الموقع <strong>مش بيستخدم كوكيز</strong>، ومش فيه أدوات تحليلات أو إعلانات من طرف تالت.</li>
      <li>بنعد مشاهدات المقالات كأرقام إجمالية بس، من غير ما نعرف مين اللي قرا.</li>
      <li>مش بنبيع بيانات، ومش بنبني ملفات شخصية عن الزوار.</li>
    </ul>,
  },
  {
    id: "collect",
    title: "البيانات اللي بنتعامل معاها",
    body: <>
      <p><strong>بيانات تقنية لازمة لعرض الصفحات:</strong> زي أي موقع، لما تفتح صفحة متصفحك بيبعت طلب فيه عنوان IP ونوع المتصفح والجهاز والصفحة المطلوبة. البيانات دي بتعالجها خدمات الاستضافة وتوصيل المحتوى علشان توصّلك الصفحة وتحمي الموقع من الهجمات.</p>
      <p><strong>عدّاد المشاهدات:</strong> لما تفتح مقال، الموقع بيزوّد عدّاد المقال ده بواحد. اللي بيتخزن عندنا هو رقم المقال وإجمالي مشاهداته بس، من غير IP أو أي معرّف ليك. الرقم ده بيستخدم في قسم «الأكثر مشاهدة».</p>
      <p><strong>التخزين في متصفحك:</strong> علشان المشاهدة ماتتحسبش أكتر من مرة لو عملت تحديث للصفحة، بنحط علامة صغيرة في الـ sessionStorage بتاع متصفحك فيها رقم المقال. العلامة دي بتتمسح لوحدها لما تقفل التبويب، ومابتتبعتش لأي سيرفر.</p>
      <p><strong>النشرة البريدية:</strong> مش مفعّلة دلوقتي، ومفيش أي نموذج على الموقع بيجمع بريدك. لو اتفعّلت هنحدّث الصفحة دي الأول ونوضّح هنخزّن إيه وإزاي تلغي الاشتراك.</p>
    </>,
  },
  {
    id: "use",
    title: "بنستخدم البيانات في إيه",
    body: <ul>
      <li>عرض الصفحات والصور بسرعة وبشكل سليم على جهازك.</li>
      <li>حماية الموقع من الاستخدام المسيء والهجمات.</li>
      <li>معرفة المقالات الأكتر قراءة، كأرقام إجمالية، علشان نعرضها للزوار ونفهم إيه اللي بيهمّهم.</li>
    </ul>,
  },
  {
    id: "third-parties",
    title: "خدمات تانية بنعتمد عليها",
    body: <>
      <p>الموقع بيشتغل على خدمات خارجية بتشوف البيانات التقنية اللازمة لدورها بس:</p>
      <ul>
        <li><strong>Vercel:</strong> استضافة الموقع وتوصيل صفحاته.</li>
        <li><strong>Sanity:</strong> نظام إدارة المحتوى، ومنه بتتحمّل صور المقالات من خلال شبكة cdn.sanity.io.</li>
      </ul>
      <p>الخطوط بتتحمّل من دومين الموقع نفسه، مش من خوادم خارجية.</p>
      <p>صفحات الموقع فيها روابط لمصادر خارجية: صفحاتنا على فيسبوك ويوتيوب، ومصادر نتايج المباريات وجداول الترتيب. الروابط دي بتفتح في تاب جديد، ولما تفتحها بتبقى على الموقع التاني وتحت سياسة الخصوصية بتاعتهم، مش بتاعتنا.</p>
    </>,
  },
  {
    id: "cookies",
    title: "الكوكيز",
    body: <>
      <p>الموقع العام مش بيحط كوكيز في متصفحك. لوحة التحرير الداخلية (/studio) خاصة بفريق التحرير بس، وبتستخدم كوكيز تسجيل الدخول بتاعة Sanity، والزوار مش بيفتحوها.</p>
      <p>لو ضفنا في يوم كوكيز أو أدوات تحليلات أو إعلانات، هنحدّث الصفحة دي قبل التفعيل ونوضّح نوعها وإزاي ترفضها.</p>
    </>,
  },
  {
    id: "media",
    title: "الصور والوسائط المضمّنة",
    body: <>
      <p>صور المقالات بتتحمّل من شبكة المحتوى بتاعتنا (cdn.sanity.io) وبتتخزن على سيرفراتنا، يعني مش بتتطلب من موقع تاني.</p>
      <p>الموقع <strong>مش بيضمّن مشغلات فيديو من طرف تالت</strong> ولا بيفتح إطارات من يوتيوب أو غيره جوه الصفحات. الفيديوهات بتاعتنا بننشرها على قناة المدرج على يوتيوب، والموقع بيحط لينك ليها بس؛ لما تدوس عليه بتبقى على يوتيوب وتحت سياسة الخصوصية بتاعتهم.</p>
    </>,
  },
  {
    id: "ads",
    title: "الإعلانات",
    body: <p>الموقع مافيهوش إعلانات دلوقتي، ولا شبكات إعلانية، ولا بيع لمساحات للطرف التالت. لو حصل ده في يوم، الصفحة دي هتتحدث الأول وتوضح مين بيجمع إيه وإزاي تمنعه.</p>,
  },
  {
    id: "children",
    title: "الأطفال",
    body: <p>المدرج موقع رياضي عام مناسب لكل الأعمار، ومش بيطلب بيانات شخصية من أي حد. لو عندك سبب تعتقد إن طفل بعتلنا بيانات شخصية، كلّمنا وهنمسحها.</p>,
  },
  {
    id: "rights",
    title: "حقوقك",
    body: <>
      <p>إحنا مش بنخزن بيانات بتعرّفك شخصيًا من التصفح. لكن لو راسلتنا، من حقك تعرف إحنا محتفظين بإيه من مراسلتك، وتطلب تصحيحه أو مسحه.</p>
      <p>علامة عدّاد المشاهدات تقدر تمسحها في أي وقت لما تقفل التبويب أو تمسح بيانات الموقع من إعدادات متصفحك.</p>
    </>,
  },
  {
    id: "changes",
    title: "تحديث السياسة",
    body: <p>لو غيّرنا طريقة تعاملنا مع البيانات هنحدّث الصفحة دي وتاريخ «آخر تحديث» اللي فوق. التغييرات الكبيرة، زي إضافة إعلانات أو تحليلات، هتتكتب هنا قبل ما تتفعل مش بعدها.</p>,
  },
  {
    id: "contact",
    title: "التواصل بخصوص الخصوصية",
    body: <>
      <p>أي سؤال أو طلب بخصوص بياناتك، أو بخصوص الصفحة دي، ابعته لنا وهنرد عليك.</p>
      <ContactLine subject="طلب خصوصية" />
      <p>وراجع كمان <Link href="/terms">شروط الاستخدام</Link>.</p>
    </>,
  },
];

const englishSections: { title: string; body: React.ReactNode }[] = [
  {
    title: "In short",
    body: <ul>
      <li>You can read all of Elmadrag without an account and without giving us any personal data.</li>
      <li>The site sets <strong>no cookies</strong> and runs no third-party analytics or advertising.</li>
      <li>Article views are counted as totals only; we do not know who read what.</li>
      <li>We do not sell data and we do not build profiles of readers.</li>
    </ul>,
  },
  {
    title: "What we handle",
    body: <>
      <p><strong>Technical data needed to serve a page:</strong> as with any website, your browser sends a request containing your IP address, browser and device type, and the page requested. Our hosting and content delivery providers process that in order to deliver the page and protect the site from abuse.</p>
      <p><strong>View counter:</strong> opening an article increments that article&apos;s counter by one. What we store is the article identifier and its total views only, with no IP address and no identifier for you. The total is what powers the most-read section.</p>
      <p><strong>Storage in your browser:</strong> so a refresh does not count the same read twice, we place a small marker in your browser&apos;s sessionStorage holding the article id. It clears itself when you close the tab and is never sent to any server.</p>
      <p><strong>Newsletter:</strong> not active. No form on the site collects your email address. If it is ever switched on, this page will be updated first with what is stored and how to unsubscribe.</p>
    </>,
  },
  {
    title: "What we use it for",
    body: <ul>
      <li>Serving pages and images quickly and correctly on your device.</li>
      <li>Protecting the site from abuse and attacks.</li>
      <li>Knowing which articles are read most, as aggregate numbers, to show readers and to understand what matters to them.</li>
    </ul>,
  },
  {
    title: "Third-party services",
    body: <>
      <p>The site runs on external services that see only the technical data their role requires:</p>
      <ul>
        <li><strong>Vercel</strong> — hosting and delivery of the site.</li>
        <li><strong>Sanity</strong> — our content management system; article images are served through cdn.sanity.io.</li>
      </ul>
      <p>Fonts are served from the site&apos;s own domain, not from third-party servers.</p>
      <p>Pages link out to external destinations: our Facebook page and YouTube channel, and the sources for match results and league tables. Those links open in a new tab; once you follow one you are on that site and under its privacy policy, not ours.</p>
    </>,
  },
  {
    title: "Cookies",
    body: <>
      <p>The public site sets no cookies. The internal editorial studio (/studio) is for our team only and uses Sanity&apos;s sign-in cookies; readers never open it.</p>
      <p>If we ever add cookies, analytics or advertising, this page will be updated before they are switched on, with what they are and how to refuse them.</p>
    </>,
  },
  {
    title: "Images and embedded media",
    body: <>
      <p>Article images are served from our own content network (cdn.sanity.io), not requested from another site.</p>
      <p>The site <strong>embeds no third-party video players</strong> and opens no YouTube frames inside its pages. Our videos are published on the Elmadrag YouTube channel and the site only links to them; following that link takes you to YouTube and its privacy policy.</p>
    </>,
  },
  {
    title: "Advertising",
    body: <p>There is no advertising on the site today, no ad network and no selling of space to third parties. If that changes, this page will be updated first and will say who collects what and how to stop it.</p>,
  },
  {
    title: "Children",
    body: <p>Elmadrag is a general sports site suitable for all ages and asks no one for personal data. If you believe a child has sent us personal data, contact us and we will delete it.</p>,
  },
  {
    title: "Your rights",
    body: <>
      <p>We store nothing that identifies you from browsing. If you write to us, you may ask what we hold from your message and ask for it to be corrected or deleted.</p>
      <p>You can clear the view-counter marker at any time by closing the tab or clearing site data in your browser settings.</p>
    </>,
  },
  {
    title: "Changes",
    body: <p>If we change how we handle data we will update this page and the last-updated date above it. Material changes, such as adding advertising or analytics, will be described here before they take effect, not after.</p>,
  },
  {
    title: "Contact",
    body: <>
      <p>
        For any question or request about your data, or about this page, write to{" "}
        {SITE.contactEmail ? <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> : "us"} or use the{" "}
        <Link href="/contact">contact page</Link>.
      </p>
      <p>See also our <Link href="/terms">terms of use</Link>.</p>
    </>,
  },
];

function EnglishPolicy() {
  return (
    <section dir="ltr" lang="en" id="english" className="mt-8 scroll-mt-4 rounded-2xl border border-line bg-surface-raised p-5 md:p-7">
      <h2 className="font-display text-2xl text-lime">Privacy Policy</h2>
      <p className="mt-2 text-sm text-ink-muted">
        English version of the policy above. Both versions describe the same practices; if they ever differ, the Arabic text is the reference.
      </p>
      <p className="mt-2 text-xs text-ink-muted">Last updated: 24 December 2026</p>
      <div className="mt-5 space-y-5">
        {englishSections.map((section, index) => (
          <div key={section.title}>
            <h3 className="mb-1.5 font-display text-lg text-ink">
              <span className="me-2 text-lime tabular-nums">{index + 1}.</span>
              {section.title}
            </h3>
            <div className="space-y-2 text-[15px] leading-8 text-ink-muted [&_a]:font-bold [&_a]:text-lime [&_a:hover]:underline [&_li]:ps-1 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:ps-5">
              {section.body}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <LegalPage
      title="سياسة الخصوصية"
      active="/privacy"
      updated={privacyUpdatedLabel}
      after={<EnglishPolicy />}
      intro={<p>خصوصيتك عندنا بسيطة: بنجمع أقل حاجة ممكنة. الصفحة دي بتشرح بالظبط بيانات إيه بتعدّي على الموقع، وليه، ومين بيشوفها. وفي آخر الصفحة نسخة إنجليزية بنفس التفاصيل.</p>}
      sections={sections}
    />
  );
}
