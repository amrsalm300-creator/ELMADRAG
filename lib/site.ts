/**
 * عنوان الموقع في مكان واحد: https://elmadrag.com (من غير www).
 *
 * NEXT_PUBLIC_SITE_URL بيغيّره لو احتجنا (مثلًا دومين تجريبي)، وإلا الدومين الرسمي.
 * مش بنعتمد على رابط Vercel (elmadrag.vercel.app) علشان الروابط الأساسية (canonical)
 * والـ sitemap والـ robots تشاور دايمًا على الدومين الرسمي، حتى في النسخ التجريبية.
 */
const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://elmadrag.com";

export const SITE_URL = raw.replace(/\/+$/u, "");

export function absoluteUrl(path = "/") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${clean}`;
}

/** بيانات المشاركة الافتراضية: نفس الصورة والعنوان لكل الصفحات اللي مش ليها غلاف خاص. */
export const DEFAULT_OG_IMAGE = {
  url: "https://cdn.sanity.io/images/rbs7if6x/production/1da06aaa9a713c695ed64803022b7290486e5128-1200x630.png",
  width: 1200,
  height: 630,
  alt: "المدرج",
};

/**
 * بيانات الموقع الرسمية اللي بتظهر في صفحات "من نحن" و"التواصل" و"الخصوصية" و"الشروط".
 * أي قيمة فاضية بتستخبى من الصفحات بدل ما نحط بيانات مش متأكدين منها.
 * لما صاحب الموقع يعتمد بريد أو حساب، يتحط هنا بس وكل الصفحات بتتحدث لوحدها.
 */
export const SITE = {
  name: "المدرج",
  /** بريد التواصل الرسمي، مثلًا "contact@example.com". فاضي = مش معتمد لسه. */
  contactEmail: "info@elmadrag.com",
  /** حسابات التواصل الاجتماعي الرسمية بس. */
  social: [
    { label: "فيسبوك", href: "https://www.facebook.com/profile.php?id=61597744352268" },
    { label: "يوتيوب", href: "https://www.youtube.com/@elmadrag-l4j" },
  ] as { label: string; href: string }[],
  /** تاريخ آخر مراجعة لصفحات الخصوصية والشروط. */
  legalUpdatedAt: "2026-12-22",
  /** تاريخ آخر مراجعة لصفحة الخصوصية تحديدًا (اتحدثت لما اتضافت النسخة الإنجليزية). */
  privacyUpdatedAt: "2026-12-24",
};

export const legalUpdatedLabel = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" }).format(
  new Date(`${SITE.legalUpdatedAt}T12:00:00.000Z`),
);

export const privacyUpdatedLabel = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" }).format(
  new Date(`${SITE.privacyUpdatedAt}T12:00:00.000Z`),
);

/** رابط mailto بموضوع جاهز، أو undefined لو البريد مش معتمد. */
export function contactMailto(subject: string) {
  return SITE.contactEmail ? `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(subject)}` : undefined;
}
