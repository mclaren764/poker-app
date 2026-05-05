import { BlindLevel, type BlindLevelSnapshot } from './BlindLevel.js';
import { CountdownTimer, type CountdownTimerSnapshot } from './CountdownTimer.js';
import { Player, type PlayerSnapshot } from './Player.js';
import { TournamentStats, type TournamentStatsSnapshot } from './TournamentStats.js';

export type TournamentStatus = 'draft' | 'running' | 'paused' | 'finished';

export interface TournamentSnapshot {
  readonly id: string;
  readonly title: string;
  readonly status: TournamentStatus;
  readonly levelLabel: string;
  readonly currentLevelIndex: number;
  readonly currentLevel: BlindLevelSnapshot;
  readonly nextLevel: BlindLevelSnapshot | null;
  readonly levelTimer: CountdownTimerSnapshot;
  readonly lateRegistrationTimer: CountdownTimerSnapshot;
  readonly breakTimer: CountdownTimerSnapshot;
  readonly players: readonly PlayerSnapshot[];
  readonly stats: TournamentStatsSnapshot;
  readonly backgroundImagePath: string | null;
}

export interface TournamentCreateParams {
  readonly id: string;
  readonly title: string;
  readonly levels: readonly BlindLevel[];
  readonly lateRegistrationSeconds: number;
  readonly breakSeconds: number;
  readonly totalPool?: number;
  readonly backgroundImagePath?: string | null;
}

export class Tournament {
  private readonly players = new Map<string, Player>();
  private readonly levelTimer: CountdownTimer;
  private readonly lateRegistrationTimer: CountdownTimer;
  private readonly breakTimer: CountdownTimer;
  private statusValue: TournamentStatus = 'draft';
  private currentLevelIndexValue = 0;
  private totalPoolValue: number;
  private backgroundImagePathValue: string | null;

  constructor(
    public readonly id: string,
    private titleValue: string,
    private levelsValue: readonly BlindLevel[],
    lateRegistrationSeconds: number,
    breakSeconds: number,
    totalPool = 0,
    backgroundImagePath: string | null = null,
  ) {
    if (!id.trim()) {
      throw new Error('Tournament id is required.');
    }

    if (!titleValue.trim()) {
      throw new Error('Tournament title is required.');
    }

    if (levelsValue.length === 0) {
      throw new Error('At least one blind level is required.');
    }

    if (totalPool < 0) {
      throw new Error('Total pool cannot be negative.');
    }

    this.levelTimer = new CountdownTimer(levelsValue[0].durationSeconds);
    this.lateRegistrationTimer = new CountdownTimer(lateRegistrationSeconds);
    this.breakTimer = new CountdownTimer(breakSeconds);
    this.totalPoolValue = totalPool;
    this.backgroundImagePathValue = backgroundImagePath;
  }

  static create(params: TournamentCreateParams): Tournament {
    return new Tournament(
      params.id,
      params.title,
      params.levels,
      params.lateRegistrationSeconds,
      params.breakSeconds,
      params.totalPool ?? 0,
      params.backgroundImagePath ?? null,
    );
  }

  get title(): string {
    return this.titleValue;
  }

  get status(): TournamentStatus {
    return this.statusValue;
  }

  get currentLevelIndex(): number {
    return this.currentLevelIndexValue;
  }

  get currentLevel(): BlindLevel {
    return this.levelsValue[this.currentLevelIndexValue];
  }

  get nextLevel(): BlindLevel | null {
    return this.levelsValue[this.currentLevelIndexValue + 1] ?? null;
  }

  rename(title: string): void {
    if (!title.trim()) {
      throw new Error('Tournament title is required.');
    }

    this.titleValue = title.trim();
  }

  replaceLevels(levels: readonly BlindLevel[]): void {
    if (levels.length === 0) {
      throw new Error('At least one blind level is required.');
    }

    this.levelsValue = levels;
    this.currentLevelIndexValue = Math.min(this.currentLevelIndexValue, levels.length - 1);
    this.levelTimer.reset(this.currentLevel.durationSeconds);
  }

  setCurrentLevel(index: number): void {
    if (index < 0 || index >= this.levelsValue.length) {
      throw new Error('Current level index is out of range.');
    }

    this.currentLevelIndexValue = index;
    this.levelTimer.reset(this.currentLevel.durationSeconds);
  }

  start(nowMs = Date.now()): void {
    if (this.statusValue === 'finished') {
      throw new Error('Finished tournament cannot be restarted.');
    }

    this.statusValue = 'running';
    this.levelTimer.start(nowMs);
    this.lateRegistrationTimer.start(nowMs);
    this.breakTimer.start(nowMs);
  }

  pause(nowMs = Date.now()): void {
    if (this.statusValue !== 'running') {
      return;
    }

    this.statusValue = 'paused';
    this.levelTimer.pause(nowMs);
    this.lateRegistrationTimer.pause(nowMs);
    this.breakTimer.pause(nowMs);
  }

  finish(): void {
    this.statusValue = 'finished';
    this.levelTimer.finish();
    this.lateRegistrationTimer.finish();
    this.breakTimer.finish();
  }

  advanceLevel(nowMs = Date.now()): void {
    if (this.nextLevel === null) {
      this.finish();
      return;
    }

    this.currentLevelIndexValue += 1;
    this.levelTimer.reset(this.currentLevel.durationSeconds);

    if (this.statusValue === 'running') {
      this.levelTimer.start(nowMs);
    }
  }

  addPlayer(player: Player): void {
    if (this.players.has(player.id)) {
      throw new Error('Player with this id already exists.');
    }

    this.players.set(player.id, player);
  }

  removePlayer(playerId: string): void {
    this.players.delete(playerId);
  }

  updatePlayerPoints(playerId: string, points: number): void {
    this.requirePlayer(playerId).assignPoints(points);
  }

  eliminatePlayer(playerId: string): void {
    this.requirePlayer(playerId).eliminate();
  }

  returnPlayerToGame(playerId: string): void {
    this.requirePlayer(playerId).returnToGame();
  }

  setTotalPool(totalPool: number): void {
    if (totalPool < 0) {
      throw new Error('Total pool cannot be negative.');
    }

    this.totalPoolValue = totalPool;
  }

  setBackgroundImagePath(path: string | null): void {
    this.backgroundImagePathValue = path;
  }

  toSnapshot(nowMs = Date.now()): TournamentSnapshot {
    const players = [...this.players.values()];

    return {
      id: this.id,
      title: this.titleValue,
      status: this.statusValue,
      levelLabel: this.currentLevel.label,
      currentLevelIndex: this.currentLevelIndexValue,
      currentLevel: this.currentLevel.toSnapshot(),
      nextLevel: this.nextLevel?.toSnapshot() ?? null,
      levelTimer: this.levelTimer.toSnapshot(nowMs),
      lateRegistrationTimer: this.lateRegistrationTimer.toSnapshot(nowMs),
      breakTimer: this.breakTimer.toSnapshot(nowMs),
      players: players.map((player) => player.toSnapshot()),
      stats: TournamentStats.calculate(players, this.totalPoolValue),
      backgroundImagePath: this.backgroundImagePathValue,
    };
  }

  private requirePlayer(playerId: string): Player {
    const player = this.players.get(playerId);

    if (!player) {
      throw new Error('Player was not found.');
    }

    return player;
  }
}
