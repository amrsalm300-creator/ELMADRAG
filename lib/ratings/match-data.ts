import { MATCH, rawKeepers, rawMatchPlayers } from "./match-raw";
import { computeMatchRatings } from "./match-score";

const result = computeMatchRatings(rawMatchPlayers);

export const match = MATCH;
export const matchRatings = result.rated;
export const matchExcluded = result.excluded;
export const groupSizes = result.groupSizes;
export const keepers = rawKeepers;
