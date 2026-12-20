import { rawForwards } from "./raw";
import { computeRatings } from "./score";

// التقييم بيتحسب وقت البيلد من الأرقام الخام، مش مكتوب بإيد.
const result = computeRatings(rawForwards);

export const ratings = result.rated;
export const excludedCount = result.excluded;
