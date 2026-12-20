import type { PostCard } from "@/sanity/lib/types";
import { resolveCompetitionName, resolveTeamName } from "@/lib/team-names";

export type MatchStatus = "scheduled" | "inProgress" | "finished" | "postponed";

export type MatchDayItem = {
  _id: string;
  providerEventId: string;
  matchDate: string;
  competition: string;
  homeTeam: string;
  awayTeam: string;
  kickoffAt: string;
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
  liveMinute?: string;
  providerUpdatedAt?: string;
  sourceUrl?: string;
  previewPublished?: boolean;
  previewTitle?: string;
  previewChannels?: { channel?: string; commentator?: string }[];
};

export type MatchDayWindow = {
  yesterday: MatchDayItem[];
  today: MatchDayItem[];
  tomorrow: MatchDayItem[];
  dates: { yesterday: string; today: string; tomorrow: string };
};

export function dateInCairo(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const read = (key: string) => parts.find((part) => part.type === key)?.value ?? "";
  return `${read("year")}-${read("month")}-${read("day")}`;
}

export function offsetDate(isoDate: string, offsetDays: number): string {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export function matchDayWindowDates(now = new Date()) {
  const today = dateInCairo(now);
  return { yesterday: offsetDate(today, -1), today, tomorrow: offsetDate(today, 1) };
}

export const matchTimeFormatter = new Intl.DateTimeFormat("ar-EG", {
  timeZone: "Africa/Cairo",
  hour: "numeric",
  minute: "2-digit",
});

/** بيستخدم قاموس الأسماء العربي المنسّق، والنقل الحرفي فقط للأسماء اللي مش في القاموس. */
export function arabicTeamName(name: string, competition?: string): string {
  return resolveTeamName(name, competition);
}

/** اسم المسابقة بالعربي من نفس القاموس. */
export function arabicCompetitionName(name: string): string {
  return resolveCompetitionName(name);
}

export function arabicSlug(name: string): string {
  const arabic = arabicTeamName(name).normalize("NFKC");
  const slug = arabic.replace(/[^\p{Script=Arabic}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  if (slug) return slug;
  return name.normalize("NFKC").replace(/[^\p{Script=Arabic}\p{Script=Latin}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}

/**
 * بيفك ترميز الـ slug اللي بيوصل في الرابط (مرة أو مرتين لو اترمّز مرتين)
 * قبل ما يستخدم في العنوان أو البحث في البيانات.
 */
export function decodeRouteSlug(value: string): string {
  let current = value;
  for (let pass = 0; pass < 2; pass += 1) {
    if (!/%[0-9A-Fa-f]{2}/u.test(current)) break;
    try {
      const decoded = decodeURIComponent(current);
      if (decoded === current) break;
      current = decoded;
    } catch {
      break;
    }
  }
  return current;
}

export function teamPostsBySlug(posts: PostCard[], slugFragment: string) {
  return posts.find((post) => post.slug.toLowerCase().includes(slugFragment.toLowerCase()));
}

export function scoreFromTitle(title: string): { home: string; away: string } | null {
  const match = title.match(/(\d+)\s*[-–]\s*(\d+)/u);
  return match ? { home: match[1], away: match[2] } : null;
}
