import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createInterface } from 'node:readline/promises'

const root = new URL('../', import.meta.url)
const calendarFile = new URL('calendar.encoded.json', root)
const rows = JSON.parse(await readFile(calendarFile, 'utf8'))
const encode = text => Buffer.from(text, 'utf8').toString('base64')
const decode = text => Buffer.from(text, 'base64').toString('utf8')
const london = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/London' })
const bonusDay = 24
const scheduledDays = rows.flatMap((row, index) => row ? [index + 1] : [])
const dailyClueDirectory = new URL('daily-clues/', root)
const dailyClueFile = day => new URL(String(day).padStart(2, '0') + '.txt', dailyClueDirectory)
const writeDailyClue = day => writeFile(dailyClueFile(day), rows[day - 1][0] + '\n')
const command = process.argv[2]
const argument = process.argv[3]

if (command === 'sync-clues') {
  await mkdir(dailyClueDirectory, { recursive: true })
  await Promise.all(scheduledDays.map(writeDailyClue))
} else if (command === 'build') {
  for (const day of scheduledDays) {
    const source = await readFile(dailyClueFile(day), 'utf8').catch(() => '')
    if (source.trim() !== rows[day - 1][0]) {
      throw new Error('Daily clue source differs for day ' + day + '. Run node scripts/calendar.mjs sync-clues.')
    }
  }
  const cutoff = argument ?? london.format(new Date())
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cutoff)) throw new Error('Use YYYY-MM-DD.')
  const clues = scheduledDays.flatMap(day => {
    const [clue] = rows[day - 1]
    const release = '2026-12-' + String(day).padStart(2, '0')
    return release <= cutoff ? [{ day, release, clue: decode(clue), bonus: day === bonusDay }] : []
  })
  const destination = new URL('_site/', root)
  await mkdir(destination, { recursive: true })
  await cp(new URL('site/', root), destination, { recursive: true })
  await writeFile(new URL('clues.js', destination), 'window.adventDays = ' + JSON.stringify(scheduledDays)
    + '\nwindow.publishedClues = ' + JSON.stringify(clues) + '\n')
  const url = process.env.SUPABASE_URL ?? ''
  const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? ''
  if ((url || key) && (!/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url) || !/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key))) {
    throw new Error('Use a Supabase project URL and a publishable key.')
  }
  const roster = url ? {
    url: new URL('/rest/v1/gbi_advent_teams', url).href,
    submitUrl: new URL('/rest/v1/rpc/submit_gbi_advent_answer', url).href,
    key,
  } : null
  await writeFile(new URL('roster-config.js', destination), 'window.adventRoster = ' + JSON.stringify(roster) + '\n')
  const assets = ['style.css', 'clues.js', 'roster-config.js', 'app.js']
  let html = await readFile(new URL('index.html', destination), 'utf8')
  for (const asset of assets) {
    const bytes = await readFile(new URL(asset, destination))
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12)
    html = html.replace('./' + asset + '"', './' + asset + '?v=' + version + '"')
  }
  await writeFile(new URL('index.html', destination), html)
  console.log('Built ' + clues.length + ' clues through ' + cutoff + '.')
} else if (command === 'edit' || command === 'answer') {
  const day = Number(argument)
  if (!scheduledDays.includes(day)) throw new Error('Choose a clue day from 1 to 16, or 24.')
  const [oldClue, oldAnswer] = rows[day - 1].map(decode)
  if (command === 'answer') {
    console.log(oldClue + '\n' + oldAnswer)
  } else {
    const prompt = createInterface({ input: process.stdin, output: process.stdout })
    try {
      const clue = (await prompt.question('New clue (Enter keeps the current clue)\n')).trim() || oldClue
      const answer = (await prompt.question('New answer (Enter keeps the current answer)\n')).trim() || oldAnswer
      rows[day - 1] = [encode(clue), encode(answer)]
      const json = '[\n' + rows.map(row => '  ' + JSON.stringify(row)).join(',\n') + '\n]\n'
      await writeFile(calendarFile, json)
      await writeDailyClue(day)
    } finally {
      prompt.close()
    }
  }
} else {
  throw new Error('Use build [YYYY-MM-DD], edit DAY, answer DAY, or sync-clues.')
}
