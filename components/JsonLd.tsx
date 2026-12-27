import { SITE, SITE_URL, absoluteUrl } from "@/lib/site";
import { ACCOUNTABLE_EDITOR, authorPath } from "@/lib/authors";
import { cairoIso } from "@/lib/match-article";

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

/**
 * بلد المسابقة، لما المباراة نفسها مش متسجل عليها ملعب ولا مدينة.
 * بنستخدمها كاحتياطي في location علشان الحدث يفضل صالح لجوجل من غير ما نخترع ملعب.
 */
const COMPETITION_COUNTRY: Record<string, { name: string; code: string }> = {
  "الدوري المصري الممتاز": { name: "مصر", code: "EG" },
  "الدوري الإنجليزي الممتاز": { name: "إنجلترا", code: "GB" },
  "الدوري الإسباني": { name: "إسبانيا", code: "ES" },
  "الدوري الإيطالي": { name: "إيطاليا", code: "IT" },
  "الدوري الألماني": { name: "ألمانيا", code: "DE" },
  "الدوري الفرنسي": { name: "فرنسا", code: "FR" },
  "الدوري التركي الممتاز": { name: "تركيا", code: "TR" },
  "الدوري السعودي": { name: "السعودية", code: "SA" },
  "الدوري القطري": { name: "قطر", code: "QA" },
  "الدوري الإماراتي": { name: "الإمارات", code: "AE" },
  "الدوري البرازيلي الممتاز": { name: "البرازيل", code: "BR" },
  "الدوري الأرجنتيني": { name: "الأرجنتين", code: "AR" },
  "الدوري الأمريكي": { name: "الولايات المتحدة", code: "US" },
};

function matchPlace(input: { competition: string; venue?: string; venueCity?: string }): Json | null {
  const country = COMPETITION_COUNTRY[input.competition];
  const address = {
    ...(input.venueCity ? { addressLocality: input.venueCity } : {}),
    ...(country ? { addressCountry: country.code } : {}),
  };
  const hasAddress = Boolean(input.venueCity || country);
  if (input.venue && hasAddress) return { "@type": "Place", name: input.venue, address: { "@type": "PostalAddress", ...address } };
  if (input.venueCity) return { "@type": "Place", name: input.venueCity, address: { "@type": "PostalAddress", addressLocality: input.venueCity, ...(country ? { addressCountry: country.code } : {}) } };
  if (country) return { "@type": "Place", name: country.name, address: { "@type": "PostalAddress", addressCountry: country.code } };
  return null;
}

export function matchJsonLd(input: { path: string; competition: string; homeTeam: string; awayTeam: string; kickoffAt: string; status: string; homeScore?: number; awayScore?: number; image?: string; description?: string; venue?: string; venueCity?: string }): Json | null {
  // الحالة بتتبع الماتش نفسه: المؤجلة EventPostponed، والملغية EventCancelled،
  // والباقي EventScheduled (الماتش اللي خلص كان مجدول زي ما اتعمل).
  const eventStatus = input.status === "postponed"
    ? "https://schema.org/EventPostponed"
    : input.status === "canceled" || input.status === "cancelled"
      ? "https://schema.org/EventCancelled"
      : "https://schema.org/EventScheduled";
  // المكان شرط في نتايج جوجل للأحداث: بنكتب الملعب لو موجود، وإلا المدينة،
  // وإلا بلد المسابقة. لو مفيش أي واحد فيهم مابنطلعش حدث ناقص.
  const location = matchPlace(input);
  if (!location) return null;
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    "@id": `${absoluteUrl(input.path)}#event`,
    name: `${input.homeTeam} ضد ${input.awayTeam}`,
    description: input.description ?? `${input.competition}: ${input.homeTeam} ضد ${input.awayTeam}`,
    url: absoluteUrl(input.path),
    startDate: cairoIso(input.kickoffAt),
    eventStatus,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    sport: "Soccer",
    ...(input.image ? { image: [input.image] } : {}),
    organizer: { "@type": "SportsOrganization", name: input.competition },
    location,
    homeTeam: { "@type": "SportsTeam", name: input.homeTeam },
    awayTeam: { "@type": "SportsTeam", name: input.awayTeam },
    competitor: [
      { "@type": "SportsTeam", name: input.homeTeam },
      { "@type": "SportsTeam", name: input.awayTeam },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}
