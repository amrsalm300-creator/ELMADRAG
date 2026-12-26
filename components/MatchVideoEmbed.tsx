"use client";

import { useEffect, useRef, useState } from "react";

type EmbedState = "pending" | "ready" | "failed";

/**
 * تضمين فيديو فيسبوك بنسبة 16:9.
 *
 * - العرض بيتقاس من الكارت نفسه (ResizeObserver)، وأبعاد الـiframe بتتبعت
 *   لفيسبوك بنفس المقاس، فاللاعب بيملا الكارت على الموبايل زي الديسكتوب.
 * - `loading="lazy"` على الـiframe: مش بيتحمّل غير لما يقرب من الشاشة.
 * - لو الـiframe ما اتحمّلش في خلال المهلة (فيسبوك حجب أو الفيديو اتشال)،
 *   البلوك بيتشال خالص من الصفحة، فمفيش مستطيل فاضي.
 */
export function MatchVideoEmbed({ href, title, timeoutMs = 8000 }: { href: string; title: string; timeoutMs?: number }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [state, setState] = useState<EmbedState>("pending");

  useEffect(() => {
    const element = boxRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const width = Math.round(entries[0]?.contentRect.width ?? 0);
      if (width > 0) setSize({ width, height: Math.round((width * 9) / 16) });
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

  const src = size
    ? `https://www.facebook.com/plugins/video.php?height=${size.height}&href=${encodeURIComponent(href)}&show_text=false&width=${size.width}&t=0`
    : null;

  return (
    <section aria-label={title} className="overflow-hidden rounded-xl border border-line bg-surface-raised">
      <div ref={boxRef} className="relative aspect-video w-full">
        {state === "pending" && <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-surface" />}
        {src && (
          <iframe
            src={src}
            title={title}
            loading="lazy"
            scrolling="no"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            onLoad={() => setState("ready")}
            className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-300 ${state === "ready" ? "opacity-100" : "opacity-0"}`}
          />
        )}
      </div>
    </section>
  );
}
