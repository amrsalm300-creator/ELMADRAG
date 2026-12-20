import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { DayStripScroller } from "@/components/DayStripScroller";
import { SiteFooter } from "@/components/SiteFooter";
import { arabicTeamName, dateInCairo, matchTimeFormatter } from "@/lib/match-day";
import { groupByLeague } from "@/lib/match-leagues";
import { getMatchDay, getMatchDaysInMonth, getPublishedPreviews } from "@/sanity/lib/fetch";

export const metadata: Metadata = pageMetadata({ title: "المباريات: النتائج والمواعيد | المدرج", path: "/matches" });

const arabic = new Intl.NumberFormat("ar-EG");
const monthFmt = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", month: "long", year: "numeric" });
const fullDayFmt = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", weekday: "long", day: "numeric", month: "long", year: "numeric" });
const weekdayFmt = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", weekday: "short" });

function monthBounds(date: string) {
  const [year, month] = date.split("-").map((part) => Number(part));
  const first = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const last = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  const prev = new Date(Date.UTC(year, month - 2, 1));
  const next = new Date(Date.UTC(year, month, 1));
  const iso = (value: Date) => value.toISOString().slice(0, 10);
  return { first, last, days: lastDay, prevMonth: iso(prev), nextMonth: iso(next) };
}

function dayHref(date: string) {
  return `/matches?date=${date}`;
}

function statusLabel(status: string, minute?: string) {
  if (status === "finished") return "انتهت";
  if (status === "inProgress") return minute ? `مباشر · ${minute}` : "مباشر";
  if (status === "postponed") return "مؤجلة";
  return "";
}

async function MatchesByDay({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { date: dateParam } = await searchParams;
  await connection();
  const today = dateInCairo();
  const selected = /^\d{4}-\d{2}-\d{2}$/u.test(dateParam ?? "") ? (dateParam as string) : today;
  const { first, last, days, prevMonth, nextMonth } = monthBounds(selected);
  const [matches, summaries] = await Promise.all([getMatchDay(selected), getMatchDaysInMonth(first, last)]);
  const counts = new Map<string, number>();
  for (const summary of summaries) counts.set(summary.date, (counts.get(summary.date) ?? 0) + 1);
  const selectedDate = new Date(`${selected}T12:00:00.000Z`);
  const groups = groupByLeague(matches);

  return <div className="space-y-4">
    <section className="space-y-2 rounded-xl border border-line bg-surface-raised p-3" aria-label="اختيار اليوم">
      <div className="flex items-center justify-between gap-2">
        <Link href={dayHref(prevMonth)} className="rounded-lg border border-line px-2 py-1 text-xs font-bold text-lime hover:bg-surface" aria-label="الشهر السابق">→ الشهر السابق</Link>
        <p className="font-display text-lg text-lime">{monthFmt.format(selectedDate)}</p>
        <Link href={dayHref(nextMonth)} className="rounded-lg border border-line px-2 py-1 text-xs font-bold text-lime hover:bg-surface" aria-label="الشهر التالي">الشهر التالي ←</Link>
      </div>
      <DayStripScroller>
        {Array.from({ length: days }, (_, index) => {
          const day = String(index + 1).padStart(2, "0");
          const iso = `${selected.slice(0, 7)}-${day}`;
          const count = counts.get(iso) ?? 0;
          const isSelected = iso === selected;
          const isToday = iso === today;
          return <Link
            key={iso}
            href={dayHref(iso)}
            aria-current={isSelected ? "page" : undefined}
            className={`flex min-w-11 shrink-0 flex-col items-center rounded-lg border px-2 py-1 text-xs ${isSelected ? "border-lime bg-lime text-on-lime font-bold" : count > 0 ? "border-line bg-surface text-ink hover:border-lime" : "border-line/40 bg-surface-sunken text-ink-muted"}`}
          >
            <span className="text-[10px]">{weekdayFmt.format(new Date(`${iso}T12:00:00.000Z`))}</span>
            <span className="tabular-nums font-bold">{arabic.format(index + 1)}</span>
            <span className={`text-[10px] ${isSelected ? "text-on-lime" : "text-ink-muted"}`}>{count > 0 ? arabic.format(count) : "—"}</span>
            {isToday && <span className={`text-[9px] ${isSelected ? "text-on-lime" : "text-lime"}`}>اليوم</span>}
          </Link>;
        })}
      </DayStripScroller>
      <p className="text-xs text-ink-muted">{fullDayFmt.format(selectedDate)} · التوقيت بتوقيت القاهرة · {arabic.format(matches.length)} مباراة مسجلة</p>
    </section>

    {groups.length ? <div className="space-y-3">{groups.map((group) => <section key={group.competition} className="space-y-1" aria-label={group.competition}>
      <h2 className="font-display text-lg text-lime">{group.competition}</h2>
      <ul className="rounded-xl border border-line bg-surface-raised">
        {group.matches.map((match) => {
          const finished = match.status === "finished" && match.homeScore !== undefined && match.awayScore !== undefined;
          return <li key={match._id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 px-3 py-2 last:border-0">
            <Link href={`/matches/${encodeURIComponent(match.providerEventId)}`} className="text-sm font-bold text-ink hover:text-lime">
              {arabicTeamName(match.homeTeam)} × {arabicTeamName(match.awayTeam)}
            </Link>
            <span className="flex items-center gap-2 text-xs text-ink-muted">
              {finished ? <span className="rounded-md bg-surface px-2 py-0.5 font-bold tabular-nums text-lime">{arabic.format(match.homeScore as number)} - {arabic.format(match.awayScore as number)}</span> : <span className="tabular-nums">{matchTimeFormatter.format(new Date(match.kickoffAt))}</span>}
              <span>{statusLabel(match.status, match.liveMinute)}</span>
              {match.previewPublished && <Link href={`/matches/${encodeURIComponent(match.providerEventId)}/preview`} className="font-bold text-lime hover:underline">المعاينة</Link>}
            </span>
          </li>;
        })}
      </ul>
    </section>)}</div> : <p className="rounded-xl border border-dashed border-line p-5 text-center text-sm text-ink-muted">
      مفيش مباريات مسجلة في اليوم ده. جرّب يوم تاني من الشريط فوق، أو <Link href="/matches" className="font-bold text-lime underline">ارجع لنهارده</Link>.
    </p>}
  </div>;
}

async function PublishedPreviews() {
  await connection();
  const previews = await getPublishedPreviews(30);
  if (previews.length === 0) return null;
  return <section className="w-full space-y-2" aria-label="معاينات المباريات">
    <h2 className="font-display text-2xl text-lime">معاينات المباريات</h2>
    <ul className="rounded-xl border border-line bg-surface-raised">
      {previews.map((match) => <li key={match._id} className="border-b border-line/60 px-3 py-2 last:border-0">
        <Link href={`/matches/${encodeURIComponent(match.providerEventId)}/preview`} className="text-sm font-bold text-lime hover:underline">{match.previewTitle}</Link>
        <span className="text-xs text-ink-muted"> · {arabicTeamName(match.homeTeam)} × {arabicTeamName(match.awayTeam)} · {matchTimeFormatter.format(new Date(match.kickoffAt))} بتوقيت القاهرة</span>
      </li>)}
    </ul>
  </section>;
}

export default function MatchesPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  return (
    <>
      <SiteHeader active="/matches" />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 pb-10">
        <header className="pt-1">
          <h1 className="font-display text-3xl text-lime">المباريات</h1>
          <p className="mt-2 text-sm leading-7 text-ink-muted">اختار اليوم من الشريط، وشوف نتائج اليوم ده ومواعيد مبارياته، مقسّمة بالدوري.</p>
        </header>
        <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل المباريات...</p>}>
          <MatchesByDay searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={null}>
          <PublishedPreviews />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
