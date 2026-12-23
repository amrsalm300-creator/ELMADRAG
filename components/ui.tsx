import type { ReactNode } from "react";

/** شعار مؤقت للفريق: دايرة فيها أول حرف، لحد ما نجيب شعارات الأندية من مصدر البيانات. */
export function TeamCrest({ name, size = "md" }: { name: string; size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full border border-line bg-surface-sunken font-bold text-ink-muted ${
        size === "sm" ? "size-6 text-[10px]" : "size-10 text-sm"
      }`}
    >
      {name.charAt(0)}
    </span>
  );
}

/** بادج القسم الأخضر بزاوية مقطوعة زي التصميم. */
export function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 bg-lime px-3 py-1 text-sm font-bold text-on-lime [clip-path:polygon(8px_0,100%_0,100%_100%,0_100%)] ${className}`}
    >
      {children}
    </span>
  );
}

/** as="h1" لعنوان الصفحة الرئيسي (مرة واحدة في الصفحة)، والباقي h2. */
export function SectionTitle({ icon, children, as: Tag = "h2" }: { icon?: ReactNode; children: ReactNode; as?: "h1" | "h2" }) {
  return (
    <Tag className="flex items-center gap-2 font-display text-2xl leading-none text-lime">
      {icon}
      {children}
    </Tag>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-line bg-surface-raised ${className}`}>{children}</section>;
}
