export type RawForward = {
  name: string;
  team: string;
  minutes: number;
  games: number;
  goals: number;
  assists: number;
  shots: number;
  shotsOnTarget: number;
};

export type ComponentScore = {
  key: string;
  label: string;
  short: string;
  weight: number;
  unit: "per90" | "percent" | "share";
  value: number;
  percentile: number;
  points: number;
};

export type RatedPlayer = RawForward & {
  minutes90: number;
  minutesShare: number;
  components: ComponentScore[];
  score: number;
};
