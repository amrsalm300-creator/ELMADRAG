/** الدوريات اللي ليها بطاقة ترتيب في الرئيسية، بالترتيب اللي طلبه أمر. */
export type StandingsCompetition = { key: string; name: string; sourceHint?: string; logo?: string };

/** شعارات الدوريات، محفوظة محليًا في public/brand/leagues (مش هوت لينك على مصدر خارجي). */

export const STANDINGS_COMPETITIONS: StandingsCompetition[] = [
  { key: "egypt", name: "الدوري المصري", sourceHint: "Flashscore" , logo: "/brand/leagues/egypt.png" },
  { key: "saudi", name: "الدوري السعودي", sourceHint: "Flashscore" , logo: "/brand/leagues/saudi.png" },
  { key: "qatar", name: "الدوري القطري" , logo: "/brand/leagues/qatar.png" },
  { key: "uae", name: "الدوري الإماراتي" , logo: "/brand/leagues/uae.png" },
  { key: "turkey", name: "الدوري التركي" , logo: "/brand/leagues/turkey.png" },
  { key: "usa", name: "الدوري الأمريكي" , logo: "/brand/leagues/usa.png" },
  { key: "brazil", name: "الدوري البرازيلي" , logo: "/brand/leagues/brazil.png" },
  { key: "argentina", name: "الدوري الأرجنتيني" , logo: "/brand/leagues/argentina.png" },
  { key: "england", name: "الدوري الإنجليزي" , logo: "/brand/leagues/england.png" },
  { key: "spain", name: "الدوري الإسباني" , logo: "/brand/leagues/spain.png" },
  { key: "italy", name: "الدوري الإيطالي" , logo: "/brand/leagues/italy.png" },
  { key: "germany", name: "الدوري الألماني" , logo: "/brand/leagues/germany.png" },
  { key: "france", name: "الدوري الفرنساوي" , logo: "/brand/leagues/france.png" },
];

export const PRIMARY_STANDINGS_KEYS = ["egypt", "saudi", "qatar"];
