"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * مشغل فيسبوك الأصلي. بنعمل الـiframe بالمقاس الأصلي وبعدين نصغّره بـtransform
 * عشان المشغل ما يتشوّهش. 560×314 = 16:9 (ديسكتوب)، 560×995 = 9:16 (موبايل).
 */
const BASE_LANDSCAPE = { width: 560, height: 314 };
const BASE_PORTRAIT = { width: 560, height: 995 };

type Props = {
  /** رابط الفيديو الأصلي على فيسبوك (الريل). */
  href: string;
  /** صورة الغلاف اللي بتتعرض قبل التشغيل. */
  poster: string;
  /** نسخة رأسية من الغلاف للموبايل (لو مش موجودة بنستخدم الأفقية). */
  posterPortrait?: string;
  title: string;
  /** السطر اللي تحت زرار التشغيل. */
  label: string;
};

/**
 * كارت «شغّل الفيديو» لملخص المباراة.
 *
 * المصدر: صفحة Kora Plus على فيسبوك (جهة إعلامية معروفة، المحتوى بتاعهم فعلاً)
 * — الريل: https://www.facebook.com/reel/2218035548791452/
 * لو اتغيّر الفيديو، راجع إن الصفحة المصدر لسه هي نفسها قبل ما تحدّث الرابط.
 *
 * ليه كارت مش تضمين مباشر:
 * - صفر طلبات لفيسبوك لحد ما الزائر يدوس، فالصفحة أخف وأسرع.
 * - الكارت بيحجز نسبته (٩:١٦ موبايل بحد ٧٠٪ من الشاشة، ١٦:٩ ديسكتوب)،
 *   والـiframe بياخد نفس المقاس بالظبط لما يتحمّل، فمفيش أي إزاحة (CLS).
 * - مش بنعتمد على إن فيسبوك يرسم المشغل بعرض الكارت، وده اللي كان بيسيب فراغ.
 */
export function MatchVideoEmbed({ href, poster, posterPortrait, title, label }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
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
  }, [playing]);

  const portrait = box.height > box.width;
  const base = portrait ? BASE_PORTRAIT : BASE_LANDSCAPE;
  const scale = box.width > 0 ? Math.min(box.width / base.width, box.height / base.height) : 1;
  const offsetLeft = Math.max(0, Math.round((box.width - base.width * scale) / 2));
  const src = `https://www.facebook.com/plugins/video.php?height=${base.height}&href=${encodeURIComponent(href)}&show_text=false&width=${base.width}&t=0`;

  return (
    <section aria-label={title} className="overflow-hidden rounded-xl border border-line bg-surface-raised">
      <div ref={boxRef} className="relative aspect-[9/16] max-h-[70vh] w-full overflow-hidden md:aspect-video md:max-h-none">
        {!playing ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`${label} — ${title}`}
            className="group absolute inset-0 h-full w-full cursor-pointer"
          >
            {posterPortrait ? (
              <>
                <Image src={posterPortrait} alt="" fill sizes="(min-width: 768px) 1px, 100vw" className="object-cover md:hidden" />
                <Image src={poster} alt="" fill sizes="(min-width: 768px) 900px, 1px" className="hidden object-cover md:block" priority={false} />
              </>
            ) : (
              <Image src={poster} alt="" fill sizes="(min-width: 768px) 900px, 100vw" className="object-cover" />
            )}
            <span aria-hidden="true" className="absolute inset-0 bg-black/40 transition-colors group-hover:bg-black/30" />
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center">
              <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-lime shadow-lg transition-transform group-hover:scale-105">
                <svg viewBox="0 0 24 24" className="ms-1 h-7 w-7 fill-on-lime" role="presentation">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              <span className="rounded-md bg-black/55 px-2.5 py-1 text-sm font-bold text-white">{label}</span>
            </span>
          </button>
        ) : (
          <iframe
            src={src}
            title={title}
            allowFullScreen
            scrolling="no"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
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
          />
        )}
      </div>
    </section>
  );
}
