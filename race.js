const heroes = [
  { name: 'Innovation', image: 'img/innovation.webp', color: '#87d2ff', power: 'pulse', description: 'Activa su núcleo de energía y lanza tres pulsos luminosos al avanzar.' },
  { name: 'Collaboration', image: 'img/collaboration.webp', color: '#89e5b0', power: 'spark', description: 'Conecta tres módulos de energía y acelera con una ráfaga de chispas.' },
  { name: 'Excellence', image: 'img/excellence.webp', color: '#ffc18c', power: 'boost', description: 'Enciende sus propulsores y deja una estela dorada al despegar.' }
];
const goal = 5;
const maxRounds = 5;
const maxQuestions = maxRounds * heroes.length;
const byId = id => document.getElementById(id);
const storageKey = 'agile-retrospective-robots-v1';
const newRace = (teams = heroes.map(() => ['', ''])) => ({ teams, turns: [], reviewing: false });

let race = newRace();
try {
  const current = localStorage.getItem(storageKey);
  const saved = JSON.parse(current || 'null');
  if (saved?.teams?.length === heroes.length &&
      saved.teams.every(team => Array.isArray(team) && team.length === 2 && team.every(name => typeof name === 'string'))) {
    race = newRace(saved.teams);
  }
  if (current && race.teams === saved?.teams && Array.isArray(saved.turns) &&
      saved.turns.every(turn => typeof turn === 'boolean' || typeof turn?.correct === 'boolean')) {
    race = {
      teams: saved.teams,
      turns: saved.turns.map(turn => typeof turn === 'boolean' ? { correct: turn } : turn),
      reviewing: Boolean(saved.reviewing && saved.turns.length)
    };
  }
} catch {}

const restored = scoreRace();
if (restored.finished && restored.played < race.turns.length) {
  race.turns = race.turns.slice(0, restored.played);
  save();
}

byId('goal-label').textContent = goal + ' aciertos';
byId('lanes').style.setProperty('--checkpoints', goal);
for (let step = 1; step < goal; step++) {
  const tick = document.createElement('span');
  tick.textContent = step;
  byId('ticks').append(tick);
}

const lanes = heroes.map((hero, index) => {
  const lane = document.createElement('div');
  lane.className = 'lane';
  lane.style.setProperty('--color', hero.color);
  lane.innerHTML = '<div class="lane-name"><span></span><small class="lane-team"></small><strong class="score"></strong></div><div class="road"><div class="route"><button class="racer" type="button"><img class="hero-sprite" alt=""><span class="power" aria-hidden="true"></span></button></div></div>';
  lane.querySelector('.lane-name span').textContent = hero.name;
  lane.querySelector('img').src = hero.image;
  const racer = lane.querySelector('.racer');
  racer.setAttribute('aria-label', 'Animar a ' + hero.name);
  racer.addEventListener('click', () => animateRacer(racer, hero.power));
  byId('lanes').append(lane);

  return lane;
});

const victoryHeroes = heroes.map((hero, index) => {
  const figure = document.createElement('div');
  figure.className = 'victory-hero';
  figure.style.setProperty('--color', hero.color);
  figure.style.setProperty('--delay', index * 140 + 'ms');
  const image = document.createElement('img');
  image.src = hero.image;
  image.alt = '';
  figure.append(image);
  byId('victory-heroes').append(figure);
  return figure;
});

const teamCards = heroes.map((hero, index) => {
  const card = document.createElement('fieldset');
  card.className = 'hero-card';
  card.style.setProperty('--color', hero.color);
  card.setAttribute('aria-labelledby', 'hero-name-' + index);
  card.innerHTML = '<div class="hero-stage"><button class="racer hero-preview" type="button"><img class="hero-sprite" alt=""><span class="power" aria-hidden="true"></span></button></div><div class="hero-info"><h2></h2><p></p></div><div class="hero-fields"></div><p class="hero-confirmed" hidden>Pareja lista</p>';
  const name = card.querySelector('h2');
  name.id = 'hero-name-' + index;
  name.textContent = hero.name;
  card.querySelector('.hero-info p').textContent = hero.description;
  const preview = card.querySelector('.hero-preview');
  preview.setAttribute('aria-label', 'Probar el poder de ' + hero.name);
  preview.querySelector('img').src = hero.image;
  preview.addEventListener('click', () => animateRacer(preview, hero.power));

  const fields = card.querySelector('.hero-fields');
  const inputs = race.teams[index].map((name, player) => {
    const label = document.createElement('label');
    label.textContent = 'Integrante ' + (player + 1);
    const input = document.createElement('input');
    input.placeholder = 'Nombre';
    input.setAttribute('aria-label', hero.name + ', integrante ' + (player + 1));
    input.maxLength = 30;
    input.required = true;
    input.value = name;
    input.addEventListener('input', () => {
      input.setCustomValidity('');
      updateTeamProgress();
    });
    label.append(input);
    fields.append(label);
    return input;
  });
  byId('hero-cards').append(card);
  return { card, inputs };
});

function enteredTeams() {
  return teamCards.map(({ inputs }) => inputs.map(input => input.value.trim()));
}

function updateTeamProgress() {
  let count = 0;
  enteredTeams().forEach((team, index) => {
    const complete = team.every(Boolean);
    const badge = teamCards[index].card.querySelector('.hero-confirmed');
    badge.hidden = !complete;
    if (complete) count++;
  });
  const status = count === 1 ? '1 de 3 parejas lista' : count + ' de 3 parejas listas';
  if (byId('team-progress').textContent !== status) byId('team-progress').textContent = status;
}

byId('heroes-form').addEventListener('submit', event => {
  event.preventDefault();
  const teams = enteredTeams();
  const incomplete = teams.findIndex(team => !team.every(Boolean));
  if (incomplete !== -1) {
    const missing = teams[incomplete].findIndex(name => !name);
    const input = teamCards[incomplete].inputs[missing];
    input.setCustomValidity('Escribí el nombre del integrante.');
    input.reportValidity();
    return;
  }
  race.teams = teams;
  save();
  render();
  location.hash = '#carrera';
});

function scoreRace() {
  const scores = heroes.map(() => 0);
  let reachedGoal = false;
  let played = 0;
  for (const { correct } of race.turns) {
    const index = played % heroes.length;
    played++;
    reachedGoal = correct && ++scores[index] === goal;
    if (reachedGoal || played === maxQuestions) break;
  }
  const finished = reachedGoal || played === maxQuestions;
  const best = Math.max(...scores);
  const leaders = finished ? scores.flatMap((score, index) => score === best ? [index] : []) : [];
  return { scores, reachedGoal, finished, leaders, played };
}

function teamName(index) {
  return race.teams[index].filter(Boolean).join(' y ') || 'Equipo ' + (index + 1);
}

let timerStartedAt = null;
let timerElapsed = 0;
let timerInterval = null;

function showQuestionTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  const value = [Math.floor(seconds / 60), seconds % 60].map(unit => String(unit).padStart(2, '0')).join(':');
  const timer = byId('question-clock');
  if (timer.textContent !== value) timer.textContent = value;
}

function startQuestionTimer() {
  const prompt = byId('question-prompt').getBoundingClientRect();
  if (byId('race-page').hidden || !byId('quiz-outcome').hidden ||
      timerStartedAt !== null || prompt.bottom <= 0 || prompt.top >= window.innerHeight) return;
  timerStartedAt = performance.now();
  timerInterval = setInterval(() => showQuestionTime(timerElapsed + performance.now() - timerStartedAt), 250);
}

function stopQuestionTimer() {
  if (timerStartedAt === null) return;
  timerElapsed += performance.now() - timerStartedAt;
  timerStartedAt = null;
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetQuestionTimer() {
  stopQuestionTimer();
  timerElapsed = 0;
}

function renderQuiz(turnIndex, answer, finished) {
  const question = questionForTurn(turnIndex);
  byId('question-number').textContent = 'Pregunta ' + (turnIndex + 1) + ' de ' + maxQuestions;
  byId('question-category').textContent = question.category;
  byId('question-prompt').textContent = question.prompt;
  byId('choices').replaceChildren(...question.choices.map((choice, index) => {
    const button = document.createElement('button');
    button.className = 'choice';
    button.type = 'button';
    const letter = document.createElement('span');
    letter.textContent = 'ABCD'[index];
    button.append(letter, document.createTextNode(choice));
    button.disabled = Boolean(answer);
    if (answer && index === question.answerIndex) {
      button.classList.add('right-choice');
      button.setAttribute('aria-label', choice + ', respuesta correcta');
    }
    if (answer?.choice === index && !answer.correct) {
      button.classList.add('wrong-choice');
      button.setAttribute('aria-label', choice + ', respuesta incorrecta seleccionada');
    }
    button.addEventListener('click', () => play(index === question.answerIndex, index));
    return button;
  }));
  const outcome = byId('quiz-outcome');
  outcome.hidden = !answer;
  outcome.classList.toggle('wrong-outcome', answer?.correct === false);
  outcome.textContent = answer ? (answer.correct ? '¡Correcto!' : 'Respuesta incorrecta') : '';
  byId('quiz-answer').textContent = answer ? 'Respuesta correcta: ' + question.answer : '';
  const reason = byId('quiz-reason');
  reason.textContent = question.explanation || '';
  reason.hidden = !(answer && question.explanation);
  const source = byId('quiz-source');
  source.hidden = !(answer && question.source);
  if (question.source) source.href = question.source;
  byId('clock-label').textContent = answer ? 'Respondió en' : 'Tiempo';
  showQuestionTime(answer?.elapsedMs ?? timerElapsed);
  const next = byId('next-question');
  next.hidden = finished;
  next.disabled = !answer || finished;
}

function render() {
  const { scores, reachedGoal, finished, leaders, played } = scoreRace();
  const showingAnswer = race.reviewing || finished;
  const turnIndex = showingAnswer ? played - 1 : played;
  const tied = leaders.length > 1;
  const spotlight = leaders[0] ?? turnIndex % heroes.length;
  lanes.forEach((lane, index) => {
    lane.classList.toggle('active', !finished && spotlight === index);
    lane.classList.toggle('winning-lane', leaders.includes(index));
    lane.style.setProperty('--step', scores[index] / goal);
    lane.classList.toggle('near-finish', scores[index] >= goal - 1);
    const label = lane.querySelector('.lane-team');
    label.textContent = teamName(index);
    const score = lane.querySelector('.score');
    score.textContent = scores[index] + '/' + goal;
    score.setAttribute('aria-label', scores[index] + ' de ' + goal + ' aciertos');
  });
  byId('victory').hidden = !finished;
  if (finished) {
    byId('victory-title').textContent = tied ? '¡Empate en la carrera!' : '¡Tenemos equipo ganador!';
    const labels = leaders.map(index => teamName(index) + ' · ' + heroes[index].name);
    byId('victory-team').textContent = labels.join(' / ');
  }
  victoryHeroes.forEach((hero, index) => hero.classList.toggle('victory-winner', leaders.includes(index)));
  byId('race-state').textContent = finished ? 'Finalizada' : 'En carrera';
  byId('turn-heading').textContent = finished ? (tied ? 'Empate' : '¡Equipo ganador!') : 'Turno de';
  byId('round').textContent = (Math.floor(turnIndex / heroes.length) + 1) + ' de ' + maxRounds;
  byId('current-turn').hidden = tied;
  byId('current-hero').textContent = heroes[spotlight].name;
  byId('current-team').textContent = teamName(spotlight);
  byId('current-image').src = heroes[spotlight].image;
  byId('undo').disabled = !race.turns.length;
  const answer = showingAnswer ? race.turns[turnIndex] : null;
  renderQuiz(turnIndex, answer, finished);
  if (reachedGoal) byId('feedback').textContent = '¡' + heroes[spotlight].name + ' llegó a la meta!';
  else if (finished) byId('feedback').textContent = 'Se completaron las ' + maxRounds + ' rondas. ' + (tied ? 'Equipos empatados: ' : 'Mejor puntaje: ') + scores[spotlight] + '/' + goal + '.';
  else if (answer) byId('feedback').textContent = answer.correct
    ? heroes[spotlight].name + ' avanzó un paso.'
    : heroes[spotlight].name + ' se queda en su posición.';
  else byId('feedback').textContent = 'Elegí una opción en la trivia para jugar.';
  return finished;
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(race)); } catch {}
}

function play(correct, choice) {
  const result = scoreRace();
  if (race.reviewing || result.finished) return;
  const active = result.played % heroes.length;
  stopQuestionTimer();
  race.turns.push({ correct, choice, elapsedMs: timerElapsed });
  race.reviewing = true;
  save();
  animateRacer(lanes[active].querySelector('.racer'), correct ? heroes[active].power : 'missed');
  const finished = render();
  byId('choices').children[choice].classList.add('choice-graded');
  if (finished) {
    celebrate();
    byId('victory-title').focus();
  } else {
    const next = byId('next-question');
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
}

const racerEffects = ['pulse', 'spark', 'boost', 'missed'];

function animateRacer(racer, power) {
  const effect = racer.querySelector('.power');
  racer.classList.remove(...racerEffects);
  effect.replaceChildren();
  if (power === 'pulse' || power === 'spark') {
    for (let count = 0; count < 3; count++) {
      const projectile = document.createElement('i');
      if (power === 'spark') projectile.textContent = '✦';
      effect.append(projectile);
    }
  }
  void racer.offsetWidth;
  racer.classList.add(power);
}

function clearEffects() {
  lanes.forEach(lane => lane.querySelector('.racer').classList.remove(...racerEffects));
  byId('victory').classList.remove('celebrating');
  byId('confetti').replaceChildren();
}

function celebrate() {
  byId('victory').classList.add('celebrating');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = byId('confetti');
  layer.replaceChildren();
  const colors = ['#d65356', '#70b69b', '#f4cf77', '#fff7e3'];
  for (let index = 0; index < 96; index++) {
    const piece = document.createElement('i');
    piece.style.left = Math.random() * 100 + '%';
    piece.style.background = colors[index % colors.length];
    piece.style.animationDelay = Math.random() * 1050 + 'ms';
    piece.style.animationDuration = (2200 + Math.random() * 1500) + 'ms';
    piece.style.setProperty('--size', (5 + Math.random() * 6) + 'px');
    if (index % 4 === 0) piece.classList.add('confetti-round');
    piece.style.setProperty('--drift', (Math.random() * 190 - 95) + 'px');
    piece.addEventListener('animationend', () => piece.remove(), { once: true });
    layer.append(piece);
  }
}

byId('next-question').addEventListener('click', () => {
  race.reviewing = false;
  resetQuestionTimer();
  save();
  render();
  const prompt = byId('question-prompt');
  prompt.focus({ preventScroll: true });
  prompt.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  startQuestionTimer();
});
byId('undo').addEventListener('click', () => {
  race.turns.pop();
  race.reviewing = false;
  clearEffects();
  resetQuestionTimer();
  save();
  render();
  startQuestionTimer();
  byId('feedback').textContent = 'Se deshizo el último turno.';
});
byId('reset').addEventListener('click', () => {
  byId('restart').returnValue = '';
  byId('restart').showModal();
});
byId('restart').addEventListener('close', () => {
  if (byId('restart').returnValue !== 'restart') return;
  race = newRace(race.teams);
  clearEffects();
  resetQuestionTimer();
  save();
  render();
  startQuestionTimer();
});
const fullscreen = byId('fullscreen');
fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    byId('feedback').textContent = 'Podés activar pantalla completa desde el navegador.';
  }
});
document.addEventListener('fullscreenchange', () => {
  const label = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
  fullscreen.querySelector('span').textContent = label;
  fullscreen.setAttribute('aria-label', label);
});

function renderPage(focusHeading = false) {
  let stage = location.hash.slice(1);
  if (stage === 'carrera' && !race.teams.every(team => team.every(name => name.trim()))) {
    history.replaceState(null, '', '#heroes');
    stage = 'heroes';
  }
  const showRace = stage === 'carrera';
  const showHeroes = stage === 'heroes';
  byId('welcome-page').hidden = showRace || showHeroes;
  byId('heroes-page').hidden = !showHeroes;
  byId('race-page').hidden = !showRace;
  if (!showRace) stopQuestionTimer();
  byId('home-link').hidden = !(showRace || showHeroes);
  if (focusHeading) {
    window.scrollTo(0, 0);
    byId(showRace ? 'race-heading' : showHeroes ? 'heroes-heading' : 'welcome-heading').focus({ preventScroll: true });
  }
}

function decorateChristmas() {
  for (let index = 0; index < 26; index++) {
    const flake = document.createElement('i');
    flake.style.setProperty('--left', (index * 37 % 100) + '%');
    flake.style.setProperty('--speed', (8 + index % 8) + 's');
    flake.style.setProperty('--delay', -(index * 2 % 16) + 's');
    flake.style.setProperty('--size', (2 + index % 4) + 'px');
    byId('snowfall').append(flake);
  }
  for (let index = 0; index < 19; index++) {
    const bulb = document.createElement('i');
    bulb.style.setProperty('--bulb', ['#f6d68b', '#d97172', '#9bd4b0'][index % 3]);
    bulb.style.setProperty('--delay', -(index % 5) * .45 + 's');
    byId('festive-lights').append(bulb);
  }
}

new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) startQuestionTimer();
}).observe(byId('question-prompt'));
window.addEventListener('hashchange', () => renderPage(true));
decorateChristmas();
updateTeamProgress();
render();
renderPage();
