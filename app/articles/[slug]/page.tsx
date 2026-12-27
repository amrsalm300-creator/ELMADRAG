import type { Metadata } from "next";
import { Suspense } from "react";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ArticleGrid, ArticleView } from "@/components/Articles";
import { StandingsTable } from "@/components/StandingsTable";
import { SectionTitle } from "@/components/ui";
import { ViewTracker } from "@/components/ViewTracker";
import { JsonLd, articleJsonLd, breadcrumbJsonLd, matchJsonLd } from "@/components/JsonLd";
import { postSideItem, SidePostList, WithSidebars } from "@/components/SidePostList";
import { getLatestPosts, getMatchesBetween, getPost, getPostSlugs, getStandingsCards } from "@/sanity/lib/fetch";
import type { StandingsRow } from "@/sanity/lib/types";
import { classifyPost, filterByKind, FOOTBALL_TYPES, type FootballType } from "@/lib/taxonomy";
import type { PostCard } from "@/sanity/lib/types";
import { urlFor } from "@/sanity/lib/image";
import { ACCOUNTABLE_EDITOR, authorForPost, authorPath } from "@/lib/authors";
import { absoluteUrl } from "@/lib/site";
import { dateInCairo } from "@/lib/match-day";
import { isMatchArticleTitle, matchArticleDescription, matchForArticle, matchWindowForDate } from "@/lib/match-article";

const PLACEHOLDER = "__placeholder__";

/*
 * مقال «موعد مباراة … والقنوات الناقلة» مالوش حقل بيربطه بالمباراة في سانيتی،
 * فبنربطه من البيانات: عنوان المقال فيه اسمين الفريقين، والمباراة في نافذة
 * حوالين يوم النشر فيها نفس الفريقين والموعد والملعب والقنوات.
 * من غير الربط ده الصفحة بتطلع زي أي مقال عادي.
 */
async function matchForPost(post: PostCard) {
  if (!isMatchArticleTitle(post.title) || !post.publishedAt) return null;
  const { start, end } = matchWindowForDate(dateInCairo(new Date(post.publishedAt)));
  return matchForArticle(post, await getMatchesBetween(start, end));
}

/** عدد المقالات في كل قايمة جانبية، وحجم المقالات اللي بنختار منها. */
const SIDE_COUNT = 5;
const SIDE_POOL = 200;

/** التصنيفات اللي بتظهر في الشريط الشمال، بالترتيب. تصنيف المقال نفسه بيتشال علشان مايتكررش. */
const SIDE_TYPES: FootballType[] = ["ratings", "analysis", "news"];

function sideLists(posts: PostCard[], current: PostCard) {
  const others = posts.filter((item) => item._id !== current._id);
  const currentType = classifyPost(current).type;
  const categories = SIDE_TYPES.filter((type) => type !== currentType).slice(0, 2).map((type) => {
    const meta = FOOTBALL_TYPES.find((item) => item.value === type)!;
    return { title: meta.title, href: meta.href, posts: filterByKind(others, { section: "football", type }).slice(0, SIDE_COUNT) };
  });
  return { latest: others.slice(0, SIDE_COUNT), categories };
}

/*
 * القوايم الجانبية بتيجي من getLatestPosts، وده كاش قصير (cacheLife "seconds") فمابيدخلش في الصفحة الجاهزة.
 * علشان كده كل قايمة جوه Suspense لوحدها: المقال نفسه بيفضل جاهز ويظهر فورًا، والقوايم بتكمّل بعده.
 */
async function SideLatest({ current }: { current: PostCard }) {
  const { latest } = sideLists(await getLatestPosts(SIDE_POOL), current);
  return <SidePostList title="أحدث المقالات" href="/articles" items={latest.map(postSideItem)} />;
}

async function SideCategories({ current }: { current: PostCard }) {
  const { categories } = sideLists(await getLatestPosts(SIDE_POOL), current);
  return categories.map((list) => <SidePostList key={list.title} title={list.title} href={list.href} items={list.posts.map(postSideItem)} />);
}

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.length > 0 ? slugs : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = slug === PLACEHOLDER ? null : await getPost(slug);
  if (!post) return { title: "المدرج", robots: { index: false, follow: true } };
  // مقال موعد مباراة: الوصف بيتبني من المباراة نفسها، فالموعد والقناة بيطلعوا فيه
  // من غير ما حد يكتبهم في المقال.
  const match = await matchForPost(post);
  return pageMetadata({
    title: `${post.title} | المدرج`,
    description: match ? matchArticleDescription(match, post.excerpt) : post.excerpt,
    path: `/articles/${encodeURIComponent(slug)}`,
    // مقال مكرر: الرابط الأساسي بيجي من سانيتی بدل مسار الصفحة.
    canonical: post.canonicalUrl,
    type: "article",
    image: post.mainImage?.asset ? urlFor(post.mainImage).width(1200).height(630).url() : undefined,
  });
}

/** كل اللي معتمد على رابط المقال (params) هنا، جوه Suspense، علشان الهيدر والفوتر يفضلوا جاهزين ومشتركين بين كل المقالات. */
async function ArticleContent({ params }: { params: PageProps<"/articles/[slug]">["params"] }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();

  // المزامنة بتحدّث المقالات كل شوية؛ لو الاستعلام رجع فاضي لحظة التحديث،
  // بنحاول تاني قبل ما نعلن إن المقال مش موجود، عشان اللينك المنشور ما يقعش.
  let post = await getPost(slug);
  if (!post) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    post = await getPost(slug);
  }
  if (!post) notFound();

  const path = `/articles/${encodeURIComponent(post.slug)}`;
  const author = authorForPost(post);
  // صفحة الترتيب: الجدول بيتقرا من مستند الترتيب في سانيتي. مفيش بيانات = سطر «الجدول بيتحدث» بدل صندوق فاضي.
  const standingsCard = post.slug.startsWith("standings-")
    ? (await getStandingsCards()).find((card) => card.slug === post.slug) ?? null
    : null;
  const standingsRows: StandingsRow[] = (standingsCard?.leagueTable ?? []).flatMap((row, index) =>
    typeof row.team === "string" && row.team.trim()
      ? [{ position: row.position || index + 1, team: row.team, played: row.played, won: row.won, drawn: row.drawn, lost: row.lost, goalsFor: row.goalsFor, goalsAgainst: row.goalsAgainst, points: row.points }]
      : [],
  );
  const standingsStamp = standingsCard?.standingsUpdatedAt ?? standingsCard?.publishedAt ?? null;
  const match = await matchForPost(post);
  const image = post.mainImage?.asset ? urlFor(post.mainImage).width(1200).height(675).url() : undefined;
  // SportsEvent للمقالة دي: الموعد الحقيقي بفرق توقيت القاهرة، والملعب، والفريقين،
  // وحالة المباراة، والمسابقة. لو مفيش مكان معروف خالص مابنطلعش حدث ناقص.
  const event = match
    ? matchJsonLd({
        path,
        competition: match.competition,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        kickoffAt: match.kickoffAt,
        status: match.status,
        venue: match.venue,
        venueCity: match.venueCity,
        image,
        description: matchArticleDescription(match, post.excerpt),
      })
    : null;
  return (
    <>
      <JsonLd data={[
        articleJsonLd({
          title: post.title,
          description: post.excerpt,
          path,
          image,
          publishedAt: post.publishedAt,
          updatedAt: post._updatedAt,
          author: { name: author.name, url: absoluteUrl(authorPath(author)) },
          editor: { name: ACCOUNTABLE_EDITOR.name, url: absoluteUrl(authorPath(ACCOUNTABLE_EDITOR)) },
          section: post.category?.title,
        }),
        ...(event ? [event] : []),
        breadcrumbJsonLd([{ name: "الرئيسية", path: "/" }, { name: "الأخبار", path: "/articles" }, { name: post.title, path }]),
      ]} />
      <ViewTracker postId={post._id} />
      <WithSidebars
        right={<Suspense fallback={null}><SideLatest current={post} /></Suspense>}
        left={<Suspense fallback={null}><SideCategories current={post} /></Suspense>}
      >
        <ArticleView post={post} />
        {post.slug.startsWith("standings-") && (
          <section className="mt-8 space-y-3">
            <SectionTitle>الجدول</SectionTitle>
            {standingsRows.length > 0 ? (
              <>
                <StandingsTable rows={standingsRows} caption={post.title} />
                <p className="text-xs text-ink-muted">
                  آخر تحديث: {standingsStamp ? new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Cairo" }).format(new Date(standingsStamp)) : "—"}
                </p>
              </>
            ) : (
              <p className="rounded-xl border border-line bg-surface-raised p-5 text-ink-muted">الجدول بيتحدث.</p>
            )}
          </section>
        )}
      </WithSidebars>
      {post.related.length > 0 && (
        <section className="space-y-4">
          <SectionTitle>مقالات في نفس التصنيف</SectionTitle>
          <ArticleGrid posts={post.related} empty="" />
        </section>
      )}
    </>
  );
}

export default function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  return (
    <>
      <SiteHeader active="/articles" />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 pb-10">
        <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5 text-ink-muted">بنحمّل المقال...</p>}>
          <ArticleContent params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
