import { defineField, defineType } from "sanity";

export const matchDayType = defineType({
  name: "matchDay",
  title: "مباريات اليوم",
  type: "document",
  fields: [
    defineField({
      name: "providerEventId",
      title: "معرّف المباراة من المصدر",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "matchDate",
      title: "تاريخ المباراة في القاهرة",
      description: "يوم المباراة بعد تحويل موعد البداية إلى توقيت القاهرة.",
      type: "date",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "competition",
      title: "البطولة",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "homeTeam", title: "الفريق صاحب الأرض", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "awayTeam", title: "الفريق الضيف", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "kickoffAt",
      title: "موعد البداية",
      description: "وقت المصدر بصيغة UTC، ويُعرض للمستخدم بتوقيت القاهرة.",
      type: "datetime",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "status",
      title: "حالة المباراة",
      type: "string",
      options: {
        list: [
          { title: "لم تبدأ", value: "scheduled" },
          { title: "جارية", value: "inProgress" },
          { title: "انتهت", value: "finished" },
          { title: "مؤجلة أو ملغاة", value: "postponed" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "homeScore", title: "أهداف صاحب الأرض", type: "number", validation: (rule) => rule.integer().min(0) }),
    defineField({ name: "awayScore", title: "أهداف الضيف", type: "number", validation: (rule) => rule.integer().min(0) }),
    defineField({
      name: "liveMinute",
      title: "دقيقة اللعب الحالية",
      description: "تُعبّأ فقط لو المصدر أعاد دقيقة مباشرة للمباراة الجارية.",
      type: "string",
    }),
    defineField({ name: "providerUpdatedAt", title: "آخر تحديث من المصدر", type: "datetime" }),
    defineField({
      name: "previewPublished",
      title: "المعاينة منشورة",
      description: "لما تكون مفعّلة، المعاينة بتظهر في صفحة المباريات وفي الرئيسية.",
      type: "boolean",
      initialValue: false,
    }),
    defineField({ name: "previewTitle", title: "عنوان المعاينة", type: "string" }),
    defineField({
      name: "previewBody",
      title: "نص المعاينة",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "previewImage",
      title: "صورة المعاينة",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({ name: "previewImageAlt", title: "وصف صورة المعاينة", type: "string" }),
    defineField({
      name: "previewChannels",
      title: "القنوات الناقلة",
      description: "قناة أو أكثر، ولكل قناة المعلق لو موجود.",
      type: "array",
      of: [
        {
          type: "object",
          name: "previewChannel",
          title: "قناة",
          fields: [
            defineField({ name: "channel", title: "اسم القناة", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "commentator", title: "المعلق", type: "string" }),
          ],
          preview: { select: { title: "channel", subtitle: "commentator" } },
        },
      ],
    }),
    defineField({
      name: "sourceUrl",
      title: "صفحة المباراة في المصدر",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["https"] }),
    }),
  ],
  orderings: [{ title: "موعد البداية", name: "kickoffAsc", by: [{ field: "kickoffAt", direction: "asc" }] }],
  preview: {
    select: { title: "homeTeam", subtitle: "matchDate", competition: "competition" },
    prepare: ({ title, subtitle, competition }) => ({ title: title ? `${title} · ${competition ?? ""}` : "مباراة", subtitle }),
  },
});
