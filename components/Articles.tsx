import Image from "next/image";
import { ACCOUNTABLE_EDITOR, authorForPost, authorPath } from "@/lib/authors";
import Link from "next/link";
import { PortableText, type PortableTextComponents } from "next-sanity";
import { urlFor } from "@/sanity/lib/image";
import type { Category, Post, PostCard } from "@/sanity/lib/types";
import { ChevronLeft } from "./Icons";
import { BidiSafeTitle } from "./BidiSafeTitle";
import { Tag } from "./ui";
import { ArticleSources, splitSources } from "./ArticleSources";
import { ShareButtons } from "./ShareButtons";
import { classifyPost, gridForCount, isSectionCategory, kindHref, kindLabel, OTHER_SPORTS_HREF, OTHER_SPORTS_TITLE } from "@/lib/taxonomy";

const dateFmt = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" });
/** جوجل بتطلب تاريخ وساعة ظاهرين على المقال، فبنكتبهم مع بعض بتوقيت القاهرة. */
const dateTimeFmt = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" });

export function formatDate(iso: string) {
  return dateFmt.format(new Date(iso));
}

/** priority: للصورة اللي في أول الصفحة (صورة المقال)، علشان تتحمل فورًا بدل lazy. */
function Cover({ post, sizes, className, priority = false }: { post: PostCard; sizes: string; className: string; priority?: boolean }) {
  if (!post.mainImage?.asset) return null;
  return (
    <Image
      src={urlFor(post.mainImage).width(1200).height(675).url()}
      alt={post.mainImage.alt ?? ""}
      width={1200}
      height={675}
      sizes={sizes}
      preload={priority}
      loading={priority ? "eager" : undefined}
      fetchPriority={priority ? "high" : undefined}
      className={`object-cover ${className}`}
    />
  );
}

/** wide: لما يبقى فيه كارت واحد بس، بياخد الصف كله بالعرض بدل ما يسيب فراغ جنبه. */
export function ArticleCard({ post, wide = false }: { post: PostCard; wide?: boolean }) {
  const kind = classifyPost(post);
  return (
    <article className={`group flex overflow-hidden rounded-xl border border-line bg-surface-raised ${wide ? "flex-col sm:flex-row" : "flex-col"}`}>
      {post.mainImage?.asset && (
        <Link href={`/articles/${post.slug}`} prefetch={true} tabIndex={-1} aria-hidden="true" className={wide ? "sm:w-2/5 sm:shrink-0" : ""}>
          <Cover post={post} sizes={wide ? "(min-width: 640px) 440px, 100vw" : "(min-width: 1024px) 360px, 100vw"} className="aspect-video w-full object-cover" />
        </Link>
      )}
      <div className="flex flex-1 flex-col items-start gap-2 p-4">
        <Link href={kindHref(kind)}>
          <Tag className="text-xs">{kindLabel(kind)}</Tag>
        </Link>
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
    <div className={gridForCount(posts.length)}>
      {posts.map((p) => (
        <ArticleCard key={p._id} post={p} wide={posts.length === 1} />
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
      {/* كل الرياضات غير الكورة في قسم واحد. */}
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
    youtube: ({ value }: { value?: { videoId?: string; title?: string } }) => {
      const id = typeof value?.videoId === "string" ? value.videoId.trim() : "";
      // معرّف يوتيوب بيتحقق قبل ما يتحط في iframe: مش بنبني إطار من قيمة جاية من الداتا.
      if (!/^[A-Za-z0-9_-]{6,20}$/u.test(id)) return null;
      return (
        <figure className="my-6">
          <div className="overflow-hidden rounded-xl border border-line bg-surface-sunken">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}`}
              title={value?.title ?? "فيديو المدرج"}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="aspect-video w-full"
            />
          </div>
        </figure>
      );
    },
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
  const kind = classifyPost(post);
  const author = authorForPost(post);
  const { content, sources } = splitSources(post.body);
  const section = kind.section === "other" ? { title: "الألعاب الأخرى", href: "/other-sports" } : { title: "أخبار الكرة", href: "/articles" };
  return (
    <article className="mx-auto max-w-3xl">
      <nav aria-label="مسار الصفحة" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-ink-muted">
        <Link href={section.href} className="hover:text-lime">{section.title}</Link>
        {kind.section === "football" && (
          <>
            <ChevronLeft className="size-4" />
            <Link href={kindHref(kind)} className="hover:text-lime">{kindLabel(kind)}</Link>
          </>
        )}
      </nav>
      <Link href={kindHref(kind)}><Tag>{kindLabel(kind)}</Tag></Link>
      <h1 className="mt-3 font-display text-4xl leading-snug md:text-5xl"><BidiSafeTitle title={post.title} /></h1>
      <p className="mt-3 text-sm text-ink-muted">
        بقلم <Link href={authorPath(author)} className="font-bold text-lime hover:underline">{author.name}</Link> · 
        <time dateTime={post.publishedAt}>{dateTimeFmt.format(new Date(post.publishedAt))} بتوقيت القاهرة</time>
      </p>
      <Cover post={post} priority sizes="(min-width: 768px) 768px, 100vw" className="mt-6 aspect-video w-full rounded-xl" />
      {post.excerpt && <p className="mt-6 text-xl font-semibold leading-relaxed">{post.excerpt}</p>}
      <div className="text-lg leading-loose [overflow-wrap:anywhere]">
        {content.length > 0 && <PortableText value={content} components={bodyComponents} />}
      </div>
      <ArticleSources sources={sources} />
      <ShareButtons title={post.title} path={`/articles/${encodeURIComponent(post.slug)}`} />
      <p className="mt-8 border-t border-line pt-4 text-sm text-ink-muted">
        المسؤول عن المدرج: <Link href={authorPath(ACCOUNTABLE_EDITOR)} className="font-bold text-lime hover:underline">{ACCOUNTABLE_EDITOR.name}</Link>
      </p>
    </article>
  );
}
