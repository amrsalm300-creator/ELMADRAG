/** ترتيب الدوريات في صفحة المباريات: مصر، السعودي، التركي، بعدها الخمسة الكبار، وأي مسابقة تانية بعدهم. */
export const LEAGUE_ORDER = [
  "الدوري المصري الممتاز",
  "الدوري المصري",
  "الدوري السعودي",
  "دوري روشن",
  "الدوري التركي الممتاز",
  "الدوري الإنجليزي الممتاز",
  "الدوري الإسباني",
  "الدوري الإيطالي",
  "الدوري الألماني",
  "الدوري الفرنسي",
];

export function leagueRank(competition: string) {
  const index = LEAGUE_ORDER.indexOf(competition);
  return index === -1 ? LEAGUE_ORDER.length : index;
}

/** بيجمع المباريات تحت مسابقاتها بالترتيب المعتمد، والباقي بعدهم أبجديًا. */
export function groupByLeague<T extends { competition: string }>(matches: T[]) {
  const groups = new Map<string, T[]>();
  for (const match of matches) {
    const list = groups.get(match.competition) ?? [];
    list.push(match);
    groups.set(match.competition, list);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => leagueRank(a) - leagueRank(b) || a.localeCompare(b, "ar"))
    .map(([competition, items]) => ({ competition, matches: items }));
}
