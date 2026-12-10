# GBI Advent

A [December 2026 Advent calendar for GBI](https://eit-gbi.github.io/gbi-advent/). Play as a team or as an individual. Choose a released date to read its clue. Choose or save a name to submit an answer for that date. Entries include the team name, clue day, answer and submission timestamp. The scoring round covers the clues from 1 to 16 December. The 24 December bonus is just for fun. The organisers tally correct answers and announce the results in January.

## Run locally

Use Node.js 22 or later. Run `node scripts/calendar.mjs build` from the repository root, then open `_site/index.html`. The site uses London dates. To preview a future build locally, use `node scripts/calendar.mjs build 2026-12-15` and set your test browser's clock to the date you want to preview.

## Organise the calendar

Use `node scripts/calendar.mjs edit DAY` to change a clue or answer, and `node scripts/calendar.mjs answer DAY` to read the answer key. The repository stores both fields in reversible Base64. Anyone with repository access can decode them. The Pages build includes only clues through the current London date.

For bulk edits to `calendar.encoded.json`, run `node scripts/calendar.mjs sync-clues` and commit the updated files in `daily-clues/`. Those files contain encoded clue text only.

Use **Admin · Copy Slack post** in the footer to prepare the current day's channel message. The post links to the app for submissions.

Open `gbi_advent_answers` in the Supabase Table Editor or export its rows for scoring. Filter `counts_towards_score` to `true` when tallying. Each row includes the team, clue day, answer and timestamp. Earlier Formspree answers stay in the Formspree inbox.

## Supabase

Use a Supabase Free project. Run `supabase/teams.sql`, then `supabase/answers.sql` in its SQL Editor. Add the project URL and its publishable key as the repository's `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` Actions variables, then run the Pages workflow. The browser can list and register team names and submit answers. Organisers can read answers in the Supabase dashboard.

## GitHub Pages

GitHub Actions builds on pushes to `main`, on scheduled clue dates, and on manual runs of **Publish Advent calendar**. If the deployed build is behind, the browser fetches the missing clue files after their London release dates. Daily opening works even when the scheduled build is late.

Pokémon base stats come from the [PokéAPI Pokémon endpoint](https://pokeapi.co/api/v2/pokemon/1/). Calendar icons are hosted by the [PokéAPI sprites project](https://github.com/PokeAPI/sprites/tree/97d1af6e69e0ca7b988526c1722d4e7f63ab5790/sprites/pokemon/versions/generation-vii/icons).
