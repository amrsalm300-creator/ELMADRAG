import { Logo } from "./Logo";
import { ArrowUpIcon, socials } from "./Icons";

const columns = [
  { title: "روابط سريعة", links: ["الرئيسية", "أخبار الكرة", "المباريات", "الدوريات"] },
  { title: "خدماتنا", links: ["التحليل", "إحصائيات", "مقالات", "فيديوهات"] },
  { title: "عن المدرج", links: ["من نحن", "اتصل بنا", "سياسة الخصوصية", "الشروط والأحكام"] },
];

export function SiteFooter() {
  return (
    <footer className="bg-surface-sunken">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[auto_1fr_1fr_1fr_auto]">
        <div>
          <h2 className="mb-3 font-bold text-lime">تابعنا على</h2>
          <ul className="flex gap-3">
            {socials.map(({ name, Icon }) => (
              <li key={name}>
                <a href="#" aria-label={name} className="hover:text-lime">
                  <Icon className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        {columns.map((c) => (
          <div key={c.title} className="md:border-s md:border-line md:ps-8">
            <h2 className="mb-3 font-bold text-lime">{c.title}</h2>
            <ul className="space-y-1.5 text-sm text-ink-muted">
              {c.links.map((l) => (
                <li key={l}>
                  <a href="#" className="hover:text-ink">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="md:border-s md:border-line md:ps-8">
          <Logo tagline />
        </div>
      </div>
      <div className="border-t border-line">
        <div className="relative mx-auto flex max-w-6xl items-center justify-center px-4 py-4 text-sm text-ink-muted">
          المدرج © {"٢٠٢٦"} - جميع الحقوق محفوظة
          <a
            href="#"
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
