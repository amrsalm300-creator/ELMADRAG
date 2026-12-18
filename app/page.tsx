import { Logo } from "@/components/Logo";
import { MatchCard, type Match } from "@/components/MatchCard";

// بيانات تجريبية لحد ما نربط مصدر نتايج حقيقي
const matches: Match[] = [
  {
    id: "1",
    competition: "الدوري · الجولة ١٢",
    home: "الفريق أ",
    away: "الفريق ب",
    homeScore: 2,
    awayScore: 1,
    status: { kind: "live", minute: 67 },
  },
  {
    id: "2",
    competition: "الكأس · دور الـ١٦",
    home: "الفريق ج",
    away: "الفريق د",
    homeScore: 0,
    awayScore: 0,
    status: { kind: "finished" },
  },
  {
    id: "3",
    competition: "الدوري · الجولة ١٢",
    home: "الفريق هـ",
    away: "الفريق و",
    status: { kind: "upcoming", kickoff: "٩:٠٠ م" },
  },
];

const nav = ["الرئيسية", "الماتشات", "الأخبار", "الترتيب", "التحليلات"];

export default function Home() {
  return (
    <>
      <header className="bg-stadium">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-4">
          <Logo />
          <nav aria-label="القائمة الرئيسية" className="hidden gap-6 text-sm font-semibold text-ink-muted md:flex">
            {nav.map((item, i) => (
              <a
                key={item}
                href="#"
                className={i === 0 ? "text-floodlight" : "transition-colors hover:text-ink"}
              >
                {item}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
        <section className="mb-12">
          <p className="mb-2 text-sm font-semibold text-floodlight-ink">من قلب المدرج</p>
          <h1 className="font-display text-5xl leading-tight md:text-6xl">الكورة زي ما بتتشاف من فوق</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-muted">
            نتايج مباشرة، وأخبار، وتحليلات بلغة المشجع ومبنية على الأرقام.
          </p>
          <a
            href="#matches"
            className="mt-6 inline-flex h-11 items-center rounded-lg bg-floodlight px-5 font-semibold text-on-floodlight transition-opacity hover:opacity-90"
          >
            ماتشات النهارده
          </a>
        </section>

        <section id="matches" aria-labelledby="matches-title">
          <h2 id="matches-title" className="mb-6 text-2xl font-bold">
            ماتشات النهارده
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {matches.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface-sunken">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-ink-muted">© المدرج · elmadrag</div>
      </footer>
    </>
  );
}
