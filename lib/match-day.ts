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

const arabicLetterNames: Record<string, string> = {
  A: "إيه", B: "بي", C: "سي", D: "دي", E: "إي", F: "إف", G: "جي", H: "إتش", I: "آي", J: "جاي",
  K: "كي", L: "إل", M: "إم", N: "إن", O: "أو", P: "بي", Q: "كيو", R: "آر", S: "إس", T: "تي",
  U: "يو", V: "في", W: "دبليو", X: "إكس", Y: "واي", Z: "زد",
};

const arabicLetters: Record<string, string> = {
  a: "ا", b: "ب", c: "ك", d: "د", e: "ي", f: "ف", g: "ج", h: "ه", i: "ي", j: "ج", k: "ك",
  l: "ل", m: "م", n: "ن", o: "و", p: "ب", q: "ك", r: "ر", s: "س", t: "ت", u: "و", v: "ف",
  w: "و", x: "كس", y: "ي", z: "ز",
};

const arabicDigraphs: [string, string][] = [
  ["tch", "تش"], ["sch", "ش"], ["tion", "شن"], ["sion", "جن"], ["sh", "ش"], ["ch", "تش"],
  ["th", "ث"], ["kh", "خ"], ["gh", "غ"], ["ph", "ف"], ["qu", "ك"], ["ck", "ك"],
  ["ng", "نغ"], ["ee", "ي"], ["oo", "و"], ["ou", "او"], ["ow", "او"], ["ai", "اي"],
  ["ay", "اي"], ["ea", "ي"], ["ie", "ي"], ["oa", "و"], ["oi", "وي"], ["oy", "وي"],
  ["au", "او"], ["aw", "او"], ["wr", "ر"], ["wh", "و"], ["ps", "بس"],
];

const arabicDigits: Record<string, string> = { "0": "٠", "1": "١", "2": "٢", "3": "٣", "4": "٤", "5": "٥", "6": "٦", "7": "٧", "8": "٨", "9": "٩" };

function transliterateLatinRun(value: string): string {
  const normalized = value
    .replace(/[Ææ]/g, "ae").replace(/[Œœ]/g, "oe").replace(/[Øø]/g, "o").replace(/[Łł]/g, "l")
    .replace(/[ĐđÐð]/g, "d").replace(/[Þþ]/g, "th").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/\p{M}/gu, "");

  if (/^[A-Z]{2,5}$/.test(value)) return [...value].map((letter) => arabicLetterNames[letter]).join(" ");

  const word = normalized.toLowerCase();
  let result = "";
  for (let index = 0; index < word.length;) {
    const digraph = arabicDigraphs.find(([latin]) => word.startsWith(latin, index));
    if (digraph) {
      result += digraph[1];
      index += digraph[0].length;
      continue;
    }
    const character = word[index];
    if (character === "c" && /[eiy]/.test(word[index + 1] ?? "")) result += "س";
    else if (character === "g" && /[eiy]/.test(word[index + 1] ?? "")) result += "ج";
    else result += arabicLetters[character] ?? character;
    index += 1;
  }
  return result.replace(/\p{Script=Latin}/gu, (character) => arabicLetters[character.toLowerCase()] ?? "ي");
}

/** Converts every Latin-script run in incoming team data to Arabic at the data boundary. */
export function arabicTeamName(name: string): string {
  return name
    .replace(/\p{Script=Latin}+/gu, transliterateLatinRun)
    .replace(/[0-9]/g, (digit) => arabicDigits[digit])
    .replace(/\p{Script=Latin}/gu, (character) => arabicLetters[character.toLowerCase()] ?? "ي");
}

export function arabicSlug(name: string): string {
  return arabicTeamName(name).normalize("NFKC").replace(/[^\p{Script=Arabic}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}

export function teamPostsBySlug(posts: PostCard[], slugFragment: string) {
  return posts.find((post) => post.slug.toLowerCase().includes(slugFragment.toLowerCase()));
}

export function scoreFromTitle(title: string): { home: string; away: string } | null {
  const match = title.match(/(\d+)\s*[-–]\s*(\d+)/u);
  return match ? { home: match[1], away: match[2] } : null;
}
