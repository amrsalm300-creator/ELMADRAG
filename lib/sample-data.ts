// بيانات تجريبية لحد ما نربط مصدر أخبار ونتايج حقيقي.

export type Match = {
  id: string;
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
  minute: number;
};

export const todayMatches: Match[] = [
  { id: "m1", home: "ليفربول", away: "أرسنال", homeScore: 1, awayScore: 0, minute: 62 },
  { id: "m2", home: "برشلونة", away: "ريال مدريد", homeScore: 1, awayScore: 1, minute: 45 },
  { id: "m3", home: "دورتموند", away: "بايرن ميونخ", homeScore: 0, awayScore: 0, minute: 12 },
];

export type Slide = { id: string; tag: string; title: string };

export const heroSlides: Slide[] = [
  { id: "s1", tag: "أخبار عاجلة", title: "نجم الهجوم يقود فريقه لفوز جديد في الدوري الإنجليزي" },
  { id: "s2", tag: "مباشر", title: "قمة الليلة: كل اللي محتاج تعرفه قبل صافرة البداية" },
  { id: "s3", tag: "حصري", title: "من قلب المدرج: الجماهير بتحكي حكاية الموسم" },
];

export const standings = [
  { pos: 1, team: "ليفربول", pts: 35 },
  { pos: 2, team: "أرسنال", pts: 33 },
  { pos: 3, team: "نوتنجهام فورست", pts: 31 },
  { pos: 4, team: "تشيلسي", pts: 28 },
  { pos: 5, team: "مانشستر سيتي", pts: 27 },
];

export const features = [
  { id: "f1", tag: "انتقالات", title: "مدرب كبير يلمّح لرحيل نجم الفريق في يناير" },
  { id: "f2", tag: "تحليل فني", title: "أسرار خطط المدربين في الموسم الجديد" },
];

export const leagues = [
  "الدوري الإسباني",
  "الدوري الإنجليزي",
  "الدوري الفرنسي",
  "الدوري الألماني",
  "الدوري الإيطالي",
  "دوري أبطال أوروبا",
  "الدوري الأوروبي",
];

export const topNews = [
  { id: "n1", title: "نجم الأرجنتين يقترب من تجديد عقده", time: "منذ ٣ ساعات" },
  { id: "n2", title: "جماهير الأهلي تملأ المدرجات قبل القمة", time: "منذ ساعتين" },
  { id: "n3", title: "مصر تتأهل لنهائيات كأس الأمم الأفريقية", time: "منذ ساعة" },
  { id: "n4", title: "مدرب ألماني يعلن موعد رحيله", time: "منذ ٦ ساعات" },
  { id: "n5", title: "نجم فرنسا يعود للتألق مع فريقه", time: "منذ ٥ ساعات" },
  { id: "n6", title: "الهلال يواصل الصدارة في الدوري السعودي", time: "منذ ٤ ساعات" },
];

export const videos = [
  { id: "v1", title: "أجمل أهداف الموسم حتى الآن", duration: "٩:٢٨" },
  { id: "v2", title: "فرحة جماهير ليفربول", duration: "٤:١٨" },
  { id: "v3", title: "تحليل مباراة ريال مدريد", duration: "٨:١٥" },
];

export const nav = [
  { label: "الرئيسية", href: "/" },
  { label: "أخبار الكرة", href: "#" },
  { label: "المباريات", href: "#" },
  { label: "الانتقالات", href: "#" },
  { label: "الدوريات", href: "#" },
  { label: "التحليل", href: "#" },
  { label: "إحصائيات", href: "#" },
  { label: "تقييم اللاعبين", href: "/ratings" },
  { label: "مقالات", href: "/articles" },
  { label: "فيديوهات", href: "#" },
];
