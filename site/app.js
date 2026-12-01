const pokemonByDate = [
  { id: 1, name: 'Bulbasaur', types: 'Grass · Poison', stats: [45, 49, 49, 65, 65, 45] },
  { id: 4, name: 'Charmander', types: 'Fire', stats: [39, 52, 43, 60, 50, 65] },
  { id: 7, name: 'Squirtle', types: 'Water', stats: [44, 48, 65, 50, 64, 43] },
  { id: 39, name: 'Jigglypuff', types: 'Normal · Fairy', stats: [115, 45, 20, 45, 25, 20] },
  { id: 37, name: 'Vulpix', types: 'Fire', stats: [38, 41, 40, 50, 65, 65] },
  { id: 35, name: 'Clefairy', types: 'Fairy', stats: [70, 45, 48, 60, 65, 35] },
  { id: 54, name: 'Psyduck', types: 'Water', stats: [50, 52, 48, 65, 50, 55] },
  { id: 58, name: 'Growlithe', types: 'Fire', stats: [55, 70, 45, 70, 50, 60] },
  { id: 131, name: 'Lapras', types: 'Water · Ice', stats: [130, 85, 80, 85, 95, 60] },
  { id: 143, name: 'Snorlax', types: 'Normal', stats: [160, 110, 65, 65, 110, 30] },
  { id: 175, name: 'Togepi', types: 'Fairy', stats: [35, 20, 65, 40, 65, 20] },
  { id: 179, name: 'Mareep', types: 'Electric', stats: [55, 40, 40, 65, 45, 35] },
  { id: 194, name: 'Wooper', types: 'Water · Ground', stats: [55, 45, 45, 25, 25, 15] },
  { id: 216, name: 'Teddiursa', types: 'Normal', stats: [60, 80, 50, 50, 50, 40] },
  { id: 225, name: 'Delibird', types: 'Ice · Flying', stats: [45, 55, 45, 65, 45, 75] },
  { id: 220, name: 'Swinub', types: 'Ice · Ground', stats: [50, 50, 40, 30, 30, 50] },
  { id: 234, name: 'Stantler', types: 'Normal', stats: [73, 95, 62, 85, 65, 85] },
  { id: 363, name: 'Spheal', types: 'Ice · Water', stats: [70, 40, 50, 55, 50, 25] },
  { id: 393, name: 'Piplup', types: 'Water', stats: [53, 51, 53, 61, 56, 40] },
  { id: 427, name: 'Buneary', types: 'Normal', stats: [55, 66, 44, 44, 56, 85] },
  { id: 459, name: 'Snover', types: 'Grass · Ice', stats: [60, 62, 50, 62, 60, 40] },
  { id: 471, name: 'Glaceon', types: 'Ice', stats: [65, 60, 110, 130, 95, 65] },
  { id: 613, name: 'Cubchoo', types: 'Ice', stats: [55, 70, 40, 60, 40, 40] },
  { id: 133, name: 'Eevee', types: 'Normal', stats: [55, 55, 50, 45, 65, 55] },
  { id: 25, name: 'Pikachu', types: 'Electric', stats: [35, 55, 40, 50, 50, 90] },
  { id: 582, name: 'Vanillite', types: 'Ice', stats: [36, 50, 50, 65, 60, 44] },
  { id: 587, name: 'Emolga', types: 'Electric · Flying', stats: [55, 75, 60, 75, 60, 103] },
  { id: 698, name: 'Amaura', types: 'Rock · Ice', stats: [77, 59, 50, 67, 63, 46] },
  { id: 722, name: 'Rowlet', types: 'Grass · Flying', stats: [68, 55, 55, 50, 50, 42] },
  { id: 728, name: 'Popplio', types: 'Water', stats: [50, 54, 54, 66, 56, 40] },
  { id: 778, name: 'Mimikyu', types: 'Ghost · Fairy', stats: [55, 90, 80, 50, 105, 96] },
]
const pokemonSprites = 'https://raw.githubusercontent.com/PokeAPI/sprites/97d1af6e69e0ca7b988526c1722d4e7f63ab5790/sprites/pokemon/versions/generation-vii/icons/'
const statLabels = ['HP', 'Attack', 'Defense', 'Sp. Attack', 'Sp. Defense', 'Speed']

const londonDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/London' })
const labelDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', day: 'numeric', month: 'long',
})
const byId = id => document.getElementById(id)
const speaker = byId('pokemon-speaker')
const pokemonTrigger = byId('pokemon-trigger')
const statsPanel = byId('pokemon-stats')
let statsPinned = false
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

function showStats(visible) {
  statsPanel.hidden = !visible
  pokemonTrigger.setAttribute('aria-expanded', String(visible))
}

function closeStats() {
  statsPinned = false
  showStats(false)
}

function renderSpeaker(entry) {
  closeStats()
  speaker.hidden = !entry
  byId('clue-dialogue').classList.toggle('pokemon-speaking', Boolean(entry))
  if (!entry) return

  const pokemon = pokemonByDate[entry.day - 1]
  byId('pokemon-portrait').src = pokemonSprites + pokemon.id + '.png'
  pokemonTrigger.setAttribute('aria-label', pokemon.name + ' stats')
  byId('pokemon-name').textContent = pokemon.name
  byId('pokemon-types').textContent = pokemon.types
  const rows = statLabels.flatMap((label, index) => {
    const term = document.createElement('dt')
    const value = document.createElement('dd')
    term.textContent = label
    value.textContent = pokemon.stats[index]
    return [term, value]
  })
  byId('pokemon-base-stats').replaceChildren(...rows)
}

speaker.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'touch') showStats(true)
})
speaker.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'touch' && !statsPinned && !pokemonTrigger.matches(':focus-visible')) showStats(false)
})
pokemonTrigger.addEventListener('focus', () => {
  if (pokemonTrigger.matches(':focus-visible')) showStats(true)
})
pokemonTrigger.addEventListener('click', () => {
  statsPinned = !statsPinned
  showStats(statsPinned)
})
speaker.addEventListener('focusout', event => {
  if (!speaker.contains(event.relatedTarget)) closeStats()
})
document.addEventListener('pointerdown', event => {
  if (!statsPanel.hidden && !speaker.contains(event.target)) closeStats()
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !statsPanel.hidden) closeStats()
})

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
  renderSpeaker(openClue)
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
    const { id: pokemonId, name: pokemonName } = pokemonByDate[day - 1]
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
  draft.value = '*GBI Advent · ' + dateLabel(current.release) + '*\n_' + current.clue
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
