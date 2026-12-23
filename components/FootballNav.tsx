import Link from "next/link";
import { BIG_TEAMS, FOOTBALL_TYPES, LEAGUE_OPTIONS, OTHER_TEAMS, type FootballType } from "@/lib/taxonomy";

const chip = (active: boolean) =>
  `shrink-0 rounded-lg border border-line px-3 py-1 text-sm font-bold ${active ? "bg-lime text-on-lime" : "text-ink-muted hover:text-lime"}`;

/**
 * أقسام أخبار الكرة: الكل، وبعدين نوع الخبر. في التقييمات والتحليل بيظهر صف الفرق،
 * وفي الدوريات صف الدوريات.
 */
export function FootballNav({ type, team, league }: { type?: FootballType | null; team?: string | null; league?: string | null }) {
  const typeHref = (value: FootballType) => (value === "analysis" ? "/analysis" : `/articles?type=${value}`);
  const base = type === "analysis" ? "/analysis?" : `/articles?type=${type}&`;
  return (
    <div className="space-y-2">
      <nav aria-label="أقسام أخبار الكرة" className="flex gap-2 overflow-x-auto pb-1">
        <Link href="/articles" aria-current={!type ? "page" : undefined} className={chip(!type)}>كل أخبار الكرة</Link>
        {FOOTBALL_TYPES.map((item) => (
          <Link key={item.value} href={typeHref(item.value)} aria-current={type === item.value ? "page" : undefined} className={chip(type === item.value)}>
            {item.title}
          </Link>
        ))}
      </nav>
      {(type === "ratings" || type === "analysis") && (
        <nav aria-label="الفرق" className="flex gap-2 overflow-x-auto pb-1">
          <Link href={base.slice(0, -1)} className={chip(!team)}>كل الفرق</Link>
          {[...BIG_TEAMS, OTHER_TEAMS].map((item) => (
            <Link key={item.value} href={`${base}team=${item.value}`} aria-current={team === item.value ? "page" : undefined} className={chip(team === item.value)}>
              {item.title}
            </Link>
          ))}
        </nav>
      )}
      {type === "leagues" && (
        <nav aria-label="الدوريات" className="flex gap-2 overflow-x-auto pb-1">
          <Link href="/articles?type=leagues" className={chip(!league)}>كل الدوريات</Link>
          {LEAGUE_OPTIONS.map((item) => (
            <Link key={item.value} href={`/articles?type=leagues&league=${item.value}`} aria-current={league === item.value ? "page" : undefined} className={chip(league === item.value)}>
              {item.title}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
