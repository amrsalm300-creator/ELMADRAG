# Deploy queue

Vercel builds this branch automatically on every push. On the Hobby plan the number of
deployments per rolling 24 hours is capped, and pushes that arrive while the cap is full
are dropped without a deployment row, so a commit can sit on the branch unbuilt.

When that happens, the batch below waits for the next free slot and goes up in a single
deployment, verified on a preview signed out first.

## Waiting

- Preview articles: `/matches/<fixture id>/preview` with cover, fixture, Cairo kickoff,
  channels and the full preview body, linked from the matches panel, the fixture page,
  the home matches section, `/matches` and the league pages.
- Standings cards: date and source visible while a card is collapsed.
- Other sports: sport headings with their articles, no categories or filters, low on the
  home page under the matches and the articles feed.
