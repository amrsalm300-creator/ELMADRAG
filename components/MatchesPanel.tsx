"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { CalendarIcon } from "./Icons";
import { matchTimeFormatter, type MatchDayItem, type MatchDayWindow } from "@/lib/match-day";

const labels = {
  today: "مباريات اليوم",
  yesterday: "مباريات الأمس",
  tomorrow: "مباريات غدًا",
} as const;

type DayKey = keyof typeof labels;

function displayFor(match: MatchDayItem) {
  if (match.status === "inProgress" && match.homeScore !== undefined && match.awayScore !== undefined && match.liveMinute) {
    return { primary: `${match.homeScore} - ${match.awayScore}`, secondary: match.liveMinute, live: true };
  }
  if (match.status === "finished" && match.homeScore !== undefined && match.awayScore !== undefined) {
    return { primary: `${match.homeScore} - ${match.awayScore}`, secondary: "انتهت", live: false };
  }
  return { primary: matchTimeFormatter.format(new Date(match.kickoffAt)), secondary: "بتوقيت القاهرة", live: false };
}

function channelsOf(match: MatchDayItem) {
  return (match.previewChannels ?? [])
    .map((entry) => (entry.commentator ? `${entry.channel ?? ""} (${entry.commentator})` : entry.channel ?? ""))
    .filter(Boolean);
}

function MatchRow({ match }: { match: MatchDayItem }) {
  const display = displayFor(match);
  return (
    <li className="match-ticker-row border-b border-line/80 last:border-b-0" dir="rtl">
      <Link href={`/matches/${encodeURIComponent(match.providerEventId)}`} aria-label={`تفاصيل ${match.homeTeam} أمام ${match.awayTeam}`} className="grid h-[60px] grid-cols-[1fr_66px_1fr] items-center gap-2 px-3 hover:bg-surface/60">
        <span className="min-w-0 break-words px-1 text-center text-[10px] font-bold leading-4 sm:text-xs sm:leading-5 [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2]">{match.homeTeam}</span>
        <span className="flex flex-col items-center justify-center gap-0.5 text-center">
          <span className={`whitespace-nowrap font-display text-lg leading-none tabular-nums ${display.live ? "text-live" : "text-ink"}`}>
            {display.primary}
          </span>
          <span className={`whitespace-nowrap text-[10px] leading-none ${display.live ? "font-bold text-live" : "text-ink-muted"}`}>
            {display.secondary}
          </span>
        </span>
        <span className="min-w-0 break-words px-1 text-center text-[10px] font-bold leading-4 sm:text-xs sm:leading-5 [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2]">{match.awayTeam}</span>
      </Link>
    </li>
  );
}

function AutoTicker({ items, day }: { items: MatchDayItem[]; day: DayKey }) {
  if (items.length === 0) {
    return <p className="flex h-[88px] items-center justify-center rounded-lg border border-dashed border-line px-3 text-center text-sm text-ink-muted">مفيش مباريات مسجلة في هذا اليوم.</p>;
  }
  if (items.length === 1) return <ul aria-label={labels[day]}><MatchRow match={items[0]} /></ul>;

  const rowHeight = 60;
  const visibleRows = Math.min(items.length, 3);
  return (
    <div className="match-ticker-viewport overflow-hidden rounded-lg" style={{ height: `${visibleRows * rowHeight}px` }} aria-label={`${labels[day]}، قائمة تتحرك تلقائيًا`}>
      <div
        className="match-ticker-track"
        style={{
          "--ticker-distance": `${items.length * rowHeight}px`,
          "--ticker-duration": `${items.length * 3.2}s`,
        } as CSSProperties}
      >
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1}>
            {items.map((item) => <MatchRow key={`${copy}-${item._id}`} match={item} />)}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function MatchesPanel({ window }: { window: MatchDayWindow }) {
  const [day, setDay] = useState<DayKey>("today");
  const items = window[day];
  const previews = items.filter((item) => item.previewPublished);
  const updateTimestamp = items.find((item) => item.providerUpdatedAt)?.providerUpdatedAt;
  const updatedAt = updateTimestamp
    ? new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", hour: "numeric", minute: "2-digit" }).format(new Date(updateTimestamp))
    : "";

  return (
    <aside className="flex h-full min-h-[320px] flex-col overflow-hidden rounded-xl border border-line bg-surface-raised p-3 md:p-4" aria-label="مباريات اليوم والأمس وغدًا">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-lg text-lime">
          <span aria-hidden="true" className="text-xl">⚽</span>{labels[day]}
        </h2>
        {day === "today" && <span className="rounded-full bg-live/15 px-2 py-0.5 text-[10px] font-bold text-live">مباشر</span>}
      </div>
      <div className="mb-3 grid grid-cols-3 gap-1" role="tablist" aria-label="اختيار يوم المباريات">
        {(Object.keys(labels) as DayKey[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={day === key}
            onClick={() => setDay(key)}
            className={`rounded-md px-1 py-1.5 text-[11px] font-bold transition-colors ${day === key ? "bg-lime text-on-lime" : "bg-surface text-ink-muted hover:text-lime"}`}
          >
            {key === "today" ? "اليوم" : key === "yesterday" ? "الأمس" : "غدًا"}
          </button>
        ))}
      </div>
      {/* الجزء اللي بيتقلّص: لو البانل أطول من الهيرو بيفضل جوّه سكرول ومش بيزق الصفحة. */}
      <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="min-h-[88px]">
        <AutoTicker items={items} day={day} />
      </div>
      {previews.length > 0 && (
        <div className="mt-2 space-y-1 rounded-lg border border-line/70 bg-surface/40 p-2" aria-label="معاينات مباريات اليوم المختار">
          {previews.map((match) => (
            <div key={`preview-${match._id}`} className="text-[11px] leading-5">
              <Link href={`/matches/${encodeURIComponent(match.providerEventId)}/preview`} className="font-bold text-lime hover:underline">
                {match.previewTitle || `${match.homeTeam} × ${match.awayTeam}`}
              </Link>
              <span className="text-ink-muted"> · {match.homeTeam} × {match.awayTeam}</span>
              {channelsOf(match).length > 0 && (
                <p className="text-ink-muted">القنوات: {channelsOf(match).join(" · ")}</p>
              )}
            </div>
          ))}
        </div>
      )}
      </div>
      <p className="mt-2 min-h-4 text-[10px] text-ink-muted">{updatedAt ? `آخر تحديث ${updatedAt} · القاهرة` : "لا يوجد تحديث مسجل لهذا اليوم"}</p>
      <Link href="/matches" className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-surface-sunken px-3 py-2 text-sm font-bold text-lime hover:bg-surface">
        <CalendarIcon className="size-4" /> جميع المباريات
      </Link>
    </aside>
  );
}
