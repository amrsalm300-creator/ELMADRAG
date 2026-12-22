import Link from "next/link";
import { arabicTeamName, matchTimeFormatter, type MatchDayItem } from "@/lib/match-day";
import { Tag } from "./ui";

const dates = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", weekday: "long", day: "numeric", month: "long" });

function channels(match: MatchDayItem) {
  return (match.previewChannels ?? [])
    .map((entry) => (entry.commentator ? `${entry.channel ?? ""} (${entry.commentator})` : entry.channel ?? ""))
    .filter(Boolean)
    .join(" · ");
}

/** كارت لكل مباراة، بنفس لغة كروت أخبار الكرة: إطار، خلفية، عنوان، وسطر بيانات. */
function MatchCard({ match }: { match: MatchDayItem }) {
  const channelText = channels(match);
  return <li className="h-full">
    <Link
      href={`/matches/${encodeURIComponent(match.providerEventId)}`}
      className="group flex h-full flex-col justify-between gap-3 rounded-xl border border-line bg-surface-raised p-3 transition-colors hover:border-lime/60 hover:bg-surface"
    >
      <div className="flex items-start justify-between gap-2">
        {match.competition ? <Tag className="text-[10px]">{match.competition}</Tag> : <span />}
        <span className="shrink-0 whitespace-nowrap text-xs font-bold tabular-nums text-lime">
          {matchTimeFormatter.format(new Date(match.kickoffAt))}
          <span className="text-ink-muted"> · القاهرة</span>
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 text-sm font-bold leading-snug">
        <span className="min-w-0 flex-1 text-start">{arabicTeamName(match.homeTeam)}</span>
        <span className="shrink-0 font-display text-xs text-ink-muted">×</span>
        <span className="min-w-0 flex-1 text-end">{arabicTeamName(match.awayTeam)}</span>
      </div>
      <p className="text-[11px] leading-5 text-ink-muted">
        {channelText ? <>القنوات: {channelText}</> : "القنوات لسه متسجلة للمباراة دي"}
      </p>
    </Link>
  </li>;
}

export function HomeMatchesSection({ today, tomorrow }: { today: MatchDayItem[]; tomorrow: MatchDayItem[] }) {
  const all = [...today, ...tomorrow];
  const upcoming = all.filter((match) => match.status === "scheduled").slice(0, 10);
  const previews = all.filter((match) => match.previewPublished && match.previewTitle).slice(0, 6);
  return <section className="space-y-2 rounded-xl border border-line bg-surface-raised p-3" aria-label="مباريات بمواعيدها والقنوات">
    <div className="flex items-center justify-between gap-2">
      <h2 className="font-display text-xl text-lime">مباريات بمواعيدها والقنوات</h2>
      <Link href="/matches" className="text-xs font-bold text-lime hover:underline">كل المباريات ←</Link>
    </div>
    <p className="text-xs text-ink-muted">{dates.format(new Date())} · التوقيت بتوقيت القاهرة، والقنوات من المعاينات المنشورة.</p>
    {upcoming.length ? <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((match) => <MatchCard key={match._id} match={match} />)}</ul> : <p className="rounded-lg border border-dashed border-line p-3 text-sm">مفيش مباريات قادمة مسجلة دلوقتي.</p>}
    {previews.length > 0 && <div className="space-y-1 rounded-lg border border-line/70 p-2">
      <p className="px-1 text-xs font-bold text-ink-muted">معاينات المباريات</p>
      <ul>
        {previews.map((match) => <li key={`preview-${match._id}`} className="border-b border-line/50 px-1 py-1.5 last:border-0">
          <Link href={`/matches/${encodeURIComponent(match.providerEventId)}/preview`} className="text-sm font-bold text-lime hover:underline">
            {match.previewTitle}
          </Link>
          <span className="text-xs text-ink-muted"> · {arabicTeamName(match.homeTeam)} × {arabicTeamName(match.awayTeam)} · {matchTimeFormatter.format(new Date(match.kickoffAt))}</span>
        </li>)}
      </ul>
    </div>}
  </section>;
}
