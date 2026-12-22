/**
 * تصنيفان بس: كورة، وألعاب أخرى.
 * كل رياضة غير كرة القدم (تنس، سلة، يد، طائرة، وأي رياضة تانية) بتتعرض تحت
 * قسم واحد اسمه «ألعاب أخرى»، ومش بياخد عنوان ولا تصنيف لوحده في الموقع.
 */
export const FOOTBALL_CATEGORY_SLUGS = ["news", "transfers", "leagues", "matches", "analysis", "features"];

export const OTHER_SPORTS_TITLE = "ألعاب أخرى";
export const OTHER_SPORTS_HREF = "/other-sports";

/**
 * أقسام الرئيسية وشريط الفلاتر: الكورة من غير «مقالات».
 * تصنيف «مقالات» اتلغى كقسم لوحده — مقالاته بتتعرض مع محتوى الكورة تحت عنوان كرة القدم.
 */
export const SECTION_CATEGORY_SLUGS = ["news", "transfers", "leagues", "matches", "analysis"];

export const FOOTBALL_TITLE = "كرة القدم";
export const FOOTBALL_HREF = "/articles";

export function isSectionCategory(slug?: string | null): boolean {
  return !!slug && SECTION_CATEGORY_SLUGS.includes(slug);
}

export function isFootballCategory(slug?: string | null): boolean {
  return !!slug && FOOTBALL_CATEGORY_SLUGS.includes(slug);
}

/** عدد الكروت في القسم: كارتين على عمودين، وكارت واحد بياخد الصف كله عشان مفيش فراغ ميت. */
export function gridForCount(count: number): string {
  if (count <= 1) return "grid gap-4";
  if (count === 2) return "grid gap-4 sm:grid-cols-2";
  return "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";
}
