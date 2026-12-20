/** الدوريات اللي ليها بطاقة ترتيب في الرئيسية، بالترتيب اللي طلبه أمر. */
export type StandingsCompetition = { key: string; name: string; sourceHint?: string };

export const STANDINGS_COMPETITIONS: StandingsCompetition[] = [
  { key: "egypt", name: "الدوري المصري", sourceHint: "Flashscore" },
  { key: "saudi", name: "الدوري السعودي", sourceHint: "Flashscore" },
  { key: "qatar", name: "الدوري القطري" },
  { key: "uae", name: "الدوري الإماراتي" },
  { key: "turkey", name: "الدوري التركي" },
  { key: "usa", name: "الدوري الأمريكي" },
  { key: "brazil", name: "الدوري البرازيلي" },
  { key: "argentina", name: "الدوري الأرجنتيني" },
  { key: "england", name: "الدوري الإنجليزي" },
  { key: "spain", name: "الدوري الإسباني" },
  { key: "italy", name: "الدوري الإيطالي" },
  { key: "germany", name: "الدوري الألماني" },
  { key: "france", name: "الدوري الفرنساوي" },
];

export const PRIMARY_STANDINGS_KEYS = ["egypt", "saudi", "qatar"];
