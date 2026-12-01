const londonDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/London' })
const labelDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', day: 'numeric', month: 'long',
})
const byId = id => document.getElementById(id)
const today = londonDate.format(new Date())
const clues = window.publishedClues ?? []
const current = clues.find(entry => entry.release === today)
const previous = clues.filter(entry => entry.release < today).reverse()

function setupCopy(button, draft, status, message) {
  const field = byId(draft)
  field.value = message
  field.hidden = true
  byId(status).textContent = ''
  byId(button).onclick = async () => {
    try {
      await navigator.clipboard.writeText(field.value)
      byId(status).textContent = 'Copied.'
    } catch {
      field.hidden = false
      field.select()
      byId(status).textContent = 'Copy the selected text.'
    }
  }
}

function formatDate(date) {
  return labelDate.format(new Date(date + 'T12:00:00Z'))
}

if (current) {
  byId('daily-date').textContent = formatDate(current.release)
  byId('daily-title').textContent = 'Day ' + current.day
  byId('daily-clue').textContent = current.clue
  byId('clue-share').hidden = false
  const reminder = 'DM the organisers with your guess. The winner will be announced in January’s Outbreak.'
  const post = '*Pathogen Advent Day ' + current.day + ':*\n_' + current.clue + '_\n\n' + reminder
  setupCopy('copy-clue', 'clue-draft', 'clue-status', post)
} else if (today < '2026-12-01') {
  byId('daily-clue').textContent = 'The first clue opens on 1 December.'
} else if (today > '2026-12-31') {
  byId('daily-title').textContent = 'Calendar complete'
  byId('daily-clue').textContent = 'Catch up on December’s clues below.'
} else {
  byId('daily-date').textContent = formatDate(today)
  byId('daily-clue').textContent = 'Today’s clue is on its way. Refresh to check for it.'
}

byId('archive-empty').hidden = previous.length > 0
for (const entry of previous) {
  const card = document.createElement('details')
  const summary = document.createElement('summary')
  const clue = document.createElement('p')
  summary.textContent = 'Day ' + entry.day + ' · ' + formatDate(entry.release)
  clue.textContent = entry.clue
  card.append(summary, clue)
  byId('archive').append(card)
}

const teamName = byId('team-name')
const teamStatus = byId('team-status')
const storageKey = 'pathogen-advent-2026-team'

function showEnrollment(name) {
  byId('team-share').hidden = false
  const message = 'Please enroll our team in Pathogen Advent 2026.\nTeam: ' + name
  setupCopy('copy-team', 'team-draft', 'enrollment-status', message)
}

try {
  teamName.value = localStorage.getItem(storageKey) ?? ''
  if (teamName.value) showEnrollment(teamName.value)
} catch {
  teamStatus.textContent = 'Browser storage is unavailable. You can still copy an enrollment message.'
}

byId('enrollment').addEventListener('submit', event => {
  event.preventDefault()
  const name = teamName.value.trim()
  if (!name) {
    teamStatus.textContent = 'Enter a team name.'
    teamName.focus()
    return
  }
  teamName.value = name
  try {
    localStorage.setItem(storageKey, name)
    teamStatus.textContent = 'Team saved in this browser.'
  } catch {
    teamStatus.textContent = 'Team ready to copy. Browser storage is unavailable.'
  }
  showEnrollment(name)
})

setInterval(() => {
  if (londonDate.format(new Date()) !== today) window.location.reload()
}, 60_000)
