import { GROUP_LABELS, MATCH_RATING } from "@/lib/ratings/match-score";
import type { RatedMatchPlayer, RawKeeper } from "@/lib/ratings/match-types";
import type { match as MatchConst } from "@/lib/ratings/match-data";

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

export function MatchMethodology({ match }: { match: MatchInfo }) {
  return (
    <section className="rounded-xl border border-line bg-surface-raised p-4 md:p-6">
      <h2 className="font-display text-xl text-lime">إزاي بنحسب تقييم الماتش؟</h2>
      <p className="mt-2 text-sm leading-7 text-ink">
        كل لاعب خد سكور من <strong>0 لـ 100</strong> من أرقامه في الماتش ده بس. كل رقم لكل 90 دقيقة، وكل لاعب
        بيتقارن بتوزيع الموسم لنفس مركزه (اللاعيبة اللي لعبوا {MATCH_RATING.cohortMinMinutes} دقيقة أو أكتر)،
        مش بلاعيبة الماتش ولا بكل المراكز.
      </p>
      <p className="mt-3 rounded-lg border border-lime/40 bg-lime/10 px-3 py-2 text-sm font-bold leading-7 text-ink">
        السكور = مجموع (وزن البند × ترتيب اللاعب المئوي في البند) ÷ 100
      </p>
      <ul className="mt-3 space-y-1.5 text-sm leading-6 text-ink">
        <li>أقل حد للمشاركة {MATCH_RATING.minMinutes} دقيقة، علشان بديل آخر ربع ساعة ما يتصدّرش القايمة.</li>
        <li>البنود وأوزانها بتختلف حسب المركز: الدفاع بيتقاس بالتدخلات الدفاعية، والهجوم بالأهداف والتسديد.</li>
        <li>الحارس مش داخل التقييم الرقمي، لأن البنود اللي بنقدر نقراها مش كفاية لتقييم حارس، فبيتعرض بأرقامه لوحده.</li>
      </ul>
      <p className="mt-3 rounded-lg border border-line bg-surface-sunken px-3 py-2 text-sm leading-6 text-ink">
        خد بالك: ده ماتش واحد. العينة صغيرة، والأرقام الهجومية هي اللي بتحرك السكور أكتر من أي حاجة، فالسكور
        هنا بيوصف الماتش ده، ومش حكم على مستوى اللاعب في الموسم.
      </p>
      <p className="mt-3 rounded-lg border border-line bg-surface-sunken px-3 py-2 text-sm leading-6 text-ink">
        البيانات من{" "}
        <a className="font-bold text-lime underline decoration-dotted" href="https://fbref.com/">
          FBref
        </a>{" "}
        ومصدرها الأصلي{" "}
        <a className="font-bold text-lime underline decoration-dotted" href="https://www.optasports.com/">
          أوبتا (Opta)
        </a>
        . شكرًا لهم. التقييم حساب المدرج من الأرقام دي، ومش تقييم منشور من FBref ولا من أوبتا.
      </p>
      <p className="mt-2 text-xs text-ink-muted">
        المصدر:{" "}
        <a className="text-lime underline decoration-dotted" href={match.sourceUrl}>
          تقرير الماتش على FBref
        </a>{" "}
        · مسحوب {match.retrievedAt} · نسخة الحساب {MATCH_RATING.version}
      </p>
    </section>
  );
}

function PlayerRow({ player, rank }: { player: RatedMatchPlayer; rank: number }) {
  return (
    <details className="rounded-xl border border-line bg-surface-raised open:border-lime/40" open={rank === 1}>
      <summary className="flex cursor-pointer list-none items-center gap-3 p-3 md:p-4 [&::-webkit-details-marker]:hidden">
        <span className="w-7 shrink-0 text-center font-display text-xl text-ink-muted">{rank}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold text-ink">{player.name}</span>
          <span className="block text-xs text-ink-muted">
            {GROUP_LABELS[player.group] ?? player.group} · {player.position} · {player.minutes} دقيقة ·{" "}
            {player.goals} هدف · {player.assists} صناعة
          </span>
        </span>
        <span className="shrink-0 rounded-lg bg-lime px-3 py-1 font-display text-xl leading-none text-on-lime tabular-nums">
          {player.score.toFixed(1)}
        </span>
      </summary>
      <div className="space-y-2.5 border-t border-line p-3 md:p-4">
        {player.components.map((c) => (
          <div key={c.key}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-ink">{c.label}</span>
              <span className="shrink-0 font-bold tabular-nums text-ink">{c.value.toFixed(2)}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-sunken">
              <div className="h-full rounded-full bg-lime" style={{ width: `${c.percentile}%` }} />
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] tabular-nums text-ink-muted">
              <span>ترتيب مئوي {c.percentile.toFixed(0)}</span>
              <span>
                وزن {c.weight} → {c.points.toFixed(1)} نقطة
              </span>
            </div>
          </div>
        ))}
        <p className="border-t border-line pt-2 text-xs text-ink-muted">
          مجموع البنود = {player.score.toFixed(1)} من 100
        </p>
      </div>
    </details>
  );
}

const GROUP_ORDER = ["DF", "MF", "FW"] as const;

export function TeamBoard({ team, players }: { team: string; players: RatedMatchPlayer[] }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl text-lime">{team}</h2>
      {GROUP_ORDER.map((group) => {
        const inGroup = players.filter((p) => p.group === group);
        if (inGroup.length === 0) return null;
        return (
          <div key={group} className="space-y-2">
            <h3 className="text-sm font-bold text-ink-muted">
              {GROUP_LABELS[group]} · {inGroup.length} لاعيبة من الفريق ده
            </h3>
            {inGroup.map((p, i) => (
              <PlayerRow key={`${p.team}-${p.name}`} player={p} rank={i + 1} />
            ))}
          </div>
        );
      })}
    </section>
  );
}

export function KeeperCard({ keeper }: { keeper: RawKeeper }) {
  return (
    <div className="rounded-xl border border-line bg-surface-raised p-4">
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
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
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
    </div>
  );
}
