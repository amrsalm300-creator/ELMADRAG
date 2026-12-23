import Link from "next/link";
import { ArticleGrid } from "@/components/Articles";
import type { PostCard } from "@/sanity/lib/types";

/**
 * شبكة مقالات بصفحات: الرابط بيحمل ?page=N، والصفحات بتتحسب من إجمالي المنشور،
 * عشان أي مقال منشور يبقى ممكن الوصول له من غير ما نعرض قائمة مقطوعة.
 */
export function PostsPager({ posts, page, pageCount, basePath, empty }: { posts: PostCard[]; page: number; pageCount: number; basePath: string; empty: string }) {
  const format = new Intl.NumberFormat("ar-EG");
  const href = (target: number) => (target === 1 ? basePath : `${basePath}${basePath.includes("?") ? "&" : "?"}page=${target}`);
  const numbers = Array.from({ length: pageCount }, (_, index) => index + 1)
    .filter((number) => number === 1 || number === pageCount || Math.abs(number - page) <= 2);
  return <div className="space-y-4">
    <ArticleGrid posts={posts} empty={empty} />
    {pageCount > 1 && <nav aria-label="صفحات المقالات" className="flex flex-wrap items-center justify-center gap-1 text-sm">
      {page > 1 && <Link href={href(page - 1)} className="rounded-lg border border-line px-3 py-1 font-bold text-lime hover:bg-surface">السابق</Link>}
      {numbers.map((number, position) => <span key={number} className="flex items-center gap-1">
        {position > 0 && number - numbers[position - 1] > 1 && <span className="px-1 text-ink-muted">…</span>}
        <Link href={href(number)} aria-current={number === page ? "page" : undefined} className={`rounded-lg border border-line px-3 py-1 font-bold ${number === page ? "bg-lime text-on-lime" : "text-ink-muted hover:text-lime"}`}>{format.format(number)}</Link>
      </span>)}
      {page < pageCount && <Link href={href(page + 1)} className="rounded-lg border border-line px-3 py-1 font-bold text-lime hover:bg-surface">التالي</Link>}
    </nav>}
    {pageCount > 1 && <p className="text-center text-xs text-ink-muted">صفحة {format.format(page)} من {format.format(pageCount)}</p>}
  </div>;
}

export function pageFromParam(value: string | undefined, pageCount: number) {
  const requested = Number.parseInt(value ?? "1", 10);
  if (!Number.isFinite(requested)) return 1;
  return Math.min(Math.max(requested, 1), Math.max(pageCount, 1));
}
