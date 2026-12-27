import venueOverrides from "@/content/match-venue-overrides.json";

/*
 * تصحيحات ملاعب يدوية (content/match-venue-overrides.json).
 *
 * مزوّد TheSportsDB بيبعت ملعب فاضي لكل لقاءات الدوري المصري، فالماتش بيطلع
 * من غير مكان. التصحيح بيتطبق في مكانين: في المزامنة قبل الكتابة (فيتخزن في سانيتی)،
 * وفي قراءة المباراة (فالحدث المنظم بياخد الملعب من غير ما ننتظر مزامنة).
 * مابنحطش ملعب من معرفتنا: كل سطر هنا مصدره مذكور في note.
 */
type VenueOverride = { venue?: string; venueCity?: string };
const overrides = venueOverrides as unknown as Record<string, VenueOverride>;

function overrideFor(match: { _id?: string; providerEventId?: string }): VenueOverride | null {
  const keys = [match._id, match.providerEventId].filter((key): key is string => Boolean(key));
  for (const key of keys) {
    const hit = overrides[key];
    if (hit?.venue) return hit;
  }
  return null;
}

/** بيرجّع المباراة بملعبها المصحّح لو ليها تصحيح، وإلا زي ما هي. */
export function withVenueOverride<T extends { _id?: string; providerEventId?: string; venue?: string; venueCity?: string }>(match: T): T {
  const override = overrideFor(match);
  if (!override?.venue) return match;
  return {
    ...match,
    venue: override.venue,
    venueCity: override.venueCity ?? match.venueCity,
  };
}
