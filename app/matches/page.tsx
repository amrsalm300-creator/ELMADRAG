import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { JsonLd, breadcrumbJsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { DayStripScroller } from "@/components/DayStripScroller";
import { SiteFooter } from "@/components/SiteFooter";
import { arabicTeamName, dateInCairo, matchTimeFormatter } from "@/lib/match-day";
import { groupByLeague } from "@/lib/match-leagues";
import { getMatchDay, getMatchDaysInMonth, getPublishedPreviews } from "@/sanity/lib/fetch";
import { urlFor } from "@/sanity/lib/image";
import type { MatchDayItem } from "@/lib/match-day";

const TITLE = "المباريات: النتائج والمواعيد | المدرج";
const DESCRIPTION = "مواعيد مباريات النهارده وبكره ونتايجها بتوقيت القاهرة، والقنوات الناقلة ومعاينات أهم الماتشات.";

/**
 * الميتاداتا بتتبني من نفس باراميتر اليوم اللي الصفحة بتعرضه:
 * اليوم اللي فيه مباريات بيتفهرس ويعمل canonical لنفسه، واليوم الفاضي أو التاريخ
 * الغلط بترجع noindex,follow. نهارده نفسه هو نفس محتوى /matches فكانونيكاله للأصل.
 */
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ date?: string }> }): Promise<Metadata> {
  const { date: dateParam } = await searchParams;
  if (!dateParam) return pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/matches" });
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(dateParam)) return pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/matches", noindex: true });
  if (dateParam === dateInCairo()) return pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/matches" });
  const matches = await getMatchDay(dateParam);
  return pageMetadata({ title: TITLE, description: DESCRIPTION, path: `/matches?date=${dateParam}`, noindex: matches.length === 0 });
}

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

const previewDate = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", weekday: "long", day: "numeric", month: "long" });

/** كارت معاينة: الصورة البارزة وعليها البطولة، وتحتها العنوان والفريقين والميعاد والقنوات. */
function PreviewCard({ match }: { match: MatchDayItem }) {
  const home = arabicTeamName(match.homeTeam);
  const away = arabicTeamName(match.awayTeam);
  const channels = (match.previewChannels ?? []).map((entry) => entry.channel).filter(Boolean).join(" · ");
  return <li>
    <Link href={`/matches/${encodeURIComponent(match.providerEventId)}/preview`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface-raised transition-colors hover:border-lime">
      <span className="relative block aspect-video w-full overflow-hidden">
        {match.previewImage?.asset ? (
          <Image src={urlFor(match.previewImage).width(800).height(450).url()} alt={match.previewImageAlt ?? ""} fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <span className="pitch-placeholder flex h-full w-full items-center justify-center p-3 text-center font-display text-xl text-white">{home} × {away}</span>
        )}
        {match.competition && <span className="absolute top-2 start-2 rounded-md bg-lime px-2 py-0.5 text-[11px] font-bold text-on-lime shadow">{match.competition}</span>}
      </span>
      <span className="flex flex-1 flex-col gap-1.5 p-3">
        <span className="line-clamp-2 text-base font-bold leading-snug group-hover:text-lime">{match.previewTitle}</span>
        <span className="text-xs text-ink-muted">{home} × {away}</span>
        <span className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-[11px] text-ink-muted">
          <time dateTime={match.kickoffAt} className="font-bold text-ink">{previewDate.format(new Date(match.kickoffAt))} · {matchTimeFormatter.format(new Date(match.kickoffAt))}</time>
          {channels && <span>📺 {channels}</span>}
        </span>
      </span>
    </Link>
  </li>;
}

async function PublishedPreviews() {
  await connection();
  const previews = await getPublishedPreviews(30);
  if (previews.length === 0) return null;
  return <section className="w-full space-y-3" aria-label="معاينات المباريات">
    <h2 className="font-display text-2xl text-lime">معاينات المباريات</h2>
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {previews.map((match) => <PreviewCard key={match._id} match={match} />)}
    </ul>
  </section>;
}

export default function MatchesPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  return (
    <>
      <SiteHeader active="/matches" />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 pb-10">
        <JsonLd data={[
          { "@context": "https://schema.org", "@type": "CollectionPage", name: "المباريات", url: absoluteUrl("/matches") },
          breadcrumbJsonLd([{ name: "الرئيسية", path: "/" }, { name: "المباريات", path: "/matches" }]),
        ]} />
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
