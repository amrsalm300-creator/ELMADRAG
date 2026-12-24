import { arabicTeamName, matchTimeFormatter, type MatchDayItem } from "@/lib/match-day";
import { urlFor } from "@/sanity/lib/image";
import { filterByKind } from "@/lib/taxonomy";
import type { PostCard } from "@/sanity/lib/types";
import { NewsTicker, type TickerItem } from "./NewsTicker";
import { postTickerItem } from "./HomeSections";

/**
 * البث بيتخزن شكلين: كائن {channel, commentator} زي ما الـschema بيقول،
 * وساعات نص لوحده زي "أون سبورت". الاتنين بيتقروا هنا، وأي شكل تالت بيتساب.
 */
type PreviewChannel = { channel?: unknown; commentator?: unknown } | string | null | undefined;

function channelLabel(entry: PreviewChannel): string {
  if (!entry) return "";
  if (typeof entry === "string") return entry.trim();
  if (typeof entry !== "object") return "";
  const channel = typeof entry.channel === "string" ? entry.channel.trim() : "";
  const commentator = typeof entry.commentator === "string" ? entry.commentator.trim() : "";
  if (channel && commentator) return `${channel} (${commentator})`;
  return channel || commentator;
}

function channels(match: MatchDayItem) {
  const list = Array.isArray(match.previewChannels) ? (match.previewChannels as unknown as PreviewChannel[]) : [];
  return list.map(channelLabel).filter(Boolean).join(" · ");
}

/** الموعد ممكن يوصل ناقص أو مش تاريخ صالح؛ بنسيب السطر من غيره بدل ما القسم كله يقع. */
function kickoffLabel(kickoffAt: unknown): string | null {
  if (typeof kickoffAt !== "string" || !kickoffAt.trim()) return null;
  const date = new Date(kickoffAt);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return matchTimeFormatter.format(date);
  } catch {
    return null;
  }
}

function teamLabel(name: unknown): string {
  if (typeof name !== "string" || !name.trim()) return "";
  try {
    return arabicTeamName(name);
  } catch {
    return name;
  }
}

function previewImage(match: MatchDayItem): string | undefined {
  try {
    return match.previewImage?.asset ? urlFor(match.previewImage).width(640).height(360).url() : undefined;
  } catch {
    return undefined;
  }
}

function fixtureItem(match: MatchDayItem): TickerItem | null {
  const home = teamLabel(match.homeTeam);
  const away = teamLabel(match.awayTeam);
  // مباراة من غير فريقين مش بتتعرض: السطر بيبقى بلا معنى.
  if (!home || !away) return null;
  const channelText = channels(match);
  const previewTitle = match.previewPublished ? match.previewTitle : undefined;
  const time = kickoffLabel(match.kickoffAt);
  return {
    key: `match-${match._id}`,
    href: `/matches/${encodeURIComponent(match.providerEventId ?? "")}${previewTitle ? "/preview" : ""}`,
    title: previewTitle ?? `${home} × ${away}`,
    image: previewImage(match),
    imageAlt: match.previewImageAlt,
    label: match.competition,
    meta: `${time ?? "الموعد لسه مش معلن"} بتوقيت القاهرة${channelText ? ` · ${channelText}` : ""}`,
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
 *
 * أي سجل غلط في مباراة واحدة مايقدرش يوقّع الصفحة: الحساب كله جوه try،
 * ولو حصل خطأ القسم بيتشال بدل ما الصفحة كلها تبقى صفحة خطأ.
 */
export function HomeMatchesSection({ today, tomorrow, posts }: { today: MatchDayItem[]; tomorrow: MatchDayItem[]; posts: PostCard[] }) {
  let items: TickerItem[] = [];
  try {
    const articles = filterByKind(posts, { section: "football", type: "matches" }).slice(0, 10).map(postTickerItem);
    const fixtures = [...(today ?? []), ...(tomorrow ?? [])]
      .filter((match) => match.status === "scheduled")
      .slice(0, 12)
      .map((match) => {
        try {
          return fixtureItem(match);
        } catch {
          return null;
        }
      })
      .filter((item): item is TickerItem => item !== null);
    items = [...articles, ...fixtures];
  } catch {
    items = [];
  }

  if (items.length === 0) return null;

  return <NewsTicker title="مواعيد المباريات" href="/matches" items={items} empty="مفيش مباريات قادمة مسجلة دلوقتي." />;
}
