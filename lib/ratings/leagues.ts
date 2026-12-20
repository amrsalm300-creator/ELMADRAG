/** الدوريات اللي بيبدأ منها قسم التقييمات: بطاقة لكل دوري، وبعدها فرقه ولاعبوه. */
import { arabicSlug } from "@/lib/match-day";
import type { PlayerMatchRow } from "@/lib/ratings/season";

export type RatingsLeague = { slug: string; name: string; competitions: string[] };

export const RATINGS_LEAGUES: RatingsLeague[] = [
  { slug: "egypt", name: "الدوري المصري", competitions: ["الدوري المصري الممتاز", "الدوري المصري"] },
  { slug: "saudi", name: "الدوري السعودي", competitions: ["الدوري السعودي", "دوري روشن"] },
  { slug: "spain", name: "الدوري الإسباني", competitions: ["الدوري الإسباني", "Spanish LALIGA 2"] },
  { slug: "england", name: "الدوري الإنجليزي", competitions: ["الدوري الإنجليزي الممتاز"] },
  { slug: "france", name: "الدوري الفرنساوي", competitions: ["الدوري الفرنسي", "Coupe de France"] },
  { slug: "italy", name: "الدوري الإيطالي", competitions: ["الدوري الإيطالي"] },
  { slug: "germany", name: "الدوري الألماني", competitions: ["الدوري الألماني", "German 2. Bundesliga"] },
  { slug: "turkey", name: "الدوري التركي", competitions: ["الدوري التركي الممتاز"] },
  { slug: "africa", name: "البطولات الأفريقية", competitions: ["دوري أبطال أفريقيا", "كأس الكونفدرالية الأفريقية"] },
  { slug: "other", name: "مسابقات أخرى", competitions: [] },
];

const knownCompetitions = new Set(RATINGS_LEAGUES.flatMap((league) => league.competitions));

export function leagueFromSlug(slug?: string) {
  return RATINGS_LEAGUES.find((league) => league.slug === slug) ?? RATINGS_LEAGUES[0];
}

export function rowsForLeague(rows: PlayerMatchRow[], league: RatingsLeague) {
  if (league.slug === "other") return rows.filter((row) => !knownCompetitions.has(row.competition ?? ""));
  return rows.filter((row) => league.competitions.includes(row.competition ?? ""));
}

export type LeagueTeam = {
  team: string;
  teamSlug: string;
  players: number;
  matches: number;
  minutes: number;
  total: number;
  lastMatchDate: string;
};

/** فريق في الدوري: عدد لاعبيه ومبارياتهم ومجموع تقييماتهم التراكمية. */
export function teamsInLeague(rows: PlayerMatchRow[]): LeagueTeam[] {
  const byTeam = new Map<string, { players: Set<string>; matches: Set<string>; minutes: number; total: number; lastMatchDate: string }>();
  for (const row of rows) {
    const team = row.team ?? "";
    if (!team) continue;
    const entry = byTeam.get(team) ?? { players: new Set<string>(), matches: new Set<string>(), minutes: 0, total: 0, lastMatchDate: "" };
    entry.players.add(row.playerId);
    entry.matches.add(row.matchId);
    entry.minutes += row.minutes ?? 0;
    entry.total += row.rating ?? 0;
    if (row.matchDate > entry.lastMatchDate) entry.lastMatchDate = row.matchDate;
    byTeam.set(team, entry);
  }
  return [...byTeam.entries()]
    .map(([team, entry]) => ({
      team,
      teamSlug: arabicSlug(team),
      players: entry.players.size,
      matches: entry.matches.size,
      minutes: entry.minutes,
      total: Math.round(entry.total * 10) / 10,
      lastMatchDate: entry.lastMatchDate,
    }))
    .sort((a, b) => b.total - a.total);
}
