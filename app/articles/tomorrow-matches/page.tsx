import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { matchDayWindowDates, matchTimeFormatter } from "@/lib/match-day";
import { getMatchDay } from "@/sanity/lib/fetch";

export const metadata: Metadata = pageMetadata({ title: "مواعيد مباريات الغد | المدرج", description: "قائمة بالمباريات المعلنة للغد ومواعيدها بتوقيت القاهرة.", path: "/articles/tomorrow-matches" });

async function TomorrowSchedule() {
  await connection();
  const date = matchDayWindowDates().tomorrow;
  const matches = await getMatchDay(date);
  const dateLabel = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", dateStyle: "full" }).format(new Date(`${date}T00:00:00.000Z`));
  return <div className="space-y-4">
    <p>{dateLabel}. هذه قائمة بالمباريات المنشورة في جدول الموقع، وكل المواعيد بتوقيت القاهرة.</p>
    {matches.length ? <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface-raised">
      {matches.map((match) => <li key={match._id}>
        <Link href={`/matches/${encodeURIComponent(match.providerEventId)}`} className="grid grid-cols-[1fr_auto] gap-3 p-4 hover:bg-surface">
          <span><span className="block font-bold text-ink">{match.homeTeam} · {match.awayTeam}</span><span className="mt-1 block text-xs text-ink-muted">{match.competition}</span></span>
          <span className="text-end font-bold text-lime">{match.status === "finished" && match.homeScore !== undefined && match.awayScore !== undefined ? `${match.homeScore} - ${match.awayScore}` : matchTimeFormatter.format(new Date(match.kickoffAt))}</span>
        </Link>
      </li>)}
    </ul> : <p className="rounded-xl border border-dashed border-line p-5">لا يوجد جدول منشور لمباريات الغد حتى الآن.</p>}
    <p className="text-xs">تُعرض الأوقات كما وردت في جدول المباريات المتاح؛ قد تتغير بعد تحديث الجهة المنظمة.</p>
  </div>;
}

export default function TomorrowMatchesArticle() {
  return <ContentPage title="مواعيد مباريات الغد" active="/articles">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل جدول الغد...</p>}><TomorrowSchedule /></Suspense>
  </ContentPage>;
}
