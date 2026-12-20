import type { MatchComponent, RatedMatchPlayer, RawMatchPlayer } from "./match-types";
import { SEASON_COHORT_MIN_MINUTES, seasonCohorts } from "./season-cohorts";

/**
 * تقييم الماتش الواحد. مقارنة السكور بتوزيع الموسم لنفس المركز،
 * بينما القيم المعروضة هي أرقام الماتش الفعلية متى توفرت.
 */
export const MATCH_RATING = {
  version: "v1.1",
  /** أقل دقائق علشان اللاعب يدخل المقارنة، علشان بديل آخر 10 دقايق ما يتصدّرش. */
  minMinutes: 30,
  note: "ماتش واحد عينة صغيرة، وده بيخلي الأرقام الهجومية هي اللي بتحرك السكور أكتر من أي حاجة.",
  /** المقارنة بتحصل على توزيع الموسم لنفس المركز، مش على لاعيبة الماتش. */
  cohortMinMinutes: SEASON_COHORT_MIN_MINUTES,
} as const;

export const GROUP_LABELS: Record<string, string> = {
  GK: "حراسة المرمى",
  DF: "دفاع",
  MF: "وسط",
  FW: "هجوم",
};

type Player = RawMatchPlayer & { minutes90: number };

type Def = {
  key: string;
  label: string;
  weight: number;
  /** Used to compare this match with the season cohort. */
  getComparison: (p: Player) => number;
  /** Actual match count shown to readers. */
  getCount: (p: Player) => number;
  /** Pair details when the source supplies both a value and its denominator. */
  getDenominator?: (p: Player) => number;
  /** A sourced breakdown for composite components. */
  getDisplayValue?: (p: Player) => string;
};

const per90 = (v: number, p: Player) => v / p.minutes90;

/** Participation affects the score, but the page displays actual minutes played. */
const minutesShare = (p: Player) => p.minutes / 90;

/** Each position group has its own weighted score components. */
const DEFS: Record<string, Def[]> = {
  DF: [
    {
      key: "defensive",
      label: "تدخلات ناجحة + اعتراضات",
      weight: 35,
      getComparison: (p) => per90(p.tacklesWon + p.interceptions, p),
      getCount: (p) => p.tacklesWon + p.interceptions,
      getDisplayValue: (p) => `${p.tacklesWon} تدخلات ناجحة، ${p.interceptions} اعتراضات`,
    },
    { key: "minutes", label: "دقائق اللعب", weight: 20, getComparison: minutesShare, getCount: (p) => p.minutes },
    {
      key: "net_fouls",
      label: "صافي الأخطاء (أخطاء مكتسبة − أخطاء مرتكبة)",
      weight: 15,
      getComparison: (p) => per90(p.fouled - p.fouls, p),
      getCount: (p) => p.fouled - p.fouls,
    },
    { key: "assists", label: "صناعة أهداف", weight: 15, getComparison: (p) => per90(p.assists, p), getCount: (p) => p.assists },
    { key: "goals", label: "أهداف", weight: 15, getComparison: (p) => per90(p.goals, p), getCount: (p) => p.goals },
  ],
  MF: [
    { key: "goals", label: "أهداف", weight: 20, getComparison: (p) => per90(p.goals, p), getCount: (p) => p.goals },
    { key: "assists", label: "صناعة أهداف", weight: 25, getComparison: (p) => per90(p.assists, p), getCount: (p) => p.assists },
    {
      key: "defensive",
      label: "تدخلات ناجحة + اعتراضات",
      weight: 20,
      getComparison: (p) => per90(p.tacklesWon + p.interceptions, p),
      getCount: (p) => p.tacklesWon + p.interceptions,
      getDisplayValue: (p) => `${p.tacklesWon} تدخلات ناجحة، ${p.interceptions} اعتراضات`,
    },
    { key: "minutes", label: "دقائق اللعب", weight: 15, getComparison: minutesShare, getCount: (p) => p.minutes },
    {
      key: "sot",
      label: "تسديدات على المرمى من إجمالي التسديدات",
      weight: 10,
      getComparison: (p) => per90(p.shotsOnTarget, p),
      getCount: (p) => p.shotsOnTarget,
      getDenominator: (p) => p.shots,
    },
    {
      key: "net_fouls",
      label: "صافي الأخطاء (أخطاء مكتسبة − أخطاء مرتكبة)",
      weight: 10,
      getComparison: (p) => per90(p.fouled - p.fouls, p),
      getCount: (p) => p.fouled - p.fouls,
    },
  ],
  FW: [
    { key: "goals", label: "أهداف", weight: 30, getComparison: (p) => per90(p.goals, p), getCount: (p) => p.goals },
    {
      key: "sot",
      label: "تسديدات على المرمى من إجمالي التسديدات",
      weight: 20,
      getComparison: (p) => per90(p.shotsOnTarget, p),
      getCount: (p) => p.shotsOnTarget,
      getDenominator: (p) => p.shots,
    },
    { key: "assists", label: "صناعة أهداف", weight: 20, getComparison: (p) => per90(p.assists, p), getCount: (p) => p.assists },
    { key: "minutes", label: "دقائق اللعب", weight: 15, getComparison: minutesShare, getCount: (p) => p.minutes },
    {
      key: "net_fouls",
      label: "صافي الأخطاء (أخطاء مكتسبة − أخطاء مرتكبة)",
      weight: 10,
      getComparison: (p) => per90(p.fouled - p.fouls, p),
      getCount: (p) => p.fouled - p.fouls,
    },
    {
      key: "defensive",
      label: "تدخلات ناجحة + اعتراضات",
      weight: 5,
      getComparison: (p) => per90(p.tacklesWon + p.interceptions, p),
      getCount: (p) => p.tacklesWon + p.interceptions,
      getDisplayValue: (p) => `${p.tacklesWon} تدخلات ناجحة، ${p.interceptions} اعتراضات`,
    },
  ],
};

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

export function computeMatchRatings(raw: RawMatchPlayer[]): {
  rated: RatedMatchPlayer[];
  excluded: number;
  cohortSizes: Record<string, number>;
} {
  const outfield = raw.filter((p) => p.group !== "GK");
  const pool: Player[] = outfield
    .filter((p) => p.minutes >= MATCH_RATING.minMinutes)
    .map((p) => ({ ...p, minutes90: p.minutes / 90 }));

  const cohortSizes: Record<string, number> = {
    DF: seasonCohorts.DF.length,
    MF: seasonCohorts.MF.length,
    FW: seasonCohorts.FW.length,
  };

  // Percentiles and score points still use per-90 season rates for position peers.
  const columns = new Map<string, number[]>();
  for (const group of ["DF", "MF", "FW"] as const) {
    const cohort = seasonCohorts[group];
    columns.set(`${group}:goals`, cohort.map((p) => p.goals90).sort((a, b) => a - b));
    columns.set(`${group}:assists`, cohort.map((p) => p.assists90).sort((a, b) => a - b));
    columns.set(`${group}:defensive`, cohort.map((p) => p.defensive90).sort((a, b) => a - b));
    columns.set(`${group}:sot`, cohort.map((p) => p.sot90).sort((a, b) => a - b));
    columns.set(`${group}:net_fouls`, cohort.map((p) => p.netFouls90).sort((a, b) => a - b));
    columns.set(`${group}:minutes`, cohort.map((p) => p.minutesShare).sort((a, b) => a - b));
  }

  const rated: RatedMatchPlayer[] = pool.map((p) => {
    const defs = DEFS[p.group] ?? DEFS.MF;
    const components: MatchComponent[] = defs.map((d) => {
      const comparisonValue = d.getComparison(p);
      const pct = percentile(columns.get(`${p.group}:${d.key}`) ?? [], comparisonValue);
      return {
        key: d.key,
        label: d.label,
        weight: d.weight,
        value: d.getCount(p),
        denominator: d.getDenominator?.(p),
        displayValue: d.getDisplayValue?.(p),
        percentile: pct,
        points: Math.min(d.weight, Math.max(0, (d.weight * pct) / 100)),
      };
    });
    const score = components.reduce((sum, c) => sum + c.points, 0);
    return { ...p, components, score };
  });

  rated.sort((a, b) => b.score - a.score);
  return { rated, excluded: outfield.length - pool.length, cohortSizes };
}
