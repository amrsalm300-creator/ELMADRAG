import type { ComponentScore, RatedPlayer, RawForward } from "./types";

/**
 * إعدادات النسخة الأولى من تقييم المدرج.
 * البايلوت: مركز واحد (المهاجمين) ودوري واحد (الإنجليزي الممتاز) وموسم واحد.
 */
export const RATING = {
  version: "v1",
  positionGroup: "FW",
  positionLabelAr: "المهاجمين",
  positionShortAr: "مهاجم",
  leagueAr: "الدوري الإنجليزي الممتاز",
  season: "2026/27",
  /** أقل عدد دقائق علشان اللاعب يدخل المقارنة: 10 ماتشات كاملة. */
  minMinutes: 900,
  /** عدد ماتشات الفريق في الموسم لحد تاريخ السحب، بيتحسب بيها الانتظام. */
  teamMatches: 15,
  sourceName: "FBref (بيانات أوبتا)",
  sourceUrl: "https://fbref.com/en/comps/9/2026-2027/stats/2026-2027-Premier-League-Stats",
  shootingUrl: "https://fbref.com/en/comps/9/2026-2027/shooting/2026-2027-Premier-League-Stats",
  retrievedAt: "19 ديسمبر 2026",
} as const;

type Player = RawForward & { minutes90: number; minutesShare: number };

type ComponentDef = {
  key: string;
  label: string;
  short: string;
  weight: number;
  unit: ComponentScore["unit"];
  get: (p: Player) => number;
};

/** بنود التقييم وأوزانها. مجموع الأوزان لازم يطلع 100. */
export const COMPONENTS: ComponentDef[] = [
  {
    key: "goals_per90",
    label: "الأهداف لكل 90 دقيقة",
    short: "أهداف/90",
    weight: 30,
    unit: "per90",
    get: (p) => p.goals / p.minutes90,
  },
  {
    key: "sot_per90",
    label: "التسديدات على المرمى لكل 90 دقيقة",
    short: "على المرمى/90",
    weight: 20,
    unit: "per90",
    get: (p) => p.shotsOnTarget / p.minutes90,
  },
  {
    key: "shot_accuracy",
    label: "دقة التسديد (اللي على المرمى ÷ كل التسديدات)",
    short: "دقة التسديد",
    weight: 15,
    unit: "percent",
    get: (p) => (p.shots > 0 ? (p.shotsOnTarget / p.shots) * 100 : 0),
  },
  {
    key: "conversion",
    label: "نسبة التحويل (أهداف ÷ تسديدات)",
    short: "التحويل",
    weight: 15,
    unit: "percent",
    get: (p) => (p.shots > 0 ? (p.goals / p.shots) * 100 : 0),
  },
  {
    key: "assists_per90",
    label: "صناعة الأهداف لكل 90 دقيقة",
    short: "صناعة/90",
    weight: 10,
    unit: "per90",
    get: (p) => p.assists / p.minutes90,
  },
  {
    key: "minutes_share",
    label: "الانتظام (دقائق اللاعب ÷ دقائق فريقه)",
    short: "الانتظام",
    weight: 10,
    unit: "share",
    get: (p) => p.minutesShare,
  },
];

export const WEIGHT_TOTAL = COMPONENTS.reduce((sum, c) => sum + c.weight, 0);

/** الترتيب المئوي: نسبة زمايله في نفس المركز اللي هو أحسن منهم، من 0 لـ 100. */
function percentile(sorted: number[], value: number): number {
  const n = sorted.length;
  if (n <= 1) return 50;
  let below = 0;
  let equal = 0;
  for (const x of sorted) {
    if (x < value) below += 1;
    else if (x === value) equal += 1;
  }
  const rawPercentile = ((below + (equal - 1) / 2) / (n - 1)) * 100;
  return Math.min(100, Math.max(0, rawPercentile));
}

/**
 * بيحوّل الأرقام الخام لتقييم من 0 لـ 100.
 * 1) يستثني أي حد لعب أقل من الحد الأدنى للدقائق.
 * 2) يحوّل الأرقام لكل 90 دقيقة.
 * 3) يجيب ترتيب كل لاعب المئوي في كل بند بين المهاجمين المؤهلين بس.
 * 4) يجمع (الوزن × الترتيب المئوي) ÷ 100.
 */
export function computeRatings(raw: RawForward[]): { rated: RatedPlayer[]; excluded: number } {
  const withRates: Player[] = raw.map((p) => ({
    ...p,
    minutes90: p.minutes / 90,
    minutesShare: p.minutes / (RATING.teamMatches * 90),
  }));

  const pool = withRates.filter((p) => p.minutes >= RATING.minMinutes);
  const columns = new Map<string, number[]>(
    COMPONENTS.map((c) => [c.key, pool.map((p) => c.get(p)).sort((a, b) => a - b)]),
  );

  const rated: RatedPlayer[] = pool.map((p) => {
    const components: ComponentScore[] = COMPONENTS.map((c) => {
      const value = c.get(p);
      const pct = percentile(columns.get(c.key) ?? [], value);
      return {
        key: c.key,
        label: c.label,
        short: c.short,
        weight: c.weight,
        unit: c.unit,
        value,
        percentile: pct,
        points: Math.min(c.weight, Math.max(0, (c.weight * pct) / 100)),
      };
    });
    const score = components.reduce((sum, c) => sum + c.points, 0);
    return { ...p, components, score };
  });

  rated.sort((a, b) => b.score - a.score);
  return { rated, excluded: raw.length - pool.length };
}
