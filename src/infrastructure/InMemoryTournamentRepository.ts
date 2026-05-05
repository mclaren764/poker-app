import type { TournamentRepository } from '../application/TournamentRepository.js';
import type { Tournament } from '../domain/Tournament.js';

export class InMemoryTournamentRepository implements TournamentRepository {
  private readonly tournaments = new Map<string, Tournament>();

  async save(tournament: Tournament): Promise<void> {
    this.tournaments.set(tournament.id, tournament);
  }

  async findById(id: string): Promise<Tournament | null> {
    return this.tournaments.get(id) ?? null;
  }
}
