/** تقييمات اللاعبين: كل مباراة بتنضاف على الإجمالي، والموسم الجديد بيبدأ من صفر. */

export const CURRENT_SEASON = "2026/2027";
export const SEASONS = [CURRENT_SEASON];

export type PlayerMatchRow = {
  _id: string;
  season: string;
  matchId: string;
  matchDate: string;
  competition?: string;
  team?: string;
  opponent?: string;
  player: string;
  playerId: string;
  positionGroup?: string;
  started?: boolean;
  minutes?: number;
  goals?: number;
  assists?: number;
  ownGoals?: number;
  yellowCards?: number;
  redCards?: number;
  result?: "W" | "D" | "L";
  rating: number;
  formulaVersion?: string;
  sourceName?: string;
  sourceUrl?: string;
};

export type PlayerMatchWithRunning = PlayerMatchRow & { cumulative: number };

/** بيرتب المباريات بالتاريخ وبيجمع التقييم تراكميًا. */
export function withRunningTotals(rows: PlayerMatchRow[]): PlayerMatchWithRunning[] {
  const ordered = [...rows].sort((a, b) => (a.matchDate === b.matchDate ? a.matchId.localeCompare(b.matchId) : a.matchDate.localeCompare(b.matchDate)));
  let total = 0;
  return ordered.map((row) => {
    total = Math.round((total + (row.rating ?? 0)) * 10) / 10;
    return { ...row, cumulative: total };
  });
}

export function seasonTotals(rows: PlayerMatchRow[]) {
  return {
    matches: rows.length,
    minutes: rows.reduce((sum, row) => sum + (row.minutes ?? 0), 0),
    goals: rows.reduce((sum, row) => sum + (row.goals ?? 0), 0),
    assists: rows.reduce((sum, row) => sum + (row.assists ?? 0), 0),
    rating: Math.round(rows.reduce((sum, row) => sum + (row.rating ?? 0), 0) * 10) / 10,
  };
}

export function seasonSlug(season: string) {
  return season.replace("/", "-");
}

export function seasonFromSlug(slug: string | undefined) {
  if (!slug) return CURRENT_SEASON;
  const match = SEASONS.find((season) => seasonSlug(season) === slug);
  return match ?? CURRENT_SEASON;
}

export function playerSlug(name: string) {
  return name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "player";
}

const csvCell = (value: unknown) => {
  const text = value === undefined || value === null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const CSV_COLUMNS = ["date", "competition", "opponent", "minutes", "goals", "assists", "yellow_cards", "red_cards", "own_goals", "match_rating", "cumulative_total"] as const;

function csvRows(rows: PlayerMatchWithRunning[]) {
  return rows.map((row) => [row.matchDate, row.competition ?? "", row.opponent ?? "", row.minutes ?? "", row.goals ?? 0, row.assists ?? 0, row.yellowCards ?? 0, row.redCards ?? 0, row.ownGoals ?? 0, row.rating, row.cumulative].map(csvCell).join(","));
}

/** ملف لاعب واحد: سطر لكل مباراة + هيدر فيه اللاعب والموسم وإصدار الصيغة. */
export function playerCsv({ player, team, season, formulaVersion, rows }: { player: string; team?: string; season: string; formulaVersion?: string; rows: PlayerMatchWithRunning[] }) {
  const header = [
    `# player,${csvCell(player)}`,
    `# team,${csvCell(team ?? "")}`,
    `# season,${csvCell(season)}`,
    `# formula_version,${csvCell(formulaVersion ?? "")}`,
    `# source,ESPN`,
    `# generated_at,${new Date().toISOString()}`,
  ];
  return [...header, CSV_COLUMNS.join(","), ...csvRows(rows)].join("\n") + "\n";
}

/** ملف مجمّع: نفس الأعمدة مع اللاعب والفريق في كل سطر. */
export function bulkCsv({ season, groups }: { season: string; groups: { player: string; team?: string; rows: PlayerMatchWithRunning[] }[] }) {
  const header = [
    `# season,${csvCell(season)}`,
    `# players,${groups.length}`,
    `# source,ESPN`,
    `# generated_at,${new Date().toISOString()}`,
  ];
  const columns = ["player", "team", ...CSV_COLUMNS];
  const body = groups.flatMap((group) => group.rows.map((row) => [group.player, group.team ?? "", ...csvRows([row]).join("").split(",")].map(csvCell).join(",")));
  return [...header, columns.join(","), ...body].join("\n") + "\n";
}
