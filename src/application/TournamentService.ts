import type { TournamentRepository } from './TournamentRepository.js';
import { BlindLevel } from '../domain/BlindLevel.js';
import { Player } from '../domain/Player.js';
import { Tournament, type TournamentSnapshot } from '../domain/Tournament.js';

export interface CreateTournamentCommand {
  readonly id: string;
  readonly title: string;
  readonly levels: readonly {
    readonly label: string;
    readonly smallBlind: number;
    readonly bigBlind: number;
    readonly ante: number;
    readonly durationSeconds: number;
  }[];
  readonly lateRegistrationSeconds: number;
  readonly breakSeconds: number;
  readonly totalPool?: number;
}

export interface AddPlayerCommand {
  readonly tournamentId: string;
  readonly playerId: string;
  readonly name: string;
  readonly points?: number;
}

export class TournamentService {
  constructor(private readonly repository: TournamentRepository) {}

  async createTournament(command: CreateTournamentCommand): Promise<TournamentSnapshot> {
    const tournament = Tournament.create({
      id: command.id,
      title: command.title,
      levels: command.levels.map(
        (level) =>
          new BlindLevel(level.label, level.smallBlind, level.bigBlind, level.ante, level.durationSeconds),
      ),
      lateRegistrationSeconds: command.lateRegistrationSeconds,
      breakSeconds: command.breakSeconds,
      totalPool: command.totalPool,
    });

    await this.repository.save(tournament);
    return tournament.toSnapshot();
  }

  async addPlayer(command: AddPlayerCommand): Promise<TournamentSnapshot> {
    const tournament = await this.requireTournament(command.tournamentId);
    tournament.addPlayer(Player.create(command.playerId, command.name, command.points ?? 0));
    await this.repository.save(tournament);
    return tournament.toSnapshot();
  }

  async startTournament(tournamentId: string, nowMs = Date.now()): Promise<TournamentSnapshot> {
    const tournament = await this.requireTournament(tournamentId);
    tournament.start(nowMs);
    await this.repository.save(tournament);
    return tournament.toSnapshot(nowMs);
  }

  async pauseTournament(tournamentId: string, nowMs = Date.now()): Promise<TournamentSnapshot> {
    const tournament = await this.requireTournament(tournamentId);
    tournament.pause(nowMs);
    await this.repository.save(tournament);
    return tournament.toSnapshot(nowMs);
  }

  async advanceLevel(tournamentId: string, nowMs = Date.now()): Promise<TournamentSnapshot> {
    const tournament = await this.requireTournament(tournamentId);
    tournament.advanceLevel(nowMs);
    await this.repository.save(tournament);
    return tournament.toSnapshot(nowMs);
  }

  private async requireTournament(tournamentId: string): Promise<Tournament> {
    const tournament = await this.repository.findById(tournamentId);

    if (!tournament) {
      throw new Error('Tournament was not found.');
    }

    return tournament;
  }
}
