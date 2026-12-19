import { GROUP_LABELS, MATCH_RATING } from "@/lib/ratings/match-score";
import type { RatedMatchPlayer, RawKeeper, RawMatchPlayer } from "@/lib/ratings/match-types";
import type { match as MatchConst } from "@/lib/ratings/match-data";
import { MATCH_PLAYER_STATS } from "@/lib/ratings/match-player-stats";
import { PlayerMatchStats } from "./PlayerMatchStats";

type MatchInfo = typeof MatchConst;

export function MatchHeader({ match }: { match: MatchInfo }) {
  return (
    <section className="rounded-xl border border-line bg-surface-raised p-4 md:p-6">
      <p className="text-xs text-ink-muted">
        {match.league} · موسم {match.season} · الجولة {match.matchweek} · {match.date} · {match.venue}
      </p>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="flex-1 text-start font-display text-xl text-ink md:text-2xl">{match.home}</span>
        <span className="rounded-lg bg-lime px-4 py-1 font-display text-2xl leading-none text-on-lime tabular-nums">
          {match.homeScore} – {match.awayScore}
        </span>
        <span className="flex-1 text-end font-display text-xl text-ink md:text-2xl">{match.away}</span>
      </div>
    </section>
  );
}

export function MatchCredits({ match }: { match: MatchInfo }) {
  return (
    <div className="space-y-1 text-xs leading-6 text-ink-muted">
      <p>
        التقييم حساب المدرج من أرقام <a className="font-bold text-lime underline decoration-dotted" href="https://fbref.com/">FBref</a>
        {" "}ومصدرها الأصلي <a className="font-bold text-lime underline decoration-dotted" href="https://www.optasports.com/">أوبتا (Opta)</a>، وليس تقييمًا منشورًا منهما.
      </p>
      <p>
        إحصائيات اللاعبين للمباراة من {" "}
        <a className="font-bold text-lime underline decoration-dotted" href="https://www.sofascore.com/football/match/chelsea-manchester-city/rN" target="_blank" rel="noreferrer">SofaScore</a>
        {" "}و<a className="font-bold text-lime underline decoration-dotted" href="https://www.espn.com/soccer/player-stats/_/gameId/401878742" target="_blank" rel="noreferrer">ESPN</a>.
        {" "}محاولات التدخل والتدخلات الخاسرة غير منشورة في المصادر المجانية المتاحة لهذه المباراة، لذلك لم تُعرض. أي قيمة لا ينشرها المصدر متروكة بلا تقدير.
      </p>
      <p>
        تقرير الماتش على {" "}
        <a className="text-lime underline decoration-dotted" href={match.sourceUrl}>FBref</a>
        {" · "}مسحوب {match.retrievedAt} · نسخة الحساب {MATCH_RATING.version}
      </p>
    </div>
  );
}

function PlayerRow({
  player,
  rated,
  rank,
}: {
  player: RawMatchPlayer;
  rated?: RatedMatchPlayer;
  rank?: number;
}) {
  const stats = MATCH_PLAYER_STATS[player.name] ?? {};
  return (
    <details className="rounded-xl border border-line bg-surface-raised open:border-lime/40" open={rank === 1}>
      <summary className="flex cursor-pointer list-none items-center gap-3 p-3 md:p-4 [&::-webkit-details-marker]:hidden">
        <span className="w-7 shrink-0 text-center font-display text-xl text-ink-muted">{rank ?? "–"}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold text-ink">{player.name}</span>
          <span className="block text-xs text-ink-muted">
            {GROUP_LABELS[player.group] ?? player.group} · {player.position} · {player.minutes} دقيقة
            {rated ? null : " · أقل من حد التقييم"}
          </span>
        </span>
        {rated ? (
          <span className="shrink-0 rounded-lg bg-lime px-3 py-1 font-display text-xl leading-none text-on-lime tabular-nums">
            {rated.score.toFixed(1)}
          </span>
        ) : (
          <span className="shrink-0 rounded-lg border border-line px-3 py-1 text-xs font-bold text-ink-muted">من غير سكور</span>
        )}
      </summary>
      <div className="border-t border-line p-3 md:p-4">
        <PlayerMatchStats stats={stats} />
      </div>
    </details>
  );
}

const GROUP_ORDER = ["DF", "MF", "FW"] as const;

export function TeamBoard({
  team,
  players,
  ratedPlayers,
}: {
  team: string;
  players: RawMatchPlayer[];
  ratedPlayers: RatedMatchPlayer[];
}) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl text-lime">{team}</h2>
      {GROUP_ORDER.map((group) => {
        const inGroup = players.filter((p) => p.group === group);
        const rated = ratedPlayers.filter((p) => p.group === group);
        if (inGroup.length === 0) return null;
        const ratedNames = new Set(rated.map((p) => p.name));
        const rows = [
          ...rated.map((p, index) => ({ player: p, rated: p, rank: index + 1 })),
          ...inGroup.filter((p) => !ratedNames.has(p.name)).map((p) => ({ player: p, rated: undefined, rank: undefined })),
        ];
        return (
          <div key={group} className="space-y-2">
            <h3 className="text-sm font-bold text-ink-muted">
              {GROUP_LABELS[group]} · {inGroup.length} لاعيبة
            </h3>
            {rows.map(({ player, rated: rating, rank }) => (
              <PlayerRow key={`${player.team}-${player.name}`} player={player} rated={rating} rank={rank} />
            ))}
          </div>
        );
      })}
    </section>
  );
}

export function KeeperCard({ keeper }: { keeper: RawKeeper }) {
  return (
    <div className="space-y-3 rounded-xl border border-line bg-surface-raised p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block truncate font-bold text-ink">{keeper.name}</span>
          <span className="block text-xs text-ink-muted">
            {keeper.team} · حراسة المرمى · {keeper.minutes} دقيقة
          </span>
        </span>
        <span className="shrink-0 rounded-lg border border-line px-3 py-1 text-xs font-bold text-ink-muted">
          من غير سكور
        </span>
      </div>
      <dl className="grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-lg bg-surface-sunken p-2">
          <dt className="text-xs text-ink-muted">تصديات</dt>
          <dd className="font-bold tabular-nums text-ink">{keeper.saves}</dd>
        </div>
        <div className="rounded-lg bg-surface-sunken p-2">
          <dt className="text-xs text-ink-muted">أهداف عليه</dt>
          <dd className="font-bold tabular-nums text-ink">{keeper.goalsAgainst}</dd>
        </div>
        <div className="rounded-lg bg-surface-sunken p-2">
          <dt className="text-xs text-ink-muted">نسبة التصدي</dt>
          <dd className="font-bold tabular-nums text-ink">{keeper.savePct.toFixed(0)}%</dd>
        </div>
      </dl>
      <div className="border-t border-line pt-3">
        <PlayerMatchStats stats={MATCH_PLAYER_STATS[keeper.name] ?? {}} />
      </div>
    </div>
  );
}
