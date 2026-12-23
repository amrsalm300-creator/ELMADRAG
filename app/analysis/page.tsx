import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FootballNav } from "@/components/FootballNav";
import { KindArticles } from "@/components/KindArticles";
import { SectionTitle } from "@/components/ui";
import { teamTitle } from "@/lib/taxonomy";

export const metadata: Metadata = pageMetadata({ title: "التحليل | المدرج", description: "تحليل المباريات: قراءة في أداء الفرق واللاعبين بعد كل مباراة.", path: "/analysis" });

async function AnalysisList({ searchParams }: { searchParams: Promise<{ page?: string; team?: string }> }) {
  const params = await searchParams;
  await connection();
  const team = teamTitle(params.team ?? null) ? params.team! : null;
  return <>
    <SectionTitle as="h1">{team ? `التحليل · ${teamTitle(team)}` : "التحليل"}</SectionTitle>
    <p className="text-sm text-ink-muted">تحليل المباريات: قراءة في أداء الفريقين واللاعبين بعد صافرة النهاية، بمصدر لكل رقم.</p>
    <FootballNav type="analysis" team={team} />
    <KindArticles
      filter={{ section: "football", type: "analysis", team }}
      page={params.page}
      basePath={team ? `/analysis?team=${team}` : "/analysis"}
      empty="لسه مفيش تحليلات منشورة هنا."
    />
  </>;
}

export default function AnalysisPage({ searchParams }: { searchParams: Promise<{ page?: string; team?: string }> }) {
  return <>
    <SiteHeader active="/analysis" />
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 pb-10">
      <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل التحليلات...</p>}>
        <AnalysisList searchParams={searchParams} />
      </Suspense>
    </main>
    <SiteFooter />
  </>;
}
