import { client } from "@/sanity/lib/client";
import { isSanityConfigured } from "@/sanity/env";
import { arabicSlug, decodeRouteSlug } from "@/lib/match-day";
import { BIG_TEAMS } from "@/lib/taxonomy";
import { leagueDefs } from "@/lib/leagues";

/*
 * قوايم بكل الروابط الموجودة فعلًا (مقالات، لاعيبة، فرق، مباريات، تصنيفات) من Sanity،
 * محفوظة في الذاكرة كام دقيقة. الـ Proxy بيستخدمها علشان يرجّع 404 حقيقي للرابط الغلط
 * قبل ما الصفحة تبدأ تتبعت (بعد ما الصفحة تبدأ الحالة بتفضل 200).
 */

const KNOWN_ROUTES_QUERY = `{
  "posts": *[_type == "post" && defined(slug.current) && publishedAt <= now()].slug.current,
  "categories": *[_type == "category" && defined(slug.current)].slug.current,
  "players": array::unique(*[_type == "playerMatch" && defined(playerId)].playerId),
  "playerTeams": array::unique(*[_type == "playerMatch" && defined(team)].team),
  "ratingClubs": array::unique(*[_type == "playerRating" && defined(club)].club),
  "ratingSlugs": *[_type == "playerRating" && defined(slug.current)].slug.current,
  "matches": *[_type == "matchDay" && defined(providerEventId)]{ "id": providerEventId, homeTeam, awayTeam, "preview": previewPublished == true && defined(previewTitle) }
}`;

type RawRoutes = {
  posts: string[];
  categories: string[];
  players: string[];
  playerTeams: string[];
  ratingClubs: string[];
  ratingSlugs: string[];
  matches: { id: string; homeTeam?: string; awayTeam?: string; preview: boolean }[];
};

type KnownRoutes = {
  posts: Set<string>;
  categories: Set<string>;
  players: Set<string>;
  teams: Set<string>;
  matches: Set<string>;
  previews: Set<string>;
};

const FRESH_MS = 5 * 60 * 1000;
/** لو الرابط مش في القايمة والقايمة أقدم من كده، بنجددها مرة قبل ما نقول 404 (علشان المقال اللي لسه نازل). */
const RECHECK_MS = 30 * 1000;

let cached: { at: number; routes: KnownRoutes } | null = null;
let pending: Promise<KnownRoutes | null> | null = null;

function build(raw: RawRoutes): KnownRoutes {
  const teams = new Set<string>();
  const addTeam = (name?: string) => {
    if (!name) return;
    const slug = arabicSlug(name);
    if (slug) teams.add(slug);
  };
  for (const name of raw.playerTeams ?? []) addTeam(name);
  for (const name of raw.ratingClubs ?? []) addTeam(name);
  for (const match of raw.matches ?? []) {
    addTeam(match.homeTeam);
    addTeam(match.awayTeam);
  }
  for (const team of BIG_TEAMS) {
    addTeam(team.title);
    for (const alias of team.aliases ?? []) addTeam(alias);
  }
  return {
    posts: new Set(raw.posts ?? []),
    categories: new Set(raw.categories ?? []),
    players: new Set([...(raw.players ?? []), ...(raw.ratingSlugs ?? [])]),
    teams,
    matches: new Set((raw.matches ?? []).map((match) => match.id)),
    previews: new Set((raw.matches ?? []).filter((match) => match.preview).map((match) => match.id)),
  };
}

async function load(): Promise<KnownRoutes | null> {
  if (!isSanityConfigured) return null;
  pending ??= client
    .fetch<RawRoutes>(KNOWN_ROUTES_QUERY, {}, { cache: "no-store" })
    .then((raw) => {
      const routes = build(raw);
      cached = { at: Date.now(), routes };
      return routes;
    })
    .catch(() => null)
    .finally(() => {
      pending = null;
    });
  return pending;
}

async function routes(): Promise<KnownRoutes | null> {
  if (cached && Date.now() - cached.at < FRESH_MS) return cached.routes;
  return (await load()) ?? cached?.routes ?? null;
}

type Check = (routes: KnownRoutes, slug: string) => boolean;

/** المسارات اللي بنتأكد منها، وكل واحد بيدور في أنهي قايمة. */
const CHECKS: [RegExp, Check][] = [
  [/^\/articles\/([^/]+)\/?$/u, (r, slug) => slug === "tomorrow-matches" || r.posts.has(slug)],
  [/^\/players\/([^/]+)\/?$/u, (r, slug) => r.players.has(slug)],
  [/^\/teams\/([^/]+)\/?$/u, (r, slug) => r.teams.has(slug)],
  [/^\/matches\/([^/]+)\/?$/u, (r, slug) => r.matches.has(slug)],
  [/^\/matches\/([^/]+)\/preview\/?$/u, (r, slug) => r.previews.has(slug)],
  [/^\/category\/([^/]+)\/?$/u, (r, slug) => r.categories.has(slug)],
  [/^\/leagues\/([^/]+)\/?$/u, (_r, slug) => leagueDefs.some((league) => league.slug === slug)],
];

/**
 * true لو الرابط موجود أو مش من النوع اللي بنفحصه، و false لو متأكدين إنه مش موجود.
 * لو Sanity مش متاحة بنعدّي الطلب عادي، الأحسن من إننا نقفل صفحات سليمة.
 */
export async function routeExists(pathname: string): Promise<boolean> {
  for (const [pattern, check] of CHECKS) {
    const match = pattern.exec(pathname);
    if (!match) continue;
    const slug = decodeRouteSlug(match[1]);
    if (pattern.source.startsWith("^\\/leagues")) return check({} as KnownRoutes, slug);
    const known = await routes();
    if (!known) return true;
    if (check(known, slug)) return true;
    if (cached && Date.now() - cached.at > RECHECK_MS) {
      const fresh = await load();
      if (fresh) return check(fresh, slug);
    }
    return false;
  }
  return true;
}
