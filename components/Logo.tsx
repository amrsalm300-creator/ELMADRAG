/**
 * علامة المدرج: سقف ملعب مقوّس فوق حرف M.
 * نسخة SVG مؤقتة مرسومة على شكل اللوجو، لحد ما يوصل ملف اللوجو الأصلي.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 84" aria-hidden="true" className={className}>
      {/* سقف الملعب */}
      <path d="M8 34 Q60 -4 112 34" fill="none" stroke="#f4f6fa" strokeWidth="7" strokeLinecap="round" />
      <path d="M22 30 Q60 6 98 30" fill="none" stroke="#a3e635" strokeWidth="3" strokeLinecap="round" />
      {[30, 42, 54, 66, 78, 90].map((x) => (
        <line key={x} x1={x} y1={x < 60 ? 26 - (x - 30) / 4 : 20 + (x - 66) / 4} x2={x} y2="34" stroke="#f4f6fa" strokeWidth="2" />
      ))}
      {/* حرف M */}
      <path d="M6 82 L18 38 L60 64 L102 38 L114 82 L96 82 L90 60 L60 80 L30 60 L24 82 Z" fill="#f4f6fa" />
      <path d="M32 46 L60 62 L88 46 L84 56 L60 70 L36 56 Z" fill="#a3e635" />
    </svg>
  );
}

/** الشعار الكامل: العلامة + «المدرج» + ELMADRAG. */
export function Logo({ size = "md", tagline = false }: { size?: "md" | "lg"; tagline?: boolean }) {
  const big = size === "lg";
  return (
    <div className="inline-flex flex-col items-center">
      <div className="flex items-center gap-3" dir="rtl">
        <div className="flex flex-col items-center leading-none">
          <span className={`font-display text-ink ${big ? "text-4xl md:text-6xl" : "text-4xl"}`}>المدرج</span>
          <span
            dir="ltr"
            className={`font-sans font-black tracking-[0.2em] text-lime ${big ? "mt-0.5 text-sm md:mt-1 md:text-xl" : "mt-0.5 text-sm"}`}
          >
            ELMADRAG
          </span>
        </div>
        <LogoMark className={big ? "h-12 w-16 md:h-20 md:w-28" : "h-12 w-16"} />
      </div>
      {tagline && (
        <div className="mt-2 flex items-center gap-3 text-sm font-semibold text-ink">
          <span className="h-0.5 w-12 bg-lime" aria-hidden="true" />
          صوت الكرة .. نبض المدرج
          <span className="h-0.5 w-12 bg-lime" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
