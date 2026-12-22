import Image from "next/image";
import Link from "next/link";
import { PortableText, type PortableTextComponents } from "next-sanity";
import { urlFor } from "@/sanity/lib/image";
import type { Category, Post, PostCard } from "@/sanity/lib/types";
import { ChevronLeft } from "./Icons";
import { BidiSafeTitle } from "./BidiSafeTitle";
import { Tag } from "./ui";
import { FOOTBALL_HREF, FOOTBALL_TITLE, isSectionCategory, OTHER_SPORTS_HREF, OTHER_SPORTS_TITLE } from "@/lib/taxonomy";

const dateFmt = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" });

export function formatDate(iso: string) {
  return dateFmt.format(new Date(iso));
}

function Cover({ post, sizes, className }: { post: PostCard; sizes: string; className: string }) {
  if (!post.mainImage?.asset) return null;
  return (
    <Image
      src={urlFor(post.mainImage).width(1200).height(675).url()}
      alt={post.mainImage.alt ?? ""}
      width={1200}
      height={675}
      sizes={sizes}
      className={`object-cover ${className}`}
    />
  );
}

export function ArticleCard({ post, tag, wide = false }: { post: PostCard; tag?: { title: string; href: string }; wide?: boolean }) {
  // تصنيف «مقالات» مبقاش قسم لوحده: بيظهر باسم كرة القدم جوه محتوى الكورة.
  const label = tag ?? (post.category
    ? (post.category.slug === "features" ? { title: FOOTBALL_TITLE, href: FOOTBALL_HREF } : { title: post.category.title, href: `/category/${post.category.slug}` })
    : null);
  return (
    <article className={`group flex overflow-hidden rounded-xl border border-line bg-surface-raised ${wide ? "flex-col sm:flex-row" : "flex-col"}`}>
      {post.mainImage?.asset && (
        <Link href={`/articles/${post.slug}`} prefetch={true} tabIndex={-1} aria-hidden="true" className={wide ? "sm:w-2/5 sm:shrink-0" : ""}>
          <Cover post={post} sizes={wide ? "(min-width: 640px) 440px, 100vw" : "(min-width: 1024px) 360px, 100vw"} className="aspect-video w-full object-cover" />
        </Link>
      )}
      <div className="flex flex-1 flex-col items-start gap-2 p-4">
        {label && (
          <Link href={label.href}>
            <Tag className="text-xs">{label.title}</Tag>
          </Link>
        )}
        <h3 className="text-lg font-bold leading-snug">
          <Link href={`/articles/${post.slug}`} prefetch={true} className="hover:text-lime">
            <BidiSafeTitle title={post.title} />
          </Link>
        </h3>
        {post.excerpt && <p className="line-clamp-2 text-sm text-ink-muted">{post.excerpt}</p>}
        <time dateTime={post.publishedAt} className="mt-auto pt-2 text-xs text-ink-muted">
          {formatDate(post.publishedAt)}
        </time>
      </div>
    </article>
  );
}

export function ArticleGrid({ posts, empty }: { posts: PostCard[]; empty: string }) {
  if (posts.length === 0) {
    return <p className="rounded-xl border border-line bg-surface-raised p-8 text-center text-ink-muted">{empty}</p>;
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p) => (
        <ArticleCard key={p._id} post={p} />
      ))}
    </div>
  );
}

export function CategoryNav({ categories, active }: { categories: Category[]; active?: string }) {
  const base = "shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition-colors";
  return (
    <nav aria-label="التصنيفات" className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface-raised p-1.5">
      <Link
        href="/articles"
        aria-current={active ? undefined : "page"}
        className={`${base} ${active ? "hover:text-lime" : "bg-lime font-bold text-on-lime"}`}
      >
        الكل
      </Link>
      {categories.filter((c) => isSectionCategory(c.slug)).map((c) => (
        <Link
          key={c._id}
          href={`/category/${c.slug}`}
          aria-current={active === c.slug ? "page" : undefined}
          className={`${base} ${active === c.slug ? "bg-lime font-bold text-on-lime" : "hover:text-lime"}`}
        >
          {c.title}
          {typeof c.count === "number" && <span className="ms-1.5 text-xs opacity-70">({c.count})</span>}
        </Link>
      ))}
          <Link
        href={OTHER_SPORTS_HREF}
        aria-current={active === "other-sports" ? "page" : undefined}
        className={`${base} ${active === "other-sports" ? "bg-lime font-bold text-on-lime" : "hover:text-lime"}`}
      >
        {OTHER_SPORTS_TITLE}
      </Link>
    </nav>
  );
}

export const bodyComponents: PortableTextComponents = {
  types: {
    dataTable: ({ value }) => {
      const columns: { title?: string; align?: string }[] = value?.columns ?? [];
      const rows: { cells?: (string | number)[] }[] = value?.rows ?? [];
      const digits = new Intl.NumberFormat("ar-EG");
      const cellText = (cell: string | number | undefined) =>
        typeof cell === "number" ? digits.format(cell).replace(/\u061C/gu, "") : cell ?? "";
      if (columns.length < 2 || rows.length === 0) return null;
      return (
        <figure className="my-6">
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[420px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-sunken text-xs text-ink-muted">
                  {columns.map((column, index) => (
                    <th
                      key={`col-${index}`}
                      scope="col"
                      className={index === 0
                        ? "w-full px-3 py-2 text-start font-bold"
                        : `whitespace-nowrap px-3 py-2 tabular-nums ${column.align === "start" ? "text-start" : "text-end"}`}
                    >
                      {column.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr
                    key={`row-${rowIndex}`}
                    className={`border-b border-line/60 last:border-0 ${value?.highlightRow === rowIndex + 1 ? "bg-lime/10" : ""}`}
                  >
                    {columns.map((column, cellIndex) => {
                      const cell = cellText(row.cells?.[cellIndex]);
                      return cellIndex === 0 ? (
                        <th key={`cell-${cellIndex}`} scope="row" className="px-3 py-2 text-start font-bold text-ink">{cell}</th>
                      ) : (
                        <td
                          key={`cell-${cellIndex}`}
                          className={`whitespace-nowrap px-3 py-2 tabular-nums ${column.align === "start" ? "text-start" : "text-end"} ${value?.highlightRow === rowIndex + 1 ? "font-bold text-lime" : ""}`}
                        >
                          {cell}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(value?.caption || value?.source) && (
            <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
              <span>{value?.caption}</span>
              {value?.source && <span>المصدر: {value.source}</span>}
            </figcaption>
          )}
        </figure>
      );
    },
    image: ({ value }) =>
      value?.asset ? (
        <figure className="my-6">
          <Image
            src={urlFor(value).width(1200).url()}
            alt={value.alt ?? ""}
            width={1200}
            height={675}
            sizes="(min-width: 768px) 720px, 100vw"
            className="h-auto w-full rounded-xl"
          />
          {value.caption && <figcaption className="mt-2 text-center text-sm text-ink-muted">{value.caption}</figcaption>}
        </figure>
      ) : null,
  },
  block: {
    h2: ({ children }) => <h2 className="mt-8 mb-3 font-display text-3xl text-lime">{children}</h2>,
    h3: ({ children }) => <h3 className="mt-6 mb-2 text-xl font-bold">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="my-6 border-s-4 border-lime bg-surface-raised px-5 py-3 text-lg">{children}</blockquote>
    ),
    normal: ({ children }) => <p className="my-4">{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul className="my-4 list-disc space-y-1 ps-6">{children}</ul>,
    number: ({ children }) => <ol className="my-4 list-decimal space-y-1 ps-6">{children}</ol>,
  },
  marks: {
    link: ({ children, value }) => (
      <a href={value?.href} className="text-lime underline underline-offset-4" rel="noopener noreferrer">
        {children}
      </a>
    ),
  },
};

export function ArticleView({ post }: { post: Post }) {
  return (
    <article className="mx-auto max-w-3xl">
      <nav aria-label="مسار الصفحة" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-ink-muted">
        <Link href="/articles" className="hover:text-lime">المقالات</Link>
        {post.category && (
          <>
            <ChevronLeft className="size-4" />
            <Link href={`/category/${post.category.slug}`} className="hover:text-lime">
              {post.category.title}
            </Link>
          </>
        )}
      </nav>
      {post.category && <Tag>{post.category.title}</Tag>}
      <h1 className="mt-3 font-display text-4xl leading-snug md:text-5xl"><BidiSafeTitle title={post.title} /></h1>
      <p className="mt-3 text-sm text-ink-muted">
        {post.author && <>بقلم {post.author} · </>}
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
      </p>
      <Cover post={post} sizes="(min-width: 768px) 768px, 100vw" className="mt-6 aspect-video w-full rounded-xl" />
      {post.excerpt && <p className="mt-6 text-xl font-semibold leading-relaxed">{post.excerpt}</p>}
      <div className="text-lg leading-loose [overflow-wrap:anywhere]">
        {post.body && <PortableText value={post.body} components={bodyComponents} />}
      </div>
    </article>
  );
}
