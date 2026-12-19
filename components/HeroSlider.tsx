"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BoltIcon, ChevronLeft, ChevronRight } from "./Icons";
import type { PostCard } from "@/sanity/lib/types";
import { BidiSafeTitle } from "./BidiSafeTitle";
import { urlFor } from "@/sanity/lib/image";

const dateFmt = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" });

export function HeroSlider({ posts }: { posts: PostCard[] }) {
  const [index, setIndex] = useState(0);

  if (posts.length === 0) {
    return (
      <section
        aria-label="أحدث المقالات"
        className="relative flex min-h-80 items-center overflow-hidden rounded-xl border border-line bg-surface-raised p-8"
      >
        <div className="max-w-md">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-lime/15 px-3 py-1 text-sm font-bold text-lime">
            <BoltIcon className="size-4" />
            أحدث المقالات
          </span>
          <p className="font-display text-3xl leading-snug">لسه مفيش مقالات منشورة.</p>
          <Link href="/articles" className="mt-4 inline-flex rounded-lg bg-lime px-4 py-2 font-bold text-on-lime">
            تصفح المقالات
          </Link>
        </div>
      </section>
    );
  }

  const post = posts[index];
  const go = (step: number) => setIndex((current) => (current + step + posts.length) % posts.length);
  const imageUrl = post.mainImage?.asset
    ? urlFor(post.mainImage).width(1600).height(900).url()
    : undefined;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="أحدث المقالات"
      className="relative flex min-h-80 overflow-hidden rounded-xl border border-line bg-surface-raised"
    >
      {imageUrl && (
        <Image
          src={imageUrl}
          alt=""
          fill
          priority={index === 0}
          sizes="(min-width: 1024px) 800px, 100vw"
          className="object-cover"
        />
      )}
      <div className="absolute inset-0 bg-linear-to-l from-surface/95 via-surface/75 to-surface/10" aria-hidden="true" />

      <div className="relative flex max-w-xl flex-col items-start justify-center gap-4 p-7 text-ink md:p-9">
        <span className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-sm font-bold text-on-lime">
          <BoltIcon className="size-4" />
          {post.category?.title ?? "مقال"}
        </span>
        <h1 className="font-display text-3xl leading-snug md:text-4xl" aria-live="polite">
          <BidiSafeTitle title={post.title} />
        </h1>
        {post.excerpt && <p className="line-clamp-2 text-sm leading-7 text-ink/80 md:text-base">{post.excerpt}</p>}
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href={`/articles/${post.slug}`}
            className="rounded-lg bg-lime px-4 py-2 font-bold text-on-lime transition-colors hover:bg-lime-strong"
          >
            اقرأ المقال
          </Link>
          <time dateTime={post.publishedAt} className="text-sm text-ink/70">
            {dateFmt.format(new Date(post.publishedAt))}
          </time>
        </div>
        {posts.length > 1 && (
          <div className="mt-1 flex flex-wrap items-center gap-1.5" aria-label="اختيار مقال">
            {posts.map((item, itemIndex) => (
              <button
                key={item._id}
                type="button"
                aria-label={`المقال ${itemIndex + 1}: ${item.title}`}
                aria-pressed={itemIndex === index}
                onClick={() => setIndex(itemIndex)}
                className={`h-2.5 rounded-full transition-all ${itemIndex === index ? "w-7 bg-lime" : "w-2.5 bg-ink/50 hover:bg-ink/80"}`}
              />
            ))}
            <span className="ms-2 text-xs tabular-nums text-ink/70">{index + 1} / {posts.length}</span>
          </div>
        )}
      </div>

      {posts.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="المقال التالي"
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-surface/70 p-2 text-ink transition-colors hover:bg-lime hover:text-on-lime"
          >
            <ChevronRight className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="المقال السابق"
            className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full bg-surface/70 p-2 text-ink transition-colors hover:bg-lime hover:text-on-lime"
          >
            <ChevronLeft className="size-5" />
          </button>
        </>
      )}
    </section>
  );
}
