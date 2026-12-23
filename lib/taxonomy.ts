/**
 * تصنيفات المقالات في مكان واحد: لوحة Sanity والموقع بيقروا من نفس القوائم.
 * الملف ده من غير أي import تقيل علشان لوحة التحكم تقدر تستخدمه.
 *
 * الشكل:
 * - أخبار الكرة (football) وجواها نوع الخبر: أخبار، مواعيد المباريات، التقييمات، الدوريات، التحليل.
 *   - الدوريات: لازم تختار الدوري.
 *   - التقييمات والتحليل: لازم تختار الفريق (الفرق الكبرى أو "فرق أخرى").
 * - الألعاب الأخرى (other): من غير أي تصنيف جوّاها.
 */

export type PostSection = "football" | "other";
export type FootballType = "news" | "matches" | "ratings" | "leagues" | "analysis";

export const SECTIONS: { value: PostSection; title: string; href: string }[] = [
  { value: "football", title: "أخبار الكرة", href: "/articles" },
  { value: "other", title: "الألعاب الأخرى", href: "/other-sports" },
];

export const FOOTBALL_TYPES: { value: FootballType; title: string; href: string }[] = [
  { value: "news", title: "أخبار", href: "/articles?type=news" },
  { value: "matches", title: "مواعيد المباريات", href: "/articles?type=matches" },
  { value: "ratings", title: "التقييمات", href: "/articles?type=ratings" },
  { value: "leagues", title: "الدوريات", href: "/articles?type=leagues" },
  { value: "analysis", title: "التحليل", href: "/analysis" },
];

/** نفس الدوريات اللي ليها صفحات في /leagues (lib/leagues.ts). */
export const LEAGUE_OPTIONS: { value: string; title: string }[] = [
  { value: "egypt", title: "الدوري المصري" },
  { value: "saudi", title: "الدوري السعودي" },
  { value: "england", title: "الدوري الإنجليزي الممتاز" },
  { value: "spain", title: "الدوري الإسباني" },
  { value: "italy", title: "الدوري الإيطالي" },
  { value: "germany", title: "الدوري الألماني" },
  { value: "france", title: "الدوري الفرنسي" },
  { value: "turkey", title: "الدوري التركي" },
  { value: "brazil", title: "الدوري البرازيلي" },
  { value: "argentina", title: "الدوري الأرجنتيني" },
  { value: "usa", title: "الدوري الأمريكي" },
  { value: "africa", title: "البطولات الأفريقية" },
];

export type TeamOption = { value: string; title: string; league: string; aliases?: string[] };

/** الفرق الكبرى في كل دوري. أي فريق تاني بيتحط في "فرق أخرى". */
export const BIG_TEAMS: TeamOption[] = [
  { value: "ahly", title: "الأهلي", league: "egypt" },
  { value: "zamalek", title: "الزمالك", league: "egypt" },
  { value: "pyramids", title: "بيراميدز", league: "egypt" },
  { value: "masry", title: "المصري", league: "egypt" },
  { value: "hilal", title: "الهلال", league: "saudi" },
  { value: "nassr", title: "النصر", league: "saudi" },
  { value: "ittihad", title: "الاتحاد", league: "saudi" },
  { value: "ahli-saudi", title: "الأهلي السعودي", league: "saudi" },
  { value: "liverpool", title: "ليفربول", league: "england" },
  { value: "man-city", title: "مانشستر سيتي", league: "england" },
  { value: "man-united", title: "مانشستر يونايتد", league: "england" },
  { value: "arsenal", title: "أرسنال", league: "england" },
  { value: "chelsea", title: "تشيلسي", league: "england" },
  { value: "tottenham", title: "توتنهام", league: "england" },
  { value: "real-madrid", title: "ريال مدريد", league: "spain" },
  { value: "barcelona", title: "برشلونة", league: "spain" },
  { value: "atletico", title: "أتلتيكو مدريد", league: "spain" },
  { value: "inter", title: "إنتر", league: "italy", aliases: ["إنتر ميلان"] },
  { value: "milan", title: "ميلان", league: "italy", aliases: ["إيه سي ميلان"] },
  { value: "juventus", title: "يوفنتوس", league: "italy" },
  { value: "napoli", title: "نابولي", league: "italy" },
  { value: "bayern", title: "بايرن ميونخ", league: "germany", aliases: ["بايرن"] },
  { value: "dortmund", title: "بوروسيا دورتموند", league: "germany", aliases: ["دورتموند"] },
  { value: "psg", title: "باريس سان جيرمان", league: "france" },
  { value: "galatasaray", title: "جلطة سراي", league: "turkey", aliases: ["غلطة سراي", "جالاتا سراي"] },
  { value: "fenerbahce", title: "فنربخشة", league: "turkey" },
];

export const OTHER_TEAMS = { value: "other", title: "فرق أخرى" } as const;

/** القائمة اللي بتظهر في لوحة التحكم: الفرق الكبرى مرتبة بالدوري، وفي الآخر "فرق أخرى". */
export const TEAM_OPTIONS = [
  ...BIG_TEAMS.map((team) => ({
    value: team.value,
    title: `${team.title} (${LEAGUE_OPTIONS.find((league) => league.value === team.league)?.title ?? ""})`,
  })),
  { value: OTHER_TEAMS.value, title: OTHER_TEAMS.title },
];

/** تصنيفات Sanity القديمة اللي بتعتبر ألعاب أخرى. */
export const OTHER_SPORT_CATEGORY_SLUGS = ["tennis", "handball", "volleyball", "basketball", "other"];

type Classifiable = {
  title: string;
  section?: string | null;
  footballType?: string | null;
  team?: string | null;
  league?: string | null;
  category?: { slug: string } | null;
};

export type PostKind = { section: PostSection; type: FootballType | null; team: string | null; league: string | null };

/**
 * بيحدد مكان المقال. الحقول الجديدة الأول، ولو المقال قديم (قبل التصنيفات دي)
 * بنستنتج من التصنيف القديم ومن العنوان، علشان المقالات القديمة تفضل ظاهرة في مكان منطقي.
 */
export function classifyPost(post: Classifiable): PostKind {
  const categorySlug = post.category?.slug ?? "";
  const section: PostSection = post.section === "football" || post.section === "other"
    ? post.section
    : OTHER_SPORT_CATEGORY_SLUGS.includes(categorySlug) ? "other" : "football";
  if (section === "other") return { section, type: null, team: null, league: null };

  const known = FOOTBALL_TYPES.some((item) => item.value === post.footballType);
  const type: FootballType = known
    ? (post.footballType as FootballType)
    : categorySlug === "analysis" ? "analysis"
    : categorySlug === "leagues" || /^ترتيب|الجولة/u.test(post.title) ? "leagues"
    : /^تقييم/u.test(post.title) ? "ratings"
    : /^موعد|مواعيد/u.test(post.title) ? "matches"
    : "news";

  const team = post.team ?? (type === "ratings" || type === "analysis" ? teamFromTitle(post.title) : null);
  const league = post.league ?? (type === "leagues" ? leagueFromTitle(post.title) : null);
  return { section, type, team, league };
}

function leagueFromTitle(title: string) {
  // "الدوري الإنجليزي" بيطابق "الدوري الإنجليزي الممتاز"، و"الفرنساوي" اسم تاني للفرنسي.
  const names = LEAGUE_OPTIONS.flatMap((league) => [league.title, league.title.replace(/ الممتاز$/u, "")].map((name) => ({ name, value: league.value })));
  names.push({ name: "الدوري الفرنساوي", value: "france" });
  return names.find((entry) => title.includes(entry.name))?.value ?? null;
}

function teamFromTitle(title: string) {
  // أطول اسم الأول علشان "الأهلي السعودي" ما يتقريش "الأهلي".
  const names = BIG_TEAMS.flatMap((team) => [team.title, ...(team.aliases ?? [])].map((name) => ({ name, value: team.value })))
    .sort((a, b) => b.name.length - a.name.length);
  return names.find((entry) => title.includes(entry.name))?.value ?? null;
}

export const footballTypeTitle = (type: string | null) => FOOTBALL_TYPES.find((item) => item.value === type)?.title ?? null;
export const leagueTitle = (league: string | null) => LEAGUE_OPTIONS.find((item) => item.value === league)?.title ?? null;
export const teamTitle = (team: string | null) =>
  team === OTHER_TEAMS.value ? OTHER_TEAMS.title : BIG_TEAMS.find((item) => item.value === team)?.title ?? null;

/** النص اللي بيظهر على كارت المقال، زي "التقييمات · الأهلي". */
export function kindLabel(kind: PostKind) {
  if (kind.section === "other") return "الألعاب الأخرى";
  const parts = [footballTypeTitle(kind.type)];
  if (kind.type === "leagues") parts.push(leagueTitle(kind.league));
  if (kind.type === "ratings" || kind.type === "analysis") parts.push(teamTitle(kind.team));
  return parts.filter(Boolean).join(" · ");
}

export function kindHref(kind: PostKind) {
  if (kind.section === "other") return "/other-sports";
  if (kind.type === "leagues" && kind.league) return `/leagues/${kind.league}`;
  if ((kind.type === "ratings" || kind.type === "analysis") && kind.team && kind.team !== OTHER_TEAMS.value) {
    return `/articles?type=${kind.type}&team=${kind.team}`;
  }
  return FOOTBALL_TYPES.find((item) => item.value === kind.type)?.href ?? "/articles";
}

export type KindFilter = { section?: PostSection; type?: FootballType | null; team?: string | null; league?: string | null };

/** بيفلتر المقالات بالقسم والنوع والفريق والدوري. */
export function filterByKind<T extends Classifiable>(posts: T[], filter: KindFilter): T[] {
  return posts.filter((post) => {
    const kind = classifyPost(post);
    if (filter.section && kind.section !== filter.section) return false;
    if (filter.type && kind.type !== filter.type) return false;
    if (filter.team && kind.team !== filter.team) return false;
    if (filter.league && kind.league !== filter.league) return false;
    return true;
  });
}

export const isFootballType = (value: unknown): value is FootballType =>
  FOOTBALL_TYPES.some((item) => item.value === value);

/*
 * ---- التصنيفات القديمة (category) ----
 * من شغل GitHub (فرع rebuild-2026-12-22): بتستخدمها شريط تصنيفات /articles و/category
 * للمقالات القديمة اللي لسه متصنفة بالـ category. التصنيف الأساسي فوق (section/footballType).
 */
export const FOOTBALL_CATEGORY_SLUGS = ["news", "transfers", "leagues", "matches", "analysis", "features"];

export const OTHER_SPORTS_TITLE = "ألعاب أخرى";
export const OTHER_SPORTS_HREF = "/other-sports";

/**
 * أقسام الرئيسية وشريط الفلاتر: الكورة من غير «مقالات».
 * تصنيف «مقالات» اتلغى كقسم لوحده — مقالاته بتتعرض مع محتوى الكورة تحت عنوان كرة القدم.
 */
export const SECTION_CATEGORY_SLUGS = ["news", "transfers", "leagues", "matches", "analysis"];

export const FOOTBALL_TITLE = "كرة القدم";
export const FOOTBALL_HREF = "/articles";

export function isSectionCategory(slug?: string | null): boolean {
  return !!slug && SECTION_CATEGORY_SLUGS.includes(slug);
}

export function isFootballCategory(slug?: string | null): boolean {
  return !!slug && FOOTBALL_CATEGORY_SLUGS.includes(slug);
}

/** عدد الكروت في القسم: كارتين على عمودين، وكارت واحد بياخد الصف كله عشان مفيش فراغ ميت. */
export function gridForCount(count: number): string {
  if (count <= 1) return "grid gap-4";
  if (count === 2) return "grid gap-4 sm:grid-cols-2";
  return "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";
}
