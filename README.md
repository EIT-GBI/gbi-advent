# Pathogen Advent

A December 2026 Advent calendar for Parts Lab. Entrants DM the organisers with their guesses and team enrollments. The browser stores each visitor's team name locally and prepares a Slack DM. The organisers keep the shared roster in Slack.

## Run locally

Use Node.js 22 or later. Run `node scripts/calendar.mjs build` from the repository root, then open `_site/index.html`. The site uses London dates. To preview a future build locally, use `node scripts/calendar.mjs build 2026-12-15` and set your test browser's clock to the date you want to preview.

## Organise the calendar

Use `node scripts/calendar.mjs edit DAY` to change a clue or answer, and `node scripts/calendar.mjs answer DAY` to read the answer key. The private repository stores both fields in reversible Base64. The build publishes only clues through the current London date. The answer key and future clues stay in the repository.

Use **Copy Slack post** on the daily clue to prepare the channel message. Paste the message into Slack and review it before sending. Use **Copy enrollment DM** to prepare a team enrollment for the organisers.

## GitHub Pages

In the repository settings, select **GitHub Actions** as the Pages publishing source. The workflow builds on pushes to `main`, runs twice near London midnight each day in December, and supports manual runs. Set the Pages visibility to private if the organisation makes that option available. GitHub schedules may run after the configured time.
