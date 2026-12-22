"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export type StandingsCardRow = { position?: number; team?: string; played?: number; won?: number; drawn?: number; lost?: number; goalsFor?: number; goalsAgainst?: number; points?: number };

export type StandingsCardData = {
  key: string;
  name: string;
  logo?: string;
  rows: StandingsCardRow[];
  source?: string;
  sourceUrl?: string;
  updatedAt?: string;
  articleSlug?: string;
};

const number = new Intl.NumberFormat("ar-EG");
const dates = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" });

/** آخر جولة اتعبت في الجدول = أكبر عدد مباريات لأي فريق. محسوبة من الجدول نفسه، مش من تخمين. */
function roundLabel(rows: StandingsCardRow[]): string | null {
  const played = rows.reduce((max, row) => Math.max(max, row.played ?? 0), 0);
  if (!played) return null;
  if (played === 1) return "بعد جولة واحدة";
  if (played === 2) return "بعد جولتين";
  if (played <= 10) return `بعد ${number.format(played)} جولات`;
  return `بعد ${number.format(played)} جولة`;
}

function UpdateLine({ card }: { card: StandingsCardData }) {
  return <span className="block text-[11px] font-bold text-ink">
    {card.updatedAt ? `آخر تحديث ${dates.format(new Date(`${card.updatedAt}T12:00:00.000Z`))}` : "بدون تاريخ تحديث"}
  </span>;
}

function SourceLine({ card }: { card: StandingsCardData }) {
  return <span className="block text-[10px] text-ink-muted">
    {card.source ? <>المصدر: {card.sourceUrl ? <a href={card.sourceUrl} target="_blank" rel="noreferrer" className="text-lime underline">{card.source}</a> : card.source}</> : "بدون مصدر مسجل"}
  </span>;
}

function ClosedCard({ card, onOpen }: { card: StandingsCardData; onOpen: () => void }) {
  const round = roundLabel(card.rows);
  return <button
    type="button"
    onClick={onOpen}
    aria-expanded={false}
    className="flex w-full items-start justify-between gap-2 rounded-xl border border-line bg-surface-raised p-3 text-start transition hover:border-lime/60 hover:bg-surface"
  >
    <span className="flex min-w-0 flex-1 items-start gap-2">
      {card.logo ? <Image src={card.logo} alt={`شعار ${card.name}`} width={34} height={34} className="mt-0.5 h-8 w-auto max-w-[52px] shrink-0 object-contain" /> : null}
      <span className="min-w-0">
      <span className="block font-display text-base text-lime">{card.name}</span>
      <span className="block text-[11px] font-bold text-ink-muted">
        {round ?? (card.rows.length ? "جدول جزئي" : "لا يوجد جدول")}
        {card.rows.length ? ` · ${number.format(card.rows.length)} فريق` : ""}
      </span>
      <UpdateLine card={card} />
      </span>
    </span>
    <span className="shrink-0 text-lg leading-none text-ink-muted" aria-hidden="true">‹</span>
  </button>;
}

function OpenCard({ card }: { card: StandingsCardData }) {
  const hasRows = card.rows.length > 0;
  const round = roundLabel(card.rows);
  return <div className="rounded-xl border border-lime/40 bg-surface-raised p-3">
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      {card.logo ? <Image src={card.logo} alt={`شعار ${card.name}`} width={48} height={48} className="h-10 w-auto max-w-[64px] shrink-0 object-contain" /> : null}
      <h3 className="font-display text-lg leading-none text-lime">{card.name}</h3>
      <span className="whitespace-nowrap text-[11px] font-bold text-ink">{round ?? "الجدول"}</span>
      <span className="whitespace-nowrap text-[11px] text-ink-muted">
        {card.updatedAt ? `آخر تحديث ${dates.format(new Date(`${card.updatedAt}T12:00:00.000Z`))}` : "بدون تاريخ تحديث"}
      </span>
      {card.source ? <span className="whitespace-nowrap text-[10px] text-ink-muted">المصدر: {card.sourceUrl ? <a href={card.sourceUrl} target="_blank" rel="noreferrer" className="text-lime underline">{card.source}</a> : card.source}</span> : null}
    </div>
    {hasRows ? <div className="mt-3 overflow-x-auto">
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
    </div> : <p className="mt-3 rounded-lg border border-dashed border-line p-2 text-[11px] text-ink-muted">مفيش جدول كامل موثّق للدوري ده لحد دلوقتي. البطاقة بتفضل ظاهرة، والجدول بيتعرض أول ما يبقى عندنا مصدر كامل.</p>}
    {card.articleSlug ? <Link href={`/articles/${encodeURIComponent(card.articleSlug)}`} className="mt-2 inline-block text-[11px] font-bold text-lime hover:underline">تفاصيل الترتيب ←</Link> : null}
  </div>;
}

export function StandingsGrid({ primary, secondary }: { primary: StandingsCardData[]; secondary: StandingsCardData[] }) {
  const all = [...primary, ...secondary];
  const initial = all.find((card) => card.key === "egypt")?.key ?? all[0]?.key ?? null;
  const [openKey, setOpenKey] = useState<string | null>(initial);
  const open = all.find((card) => card.key === openKey) ?? null;
  const closed = all.filter((card) => card.key !== openKey);

  return <section className="space-y-2" aria-label="ترتيب الدوريات">
    <h2 className="font-display text-xl text-lime">ترتيب الدوريات</h2>
    {open ? <OpenCard card={open} /> : null}
    {closed.length ? <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{closed.map((card) => <li key={card.key}><ClosedCard card={card} onOpen={() => setOpenKey(card.key)} /></li>)}</ul> : null}
  </section>;
}
