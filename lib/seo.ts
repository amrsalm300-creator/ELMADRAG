import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, absoluteUrl } from "@/lib/site";

type SeoInput = {
  title: string;
  description?: string;
  /** المسار من غير الدومين، زي /articles/foo. */
  path: string;
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
  /** رابط أساسي بديل (canonical) لما الصفحة تكون نسخة من مقال تاني. */
  canonical?: string;
};

/**
 * بيانات الصفحة للمحركات وللمشاركة: canonical و og:url وبيانات تويتر،
 * وكلها بتبني على SITE_URL من مكان واحد، فالانتقال لدومين جديد مش بيحتاج تعديل صفحات.
 */
const SUFFIX = " | المدرج";
/** جوجل بيقص العنوان بعد حوالي ٦٠–٦٥ حرف، والوصف بعد حوالي ١٦٠. */
const TITLE_MAX = 65;
const DESCRIPTION_MAX = 160;

function clip(text: string, max: number) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s،,:·|–-]+$/u, "")}…`;
}

/** لو العنوان طويل بنشيل " | المدرج" الأول، ولو لسه طويل بنقصه عند آخر كلمة. */
export function seoTitle(title: string) {
  if (title.length <= TITLE_MAX) return title;
  const bare = title.endsWith(SUFFIX) ? title.slice(0, -SUFFIX.length) : title;
  return clip(bare, TITLE_MAX);
}

export function seoDescription(text: string) {
  return clip(text.replace(/\s+/gu, " ").trim(), DESCRIPTION_MAX);
}

export function pageMetadata({ title: rawTitle, description: rawDescription, path, image, type = "website", noindex = false, canonical }: SeoInput): Metadata {
  const title = seoTitle(rawTitle);
  const bare = rawTitle.endsWith(SUFFIX) ? rawTitle.slice(0, -SUFFIX.length) : rawTitle;
  // كل صفحة لازم يبقى ليها وصف؛ لو الصفحة ماادتش وصف بنكتب وصف عام من عنوانها.
  const description = seoDescription(rawDescription?.trim() || `${bare} على المدرج: أخبار الكورة ونتايج الماتشات والتقييمات والتحليلات من مكان المشجع.`);
  const url = absoluteUrl(path);
  // الحقل في سانيتی بيكسب لما يتحدد: مقالين عن نفس المباراة مايتنافروش على نفس الكلمة.
  const canonicalPath = canonical?.trim() || path;
  const images = image ? [{ url: image, alt: title }] : [DEFAULT_OG_IMAGE];
  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: { type, url, title, description, siteName: "المدرج", locale: "ar_EG", images },
    twitter: { card: "summary_large_image", title, description, images: images.map((item) => item.url) },
    // max-image-preview:large هو اللي بيخلي Discover وبحث جوجل ياخدوا صور كبيرة؛
    // من غيره الصور بتطلع مصغّرة. بيتكتب على كل صفحة مفهرسة.
    robots: noindex
      ? { index: false, follow: true }
      : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  };
}
