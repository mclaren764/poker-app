import type { Tournament } from '../domain/Tournament.js';

export interface TournamentRepository {
  save(tournament: Tournament): Promise<void>;
  findById(id: string): Promise<Tournament | null>;
}
