type MarkProps = { className?: string };

/** علامة المدرج: ٣ أعمدة طالعة زي سلالم المدرج. بتاخد لونها من color. */
export function LogoMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="8" y="36" width="12" height="20" rx="2" />
      <rect x="26" y="22" width="12" height="34" rx="2" />
      <rect x="44" y="8" width="12" height="48" rx="2" />
    </svg>
  );
}

/** الشعار الكامل: العلامة على يمين كلمة «المدرج» بخط Lalezar. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-floodlight ${className}`}>
      <LogoMark className="size-7 shrink-0" />
      <span className="font-display text-3xl leading-none">المدرج</span>
    </span>
  );
}
