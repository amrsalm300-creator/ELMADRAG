import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "الصفحة مش موجودة | المدرج",
  description: "الرابط ده مش موجود أو اتشال. ارجع للرئيسية أو دوّر على اللي محتاجه.",
  robots: { index: false, follow: true },
};

const LINKS = [
  { href: "/articles", label: "آخر الأخبار" },
  { href: "/matches", label: "مواعيد المباريات" },
  { href: "/leagues", label: "الدوريات" },
  { href: "/ratings", label: "التقييمات" },
];

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-4 pt-6 pb-16 text-center">
        <p className="font-display text-7xl text-lime sm:text-8xl" aria-hidden="true">٤٠٤</p>
        <h1 className="mt-4 font-display text-3xl text-ink">الكورة خرجت برة الملعب</h1>
        <p className="mt-3 max-w-md text-sm leading-7 text-ink-muted">الصفحة اللي بتدور عليها مش موجودة، يمكن الرابط غلط أو المحتوى اتشال.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-lg bg-lime px-5 py-2.5 font-bold text-on-lime">ارجع للرئيسية</Link>
          <Link href="/search" className="rounded-lg border border-line px-5 py-2.5 font-bold text-ink hover:border-lime hover:text-lime">ابحث في المقالات</Link>
        </div>
        <nav aria-label="أقسام الموقع" className="mt-8">
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
            {LINKS.map((item) => <li key={item.href}><Link href={item.href} className="font-bold text-lime hover:underline">{item.label}</Link></li>)}
          </ul>
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}
