"use client";

import { useEffect, useRef, useState } from "react";

type EmbedState = "pending" | "ready" | "failed";

/**
 * مقاسات مشغل فيسبوك الأصلية. بنعمل الـiframe بالمقاس الأصلي وبعدين نصغّره
 * بـtransform: scale() — مش بنغيّر أبعاد الـiframe نفسه، عشان فيسبوك ما يقلّبش
 * على شكل مشغل مصغّر.
 *
 * 560×314 = 16:9 (ديسكتوب)، 560×995 = 9:16 (موبايل، لأن الريلز رأسية).
 */
const BASE_LANDSCAPE = { width: 560, height: 314 };
const BASE_PORTRAIT = { width: 560, height: 995 };

/**
 * تضمين فيديو فيسبوك في صفحة نتيجة المباراة.
 *
 * المصدر: صفحة Kora Plus على فيسبوك (جهة إعلامية معروفة، المحتوى بتاعهم فعلاً)
 * — الريل: https://www.facebook.com/reel/2218035548791452/
 * لو اتغيّر الفيديو، راجع إن الصفحة المصدر لسه هي نفسها قبل ما تحدّث الرابط.
 *
 * السلوك:
 * - 16:9 على الديسكتوب، و9:16 على الموبايل بحد أقصى 70% من ارتفاع الشاشة
 *   (عشان الزائر ما يعملش سكرول طويل قبل ما يشوف اللي تحت الفيديو).
 * - الكارت بيقيس نفسه (ResizeObserver) والـiframe بيتصغّر لـmin(نسبة العرض،
 *   نسبة الارتفاع) وبيتوسّط، فمفيش تشويه ولا فراغ.
 * - loading="lazy": مش بيتحمّل غير لما يقرب من الشاشة.
 * - لو الـiframe ما اتحمّلش في خلال المهلة (فيسبوك حجب أو الفيديو اتشال)،
 *   البلوك بيتشال خالص من الصفحة، فمفيش مستطيل فاضي.
 */
export function MatchVideoEmbed({ href, title, timeoutMs = 8000 }: { href: string; title: string; timeoutMs?: number }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [state, setState] = useState<EmbedState>("pending");

  useEffect(() => {
    const element = boxRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (width > 0 && height > 0) setBox({ width, height });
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

  const portrait = box.height > box.width;
  const base = portrait ? BASE_PORTRAIT : BASE_LANDSCAPE;
  const scale = box.width > 0 ? Math.min(box.width / base.width, box.height / base.height) : 1;
  const offsetLeft = Math.max(0, Math.round((box.width - base.width * scale) / 2));
  const src = `https://www.facebook.com/plugins/video.php?height=${base.height}&href=${encodeURIComponent(href)}&show_text=false&width=${base.width}&t=0`;

  return (
    <section aria-label={title} className="overflow-hidden rounded-xl border border-line bg-surface-raised">
      <div ref={boxRef} className="relative aspect-[9/16] max-h-[70vh] w-full overflow-hidden md:aspect-video md:max-h-none">
        {state === "pending" && <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-surface" />}
        {box.width > 0 && (
          <iframe
            src={src}
            title={title}
            loading="lazy"
            scrolling="no"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            onLoad={() => setState("ready")}
            style={{
              position: "absolute",
              top: 0,
              left: offsetLeft,
              width: base.width,
              height: base.height,
              border: 0,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
            className={`transition-opacity duration-300 ${state === "ready" ? "opacity-100" : "opacity-0"}`}
          />
        )}
      </div>
    </section>
  );
}
