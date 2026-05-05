export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

export interface CountdownTimerSnapshot {
  readonly durationSeconds: number;
  readonly remainingSeconds: number;
  readonly status: TimerStatus;
}

export class CountdownTimer {
  private remainingSecondsValue: number;
  private statusValue: TimerStatus = 'idle';
  private startedAtMs: number | null = null;

  constructor(private durationSecondsValue: number) {
    if (durationSecondsValue < 0) {
      throw new Error('Timer duration cannot be negative.');
    }

    this.remainingSecondsValue = durationSecondsValue;
  }

  get status(): TimerStatus {
    return this.statusValue;
  }

  get durationSeconds(): number {
    return this.durationSecondsValue;
  }

  remainingSeconds(nowMs = Date.now()): number {
    if (this.statusValue !== 'running' || this.startedAtMs === null) {
      return this.remainingSecondsValue;
    }

    const elapsedSeconds = Math.floor((nowMs - this.startedAtMs) / 1000);
    return Math.max(0, this.remainingSecondsValue - elapsedSeconds);
  }

  start(nowMs = Date.now()): void {
    if (this.statusValue === 'running') {
      return;
    }

    this.startedAtMs = nowMs;
    this.statusValue = this.remainingSecondsValue === 0 ? 'finished' : 'running';
  }

  pause(nowMs = Date.now()): void {
    if (this.statusValue !== 'running') {
      return;
    }

    this.remainingSecondsValue = this.remainingSeconds(nowMs);
    this.startedAtMs = null;
    this.statusValue = this.remainingSecondsValue === 0 ? 'finished' : 'paused';
  }

  reset(durationSeconds = this.durationSecondsValue): void {
    if (durationSeconds < 0) {
      throw new Error('Timer duration cannot be negative.');
    }

    this.durationSecondsValue = durationSeconds;
    this.remainingSecondsValue = durationSeconds;
    this.startedAtMs = null;
    this.statusValue = 'idle';
  }

  finish(): void {
    this.remainingSecondsValue = 0;
    this.startedAtMs = null;
    this.statusValue = 'finished';
  }

  toSnapshot(nowMs = Date.now()): CountdownTimerSnapshot {
    const remainingSeconds = this.remainingSeconds(nowMs);

    return {
      durationSeconds: this.durationSecondsValue,
      remainingSeconds,
      status: remainingSeconds === 0 ? 'finished' : this.statusValue,
    };
  }
}
