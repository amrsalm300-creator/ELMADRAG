/*
 * الكتّاب اللي بيوقعوا مقالات المدرج.
 * الاسم هنا هو نفسه اللي بيظهر في سطر الكاتب جوه المقال، وفي بيانات Article المنظمة،
 * وليه صفحة كاتب على /authors/<slug> فيها مقالاته.
 */
import { classifyPost } from "@/lib/taxonomy";

export type Author = {
  slug: string;
  name: string;
  role: string;
};

export const AUTHORS: Author[] = [
  { slug: "amr-salem", name: "عمرو سالم", role: "المسؤول عن المدرج" },
  { slug: "youssef-amr-salem", name: "يوسف عمرو سالم", role: "محرر" },
];

/** المسؤول عن المدرج: اسمه بيظهر في آخر كل مقال، وفي صفحة من نحن، وفي بيانات الناشر. */
export const ACCOUNTABLE_EDITOR: Author = AUTHORS[0];

export const authorPath = (author: Author) => `/authors/${author.slug}`;

export const authorBySlug = (slug: string): Author | null => AUTHORS.find((author) => author.slug === slug) ?? null;

/** بنطابق الاسم زي ما هو مكتوب في Sanity بالظبط. مش بنخمّن كاتب لمقال مش معروف. */
export const authorByName = (name?: string | null): Author | null => {
  const clean = name?.trim();
  if (!clean) return null;
  return AUTHORS.find((author) => author.name === clean) ?? null;
};

/**
 * القسمة على الكتّاب قاعدة على تصنيف المقال، مش قايمة سلاجات:
 * كل مقال تصنيفه «تحليل» بيتكتب باسم يوسف عمرو سالم، وأي حاجة تانية
 * (أخبار، تقارير مباريات، مواعيد، انتقالات، ألعاب أخرى) باسم عمرو سالم،
 * وأي مقال تصنيفه مش واضح بيروح لعمرو كمان. الاسم المسجل في Sanity لو من
 * الكتّاب المعروفين بياخد الأولوية على القاعدة.
 */
export const authorForPost = (post: { title: string; author?: string | null; section?: string | null; footballType?: string | null; team?: string | null; category?: { slug: string } | null }): Author => {
  const explicit = authorByName(post.author);
  if (explicit) return explicit;
  return classifyPost(post).type === "analysis" ? AUTHORS[1] : ACCOUNTABLE_EDITOR;
};
