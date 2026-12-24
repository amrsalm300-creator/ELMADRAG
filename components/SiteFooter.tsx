import { cacheLife } from "next/cache";
import Link from "next/link";
import { Logo } from "./Logo";
import { ArrowUpIcon, FacebookIcon, socialIconByLabel } from "./Icons";
import { SITE } from "@/lib/site";
import { nav } from "@/lib/sample-data";

async function getCopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Intl.NumberFormat("ar-EG", { useGrouping: false }).format(new Date().getFullYear());
}

export async function SiteFooter() {
  const year = await getCopyrightYear();

  return (
    <footer className="bg-surface-sunken">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1fr_auto_auto] md:items-start">
        <div>
          <Link href="/" aria-label="المدرج، الرئيسية">
            <Logo />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-7 text-ink-muted">صوت الكرة .. نبض المدرج.</p>
        </div>
        <nav aria-label="روابط الفوتر" className="md:border-s md:border-line md:ps-8">
          <h2 className="mb-3 font-bold text-lime">تصفح المدرج</h2>
          <ul className="space-y-2 text-sm text-ink-muted">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-ink">{item.label}</Link>
              </li>
            ))}
            <li><Link href="/search" className="hover:text-ink">بحث المقالات</Link></li>
          </ul>
        </nav>
        <div className="md:border-s md:border-line md:ps-8">
          <h2 className="mb-3 font-bold text-lime">عن المدرج</h2>
      <p className="max-w-xs text-sm leading-7 text-ink-muted">
            موقع كورة بيتكلم من مكان المشجع.
          </p>
          <ul className="mt-3 space-y-2 text-sm text-ink-muted">
            <li><Link href="/about" className="hover:text-ink">من نحن</Link></li>
            <li><Link href="/privacy" className="hover:text-ink">سياسة الخصوصية</Link></li>
            <li><Link href="/terms" className="hover:text-ink">شروط الاستخدام</Link></li>
            <li><Link href="/contact" className="hover:text-ink">التواصل</Link></li>
          </ul>
          {SITE.contactEmail && (
            <p className="mt-3 text-sm text-ink-muted">
              البريد الرسمي:{" "}
              <a href={`mailto:${SITE.contactEmail}`} dir="ltr" className="hover:text-ink">{SITE.contactEmail}</a>
            </p>
          )}
          {SITE.social.length > 0 && <ul className="mt-4 flex gap-2" aria-label="حساباتنا">
            {SITE.social.map((item) => {
              const Icon = socialIconByLabel[item.label] ?? FacebookIcon;
              return <li key={item.href}>
                <a href={item.href} target="_blank" rel="noopener" aria-label={`المدرج على ${item.label}`} className="grid size-10 place-items-center rounded-lg border border-line text-ink-muted transition-colors hover:border-lime hover:text-lime">
                  <Icon className="size-5" />
                </a>
              </li>;
            })}
          </ul>}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="relative mx-auto flex max-w-6xl flex-col items-center justify-center gap-1 px-14 py-4 text-center text-sm text-ink-muted">
          <span>المدرج © {year} - جميع الحقوق محفوظة</span>
          <span className="text-xs">
            تصميم وتطوير{" "}
            <a href="https://amrsalm.com/ar" target="_blank" rel="noopener" className="font-bold text-lime hover:underline" dir="ltr">amrsalm</a>
          </span>
          <a
            href="#top"
            aria-label="ارجع لأول الصفحة"
            className="absolute left-4 grid size-9 place-items-center rounded-lg bg-lime text-on-lime"
          >
            <ArrowUpIcon className="size-5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
