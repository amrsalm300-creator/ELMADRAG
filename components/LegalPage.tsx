import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE, contactMailto } from "@/lib/site";

export type LegalSection = { id: string; title: string; body: ReactNode };

/**
 * قالب صفحات المعلومات (من نحن، الخصوصية، الشروط، التواصل):
 * عنوان ومقدمة، وفهرس جانبي بيثبت وانت بتنزل، وأقسام مرقّمة ليها روابط مباشرة.
 */
export function LegalPage({ title, active, intro, updated, sections, aside, after }: {
  title: string;
  active: string;
  intro: ReactNode;
  updated?: string;
  sections: LegalSection[];
  aside?: ReactNode;
  /** بلوك بيتعرض بعد الأقسام، زي النسخة الإنجليزية من السياسة. */
  after?: ReactNode;
}) {
  return (
    <>
      <SiteHeader active={active} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12">
        <header className="mb-6 rounded-2xl border border-line bg-surface-raised p-5 md:p-7">
          <h1 className="font-display text-3xl text-lime md:text-4xl">{title}</h1>
          <div className="mt-3 max-w-3xl text-base leading-8 text-ink">{intro}</div>
          {updated && <p className="mt-3 text-xs text-ink-muted">آخر تحديث: {updated}</p>}
        </header>

        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav aria-label={`محتويات ${title}`} className="lg:sticky lg:top-4 lg:self-start">
            <ol className="space-y-1 rounded-xl border border-line bg-surface-raised p-3 text-sm">
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="flex gap-2 rounded-lg px-2 py-1.5 text-ink-muted hover:bg-surface hover:text-lime">
                    <span className="font-bold text-lime tabular-nums">{(index + 1).toLocaleString("ar-EG")}</span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
            {aside && <div className="mt-4">{aside}</div>}
          </nav>

          <div className="space-y-4">
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-4 rounded-xl border border-line bg-surface-raised p-5">
                <h2 id={`${section.id}-title`} className="mb-3 flex items-center gap-3 font-display text-xl text-ink">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-lime text-sm text-on-lime tabular-nums">{(index + 1).toLocaleString("ar-EG")}</span>
                  {section.title}
                </h2>
                <div className="legal-body space-y-3 text-[15px] leading-8 text-ink-muted [&_a]:font-bold [&_a]:text-lime [&_a:hover]:underline [&_li]:ps-1 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:ps-5">
                  {section.body}
                </div>
              </section>
            ))}
          </div>
        </div>
        {after}
      </main>
      <SiteFooter />
    </>
  );
}

/** سطر التواصل اللي بيتكرر في آخر الصفحات: البريد لو معتمد، وإلا صفحة التواصل. */
export function ContactLine({ subject }: { subject: string }) {
  const href = contactMailto(subject);
  return href ? (
    <p>راسلنا على <a href={href}>{SITE.contactEmail}</a> واكتب في الموضوع «{subject}».</p>
  ) : (
    <p>تفاصيل قنوات التواصل موجودة في <Link href="/contact">صفحة التواصل</Link>.</p>
  );
}
