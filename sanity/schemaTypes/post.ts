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
