import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BlindLevel,
  InMemoryTournamentRepository,
  Player,
  Tournament,
  TournamentService,
} from '../dist/index.js';

test('tournament calculates visible statistics for the audience screen', () => {
  const tournament = Tournament.create({
    id: 'main',
    title: 'Дип стэк дабл рейтинг',
    levels: [new BlindLevel('Уровень 10', 1500, 3000, 3000, 900)],
    lateRegistrationSeconds: 4903,
    breakSeconds: 2683,
    totalPool: 2_950_000,
  });

  tournament.addPlayer(Player.create('1', 'instructor', 30));
  tournament.addPlayer(Player.create('2', 'VI', 384));
  tournament.addPlayer(Player.create('3', 'Мура', 15));
  tournament.eliminatePlayer('3');

  const snapshot = tournament.toSnapshot(0);

  assert.equal(snapshot.stats.totalParticipants, 3);
  assert.equal(snapshot.stats.activeParticipants, 2);
  assert.equal(snapshot.stats.averageStack, 1_475_000);
  assert.equal(snapshot.currentLevel.smallBlind, 1500);
  assert.equal(snapshot.nextLevel, null);
});

test('service creates, starts, pauses, and advances a tournament', async () => {
  const repository = new InMemoryTournamentRepository();
  const service = new TournamentService(repository);

  await service.createTournament({
    id: 'daily',
    title: 'Daily Poker',
    levels: [
      { label: 'Level 1', smallBlind: 100, bigBlind: 200, ante: 200, durationSeconds: 900 },
      { label: 'Level 2', smallBlind: 200, bigBlind: 400, ante: 400, durationSeconds: 900 },
    ],
    lateRegistrationSeconds: 1800,
    breakSeconds: 3600,
  });

  await service.addPlayer({ tournamentId: 'daily', playerId: 'p1', name: 'Admiral' });
  const running = await service.startTournament('daily', 1_000);
  const paused = await service.pauseTournament('daily', 31_000);
  const next = await service.advanceLevel('daily', 40_000);

  assert.equal(running.status, 'running');
  assert.equal(paused.status, 'paused');
  assert.equal(paused.levelTimer.remainingSeconds, 870);
  assert.equal(next.currentLevel.smallBlind, 200);
});
