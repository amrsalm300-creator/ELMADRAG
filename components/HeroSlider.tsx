"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoltIcon, ChevronLeft, ChevronRight } from "./Icons";
import type { PostCard } from "@/sanity/lib/types";
import { BidiSafeTitle } from "./BidiSafeTitle";
import { urlFor } from "@/sanity/lib/image";

const dateFmt = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" });

/**
 * الهيرو بيعرض صورة الغلاف لوحدها من غير أي نص فوقها،
 * لأن الغلاف نفسه فيه العنوان والنتيجة. رابط المقال بيتحط تحت الغلاف.
 */
const AUTOPLAY_MS = 7000;

export function HeroSlider({ posts }: { posts: PostCard[] }) {
  const [index, setIndex] = useState(0);
  // البانر بيلف لوحده، بيقف لما الماوس ييجي عليه أو لما الزائر يختار مقال،
  // وبيحترم إعداد تقليل الحركة في نظام الزائر.
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    if (stopped || paused || posts.length < 2) return;
    if (typeof window === "undefined" || !window.matchMedia) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % posts.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, stopped, posts.length]);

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
  const go = (step: number) => {
    setStopped(true);
    setIndex((current) => (current + step + posts.length) % posts.length);
  };
  const select = (itemIndex: number) => {
    setStopped(true);
    setIndex(itemIndex);
  };
  const imageUrl = post.mainImage?.asset
    ? urlFor(post.mainImage).width(1200).height(630).url()
    : undefined;
  const articleHref = `/articles/${post.slug}`;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="أحدث المقالات"
      className="space-y-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="relative aspect-[1200/630] overflow-hidden rounded-xl border border-line bg-surface-sunken">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={post.title}
            fill
            preload={index === 0}
            loading={index === 0 ? "eager" : undefined}
            fetchPriority={index === 0 ? "high" : "auto"}
            sizes="(min-width: 1024px) 820px, 100vw"
            className="object-contain"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-6 text-center font-display text-2xl leading-snug text-ink">
            <BidiSafeTitle title={post.title} />
          </div>
        )}
        {posts.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="المقال التالي"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-surface/80 p-2 text-ink transition-colors hover:bg-lime hover:text-on-lime"
            >
              <ChevronRight className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="المقال السابق"
              className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full bg-surface/80 p-2 text-ink transition-colors hover:bg-lime hover:text-on-lime"
            >
              <ChevronLeft className="size-5" />
            </button>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-raised px-4 py-3">
        <Link href={articleHref} className="font-display text-base leading-snug text-ink transition-colors hover:text-lime md:text-lg">
          <BidiSafeTitle title={post.title} />
        </Link>
        <div className="flex items-center gap-3">
          <time dateTime={post.publishedAt} className="text-xs text-ink-muted">{dateFmt.format(new Date(post.publishedAt))}</time>
          <Link href={articleHref} className="rounded-lg bg-lime px-3 py-1.5 text-sm font-bold text-on-lime transition-colors hover:bg-lime-strong">
            اقرأ المقال
          </Link>
        </div>
        {/* min-w-0 وflex-1 على الأزرار: عشر نقط بعرض ٣٦px مش بتدخل في عرض الموبايل،
            فبتوسّع الصفحة كلها وتخليها تتزحزح. بتقصر مع بعضها بدل ما تطلع بره الشاشة. */}
        {posts.length > 1 && (
          <div className="flex w-full min-w-0 items-center" aria-label="اختيار مقال">
            {posts.map((item, itemIndex) => (
              <button
                key={item._id}
                type="button"
                aria-label={`المقال ${itemIndex + 1}: ${item.title}`}
                aria-pressed={itemIndex === index}
                onClick={() => select(itemIndex)}
                // مساحة الضغط ٣٦ بكسل حوالين النقطة علشان تتداس بسهولة، وبتقصر لـ٢٩ على الموبايل
                // الضيق علشان الصف كله يدخل في عرض الشاشة من غير ما يزوّد عرض الصفحة. النقطة نفسها بتفضل صغيرة.
                className="group grid h-9 min-w-0 max-w-9 flex-1 place-items-center px-0.5"
              >
                <span aria-hidden="true" className={`block h-2.5 rounded-full transition-all ${itemIndex === index ? "w-7 bg-lime" : "w-2.5 bg-ink/40 group-hover:bg-ink/70"}`} />
              </button>
            ))}
            <span className="ms-2 text-xs tabular-nums text-ink-muted">{index + 1} / {posts.length}</span>
          </div>
        )}
      </div>
    </section>
  );
}
