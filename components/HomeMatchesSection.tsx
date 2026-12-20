import Link from "next/link";
import { arabicTeamName, matchTimeFormatter, type MatchDayItem } from "@/lib/match-day";

const dates = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", weekday: "long", day: "numeric", month: "long" });

function channels(match: MatchDayItem) {
  return (match.previewChannels ?? [])
    .map((entry) => (entry.commentator ? `${entry.channel ?? ""} (${entry.commentator})` : entry.channel ?? ""))
    .filter(Boolean)
    .join(" · ");
}

function Row({ match }: { match: MatchDayItem }) {
  const channelText = channels(match);
  return <li className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 px-3 py-2 last:border-0">
    <Link href={`/matches/${encodeURIComponent(match.providerEventId)}`} className="text-sm font-bold text-ink hover:text-lime">
      {arabicTeamName(match.homeTeam)} × {arabicTeamName(match.awayTeam)}
    </Link>
    <span className="text-xs text-ink-muted">
      {matchTimeFormatter.format(new Date(match.kickoffAt))} · القاهرة
      {channelText ? ` · ${channelText}` : ""}
    </span>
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
    {upcoming.length ? <ul className="rounded-lg border border-line/70">{upcoming.map((match) => <Row key={match._id} match={match} />)}</ul> : <p className="rounded-lg border border-dashed border-line p-3 text-sm">مفيش مباريات قادمة مسجلة دلوقتي.</p>}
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
