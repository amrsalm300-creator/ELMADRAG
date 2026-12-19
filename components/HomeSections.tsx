import Link from "next/link";
import { ArticleCard, formatDate } from "./Articles";
import { Card, SectionTitle } from "./ui";
import { TrophyIcon } from "./Icons";
import type { CategoryWithPosts, PostCard, PublishedStandings as PublishedStandingsData } from "@/sanity/lib/types";

const ar = new Intl.NumberFormat("ar-EG");

export function Standings({ data }: { data: PublishedStandingsData | null }) {
  if (!data) return null;

  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <SectionTitle icon={<TrophyIcon className="size-6" />}>الدوري المصري</SectionTitle>
        <time dateTime={data.publishedAt} className="shrink-0 text-[11px] text-ink-muted">
          {formatDate(data.publishedAt)}
        </time>
      </div>
      <table className="w-full text-sm">
        <caption className="sr-only">ترتيب الدوري المصري وفقًا لآخر جدول منشور في مقال: {data.title}</caption>
        <thead>
          <tr className="border-b border-line text-xs text-ink-muted">
            <th scope="col" className="py-2 text-start font-semibold">المركز</th>
            <th scope="col" className="py-2 text-start font-semibold">الفريق</th>
            <th scope="col" className="py-2 text-end font-semibold">النقاط</th>
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr key={row.position} className="border-b border-line/60 last:border-0">
              <td className="py-2 font-bold tabular-nums">{ar.format(row.position)}</td>
              <td className="py-2">{row.team}</td>
              <td className="py-2 text-end font-bold tabular-nums">{ar.format(row.points)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Link href={`/articles/${data.slug}`} className="mt-3 block text-sm leading-6 font-bold text-lime hover:underline">
        المصدر: {data.title}
      </Link>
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
