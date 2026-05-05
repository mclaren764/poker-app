import type { Player } from './Player.js';

export interface TournamentStatsSnapshot {
  readonly totalParticipants: number;
  readonly activeParticipants: number;
  readonly averageStack: number;
  readonly totalPool: number;
}

export class TournamentStats {
  static calculate(players: readonly Player[], totalPool: number): TournamentStatsSnapshot {
    if (totalPool < 0) {
      throw new Error('Total pool cannot be negative.');
    }

    const activeParticipants = players.filter((player) => player.status === 'active').length;

    return {
      totalParticipants: players.length,
      activeParticipants,
      averageStack: activeParticipants === 0 ? 0 : Math.floor(totalPool / activeParticipants),
      totalPool,
    };
  }
}
