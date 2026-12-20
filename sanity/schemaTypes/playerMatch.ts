import { defineField, defineType } from "sanity";

export const playerMatchType = defineType({
  name: "playerMatch",
  title: "تقييم لاعب في مباراة",
  type: "document",
  fields: [
    defineField({ name: "season", title: "الموسم", type: "string", validation: (r) => r.required() }),
    defineField({ name: "matchId", title: "معرّف المباراة", type: "string", validation: (r) => r.required() }),
    defineField({ name: "matchDate", title: "التاريخ", type: "string", validation: (r) => r.required() }),
    defineField({ name: "competition", title: "المسابقة", type: "string" }),
    defineField({ name: "team", title: "الفريق", type: "string" }),
    defineField({ name: "opponent", title: "الخصم", type: "string" }),
    defineField({ name: "player", title: "اللاعب", type: "string", validation: (r) => r.required() }),
    defineField({ name: "playerId", title: "معرّف اللاعب", type: "string", validation: (r) => r.required() }),
    defineField({ name: "positionGroup", title: "المركز", type: "string", options: { list: ["GK", "DF", "MF", "FW"] } }),
    defineField({ name: "started", title: "أساسي", type: "boolean" }),
    defineField({ name: "minutes", title: "الدقائق", type: "number" }),
    defineField({ name: "goals", title: "أهداف", type: "number" }),
    defineField({ name: "assists", title: "صناعة أهداف", type: "number" }),
    defineField({ name: "ownGoals", title: "أهداف في مرماه", type: "number" }),
    defineField({ name: "yellowCards", title: "كروت صفراء", type: "number" }),
    defineField({ name: "redCards", title: "كروت حمراء", type: "number" }),
    defineField({ name: "result", title: "النتيجة", type: "string", options: { list: ["W", "D", "L"] } }),
    defineField({ name: "rating", title: "تقييم المباراة", type: "number", validation: (r) => r.required() }),
    defineField({ name: "formulaVersion", title: "إصدار الصيغة", type: "string" }),
    defineField({ name: "sourceName", title: "المصدر", type: "string" }),
    defineField({ name: "sourceUrl", title: "رابط المصدر", type: "url" }),
  ],
  preview: {
    select: { title: "player", subtitle: "matchDate" },
  },
});
