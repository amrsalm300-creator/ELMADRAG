import { defineField, defineType } from "sanity";

/**
 * عدّاد المشاهدات لكل مقال، في مستند منفصل عن المقال نفسه علشان كل زيارة
 * ما تعملش نسخة جديدة من المقال. الموقع بيزوّده من /api/views ومش ظاهر في قايمة الاستوديو.
 */
export const postViewsType = defineType({
  name: "postViews",
  title: "مشاهدات مقال",
  type: "document",
  readOnly: true,
  fields: [
    defineField({ name: "post", title: "المقال", type: "reference", to: [{ type: "post" }], weak: true }),
    defineField({ name: "count", title: "عدد المشاهدات", type: "number" }),
  ],
  preview: {
    select: { title: "post.title", count: "count" },
    prepare: ({ title, count }) => ({ title: title ?? "مقال محذوف", subtitle: `${count ?? 0} مشاهدة` }),
  },
});
