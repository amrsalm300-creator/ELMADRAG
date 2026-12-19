import Link from "next/link";
import { Logo } from "./Logo";
import { CalendarIcon, HomeIcon, SearchIcon, socials } from "./Icons";
import { TodayDate } from "./TodayDate";
import { nav } from "@/lib/sample-data";

/** active: رابط الصفحة الحالية علشان يتلوّن في القائمة. */
export function SiteHeader({ active = "/" }: { active?: string }) {
  return (
    <header className="stadium-glow">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 pt-5 pb-4 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className="hidden items-center gap-2 text-xs text-ink-muted md:flex">
          <CalendarIcon className="size-4 text-lime" />
          <TodayDate />
        </div>
        <Link href="/" aria-label="المدرج، الرئيسية">
          <Logo size="lg" priority />
        </Link>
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
          {nav.map((item, i) => {
            const current = item.href === active;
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
          <button type="button" aria-label="بحث" className="ms-auto shrink-0 rounded-lg p-2 text-ink hover:text-lime">
            <SearchIcon className="size-5" />
          </button>
        </nav>
      </div>
    </header>
  );
}
