const londonDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/London' })
const labelDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', day: 'numeric', month: 'long',
})
const byId = id => document.getElementById(id)
const today = londonDate.format(new Date())
const released = (window.publishedClues ?? []).filter(entry => entry.release <= today)
const byDay = new Map(released.map(entry => [entry.day, entry]))
const current = released.find(entry => entry.release === today)
const dayButtons = new Map()
const answerForm = byId('answer-form')
const answerStatus = byId('answer-status')
const teamStatus = byId('team-status')
const teamInput = byId('team-name')
const storageKey = 'pathogen-advent-2026-team'
const gameEnded = today > '2026-12-31'
let selected
let team = ''
let sending = false

function formatDate(date) {
  return labelDate.format(new Date(date + 'T12:00:00Z'))
}

function renderClue(entry) {
  selected = entry
  for (const [day, button] of dayButtons) {
    button.setAttribute('aria-pressed', String(day === entry?.day))
  }

  const clue = byId('clue-text')
  const unavailable = byId('answer-unavailable')
  byId('clue-date').textContent = formatDate(entry?.release ?? today)
  byId('clue-title').textContent = entry ? 'Day ' + entry.day : 'Today’s clue'
  if (entry) {
    clue.textContent = entry.clue
  } else if (today < '2026-12-01') {
    clue.textContent = 'The first clue opens on 1 December.'
  } else {
    clue.textContent = 'Today’s clue is on its way. Choose an earlier date or refresh later.'
  }

  const canAnswer = Boolean(entry) && !gameEnded
  answerForm.hidden = !canAnswer
  unavailable.hidden = canAnswer
  unavailable.textContent = gameEnded ? 'December submissions are closed.' : 'Select a released clue to submit an answer.'
  byId('answer-context').hidden = !canAnswer
  byId('guess').value = ''
  answerStatus.textContent = ''
  renderTeam()
}

function renderTeam() {
  if (selected) {
    const guidance = team ? ('Submitting for ' + team + '.') : 'Save your team name below to enter.'
    byId('answer-context').textContent = 'Day ' + selected.day + ' · ' + guidance
  }
}

byId('edition-date').textContent = formatDate(today)
byId('release-count').textContent = released.length + ' of 31 released'

for (let day = 1; day <= 31; day++) {
  const entry = byDay.get(day)
  const tile = document.createElement(entry ? 'button' : 'span')
  tile.textContent = day
  if (entry) {
    tile.type = 'button'
    tile.className = 'calendar-day'
    tile.setAttribute('aria-label', 'Day ' + day + ', ' + formatDate(entry.release))
    tile.onclick = () => {
      if (sending || selected?.day === day) return
      renderClue(entry)
      if (window.matchMedia('(max-width: 39rem)').matches) {
        byId('clue').scrollIntoView({ block: 'start' })
      }
    }
    dayButtons.set(day, tile)
  } else {
    tile.title = 'Upcoming'
  }
  byId('days').append(tile)
}

try {
  team = localStorage.getItem(storageKey) ?? ''
  teamInput.value = team
} catch {
  teamStatus.textContent = 'This browser can remember your team for this visit.'
}

byId('enrollment').addEventListener('submit', event => {
  event.preventDefault()
  const name = teamInput.value.trim()
  if (!name) {
    teamStatus.textContent = 'Enter a team name.'
    teamInput.focus()
    return
  }
  team = name
  teamInput.value = name
  try {
    localStorage.setItem(storageKey, name)
    teamStatus.textContent = 'Saved on this device.'
  } catch {
    teamStatus.textContent = 'Saved for this visit.'
  }
  renderTeam()
})

answerForm.addEventListener('submit', async event => {
  event.preventDefault()
  if (sending || !selected || gameEnded) return
  if (!team) {
    answerStatus.textContent = 'Save your team name first.'
    teamInput.focus()
    return
  }

  const guessInput = byId('guess')
  const guess = guessInput.value.trim()
  if (!guess) {
    answerStatus.textContent = 'Enter an answer.'
    guessInput.focus()
    return
  }

  const submission = new FormData()
  submission.set('_subject', 'GBI Advent · Day ' + selected.day)
  submission.set('challenge', 'GBI Advent 2026')
  submission.set('team', team)
  submission.set('day', String(selected.day))
  submission.set('clue_date', selected.release)
  submission.set('answer', guess)

  const button = answerForm.querySelector('button')
  sending = true
  button.disabled = true
  guessInput.readOnly = true
  answerStatus.textContent = 'Sending…'
  try {
    const response = await fetch(answerForm.action, {
      method: 'POST',
      body: submission,
      headers: { Accept: 'application/json' },
    })
    if (response.status === 429) {
      answerStatus.textContent = 'The form is busy. Wait a minute and try again.'
      return
    }
    if (!response.ok) throw new Error('Submission failed.')
    guessInput.value = ''
    answerStatus.textContent = 'Answer received for Day ' + selected.day + '.'
  } catch {
    answerStatus.textContent = 'The answer could not be sent. Please try again.'
  } finally {
    sending = false
    button.disabled = false
    guessInput.readOnly = false
  }
})

if (current) {
  byId('admin').hidden = false
  const draft = byId('clue-draft')
  const pageUrl = new URL(window.location.pathname, window.location.origin)
  draft.value = '*GBI Advent Day ' + current.day + '*\n_' + current.clue
    + '_\n\nSubmit your team’s answer at ' + pageUrl.href
  byId('copy-clue').onclick = async () => {
    try {
      await navigator.clipboard.writeText(draft.value)
      byId('clue-status').textContent = 'Copied.'
    } catch {
      draft.hidden = false
      draft.select()
      byId('clue-status').textContent = 'Copy the selected text.'
    }
  }
}

renderClue(current ?? (gameEnded ? released.at(-1) : undefined))

setInterval(() => {
  if (!sending && londonDate.format(new Date()) !== today) window.location.reload()
}, 60_000)
