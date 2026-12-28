import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { JsonLd, breadcrumbJsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { SiteFooter } from "@/components/SiteFooter";
import { FootballNav } from "@/components/FootballNav";
import { KindArticles } from "@/components/KindArticles";
import { listingMeta, POST_POOL } from "@/lib/listings";
import { filterByKind, footballTypeTitle, isFootballType, leagueTitle, teamTitle } from "@/lib/taxonomy";
import { getLatestPosts } from "@/sanity/lib/fetch";

const TITLE = "أخبار الكرة | المدرج";
const DESCRIPTION = "آخر أخبار الكورة المصرية والعربية والعالمية أول بأول: الأهلي والزمالك والمنتخب والدوريات الكبرى، من مكان المشجع.";

type Params = { page?: string; type?: string; team?: string; league?: string };

/**
 * نفس قواعد الصفحة: الباراميتر الصالح اللي عليه محتوى بيتفهرس ويعمل canonical لنفسه،
 * والقيمة اللي مش موجودة أو القائمة الفاضية أو الصفحة اللي بعد آخر صفحة بترجع noindex,follow.
 */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  const params = await searchParams;
  const typeParam = params.type?.trim() || null;
  const teamParam = params.team?.trim() || null;
  const leagueParam = params.league?.trim() || null;
  const type = isFootballType(typeParam) ? typeParam : null;
  const team = (type === "ratings" || type === "analysis") && teamTitle(teamParam) ? teamParam : null;
  const league = type === "leagues" && leagueTitle(leagueParam) ? leagueParam : null;

  const query = new URLSearchParams();
  if (type) query.set("type", type);
  if (team) query.set("team", team);
  if (league) query.set("league", league);
  const basePath = query.size ? `/articles?${query}` : "/articles";

  // باراميتر اتكتب في الرابط بس مش صالح (نوع مش معروف، فريق مش موجود، دوري مش موجود،
  // أو فريق مع نوع مش بيستخدم الفريق) = صفحة غير صالحة، مش نسخة من /articles.
  if ((typeParam && !type) || (teamParam && !team) || (leagueParam && !league)) {
    return pageMetadata({ title: TITLE, description: DESCRIPTION, path: basePath, noindex: true });
  }

  const heading = [footballTypeTitle(type) ?? "أخبار الكرة", teamTitle(team), leagueTitle(league)].filter(Boolean).join(" · ");
  const posts = filterByKind(await getLatestPosts(POST_POOL), { section: "football", type, team, league });
  const listing = listingMeta({ basePath, pageParam: params.page, count: posts.length, canonicalBase: "/articles" });
  return pageMetadata({
    title: `${heading} | المدرج`,
    description: query.size ? `${heading} على المدرج: آخر الأخبار والتحليلات والتقييمات أول بأول.` : DESCRIPTION,
    path: listing.path,
    noindex: listing.noindex,
  });
}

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
      {/* رأس الصفحة: العنوان والاختصار في صف واحد، من غير بوكس كبير ولا مسافة ميتة. */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-lime">{heading}</h1>
        <Link href="/articles/tomorrow-matches" className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-raised px-3 py-1.5 text-xs font-bold text-lime hover:bg-surface">مواعيد مباريات الغد ←</Link>
      </header>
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
        <JsonLd data={[
          { "@context": "https://schema.org", "@type": "CollectionPage", name: "أخبار الكرة", url: absoluteUrl("/articles") },
          breadcrumbJsonLd([{ name: "الرئيسية", path: "/" }, { name: "أخبار الكرة", path: "/articles" }]),
        ]} />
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
