/**
 * قواعد صفحات القوائم اللي بتتولّد من باراميتر في الرابط (?page=، ?type=، ?team=).
 *
 * - الصفحة اللي بتطلع فاضية، أو فلترها مش موجود، ما تتقدّمش لجوجل: noindex,follow.
 * - صفحات الترقيم (?page=N) كل واحدة بتعمل canonical لنفسها، مش لصفحة ١.
 * - صفحات الفلاتر (?type=، ?team=) بتفضل زي ما هي: canonical للقائمة الأصلية،
 *   عشان ما نوسّعش عدد الروابط المفهرسة على دومين لسه صغير.
 */

/** عدد المقالات في صفحة واحدة. لازم الميتاداتا والعرض يقروا نفس الرقم من هنا. */
export const PAGE_SIZE = 24;

/** بنقرا نفس العدد ده في كل مكان علشان عدد الصفحات ما يختلفش بين الميتاداتا والعرض. */
export const POST_POOL = 1000;

/** رقم الصفحة المطلوب في الرابط، قبل ما نقصّه على آخر صفحة موجودة. */
export function requestedPage(value?: string): number {
  const parsed = Number.parseInt(value ?? "1", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

/** رابط صفحة جوّه قائمة: صفحة ١ من غير باراميتر، والباقي ?page=N أو &page=N. */
export function pageHref(basePath: string, page: number): string {
  if (page <= 1) return basePath;
  return `${basePath}${basePath.includes("?") ? "&" : "?"}page=${page}`;
}

export type ListingMeta = { pageCount: number; page: number; path: string; noindex: boolean };

/**
 * قرار الفهرسة والكانونيكال لصفحة قائمة:
 * - الكانونيكال: نفس صفحة الترقيم المطلوبة (مقصوصة على آخر صفحة موجودة)؛
 *   ولصفحة ١ بيروح للقائمة الأصلية (canonicalBase) لو الفلتر مش صفحة ترقيم.
 * - noindex: لو مفيش محتوى خالص، أو لو الصفحة المطلوبة بعد آخر صفحة.
 */
export function listingMeta({ basePath, pageParam, count, pageSize = PAGE_SIZE, canonicalBase = basePath }: {
  basePath: string;
  pageParam?: string;
  count: number;
  pageSize?: number;
  canonicalBase?: string;
}): ListingMeta {
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const requested = requestedPage(pageParam);
  const page = Math.min(requested, pageCount);
  return {
    pageCount,
    page,
    path: page > 1 ? pageHref(basePath, page) : canonicalBase,
    noindex: count === 0 || requested > pageCount,
  };
}
