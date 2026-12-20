/** أسماء اللاعبين بالعربي: قاموس مختار للأسماء اللي بتظهر، وترجمة صوتية لأي اسم لاتيني تاني. */
import { normalizeKey, transliterateTeamName } from "@/lib/team-names";

const CURATED: Record<string, string> = {
  "mohamed salah": "محمد صلاح",
  "ruben neves": "روبن نيفيز",
  "kalidou koulibaly": "كاليدو كوليبالي",
  "sergej milinkovic-savic": "سيرجي ميلينكوفيتش-سافيتش",
  "yassine bounou": "ياسين بونو",
  "ollie watkins": "أولي واتكينز",
  "sultan mandash": "سلطان مندش",
  "mohammed mahzari": "محمد محزري",
  "nasser al-dawsari": "ناصر الدوسري",
  "mohamed kanno": "محمد كنو",
  "crysencio summerville": "كريسينسيو سومرفيل",
  "ibrahim mahnashi": "إبراهيم محنشي",
  "zineddine belaid": "زين الدين بلايد",
  "marten de roon": "مارتن دي رون",
  "paulo dybala": "باولو ديبالا",
  "bryan cristante": "بريان كريستانتي",
  "guglielmo vicario": "جولييلمو فيكاريو",
  "mario hermoso": "ماريو هيرموسو",
  "jhon lucumi": "جون لوكومي",
  "mile svilar": "ميل سفيلار",
  "evan ndicka": "إيفان نديكا",
  "darwin nunez": "داروين نونيز",
  "mohamed chibi": "محمد شيبي",
  "ahmed el shenawy": "أحمد الشناوي",
  "karim hafez": "كريم حافظ",
  "nasser maher": "ناصر ماهر",
  "ahmed samy": "أحمد سامي",
};

export function arabicPlayerName(name: string) {
  const key = normalizeKey(name);
  return CURATED[key] ?? CURATED[key.replace(/-/g, " ")] ?? CURATED[key.replace(/\s+/g, "-")] ?? transliterateTeamName(name);
}
