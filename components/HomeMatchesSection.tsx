import { arabicTeamName, matchTimeFormatter, type MatchDayItem } from "@/lib/match-day";
import { urlFor } from "@/sanity/lib/image";
import { filterByKind } from "@/lib/taxonomy";
import type { PostCard } from "@/sanity/lib/types";
import { NewsTicker, type TickerItem } from "./NewsTicker";
import { postTickerItem } from "./HomeSections";

function channels(match: MatchDayItem) {
  return (match.previewChannels ?? [])
    .map((entry) => (entry.commentator ? `${entry.channel ?? ""} (${entry.commentator})` : entry.channel ?? ""))
    .filter(Boolean)
    .join(" · ");
}

function fixtureItem(match: MatchDayItem): TickerItem {
  const home = arabicTeamName(match.homeTeam);
  const away = arabicTeamName(match.awayTeam);
  const channelText = channels(match);
  const previewTitle = match.previewPublished ? match.previewTitle : undefined;
  return {
    key: `match-${match._id}`,
    href: `/matches/${encodeURIComponent(match.providerEventId)}${previewTitle ? "/preview" : ""}`,
    title: previewTitle ?? `${home} × ${away}`,
    image: match.previewImage?.asset ? urlFor(match.previewImage).width(640).height(360).url() : undefined,
    imageAlt: match.previewImageAlt,
    label: match.competition,
    meta: `${matchTimeFormatter.format(new Date(match.kickoffAt))} بتوقيت القاهرة${channelText ? ` · ${channelText}` : ""}`,
    placeholder: (
      <span className="flex flex-col items-center gap-1">
        <span>{home}</span>
        <span className="text-sm text-lime">×</span>
        <span>{away}</span>
      </span>
    ),
  };
}

/**
 * مواعيد المباريات: شريط متحرك فيه مقالات "مواعيد المباريات" بصورها البارزة،
 * وبعدها مباريات اليوم وبكرة اللي لسه ما بدأتش (بصورة المعاينة لو موجودة).
 */
export function HomeMatchesSection({ today, tomorrow, posts }: { today: MatchDayItem[]; tomorrow: MatchDayItem[]; posts: PostCard[] }) {
  const articles = filterByKind(posts, { section: "football", type: "matches" }).slice(0, 10).map(postTickerItem);
  const fixtures = [...today, ...tomorrow].filter((match) => match.status === "scheduled").slice(0, 12).map(fixtureItem);
  return (
    <NewsTicker
      title="مواعيد المباريات"
      href="/matches"
      items={[...articles, ...fixtures]}
      empty="مفيش مباريات قادمة مسجلة دلوقتي."
    />
  );
}
