import Link from "next/link";

export type StandingsCardRow = { position?: number; team?: string; played?: number; won?: number; drawn?: number; lost?: number; goalsFor?: number; goalsAgainst?: number; points?: number };

export type StandingsCardData = {
  key: string;
  name: string;
  rows: StandingsCardRow[];
  source?: string;
  sourceUrl?: string;
  updatedAt?: string;
  articleSlug?: string;
};

const number = new Intl.NumberFormat("ar-EG");
const dates = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" });

function StandingsCard({ card }: { card: StandingsCardData }) {
  const hasRows = card.rows.length > 0;
  return <details className="group rounded-xl border border-line bg-surface-raised p-3 open:bg-surface" >
    <summary className="cursor-pointer list-none">
      <span className="flex items-center justify-between gap-2">
        <span className="font-display text-base text-lime">{card.name}</span>
        <span className="text-[10px] text-ink-muted">{hasRows ? `${number.format(card.rows.length)} فريق` : "لا يوجد جدول"}</span>
      </span>
      <span className="mt-0.5 block text-[11px] font-bold text-ink">
        {card.updatedAt ? `آخر تحديث ${dates.format(new Date(`${card.updatedAt}T12:00:00.000Z`))}` : "بدون تاريخ تحديث"}
      </span>
      <span className="block text-[10px] text-ink-muted">
        {card.source ? <>المصدر: {card.sourceUrl ? <a href={card.sourceUrl} target="_blank" rel="noreferrer" className="text-lime underline">{card.source}</a> : card.source}</> : "بدون مصدر مسجل"}
      </span>
    </summary>
    {hasRows ? <div className="mt-2 overflow-x-auto">
      <table className="w-full min-w-[420px] text-[11px]">
        <caption className="sr-only">ترتيب {card.name}</caption>
        <thead><tr className="border-b border-line text-ink-muted">
          <th scope="col" className="px-1 py-1 text-start">#</th>
          <th scope="col" className="px-1 py-1 text-start">الفريق</th>
          <th scope="col" className="px-1 py-1 text-end">لعب</th>
          <th scope="col" className="px-1 py-1 text-end">ف</th>
          <th scope="col" className="px-1 py-1 text-end">ت</th>
          <th scope="col" className="px-1 py-1 text-end">خ</th>
          <th scope="col" className="px-1 py-1 text-end">+/-</th>
          <th scope="col" className="px-1 py-1 text-end">نقاط</th>
        </tr></thead>
        <tbody>{card.rows.map((row, index) => <tr key={`${card.key}-${row.team ?? index}`} className="border-b border-line/50 last:border-0">
          <td className="px-1 py-1 tabular-nums">{number.format(row.position ?? index + 1)}</td>
          <td className="px-1 py-1 font-bold">{row.team}</td>
          <td className="px-1 py-1 text-end tabular-nums">{number.format(row.played ?? 0)}</td>
          <td className="px-1 py-1 text-end tabular-nums">{number.format(row.won ?? 0)}</td>
          <td className="px-1 py-1 text-end tabular-nums">{number.format(row.drawn ?? 0)}</td>
          <td className="px-1 py-1 text-end tabular-nums">{number.format(row.lost ?? 0)}</td>
          <td className="px-1 py-1 text-end tabular-nums">{number.format((row.goalsFor ?? 0) - (row.goalsAgainst ?? 0))}</td>
          <td className="px-1 py-1 text-end font-bold text-lime tabular-nums">{number.format(row.points ?? 0)}</td>
        </tr>)}</tbody>
      </table>
    </div> : <p className="mt-2 rounded-lg border border-dashed border-line p-2 text-[11px] text-ink-muted">مفيش جدول كامل موثّق للدوري ده لحد دلوقتي. البطاقة بتفضل ظاهرة، والجدول بيتعرض أول ما يبقى عندنا مصدر كامل.</p>}
    {card.articleSlug ? <Link href={`/articles/${encodeURIComponent(card.articleSlug)}`} className="mt-2 inline-block text-[11px] font-bold text-lime hover:underline">تفاصيل الترتيب ←</Link> : null}
  </details>;
}

export function StandingsGrid({ primary, secondary }: { primary: StandingsCardData[]; secondary: StandingsCardData[] }) {
  return <section className="space-y-2" aria-label="ترتيب الدوريات">
    <h2 className="font-display text-xl text-lime">ترتيب الدوريات</h2>
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{primary.map((card) => <li key={card.key}><StandingsCard card={card} /></li>)}</ul>
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{secondary.map((card) => <li key={card.key}><StandingsCard card={card} /></li>)}</ul>
  </section>;
}
