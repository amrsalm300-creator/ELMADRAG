import { SITE, SITE_URL, absoluteUrl } from "@/lib/site";
import { ACCOUNTABLE_EDITOR, authorPath } from "@/lib/authors";

/*
 * بيانات منظمة (Schema.org) بتساعد جوجل يفهم الصفحة: مين الناشر، المقال اتنشر امتى وكاتبه مين،
 * والمباراة بين مين وفين وامتى. بتتكتب كـ JSON-LD جوه <script>.
 */

type Json = Record<string, unknown>;

export function JsonLd({ data }: { data: Json | Json[] }) {
  // بنهرب "<" علشان النص ميقفلش الـ script بالغلط.
  const json = JSON.stringify(data).replace(/</gu, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

const LOGO = absoluteUrl("/brand/elmadrag-logo.webp");

export const publisher: Json = {
  "@type": "NewsMediaOrganization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE.name,
  alternateName: "ELMADRAG",
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: LOGO },
  ...(SITE.contactEmail ? { email: SITE.contactEmail } : {}),
  sameAs: SITE.social.map((item) => item.href),
  // المسؤول عن المحتوى: نفس الاسم اللي في صفحة من نحن وآخر كل مقال.
  editor: { "@type": "Person", name: ACCOUNTABLE_EDITOR.name, url: absoluteUrl(authorPath(ACCOUNTABLE_EDITOR)) },
};

/** للرئيسية: الموقع نفسه والناشر وخانة البحث. */
export function siteJsonLd(): Json[] {
  return [
    { "@context": "https://schema.org", ...publisher, publishingPrinciples: absoluteUrl("/about"), inLanguage: "ar" },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE.name,
      url: SITE_URL,
      inLanguage: "ar",
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

export function articleJsonLd(input: { title: string; description?: string; path: string; image?: string; publishedAt: string; updatedAt?: string; author?: { name: string; url?: string }; editor?: { name: string; url?: string }; section?: string }): Json {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(input.path) },
    headline: input.title.slice(0, 110),
    description: input.description,
    image: input.image ? [input.image] : [LOGO],
    datePublished: input.publishedAt,
    dateModified: input.updatedAt ?? input.publishedAt,
    author: input.author
      ? { "@type": "Person", name: input.author.name, ...(input.author.url ? { url: input.author.url } : {}) }
      : { "@type": "Organization", name: SITE.name, url: SITE_URL },
    editor: input.editor ? { "@type": "Person", name: input.editor.name, ...(input.editor.url ? { url: input.editor.url } : {}) } : undefined,
    publisher,
    articleSection: input.section,
    inLanguage: "ar",
  };
}

export function matchJsonLd(input: { path: string; competition: string; homeTeam: string; awayTeam: string; kickoffAt: string; status: string; homeScore?: number; awayScore?: number; image?: string; description?: string; venue?: string; venueCity?: string }): Json {
  // الحالة بتتبع الماتش نفسه: المؤجلة EventPostponed، والملغية EventCancelled،
  // واللي خلصت مابنكتبلهاش حالة خالص لأنها مش حدث قادم.
  const eventStatus = input.status === "postponed"
    ? "https://schema.org/EventPostponed"
    : input.status === "canceled" || input.status === "cancelled"
      ? "https://schema.org/EventCancelled"
      : input.status === "finished"
        ? undefined
        : "https://schema.org/EventScheduled";
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `${input.homeTeam} ضد ${input.awayTeam}`,
    description: input.description ?? `${input.competition}: ${input.homeTeam} ضد ${input.awayTeam}`,
    url: absoluteUrl(input.path),
    startDate: input.kickoffAt,
    ...(eventStatus ? { eventStatus } : {}),
    sport: "Soccer",
    image: input.image ? [input.image] : undefined,
    // المنظّم هو المسابقة نفسها، والملعب مش في بياناتنا فمش بنكتبه.
    organizer: { "@type": "SportsOrganization", name: input.competition },
    // المكان بنكتبه بس لما الملعب يبقى موجود في بيانات الماتش؛ مش بنخترع ملعب.
    ...(input.venue
      ? { location: { "@type": "Place", name: input.venue, ...(input.venueCity ? { address: { "@type": "PostalAddress", addressLocality: input.venueCity } } : {}) } }
      : {}),
    homeTeam: { "@type": "SportsTeam", name: input.homeTeam },
    awayTeam: { "@type": "SportsTeam", name: input.awayTeam },
    competitor: [{ "@type": "SportsTeam", name: input.homeTeam }, { "@type": "SportsTeam", name: input.awayTeam }],
    // مفيش ملعب في بياناتنا، فمش بنكتب مكان من عندنا.
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}
