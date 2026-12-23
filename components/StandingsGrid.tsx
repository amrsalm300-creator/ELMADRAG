"use client";

import Link from "next/link";
import { useState } from "react";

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

const panelId = (key: string) => `standings-panel-${key}`;

/** البطاقة نفسها زرار ثابت مكانه: الجدول بيظهر في لوحة تحت الشبكة، فالبطايق مابتتحركش ولا بتتداخل. */
function StandingsCard({ card, selected, onToggle }: { card: StandingsCardData; selected: boolean; onToggle: () => void }) {
  const hasRows = card.rows.length > 0;
  return <div className={`h-full rounded-xl border p-3 transition-colors hover:border-lime ${selected ? "border-lime bg-surface" : "border-line bg-surface-raised"}`}>
    <button type="button" onClick={onToggle} aria-expanded={selected} aria-controls={panelId(card.key)} className="block w-full cursor-pointer text-start">
      <span className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-display text-base text-lime">
          <span aria-hidden="true" className={`text-xs text-ink-muted transition-transform ${selected ? "rotate-180" : ""}`}>▾</span>
          {card.name}
        </span>
        <span className="text-[10px] text-ink-muted">{hasRows ? `${number.format(card.rows.length)} فريق` : "لا يوجد جدول"}</span>
      </span>
      <span className="mt-0.5 block text-[11px] font-bold text-ink">
        {card.updatedAt ? `آخر تحديث ${dates.format(new Date(`${card.updatedAt}T12:00:00.000Z`))}` : "بدون تاريخ تحديث"}
      </span>
    </button>
    <span className="block text-[10px] text-ink-muted">
      {card.source ? <>المصدر: {card.sourceUrl ? <a href={card.sourceUrl} target="_blank" rel="noreferrer" className="text-lime underline">{card.source}</a> : card.source}</> : "بدون مصدر مسجل"}
    </span>
  </div>;
}

function StandingsPanel({ card }: { card: StandingsCardData }) {
  const cell = "px-3 py-2";
  return <div id={panelId(card.key)} role="region" aria-label={`ترتيب ${card.name}`} className="rounded-xl border border-lime bg-surface p-4">
    <h3 className="font-display text-xl text-lime">{card.name}</h3>
    {card.rows.length > 0 ? <div className="mt-2 overflow-x-auto">
      <table className="w-full min-w-[420px] text-sm">
        <caption className="sr-only">ترتيب {card.name}</caption>
        <thead><tr className="border-b border-line text-ink-muted">
          <th scope="col" className={`${cell} text-start`}>#</th>
          <th scope="col" className={`${cell} text-start`}>الفريق</th>
          <th scope="col" className={`${cell} text-end`}>لعب</th>
          <th scope="col" className={`${cell} text-end`}>ف</th>
          <th scope="col" className={`${cell} text-end`}>ت</th>
          <th scope="col" className={`${cell} text-end`}>خ</th>
          <th scope="col" className={`${cell} text-end`}>+/-</th>
          <th scope="col" className={`${cell} text-end`}>نقاط</th>
        </tr></thead>
        <tbody>{card.rows.map((row, index) => <tr key={`${card.key}-${row.team ?? index}`} className="border-b border-line/50 last:border-0">
          <td className={`${cell} tabular-nums`}>{number.format(row.position ?? index + 1)}</td>
          <td className={`${cell} font-bold`}>{row.team}</td>
          <td className={`${cell} text-end tabular-nums`}>{number.format(row.played ?? 0)}</td>
          <td className={`${cell} text-end tabular-nums`}>{number.format(row.won ?? 0)}</td>
          <td className={`${cell} text-end tabular-nums`}>{number.format(row.drawn ?? 0)}</td>
          <td className={`${cell} text-end tabular-nums`}>{number.format(row.lost ?? 0)}</td>
          <td className={`${cell} text-end tabular-nums`}>{number.format((row.goalsFor ?? 0) - (row.goalsAgainst ?? 0))}</td>
          <td className={`${cell} text-end font-bold text-lime tabular-nums`}>{number.format(row.points ?? 0)}</td>
        </tr>)}</tbody>
      </table>
    </div> : <p className="mt-2 rounded-lg border border-dashed border-line p-2 text-[11px] text-ink-muted">مفيش جدول كامل موثّق للدوري ده لحد دلوقتي. البطاقة بتفضل ظاهرة، والجدول بيتعرض أول ما يبقى عندنا مصدر كامل.</p>}
    {card.articleSlug ? <Link href={`/articles/${encodeURIComponent(card.articleSlug)}`} className="mt-2 inline-block text-[11px] font-bold text-lime hover:underline">تفاصيل الترتيب ←</Link> : null}
  </div>;
}

function StandingsGroup({ cards, columns, selectedKey, onToggle }: { cards: StandingsCardData[]; columns: string; selectedKey: string | null; onToggle: (key: string) => void }) {
  const selected = cards.find((card) => card.key === selectedKey);
  return <div className="space-y-2">
    <ul className={`grid gap-2 sm:grid-cols-2 ${columns}`}>{cards.map((card) => <li key={card.key}>
      <StandingsCard card={card} selected={card.key === selectedKey} onToggle={() => onToggle(card.key)} />
    </li>)}</ul>
    {selected ? <StandingsPanel card={selected} /> : null}
  </div>;
}

export function StandingsGrid({ primary, secondary }: { primary: StandingsCardData[]; secondary: StandingsCardData[] }) {
  // جدول واحد مفتوح في الصفحة كلها: فتح دوري بيقفل اللي قبله.
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const toggle = (key: string) => setSelectedKey((current) => current === key ? null : key);
  return <section className="space-y-2" aria-label="ترتيب الدوريات">
    <h2 className="font-display text-xl text-lime">ترتيب الدوريات</h2>
    <StandingsGroup cards={primary} columns="lg:grid-cols-3" selectedKey={selectedKey} onToggle={toggle} />
    <StandingsGroup cards={secondary} columns="lg:grid-cols-4" selectedKey={selectedKey} onToggle={toggle} />
  </section>;
}
