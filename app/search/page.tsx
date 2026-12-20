import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ArticleGrid } from "@/components/Articles";
import { SearchIcon } from "@/components/Icons";
import { SectionTitle } from "@/components/ui";
import { searchPosts } from "@/sanity/lib/fetch";

export const metadata: Metadata = pageMetadata({ title: "بحث المقالات | المدرج", path: "/search", noindex: true });

type SearchParams = Promise<{ q?: string | string[] }>;

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = rawQuery?.trim().slice(0, 80) ?? "";
  const posts = query ? await searchPosts(query.replace(/[?*]/g, " ")) : [];

  return (
    <>
      <SectionTitle>بحث المقالات</SectionTitle>
      <form action="/search" method="get" role="search" className="flex max-w-2xl gap-2 rounded-xl border border-line bg-surface-raised p-2">
        <label htmlFor="article-search" className="sr-only">ابحث في عناوين المقالات والتصنيفات</label>
        <input
          id="article-search"
          name="q"
          type="search"
          defaultValue={query}
          maxLength={80}
          placeholder="ابحث في المقالات"
          className="min-w-0 flex-1 bg-transparent px-3 py-2 outline-none placeholder:text-ink-muted"
        />
        <button type="submit" className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-lime px-4 py-2 font-bold text-on-lime hover:bg-lime-strong">
          <SearchIcon className="size-4" />
          ابحث
        </button>
      </form>
      {query ? (
        <div className="space-y-4">
          <h2 className="text-lg font-bold">نتائج البحث عن «{query}»</h2>
          <ArticleGrid posts={posts} empty="ملقيناش مقالات منشورة بالعنوان أو التصنيف ده." />
        </div>
      ) : (
        <p className="text-sm text-ink-muted">اكتب كلمة للبحث في عناوين المقالات والتصنيفات المنشورة.</p>
      )}
    </>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 pb-10">
        <Suspense
          fallback={
            <div className="min-h-64 rounded-xl border border-line bg-surface-raised p-8 text-center text-ink-muted">
              بنحمّل نتائج البحث...
            </div>
          }
        >
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
