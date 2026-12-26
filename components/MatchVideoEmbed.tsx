"use client";

import { useEffect, useState } from "react";

type EmbedState = "pending" | "ready" | "failed";

/**
 * تضمين فيديو (فيسبوك حاليًا) بنسبة 16:9.
 *
 * - بياخد عرض الصفحة كله على الموبايل، وبيفضل 16:9 على الديسكتوب.
 * - `loading="lazy"` على الـiframe: مش بيتحمّل غير لما يقرب من الشاشة.
 * - لو الـiframe ما اتحمّلش في خلال المهلة (فيسبوك حجب أو الفيديو اتشال)،
 *   البلوك بيتشال خالص من الصفحة، فمفيش مستطيل فاضي.
 */
export function MatchVideoEmbed({ src, title, timeoutMs = 8000 }: { src: string; title: string; timeoutMs?: number }) {
  const [state, setState] = useState<EmbedState>("pending");

  useEffect(() => {
    if (state !== "pending") return;
    const timer = setTimeout(() => setState((current) => (current === "pending" ? "failed" : current)), timeoutMs);
    return () => clearTimeout(timer);
  }, [state, timeoutMs]);

  if (state === "failed") return null;

  return (
    <section aria-label={title} className="overflow-hidden rounded-xl border border-line bg-surface-raised">
      <div className="relative aspect-video w-full">
        {state === "pending" && <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-surface" />}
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
      </div>
    </section>
  );
}
