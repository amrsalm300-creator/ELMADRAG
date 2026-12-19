import { COMPONENTS, RATING, WEIGHT_TOTAL } from "@/lib/ratings/score";
import type { ComponentScore, RatedPlayer } from "@/lib/ratings/types";

function formatValue(c: ComponentScore): string {
  if (c.unit === "percent") return `${c.value.toFixed(1)}%`;
  if (c.unit === "share") return `${Math.round(c.value * 100)}%`;
  return c.value.toFixed(2);
}

/** كارت بيشرح السكور بيتحسب إزاي، علشان القاريء يشوف السبب مش النتيجة بس. */
export function RatingMethodology() {
  return (
    <section className="rounded-xl border border-line bg-surface-raised p-4 md:p-6">
      <h2 className="font-display text-xl text-lime">إزاي بنحسب التقييم؟</h2>
      <p className="mt-2 text-sm leading-7 text-ink">
        السكور من <strong>0 لـ 100</strong>، وبيتحسب من أرقام الماتشات نفسها. مش سعر، ومش قيمة سوقية، ومش
        تقييم من أي موقع تاني.
      </p>
      <p className="mt-3 rounded-lg border border-lime/40 bg-lime/10 px-3 py-2 text-sm font-bold leading-7 text-ink">
        السكور = مجموع (وزن البند × ترتيب اللاعب المئوي في البند) ÷ 100
      </p>
      <ul className="mt-3 space-y-1.5 text-sm text-ink">
        {COMPONENTS.map((c) => (
          <li key={c.key} className="flex items-start justify-between gap-3">
            <span>{c.label}</span>
            <span className="shrink-0 font-bold tabular-nums text-lime">{c.weight} وزن</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-ink-muted">مجموع الأوزان {WEIGHT_TOTAL}.</p>
      <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm leading-6 text-ink-muted">
        <li>كل الأرقام لكل 90 دقيقة، علشان البديل اللي بيلعب ربع ساعة ما يتقارنش برقم خام مع أساسي.</li>
        <li>المقارنة بين {RATING.positionLabelAr} بس في {RATING.leagueAr}، مش بين كل المراكز.</li>
        <li>أقل حد {RATING.minMinutes} دقيقة (10 ماتشات كاملة) علشان مشاركة بديل ما تتصدّرش الجدول.</li>
        <li>تاريخ النادي واسمه مش بيدخل الحساب. الموسم الحالي بس هو اللي بيتقيّم.</li>
      </ul>
      <p className="mt-4 rounded-lg border border-line bg-surface-sunken px-3 py-2 text-sm leading-6 text-ink">
        البيانات من{" "}
        <a className="font-bold text-lime underline decoration-dotted" href="https://fbref.com/">
          FBref
        </a>{" "}
        ومصدرها الأصلي{" "}
        <a className="font-bold text-lime underline decoration-dotted" href="https://www.optasports.com/">
          أوبتا (Opta)
        </a>
        . شكرًا لهم على البيانات. التقييم نفسه حساب المدرج من الأرقام دي، ومش تقييم منشور من FBref ولا من أوبتا.
      </p>
      <p className="mt-2 text-xs leading-6 text-ink-muted">
        الأرقام: {RATING.sourceName} —{" "}
        <a className="text-lime underline decoration-dotted" href={RATING.sourceUrl}>
          جدول الموسم
        </a>{" "}
        و{" "}
        <a className="text-lime underline decoration-dotted" href={RATING.shootingUrl}>
          جدول التسديد
        </a>
        ، مسحوبة يوم {RATING.retrievedAt}. نسخة الحساب {RATING.version}.
      </p>
    </section>
  );
}

function PlayerRow({ player, rank }: { player: RatedPlayer; rank: number }) {
  return (
    <details
      className="group rounded-xl border border-line bg-surface-raised open:border-lime/40"
      open={rank === 1}
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 p-3 md:p-4 [&::-webkit-details-marker]:hidden">
        <span className="w-7 shrink-0 text-center font-display text-xl text-ink-muted">{rank}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold text-ink">{player.name}</span>
          <span className="block text-xs text-ink-muted">
            {player.team} · {player.minutes} دقيقة · {player.goals} هدف · {player.assists} صناعة ·{" "}
            {player.shotsOnTarget} على المرمى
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
              <span className="shrink-0 font-bold tabular-nums text-ink">{formatValue(c)}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-sunken">
              <div className="h-full rounded-full bg-lime" style={{ width: `${c.percentile}%` }} />
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] tabular-nums text-ink-muted">
              <span>ترتيب مئوي {c.percentile.toFixed(0)}</span>
              <span>وزن {c.weight} → {c.points.toFixed(1)} نقطة</span>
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

export function RatingBoard({ players }: { players: RatedPlayer[] }) {
  return (
    <div className="space-y-2">
      {players.map((player, i) => (
        <PlayerRow key={`${player.name}-${player.team}`} player={player} rank={i + 1} />
      ))}
    </div>
  );
}
