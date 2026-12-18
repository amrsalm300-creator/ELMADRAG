import { Logo } from "./Logo";
import { CalendarIcon, HomeIcon, SearchIcon, socials } from "./Icons";
import { TodayDate } from "./TodayDate";
import { nav } from "@/lib/sample-data";

export function SiteHeader() {
  return (
    <header className="stadium-glow">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 pt-5 pb-4 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className="hidden items-center gap-2 text-xs text-ink-muted md:flex">
          <CalendarIcon className="size-4 text-lime" />
          <TodayDate />
        </div>
        <a href="#" aria-label="المدرج، الرئيسية">
          <Logo size="lg" priority />
        </a>
        <ul className="hidden items-center justify-end gap-3 text-ink md:flex">
          {socials.map(({ name, Icon }) => (
            <li key={name}>
              <a href="#" aria-label={name} className="transition-colors hover:text-lime">
                <Icon className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-4">
        <nav
          aria-label="القائمة الرئيسية"
          className="flex items-center gap-1 overflow-x-auto rounded-xl border border-line bg-surface-raised/80 p-1.5"
        >
          {nav.map((item, i) =>
            i === 0 ? (
              <a
                key={item}
                href="#"
                aria-current="page"
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-lime px-4 py-2 text-sm font-bold text-on-lime"
              >
                <HomeIcon className="size-4" />
                {item}
              </a>
            ) : (
              <a
                key={item}
                href="#"
                className="shrink-0 rounded-lg px-4 py-2 text-sm font-semibold text-ink transition-colors hover:text-lime"
              >
                {item}
              </a>
            ),
          )}
          <button type="button" aria-label="بحث" className="ms-auto shrink-0 rounded-lg p-2 text-ink hover:text-lime">
            <SearchIcon className="size-5" />
          </button>
        </nav>
      </div>
    </header>
  );
}
