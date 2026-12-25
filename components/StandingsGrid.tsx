"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { StandingsTable } from "@/components/StandingsTable";
import type { StandingsRow } from "@/sanity/lib/types";

export type StandingsCardRow = { position?: number; team?: string; played?: number; won?: number; drawn?: number; lost?: number; goalsFor?: number; goalsAgainst?: number; points?: number };

export type StandingsCardData = {
  key: string;
  name: string;
  /** شعار الدوري من public/brand/leagues. */
  logo?: string;
  rows: StandingsCardRow[];
  source?: string;
  sourceUrl?: string;
  updatedAt?: string;
  articleSlug?: string;
};

const number = new Intl.NumberFormat("ar-EG");

/** آخر جولة اتلعبت في الجدول = أكبر عدد مباريات لأي فريق. محسوبة من الجدول نفسه، مش من تخمين. */
function roundLabel(rows: StandingsCardRow[]): string | null {
  const played = rows.reduce((max, row) => Math.max(max, row.played ?? 0), 0);
  if (!played) return null;
  if (played === 1) return "بعد جولة واحدة";
  if (played === 2) return "بعد جولتين";
  if (played <= 10) return `بعد ${number.format(played)} جولات`;
  return `بعد ${number.format(played)} جولة`;
}

function LeagueLogo({ card, size }: { card: StandingsCardData; size: number }) {
  return card.logo ? <Image src={card.logo} alt={`شعار ${card.name}`} width={size} height={size} className="shrink-0 object-contain" style={{ height: size, width: "auto", maxWidth: size * 1.5 }} /> : null;
}

const panelId = (key: string) => `standings-panel-${key}`;

/** البطاقة نفسها زرار ثابت مكانه: الجدول بيظهر في لوحة تحت الشبكة، فالبطايق مابتتحركش ولا بتتداخل. */
function StandingsCard({ card, selected, onToggle }: { card: StandingsCardData; selected: boolean; onToggle: () => void }) {
  const hasRows = card.rows.length > 0;
  return <div className={`h-full rounded-xl border p-3 transition-colors hover:border-lime ${selected ? "border-lime bg-surface" : "border-line bg-surface-raised"}`}>
    <button type="button" onClick={onToggle} aria-expanded={selected} aria-controls={panelId(card.key)} className="block w-full cursor-pointer text-start">
      {/* اسم الدوري في سطر لوحده وبيظهر كامل، والجولات وعدد الفرق في سطر تحته. */}
      <span className="flex items-center gap-2">
        <span aria-hidden="true" className={`text-xs text-ink-muted transition-transform ${selected ? "rotate-180" : ""}`}>▾</span>
        <LeagueLogo card={card} size={32} />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-base leading-snug text-lime">{card.name}</span>
          <span className="mt-0.5 block text-[11px] text-ink-muted">{hasRows ? `${roundLabel(card.rows) ?? "جدول جزئي"} · ${number.format(card.rows.length)} فريق` : "لا يوجد جدول"}</span>
        </span>
      </span>
    </button>
  </div>;
}

function StandingsPanel({ card }: { card: StandingsCardData }) {
  // على الموبايل بنخفي الفوز والتعادل والخسارة ونقلل المسافات، علشان عمود النقاط يبان من غير سحب.
  const cell = "px-1.5 py-2 sm:px-3";
  return <div id={panelId(card.key)} role="region" aria-label={`ترتيب ${card.name}`} className="rounded-xl border border-lime bg-surface p-4">
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <LeagueLogo card={card} size={40} />
      <h3 className="font-display text-xl text-lime">{card.name}</h3>
      {roundLabel(card.rows) && <span className="text-xs font-bold text-ink">{roundLabel(card.rows)}</span>}
    </div>
    {card.rows.length > 0 ? <div className="mt-2 overflow-x-auto">
      <StandingsTable rows={card.rows as unknown as StandingsRow[]} caption={`ترتيب ${card.name}`} />
    </div> : <p className="mt-2 rounded-lg border border-dashed border-line p-2 text-[11px] text-ink-muted">مفيش جدول كامل موثّق للدوري ده لحد دلوقتي. البطاقة بتفضل ظاهرة، والجدول بيتعرض أول ما يبقى عندنا مصدر كامل.</p>}
    <p className="mt-2 text-[11px] text-ink-muted">آخر تحديث: {card.updatedAt ? new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeZone: "Africa/Cairo" }).format(new Date(card.updatedAt)) : "—"}</p>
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
  // الدوري المصري مفتوح على أول تحميل (قرار المنتج)، والباقي مقفول لحد ما حد يدوس عليه.
  // جدول واحد مفتوح في الصفحة كلها: فتح دوري بيقفل اللي قبله.
  const [selectedKey, setSelectedKey] = useState<string | null>("egypt");
  const toggle = (key: string) => setSelectedKey((current) => current === key ? null : key);
  return <section className="space-y-2" aria-label="ترتيب الدوريات">
    <h2 className="font-display text-xl text-lime">ترتيب الدوريات</h2>
    <StandingsGroup cards={primary} columns="lg:grid-cols-3" selectedKey={selectedKey} onToggle={toggle} />
    <StandingsGroup cards={secondary} columns="lg:grid-cols-4" selectedKey={selectedKey} onToggle={toggle} />
  </section>;
}
