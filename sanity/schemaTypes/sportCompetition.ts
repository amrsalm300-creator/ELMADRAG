import { defineArrayMember, defineField, defineType } from "sanity";

export const sportCompetitionType = defineType({
  name: "sportCompetition",
  title: "بطولات الرياضات الأخرى",
  type: "document",
  fields: [
    defineField({
      name: "sportSlug",
      title: "الرياضة",
      type: "string",
      options: { list: [
        { title: "تنس", value: "tennis" },
        { title: "كرة اليد", value: "handball" },
        { title: "الكرة الطائرة", value: "volleyball" },
        { title: "كرة السلة", value: "basketball" },
        { title: "رياضات أخرى", value: "other" },
      ] },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "title", title: "اسم البطولة", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "slug", title: "الرابط", type: "slug", options: { source: "title", maxLength: 96 }, validation: (rule) => rule.required() }),
    defineField({ name: "season", title: "الموسم", type: "string" }),
    defineField({ name: "sourceName", title: "مصدر الجدول", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "sourceUrl", title: "رابط المصدر", type: "url", validation: (rule) => rule.required().uri({ scheme: ["https"] }) }),
    defineField({ name: "updatedAt", title: "آخر تحديث للبيانات", type: "datetime", validation: (rule) => rule.required() }),
    defineField({
      name: "standings",
      title: "جدول الترتيب",
      type: "array",
      of: [defineArrayMember({
        type: "object",
        name: "standingRow",
        title: "فريق",
        fields: [
          defineField({ name: "position", title: "المركز", type: "number", validation: (rule) => rule.required().integer().min(1) }),
          defineField({ name: "team", title: "الفريق", type: "string", validation: (rule) => rule.required() }),
          defineField({ name: "played", title: "لعب", type: "number", validation: (rule) => rule.integer().min(0) }),
          defineField({ name: "won", title: "فاز", type: "number", validation: (rule) => rule.integer().min(0) }),
          defineField({ name: "drawn", title: "تعادل", type: "number", validation: (rule) => rule.integer().min(0) }),
          defineField({ name: "lost", title: "خسر", type: "number", validation: (rule) => rule.integer().min(0) }),
          defineField({ name: "points", title: "النقاط", type: "number", validation: (rule) => rule.integer().min(0) }),
        ],
        preview: { select: { title: "team", subtitle: "position" } },
      })],
      validation: (rule) => rule.min(1),
    }),
  ],
  orderings: [{ title: "اسم البطولة", name: "titleAsc", by: [{ field: "title", direction: "asc" }] }],
  preview: { select: { title: "title", sport: "sportSlug", season: "season" }, prepare: ({ title, sport, season }) => ({ title, subtitle: [sport, season].filter(Boolean).join(" · ") }) },
});
