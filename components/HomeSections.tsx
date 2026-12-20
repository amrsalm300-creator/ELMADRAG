import Link from "next/link";
import { ArticleCard, formatDate } from "./Articles";
import { Card, SectionTitle } from "./ui";
import { TrophyIcon } from "./Icons";
import { StandingsTable } from "./StandingsTable";
import type { CategoryWithPosts, PostCard, PublishedStandings as PublishedStandingsData } from "@/sanity/lib/types";

export function Standings({ data }: { data: PublishedStandingsData | null }) {
  if (!data) return null;
  const rowsLabel = new Intl.NumberFormat("ar-EG").format(data.rows.length);

  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <SectionTitle icon={<TrophyIcon className="size-6" />}>الدوري المصري</SectionTitle>
        <time dateTime={data.publishedAt} className="shrink-0 text-[11px] text-ink-muted">
          {formatDate(data.publishedAt)}
        </time>
      </div>
      <details className="group rounded-lg border border-line bg-surface-sunken/40">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2 text-sm font-bold text-lime marker:content-none">
          <span>جدول الترتيب الكامل · {rowsLabel}</span>
          <span aria-hidden="true" className="text-ink-muted transition-transform group-open:rotate-180">▾</span>
        </summary>
        <div className="p-2 pt-0">
          <StandingsTable rows={data.rows} caption={`ترتيب الدوري المصري وفقًا لآخر جدول منشور في مقال: ${data.title}`} />
        </div>
      </details>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-6">
        <Link href={`/articles/${data.slug}`} className="font-bold text-lime hover:underline">
          المصدر: {data.title}
        </Link>
        {data.sourceName && (data.sourceUrl
          ? <a href={data.sourceUrl} target="_blank" rel="noreferrer" className="text-ink-muted hover:text-lime">بيانات الجدول: {data.sourceName}</a>
          : <span className="text-ink-muted">بيانات الجدول: {data.sourceName}</span>)}
      </div>
    </Card>
  );
}

export function HomeEditorial({ posts, categories }: { posts: PostCard[]; categories: CategoryWithPosts[] }) {
  const populatedCategories = categories.filter((category) => category.posts.length > 0);
  if (posts.length === 0 && populatedCategories.length === 0) return null;

  return (
    <div className="space-y-6">
      {populatedCategories.map((category) => (
        <section key={category._id} aria-labelledby={`home-category-${category.slug}`} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id={`home-category-${category.slug}`} className="font-display text-2xl text-lime">
              {category.title}
            </h2>
            <Link href={`/category/${category.slug}`} className="text-sm font-bold text-lime hover:underline">
              كل المقالات
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {category.posts.slice(0, 3).map((post) => <ArticleCard key={post._id} post={post} />)}
          </div>
        </section>
      ))}
      {posts.length > 0 && (
        <section aria-labelledby="home-latest-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="home-latest-heading" className="font-display text-2xl text-lime">أحدث المقالات</h2>
            <Link href="/articles" className="text-sm font-bold text-lime hover:underline">كل المقالات</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => <ArticleCard key={post._id} post={post} />)}
          </div>
        </section>
      )}
    </div>
  );
}
