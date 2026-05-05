import { BlindLevel, Player, Tournament } from '/dist/index.js';

const levels = [
  new BlindLevel('Уровень 10', 1500, 3000, 3000, 15 * 60),
  new BlindLevel('Уровень 11', 2000, 4000, 4000, 15 * 60),
  new BlindLevel('Уровень 12', 3000, 6000, 6000, 15 * 60),
  new BlindLevel('Уровень 13', 4000, 8000, 8000, 15 * 60),
];

const tournament = Tournament.create({
  id: 'demo',
  title: 'Дип стэк дабл рейтинг',
  levels,
  lateRegistrationSeconds: 81 * 60 + 43,
  breakSeconds: 44 * 60 + 43,
  totalPool: 2_950_000,
});

[
  ['instructor', 30],
  ['VI', 384],
  ['Мура', 15],
  ['АртурAPPLE', 60],
  ['Admiral', 0],
  ['Эрик', 6],
].forEach(([name, points], index) => tournament.addPlayer(Player.create(`seed-${index}`, name, points)));

const elements = {
  screen: document.querySelector('#screen'),
  title: document.querySelector('#title'),
  levelLabel: document.querySelector('#levelLabel'),
  currentBlinds: document.querySelector('#currentBlinds'),
  ante: document.querySelector('#ante'),
  nextBlinds: document.querySelector('#nextBlinds'),
  levelTimer: document.querySelector('#levelTimer'),
  lateRegistration: document.querySelector('#lateRegistration'),
  breakTimer: document.querySelector('#breakTimer'),
  status: document.querySelector('#status'),
  activeCount: document.querySelector('#activeCount'),
  players: document.querySelector('#players'),
  totalParticipants: document.querySelector('#totalParticipants'),
  activeParticipants: document.querySelector('#activeParticipants'),
  averageStack: document.querySelector('#averageStack'),
  totalPool: document.querySelector('#totalPool'),
  titleInput: document.querySelector('#titleInput'),
  poolInput: document.querySelector('#poolInput'),
  backgroundInput: document.querySelector('#backgroundInput'),
  playerNameInput: document.querySelector('#playerNameInput'),
  playerPointsInput: document.querySelector('#playerPointsInput'),
  adminPlayers: document.querySelector('#adminPlayers'),
};

function formatNumber(value) {
  return new Intl.NumberFormat('ru-RU').format(value);
}

function formatTime(seconds) {
  const safeSeconds = Math.max(0, seconds);
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

function statusLabel(status) {
  return {
    draft: 'Ожидание старта',
    running: 'Игра идет',
    paused: 'Пауза',
    finished: 'Турнир завершен',
  }[status];
}

function renderPlayers(snapshot) {
  const activePlayers = snapshot.players.filter((player) => player.status === 'active');
  elements.activeCount.textContent = `${activePlayers.length} игроков`;
  elements.players.replaceChildren(
    ...activePlayers.map((player) => {
      const row = document.createElement('div');
      row.className = 'player-row';
      row.innerHTML = `<span>${player.name}</span><strong>${formatNumber(player.points)} pts</strong>`;
      return row;
    }),
  );
}

function renderAdminPlayers(snapshot) {
  elements.adminPlayers.replaceChildren(
    ...snapshot.players.map((player) => {
      const row = document.createElement('div');
      row.className = 'admin-player';

      const name = document.createElement('strong');
      name.textContent = player.name;

      const points = document.createElement('input');
      points.type = 'number';
      points.min = '0';
      points.value = String(player.points);
      points.addEventListener('change', () => {
        tournament.updatePlayerPoints(player.id, Number(points.value));
        render();
      });

      const toggle = document.createElement('button');
      toggle.textContent = player.status === 'active' ? 'Выбыл' : 'Вернуть';
      toggle.addEventListener('click', () => {
        if (player.status === 'active') {
          tournament.eliminatePlayer(player.id);
        } else {
          tournament.returnPlayerToGame(player.id);
        }
        render();
      });

      const remove = document.createElement('button');
      remove.textContent = 'Удалить';
      remove.className = 'danger';
      remove.addEventListener('click', () => {
        tournament.removePlayer(player.id);
        render();
      });

      row.append(name, points, toggle, remove);
      return row;
    }),
  );
}

function render() {
  const snapshot = tournament.toSnapshot();
  const current = snapshot.currentLevel;
  const next = snapshot.nextLevel;

  elements.title.textContent = snapshot.title;
  elements.levelLabel.textContent = snapshot.levelLabel;
  elements.currentBlinds.textContent = `${formatNumber(current.smallBlind)} / ${formatNumber(current.bigBlind)}`;
  elements.ante.textContent = `АНТЕ ${formatNumber(current.ante)}`;
  elements.nextBlinds.textContent = next ? `${formatNumber(next.smallBlind)} / ${formatNumber(next.bigBlind)}` : 'Финальный уровень';
  elements.levelTimer.textContent = formatTime(snapshot.levelTimer.remainingSeconds);
  elements.lateRegistration.textContent = formatTime(snapshot.lateRegistrationTimer.remainingSeconds);
  elements.breakTimer.textContent = formatTime(snapshot.breakTimer.remainingSeconds);
  elements.status.textContent = statusLabel(snapshot.status);
  elements.totalParticipants.textContent = formatNumber(snapshot.stats.totalParticipants);
  elements.activeParticipants.textContent = formatNumber(snapshot.stats.activeParticipants);
  elements.averageStack.textContent = formatNumber(snapshot.stats.averageStack);
  elements.totalPool.textContent = formatNumber(snapshot.stats.totalPool);

  renderPlayers(snapshot);
  renderAdminPlayers(snapshot);
}

document.querySelector('#startButton').addEventListener('click', () => {
  tournament.start();
  render();
});

document.querySelector('#pauseButton').addEventListener('click', () => {
  if (tournament.status === 'running') {
    tournament.pause();
  } else {
    tournament.start();
  }
  render();
});

document.querySelector('#advanceButton').addEventListener('click', () => {
  tournament.advanceLevel();
  render();
});

document.querySelector('#finishButton').addEventListener('click', () => {
  tournament.finish();
  render();
});

elements.titleInput.addEventListener('change', () => {
  tournament.rename(elements.titleInput.value);
  render();
});

elements.poolInput.addEventListener('change', () => {
  tournament.setTotalPool(Number(elements.poolInput.value));
  render();
});

elements.backgroundInput.addEventListener('change', () => {
  const value = elements.backgroundInput.value.trim();
  elements.screen.style.background = value || '';
});

document.querySelector('#addPlayerButton').addEventListener('click', () => {
  const name = elements.playerNameInput.value.trim();
  if (!name) {
    return;
  }

  tournament.addPlayer(Player.create(crypto.randomUUID(), name, Number(elements.playerPointsInput.value || 0)));
  elements.playerNameInput.value = '';
  elements.playerPointsInput.value = '';
  render();
});

setInterval(render, 500);
render();
