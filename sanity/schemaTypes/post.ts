import { defineArrayMember, defineField, defineType } from "sanity";
import { FOOTBALL_TYPES, LEAGUE_OPTIONS, SECTIONS, TEAM_OPTIONS, classifyPost, kindLabel } from "../../lib/taxonomy";

type PostDoc = { section?: string; footballType?: string; category?: unknown; league?: string; team?: string };
const doc = (context: { document?: unknown }) => (context.document ?? {}) as PostDoc;
const isFootball = (d: PostDoc) => d.section === "football";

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
      description: "بالإنجليزي أو أرقام، زي: salah-new-contract. مقالات «موعد مباراة …» لازم يكون فيها اسمين الفريقين والتاريخ، زي: coventry-city-chelsea-2026-12-27",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required().custom((value, context) => {
        // مقالات مواعيد المباريات: الرابط إنجليزي وفيه التاريخ، علشان الرابط يبقى ثابت ومقروء.
        const title = String((context.document?.title as string | undefined) ?? "");
        if (!/موعد\s+(?:مباراة|لقاء)/u.test(title)) return true;
        const current = (value as { current?: string } | undefined)?.current ?? "";
        if (!current) return true;
        return /^[a-z0-9]+(?:-[a-z0-9]+)*-\d{4}-\d{2}-\d{2}$/u.test(current)
          ? true
          : "مقال موعد مباراة: الرابط لازم يكون إنجليزي وفيه اسمين الفريقين والتاريخ، زي: coventry-city-chelsea-2026-12-27";
      }),
    }),
    defineField({
      name: "canonicalUrl",
      title: "الرابط الأساسي (canonical)",
      description: "لو المقال ده نسخة قديمة أو مكررة من مقال تاني عن نفس المباراة، حط هنا رابط المقال الأصلي كامل (https://elmadrag.com/articles/…). جوجل بيفهرس الأصلي بس، والصفحة دي بتفضل شغالة للناس.",
      type: "url",
      validation: (r) => r.uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "section",
      title: "التصنيف",
      description: "أخبار الكرة ولا الألعاب الأخرى.",
      type: "string",
      options: { list: SECTIONS.map(({ value, title }) => ({ value, title })), layout: "radio", direction: "horizontal" },
      validation: (r) => r.custom((value, context) =>
        value || doc(context).category ? true : "لازم تختار التصنيف: أخبار الكرة أو الألعاب الأخرى"),
    }),
    defineField({
      name: "footballType",
      title: "نوع الخبر",
      description: "المقال بيظهر في أخبار الكرة وكمان في القسم ده.",
      type: "string",
      options: { list: FOOTBALL_TYPES.map(({ value, title }) => ({ value, title })), layout: "radio" },
      hidden: ({ document }) => !isFootball((document ?? {}) as PostDoc),
      validation: (r) => r.custom((value, context) =>
        !isFootball(doc(context)) || value ? true : "اختار نوع الخبر"),
    }),
    defineField({
      name: "league",
      title: "الدوري",
      description: "المقال بيظهر في صفحة الدوري ده.",
      type: "string",
      options: { list: LEAGUE_OPTIONS },
      hidden: ({ document, value }) => {
        const d = (document ?? {}) as PostDoc;
        return !value && !(isFootball(d) && d.footballType === "leagues");
      },
      validation: (r) => r.custom((value, context) => {
        const d = doc(context);
        return isFootball(d) && d.footballType === "leagues" && !value ? "اختار الدوري" : true;
      }),
    }),
    defineField({
      name: "team",
      title: "الفريق",
      description: "الفريق اللي التقييم أو التحليل بتاعه. لو مش من الفرق الكبرى اختار \"فرق أخرى\".",
      type: "string",
      options: { list: TEAM_OPTIONS },
      hidden: ({ document, value }) => {
        const d = (document ?? {}) as PostDoc;
        return !value && !(isFootball(d) && (d.footballType === "ratings" || d.footballType === "analysis"));
      },
      validation: (r) => r.custom((value, context) => {
        const d = doc(context);
        return isFootball(d) && (d.footballType === "ratings" || d.footballType === "analysis") && !value ? "اختار الفريق" : true;
      }),
    }),
    defineField({
      name: "category",
      title: "التصنيف القديم",
      description: "من النظام القديم، موجود في المقالات القديمة بس. المقالات الجديدة مش محتاجاه.",
      type: "reference",
      to: [{ type: "category" }],
      hidden: ({ value }) => !value,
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
        defineArrayMember({ type: "dataTable" }),
      ],
    }),
  ],
  orderings: [
    { title: "الأحدث", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title", section: "section", footballType: "footballType", league: "league", team: "team", categorySlug: "category.slug.current", media: "mainImage" },
    prepare: ({ title, section, footballType, league, team, categorySlug, media }) => ({
      title,
      subtitle: section || categorySlug
        ? `📁 ${kindLabel(classifyPost({ title: title ?? "", section, footballType, league, team, category: categorySlug ? { slug: categorySlug } : null }))}`
        : "⚠️ من غير تصنيف",
      media,
    }),
  },
});
