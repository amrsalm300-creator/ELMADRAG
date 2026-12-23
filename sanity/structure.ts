import type { StructureResolver } from "sanity/structure";
import { BIG_TEAMS, FOOTBALL_TYPES, LEAGUE_OPTIONS, OTHER_TEAMS } from "../lib/taxonomy";

// شكل القائمة الجانبية في اللوحة: أخبار الكرة بأقسامها، الألعاب الأخرى، وبعدين الحاجات القديمة.
// أي مقال جديد بتعمله من جوه قسم، التصنيف بتاعه بيتملى لوحده.
export const structure: StructureResolver = (S) => {
  type Prefill = { section: string; footballType?: string; league?: string; team?: string };
  const posts = (title: string, filter: string, prefill: Prefill) => {
    const params = Object.fromEntries(Object.entries(prefill).filter(([, value]) => Boolean(value)));
    return S.documentList()
      .title(title)
      .schemaType("post")
      .filter(`_type == "post" && ${filter}`)
      .params(params)
      .defaultOrdering([{ field: "publishedAt", direction: "desc" }])
      .initialValueTemplates([S.initialValueTemplateItem("post-in-section", params)]);
  };

  const footballType = (value: string, title: string) => {
    const base = `section == "football" && footballType == $footballType`;
    const all = S.listItem().title(`كل ${title}`).child(posts(title, base, { section: "football", footballType: value }));
    if (value === "leagues") {
      return S.listItem().title(title).child(
        S.list().title(title).items([
          all,
          S.divider(),
          ...LEAGUE_OPTIONS.map((league) => S.listItem().title(league.title).child(
            posts(league.title, `${base} && league == $league`, { section: "football", footballType: value, league: league.value }),
          )),
        ]),
      );
    }
    if (value === "ratings" || value === "analysis") {
      return S.listItem().title(title).child(
        S.list().title(title).items([
          all,
          S.divider(),
          ...[...BIG_TEAMS, OTHER_TEAMS].map((team) => S.listItem().title(team.title).child(
            posts(`${title}: ${team.title}`, `${base} && team == $team`, { section: "football", footballType: value, team: team.value }),
          )),
        ]),
      );
    }
    return S.listItem().title(title).child(posts(title, base, { section: "football", footballType: value }));
  };

  return S.list()
    .title("المحتوى")
    .items([
      S.documentTypeListItem("post").title("كل المقالات"),
      S.listItem().title("أخبار الكرة").child(
        S.list().title("أخبار الكرة").items([
          S.listItem().title("كل أخبار الكرة").child(posts("أخبار الكرة", `section == "football"`, { section: "football" })),
          S.divider(),
          ...FOOTBALL_TYPES.map((type) => footballType(type.value, type.title)),
        ]),
      ),
      S.listItem().title("الألعاب الأخرى").child(posts("الألعاب الأخرى", `section == "other"`, { section: "other" })),
      S.divider(),
      S.listItem().title("مقالات قديمة من غير التصنيف الجديد").child(
        S.documentList().title("مقالات قديمة").schemaType("post").filter(`_type == "post" && !defined(section)`)
          .defaultOrdering([{ field: "publishedAt", direction: "desc" }]),
      ),
      S.documentTypeListItem("playerRating").title("تقييم اللاعبين"),
      S.documentTypeListItem("category").title("التصنيفات القديمة"),
    ]);
};
