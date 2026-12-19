import { defineField, defineType } from "sanity";

export const categoryType = defineType({
  name: "category",
  title: "التصنيفات",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "اسم التصنيف",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "الرابط (slug)",
      description: "بالإنجليزي، زي: transfers أو analysis. اضغط Generate يتعمل لوحده.",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "description",
      title: "وصف قصير",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "order",
      title: "الترتيب في القائمة",
      description: "رقم أصغر يظهر الأول.",
      type: "number",
      initialValue: 10,
    }),
  ],
  orderings: [
    { title: "الترتيب", name: "orderAsc", by: [{ field: "order", direction: "asc" }] },
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});
