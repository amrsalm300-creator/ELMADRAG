export type TableRow = {
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
};

/** أقل شكل محتاجينه من أي مباراة منتهية عشان نحسب الجدول. */
export type TableEvent = {
  strHomeTeam?: string;
  strAwayTeam?: string;
  intHomeScore?: string | number | null;
  intAwayScore?: string | number | null;
  strStatus?: string | null;
};

/**
 * جدول الدوري من النتايج نفسها: كل مباراة خلصت بتتحسب مرة واحدة لكل فريق.
 * الترتيب: النقط، ثم فرق الأهداف، ثم الأهداف المسجلة، ثم الاسم.
 */
export function buildTable(events: TableEvent[]): TableRow[] {
  const rows = new Map<string, TableRow>();
  const rowFor = (team: string) => {
    let row = rows.get(team);
    if (!row) {
      row = { team, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 };
      rows.set(team, row);
    }
    return row;
  };
  for (const event of events) {
    const status = String(event.strStatus ?? "").toUpperCase();
    if (!/^(FT|AET|PEN)/.test(status)) continue;
    if (!event.strHomeTeam || !event.strAwayTeam) continue;
    const home = event.intHomeScore === null || event.intHomeScore === undefined ? undefined : Number(event.intHomeScore);
    const away = event.intAwayScore === null || event.intAwayScore === undefined ? undefined : Number(event.intAwayScore);
    if (home === undefined || away === undefined || !Number.isFinite(home) || !Number.isFinite(away)) continue;
    const homeRow = rowFor(event.strHomeTeam);
    const awayRow = rowFor(event.strAwayTeam);
    homeRow.played += 1;
    awayRow.played += 1;
    homeRow.goalsFor += home;
    homeRow.goalsAgainst += away;
    awayRow.goalsFor += away;
    awayRow.goalsAgainst += home;
    if (home > away) {
      homeRow.won += 1;
      homeRow.points += 3;
      awayRow.lost += 1;
    } else if (home < away) {
      awayRow.won += 1;
      awayRow.points += 3;
      homeRow.lost += 1;
    } else {
      homeRow.drawn += 1;
      awayRow.drawn += 1;
      homeRow.points += 1;
      awayRow.points += 1;
    }
  }
  return [...rows.values()].sort((a, b) =>
    b.points - a.points
    || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst)
    || b.goalsFor - a.goalsFor
    || a.team.localeCompare(b.team));
}
