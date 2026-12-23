import Link from "next/link";
import { formatDate } from "./Articles";
import { Card, SectionTitle } from "./ui";
import { TrophyIcon } from "./Icons";
import { StandingsTable } from "./StandingsTable";
import { NewsTicker, type TickerItem } from "./NewsTicker";
import { urlFor } from "@/sanity/lib/image";
import { classifyPost, filterByKind, kindLabel, type KindFilter } from "@/lib/taxonomy";
import type { PostCard, PublishedStandings as PublishedStandingsData } from "@/sanity/lib/types";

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

/** كارت المقال جوه شريط الأخبار: الصورة البارزة، والتصنيف (زي "التقييمات · الأهلي")، والتاريخ. */
export function postTickerItem(post: PostCard): TickerItem {
  return {
    key: post._id,
    href: `/articles/${post.slug}`,
    title: post.title,
    image: post.mainImage?.asset ? urlFor(post.mainImage).width(640).height(360).url() : undefined,
    imageAlt: post.mainImage?.alt,
    label: kindLabel(classifyPost(post)),
    meta: formatDate(post.publishedAt),
  };
}

const ROWS: { title: string; href: string; filter: KindFilter; empty: string }[] = [
  { title: "أخبار الكرة", href: "/articles?type=news", filter: { section: "football", type: "news" }, empty: "لسه مفيش أخبار منشورة." },
  { title: "التقييمات", href: "/articles?type=ratings", filter: { section: "football", type: "ratings" }, empty: "أول ما تنزل تقييمات هتظهر هنا." },
  { title: "الدوريات", href: "/articles?type=leagues", filter: { section: "football", type: "leagues" }, empty: "أول ما تنزل مقالات الدوريات هتظهر هنا." },
  { title: "التحليل", href: "/analysis", filter: { section: "football", type: "analysis" }, empty: "أول ما تنزل تحليلات هتظهر هنا." },
  { title: "الألعاب الأخرى", href: "/other-sports", filter: { section: "other" }, empty: "أول ما تنزل مقالات الألعاب الأخرى هتظهر هنا." },
];

const PER_ROW = 12;

/** كل تصنيف في شريط أخبار متحرك لوحده بالصور البارزة. */
export function HomeEditorial({ posts }: { posts: PostCard[] }) {
  return (
    <div className="space-y-6">
      {ROWS.map((row) => (
        <NewsTicker
          key={row.title}
          title={row.title}
          href={row.href}
          empty={row.empty}
          items={filterByKind(posts, row.filter).slice(0, PER_ROW).map(postTickerItem)}
        />
      ))}
    </div>
  );
}
