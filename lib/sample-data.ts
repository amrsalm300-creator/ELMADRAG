// روابط التنقل المشتركة بين الرأس والتذييل.
export const nav = [
  { label: "الرئيسية", href: "/" },
  { label: "أخبار الكرة", href: "/category/news" },
  { label: "المباريات", href: "/matches" },
  { label: "الانتقالات", href: "/transfers" },
  { label: "الدوريات", href: "/category/leagues" },
  { label: "التحليل", href: "/analysis" },
  { label: "إحصائيات", href: "/statistics" },
  { label: "مقالات", href: "/articles" },
  { label: "فيديوهات", href: "/videos" },
  { label: "ألعاب أخرى", href: "/other-sports" },
];

export const otherSports = [
  { label: "التنس", slug: "tennis" },
  { label: "كرة اليد", slug: "handball" },
  { label: "الكرة الطائرة", slug: "volleyball" },
  { label: "كرة السلة", slug: "basketball" },
  { label: "رياضات أخرى", slug: "other" },
] as const;
