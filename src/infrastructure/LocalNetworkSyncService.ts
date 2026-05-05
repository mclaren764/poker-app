import type { TournamentSnapshot } from '../domain/Tournament.js';

export interface ScreenClient {
  sendTournamentState(snapshot: TournamentSnapshot): void | Promise<void>;
}

export class LocalNetworkSyncService {
  private readonly clients = new Set<ScreenClient>();

  registerClient(client: ScreenClient): () => void {
    this.clients.add(client);
    return () => this.clients.delete(client);
  }

  async broadcast(snapshot: TournamentSnapshot): Promise<void> {
    await Promise.all([...this.clients].map((client) => client.sendTournamentState(snapshot)));
  }
}
