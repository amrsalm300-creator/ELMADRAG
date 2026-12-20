#!/usr/bin/env node
/**
 * بينقل مقالات "موعد مباراة … والقنوات الناقلة" من نوع post إلى حقول المعاينة على matchDay،
 * وبينشر المعاينة، وبيشيل المقال من قوائم المقالات (بيتصفّر publishedAt بدل الحذف).
 * مفيش حذف: كل خطوة قابلة للرجوع.
 */
import { readFileSync } from "node:fs";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "rbs7if6x";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const apiVersion = process.env.SANITY_API_VERSION ?? "2026-12-01";
const token = process.env.SANITY_API_TOKEN ?? (process.env.SANITY_API_TOKEN_FILE ? readFileSync(process.env.SANITY_API_TOKEN_FILE, "utf8").trim() : "");
const dryRun = process.argv.includes("--dry-run");
if (!dryRun && !token) {
  console.error("Set SANITY_API_TOKEN_FILE before a write.");
  process.exit(2);
}

/** slug المقال → معرّف المباراة، متأكد من قائمة matchDay لنفس اليوم. */
const MAP = {
  "ahly-raja-preview-2026-12-20": "401932099",
  "arsenal-man-united-preview-2026-12-20": "401879204",
  "atalanta-napoli-preview-2026-12-20": "401874777",
  "athletic-betis-preview-2026-12-21": "401882765",
  "besiktas-rizespor-preview-2026-12-20": "401888215",
  "chelsea-aston-villa-preview-2026-12-21": "401879202",
  "deportivo-real-madrid-preview-2026-12-20": "401882763",
  "freiburg-stuttgart-preview-2026-12-20": "401884697",
};

async function query(q) {
  const url = `https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}?query=${encodeURIComponent(q)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`query ${response.status}`);
  return (await response.json()).result;
}

async function mutate(mutations) {
  const response = await fetch(`https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ mutations }),
  });
  if (!response.ok) throw new Error(`mutate ${response.status}: ${(await response.text()).slice(0, 200)}`);
  return response.json();
}

const spans = (node, out = []) => {
  if (Array.isArray(node)) { node.forEach((item) => spans(item, out)); return out; }
  if (node && typeof node === "object") {
    if (node._type === "span" && node.text) out.push(node.text);
    Object.values(node).forEach((value) => spans(value, out));
  }
  return out;
};

function channelsFrom(body) {
  const blocks = (body ?? []).map((block) => spans(block).join(" ").trim()).filter(Boolean);
  const index = blocks.findIndex((text) => /القنوات الناقلة/.test(text));
  const candidate = index >= 0 ? blocks[index + 1] ?? "" : "";
  if (!candidate) return [];
  const patterns = [/beIN(?:\s+(?:Sports?|SPORTS))?(?:\s+\d+)?(?:\s+HD)?/gi, /SSC(?:\s+\d+)?(?:\s+HD)?/gi, /MBC(?:\s+\w+)?/gi, /تطبيق\s+شاهد/gi, /شاهد\s+VIP/gi];
  const found = [...new Set(patterns.flatMap((pattern) => candidate.match(pattern) ?? []).map((value) => value.replace(/\s+/g, " ").trim()))];
  const brands = found.filter((value) => !found.some((other) => other !== value && other.toLowerCase().startsWith(value.toLowerCase())));
  const commentator = candidate.split("تعليق")[1]?.split(/[.،]/)[0]?.trim();
  return brands.map((brand) => ({ channel: brand.trim(), ...(commentator ? { commentator } : {}) }));
}

const posts = await query(`*[_type=="post" && title match "*موعد مباراة*"]{_id,title,body,mainImage,"slug":slug.current}`);
const results = [];
for (const post of posts) {
  const matchId = MAP[post.slug];
  if (!matchId) { results.push({ slug: post.slug, status: "no fixture mapping" }); continue; }
  const fixture = await query(`*[_type=="matchDay" && providerEventId=="${matchId}"][0]{_id,homeTeam,awayTeam,matchDate}`);
  if (!fixture) { results.push({ slug: post.slug, status: "fixture missing" }); continue; }
  const channels = channelsFrom(post.body);
  const set = {
    previewTitle: post.title,
    previewBody: post.body ?? [],
    ...(post.mainImage ? { previewImage: post.mainImage, previewImageAlt: post.mainImage.alt ?? "" } : {}),
    previewChannels: channels.map((entry, index) => ({ _type: "previewChannel", _key: `c${index + 1}`, ...entry })),
    previewPublished: true,
  };
  results.push({ slug: post.slug, fixture: `${fixture.homeTeam} x ${fixture.awayTeam}`, matchId, channels: channels.map((entry) => entry.channel), status: dryRun ? "dry-run" : "written" });
  if (dryRun) continue;
  await mutate([
    { patch: { id: fixture._id, set } },
    { patch: { id: post._id, set: { publishedAt: null } } },
  ]);
}
console.log(JSON.stringify({ mode: dryRun ? "dry-run" : "written", results }, null, 1));
