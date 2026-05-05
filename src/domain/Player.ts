export type PlayerStatus = 'active' | 'eliminated';

export interface PlayerSnapshot {
  readonly id: string;
  readonly name: string;
  readonly points: number;
  readonly status: PlayerStatus;
}

export class Player {
  private constructor(
    public readonly id: string,
    public readonly name: string,
    private pointsValue: number,
    private statusValue: PlayerStatus,
  ) {}

  static create(id: string, name: string, points = 0): Player {
    if (!id.trim()) {
      throw new Error('Player id is required.');
    }

    if (!name.trim()) {
      throw new Error('Player name is required.');
    }

    if (points < 0) {
      throw new Error('Player points cannot be negative.');
    }

    return new Player(id, name.trim(), points, 'active');
  }

  get points(): number {
    return this.pointsValue;
  }

  get status(): PlayerStatus {
    return this.statusValue;
  }

  assignPoints(points: number): void {
    if (points < 0) {
      throw new Error('Player points cannot be negative.');
    }

    this.pointsValue = points;
  }

  eliminate(): void {
    this.statusValue = 'eliminated';
  }

  returnToGame(): void {
    this.statusValue = 'active';
  }

  toSnapshot(): PlayerSnapshot {
    return {
      id: this.id,
      name: this.name,
      points: this.pointsValue,
      status: this.statusValue,
    };
  }
}
