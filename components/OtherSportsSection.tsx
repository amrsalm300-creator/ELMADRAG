import Link from "next/link";
import { ArticleCard } from "@/components/Articles";
import { otherSports } from "@/lib/sample-data";
import type { PostCard } from "@/sanity/lib/types";

/**
 * ألعاب أخرى: كل رياضة عنوان، وتحته مقالاتها. مفيش تصنيفات ولا جداول ولا فلاتر هنا،
 * والقسم بيظهر في آخر الرئيسية تحت المباريات والمقالات.
 */
export function OtherSportsSection({ posts }: { posts: PostCard[] }) {
  const withArticles = otherSports
    .map((sport) => ({ sport, posts: posts.filter((post) => post.category?.slug === sport.slug) }))
    .filter((entry) => entry.posts.length > 0);

  return <section className="space-y-4 border-t border-line pt-5" aria-label="ألعاب أخرى">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-display text-2xl text-lime">ألعاب أخرى</h2>
      <Link href="/other-sports" className="text-sm font-bold text-lime hover:underline">كل الرياضات ←</Link>
    </div>
    {withArticles.length ? <div className="space-y-6">
      {withArticles.map(({ sport, posts: sportPosts }) => <section key={sport.slug} className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-xl text-ink">{sport.label}</h3>
          <Link href={`/other-sports/${sport.slug}`} className="text-xs font-bold text-lime hover:underline">كل مقالات {sport.label} ←</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{sportPosts.slice(0, 3).map((post) => <ArticleCard key={post._id} post={post} />)}</div>
      </section>)}
    </div> : <p className="rounded-lg border border-dashed border-line px-4 py-3 text-sm">أول ما تنزل مقالات التنس وكرة السلة واليد والطائرة، هتظهر هنا كل رياضة تحت عنوانها.</p>}
  </section>;
}
