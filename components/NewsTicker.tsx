import Link from "next/link";
import type { ReactNode } from "react";
import { TickerImage } from "./TickerImage";

export type TickerItem = {
  key: string;
  href: string;
  title: string;
  /** رابط الصورة البارزة. لو مش موجودة بيظهر خلفية ملعب مكانها. */
  image?: string;
  imageAlt?: string;
  label?: string;
  meta?: string;
  /** محتوى بيتحط فوق خلفية الملعب لما مفيش صورة، زي أسماء الفريقين. */
  placeholder?: ReactNode;
};

const MIN_PER_LOOP = 6;
const SECONDS_PER_CARD = 6;

function TickerCard({ item, hidden }: { item: TickerItem; hidden: boolean }) {
  const placeholder = (
    <span className="pitch-placeholder flex h-full w-full items-center justify-center p-3 text-center font-display text-lg leading-snug text-white">
      {item.placeholder ?? item.title}
    </span>
  );
  return (
    <li className="w-64 shrink-0 sm:w-72" aria-hidden={hidden || undefined} data-ticker-copy={hidden || undefined}>
      <Link
        href={item.href}
        tabIndex={hidden ? -1 : undefined}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface-raised transition-colors hover:border-lime"
      >
        <span className="relative block aspect-video w-full overflow-hidden">
          {item.image ? <TickerImage src={item.image} alt={item.imageAlt ?? ""} fallback={placeholder} /> : placeholder}
          {item.label && (
            <span className="absolute top-2 start-2 rounded-md bg-lime px-2 py-0.5 text-[11px] font-bold text-on-lime shadow">
              {item.label}
            </span>
          )}
        </span>
        <span className="flex flex-1 flex-col gap-1 p-3">
          <span className="line-clamp-2 text-sm font-bold leading-snug group-hover:text-lime">{item.title}</span>
          {item.meta && <span className="mt-auto text-[11px] text-ink-muted">{item.meta}</span>}
        </span>
      </Link>
    </li>
  );
}

/**
 * شريط أخبار متحرك بالصور البارزة. النسخة التانية من الكروت موجودة بس علشان اللفة
 * تبقى متصلة من غير فراغ، ومستخبية عن قارئ الشاشة والكيبورد.
 * لو الزائر مفعّل "تقليل الحركة" الشريط بيقف ويبقى بيتسحب بالإيد.
 */
export function NewsTicker({ title, href, items, empty, icon }: { title: string; href?: string; items: TickerItem[]; empty?: string; icon?: ReactNode }) {
  if (items.length === 0 && !empty) return null;

  const repeats = Math.max(1, Math.ceil(MIN_PER_LOOP / Math.max(items.length, 1)));
  const loop = Array.from({ length: repeats }, (_, round) => items.map((item) => ({ item, round }))).flat();
  const duration = `${loop.length * SECONDS_PER_CARD}s`;

  return (
    <section aria-label={title} className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-xl text-lime">
          <span aria-hidden="true" className="h-5 w-1.5 rounded-full bg-lime" />
          {icon}
          {title}
        </h2>
        {href && <Link href={href} className="shrink-0 text-xs font-bold text-lime hover:underline">عرض الكل ←</Link>}
      </div>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-4 text-sm text-ink-muted">{empty}</p>
      ) : (
        <div className="news-ticker-viewport overflow-hidden py-1">
          <div className="news-ticker-track flex" style={{ ["--ticker-duration" as string]: duration }}>
            <ul className="flex gap-3 pe-3">
              {loop.map(({ item, round }) => <TickerCard key={`${item.key}-${round}`} item={item} hidden={round > 0} />)}
            </ul>
            <ul className="flex gap-3 pe-3" aria-hidden="true">
              {loop.map(({ item, round }) => <TickerCard key={`copy-${item.key}-${round}`} item={item} hidden />)}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
