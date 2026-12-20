export type RawMatchPlayer = {
  name: string;
  team: string;
  position: string;
  group: "GK" | "DF" | "MF" | "FW";
  minutes: number;
  goals: number;
  assists: number;
  shots: number;
  shotsOnTarget: number;
  tacklesWon: number;
  interceptions: number;
  fouls: number;
  fouled: number;
};

export type RawKeeper = {
  name: string;
  team: string;
  minutes: number;
  saves: number;
  goalsAgainst: number;
  shotsOnTargetAgainst: number;
  savePct: number;
};

export type MatchComponent = {
  key: string;
  label: string;
  weight: number;
  value: number;
  denominator?: number;
  displayValue?: string;
  percentile: number;
  points: number;
};

export type RatedMatchPlayer = RawMatchPlayer & {
  minutes90: number;
  score: number;
  components: MatchComponent[];
};

export type SeasonCohortPlayer = {
  name: string;
  team: string;
  minutes: number;
  goals90: number;
  assists90: number;
  sot90: number;
  shots90: number;
  defensive90: number;
  netFouls90: number;
  minutesShare: number;
};
