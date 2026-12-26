"use client";

import { useEffect, useRef, useState } from "react";

type EmbedState = "pending" | "ready" | "failed";

/** مقاس مشغل فيسبوك الأصلي: بنكبّره/نصغّره بالـtransform بدل ما نغيّر أبعاد الـiframe. */
const BASE_WIDTH = 560;
const BASE_HEIGHT = 314;

/**
 * تضمين فيديو فيسبوك بنسبة 16:9.
 *
 * - الكارت بيقيس عرضه بنفسه (ResizeObserver)، والـiframe بيتعمل بمقاس فيسبوك
 *   الأصلي 560×314 وبيتصغّر بـtransform: scale()، فاللاعب بيملا الكارت
 *   على الموبايل من غير ما يتشوّه أو يسيب فراغ.
 * - loading="lazy": مش بيتحمّل غير لما يقرب من الشاشة.
 * - لو الـiframe ما اتحمّلش في خلال المهلة (فيسبوك حجب أو الفيديو اتشال)،
 *   البلوك بيتشال خالص من الصفحة، فمفيش مستطيل فاضي.
 */
export function MatchVideoEmbed({ href, title, timeoutMs = 8000 }: { href: string; title: string; timeoutMs?: number }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [state, setState] = useState<EmbedState>("pending");

  useEffect(() => {
    const element = boxRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const next = Math.round(entries[0]?.contentRect.width ?? 0);
      if (next > 0) setWidth(next);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (state !== "pending") return;
    const timer = setTimeout(() => setState((current) => (current === "pending" ? "failed" : current)), timeoutMs);
    return () => clearTimeout(timer);
  }, [state, timeoutMs]);

  if (state === "failed") return null;

  const scale = width > 0 ? width / BASE_WIDTH : 1;
  const src = `https://www.facebook.com/plugins/video.php?height=${BASE_HEIGHT}&href=${encodeURIComponent(href)}&show_text=false&width=${BASE_WIDTH}&t=0`;

  return (
    <section aria-label={title} className="overflow-hidden rounded-xl border border-line bg-surface-raised">
      <div ref={boxRef} className="relative aspect-video w-full overflow-hidden">
        {state === "pending" && <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-surface" />}
        {width > 0 && (
          <iframe
            src={src}
            title={title}
            loading="lazy"
            scrolling="no"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            onLoad={() => setState("ready")}
            style={{ position: "absolute", top: 0, left: 0, width: BASE_WIDTH, height: BASE_HEIGHT, border: 0, transform: `scale(${scale})`, transformOrigin: "top left" }}
            className={`transition-opacity duration-300 ${state === "ready" ? "opacity-100" : "opacity-0"}`}
          />
        )}
      </div>
    </section>
  );
}
