import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * تقييم المدرج للاعب: بيتكتب من سكربت الحساب، مش بإيد.
 * كل بند داخل السكور متخزّن معاه قيمته وترتيبه المئوي ووزنه، علشان الصفحة تعرض السبب.
 */
export const playerRatingType = defineType({
  name: "playerRating",
  title: "تقييم اللاعبين",
  type: "document",
  fields: [
    defineField({
      name: "player",
      title: "اسم اللاعب",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "الرابط (slug)",
      type: "slug",
      options: { source: "player", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({ name: "club", title: "النادي", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "league",
      title: "الدوري",
      type: "string",
      initialValue: "الدوري الإنجليزي الممتاز",
      validation: (r) => r.required(),
    }),
    defineField({ name: "season", title: "الموسم", type: "string", initialValue: "2026/27" }),
    defineField({
      name: "positionGroup",
      title: "المركز",
      description: "المقارنة بتحصل بين لاعيبة نفس المركز بس.",
      type: "string",
      options: {
        list: [
          { title: "مهاجم", value: "FW" },
          { title: "وسط", value: "MF" },
          { title: "دفاع", value: "DF" },
          { title: "حراسة", value: "GK" },
        ],
        layout: "radio",
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "minutes", title: "الدقائق", type: "number", validation: (r) => r.min(0) }),
    defineField({ name: "appearances", title: "المباريات", type: "number", validation: (r) => r.min(0) }),
    defineField({ name: "goals", title: "أهداف", type: "number", validation: (r) => r.min(0) }),
    defineField({ name: "assists", title: "صناعة أهداف", type: "number", validation: (r) => r.min(0) }),
    defineField({ name: "shots", title: "تسديدات", type: "number", validation: (r) => r.min(0) }),
    defineField({
      name: "shotsOnTarget",
      title: "تسديدات على المرمى",
      type: "number",
      validation: (r) => r.min(0),
    }),
    defineField({
      name: "score",
      title: "التقييم (0–100)",
      type: "number",
      validation: (r) => r.required().min(0).max(100),
    }),
    defineField({
      name: "components",
      title: "بنود التقييم",
      description: "كل بند بقيمته وترتيبه المئوي ووزنه، علشان القاريء يشوف الحساب.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "ratingComponent",
          fields: [
            defineField({ name: "key", title: "المفتاح", type: "string" }),
            defineField({ name: "label", title: "اسم البند", type: "string" }),
            defineField({ name: "value", title: "القيمة", type: "number" }),
            defineField({ name: "percentile", title: "الترتيب المئوي", type: "number" }),
            defineField({ name: "weight", title: "الوزن", type: "number" }),
            defineField({ name: "points", title: "النقاط", type: "number" }),
          ],
          preview: { select: { title: "label", subtitle: "key" } },
        }),
      ],
    }),
    defineField({
      name: "sourceName",
      title: "مصدر الأرقام",
      type: "string",
      initialValue: "FBref (بيانات أوبتا)",
    }),
    defineField({ name: "sourceUrl", title: "رابط المصدر", type: "url" }),
    defineField({ name: "retrievedAt", title: "تاريخ سحب الأرقام", type: "date" }),
    defineField({ name: "methodologyVersion", title: "نسخة طريقة الحساب", type: "string", initialValue: "v1" }),
  ],
  orderings: [{ title: "الأعلى تقييمًا", name: "scoreDesc", by: [{ field: "score", direction: "desc" }] }],
  preview: {
    select: { title: "player", club: "club", score: "score" },
    prepare: ({ title, club, score }) => ({
      title,
      subtitle: `${club ?? ""}${score != null ? ` — ${score}` : ""}`,
    }),
  },
});
