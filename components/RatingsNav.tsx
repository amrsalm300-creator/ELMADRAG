import Link from "next/link";

const links = [
  { href: "/ratings", label: "الدوريات" },
  { href: "/ratings/players", label: "التقييمات التراكمية" },
  { href: "/ratings/method", label: "طريقة الحساب" },
  { href: "/ratings/teams", label: "صفحات الفريق ذات النتائج الحديثة" },
  { href: "/statistics", label: "إحصاءات اللاعبين" },
];

export function RatingsNav({ active }: { active?: string }) {
  return <nav aria-label="أقسام التقييمات" className="flex flex-wrap gap-2 rounded-xl border border-line bg-surface-raised p-2 text-sm">
    {links.map((link) => <Link key={link.href} href={link.href} aria-current={active === link.href ? "page" : undefined} className={`rounded-lg px-3 py-1.5 font-bold ${active === link.href ? "bg-lime text-on-lime" : "text-ink-muted hover:bg-surface hover:text-lime"}`}>{link.label}</Link>)}
  </nav>;
}
