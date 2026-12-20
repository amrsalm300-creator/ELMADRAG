// بيانات ماتش واحد حقيقية: مانشستر سيتي 3–3 تشيلسي، الدوري الإنجليزي، 12 ديسمبر 2026 (الجولة 15).
// المصدر: FBref (بيانات أوبتا) — تقرير الماتش، مسحوب يوم 19 ديسمبر 2026.
// كل رقم زي ما هو من المصدر: دقائق، أهداف، صناعة، تسديدات، على المرمى، تدخلات ناجحة، اعتراضات، أخطاء.
import type { RawKeeper, RawMatchPlayer } from "./match-types";

export const MATCH = {
  slug: "man-city-chelsea-2026-12-12",
  home: "مانشستر سيتي",
  away: "تشيلسي",
  homeScore: 3,
  awayScore: 3,
  league: "الدوري الإنجليزي الممتاز",
  season: "2026/27",
  matchweek: 15,
  date: "12 ديسمبر 2026",
  venue: "ملعب الاتحاد",
  sourceName: "FBref (بيانات أوبتا)",
  sourceUrl: "https://fbref.com/en/matches/55a6e1d4/Manchester-City-Chelsea-December-12-2026-Premier-League",
  retrievedAt: "19 ديسمبر 2026",
} as const;

export const rawMatchPlayers: RawMatchPlayer[] = [
  {"name": "Erling Haaland", "team": "مانشستر سيتي", "position": "FW", "group": "FW", "minutes": 90, "goals": 1, "assists": 0, "shots": 6, "shotsOnTarget": 3, "tacklesWon": 0, "interceptions": 0, "fouls": 1, "fouled": 1},
  {"name": "Jeremy Doku", "team": "مانشستر سيتي", "position": "AM", "group": "MF", "minutes": 90, "goals": 0, "assists": 1, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 1, "fouls": 2, "fouled": 1},
  {"name": "Enzo Fernández", "team": "مانشستر سيتي", "position": "AM", "group": "MF", "minutes": 90, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 2, "interceptions": 3, "fouls": 2, "fouled": 1},
  {"name": "Antoine Semenyo", "team": "مانشستر سيتي", "position": "AM", "group": "MF", "minutes": 45, "goals": 0, "assists": 0, "shots": 1, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 0, "fouls": 2, "fouled": 0},
  {"name": "Iliman Ndiaye", "team": "مانشستر سيتي", "position": "FW,MF", "group": "FW", "minutes": 45, "goals": 1, "assists": 0, "shots": 2, "shotsOnTarget": 2, "tacklesWon": 0, "interceptions": 0, "fouls": 0, "fouled": 1},
  {"name": "Elliot Anderson", "team": "مانشستر سيتي", "position": "DM", "group": "MF", "minutes": 90, "goals": 0, "assists": 1, "shots": 1, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 0, "fouls": 0, "fouled": 2},
  {"name": "Ayyoub Bouaddi", "team": "مانشستر سيتي", "position": "DM", "group": "MF", "minutes": 81, "goals": 0, "assists": 0, "shots": 4, "shotsOnTarget": 1, "tacklesWon": 1, "interceptions": 0, "fouls": 0, "fouled": 1},
  {"name": "Rayan Cherki", "team": "مانشستر سيتي", "position": "FW,MF", "group": "FW", "minutes": 9, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 0, "fouls": 0, "fouled": 0},
  {"name": "Joško Gvardiol", "team": "مانشستر سيتي", "position": "LB", "group": "DF", "minutes": 90, "goals": 0, "assists": 0, "shots": 1, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 0, "fouls": 5, "fouled": 1},
  {"name": "Marc Guéhi", "team": "مانشستر سيتي", "position": "CB", "group": "DF", "minutes": 90, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 1, "interceptions": 0, "fouls": 0, "fouled": 1},
  {"name": "Rúben Dias", "team": "مانشستر سيتي", "position": "CB", "group": "DF", "minutes": 90, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 2, "interceptions": 2, "fouls": 2, "fouled": 0},
  {"name": "Abdukodir Khusanov", "team": "مانشستر سيتي", "position": "RB", "group": "DF", "minutes": 90, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 2, "interceptions": 3, "fouls": 0, "fouled": 0},
  {"name": "Gianluigi Donnarumma", "team": "مانشستر سيتي", "position": "GK", "group": "GK", "minutes": 90, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 0, "fouls": 0, "fouled": 0},
  {"name": "Emanuel Emegha", "team": "تشيلسي", "position": "FW", "group": "FW", "minutes": 25, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 0, "fouls": 0, "fouled": 0},
  {"name": "Danny Welbeck", "team": "تشيلسي", "position": "FW,MF", "group": "FW", "minutes": 40, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 0, "fouls": 0, "fouled": 0},
  {"name": "Jordan Henderson", "team": "تشيلسي", "position": "MF", "group": "MF", "minutes": 25, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 0, "fouls": 2, "fouled": 0},
  {"name": "Pedro Neto", "team": "تشيلسي", "position": "AM", "group": "MF", "minutes": 90, "goals": 0, "assists": 2, "shots": 1, "shotsOnTarget": 0, "tacklesWon": 1, "interceptions": 0, "fouls": 0, "fouled": 0},
  {"name": "Morgan Rogers", "team": "تشيلسي", "position": "AM", "group": "MF", "minutes": 90, "goals": 1, "assists": 0, "shots": 2, "shotsOnTarget": 1, "tacklesWon": 1, "interceptions": 0, "fouls": 0, "fouled": 2},
  {"name": "Cole Palmer", "team": "تشيلسي", "position": "AM", "group": "MF", "minutes": 90, "goals": 1, "assists": 0, "shots": 1, "shotsOnTarget": 1, "tacklesWon": 1, "interceptions": 1, "fouls": 0, "fouled": 0},
  {"name": "Moisés Caicedo", "team": "تشيلسي", "position": "DM", "group": "MF", "minutes": 75, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 1, "interceptions": 2, "fouls": 1, "fouled": 3},
  {"name": "Estêvão Willian", "team": "تشيلسي", "position": "MF", "group": "MF", "minutes": 15, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 1, "fouls": 1, "fouled": 1},
  {"name": "Roméo Lavia", "team": "تشيلسي", "position": "DM", "group": "MF", "minutes": 90, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 3, "interceptions": 4, "fouls": 3, "fouled": 1},
  {"name": "Pep Chavarría", "team": "تشيلسي", "position": "LB", "group": "DF", "minutes": 90, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 1, "fouls": 1, "fouled": 1},
  {"name": "Levi Colwill", "team": "تشيلسي", "position": "CB", "group": "DF", "minutes": 90, "goals": 1, "assists": 0, "shots": 2, "shotsOnTarget": 1, "tacklesWon": 0, "interceptions": 1, "fouls": 0, "fouled": 0},
  {"name": "Joshua Acheampong", "team": "تشيلسي", "position": "CB", "group": "DF", "minutes": 90, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 3, "interceptions": 3, "fouls": 0, "fouled": 1},
  {"name": "Marco Palestra", "team": "تشيلسي", "position": "RB", "group": "DF", "minutes": 75, "goals": 0, "assists": 0, "shots": 1, "shotsOnTarget": 0, "tacklesWon": 1, "interceptions": 1, "fouls": 1, "fouled": 3},
  {"name": "Malo Gusto", "team": "تشيلسي", "position": "DF,MF", "group": "DF", "minutes": 15, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 0, "fouls": 0, "fouled": 0},
  {"name": "Emiliano Martínez", "team": "تشيلسي", "position": "GK", "group": "GK", "minutes": 90, "goals": 0, "assists": 0, "shots": 0, "shotsOnTarget": 0, "tacklesWon": 0, "interceptions": 0, "fouls": 0, "fouled": 1},
];

export const rawKeepers: RawKeeper[] = [
  {"name": "Gianluigi Donnarumma", "team": "مانشستر سيتي", "minutes": 90, "saves": 0, "goalsAgainst": 3, "shotsOnTargetAgainst": 3, "savePct": 0.0},
  {"name": "Emiliano Martínez", "team": "تشيلسي", "minutes": 90, "saves": 4, "goalsAgainst": 3, "shotsOnTargetAgainst": 7, "savePct": 57.1},
];
