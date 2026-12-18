import { BallIcon, CalendarIcon, ChevronLeft, PlayIcon, TrophyIcon } from "./Icons";
import { Card, ReadMore, SectionTitle, Tag, TeamCrest } from "./ui";
import {
  features,
  leagues,
  standings,
  todayMatches,
  topNews,
  videos,
} from "@/lib/sample-data";

const ar = new Intl.NumberFormat("ar-EG");

export function TodayMatches() {
  return (
    <Card className="flex flex-col p-4">
      <div className="mb-3 flex items-center justify-between">
        <SectionTitle icon={<BallIcon className="size-6" />}>مباريات اليوم</SectionTitle>
        <span className="inline-flex items-center gap-1 rounded-full bg-live px-2 py-0.5 text-[11px] font-bold text-white">
          <span className="size-1.5 rounded-full bg-white motion-safe:animate-pulse" aria-hidden="true" />
          LIVE
        </span>
      </div>
      <ul className="flex-1 divide-y divide-line">
        {todayMatches.map((m) => (
          <li key={m.id} className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-3">
            <div className="flex flex-col items-center gap-1 text-xs font-semibold">
              <TeamCrest name={m.home} />
              {m.home}
            </div>
            <div className="flex flex-col items-center">
              <span className="font-display text-3xl leading-none tabular-nums">
                {ar.format(m.homeScore)} - {ar.format(m.awayScore)}
              </span>
              <span className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
                {ar.format(m.minute)}&apos;
                <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 text-xs font-semibold">
              <TeamCrest name={m.away} />
              {m.away}
            </div>
          </li>
        ))}
      </ul>
      <a
        href="#"
        className="mt-2 flex items-center justify-center gap-1.5 rounded-lg bg-surface-sunken py-2 text-sm font-bold text-lime hover:bg-line"
      >
        <CalendarIcon className="size-4" />
        جميع المباريات
      </a>
    </Card>
  );
}

export function Standings() {
  return (
    <Card className="p-4">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
        <TrophyIcon className="size-6 text-lime" />
        جدول ترتيب الدوري الإنجليزي
      </h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-ink-muted">
            <th className="py-2 text-start font-semibold">المركز</th>
            <th className="py-2 text-start font-semibold">الفريق</th>
            <th className="py-2 text-end font-semibold">النقاط</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((r) => (
            <tr key={r.pos} className="border-b border-line/60 last:border-0">
              <td className="py-2 font-bold tabular-nums">{ar.format(r.pos)}</td>
              <td className="py-2">
                <span className="flex items-center gap-2">
                  <TeamCrest name={r.team} size="sm" />
                  {r.team}
                </span>
              </td>
              <td className="py-2 text-end font-bold tabular-nums">{ar.format(r.pts)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <a href="#" className="mt-3 flex items-center justify-center gap-1 text-sm font-bold text-lime">
        الجدول الكامل
        <ChevronLeft className="size-4" />
      </a>
    </Card>
  );
}

export function FeatureCards() {
  return (
    <>
      {features.map((f) => (
        <article
          key={f.id}
          className="pitch-placeholder relative flex min-h-56 overflow-hidden rounded-xl border border-line"
        >
          <div className="absolute inset-0 bg-linear-to-l from-surface via-surface/70 to-transparent" aria-hidden="true" />
          <div className="relative flex max-w-[70%] flex-col items-start gap-3 p-5">
            <Tag>{f.tag}</Tag>
            <h3 className="font-display text-2xl leading-snug">{f.title}</h3>
            <ReadMore size="sm" />
          </div>
        </article>
      ))}
    </>
  );
}

export function LeaguesStrip() {
  return (
    <Card className="flex items-stretch overflow-hidden">
      <div className="flex w-36 shrink-0 items-center justify-center bg-lime p-4 text-center font-display text-2xl leading-tight text-on-lime">
        الدوريات الأوروبية
      </div>
      <ul className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-4 py-3">
        {leagues.map((l) => (
          <li key={l}>
            <a href="#" className="flex w-24 flex-col items-center gap-2 text-center text-xs font-semibold hover:text-lime">
              <span className="grid size-12 place-items-center rounded-xl border border-line bg-surface-sunken text-lime">
                <TrophyIcon className="size-6" />
              </span>
              {l}
            </a>
          </li>
        ))}
      </ul>
      <div className="hidden shrink-0 items-center px-4 md:flex">
        <a
          href="#"
          className="flex items-center gap-1 rounded-lg border border-lime px-3 py-1.5 text-xs font-bold text-lime hover:bg-lime hover:text-on-lime"
        >
          جميع البطولات
          <ChevronLeft className="size-4" />
        </a>
      </div>
    </Card>
  );
}

export function TopNews() {
  return (
    <Card className="p-4">
      <div className="mb-4">
        <Tag className="font-display text-xl">أهم الأخبار</Tag>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {topNews.map((n) => (
          <article key={n.id} className="overflow-hidden rounded-lg bg-ink text-surface">
            <div className="pitch-placeholder aspect-[16/10]" aria-hidden="true" />
            <div className="p-3">
              <h3 className="text-sm leading-6 font-bold">{n.title}</h3>
              <p className="mt-1 text-xs text-surface/60">{n.time}</p>
            </div>
          </article>
        ))}
      </div>
    </Card>
  );
}

export function LatestVideos() {
  const [main, ...rest] = videos;
  return (
    <Card className="p-4">
      <div className="mb-4">
        <SectionTitle icon={<PlayIcon className="size-6 rounded-full bg-lime p-1 text-on-lime" />}>
          أحدث الفيديوهات
        </SectionTitle>
      </div>
      <a href="#" className="pitch-placeholder relative block aspect-video overflow-hidden rounded-lg">
        <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <span className="grid size-14 place-items-center rounded-full bg-surface/70 text-ink">
            <PlayIcon className="size-7" />
          </span>
        </span>
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-linear-to-t from-surface to-transparent p-3">
          <span className="font-bold">{main.title}</span>
          <span className="rounded bg-surface/80 px-1.5 text-xs tabular-nums">{main.duration}</span>
        </span>
      </a>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {rest.map((v) => (
          <a key={v.id} href="#" className="block overflow-hidden rounded-lg border border-line">
            <span className="pitch-placeholder relative block aspect-video">
              <span className="absolute bottom-1.5 left-1.5 rounded bg-surface/80 px-1.5 text-xs tabular-nums">
                {v.duration}
              </span>
            </span>
            <span className="block p-2 text-xs font-bold">{v.title}</span>
          </a>
        ))}
      </div>
    </Card>
  );
}
