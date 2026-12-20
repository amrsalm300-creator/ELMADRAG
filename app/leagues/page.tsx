import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { pageMetadata } from "@/lib/seo";
import { getLatestPosts, getRecentFormMatches } from "@/sanity/lib/fetch";
import { leagueDefs, postsByLeague } from "@/lib/leagues";

export const metadata: Metadata = pageMetadata({ title: "الدوريات | المدرج", description: "أخبار ومقالات كل دوري في مكان واحد.", path: "/leagues" });

async function LeagueCards() {
  await connection();
  const [posts, recent] = await Promise.all([getLatestPosts(100), getRecentFormMatches()]);
  const grouped = postsByLeague(posts, recent.matches);
  const format = new Intl.NumberFormat("ar-EG");
  return <div className="space-y-4">
    <p>كل دوري له صفحة بأخباره ومقالاته. اضغط على الدوري اللي عايزه.</p>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {leagueDefs.map((league) => {
        const items = grouped.get(league.slug) ?? [];
        return <Link key={league.slug} href={`/leagues/${league.slug}`} className="flex flex-col gap-2 rounded-xl border border-line bg-surface-raised p-4 transition-colors hover:border-lime">
          <span className="flex items-center gap-3">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full border border-lime/40 bg-surface-sunken font-display text-sm text-lime">{league.label.replace(/^الدوري\s*/u, "").slice(0, 3)}</span>
            <span className="font-display text-xl text-lime">{league.label}</span>
          </span>
          <span className="text-sm text-ink-muted">{items.length ? `${format.format(items.length)} مقال منشور` : "لسه مفيش مقالات منشورة"}</span>
          {items[0] && <span className="text-xs leading-6 text-ink-muted">{items[0].title}</span>}
        </Link>;
      })}
    </div>
  </div>;
}

export default function LeaguesPage() {
  return <ContentPage title="الدوريات" active="/leagues">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل الدوريات...</p>}><LeagueCards /></Suspense>
  </ContentPage>;
}
