"use client";

import { useState } from "react";
import { BoltIcon, ChevronLeft, ChevronRight } from "./Icons";
import { ReadMore, Tag } from "./ui";
import type { Slide } from "@/lib/sample-data";

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const go = (step: number) => setIndex((i) => (i + step + slides.length) % slides.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="أهم القصص"
      className="pitch-placeholder relative flex min-h-80 overflow-hidden rounded-xl border border-line"
    >
      {/* طبقة داكنة عشان الكلام يبان فوق الصورة */}
      <div className="absolute inset-0 bg-linear-to-l from-surface via-surface/80 to-transparent" aria-hidden="true" />

      <div className="relative flex max-w-md flex-col items-start justify-center gap-4 p-8">
        <Tag>
          {slide.tag}
          <BoltIcon className="size-4" />
        </Tag>
        <h1 className="font-display text-4xl leading-snug" aria-live="polite">
          {slide.title}
        </h1>
        <ReadMore />
        <div className="mt-2 flex gap-2" role="tablist" aria-label="اختار القصة">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`القصة ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2.5 rounded-full transition-all ${i === index ? "w-7 bg-lime" : "w-2.5 bg-ink-muted/60"}`}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="القصة السابقة"
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-surface/70 p-1.5 text-ink hover:text-lime"
      >
        <ChevronRight className="size-5" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="القصة التالية"
        className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full bg-surface/70 p-1.5 text-ink hover:text-lime"
      >
        <ChevronLeft className="size-5" />
      </button>
    </section>
  );
}
