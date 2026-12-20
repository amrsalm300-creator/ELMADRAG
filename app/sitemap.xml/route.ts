import { arabicSlug } from "@/lib/match-day";
import { getSitemapData } from "@/sanity/lib/fetch";

import { SITE_URL } from "@/lib/site";

const BASE = SITE_URL;

function url(path: string, lastmod?: string, priority = "0.6", changefreq = "daily") {
  const entry = [`<loc>${BASE}${path}</loc>`, `<changefreq>${changefreq}</changefreq>`, `<priority>${priority}</priority>`];
  if (lastmod) entry.push(`<lastmod>${lastmod}</lastmod>`);
  return `<url>${entry.join("")}</url>`;
}

export async function GET() {
  const data = await getSitemapData();
  const staticPaths: [string, string][] = [
    ["/", "1.0"],
    ["/articles", "0.9"],
    ["/analysis", "0.9"],
    ["/transfers", "0.9"],
    ["/matches", "0.9"],
    ["/leagues", "0.8"],
    ["/ratings", "0.8"],
    ["/ratings/players", "0.7"],
    ["/ratings/players/directory", "0.6"],
    ["/ratings/teams", "0.7"],
    ["/ratings/method", "0.5"],
    ["/statistics", "0.5"],
    ["/other-sports", "0.6"],
    ["/about", "0.4"],
    ["/contact", "0.4"],
    ["/privacy", "0.3"],
    ["/terms", "0.3"],
  ];

  const entries = staticPaths.map(([path, priority]) => url(path, undefined, priority, path === "/" ? "hourly" : "daily"));
  for (const post of data.posts) entries.push(url(`/articles/${encodeURIComponent(post.slug)}`, post._updatedAt.slice(0, 10), "0.7"));
  for (const category of data.categories) entries.push(url(`/category/${encodeURIComponent(category.slug)}`, undefined, "0.5", "weekly"));
  for (const team of data.teams) {
    const slug = arabicSlug(team ?? "");
    if (slug) entries.push(url(`/teams/${encodeURIComponent(slug)}`, undefined, "0.5", "weekly"));
  }
  for (const playerId of data.players) if (playerId) entries.push(url(`/players/${encodeURIComponent(playerId)}?season=2026-2027`, undefined, "0.4", "weekly"));
  for (const matchId of data.matches) if (matchId) entries.push(url(`/matches/${encodeURIComponent(matchId)}`, undefined, "0.4", "daily"));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join("")}</urlset>`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=3600" } });
}
