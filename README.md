# GBI Advent

A December 2026 Advent calendar for GBI. Teams enter or select a name, then submit their answer to the day's clue. December submissions include the team name, day, clue date, and answer. The organisers tally correct answers and announce the result in January’s Outbreak.

## Run locally

Use Node.js 22 or later. Run `node scripts/calendar.mjs build` from the repository root, then open `_site/index.html`. The site uses London dates. To preview a future build locally, use `node scripts/calendar.mjs build 2026-12-15` and set your test browser's clock to the date you want to preview.

## Organise the calendar

Use `node scripts/calendar.mjs edit DAY` to change a clue or answer, and `node scripts/calendar.mjs answer DAY` to read the answer key. The repository stores both fields in reversible Base64. Anyone with repository access can decode them. The Pages build includes only clues through the current London date.

Use **Admin · Copy Slack post** in the footer to prepare the current day's channel message. The post links to the app for submissions.

The answer form uses the same Formspree endpoint as cire.works. Find Advent submissions in the Formspree inbox by the `GBI Advent 2026` challenge field or the `GBI Advent · Day` subject. Use the team name and day to group entries when tallying. To dedicate a separate Formspree form to Advent, change the action on `#answer-form` in `site/index.html`.

## Shared team roster

Use a Supabase Free project. Run `supabase/teams.sql` in its SQL Editor to create the roster. Add the project URL and its publishable key as the repository’s `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` Actions variables, then run the Pages workflow. The browser uses Supabase to list and register team names. Formspree continues to receive answers. Seed existing teams manually in the table editor if you want earlier Formspree participants to appear before they next use the page.

## GitHub Pages

GitHub Actions builds on pushes to `main`, runs twice near London midnight each day in December, and supports manual runs. GitHub schedules may run after the configured time.
