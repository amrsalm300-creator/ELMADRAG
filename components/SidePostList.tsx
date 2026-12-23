import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { urlFor } from "@/sanity/lib/image";
import type { PostCard } from "@/sanity/lib/types";
import { formatDate } from "./Articles";

export type SideItem = { key: string; href: string; title: string; image?: string; imageAlt?: string; meta?: string; dateTime?: string };

export function postSideItem(post: PostCard): SideItem {
  return {
    key: post._id,
    href: `/articles/${post.slug}`,
    title: post.title,
    image: post.mainImage?.asset ? urlFor(post.mainImage).width(240).height(135).url() : undefined,
    imageAlt: post.mainImage?.alt,
    meta: formatDate(post.publishedAt),
    dateTime: post.publishedAt,
  };
}

/** قايمة صغيرة للشريط الجانبي: صورة مصغّرة وعنوان وتاريخ. */
export function SidePostList({ title, href, items }: { title: string; href?: string; items: SideItem[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title} className="rounded-xl border border-line bg-surface-raised p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-lg text-lime">
          <span aria-hidden="true" className="h-5 w-1.5 rounded-full bg-lime" />
          {title}
        </h2>
        {href && <Link href={href} className="shrink-0 text-[11px] font-bold text-lime hover:underline">الكل ←</Link>}
      </div>
      <ul className="divide-y divide-line/60">
        {items.map((item) => (
          <li key={item.key}>
            <Link href={item.href} className="group flex items-center gap-2.5 py-2">
              <span className="relative block aspect-video w-20 shrink-0 overflow-hidden rounded-md bg-surface">
                {item.image ? (
                  <Image src={item.image} alt={item.imageAlt ?? ""} fill sizes="80px" className="object-cover" />
                ) : (
                  <span className="pitch-placeholder block h-full w-full" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-xs font-bold leading-5 group-hover:text-lime">{item.title}</span>
                {item.meta && <time dateTime={item.dateTime} className="mt-0.5 block text-[10px] text-ink-muted">{item.meta}</time>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * صفحة مقال بشريطين جانبيين.
 * الكمبيوتر الكبير: right يمين، المحتوى في النص، left شمال.
 * الشاشة المتوسطة: المحتوى وجنبه عمود واحد فيه الاتنين. الموبايل: الشريطين تحت المحتوى.
 */
export function WithSidebars({ children, right, left }: { children: ReactNode; right: ReactNode; left: ReactNode }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[260px_minmax(0,1fr)_260px]">
      <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 xl:col-start-2 xl:row-span-1">{children}</div>
      <aside className="lg:col-start-2 lg:row-start-2 xl:col-start-1 xl:row-start-1">
        <div className="space-y-4 xl:sticky xl:top-4">{right}</div>
      </aside>
      <aside className="lg:col-start-2 lg:row-start-1 xl:col-start-3">
        <div className="space-y-4 xl:sticky xl:top-4">{left}</div>
      </aside>
    </div>
  );
}
