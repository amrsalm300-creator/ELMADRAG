import { arabicTeamName } from "@/lib/match-day";
import type { MatchDayItem, PostCard } from "@/sanity/lib/types";
import { classifyPost } from "@/lib/taxonomy";

export type LeagueDef = {
  slug: string;
  label: string;
  /** أسماء المسابقات زي ما بتوصل من مزوّد البيانات أو من قاموس الأسماء. */
  competitions: string[];
  /** كلمات في عنوان المقال بتدل على الدوري. */
  keywords: string[];
};

export const leagueDefs: LeagueDef[] = [
  { slug: "egypt", label: "الدوري المصري", competitions: ["الدوري المصري الممتاز", "الدوري المصري"], keywords: ["الدوري المصري"] },
  { slug: "saudi", label: "الدوري السعودي", competitions: ["الدوري السعودي", "دوري روشن"], keywords: ["الدوري السعودي", "روشن"] },
  { slug: "turkey", label: "الدوري التركي", competitions: ["الدوري التركي الممتاز"], keywords: ["الدوري التركي", "السوبر ليغ"] },
  { slug: "england", label: "الدوري الإنجليزي الممتاز", competitions: ["الدوري الإنجليزي الممتاز"], keywords: ["الدوري الإنجليزي", "البريميرليغ", "بريميرليج"] },
  { slug: "spain", label: "الدوري الإسباني", competitions: ["الدوري الإسباني"], keywords: ["الدوري الإسباني", "الليغا"] },
  { slug: "italy", label: "الدوري الإيطالي", competitions: ["الدوري الإيطالي"], keywords: ["الدوري الإيطالي", "الكالتشيو"] },
  { slug: "germany", label: "الدوري الألماني", competitions: ["الدوري الألماني"], keywords: ["الدوري الألماني", "البوندسليغا"] },
  { slug: "france", label: "الدوري الفرنسي", competitions: ["الدوري الفرنسي"], keywords: ["الدوري الفرنسي", "ليغ 1"] },
  { slug: "brazil", label: "الدوري البرازيلي", competitions: ["الدوري البرازيلي الممتاز", "الدوري البرازيلي"], keywords: ["الدوري البرازيلي"] },
  { slug: "argentina", label: "الدوري الأرجنتيني", competitions: ["الدوري الأرجنتيني"], keywords: ["الدوري الأرجنتيني"] },
  { slug: "usa", label: "الدوري الأمريكي", competitions: ["الدوري الأمريكي"], keywords: ["الدوري الأمريكي", "MLS"] },
  { slug: "africa", label: "البطولات الأفريقية", competitions: ["دوري أبطال أفريقيا", "كأس الكونفدرالية الأفريقية"], keywords: ["أبطال أفريقيا", "الكونفدرالية", "أفريقيا"] },
];

const bySlug = new Map(leagueDefs.map((league) => [league.slug, league]));

export function leagueForCompetition(competition: string) {
  return leagueDefs.find((league) => league.competitions.includes(competition)) ?? null;
}

export function getLeague(slug: string) {
  return bySlug.get(slug) ?? null;
}

/** خريطة الفريق العربي إلى مسابقته من نافذة المباريات المنشورة. */
export function teamLeagueMap(matches: MatchDayItem[]) {
  const map = new Map<string, string>();
  for (const match of matches) {
    const competition = match.competition;
    map.set(arabicTeamName(match.homeTeam, competition), competition);
    map.set(arabicTeamName(match.awayTeam, competition), competition);
  }
  return map;
}

/** بيحدد الدوري اللي المقال بتاعه: من المسابقة اللي فيها الفريق المذكور في العنوان، أو من كلمة في العنوان. */
export function leagueSlugForPost(post: PostCard, teamCompetitions: Map<string, string>): string | null {
  const title = post.title;
  const competition = [...teamCompetitions.entries()]
    .filter(([team]) => team.length > 3 && title.includes(team))
    .map(([, comp]) => comp)
    .find((comp) => leagueDefs.some((league) => league.competitions.includes(comp)));
  if (competition) {
    const league = leagueDefs.find((item) => item.competitions.includes(competition));
    if (league) return league.slug;
  }
  const keyword = leagueDefs.find((league) => league.keywords.some((word) => title.includes(word)));
  return keyword?.slug ?? null;
}

export function postsByLeague(posts: PostCard[], matches: MatchDayItem[]) {
  const teamCompetitions = teamLeagueMap(matches);
  const grouped = new Map<string, PostCard[]>(leagueDefs.map((league) => [league.slug, []]));
  for (const post of posts) {
    if (classifyPost(post).section !== "football") continue;
    // الحقل الصريح الأول، ومطابقة العنوان كاحتياطي للمقالات القديمة اللي اتكتبت قبل الحقل.
    const slug = post.league && grouped.has(post.league) ? post.league : leagueSlugForPost(post, teamCompetitions);
    if (slug) grouped.get(slug)?.push(post);
  }
  return grouped;
}
