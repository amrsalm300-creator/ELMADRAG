import type { MatchPlayerStats } from "@/lib/ratings/match-player-stats";

const sections = [
  {
    title: "الدفاع",
    fields: [
      ["tacklesWon", "تدخلات فائزة"],
      ["interceptions", "اعتراضات"],
      ["clearances", "تشتيتات"],
    ],
  },
  {
    title: "الالتحامات الهوائية",
    fields: [["aerialDuels", "فاز بها من إجمالي الالتحامات"]],
  },
  {
    title: "التمرير",
    fields: [
      ["passes", "تمريرات مكتملة / محاولات"],
      ["keyPasses", "تمريرات مفتاحية"],
    ],
  },
  {
    title: "الهجوم",
    fields: [
      ["goals", "أهداف"],
      ["assists", "تمريرات حاسمة"],
      ["shots", "تسديدات على المرمى / إجمالي التسديدات"],
    ],
  },
] as const;

export function PlayerMatchStats({ stats }: { stats: MatchPlayerStats }) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-2">
        {sections.map((section) => {
          const items = section.fields.flatMap(([key, label]) => {
            const value = stats[key];
            return value === undefined ? [] : [{ label, value }];
          });
          if (items.length === 0) return null;
          return (
            <section key={section.title} className="rounded-xl border border-line bg-surface-raised p-3 md:p-4">
              <h4 className="font-display text-base text-lime">{section.title}</h4>
              <dl className="mt-2 grid gap-2">
                {items.map((item) => (
                  <div key={item.label} className="flex min-h-12 items-center justify-between gap-3 rounded-lg bg-surface-sunken px-3 py-2">
                    <dt className="text-sm leading-6 text-ink-muted">{item.label}</dt>
                    <dd dir="ltr" className="shrink-0 text-start text-base font-bold tabular-nums text-ink">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>
      <p className="border-t border-line pt-2 text-xs leading-6 text-ink-muted">
        المصدر: {" "}
        <a className="font-bold text-lime underline decoration-dotted" href="https://www.sofascore.com/football/match/chelsea-manchester-city/rN" target="_blank" rel="noreferrer">
          SofaScore، إحصائيات اللاعبين
        </a>
        {" · "}
        <a className="font-bold text-lime underline decoration-dotted" href="https://www.espn.com/soccer/player-stats/_/gameId/401878742" target="_blank" rel="noreferrer">
          ESPN، إحصائيات اللاعبين
        </a>
      </p>
    </div>
  );
}
