import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

/**
 * eyebrow: الصفحة بتكتب الـ h1 بنفسها جوه المحتوى (اسم اللاعب أو الفريق مثلًا)،
 * فالعنوان العام هنا بيبقى سطر صغير فوقه مش h1، علشان الصفحة يبقى فيها h1 واحد مفيد.
 */
export function ContentPage({ title, active, children, eyebrow = false }: { title: string; active?: string; children: ReactNode; eyebrow?: boolean }) {
  return (
    <>
      <SiteHeader active={active} />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-5 px-4 pb-10">
        {eyebrow ? <p className="pt-1 text-sm font-bold text-ink-muted">{title}</p> : <h1 className="pt-1 font-display text-3xl text-lime">{title}</h1>}
        <div className="space-y-4 text-sm leading-8 text-ink-muted">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}
