import Link from "next/link";
import { Logo } from "./Logo";
import { CalendarIcon, HomeIcon, SearchIcon } from "./Icons";
import { TodayDate } from "./TodayDate";
import { nav } from "@/lib/sample-data";

/** active: رابط الصفحة الحالية علشان يتلوّن في القائمة. */
export function SiteHeader({ active = "/" }: { active?: string }) {
  return (
    <header id="top" className="stadium-glow">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 pt-5 pb-4 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className="hidden items-center gap-2 text-xs text-ink-muted md:flex">
          <CalendarIcon className="size-4 text-lime" />
          <TodayDate />
        </div>
        <Link href="/" aria-label="المدرج، الرئيسية">
          <Logo size="lg" priority />
        </Link>
        <div className="hidden md:block" aria-hidden="true" />
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-4">
        <nav
          aria-label="القائمة الرئيسية"
          className="flex items-center gap-1 overflow-x-auto rounded-xl border border-line bg-surface-raised/80 p-1.5"
        >
          {nav.map((item, i) => {
            const current = item.href === active || (item.href === "/ratings" && active === "/statistics");
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2 text-sm transition-colors ${
                  current ? "bg-lime font-bold text-on-lime" : "font-semibold text-ink hover:text-lime"
                }`}
              >
                {i === 0 && <HomeIcon className="size-4" />}
                {item.label}
              </Link>
            );
          })}
          <form action="/search" method="get" role="search" className="ms-auto hidden min-w-0 max-w-64 flex-1 items-center gap-1 rounded-lg border border-line bg-surface px-2 md:flex">
            <label htmlFor="header-search-desktop" className="sr-only">ابحث في عناوين المقالات</label>
            <input
              id="header-search-desktop"
              name="q"
              type="search"
              maxLength={80}
              placeholder="بحث المقالات"
              className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm outline-none placeholder:text-ink-muted"
            />
            <button type="submit" aria-label="ابدأ البحث" className="rounded-md p-1.5 text-ink-muted hover:text-lime">
              <SearchIcon className="size-4" />
            </button>
          </form>
        </nav>
        <form action="/search" method="get" role="search" className="mt-2 flex items-center gap-1 rounded-xl border border-line bg-surface-raised p-1.5 md:hidden">
          <label htmlFor="header-search-mobile" className="sr-only">ابحث في عناوين المقالات</label>
          <input
            id="header-search-mobile"
            name="q"
            type="search"
            maxLength={80}
            placeholder="بحث المقالات"
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-ink-muted"
          />
          <button type="submit" className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-lime px-3 py-2 text-sm font-bold text-on-lime">
            <SearchIcon className="size-4" />
            بحث
          </button>
        </form>
      </div>
    </header>
  );
}
