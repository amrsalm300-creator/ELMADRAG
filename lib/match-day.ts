import { cacheLife, cacheTag } from "next/cache";
import { client } from "@/sanity/lib/client";
import { isSanityConfigured } from "@/sanity/env";
import type { PostCard } from "@/sanity/lib/types";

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
};

export type MatchDayWindow = {
  yesterday: MatchDayItem[];
  today: MatchDayItem[];
  tomorrow: MatchDayItem[];
  dates: { yesterday: string; today: string; tomorrow: string };
};

export async function getMatchDay(date: string): Promise<MatchDayItem[]> {
  "use cache";
  cacheLife("seconds");
  cacheTag("sanity");
  if (!isSanityConfigured) return [];
  const query = `*[_type == "matchDay" && matchDate == $date] | order(kickoffAt asc) {
    _id, providerEventId, matchDate, competition, homeTeam, awayTeam,
    kickoffAt, status, homeScore, awayScore, liveMinute, providerUpdatedAt, sourceUrl
  }`;
  return (await client.fetch<MatchDayItem[]>(query, { date })) ?? [];
}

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

export const teamNameArabic: Record<string, string> = {
  "AFC Bournemouth": "بورنموث",
  "Arsenal": "أرسنال",
  "Barcelona": "برشلونة",
  "Bayern Munich": "بايرن ميونخ",
  "Brentford": "برينتفورد",
  "Chelsea": "تشيلسي",
  "Crystal Palace": "كريستال بالاس",
  "Coventry City": "كوفنتري",
  "Fulham": "فولهام",
  "Liverpool": "ليفربول",
  "Manchester City": "مانشستر سيتي",
  "Manchester United": "مانشستر يونايتد",
  "Newcastle United": "نيوكاسل",
  "Real Madrid": "ريال مدريد",
  "Tottenham Hotspur": "توتنهام",
  "Juventus": "يوفنتوس",
  "AC Milan": "ميلان",
  "AS Roma": "روما",
  "Inter Milan": "إنتر ميلان",
  "Paris Saint-Germain": "باريس سان جيرمان",
  "Galatasaray": "جالاتا سراي",
  "Al Ahly": "الأهلي",
  "Zamalek": "الزمالك",
  "Al Nassr": "النصر",
  "Santos": "سانتوس",
  "River Plate": "ريفر بليت",
};

export function teamPostsBySlug(posts: PostCard[], slugFragment: string) {
  return posts.find((post) => post.slug.toLowerCase().includes(slugFragment.toLowerCase()));
}

export function scoreFromTitle(title: string): { home: string; away: string } | null {
  const match = title.match(/(\d+)\s*[-–]\s*(\d+)/u);
  return match ? { home: match[1], away: match[2] } : null;
}
