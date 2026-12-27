import type { PortableTextBlock } from "next-sanity";

export type SanityImage = {
  asset?: { _ref: string; metadata?: { dimensions?: { width: number; height: number } } };
  alt?: string;
  hotspot?: unknown;
  crop?: unknown;
};

export type CategoryRef = { title: string; slug: string };

export type Category = CategoryRef & { _id: string; description?: string; count?: number };

export type MatchStatus = "scheduled" | "inProgress" | "finished" | "postponed";

export type MatchDayItem = {
  _id: string;
  providerEventId: string;
  matchDate: string;
  competition: string;
  homeTeam: string;
  awayTeam: string;
  kickoffAt: string;
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
  liveMinute?: string;
  providerUpdatedAt?: string;
  sourceUrl?: string;
  previewPublished?: boolean;
  previewTitle?: string;
  previewBody?: PortableTextBlock[];
  previewImage?: SanityImage;
  previewImageAlt?: string;
  previewChannels?: { channel?: string; commentator?: string }[];
  venue?: string;
  venueCity?: string;
};

export type PostCard = {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  /** رابط أساسي بديل لمقال مكرر (نسخة قديمة من نفس الخبر). */
  canonicalUrl?: string;
  publishedAt: string;
  _updatedAt?: string;
  author?: string;
  mainImage?: SanityImage;
  category?: CategoryRef;
  section?: string;
  footballType?: string;
  league?: string;
  team?: string;
};

export type Post = PostCard & { body?: PortableTextBlock[]; related: PostCard[] };

export type CategoryWithPosts = Category & { posts: PostCard[] };

export type StandingsRow = {
  position: number;
  team: string;
  played?: number;
  won?: number;
  drawn?: number;
  lost?: number;
  goalsFor?: number;
  goalsAgainst?: number;
  points?: number;
};

export type StandingsArticle = {
  _id: string;
  title: string;
  slug: string;
  publishedAt: string;
  standingsSource?: string;
  standingsSourceUrl?: string;
  leagueTable?: StandingsRow[];
  tableRows?: { listItem?: string; segments?: (string | null)[] }[];
};

export type PlayerRatingRecord = {
  _id: string;
  player: string;
  slug: string;
  club: string;
  league: string;
  season: string;
  positionGroup: "FW" | "MF" | "DF" | "GK";
  minutes?: number;
  appearances?: number;
  goals?: number;
  assists?: number;
  shots?: number;
  shotsOnTarget?: number;
  score: number;
  sourceName?: string;
  sourceUrl?: string;
  retrievedAt?: string;
  methodologyVersion?: string;
};

export type SportsCompetition = {
  _id: string;
  title: string;
  slug: string;
  sportSlug: "tennis" | "handball" | "volleyball" | "basketball" | "other";
  season?: string;
  standings: { position: number; team: string; played?: number; won?: number; drawn?: number; lost?: number; points?: number }[];
  sourceName: string;
  sourceUrl: string;
  updatedAt: string;
};

export type PublishedStandings = {
  title: string;
  slug: string;
  publishedAt: string;
  rows: StandingsRow[];
  sourceName?: string;
  sourceUrl?: string;
};
