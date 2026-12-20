import { defineArrayMember, defineField, defineType } from "sanity";

export const postType = defineType({
  name: "post",
  title: "المقالات",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "العنوان",
      type: "string",
      validation: (r) => r.required().max(140),
    }),
    defineField({
      name: "slug",
      title: "الرابط (slug)",
      description: "بالإنجليزي أو أرقام، زي: salah-new-contract",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "category",
      title: "التصنيف",
      type: "reference",
      to: [{ type: "category" }],
      validation: (r) => r.required().error("لازم تختار تصنيف للمقال"),
    }),
    defineField({
      name: "mainImage",
      title: "الصورة الرئيسية",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({ name: "alt", title: "وصف الصورة", type: "string" }),
      ],
    }),
    defineField({
      name: "standingsUpdatedAt",
      title: "تاريخ آخر تحديث للجدول عند المصدر",
      description: "اليوم اللي المصدر نفسه بيقول إن الجدول متحدّث لحدّه. بيظهر على البطاقة، ولو قديم بيبان إنه قديم.",
      type: "date",
    }),
    defineField({
      name: "standingsCompetition",
      title: "الدوري اللي بيخصه الجدول",
      description: "بيحدد بطاقة الترتيب اللي الجدول ده بيظهر فيها في الرئيسية. سيبها فاضية لو الجدول مش لبطاقة.",
      type: "string",
      options: {
        list: [
          { title: "الدوري المصري", value: "egypt" },
          { title: "الدوري السعودي", value: "saudi" },
          { title: "الدوري القطري", value: "qatar" },
          { title: "الدوري الإماراتي", value: "uae" },
          { title: "الدوري التركي", value: "turkey" },
          { title: "الدوري الأمريكي", value: "usa" },
          { title: "الدوري البرازيلي", value: "brazil" },
          { title: "الدوري الأرجنتيني", value: "argentina" },
          { title: "الدوري الإنجليزي", value: "england" },
          { title: "الدوري الإسباني", value: "spain" },
          { title: "الدوري الإيطالي", value: "italy" },
          { title: "الدوري الألماني", value: "germany" },
          { title: "الدوري الفرنساوي", value: "france" },
        ],
      },
    }),
    defineField({
      name: "standingsSource",
      title: "مصدر جدول الترتيب",
      description: "اسم المصدر اللي أرقام الجدول منقولة منه، زي Flashscore.",
      type: "string",
    }),
    defineField({
      name: "standingsSourceUrl",
      title: "رابط مصدر الجدول",
      type: "url",
    }),
    defineField({
      name: "leagueTable",
      title: "جدول ترتيب الدوري",
      description: "بيانات جدول قابلة للعرض كجدول واضح بدل قائمة نصية.",
      type: "array",
      of: [defineArrayMember({
        type: "object",
        name: "leagueTableRow",
        title: "صف فريق",
        fields: [
          defineField({ name: "position", title: "المركز", type: "number", validation: (rule) => rule.required().integer().min(1) }),
          defineField({ name: "team", title: "الفريق", type: "string", validation: (rule) => rule.required() }),
          defineField({ name: "played", title: "لعب", type: "number", validation: (rule) => rule.integer().min(0) }),
          defineField({ name: "won", title: "فاز", type: "number", validation: (rule) => rule.integer().min(0) }),
          defineField({ name: "drawn", title: "تعادل", type: "number", validation: (rule) => rule.integer().min(0) }),
          defineField({ name: "lost", title: "خسر", type: "number", validation: (rule) => rule.integer().min(0) }),
          defineField({ name: "goalsFor", title: "له", type: "number", validation: (rule) => rule.integer().min(0) }),
          defineField({ name: "goalsAgainst", title: "عليه", type: "number", validation: (rule) => rule.integer().min(0) }),
          defineField({ name: "points", title: "النقاط", type: "number", validation: (rule) => rule.integer().min(0) }),
        ],
        preview: { select: { title: "team", subtitle: "position" } },
      })],
    }),
    defineField({
      name: "excerpt",
      title: "مقدمة قصيرة",
      description: "بتظهر في كروت المقالات وفي جوجل.",
      type: "text",
      rows: 3,
      validation: (r) => r.max(300),
    }),
    defineField({
      name: "author",
      title: "الكاتب",
      type: "string",
    }),
    defineField({
      name: "publishedAt",
      title: "تاريخ النشر",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
    }),
    defineField({
      name: "body",
      title: "نص المقال",
      type: "array",
      of: [
        defineArrayMember({ type: "block" }),
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt", title: "وصف الصورة", type: "string" }),
            defineField({ name: "caption", title: "تعليق", type: "string" }),
          ],
        }),
      ],
    }),
  ],
  orderings: [
    { title: "الأحدث", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title", category: "category.title", media: "mainImage" },
    prepare: ({ title, category, media }) => ({
      title,
      subtitle: category ? `📁 ${category}` : "⚠️ من غير تصنيف",
      media,
    }),
  },
});
