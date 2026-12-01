const londonDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/London' })
const labelDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', day: 'numeric', month: 'long',
})
const byId = id => document.getElementById(id)
const today = londonDate.format(new Date())
const current = (window.publishedClues ?? []).find(entry => entry.release === today)
const gameEnded = today > '2026-12-31'
const roster = window.adventRoster
const teamNames = new Map()
const teamButtons = new Map()
const answerForm = byId('answer-form')
const answerButton = answerForm.querySelector('button')
const answerStatus = byId('answer-status')
const guess = byId('guess')
const teamForm = byId('enrollment')
const saveTeamButton = teamForm.querySelector('button')
const teamStatus = byId('team-status')
const teamInput = byId('team-name')
const rosterStatus = byId('roster-status')
const storageKey = 'pathogen-advent-2026-team'
let sending = false
let pendingSubmission

const teamKey = name => name.toLowerCase()
function enteredName() {
  const name = teamInput.value.trim()
  return teamInput.validity.valid && name.length <= 80 ? name : ''
}

function updateFields() {
  const name = enteredName()
  guess.disabled = !current || !name || !roster
  answerButton.disabled = guess.disabled || sending
  const teamGuidance = name
    ? 'Submitting for ' + name + '.'
    : 'Enter or select a team name to unlock the answer field.'
  byId('answer-context').textContent = roster ? teamGuidance : 'Online submissions are awaiting setup.'
  for (const [key, button] of teamButtons) {
    button.setAttribute('aria-pressed', String(key === teamKey(name)))
  }
}

function rememberTeam(name) {
  try {
    localStorage.setItem(storageKey, name)
    return true
  } catch {
    return false
  }
}

function renderRoster() {
  const items = []
  teamButtons.clear()
  const names = [...teamNames.entries()].sort(([, first], [, second]) => first.localeCompare(second, 'en-GB'))
  for (const [key, name] of names) {
    const item = document.createElement('li')
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = name
    button.onclick = () => {
      teamInput.value = name
      rememberTeam(name)
      teamStatus.textContent = 'Selected ' + name + '.'
      updateFields()
    }
    teamButtons.set(key, button)
    item.append(button)
    items.push(item)
  }
  byId('team-list').replaceChildren(...items)
  byId('team-count').textContent = String(names.length)
  rosterStatus.hidden = names.length > 0
  rosterStatus.textContent = 'Teams will appear after registration.'
  updateFields()
}

async function loadRoster() {
  if (!roster) {
    rosterStatus.textContent = 'The shared roster is awaiting setup.'
    return
  }
  try {
    const pageSize = 500
    for (let offset = 0; ; offset += pageSize) {
      const url = new URL(roster.url)
      url.search = new URLSearchParams({ select: 'name', order: 'name.asc', limit: pageSize, offset })
      const response = await fetch(url, { headers: { apikey: roster.key }, signal: AbortSignal.timeout(8_000) })
      if (!response.ok) throw new Error('Roster read failed.')
      const rows = await response.json()
      for (const { name } of rows) teamNames.set(teamKey(name), name)
      if (rows.length < pageSize) break
    }
    renderRoster()
  } catch {
    rosterStatus.hidden = false
    rosterStatus.textContent = 'The shared roster could not load.'
  }
}

async function registerTeam(name) {
  if (!roster) return false
  const key = teamKey(name)
  if (teamNames.has(key)) return true

  try {
    const response = await fetch(roster.url, {
      method: 'POST',
      headers: { apikey: roster.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
      signal: AbortSignal.timeout(8_000),
    })
    if (response.status === 409) {
      await loadRoster()
      return true
    }
    if (!response.ok) return false
    teamNames.set(key, name)
    renderRoster()
    return true
  } catch {
    return false
  }
}

if (current) {
  byId('clue-date').textContent = labelDate.format(new Date(current.release + 'T12:00:00Z'))
  byId('clue-title').textContent = 'Day ' + current.day
  byId('clue-text').textContent = current.clue
  answerForm.hidden = false
  byId('answer-unavailable').hidden = true
  byId('answer-context').hidden = false
} else if (today < '2026-12-01') {
  byId('clue-text').textContent = 'The first clue opens on 1 December.'
} else if (gameEnded) {
  byId('clue-title').textContent = 'GBI Advent has ended'
  byId('clue-text').textContent = 'Look for the results in January’s Outbreak.'
  byId('answer-unavailable').textContent = 'December submissions are closed.'
} else {
  byId('clue-text').textContent = 'Today’s clue is on its way. Refresh to check for it.'
}

try {
  teamInput.value = localStorage.getItem(storageKey) ?? ''
} catch {
  teamStatus.textContent = 'This browser can remember your team for this visit.'
}
teamInput.addEventListener('input', updateFields)
updateFields()
void loadRoster()

teamForm.addEventListener('submit', async event => {
  event.preventDefault()
  const name = enteredName()
  if (!name || saveTeamButton.disabled) return
  teamInput.value = name
  const remembered = rememberTeam(name)
  updateFields()
  saveTeamButton.disabled = true
  try {
    const registered = await registerTeam(name)
    if (registered) {
      teamStatus.textContent = 'Team listed in the shared roster.'
    } else {
      teamStatus.textContent = remembered
        ? 'Team saved on this device. The shared roster is unavailable.'
        : 'Team selected for this visit. The shared roster is unavailable.'
    }
  } finally {
    saveTeamButton.disabled = false
  }
})

answerForm.addEventListener('submit', async event => {
  event.preventDefault()
  const name = enteredName()
  if (sending || !current || !name || !roster) return
  const answer = guess.value.trim()
  if (!answer) {
    answerStatus.textContent = 'Enter an answer.'
    guess.focus()
    return
  }

  const team = teamNames.get(teamKey(name)) ?? name
  if (!pendingSubmission || teamKey(pendingSubmission.p_team_name) !== teamKey(team) || pendingSubmission.p_answer !== answer) {
    pendingSubmission = {
      p_submission_id: crypto.randomUUID(),
      p_team_name: team,
      p_day: current.day,
      p_answer: answer,
    }
  }

  sending = true
  guess.readOnly = true
  updateFields()
  answerStatus.textContent = 'Sending…'
  try {
    const response = await fetch(roster.submitUrl, {
      method: 'POST',
      headers: { apikey: roster.key, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(pendingSubmission),
      signal: AbortSignal.timeout(8_000),
    })
    if (response.status === 429) {
      answerStatus.textContent = 'The form is busy. Wait a minute and try again.'
      return
    }
    if (!response.ok) throw new Error('Submission failed.')
    const registeredTeam = await response.json()
    pendingSubmission = undefined
    rememberTeam(registeredTeam)
    teamNames.set(teamKey(registeredTeam), registeredTeam)
    if (enteredName() === name) teamInput.value = registeredTeam
    guess.value = ''
    renderRoster()
    answerStatus.textContent = 'Answer received for Day ' + current.day + '.'
  } catch {
    answerStatus.textContent = 'The answer could not be sent. Please try again.'
  } finally {
    sending = false
    guess.readOnly = false
    updateFields()
  }
})

if (current) {
  byId('admin').hidden = false
  const draft = byId('clue-draft')
  const pageUrl = new URL(window.location.pathname, window.location.href)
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

setInterval(() => {
  if (!sending && londonDate.format(new Date()) !== today) window.location.reload()
}, 60_000)
