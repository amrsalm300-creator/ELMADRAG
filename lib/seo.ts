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
};

/**
 * بيانات الصفحة للمحركات وللمشاركة: canonical و og:url وبيانات تويتر،
 * وكلها بتبني على SITE_URL من مكان واحد، فالانتقال لدومين جديد مش بيحتاج تعديل صفحات.
 */
export function pageMetadata({ title, description, path, image, type = "website", noindex = false }: SeoInput): Metadata {
  const url = absoluteUrl(path);
  const images = image ? [{ url: image, alt: title }] : [DEFAULT_OG_IMAGE];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, url, title, description, siteName: "المدرج", locale: "ar_EG", images },
    twitter: { card: "summary_large_image", title, description, images: images.map((item) => item.url) },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
