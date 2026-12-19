import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export function ContentPage({ title, active, children }: { title: string; active?: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader active={active} />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-5 px-4 pb-10">
        <h1 className="pt-1 font-display text-3xl text-lime">{title}</h1>
        <div className="space-y-4 text-sm leading-8 text-ink-muted">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}
