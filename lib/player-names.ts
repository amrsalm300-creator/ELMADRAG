/**
 * أسماء اللاعبين بالعربي.
 *
 * القاعدة:
 * ١. الاسم لو موجود في القاموس، بنستخدم الكتابة العربية المتعارف عليها في الإعلام.
 * ٢. الاسم لو أصله عربي (أو من منطقة بنكتب أسماءها بالعربي) ومش في القاموس،
 *    بنسيبه بالحروف اللاتينية زي ما جه من المصدر. مفيش نقل صوتي بيخترع كتابة عربية،
 *    لأن الاسم الغلط أسوأ من الاسم اللاتيني الصح.
 * ٣. الاسم لو أجنبي (أوروبي/لاتيني/أفريقي غير عربي)، النقل الصوتي هو العُرف في
 *    الصحافة العربية، فبنستخدمه.
 */
import { normalizeKey, transliterateTeamName } from "@/lib/team-names";

const CURATED: Record<string, string> = {
  // الشباب
  "dhari al anazi": "ضاري العنزي",
  "mohammed al thani": "محمد الثاني",
  // الأهلي
  "achraf bencharki": "أشرف بن شرقي",
  "achraf dari": "أشرف داري",
  "ahmed koka": "أحمد كوكا",
  "akram tawfik": "أكرم توفيق",
  "ali mahmoud": "علي محمود",
  "emam ashour": "إمام عاشور",
  "hussein el shahat": "حسين الشحات",
  "marawan attia": "مروان عطية",
  "mohamed ali": "محمد علي",
  "mohamed hany": "محمد هاني",
  "mostafa shoubir": "مصطفى شوبير",
  "omar el saaiy": "عمر الساعي",
  "soufiane benjdida": "سفيان بن جدية",
  "taher mohamed": "طاهر محمد",
  "yasser ibrahim": "ياسر إبراهيم",
  "zizo": "زيزو",
  // الرجاء
  "adam ennaffati": "آدم النفاتي",
  "adel bettaieb": "عادل بتايب",
  "aymen barkok": "أيمن بركوك",
  "ayoub el amloud": "أيوب العملود",
  "badr benoun": "بدر بانون",
  "ismail khafi": "إسماعيل خافي",
  "ismail mokadem": "إسماعيل مقادم",
  "mehdi harrar": "مهدي حرار",
  "mohamed al makahasi": "محمد المكحاسي",
  "mohamed boulacsout": "محمد بولقصوط",
  "mohammed abu zraiq": "محمد أبو زريق",
  "youness dahmani": "يونس دحماني",
  // لاعبون عرب في أندية أوروبية وأفريقية
  "amine gouiri": "أمين جويري",
  "amine harit": "أمين حارث",
  "nayef aguerd": "نايف أكرد",
  "nabil bentaleb": "نبيل بن طالب",
  "himad abdelli": "حماد عبد اللي",
  "mousa al-tamari": "موسى التعمري",
  "bilal el khannouss": "بلال الخنوس",
  "munir el haddadi": "منير الحدادي",
  "ilyas chaira": "إلياس خيرة",
  "oussama el azzouzi": "أسامة العزوزي",
  "anis mehmeti": "أنيس محمدي",
  "abdelhamid ait boudlal": "عبد الحميد آيت بودلال",
  "zakaria aboukhlal": "زكرياء أبو خلال",
  "redouane halhal": "رضوان حلهال",
  "anan khalaili": "عنان خلايلي",
  "mohamed bayo": "محمد بايو",
  "mohamed diop": "محمد جوب",
  "mohamed sarr": "محمد سار",
  "abdallahi mahmoud": "عبد الله محمود",
  "sidi el abd": "سيدي العبد",
  "moulaye idriss": "مولاي إدريس",
  "yassin cheikh el welly": "ياسين شيخ الولي",
  "mohamed hawbott": "محمد هوبوت",
  "omar sissoko": "عمر سيسوكو",
  "moustapha mbow": "مصطفى مباو",
  "hamari traoré": "حاماري تراوري",
  "saad agouzoul": "سعد أكوزول",
  "benjaloud youssouf": "بنجلود يوسف",
  "mabrouk rouai": "مبروك الرواعي",
  "samir belloumou": "سمير بلومو",
  "wail bouhoutt": "وائل بوهوت",
  "nadjib souazara anzizi": "نجيب سوازارا أنزيزي",
  "hakim basla": "حكيم بصلة",
  "yassine amara": "ياسين عمارة",
  "issam bouaoune": "عصام بوعون",
  "chafik el hansar": "شفيق الحنسر",
  "nordine kandil": "نور الدين قنديل",
  "zakaria fdaouch": "زكرياء فدوش",
  "walid bouabdelli": "وليد بو عبد اللي",
  "sidi cissé": "سيدي سيسي",
  "moussa diakité": "موسى جاكيتي",
  "yahia fofana": "يحيى فوفانا",
  "zakaria ariss": "زكرياء عريس",
  "ahmed kutucu": "أحمد كوتوكو",
  "ibrahim olawoyin": "إبراهيم ولاويين",
  "husseyn chakroun": "حسين شقرون",
  "waniss taibi": "ونيس طيبي",
  "mustapha bundu": "مصطفى بوندو",
  "omar sillah": "عمر سيلا",
  "emir sahit": "أمير شاهيت",
  "mame thiam": "مامي تيام",
  "mohammed diomande": "محمد ديوماندي",
  "youssoufa moukoko": "يوسوفا موكوكو",
  "ibrahim sangaré": "إبراهيم سانغاري",
  "ousmane diomande": "عثمان ديوماندي",
  "jair cunha": "جاير كونيا",
  // أسماء عالمية متعارف عليها بالعربي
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
  "jan oblak": "يان أوبلاك",
  "koke": "كوكي",
  "marcos llorente": "ماركوس يورينتي",
  "pablo barrios": "بابلو باريوس",
  "robin le normand": "روبين لو نورمان",
  "cristian romero": "كريستيان روميرو",
  "giuliano simeone": "جيوليانو سيميوني",
  "jennifer hermoso": "جيني هيرموسو",
  "jonathan david": "جوناثان ديفيد",
  "lee kang-in": "لي كانغ إن",
  "david de gea": "ديفيد دي خيا",
  "olivier giroud": "أوليفييه جيرو",
  "jordan pickford": "جوردان بيكفورد",
  "jack grealish": "جاك غريليش",
  "corentin tolisso": "كورنتين توليسو",
  "benjamin andré": "بنجامين أندريه",
  "nicolo fagioli": "نيكولو فاجيولي",
  "mateo pellegrino": "ماتيو بيليغرينو",
  "adrian ismajli": "أدريان إسماعيلي",
  "cesare casadei": "تشيزاري كازادي",
  "che adams": "تشي آدامز",
  "giovanni simeone": "جيوفاني سيميوني",
  "deniz undav": "دنيز أونداف",
  "erlin haaland": "إيرلينغ هالاند",
};

/**
 * كلمات بتدل إن الاسم أصله عربي أو من منطقة بنكتب أسماءها بالعربي.
 * الاسم اللي فيه واحدة من دول ومش في القاموس بيتساب لاتيني بدل ما نخترع كتابة عربية.
 */
const ARABIC_NAME_TOKENS = new Set([
  "mohamed", "mohammed", "muhammad", "mohamed", "ahmed", "ahmad", "mahmoud", "mostafa", "mustafa", "moustapha",
  "omar", "amr", "ali", "hassan", "hussein", "husseyn", "hossam", "abdel", "abd", "abdullah", "abdallahi", "abdelrahman",
  "khaled", "khalid", "youssef", "yusuf", "karim", "tarek", "nabil", "said", "saed",
  "salem", "saleh", "fahd", "sultan", "nasser", "naser", "ziyad", "ayman", "hany", "sherif", "wagih", "walid", "wail",
  "yasser", "yaser", "taher", "emam", "akram", "zizo", "achraf", "ashraf", "ayoub", "aymen", "badr", "ismail", "ismaeil",
  "mehdi", "mahdi", "youness", "younes", "amine", "nayef", "naif", "himad", "mousa", "musa", "abdelhamid", "zakaria",
  "zakariya", "redouane", "radwan", "anan", "bilal", "adel", "anas", "anis", "saad", "mabrouk", "samir", "hakim",
  "issam", "chafik", "nordine", "sidi", "moulaye", "yassin", "sidiki", "brahim", "hamza", "ilyas", "idris", "salah",
  "el", "al", "bin", "bou", "abu", "ait", "ould", "sidi", "moulay", "abdellah", "abdelkader",
]);

function looksArabicOrigin(key: string) {
  return key.split(/[\s-]+/u).some((token) => ARABIC_NAME_TOKENS.has(token));
}

const LOOKUP = new Map(Object.entries(CURATED).map(([key, value]) => [normalizeKey(key), value]));

export function arabicPlayerName(name: string) {
  const key = normalizeKey(name);
  const hit = LOOKUP.get(key);
  if (hit) return hit;
  if (looksArabicOrigin(key)) return name;
  return transliterateTeamName(name);
}
