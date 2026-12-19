// One-match box-score fields from the direct SofaScore and ESPN player-stat tables.
// Missing source fields are omitted. No values are calculated from percentages or totals.
export type MatchPlayerStats = {
  tacklesWon?: string;
  aerialDuels?: string;
  interceptions?: string;
  clearances?: string;
  passes?: string;
  keyPasses?: string;
  goals?: string;
  assists?: string;
  shots?: string;
};

export const MATCH_PLAYER_STATS: Record<string, MatchPlayerStats> = {
  "Elliot Anderson": {
    "tacklesWon": "2",
    "aerialDuels": "0 من 1",
    "interceptions": "0",
    "clearances": "0",
    "passes": "78/92",
    "keyPasses": "3",
    "goals": "0",
    "assists": "1",
    "shots": "0 / 1"
  },
  "Pedro Neto": {
    "tacklesWon": "3",
    "aerialDuels": "1 من 3",
    "interceptions": "0",
    "clearances": "1",
    "passes": "15/18",
    "keyPasses": "2",
    "goals": "0",
    "assists": "2",
    "shots": "0 / 1"
  },
  "Emiliano Martínez": {
    "aerialDuels": "1 من 1",
    "interceptions": "0",
    "clearances": "3",
    "passes": "18/41",
    "keyPasses": "0",
    "goals": "0"
  },
  "Morgan Rogers": {
    "tacklesWon": "1",
    "aerialDuels": "2 من 3",
    "interceptions": "0",
    "clearances": "3",
    "passes": "16/19",
    "keyPasses": "1",
    "goals": "1",
    "assists": "0",
    "shots": "1 / 2"
  },
  "Iliman Ndiaye": {
    "interceptions": "0",
    "clearances": "0",
    "passes": "18/20",
    "keyPasses": "0",
    "goals": "1",
    "assists": "0",
    "shots": "2 / 2"
  },
  "Cole Palmer": {
    "tacklesWon": "1",
    "interceptions": "1",
    "clearances": "1",
    "passes": "24/28",
    "keyPasses": "0",
    "goals": "1",
    "assists": "0",
    "shots": "1 / 1"
  },
  "Joshua Acheampong": {
    "tacklesWon": "3",
    "aerialDuels": "2 من 3",
    "interceptions": "3",
    "clearances": "4",
    "passes": "34/41",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Erling Haaland": {
    "aerialDuels": "2 من 3",
    "interceptions": "0",
    "clearances": "2",
    "passes": "20/22",
    "keyPasses": "0",
    "goals": "1",
    "assists": "0",
    "shots": "3 / 6"
  },
  "Moisés Caicedo": {
    "tacklesWon": "1",
    "aerialDuels": "0 من 2",
    "interceptions": "2",
    "clearances": "0",
    "passes": "30/32",
    "keyPasses": "1",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Jeremy Doku": {
    "tacklesWon": "1",
    "aerialDuels": "0 من 1",
    "interceptions": "1",
    "clearances": "0",
    "passes": "39/48",
    "keyPasses": "3",
    "goals": "0",
    "assists": "1",
    "shots": "0 / 0"
  },
  "Roméo Lavia": {
    "tacklesWon": "4",
    "interceptions": "4",
    "clearances": "2",
    "passes": "38/45",
    "keyPasses": "1",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Malo Gusto": {
    "tacklesWon": "3",
    "interceptions": "0",
    "clearances": "2",
    "passes": "0/1",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Rayan Cherki": {
    "interceptions": "0",
    "clearances": "0",
    "passes": "13/14",
    "keyPasses": "1",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Ayyoub Bouaddi": {
    "tacklesWon": "2",
    "aerialDuels": "1 من 1",
    "interceptions": "0",
    "clearances": "0",
    "passes": "54/59",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "1 / 4"
  },
  "Rúben Dias": {
    "tacklesWon": "2",
    "aerialDuels": "1 من 1",
    "interceptions": "2",
    "clearances": "2",
    "passes": "95/99",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Marco Palestra": {
    "tacklesWon": "5",
    "aerialDuels": "1 من 2",
    "interceptions": "1",
    "clearances": "3",
    "passes": "15/21",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 1"
  },
  "Antoine Semenyo": {
    "aerialDuels": "1 من 1",
    "interceptions": "0",
    "clearances": "1",
    "passes": "15/18",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 1"
  },
  "Emanuel Emegha": {
    "interceptions": "0",
    "clearances": "0",
    "passes": "2/4",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Enzo Fernández": {
    "tacklesWon": "6",
    "aerialDuels": "0 من 1",
    "interceptions": "3",
    "clearances": "2",
    "passes": "61/70",
    "keyPasses": "2",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Estêvão Willian": {
    "tacklesWon": "1",
    "interceptions": "1",
    "clearances": "0",
    "passes": "2/3",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Abdukodir Khusanov": {
    "tacklesWon": "2",
    "aerialDuels": "1 من 2",
    "interceptions": "3",
    "clearances": "3",
    "passes": "86/93",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Danny Welbeck": {
    "interceptions": "0",
    "clearances": "1",
    "passes": "3/4",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Marc Guéhi": {
    "tacklesWon": "3",
    "aerialDuels": "0 من 2",
    "interceptions": "0",
    "clearances": "2",
    "passes": "84/94",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Jordan Henderson": {
    "interceptions": "0",
    "clearances": "1",
    "passes": "3/4",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  },
  "Levi Colwill": {
    "aerialDuels": "0 من 1",
    "interceptions": "1",
    "clearances": "4",
    "passes": "34/37",
    "keyPasses": "0",
    "goals": "1",
    "assists": "0",
    "shots": "1 / 2"
  },
  "Joško Gvardiol": {
    "tacklesWon": "1",
    "aerialDuels": "2 من 2",
    "interceptions": "0",
    "clearances": "0",
    "passes": "30/40",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 1"
  },
  "Gianluigi Donnarumma": {
    "interceptions": "0",
    "clearances": "2",
    "passes": "16/17",
    "keyPasses": "0",
    "goals": "0"
  },
  "Pep Chavarría": {
    "interceptions": "1",
    "clearances": "1",
    "passes": "22/30",
    "keyPasses": "0",
    "goals": "0",
    "assists": "0",
    "shots": "0 / 0"
  }
};
