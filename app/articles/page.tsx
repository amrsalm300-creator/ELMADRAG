import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FootballNav } from "@/components/FootballNav";
import { KindArticles } from "@/components/KindArticles";
import { SectionTitle } from "@/components/ui";
import { footballTypeTitle, isFootballType, leagueTitle, teamTitle } from "@/lib/taxonomy";

export const metadata: Metadata = pageMetadata({ title: "أخبار الكرة | المدرج", path: "/articles" });

type Params = { page?: string; type?: string; team?: string; league?: string };

async function PublishedArticles({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  await connection();
  const type = isFootballType(params.type) ? params.type : null;
  const team = (type === "ratings" || type === "analysis") && teamTitle(params.team ?? null) ? params.team! : null;
  const league = type === "leagues" && leagueTitle(params.league ?? null) ? params.league! : null;

  const query = new URLSearchParams();
  if (type) query.set("type", type);
  if (team) query.set("team", team);
  if (league) query.set("league", league);
  const basePath = query.size ? `/articles?${query}` : "/articles";
  const heading = [footballTypeTitle(type) ?? "أخبار الكرة", teamTitle(team), leagueTitle(league)].filter(Boolean).join(" · ");

  return (
    <>
      <Link href="/articles/tomorrow-matches" className="block rounded-xl border border-line bg-surface-raised p-4 font-bold text-lime hover:bg-surface">مواعيد مباريات الغد بتوقيت القاهرة</Link>
      <SectionTitle>{heading}</SectionTitle>
      <FootballNav type={type} team={team} league={league} />
      <KindArticles
        filter={{ section: "football", type, team, league }}
        page={params.page}
        basePath={basePath}
        empty="لسه مفيش مقالات منشورة هنا. ابدأ من لوحة التحكم على /studio"
      />
    </>
  );
}

export default function ArticlesPage({ searchParams }: { searchParams: Promise<Params> }) {
  return (
    <>
      <SiteHeader active="/articles" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 pb-10">
        <Suspense
          fallback={
            <div aria-label="جاري تحميل المقالات" className="min-h-64 rounded-xl border border-line bg-surface-raised p-8 text-center text-ink-muted">
              بنحمّل المقالات...
            </div>
          }
        >
          <PublishedArticles searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
