export type MatchStatus =
  | { kind: "live"; minute: number }
  | { kind: "finished" }
  | { kind: "upcoming"; kickoff: string };

export type Match = {
  id: string;
  competition: string;
  home: string;
  away: string;
  homeScore?: number;
  awayScore?: number;
  status: MatchStatus;
};

const ar = new Intl.NumberFormat("ar-EG");

function StatusBadge({ status }: { status: MatchStatus }) {
  if (status.kind === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-sunken px-2.5 py-0.5 text-xs font-semibold text-ink">
        <span className="size-2 rounded-full bg-live motion-safe:animate-pulse" aria-hidden="true" />
        مباشر · {ar.format(status.minute)}&apos;
      </span>
    );
  }
  if (status.kind === "finished") {
    return <span className="text-xs font-semibold text-pitch">انتهى</span>;
  }
  return <span className="text-xs font-semibold text-ink-muted">{status.kickoff}</span>;
}

function TeamBadge({ name }: { name: string }) {
  return (
    <span
      className="grid size-7 place-items-center rounded-full border border-line bg-surface-sunken text-xs font-semibold text-ink-muted"
      aria-hidden="true"
    >
      {name.trim().split(/\s+/).pop()?.charAt(0)}
    </span>
  );
}

export function MatchCard({ match }: { match: Match }) {
  const { status } = match;
  const hasScore = status.kind !== "upcoming";
  const scoreColor = status.kind === "live" ? "text-floodlight-ink" : "text-ink";

  return (
    <article className="rounded-lg border border-line bg-surface-raised p-4">
      <header className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink-muted">{match.competition}</span>
        <StatusBadge status={status} />
      </header>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex items-center gap-2">
          <TeamBadge name={match.home} />
          <span className="truncate font-semibold">{match.home}</span>
        </div>

        <div className={`font-display text-4xl leading-none tabular-nums ${scoreColor}`}>
          {hasScore ? (
            <span>
              {ar.format(match.homeScore ?? 0)} - {ar.format(match.awayScore ?? 0)}
            </span>
          ) : (
            <span className="text-ink-muted">-</span>
          )}
        </div>

        <div className="flex items-center justify-end gap-2">
          <span className="truncate font-semibold">{match.away}</span>
          <TeamBadge name={match.away} />
        </div>
      </div>
    </article>
  );
}
