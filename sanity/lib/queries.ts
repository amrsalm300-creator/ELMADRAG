import { defineQuery } from "next-sanity";

const postCard = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  excerpt,
  canonicalUrl,
  publishedAt,
  _updatedAt,
  author,
  mainImage,
  "category": category->{ title, "slug": slug.current },
  section,
  footballType,
  league,
  team
`;

export const CATEGORIES_QUERY = defineQuery(`
  *[_type == "category" && defined(slug.current)] | order(order asc, title asc) {
    _id, title, "slug": slug.current, description,
    "count": count(*[_type == "post" && references(^._id) && publishedAt <= now() && !defined(standingsCompetition)])
  }
`);

export const LATEST_POSTS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current) && publishedAt <= now() && !defined(standingsCompetition)]
    | order(publishedAt desc) [0...$limit] { ${postCard} }
`);

/** الأكتر مشاهدة من كل التصنيفات، من عدّادات postViews، للمقالات المنشورة بس. */
export const MOST_VIEWED_POSTS_QUERY = defineQuery(`
  *[_type == "postViews" && count > 0 && defined(post->slug.current) && post->publishedAt <= now() && !defined(post->standingsCompetition)]
    | order(count desc) [0...$limit] { count, "post": post->{ ${postCard} } }
`);

export const LATEST_EGYPT_STANDINGS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current) && publishedAt <= now()
    && category->slug.current == "leagues" && title match "*ترتيب الدوري المصري*"]
    | order(publishedAt desc) [0] {
      _id, title, "slug": slug.current, publishedAt, standingsSource, standingsSourceUrl,
      "leagueTable": leagueTable[] { position, team, played, won, drawn, lost, goalsFor, goalsAgainst, points },
      "tableRows": body[_type == "block" && defined(listItem)] {
        listItem, "segments": children[].text
      }
    }
`);

export const MATCH_DAY_QUERY = defineQuery(`
  *[_type == "matchDay" && matchDate == $date]
    | order(kickoffAt asc) {
      _id, providerEventId, matchDate, competition, homeTeam, awayTeam,
      kickoffAt, status, homeScore, awayScore, liveMinute,
      providerUpdatedAt, sourceUrl,
      previewPublished, previewTitle, previewChannels[]{channel, commentator}
    }
`);

export const MATCH_BY_PROVIDER_ID_QUERY = defineQuery(`
  *[_type == "matchDay" && providerEventId == $providerEventId][0] {
    _id, providerEventId, matchDate, competition, homeTeam, awayTeam,
    kickoffAt, status, homeScore, awayScore, liveMinute,
    providerUpdatedAt, sourceUrl, venue, venueCity,
    previewPublished, previewTitle, previewBody,
    previewImage{"asset": {"_ref": asset._ref, "metadata": asset->metadata}, alt, hotspot, crop},
    previewImageAlt,
    previewChannels[]{channel, commentator}
  }
`);

export const PUBLISHED_PREVIEWS_QUERY = defineQuery(`
  *[_type == "matchDay" && previewPublished == true && defined(previewTitle)]
    | order(kickoffAt asc) [0...$limit] {
      _id, providerEventId, matchDate, competition, homeTeam, awayTeam,
      kickoffAt, status, previewTitle,
      previewImage{"asset": {"_ref": asset._ref, "metadata": asset->metadata}, alt, hotspot, crop},
      previewImageAlt,
      previewChannels[]{channel, commentator}
    }
`);

export const PLAYER_RATINGS_QUERY = defineQuery(`
  *[_type == "playerRating" && defined(slug.current)] | order(score desc) [0...500] {
    _id, player, "slug": slug.current, club, league, season, positionGroup,
    minutes, appearances, goals, assists, shots, shotsOnTarget, score,
    sourceName, sourceUrl, retrievedAt, methodologyVersion
  }
`);

export const SPORTS_COMPETITIONS_QUERY = defineQuery(`
  *[_type == "sportCompetition" && defined(slug.current)] | order(sportSlug asc, title asc) {
    _id, title, "slug": slug.current, sportSlug, season, standings,
    sourceName, sourceUrl, updatedAt
  }
`);

export const SPORT_COMPETITION_QUERY = defineQuery(`
  *[_type == "sportCompetition" && slug.current == $slug][0] {
    _id, title, "slug": slug.current, sportSlug, season, standings,
    sourceName, sourceUrl, updatedAt
  }
`);

export const SEARCH_POSTS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current) && publishedAt <= now() && (
    title match $pattern || excerpt match $pattern || category->title match $pattern
  )]
    | order(publishedAt desc) [0...24] { ${postCard} }
`);

export const CATEGORY_WITH_POSTS_QUERY = defineQuery(`
  *[_type == "category" && slug.current == $slug][0] {
    _id, title, "slug": slug.current, description,
    "posts": *[_type == "post" && references(^._id) && defined(slug.current) && publishedAt <= now() && !defined(standingsCompetition)]
      | order(publishedAt desc) { ${postCard} }
  }
`);

export const POST_QUERY = defineQuery(`
  *[_type == "post" && slug.current == $slug && publishedAt <= now()][0] {
    ${postCard},
    body,
    "related": *[_type == "post" && category._ref == ^.category._ref && _id != ^._id && publishedAt <= now()]
      | order(publishedAt desc) [0...3] { ${postCard} }
  }
`);

export const MATCH_DAYS_IN_MONTH_QUERY = defineQuery(`
  *[_type == "matchDay" && matchDate >= $start && matchDate <= $end] { "date": matchDate, status }
`);

/** مباريات نافذة أيام، بكل اللي محتاجه مقال «موعد المباراة»: الموعد والملعب والقنوات. */
export const MATCHES_BETWEEN_QUERY = defineQuery(`
  *[_type == "matchDay" && matchDate >= $start && matchDate <= $end] | order(kickoffAt asc) {
    _id, providerEventId, matchDate, competition, homeTeam, awayTeam,
    kickoffAt, status, homeScore, awayScore, liveMinute,
    providerUpdatedAt, sourceUrl, venue, venueCity,
    previewPublished, previewTitle, previewChannels[]{channel, commentator}
  }
`);

export const SITEMAP_QUERY = defineQuery(`{
  "posts": *[_type == "post" && defined(slug.current) && publishedAt <= now()] | order(publishedAt desc) { "slug": slug.current, "_updatedAt": _updatedAt },
  "categories": *[_type == "category" && defined(slug.current) && count(*[_type == "post" && publishedAt <= now() && references(^._id)]) > 0] { "slug": slug.current },
  "teams": array::unique(*[_type == "playerMatch"].team),
  "players": array::unique(*[_type == "playerMatch"].playerId),
  "matches": *[_type == "matchDay" && defined(providerEventId)].providerEventId,
  "previews": *[_type == "matchDay" && previewPublished == true && defined(previewTitle) && defined(providerEventId)] { "id": providerEventId, "_updatedAt": _updatedAt }
}`);

export const POSTS_PAGE_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current) && publishedAt <= now() && !defined(standingsCompetition)
    && (!defined($categories) || category->slug.current in $categories)]
    | order(publishedAt desc) [$start...$end] { ${postCard} }
`);

export const POSTS_PAGE_COUNT_QUERY = defineQuery(`
  count(*[_type == "post" && defined(slug.current) && publishedAt <= now() && !defined(standingsCompetition)
    && (!defined($categories) || category->slug.current in $categories)])
`);

export const MATCH_RATING_COUNT_QUERY = defineQuery(`
  count(*[_type == "playerMatch" && matchId == $matchId])
`);

export const POST_SLUGS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current) && publishedAt <= now() && !defined(standingsCompetition)] | order(publishedAt desc) [0...50] { "slug": slug.current }
`);

export const CATEGORY_SLUGS_QUERY = defineQuery(`
  *[_type == "category" && defined(slug.current)] { "slug": slug.current }
`);

export const PLAYER_MATCHES_BY_PLAYER_QUERY = defineQuery(`
  *[_type == "playerMatch" && playerId == $playerId && season == $season]
    | order(matchDate asc, matchId asc) {
      _id, season, matchId, matchDate, competition, team, opponent, player, playerId,
      positionGroup, started, minutes, goals, assists, ownGoals, yellowCards, redCards,
      result, rating, formulaVersion, sourceName, sourceUrl
    }
`);

export const ALL_PLAYER_MATCHES_QUERY = defineQuery(`
  *[_type == "playerMatch" && season == $season]
    | order(player asc, matchDate asc) {
      _id, season, matchId, matchDate, competition, team, opponent, player, playerId,
      positionGroup, started, minutes, goals, assists, ownGoals, yellowCards, redCards,
      result, rating, formulaVersion, sourceName, sourceUrl
    }
`);

export const STANDINGS_CARDS_QUERY = defineQuery(`
  *[_type == "post" && defined(leagueTable) && defined(standingsCompetition) && publishedAt <= now()]
    | order(publishedAt desc) {
      standingsCompetition, title, "slug": slug.current, publishedAt,
      standingsSource, standingsSourceUrl, standingsUpdatedAt,
      "leagueTable": leagueTable[] { position, team, played, won, drawn, lost, goalsFor, goalsAgainst, points }
    }
`);

export const PLAYER_MATCHES_BY_MATCH_QUERY = defineQuery(`
  *[_type == "playerMatch" && matchId == $matchId] {
    _id, season, matchId, matchDate, competition, team, opponent, player, playerId,
    positionGroup, started, minutes, goals, assists, ownGoals, yellowCards, redCards,
    result, rating, formulaVersion, stats
  }
`);

export const RATED_MATCHES_QUERY = defineQuery(`
  *[_type == "playerMatch" && season == $season] { matchId, matchDate, competition, team } | order(matchDate desc)
`);
