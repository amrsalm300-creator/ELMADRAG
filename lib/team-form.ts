import { arabicSlug } from "@/lib/match-day";
import type { MatchDayItem } from "@/sanity/lib/types";

export type RecentTeamResult = {
  matchId: string;
  providerEventId: string;
  matchDate: string;
  kickoffAt: string;
  competition: string;
  opponent: string;
  venue: "home" | "away";
  goalsFor: number;
  goalsAgainst: number;
  result: "W" | "D" | "L";
  sourceUrl?: string;
};

export type RecentFormRating = {
  team: string;
  slug: string;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  pointsPerGame: number;
  score: number;
  results: RecentTeamResult[];
};

type TeamAccumulator = Omit<RecentFormRating, "slug" | "matches" | "goalDifference" | "pointsPerGame" | "score"> & { points: number };

function outcome(goalsFor: number, goalsAgainst: number): RecentTeamResult["result"] {
  if (goalsFor > goalsAgainst) return "W";
  if (goalsFor < goalsAgainst) return "L";
  return "D";
}

function addResult(teams: Map<string, TeamAccumulator>, team: string, result: RecentTeamResult) {
  const current = teams.get(team) ?? {
    team,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
    results: [],
  };
  current.results.push(result);
  current.goalsFor += result.goalsFor;
  current.goalsAgainst += result.goalsAgainst;
  if (result.result === "W") { current.wins += 1; current.points += 3; }
  else if (result.result === "D") { current.draws += 1; current.points += 1; }
  else current.losses += 1;
  teams.set(team, current);
}

export function computeRecentForm(matches: MatchDayItem[]): RecentFormRating[] {
  const teams = new Map<string, TeamAccumulator>();
  for (const match of matches) {
    if (match.status !== "finished" || match.homeScore === undefined || match.awayScore === undefined) continue;
    const homeResult = outcome(match.homeScore, match.awayScore);
    const awayResult = outcome(match.awayScore, match.homeScore);
    addResult(teams, match.homeTeam, {
      matchId: match._id,
      providerEventId: match.providerEventId,
      matchDate: match.matchDate,
      kickoffAt: match.kickoffAt,
      competition: match.competition,
      opponent: match.awayTeam,
      venue: "home",
      goalsFor: match.homeScore,
      goalsAgainst: match.awayScore,
      result: homeResult,
      sourceUrl: match.sourceUrl,
    });
    addResult(teams, match.awayTeam, {
      matchId: match._id,
      providerEventId: match.providerEventId,
      matchDate: match.matchDate,
      kickoffAt: match.kickoffAt,
      competition: match.competition,
      opponent: match.homeTeam,
      venue: "away",
      goalsFor: match.awayScore,
      goalsAgainst: match.homeScore,
      result: awayResult,
      sourceUrl: match.sourceUrl,
    });
  }

  return [...teams.values()].map((team) => {
    const matchesPlayed = team.wins + team.draws + team.losses;
    const goalDifference = team.goalsFor - team.goalsAgainst;
    const score = matchesPlayed > 0 ? Math.round((team.points / (3 * matchesPlayed)) * 100) : 0;
    const results = [...team.results].sort((a, b) => b.kickoffAt.localeCompare(a.kickoffAt));
    return {
      ...team,
      slug: arabicSlug(team.team),
      matches: matchesPlayed,
      goalDifference,
      pointsPerGame: matchesPlayed ? Number((team.points / matchesPlayed).toFixed(2)) : 0,
      score,
      results,
    };
  }).sort((a, b) => b.score - a.score || b.goalDifference - a.goalDifference || b.points - a.points || a.team.localeCompare(b.team, "ar"));
}
