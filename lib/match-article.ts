import type { MatchDayItem } from "@/sanity/lib/types";
import { arabicTeamName, dateInCairo, matchTimeFormatter } from "@/lib/match-day";
import { normalizeKey } from "@/lib/team-names";

/*
 * مقالات مواعيد المباريات: «موعد مباراة [فريق] و[فريق] والقنوات الناقلة».
 *
 * المقال بيتكتب في سانيتی ومالوش حقل بيربطه بالمباراة، فبنربطه من البيانات نفسها:
 * عنوان المقال فيه اسمين الفريقين بالعربي، والمباراة في سانيتی فيها نفس الفريقين
 * بالإنجليزي + التاريخ + الملعب + القنوات. الدالة هنا بتختار المباراة الصح
 * من مجموعة مباريات حوالين تاريخ النشر، وبعدها كل حاجة تانية (الموعد، الملعب،
 * القناة، بيانات SportsEvent) بتتولّد من المباراة مش من نص المقال.
 */

/** «موعد مباراة» أو «موعد لقاء»، بعد التطبيع (ة بتبقى ه). */
const MATCH_TITLE = /موعد\s+(?:مباراه|لقاء)/u;

/** الهامش حوالين تاريخ النشر: المقال بيتنشر يوم المباراة أو قبله بيوم. */
const DATE_WINDOW_DAYS = 2;

export function isMatchArticleTitle(title: string | undefined): boolean {
  return MATCH_TITLE.test(normalizeKey(title ?? ""));
}

function tokensOf(value: string): string[] {
  return normalizeKey(value)
    .split(" ")
    .map((token) => (token.startsWith("و") && token.length > 3 ? token.slice(1) : token))
    .filter(Boolean);
}

function poolOf(value: string): Set<string> {
  return new Set(tokensOf(value.replace(/-/gu, " ")));
}

/** هل اسم الفريق موجود في نص؟ بيتقبل اختلاف الصيغة: «كوفنتري» جوه «كوفنتري سيتي». */
function teamAppears(team: string, competition: string, pool: Set<string>): boolean {
  const names = [arabicTeamName(team, competition), team];
  const candidates = names.flatMap(tokensOf).filter((token) => token.length >= 3);
  for (const token of candidates) {
    if (pool.has(token)) return true;
    for (const word of pool) {
      if (word.length < 4) continue;
      if (word.startsWith(token) || token.startsWith(word)) return true;
    }
  }
  return false;
}

function dayGap(a: string, b: string): number {
  const first = Date.parse(`${a}T00:00:00Z`);
  const second = Date.parse(`${b}T00:00:00Z`);
  if (Number.isNaN(first) || Number.isNaN(second)) return Number.MAX_SAFE_INTEGER;
  return Math.abs(first - second) / 86_400_000;
}

/**
 * بتختار المباراة اللي المقال بيتكلم عنها.
 * العنوان هو الدليل الأول (اسمين الفريقين)، والـslug الإنجليزي احتياطي،
 * ولو أكتر من مباراة طلعت، الأقرب لتاريخ النشر بتفوز.
 */
export function matchForArticle(
  post: { title?: string; slug?: string; publishedAt?: string },
  candidates: MatchDayItem[],
): MatchDayItem | null {
  if (candidates.length === 0) return null;
  const titlePool = poolOf(post.title ?? "");
  const slugPool = poolOf(post.slug ?? "");
  const postDate = post.publishedAt ? dateInCairo(new Date(post.publishedAt)) : null;

  let best: { match: MatchDayItem; score: number; gap: number } | null = null;
  for (const match of candidates) {
    const inTitle =
      teamAppears(match.homeTeam, match.competition, titlePool) && teamAppears(match.awayTeam, match.competition, titlePool);
    const inSlug =
      teamAppears(match.homeTeam, match.competition, slugPool) && teamAppears(match.awayTeam, match.competition, slugPool);
    const score = inTitle ? 2 : inSlug ? 1 : 0;
    if (score === 0) continue;
    const gap = postDate ? dayGap(postDate, match.matchDate) : 0;
    if (!best || score > best.score || (score === best.score && gap < best.gap)) {
      best = { match, score, gap };
    }
  }
  return best?.match ?? null;
}

/** نافذة التواريخ اللي بندور فيها على المباراة حوالين يوم نشر المقال. */
export function matchWindowForDate(date: string): { start: string; end: string } {
  const shift = (offset: number) => {
    const value = new Date(`${date}T00:00:00.000Z`);
    value.setUTCDate(value.getUTCDate() + offset);
    return value.toISOString().slice(0, 10);
  };
  return { start: shift(-DATE_WINDOW_DAYS), end: shift(DATE_WINDOW_DAYS) };
}

/**
 * الموعد بصيغة ISO فيها فرق توقيت القاهرة الحقيقي (+02:00 شتاءً و+03:00 صيفًا).
 * جوجل بيقرا startDate بالفرق ده، فمابنكتبهاش UTC ولا بنفترض الفرق.
 */
export function cairoIso(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  const wallClock = Date.UTC(
    Number(read("year")),
    Number(read("month")) - 1,
    Number(read("day")),
    Number(read("hour")),
    Number(read("minute")),
    Number(read("second")),
  );
  const offsetMinutes = Math.round((wallClock - date.getTime()) / 60_000);
  const sign = offsetMinutes < 0 ? "-" : "+";
  const absolute = Math.abs(offsetMinutes);
  const offset = `${sign}${String(Math.floor(absolute / 60)).padStart(2, "0")}:${String(absolute % 60).padStart(2, "0")}`;
  return `${read("year")}-${read("month")}-${read("day")}T${read("hour")}:${read("minute")}:${read("second")}${offset}`;
}

const kickoffDay = new Intl.DateTimeFormat("ar-EG", {
  timeZone: "Africa/Cairo",
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** «الأحد ٢٧ ديسمبر ٨:٠٠ م بتوقيت القاهرة». */
export function kickoffLabel(match: { kickoffAt: string }): string {
  const date = new Date(match.kickoffAt);
  return `${kickoffDay.format(date)} ${matchTimeFormatter.format(date)} بتوقيت القاهرة`;
}

/** القنوات الناقلة من بيانات المباراة نفسها. */
export function matchChannels(match: MatchDayItem): string | null {
  const channels = (match.previewChannels ?? [])
    .map((entry) => entry.channel?.trim())
    .filter((channel): channel is string => Boolean(channel));
  if (channels.length === 0) return null;
  return [...new Set(channels)].join(" و");
}

/**
 * لو المباراة مش متسجل عليها قنوات، بناخد القناة من مقدمة المقال اللي كتبها المحرر
 * («... على beIN Sports 1»). مابنخترعش قناة من عندنا، ومابناخدش أي حاجة بعد «على»
 * على إنها قناة: «على أولد ترافورد» ملعب مش قناة، فبنقبل بس اللي شكله قناة.
 */
const BROADCASTER = /(?:be\s*in|bein|ssc|mbc|starz|شاهد|سبورت|sport|قناه|قناة|\bhd\b|دبي|أبوظبي|abu ?dhabi|ad sport|نايل|اون|أون|on sport|time sport|dmc)/iu;
const NOT_A_CHANNEL = /(?:ملعب|استاد|ستاد|arena|stadium|park|قاعه|صاله)/iu;

export function channelFromExcerpt(excerpt?: string): string | null {
  if (!excerpt) return null;
  const found = [...excerpt.matchAll(/(?:^|[\s،,])(?:على|via)\s+([^،.\n؛;]+)/gu)].map((match) => match[1].trim());
  // من الآخر للأول: آخر ذكر للقناة هو اللي بيكمل الجملة، وأول «على» غالبًا الملعب.
  for (const value of found.reverse()) {
    const clean = value.replace(/\s+/gu, " ").trim();
    // اسم قناة مش جملة: أي حاجة طويلة دي غالبًا باقي سطر من المقدمة، فبنسيبها.
    if (clean.length > 40) continue;
    if (BROADCASTER.test(clean) && !NOT_A_CHANNEL.test(clean)) return clean;
  }
  return null;
}

export function channelFor(match: MatchDayItem, excerpt?: string): string | null {
  return matchChannels(match) ?? channelFromExcerpt(excerpt);
}

/**
 * وصف الميتا لصفحة المقال: الموعد الحقيقي من بيانات المباراة + القناة.
 * الموعد والقناة في الأول عشان لو الوصف اتقص عند ١٦٠ حرف يفضلوا موجودين.
 */
export function matchArticleDescription(match: MatchDayItem, excerpt?: string): string {
  const channel = channelFor(match, excerpt);
  const head = `موعد مباراة ${match.homeTeam} و${match.awayTeam} في ${match.competition}: ${kickoffLabel(match)}`;
  return channel ? `${head}، على ${channel}.` : `${head}.`;
}

/** slug إنجليزي فيه اسمين الفريقين والتاريخ: «coventry-city-chelsea-2026-12-27». */
export function matchArticleSlug(homeTeam: string, awayTeam: string, matchDate: string): string {
  const clean = (value: string) =>
    value
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/gu, "-")
      .replace(/^-+|-+$/gu, "");
  const home = clean(homeTeam) || "home";
  const away = clean(awayTeam) || "away";
  return `${home}-${away}-${matchDate}`;
}
