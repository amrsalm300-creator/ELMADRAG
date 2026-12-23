"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, HomeIcon, MenuIcon, SearchIcon } from "./Icons";

type NavItem = { label: string; href: string };

/**
 * قائمة الموبايل (همبرجر): زرار بيفتح لوحة فيها روابط الأقسام والبحث.
 * بتتقفل لما تدوس رابط، أو ترجع بزرار المتصفح، أو تدوس Escape، أو تدوس برّاها.
 */
export function MobileMenu({ items, active }: { items: NavItem[]; active: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    // الروابط بتقفل القايمة بنفسها (onClick)، وزرار رجوع/تقدّم المتصفح بيقفلها هنا.
    // مش بنستخدم usePathname علشان مايمنعش الصفحات الديناميكية إنها تتجهز مسبقًا.
    const onPop = () => setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("popstate", onPop);
    };
  }, [open]);

  return (
    <div ref={root} className="md:hidden">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "اقفل القائمة" : "افتح القائمة"}
        className={`inline-flex size-11 items-center justify-center rounded-xl border transition-colors ${open ? "border-lime bg-lime text-on-lime" : "border-line bg-surface-raised text-ink hover:text-lime"}`}
      >
        {open ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
      </button>

      {open && (
        <div id="mobile-menu" className="absolute inset-x-4 top-full z-50 mt-2 rounded-xl border border-line bg-surface-raised p-2 shadow-2xl">
          <form action="/search" method="get" role="search" className="mb-2 flex items-center gap-1 rounded-lg border border-line bg-surface p-1">
            <label htmlFor="header-search-mobile" className="sr-only">ابحث في عناوين المقالات</label>
            <input
              id="header-search-mobile"
              name="q"
              type="search"
              maxLength={80}
              placeholder="بحث المقالات"
              className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-ink-muted"
            />
            <button type="submit" className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-lime px-3 py-2 text-sm font-bold text-on-lime">
              <SearchIcon className="size-4" />
              بحث
            </button>
          </form>
          <nav aria-label="القائمة الرئيسية">
            <ul className="space-y-1">
              {items.map((item, i) => {
                const current = item.href === active || (item.href === "/ratings" && active === "/statistics");
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={current ? "page" : undefined}
                      className={`flex items-center gap-2 rounded-lg px-3 py-3 text-base transition-colors ${current ? "bg-lime font-bold text-on-lime" : "font-semibold text-ink hover:bg-surface hover:text-lime"}`}
                    >
                      {i === 0 && <HomeIcon className="size-4" />}
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}
