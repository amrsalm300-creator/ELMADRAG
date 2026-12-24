/**
 * قاموس أسماء الأندية والمسابقات بالعربية.
 *
 * الهدف: أسماء الفرق تظهر كما تكتبها الصحافة الرياضية العربية، مش ناتج نقل حرفي.
 * القاموس مبني على الدوريات اللي الموقع بيعرضها دلوقتي (المباريات المنشورة في Sanity
 * من ١٨ إلى ٢٠ ديسمبر ٢٠٢٦) وبيتوسّع بإضافة أسماء جديدة هنا فقط.
 *
 * ترتيب البحث:
 * ١. اسم المزوّد مطابق حرفيًا داخل مسابقة محددة (يحل الالتباس: الأهلي مصر / أهلي جدة).
 * ٢. اسم المزوّد مطابق حرفيًا في القاموس العام.
 * ٣. الاسم بعد التطبيع (بدون تشكيل ولا علامات ترقيم) داخل مسابقة محددة.
 * ٤. الاسم بعد التطبيع في القاموس العام.
 * ٥. لو مفيش تطابق: النقل الحرفي القديم، وبيتسجل في اللوج كـ fallback.
 */

export type ClubEntry = {
  /** أسماء المزوّد زي ما بتيجي في البيانات، وأي صيغة بديلة معروفة. */
  names: string[];
  /** الاسم العربي المتعارف عليه في الإعلام الرياضي. */
  arabic: string;
  /** مسابقات بتحدد المعنى لما الاسم ملتبس. */
  competitions?: string[];
};

const arabicDigits: Record<string, string> = { "0": "٠", "1": "١", "2": "٢", "3": "٣", "4": "٤", "5": "٥", "6": "٦", "7": "٧", "8": "٨", "9": "٩" };

function toArabicDigits(value: string): string {
  return value.replace(/[0-9]/g, (digit) => arabicDigits[digit]);
}

/** تطبيع مفتاح البحث: بدون تشكيل، بدون علامات، وبتوحيد الألف والياء والتاء المربوطة. */
export function normalizeKey(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[’'`´ʻʼ]/gu, "")
    .replace(/[أإآٱ]/gu, "ا")
    .replace(/ى/gu, "ي")
    .replace(/ة/gu, "ه")
    .replace(/[^\p{Script=Latin}\p{Script=Arabic}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/gu, " ");
}

const arabicLetterNames: Record<string, string> = {
  A: "إيه", B: "بي", C: "سي", D: "دي", E: "إي", F: "إف", G: "جي", H: "إتش", I: "آي", J: "جاي",
  K: "كي", L: "إل", M: "إم", N: "إن", O: "أو", P: "بي", Q: "كيو", R: "آر", S: "إس", T: "تي",
  U: "يو", V: "في", W: "دبليو", X: "إكس", Y: "واي", Z: "زد",
};

const arabicLetters: Record<string, string> = {
  a: "ا", b: "ب", c: "ك", d: "د", e: "ي", f: "ف", g: "ج", h: "ه", i: "ي", j: "ج", k: "ك",
  l: "ل", m: "م", n: "ن", o: "و", p: "ب", q: "ك", r: "ر", s: "س", t: "ت", u: "و", v: "ف",
  w: "و", x: "كس", y: "ي", z: "ز",
};

const arabicDigraphs: [string, string][] = [
  ["tch", "تش"], ["sch", "ش"], ["tion", "شن"], ["sion", "جن"], ["sh", "ش"], ["ch", "تش"],
  ["th", "ث"], ["kh", "خ"], ["gh", "غ"], ["ph", "ف"], ["qu", "ك"], ["ck", "ك"],
  ["ng", "نغ"], ["ee", "ي"], ["oo", "و"], ["ou", "او"], ["ow", "او"], ["ai", "اي"],
  ["ay", "اي"], ["ea", "ي"], ["ie", "ي"], ["oa", "و"], ["oi", "وي"], ["oy", "وي"],
  ["au", "او"], ["aw", "او"], ["wr", "ر"], ["wh", "و"], ["ps", "بس"], ["son", "سون"],
];

function transliterateLatinRun(value: string): string {
  const normalized = value
    .replace(/[Ææ]/g, "ae").replace(/[Œœ]/g, "oe").replace(/[Øø]/g, "o").replace(/[Łł]/g, "l")
    .replace(/[ĐđÐð]/g, "d").replace(/[Þþ]/g, "th").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/\p{M}/gu, "");

  if (/^[A-Z]{2,5}$/.test(value)) return [...value].map((letter) => arabicLetterNames[letter]).join(" ");

  const word = normalized
    .toLowerCase()
    .replace(/[’'`´ʻʼ]/gu, "")
    .replace(/([a-z])\1+/gu, "$1");
  let result = "";
  let index = 0;
  // الحروف المتحركة في أول الكلمة ليها كتابة مختلفة عن وسطها.
  const initialVowels: Record<string, string> = { a: "أ", e: "إ", i: "إي", o: "أو", u: "أو" };
  const first = word[0];
  if (first && initialVowels[first]) {
    result += initialVowels[first];
    index = 1;
  }
  for (; index < word.length;) {
    const digraph = arabicDigraphs.find(([latin]) => word.startsWith(latin, index));
    if (digraph) {
      result += digraph[1];
      index += digraph[0].length;
      continue;
    }
    const character = word[index];
    if (character === "c" && /[eiy]/.test(word[index + 1] ?? "")) result += "س";
    else if (character === "g" && /[eiy]/.test(word[index + 1] ?? "")) result += "ج";
    else result += arabicLetters[character] ?? character;
    index += 1;
  }
  return result.replace(/\p{Script=Latin}/gu, (character) => arabicLetters[character.toLowerCase()] ?? "ي");
}

/** النقل الحرفي القديم. بيستخدم فقط للأسماء اللي مش في القاموس. */
export function transliterateTeamName(name: string): string {
  return toArabicDigits(name.replace(/[’'`´ʻʼ]/gu, "").replace(/\p{Script=Latin}+/gu, transliterateLatinRun).replace(/\p{Script=Latin}/gu, (character) => arabicLetters[character.toLowerCase()] ?? "ي"));
}

const CLUBS: ClubEntry[] = [
  // الدوري الإنجليزي الممتاز
  { names: ["Arsenal"], arabic: "أرسنال" },
  { names: ["AFC Bournemouth", "Bournemouth"], arabic: "بورنموث" },
  { names: ["Brentford"], arabic: "برينتفورد" },
  { names: ["Brighton & Hove Albion", "Brighton"], arabic: "برايتون أند هوف ألبيون" },
  { names: ["Coventry City"], arabic: "كوفنتري سيتي" },
  { names: ["Crystal Palace"], arabic: "كريستال بالاس" },
  { names: ["Everton"], arabic: "إيفرتون" },
  { names: ["Fulham"], arabic: "فولهام" },
  { names: ["Hull City"], arabic: "هال سيتي" },
  { names: ["Ipswich Town"], arabic: "إبسويتش تاون" },
  { names: ["Leeds United"], arabic: "ليدز يونايتد" },
  { names: ["Liverpool"], arabic: "ليفربول" },
  { names: ["Manchester City", "Man City"], arabic: "مانشستر سيتي" },
  { names: ["Manchester United", "Man United"], arabic: "مانشستر يونايتد" },
  { names: ["Newcastle United", "Newcastle"], arabic: "نيوكاسل يونايتد" },
  { names: ["Nottingham Forest"], arabic: "نوتنغهام فورست" },
  { names: ["Sunderland"], arabic: "سندرلاند" },
  { names: ["Tottenham Hotspur", "Tottenham"], arabic: "توتنهام هوتسبير" },
  // الدوري الإسباني
  { names: ["Alavés"], arabic: "ديبورتيفو ألافيس" },
  { names: ["Athletic Club", "Athletic Bilbao"], arabic: "أتلتيك بلباو" },
  { names: ["Atlético Madrid", "Atletico Madrid"], arabic: "أتلتيكو مدريد" },
  { names: ["Barcelona", "FC Barcelona"], arabic: "برشلونة" },
  { names: ["Celta Vigo"], arabic: "سيلتا فيغو" },
  { names: ["Deportivo", "Deportivo La Coruña"], arabic: "ديبورتيفو لاكورونيا" },
  { names: ["Elche"], arabic: "إلتشي" },
  { names: ["Espanyol"], arabic: "إسبانيول" },
  { names: ["Getafe"], arabic: "خيتافي" },
  { names: ["Levante"], arabic: "ليفانتي" },
  { names: ["Málaga", "Malaga"], arabic: "مالقا" },
  { names: ["Osasuna"], arabic: "أوساسونا" },
  { names: ["Racing Santander"], arabic: "راسينغ سانتاندير" },
  { names: ["Rayo Vallecano"], arabic: "رايو فاييكانو" },
  { names: ["Real Madrid"], arabic: "ريال مدريد" },
  { names: ["Real Sociedad"], arabic: "ريال سوسييداد" },
  { names: ["Sevilla"], arabic: "إشبيلية" },
  { names: ["Valencia"], arabic: "فالنسيا" },
  { names: ["Villarreal"], arabic: "فياريال" },
  // الدوري الإيطالي
  { names: ["AC Milan", "Milan"], arabic: "ميلان" },
  { names: ["AS Roma", "Roma"], arabic: "روما" },
  { names: ["Atalanta"], arabic: "أتالانتا" },
  { names: ["Bologna"], arabic: "بولونيا" },
  { names: ["Cagliari"], arabic: "كالياري" },
  { names: ["Como"], arabic: "كومو" },
  { names: ["Fiorentina"], arabic: "فيورنتينا" },
  { names: ["Frosinone"], arabic: "فروزينوني" },
  { names: ["Genoa"], arabic: "جنوى" },
  { names: ["Internazionale", "Inter Milan", "Inter"], arabic: "إنتر ميلان" },
  { names: ["Juventus"], arabic: "يوفنتوس" },
  { names: ["Lazio"], arabic: "لاتسيو" },
  { names: ["Lecce"], arabic: "ليتشي" },
  { names: ["Monza"], arabic: "مونزا" },
  { names: ["Napoli"], arabic: "نابولي" },
  { names: ["Parma"], arabic: "بارما" },
  { names: ["Sassuolo"], arabic: "ساسولو" },
  { names: ["Torino"], arabic: "تورينو" },
  { names: ["Udinese"], arabic: "أودينيزي" },
  { names: ["Venezia"], arabic: "فينيسيا" },
  // الدوري الألماني
  { names: ["1. FC Union Berlin", "Union Berlin"], arabic: "يونيون برلين" },
  { names: ["Bayer Leverkusen"], arabic: "باير ليفركوزن" },
  { names: ["Bayern Munich"], arabic: "بايرن ميونخ" },
  { names: ["Borussia Dortmund", "Dortmund"], arabic: "بوروسيا دورتموند" },
  { names: ["Borussia Mönchengladbach", "Borussia Monchengladbach"], arabic: "بوروسيا مونشنغلادباخ" },
  { names: ["Eintracht Frankfurt"], arabic: "آينتراخت فرانكفورت" },
  { names: ["FC Augsburg", "Augsburg"], arabic: "أوغسبورغ" },
  { names: ["FC Cologne", "Cologne", "Köln"], arabic: "كولن" },
  { names: ["Hamburg SV", "Hamburger SV"], arabic: "هامبورغ" },
  { names: ["Mainz", "Mainz 05"], arabic: "ماينز" },
  { names: ["RB Leipzig", "Leipzig"], arabic: "لايبزيغ" },
  { names: ["SC Freiburg", "Freiburg"], arabic: "فرايبورغ" },
  { names: ["SC Paderborn 07", "Paderborn"], arabic: "بادربورن" },
  { names: ["SV Elversberg"], arabic: "إلفرسبيرغ" },
  { names: ["Schalke 04", "Schalke"], arabic: "شالكه 04" },
  { names: ["TSG Hoffenheim", "Hoffenheim"], arabic: "هوفنهايم" },
  { names: ["VfB Stuttgart", "Stuttgart"], arabic: "شتوتغارت" },
  { names: ["Werder Bremen"], arabic: "فيردر بريمن" },
  // دوري الدرجة الثانية الألماني
  { names: ["1. FC Heidenheim 1846", "Heidenheim"], arabic: "هايدنهايم" },
  { names: ["1. FC Magdeburg", "Magdeburg"], arabic: "ماغديبورغ" },
  { names: ["1. FC Nürnberg", "Nurnberg", "Nuremberg"], arabic: "نورمبرغ" },
  { names: ["Arminia Bielefeld"], arabic: "أرمينيا بيليفيلد" },
  { names: ["Dynamo Dresden"], arabic: "دينامو دريسدن" },
  { names: ["Energie Cottbus"], arabic: "إنرجي كوتبوس" },
  { names: ["Hannover 96"], arabic: "هانوفر 96" },
  { names: ["Hertha Berlin", "Hertha BSC"], arabic: "هرتا برلين" },
  { names: ["Holstein Kiel"], arabic: "هولشتاين كيل" },
  { names: ["Kaiserslautern"], arabic: "كايزرسلاوترن" },
  { names: ["Karlsruher SC", "Karlsruhe"], arabic: "كارلسروه" },
  { names: ["SV Darmstadt 98", "Darmstadt"], arabic: "دارمشتات 98" },
  { names: ["SpVgg Greuther Fürth", "Greuther Furth"], arabic: "غرويتر فورت" },
  { names: ["St. Pauli", "FC St. Pauli"], arabic: "سانت باولي" },
  { names: ["TSV Eintracht Braunschweig", "Eintracht Braunschweig"], arabic: "آينتراخت براونشفايغ" },
  { names: ["VfL Bochum", "Bochum"], arabic: "بوخوم" },
  { names: ["VfL Osnabruck", "Osnabrück"], arabic: "أوسنابروك" },
  { names: ["VfL Wolfsburg", "Wolfsburg"], arabic: "فولفسبورغ" },
  // الدوري التركي الممتاز
  { names: ["Alanyaspor"], arabic: "ألانيا سبور" },
  { names: ["Amed SFK", "Amed Sportif"], arabic: "أمد سبور" },
  { names: ["Besiktas", "Beşiktaş"], arabic: "بشكتاش" },
  { names: ["Caykur Rizespor", "Rizespor"], arabic: "تشايكور ريزه سبور" },
  { names: ["Erzurum BB", "Erzurumspor"], arabic: "أرضروم سبور" },
  { names: ["Eyupspor"], arabic: "أيوب سبور" },
  { names: ["Fenerbahce", "Fenerbahçe"], arabic: "فنربخشة" },
  { names: ["Galatasaray"], arabic: "غلطة سراي" },
  { names: ["Gaziantep FK", "Gaziantep"], arabic: "غازي عنتاب" },
  { names: ["Genclerbirligi", "Gençlerbirliği"], arabic: "غنتشلربيرليغي" },
  { names: ["Goztepe", "Göztepe"], arabic: "غوزتبه" },
  { names: ["Istanbul Basaksehir", "Basaksehir"], arabic: "إسطنبول باشاك شهير" },
  { names: ["Kasimpasa", "Kasımpaşa"], arabic: "قاسم باشا" },
  { names: ["Konyaspor"], arabic: "قونيا سبور" },
  { names: ["Samsunspor"], arabic: "صامسون سبور" },
  { names: ["Çorum FK", "Corum FK"], arabic: "تشوروم سبور" },
  // الدوري السعودي
  { names: ["Al Hilal"], arabic: "الهلال", competitions: ["الدوري السعودي", "دوري أبطال آسيا", "كأس الملك"] },
  { names: ["Al Nassr", "Al Nasr"], arabic: "النصر", competitions: ["الدوري السعودي", "دوري أبطال آسيا", "كأس الملك"] },
  { names: ["Al Ittihad"], arabic: "الاتحاد", competitions: ["الدوري السعودي", "دوري أبطال آسيا", "كأس الملك"] },
  { names: ["Al Shabab"], arabic: "الشباب", competitions: ["الدوري السعودي", "دوري أبطال آسيا", "كأس الملك"] },
  { names: ["Al Fateh"], arabic: "الفتح" },
  { names: ["Al Ettifaq", "Al Ittifaq"], arabic: "الاتفاق" },
  { names: ["Al Taawoun", "Al Taawon"], arabic: "التعاون" },
  { names: ["Al Faisaly", "Al Faisali"], arabic: "الفيصلي" },
  { names: ["Al Khaleej"], arabic: "الخليج" },
  { names: ["Al Diriyah"], arabic: "الدرعية" },
  { names: ["Al Riyadh"], arabic: "الرياض" },
  { names: ["Al Wehda", "Al Wahda"], arabic: "الوحدة" },
  { names: ["Al Raed"], arabic: "الرائد" },
  { names: ["Al Okhdood"], arabic: "الأخدود" },
  { names: ["Al Kholood"], arabic: "الخلود" },
  { names: ["Al Fayha", "Al Fayhaa"], arabic: "الفيحاء" },
  { names: ["Al Najma"], arabic: "النجمة" },
  { names: ["Damac"], arabic: "ضمك" },
  { names: ["Al Qadsiah"], arabic: "القادسية" },
  { names: ["Al Hazem"], arabic: "الحزم" },
  { names: ["Al Orobah"], arabic: "العروبة" },
  { names: ["Al Taee"], arabic: "الطائي" },
  // أسماء واردة في عناوين المعاينات المنشورة على الموقع نفسه
  { names: ["Trabzonspor"], arabic: "طرابزون سبور", competitions: ["الدوري التركي"] },
  { names: ["Kocaelispor"], arabic: "كوجايلي سبور", competitions: ["الدوري التركي"] },
  { names: ["Chelsea"], arabic: "تشيلسي", competitions: ["الدوري الإنجليزي", "دوري أبطال أوروبا", "كأس الاتحاد الإنجليزي"] },
  { names: ["Aston Villa"], arabic: "أستون فيلا", competitions: ["الدوري الإنجليزي", "دوري أبطال أوروبا", "كأس الاتحاد الإنجليزي"] },
  { names: ["Neom SC", "Neom"], arabic: "نيوم", competitions: ["الدوري السعودي"] },
  { names: ["Abha"], arabic: "أبها", competitions: ["الدوري السعودي"] },
  // الدوري القطري — الأسماء من قائمة أندية دوري نجوم قطر
  { names: ["Al-Rayyan", "Al Rayyan"], arabic: "الريان", competitions: ["الدوري القطري"] },
  { names: ["Al Duhail", "Al-Duhail"], arabic: "الدحيل", competitions: ["الدوري القطري"] },
  { names: ["Al Sadd", "Al-Sadd"], arabic: "السد", competitions: ["الدوري القطري"] },
  { names: ["Al-Shamal", "Al Shamal"], arabic: "الشمال", competitions: ["الدوري القطري"] },
  { names: ["Lusail"], arabic: "لوسيل", competitions: ["الدوري القطري"] },
  { names: ["Al-Gharafa", "Al Gharafa"], arabic: "الغرافة", competitions: ["الدوري القطري"] },
  { names: ["Al-Wakrah", "Al Wakrah"], arabic: "الوكرة", competitions: ["الدوري القطري"] },
  { names: ["Al-Arabi", "Al Arabi"], arabic: "العربي", competitions: ["الدوري القطري"] },
  { names: ["Al Ahli"], arabic: "الأهلي", competitions: ["الدوري القطري"] },
  { names: ["Al Shahaniya", "Al-Shahaniya"], arabic: "الشحانية", competitions: ["الدوري القطري"] },
  { names: ["Qatar SC"], arabic: "قطر", competitions: ["الدوري القطري"] },
  { names: ["Al-Sailiya", "Al Sailiya"], arabic: "السيلية", competitions: ["الدوري القطري"] },
  // الأهلي: مصر والسعودية
  { names: ["Al Ahly", "Al Ahli"], arabic: "الأهلي", competitions: ["الدوري المصري", "الدوري المصري الممتاز", "كأس مصر", "دوري أبطال أفريقيا", "كأس الكونفدرالية الأفريقية", "كأس السوبر المصري"] },
  { names: ["Al Ahli", "Al Ahli Saudi"], arabic: "أهلي جدة", competitions: ["الدوري السعودي", "دوري أبطال آسيا", "كأس الملك", "كأس السوبر السعودي"] },
  // دوري أبطال أفريقيا
  { names: ["Al Hilal Omdurman"], arabic: "الهلال السوداني" },
  { names: ["Club Africain"], arabic: "النادي الأفريقي" },
  { names: ["Colombe Sportiv Du Dja Et Lobo", "Colombe Sportive"], arabic: "كولومبي سبور" },
  { names: ["Esperance Sportive de Tunis", "Esperance de Tunis"], arabic: "الترجي التونسي" },
  { names: ["FC Nouadhibou", "Nouadhibou"], arabic: "نواذيبو" },
  { names: ["Horoya"], arabic: "هورويا" },
  { names: ["MC Alger"], arabic: "مولودية الجزائر" },
  { names: ["Maghreb As De Fès", "Maghreb de Fes"], arabic: "المغرب الفاسي" },
  { names: ["Orlando Pirates"], arabic: "أورلاندو بيراتس" },
  { names: ["Petro de Luanda", "Petro Atletico"], arabic: "بترو أتلتيكو" },
  { names: ["Pyramids FC", "Pyramids"], arabic: "بيراميدز" },
  { names: ["RSB Berkane", "Renaissance Berkane"], arabic: "نهضة بركان" },
  { names: ["Simba SC", "Simba"], arabic: "سيمبا" },
  { names: ["Wiliete SC"], arabic: "ولييتي" },
  { names: ["Young Africans", "Yanga"], arabic: "يانغ أفريكانز" },
  { names: ["Zamalek"], arabic: "الزمالك" },
  // كأس الكونفدرالية الأفريقية
  { names: ["AS FAR"], arabic: "الجيش الملكي" },
  { names: ["AS Maniema Union", "Maniema Union"], arabic: "مانييما يونيون" },
  { names: ["ASKO Kara"], arabic: "أسكو كارا" },
  { names: ["Al Ahli Tripoli"], arabic: "الأهلي طرابلس" },
  { names: ["Associação Black Bulls", "Black Bulls"], arabic: "بلاك بولز" },
  { names: ["Azam FC", "Azam"], arabic: "أزام" },
  { names: ["CD Primeiro de Agosto", "Primeiro de Agosto"], arabic: "بريميرو دي أغوستو" },
  { names: ["CR Belouizdad"], arabic: "شباب بلوزداد" },
  { names: ["Club Sportif Sfaxien", "CS Sfaxien"], arabic: "الصفاقسي" },
  { names: ["Durban City"], arabic: "ديربان سيتي" },
  { names: ["Raja Casablanca", "Raja"], arabic: "الرجاء البيضاوي" },
  { names: ["Red Arrows"], arabic: "ريد أروز" },
  { names: ["Réal Bamako", "Real Bamako"], arabic: "ريال باماكو" },
  { names: ["Singida Black Stars"], arabic: "سينغيدا بلاك ستارز" },
  { names: ["USM Alger"], arabic: "اتحاد الجزائر" },
  // دوري الدرجة الثانية الإسباني
  { names: ["Albacete"], arabic: "ألباسيتي" },
  { names: ["Almería", "Almeria"], arabic: "ألميريا" },
  { names: ["Burgos"], arabic: "بورغوس" },
  { names: ["CD Sabadell", "Sabadell"], arabic: "ساباديل" },
  { names: ["Castellón", "Castellon"], arabic: "كاستيون" },
  { names: ["Ceuta"], arabic: "سبتة" },
  { names: ["Cádiz", "Cadiz"], arabic: "قادس" },
  { names: ["Córdoba", "Cordoba"], arabic: "قرطبة" },
  { names: ["Eibar"], arabic: "إيبار" },
  { names: ["FC Andorra"], arabic: "أندورا" },
  { names: ["Girona"], arabic: "جيرونا" },
  { names: ["Granada"], arabic: "غرناطة" },
  { names: ["Las Palmas"], arabic: "لاس بالماس" },
  { names: ["Leganés", "Leganes"], arabic: "ليغانيس" },
  { names: ["Mallorca"], arabic: "مايوركا" },
  { names: ["Real Oviedo", "Oviedo"], arabic: "ريال أوفييدو" },
  { names: ["Real Sociedad II", "Real Sociedad B"], arabic: "ريال سوسييداد ب" },
  { names: ["Real Valladolid", "Valladolid"], arabic: "بلد الوليد" },
  { names: ["Sporting Gijón", "Sporting Gijon"], arabic: "سبورتنغ خيخون" },
  { names: ["Tenerife"], arabic: "تينيريفي" },
  // كأس الملكة الإسبانية (كرة نساء)
  { names: ["CD Argual"], arabic: "أرغوال" },
  { names: ["Dux Logroño", "Dux Logrono"], arabic: "دوكس لوغرونيو" },
  { names: ["FC Badalona", "Badalona"], arabic: "بادالونا" },
  // كأس كولومبيا
  { names: ["América de Cali", "America de Cali"], arabic: "أمريكا دي كالي" },
  { names: ["Once Caldas"], arabic: "أونسي كالداس" },
  // كأس فرنسا
  { names: ["AJ Auxerre", "Auxerre"], arabic: "أوكسير" },
  { names: ["AS Cannes", "Cannes"], arabic: "كان" },
  { names: ["AS Monaco", "Monaco"], arabic: "موناكو" },
  { names: ["AS Nancy Lorraine", "Nancy"], arabic: "نانسي" },
  { names: ["Angers"], arabic: "أنجيه" },
  { names: ["Anglet Genets"], arabic: "أنغليه جينيه" },
  { names: ["Annecy"], arabic: "أنسي" },
  { names: ["Bayonne"], arabic: "بايون" },
  { names: ["Bourg-Peronnas", "Bourg en Bresse"], arabic: "بورغ بيروناس" },
  { names: ["Bressuire"], arabic: "بريسوير" },
  { names: ["Brest"], arabic: "بريست" },
  { names: ["Castanet"], arabic: "كاستانيه" },
  { names: ["Chateaubriant"], arabic: "شاتوبريان" },
  { names: ["Clermont Foot", "Clermont"], arabic: "كليرمون فوت" },
  { names: ["Concarneau"], arabic: "كونكارنو" },
  { names: ["ES Thaon", "Thaon"], arabic: "تاهون" },
  { names: ["Epinal"], arabic: "إبينال" },
  { names: ["FC Chambly", "Chambly"], arabic: "شامبلي" },
  { names: ["FC Fleury 91", "Fleury 91"], arabic: "فلوري 91" },
  { names: ["FC Limonest", "Limonest"], arabic: "ليمونست" },
  { names: ["La Tamponnaise"], arabic: "لا تامبونيز" },
  { names: ["Lannion"], arabic: "لانيون" },
  { names: ["Le Havre AC", "Le Havre"], arabic: "لوهافر" },
  { names: ["Le Mans"], arabic: "لومان" },
  { names: ["Lens"], arabic: "لانس" },
  { names: ["Les Ulis"], arabic: "ليه أوليس" },
  { names: ["Lille"], arabic: "ليل" },
  { names: ["Lorient"], arabic: "لوريان" },
  { names: ["Lyon"], arabic: "ليون" },
  { names: ["Marseille"], arabic: "مارسيليا" },
  { names: ["Montpellier"], arabic: "مونبلييه" },
  { names: ["Nantes"], arabic: "نانت" },
  { names: ["Nice"], arabic: "نيس" },
  { names: ["Nimes"], arabic: "نيم" },
  { names: ["Oberlauterbach"], arabic: "أوبرلوترباخ" },
  { names: ["Orléans", "Orleans"], arabic: "أورليان" },
  { names: ["Paris FC"], arabic: "باريس إف سي" },
  { names: ["Paris Saint-Germain", "PSG"], arabic: "باريس سان جيرمان" },
  { names: ["Pays de Saint-Omer"], arabic: "باي دي سان أومير" },
  { names: ["Pontarlier"], arabic: "بونتارلييه" },
  { names: ["Racing Besancon"], arabic: "بيزنسون" },
  { names: ["Racing Club de France"], arabic: "راسينغ فرنسا" },
  { names: ["Red Star FC 93", "Red Star"], arabic: "ريد ستار" },
  { names: ["Reipertswiller"], arabic: "رايبرتسفيلر" },
  { names: ["Riviera"], arabic: "ريفييرا" },
  { names: ["Rouen"], arabic: "روان" },
  { names: ["Sablé FC", "Sable FC"], arabic: "سابليه" },
  { names: ["Saint-Pierre Milizac"], arabic: "سان بيير ميليزاك" },
  { names: ["Saint-Pryvé Saint Hilaire"], arabic: "سان بريفيه سان إيلير" },
  { names: ["Saint-Étienne", "Saint-Etienne"], arabic: "سانت إتيان" },
  { names: ["Sochaux"], arabic: "سوشو" },
  { names: ["St Paul en Jarez"], arabic: "سان بول أون جاري" },
  { names: ["St-Ouen L'Aumone"], arabic: "سان وان لومون" },
  { names: ["Stade Bordelais"], arabic: "ستاد بوردو" },
  { names: ["Stade Rennais", "Rennes"], arabic: "رين" },
  { names: ["Stade de Reims", "Reims"], arabic: "ريمس" },
  { names: ["Strasbourg"], arabic: "ستراسبورغ" },
  { names: ["Toulouse"], arabic: "تولوز" },
  { names: ["Troyes"], arabic: "تروا" },
  { names: ["US Marseille Endoume"], arabic: "مارسيليا أندوم" },
  { names: ["US Quevilly", "Quevilly"], arabic: "كوفيي" },
  { names: ["Union Cosnoise"], arabic: "يونيون كوسنواز" },
  { names: ["Valenciennes"], arabic: "فالنسيان" },
  { names: ["Versailles 78", "Versailles"], arabic: "فرساي" },
  // الدوري المصري الممتاز (للصفحات اللي جاية)
  { names: ["Al Masry", "Masry"], arabic: "المصري" },
  { names: ["Smouha"], arabic: "سموحة" },
  { names: ["El Gouna", "Gouna"], arabic: "الجونة" },
  { names: ["Al Ittihad Al Sakandary", "Al Ittihad Alexandria", "Ittihad Alexandria"], arabic: "الاتحاد السكندري" },
  { names: ["ENPPI"], arabic: "إنبي" },
  { names: ["Ceramica Cleopatra"], arabic: "سيراميكا كليوباترا" },
  { names: ["ZED FC", "Zed"], arabic: "زد" },
  { names: ["Tala'ea El Gaish", "Talaea El Gaish"], arabic: "طلائع الجيش" },
  { names: ["Modern Sport", "Modern Future"], arabic: "مودرن سبورت" },
  { names: ["Petrojet"], arabic: "بتروجيت" },
  { names: ["Ghazl El Mahalla"], arabic: "غزل المحلة" },
  { names: ["Wadi Degla"], arabic: "وادي دجلة" },
  { names: ["El Mokawloon", "Arab Contractors", "Al-Mokawloon al-Arab", "Al Mokawloon Al Arab"], arabic: "المقاولون العرب" },
  { names: ["Ismaily"], arabic: "الإسماعيلي" },
  { names: ["FARCO"], arabic: "فاركو" },
  { names: ["National Bank of Egypt", "National Bank"], arabic: "البنك الأهلي" },
  { names: ["Abou Qir Fertilizers", "Abou Qir"], arabic: "أبوقير للأسمدة" },
  { names: ["Asyut Petroleum"], arabic: "بترول أسيوط" },
  { names: ["El Qanah", "Qanah"], arabic: "القناة" },
  // الدوري البرازيلي
  { names: ["Athletico-PR", "Athletico Paranaense"], arabic: "أتلتيكو بارانينسي" },
  { names: ["Atlético-MG", "Atletico Mineiro"], arabic: "أتلتيكو مينيرو" },
  { names: ["Bahia"], arabic: "باهيا" },
  { names: ["Botafogo"], arabic: "بوتافوغو" },
  { names: ["Chapecoense"], arabic: "شابيكوينسي" },
  { names: ["Corinthians"], arabic: "كورينثيانز" },
  { names: ["Coritiba"], arabic: "كوريتيبا" },
  { names: ["Cruzeiro"], arabic: "كروزيرو" },
  { names: ["Flamengo"], arabic: "فلامنغو" },
  { names: ["Fluminense"], arabic: "فلومينينسي" },
  { names: ["Fortaleza"], arabic: "فورتاليزا" },
  { names: ["Grêmio", "Gremio"], arabic: "غريميو" },
  { names: ["Internacional"], arabic: "إنترناسيونال" },
  { names: ["Juventude"], arabic: "جوفينتودي" },
  { names: ["Mirassol"], arabic: "ميراسول" },
  { names: ["Novorizontino"], arabic: "نوفوريزونتينو" },
  { names: ["Palmeiras"], arabic: "بالميراس" },
  { names: ["Red Bull Bragantino", "Bragantino"], arabic: "ريد بل براغانتينو" },
  { names: ["Remo"], arabic: "ريمو" },
  { names: ["Santos"], arabic: "سانتوس" },
  { names: ["São Paulo", "Sao Paulo"], arabic: "ساو باولو" },
  { names: ["Vasco da Gama"], arabic: "فاسكو دا غاما" },
  { names: ["Vila Nova"], arabic: "فيلا نوفا" },
  // الدوري الأمريكي (MLS)
  { names: ["Atlanta United FC", "Atlanta United"], arabic: "أتلانتا يونايتد" },
  { names: ["Austin FC"], arabic: "أوستن" },
  { names: ["CF Montréal", "CF Montreal"], arabic: "مونتريال" },
  { names: ["Charlotte FC"], arabic: "شارلوت" },
  { names: ["Chicago Fire FC", "Chicago Fire"], arabic: "شيكاغو فاير" },
  { names: ["Colorado Rapids"], arabic: "كولورادو رابيدز" },
  { names: ["Columbus Crew"], arabic: "كولومبوس كرو" },
  { names: ["D.C. United", "DC United"], arabic: "دي سي يونايتد" },
  { names: ["FC Cincinnati", "Cincinnati"], arabic: "سينسيناتي" },
  { names: ["FC Dallas", "Dallas"], arabic: "دالاس" },
  { names: ["Houston Dynamo FC", "Houston Dynamo"], arabic: "هيوستن دينامو" },
  { names: ["Inter Miami CF", "Inter Miami"], arabic: "إنتر ميامي" },
  { names: ["LA Galaxy"], arabic: "لوس أنجلوس غالاكسي" },
  { names: ["LAFC"], arabic: "لوس أنجلوس إف سي" },
  { names: ["Minnesota United FC", "Minnesota United"], arabic: "مينيسوتا يونايتد" },
  { names: ["Nashville SC", "Nashville"], arabic: "ناشفيل" },
  { names: ["New England Revolution"], arabic: "نيو إنجلاند ريفولوشن" },
  { names: ["New York City FC", "NYCFC"], arabic: "نيويورك سيتي" },
  { names: ["Orlando City SC", "Orlando City"], arabic: "أورلاندو سيتي" },
  { names: ["Philadelphia Union"], arabic: "فيلادلفيا يونيون" },
  { names: ["Portland Timbers"], arabic: "بورتلاند تيمبرز" },
  { names: ["Real Salt Lake"], arabic: "ريال سولت ليك" },
  { names: ["Red Bull New York", "New York Red Bulls"], arabic: "نيويورك ريد بل" },
  { names: ["San Diego FC"], arabic: "سان دييغو" },
  { names: ["San Jose Earthquakes"], arabic: "سان خوسيه إيرثكويكس" },
  { names: ["Seattle Sounders FC", "Seattle Sounders"], arabic: "سياتل ساوندرز" },
  { names: ["Sporting Kansas City"], arabic: "سبورتنغ كانساس سيتي" },
  { names: ["St. Louis CITY SC", "St. Louis City"], arabic: "سانت لويس سيتي" },
  { names: ["Toronto FC", "Toronto"], arabic: "تورونتو" },
  { names: ["Vancouver Whitecaps", "Vancouver Whitecaps FC"], arabic: "فانكوفر وايتكابس" },
  // أندية أوروبية ظهرت في مباريات دوري الأبطال والدوري الأوروبي والدوريات المحلية
  { names: ["AEK Athens"], arabic: "أيك أثينا" },
  { names: ["AZ Alkmaar"], arabic: "أز ألكمار" },
  { names: ["Anderlecht"], arabic: "أندرلخت" },
  { names: ["Ararat-Armenia"], arabic: "أرارات أرمينيا" },
  { names: ["Benfica"], arabic: "بنفيكا" },
  { names: ["Bodo/Glimt", "Bodø/Glimt"], arabic: "بودو غليمت" },
  { names: ["Celtic"], arabic: "سلتيك" },
  { names: ["Club Brugge"], arabic: "كلوب بروج" },
  { names: ["Dinamo Zagreb"], arabic: "دينامو زغرب" },
  { names: ["FC Porto", "Porto"], arabic: "بورتو" },
  { names: ["Ferencvaros", "Ferencváros"], arabic: "فرينتسفاروش" },
  { names: ["Feyenoord Rotterdam", "Feyenoord"], arabic: "فينورد روتردام" },
  { names: ["Hapoel Be'er", "Hapoel Be'er Sheva"], arabic: "هبوعيل بئر السبع" },
  { names: ["Jagiellonia Bialystok"], arabic: "ياجيلونيا بياويستوك" },
  { names: ["LASK Linz", "LASK"], arabic: "لاسك لينز" },
  { names: ["Lech Poznan", "Lech Poznań"], arabic: "لخ بوزنان" },
  { names: ["Levski Sofia"], arabic: "ليفسكي صوفيا" },
  { names: ["Lillestrom", "Lillestrøm"], arabic: "ليلستروم" },
  { names: ["NEC Nijmegen"], arabic: "إن إي سي نيميخن" },
  { names: ["NK Celje", "Celje"], arabic: "تسيليه" },
  { names: ["OFI Crete"], arabic: "أوفي كريت" },
  { names: ["Olympiacos"], arabic: "أولمبياكوس" },
  { names: ["Omonia Nicosia"], arabic: "أومونيا نيقوسيا" },
  { names: ["PSV Eindhoven", "PSV"], arabic: "بي إس في آيندهوفن" },
  { names: ["RB Salzburg", "Red Bull Salzburg"], arabic: "ريد بل سالزبورغ" },
  { names: ["Real Betis"], arabic: "ريال بيتيس" },
  { names: ["SK Sturm Graz", "Sturm Graz"], arabic: "شتورم غراتس" },
  { names: ["Sabah FK", "Sabah"], arabic: "ساباه" },
  { names: ["Shakhtar Donetsk"], arabic: "شاختار دونيتسك" },
  { names: ["Slavia Prague"], arabic: "سلافيا براغ" },
  { names: ["Slovan Bratislava"], arabic: "سلوفان براتيسلافا" },
  { names: ["Sparta Prague"], arabic: "سبارتا براغ" },
  { names: ["Sporting CP", "Sporting Lisbon"], arabic: "سبورتنغ لشبونة" },
  { names: ["Torreense"], arabic: "توريينسي" },
  { names: ["Union St.-Gilloise", "Union Saint-Gilloise"], arabic: "يونيون سان جيلواز" },
  { names: ["Viktoria Plzen", "Viktoria Plzeň"], arabic: "فيكتوريا بلزن" },
  { names: ["Viking FK", "Viking"], arabic: "فيكينغ" },
  { names: ["Vitória", "Vitoria"], arabic: "فيتوريا" },
];

/** أسماء المسابقات زي ما بتظهر في الموقع. */
const COMPETITIONS: Record<string, string> = {
  "Coupe de France": "كأس فرنسا",
  "German 2. Bundesliga": "دوري الدرجة الثانية الألماني",
  "2. Bundesliga": "دوري الدرجة الثانية الألماني",
  "Spanish LALIGA 2": "دوري الدرجة الثانية الإسباني",
  "LaLiga 2": "دوري الدرجة الثانية الإسباني",
  "Spanish Copa de la Reina": "كأس الملكة الإسبانية",
  "Copa de la Reina": "كأس الملكة الإسبانية",
  "Copa Colombia": "كأس كولومبيا",
  "English Premier League": "الدوري الإنجليزي الممتاز",
  "Spanish LALIGA": "الدوري الإسباني",
  "Italian Serie A": "الدوري الإيطالي",
  "German Bundesliga": "الدوري الألماني",
  "Turkish Super Lig": "الدوري التركي الممتاز",
  "Saudi Pro League": "الدوري السعودي",
  "CAF Champions League": "دوري أبطال أفريقيا",
  "CAF Confederation Cup": "كأس الكونفدرالية الأفريقية",
  "Egyptian Premier League": "الدوري المصري الممتاز",
};

const exactIndex = new Map<string, ClubEntry[]>();
const normalizedIndex = new Map<string, ClubEntry[]>();
const scopedIndex = new Map<string, ClubEntry[]>();
const competitionIndex = new Map<string, string>();

function push(map: Map<string, ClubEntry[]>, key: string, entry: ClubEntry) {
  const list = map.get(key);
  if (!list) {
    map.set(key, [entry]);
    return;
  }
  if (!list.includes(entry)) list.push(entry);
}

for (const entry of CLUBS) {
  for (const name of entry.names) {
    push(exactIndex, name, entry);
    push(normalizedIndex, normalizeKey(name), entry);
    for (const competition of entry.competitions ?? []) {
      push(scopedIndex, `${normalizeKey(competition)}|${normalizeKey(name)}`, entry);
    }
  }
}
for (const [name, arabic] of Object.entries(COMPETITIONS)) competitionIndex.set(normalizeKey(name), arabic);

const loggedFallbacks = new Set<string>();

function logFallback(name: string, competition?: string) {
  const key = `${competition ?? ""}|${name}`;
  if (loggedFallbacks.has(key)) return;
  loggedFallbacks.add(key);
  console.warn(`[team-names] fallback transliteration: "${name}"${competition ? ` (${competition})` : ""}`);
}

function pick(pool: ClubEntry[] | undefined, competitionKey: string): ClubEntry | null {
  if (!pool || pool.length === 0) return null;
  if (pool.length === 1) return pool[0];
  if (competitionKey) {
    const scoped = pool.filter((entry) => (entry.competitions ?? []).some((name) => normalizeKey(name) === competitionKey));
    if (scoped.length === 1) return scoped[0];
  }
  return null;
}

/**
 * بيرجّع الاسم العربي للفريق. بيمرر المسابقة عشان الأسماء الملتبسة
 * (زي الأهلي في مصر وأهلي جدة في السعودية) تتحل في سياقها.
 */
export function resolveTeamName(name: string, competition?: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  const competitionKey = competition ? normalizeKey(competition) : "";

  if (competitionKey) {
    const scoped = scopedIndex.get(`${competitionKey}|${normalizeKey(trimmed)}`);
    if (scoped && scoped.length === 1) return scoped[0].arabic;
  }
  const hit = pick(exactIndex.get(trimmed), competitionKey) ?? pick(normalizedIndex.get(normalizeKey(trimmed)), competitionKey);
  if (hit) return hit.arabic;
  if (!/\p{Script=Latin}/u.test(trimmed)) return toArabicDigits(trimmed);
  logFallback(trimmed, competition);
  return transliterateTeamName(trimmed);
}

/** نفس الفكرة للمسابقات. */
export function resolveCompetitionName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  const hit = competitionIndex.get(normalizeKey(trimmed));
  if (hit) return hit;
  if (!/\p{Script=Latin}/u.test(trimmed)) return toArabicDigits(trimmed);
  logFallback(trimmed, "competition");
  return transliterateTeamName(trimmed);
}

/** للتشخيص والاختبارات: هل الاسم موجود في القاموس؟ */
export function isCuratedTeamName(name: string, competition?: string): boolean {
  const competitionKey = competition ? normalizeKey(competition) : "";
  const normalized = normalizeKey(name.trim());
  return Boolean(
    exactIndex.get(name.trim())
    ?? normalizedIndex.get(normalized)
    ?? (competitionKey ? scopedIndex.get(`${competitionKey}|${normalized}`) : undefined),
  );
}

export const curatedTeamCount = CLUBS.length;
