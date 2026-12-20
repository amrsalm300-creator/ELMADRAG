/**
 * عنوان الموقع في مكان واحد.
 *
 * الترتيب: NEXT_PUBLIC_SITE_URL (بيتظبط على دومين Amr لما يتربط)، وبعده
 * VERCEL_PROJECT_PRODUCTION_URL اللي Vercel بيوفّره أوتوماتيك، وأخيرًا الدومين الحالي.
 * كل الروابط المطلقة (canonical، og:url، sitemap، robots) بتتبني من هنا،
 * فمش محتاج أي تعديل في الكود لما الدومين يتغيّر.
 */
const raw =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined) ??
  "https://elmadrag.vercel.app";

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
