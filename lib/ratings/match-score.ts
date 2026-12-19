import type { MatchComponent, RatedMatchPlayer, RawMatchPlayer } from "./match-types";

/**
 * تقييم الماتش الواحد. نفس فكرة تقييم الموسم، بس محسوب جوه الماتش:
 * كل لاعب بيتقارن بلاعيبة مركزه في نفس الماتش، والأرقام كلها لكل 90 دقيقة.
 */
export const MATCH_RATING = {
  version: "v1",
  /** أقل دقائق علشان اللاعب يدخل المقارنة، علشان بديل آخر 10 دقايق ما يتصدّرش. */
  minMinutes: 30,
  note: "ماتش واحد عينة صغيرة، وده بيخلي الأرقام الهجومية هي اللي بتحرك السكور أكتر من أي حاجة.",
} as const;

export const GROUP_LABELS: Record<string, string> = {
  GK: "حراسة المرمى",
  DF: "دفاع",
  MF: "وسط",
  FW: "هجوم",
};

type Player = RawMatchPlayer & { minutes90: number };

type Def = { key: string; label: string; weight: number; get: (p: Player) => number };

const per90 = (v: number, p: Player) => v / p.minutes90;

/** بند المشاركة: بيمنع بديل لعب نص ساعة إنه ياخد سكور أعلى من أساسي لعب الماتش كله. */
const minutesShare = (p: Player) => p.minutes / 90;

/** البنود بتختلف حسب المركز، لأن المدافع مش بيتقاس بالأهداف والمهاجم مش بيتقاس بالاعتراضات. */
const DEFS: Record<string, Def[]> = {
  DF: [
    {
      key: "defensive",
      label: "تدخلات دفاعية (تدخلات ناجحة + اعتراضات) لكل 90",
      weight: 35,
      get: (p) => per90(p.tacklesWon + p.interceptions, p),
    },
    { key: "minutes", label: "المشاركة (دقائق اللاعب ÷ 90)", weight: 20, get: minutesShare },
    {
      key: "net_fouls",
      label: "صافي الأخطاء (أخطاء مكتسبة − أخطاء مرتكبة) لكل 90",
      weight: 15,
      get: (p) => per90(p.fouled - p.fouls, p),
    },
    { key: "assists", label: "صناعة أهداف لكل 90", weight: 15, get: (p) => per90(p.assists, p) },
    { key: "goals", label: "أهداف لكل 90", weight: 15, get: (p) => per90(p.goals, p) },
  ],
  MF: [
    { key: "goals", label: "أهداف لكل 90", weight: 20, get: (p) => per90(p.goals, p) },
    { key: "assists", label: "صناعة أهداف لكل 90", weight: 25, get: (p) => per90(p.assists, p) },
    {
      key: "defensive",
      label: "تدخلات دفاعية (تدخلات ناجحة + اعتراضات) لكل 90",
      weight: 20,
      get: (p) => per90(p.tacklesWon + p.interceptions, p),
    },
    { key: "minutes", label: "المشاركة (دقائق اللاعب ÷ 90)", weight: 15, get: minutesShare },
    {
      key: "sot",
      label: "تسديدات على المرمى لكل 90",
      weight: 10,
      get: (p) => per90(p.shotsOnTarget, p),
    },
    {
      key: "net_fouls",
      label: "صافي الأخطاء (أخطاء مكتسبة − أخطاء مرتكبة) لكل 90",
      weight: 10,
      get: (p) => per90(p.fouled - p.fouls, p),
    },
  ],
  FW: [
    { key: "goals", label: "أهداف لكل 90", weight: 30, get: (p) => per90(p.goals, p) },
    {
      key: "sot",
      label: "تسديدات على المرمى لكل 90",
      weight: 20,
      get: (p) => per90(p.shotsOnTarget, p),
    },
    { key: "assists", label: "صناعة أهداف لكل 90", weight: 20, get: (p) => per90(p.assists, p) },
    { key: "minutes", label: "المشاركة (دقائق اللاعب ÷ 90)", weight: 15, get: minutesShare },
    {
      key: "net_fouls",
      label: "صافي الأخطاء (أخطاء مكتسبة − أخطاء مرتكبة) لكل 90",
      weight: 10,
      get: (p) => per90(p.fouled - p.fouls, p),
    },
    {
      key: "defensive",
      label: "تدخلات دفاعية (تدخلات ناجحة + اعتراضات) لكل 90",
      weight: 5,
      get: (p) => per90(p.tacklesWon + p.interceptions, p),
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
  return ((below + (equal - 1) / 2) / (n - 1)) * 100;
}

export function computeMatchRatings(raw: RawMatchPlayer[]): {
  rated: RatedMatchPlayer[];
  excluded: number;
  groupSizes: Record<string, number>;
} {
  const outfield = raw.filter((p) => p.group !== "GK");
  const pool: Player[] = outfield
    .filter((p) => p.minutes >= MATCH_RATING.minMinutes)
    .map((p) => ({ ...p, minutes90: p.minutes / 90 }));

  const groupSizes: Record<string, number> = {};
  for (const p of pool) groupSizes[p.group] = (groupSizes[p.group] ?? 0) + 1;

  const columns = new Map<string, number[]>();
  for (const [group, defs] of Object.entries(DEFS)) {
    for (const d of defs) {
      const values = pool.filter((p) => p.group === group).map((p) => d.get(p)).sort((a, b) => a - b);
      columns.set(`${group}:${d.key}`, values);
    }
  }

  const rated: RatedMatchPlayer[] = pool.map((p) => {
    const defs = DEFS[p.group] ?? DEFS.MF;
    const components: MatchComponent[] = defs.map((d) => {
      const value = d.get(p);
      const pct = percentile(columns.get(`${p.group}:${d.key}`) ?? [], value);
      return {
        key: d.key,
        label: d.label,
        weight: d.weight,
        value,
        percentile: pct,
        points: (d.weight * pct) / 100,
      };
    });
    const score = components.reduce((sum, c) => sum + c.points, 0);
    return { ...p, components, score };
  });

  rated.sort((a, b) => b.score - a.score);
  return { rated, excluded: outfield.length - pool.length, groupSizes };
}
