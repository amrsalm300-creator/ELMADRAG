/*
 * الكتّاب اللي بيوقعوا مقالات المدرج.
 * الاسم هنا هو نفسه اللي بيظهر في سطر الكاتب جوه المقال، وفي بيانات Article المنظمة،
 * وليه صفحة كاتب على /authors/<slug> فيها مقالاته.
 */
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

/** اللي بيتكتب على المقال: الاسم المسجل لو من الكتّاب المعروفين، وإلا المسؤول عن المدرج. */
export const authorForPost = (name?: string | null): Author => authorByName(name) ?? ACCOUNTABLE_EDITOR;
