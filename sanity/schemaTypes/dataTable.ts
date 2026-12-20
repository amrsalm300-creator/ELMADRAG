import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * جدول بيانات جوه نص المقال: جدول ترتيب أو جدول نتائج.
 *
 * الشكل اللي المحرر بيكتبه: عنوان للجدول، أعمدة لكل واحد عنوان ومحاذاة،
 * وصفوف كل صف فيه خلايا بنفس ترتيب الأعمدة. العمود الأول اسم الفريق أو العنصر،
 * وباقي الأعمدة أرقام بتتعرض بمحاذاة واحدة وخط جدولي عشان تتراص.
 */
export const dataTableType = defineType({
  name: "dataTable",
  title: "جدول بيانات",
  type: "object",
  fields: [
    defineField({
      name: "caption",
      title: "عنوان الجدول",
      description: "سطر فوق الجدول، زي: ترتيب الدوري المصري 2026/2027.",
      type: "string",
      validation: (rule) => rule.max(140),
    }),
    defineField({
      name: "columns",
      title: "الأعمدة",
      description: "أول عمود هو الاسم (فريق/لاعب)، وباقي الأعمدة أرقام.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "dataTableColumn",
          fields: [
            defineField({ name: "title", title: "عنوان العمود", type: "string", validation: (rule) => rule.required() }),
            defineField({
              name: "align",
              title: "المحاذاة",
              type: "string",
              options: {
                list: [
                  { title: "يمين (بداية السطر)", value: "start" },
                  { title: "شمال (نهاية السطر)", value: "end" },
                ],
                layout: "radio",
              },
              initialValue: "end",
            }),
          ],
          preview: { select: { title: "title", subtitle: "align" } },
        }),
      ],
      validation: (rule) => rule.min(2).max(10),
    }),
    defineField({
      name: "rows",
      title: "الصفوف",
      description: "كل صف فيه خلية لكل عمود، بنفس ترتيب الأعمدة.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "dataTableRow",
          fields: [
            defineField({
              name: "cells",
              title: "الخلايا",
              type: "array",
              of: [{ type: "string" }, { type: "number" }],
              validation: (rule) => rule.min(2).max(10),
            }),
          ],
          preview: { select: { title: "cells" } },
        }),
      ],
    }),
    defineField({
      name: "highlightRow",
      title: "رقم الصف المميز (اختياري)",
      description: "لو عايز صف واحد يبان مميز (زي المتصدر). الرقم يبدأ من ١.",
      type: "number",
      validation: (rule) => rule.integer().min(1),
    }),
    defineField({ name: "source", title: "المصدر", description: "اسم المصدر اللي الأرقام منه.", type: "string" }),
  ],
  preview: {
    select: { title: "caption", rows: "rows" },
    prepare: ({ title, rows }) => ({ title: title ?? "جدول بيانات", subtitle: rows ? `${rows.length} صف` : "بدون صفوف" }),
  },
});
