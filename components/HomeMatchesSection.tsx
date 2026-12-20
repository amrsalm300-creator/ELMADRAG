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
  const upcoming = [...today, ...tomorrow].filter((match) => match.status === "scheduled").slice(0, 10);
  return <section className="space-y-2 rounded-xl border border-line bg-surface-raised p-3" aria-label="مباريات بمواعيدها والقنوات">
    <div className="flex items-center justify-between gap-2">
      <h2 className="font-display text-xl text-lime">مباريات بمواعيدها والقنوات</h2>
      <Link href="/matches" className="text-xs font-bold text-lime hover:underline">كل المباريات ←</Link>
    </div>
    <p className="text-xs text-ink-muted">{dates.format(new Date())} · التوقيت بتوقيت القاهرة، والقنوات من المعاينات المنشورة.</p>
    {upcoming.length ? <ul className="rounded-lg border border-line/70">{upcoming.map((match) => <Row key={match._id} match={match} />)}</ul> : <p className="rounded-lg border border-dashed border-line p-3 text-sm">مفيش مباريات قادمة مسجلة دلوقتي.</p>}
  </section>;
}
