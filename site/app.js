const pokemonByDate = [
  [1, 'Bulbasaur'], [4, 'Charmander'], [7, 'Squirtle'], [39, 'Jigglypuff'], [37, 'Vulpix'],
  [35, 'Clefairy'], [54, 'Psyduck'], [58, 'Growlithe'], [131, 'Lapras'], [143, 'Snorlax'],
  [175, 'Togepi'], [179, 'Mareep'], [194, 'Wooper'], [216, 'Teddiursa'], [225, 'Delibird'],
  [220, 'Swinub'], [234, 'Stantler'], [363, 'Spheal'], [393, 'Piplup'], [427, 'Buneary'],
  [459, 'Snover'], [471, 'Glaceon'], [613, 'Cubchoo'], [133, 'Eevee'], [25, 'Pikachu'],
  [582, 'Vanillite'], [587, 'Emolga'], [698, 'Amaura'], [722, 'Rowlet'], [728, 'Popplio'],
  [778, 'Mimikyu'],
]
const pokemonSprites = 'https://raw.githubusercontent.com/PokeAPI/sprites/97d1af6e69e0ca7b988526c1722d4e7f63ab5790/sprites/pokemon/versions/generation-vii/icons/'

const londonDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/London' })
const labelDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', day: 'numeric', month: 'long',
})
const byId = id => document.getElementById(id)
const today = londonDate.format(new Date())
const released = (window.publishedClues ?? []).filter(entry => entry.release <= today)
const cluesByDay = new Map(released.map(entry => [entry.day, entry]))
const dateButtons = new Map()
const current = released.find(entry => entry.release === today)
let openClue = current ?? released.at(-1)
let chosenName = ''
const gameEnded = today > '2026-12-31'
const roster = window.adventRoster
const teamNames = new Map()
const teamButtons = new Map()
const answerPanel = byId('answer')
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

function selectedName() {
  return teamKey(enteredName()) === teamKey(chosenName) ? chosenName : ''
}

function updateFields() {
  const name = selectedName()
  const canAnswer = Boolean(current && openClue === current && name && roster)
  answerPanel.hidden = !canAnswer
  guess.disabled = !canAnswer
  answerButton.disabled = !canAnswer || sending
  byId('answer-context').textContent = name ? 'Answering as ' + name + '.' : ''
  for (const [key, button] of teamButtons) {
    button.setAttribute('aria-pressed', String(key === teamKey(name)))
  }
}

function chooseParticipant(name) {
  chosenName = name
  teamInput.value = name
  const saved = rememberTeam(name)
  updateFields()
  return saved
}

function dateLabel(date) {
  return labelDate.format(new Date(date + 'T12:00:00Z'))
}

function renderClue() {
  for (const [day, button] of dateButtons) {
    button.setAttribute('aria-pressed', String(day === openClue?.day))
  }

  const title = byId('clue-title')
  const text = byId('clue-text')
  if (openClue) {
    title.textContent = dateLabel(openClue.release)
    text.textContent = openClue.clue
  } else if (today < '2026-12-01') {
    text.textContent = 'The first clue opens on 1 December.'
  } else if (gameEnded) {
    title.textContent = 'GBI Advent has ended'
    text.textContent = 'Look for the results in January’s Outbreak.'
  } else {
    text.textContent = 'Today’s clue is on its way. Refresh to check for it.'
  }
  updateFields()
}

function renderCalendar() {
  const calendar = byId('calendar-dates')
  const firstWeekday = (new Date('2026-12-01T12:00:00Z').getUTCDay() + 6) % 7
  for (let slot = 0; slot < firstWeekday; slot++) {
    const blank = document.createElement('span')
    blank.className = 'date date-placeholder'
    blank.setAttribute('aria-hidden', 'true')
    calendar.append(blank)
  }
  for (let day = 1; day <= 31; day++) {
    const entry = cluesByDay.get(day)
    const tile = document.createElement(entry ? 'button' : 'span')
    tile.className = 'date'
    const [pokemonId, pokemonName] = pokemonByDate[day - 1]
    const number = document.createElement('span')
    number.textContent = day
    const sprite = document.createElement('img')
    sprite.className = 'date-sprite'
    sprite.alt = entry ? '' : pokemonName
    sprite.width = 40
    sprite.height = 30
    sprite.decoding = 'async'
    sprite.onerror = () => { sprite.hidden = true }
    sprite.src = pokemonSprites + pokemonId + '.png'
    tile.append(number, sprite)
    tile.title = pokemonName
    if (day === 24 || day === 25) tile.classList.add('date-festive')
    if (entry) {
      tile.type = 'button'
      tile.classList.add('date-open')
      tile.setAttribute('aria-label', dateLabel(entry.release) + ' · ' + pokemonName)
      if (entry === current) {
        tile.classList.add('date-today')
        tile.setAttribute('aria-current', 'date')
      }
      tile.onclick = () => {
        openClue = entry
        renderClue()
      }
      dateButtons.set(day, tile)
    } else {
      tile.title = pokemonName + ' · Upcoming clue'
    }
    calendar.append(tile)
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
      chooseParticipant(name)
      teamStatus.textContent = 'Playing as ' + name + '.'
    }
    teamButtons.set(key, button)
    item.append(button)
    items.push(item)
  }
  byId('team-list').replaceChildren(...items)
  byId('team-count').textContent = String(names.length)
  rosterStatus.hidden = names.length > 0
  rosterStatus.textContent = 'Participants appear after joining.'
  updateFields()
}

async function loadRoster() {
  if (!roster) {
    rosterStatus.textContent = 'The participant list is awaiting setup.'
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
    rosterStatus.textContent = 'The participant list could not load.'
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

try {
  chosenName = localStorage.getItem(storageKey) ?? ''
  teamInput.value = chosenName
} catch {
  teamStatus.textContent = 'Your browser can remember this name for the current visit.'
}
teamInput.addEventListener('input', () => {
  if (!selectedName()) teamStatus.textContent = ''
  updateFields()
})
renderCalendar()
renderClue()
void loadRoster()

teamForm.addEventListener('submit', async event => {
  event.preventDefault()
  const name = enteredName()
  if (!name || saveTeamButton.disabled) return
  const remembered = chooseParticipant(name)
  teamStatus.textContent = 'Playing as ' + name + '.'
  saveTeamButton.disabled = true
  try {
    const registered = await registerTeam(name)
    if (!registered && selectedName() === name) {
      teamStatus.textContent = remembered
        ? 'Name saved on this device. The participant list is unavailable.'
        : 'Name selected for this visit. The participant list is unavailable.'
    }
  } finally {
    saveTeamButton.disabled = false
  }
})

answerForm.addEventListener('submit', async event => {
  event.preventDefault()
  const name = selectedName()
  if (sending || !current || openClue !== current || !name || !roster) return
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
    teamNames.set(teamKey(registeredTeam), registeredTeam)
    if (selectedName() === name) chooseParticipant(registeredTeam)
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
  draft.value = '*gbi-advent · ' + dateLabel(current.release) + '*\n_' + current.clue
    + '_\n\nSubmit your answer at ' + pageUrl.href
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
