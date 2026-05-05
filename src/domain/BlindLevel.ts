export interface BlindLevelSnapshot {
  readonly label: string;
  readonly smallBlind: number;
  readonly bigBlind: number;
  readonly ante: number;
  readonly durationSeconds: number;
}

export class BlindLevel {
  constructor(
    public readonly label: string,
    public readonly smallBlind: number,
    public readonly bigBlind: number,
    public readonly ante: number,
    public readonly durationSeconds: number,
  ) {
    if (!label.trim()) {
      throw new Error('Blind level label is required.');
    }

    if (smallBlind <= 0 || bigBlind <= 0) {
      throw new Error('Blinds must be positive.');
    }

    if (bigBlind < smallBlind) {
      throw new Error('Big blind cannot be lower than small blind.');
    }

    if (ante < 0) {
      throw new Error('Ante cannot be negative.');
    }

    if (durationSeconds <= 0) {
      throw new Error('Level duration must be positive.');
    }
  }

  toSnapshot(): BlindLevelSnapshot {
    return {
      label: this.label,
      smallBlind: this.smallBlind,
      bigBlind: this.bigBlind,
      ante: this.ante,
      durationSeconds: this.durationSeconds,
    };
  }
}
