// روابط التنقل المشتركة بين الرأس والتذييل.
export const nav = [
  { label: "الرئيسية", href: "/" },
  { label: "أخبار الكرة", href: "/articles" },
  { label: "المباريات", href: "/matches" },
  { label: "الدوريات", href: "/category/leagues" },
  { label: "التقييمات", href: "/ratings" },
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
