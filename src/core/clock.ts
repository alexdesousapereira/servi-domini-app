import { isIsoDate } from './dates';
import type { IsoDate, IsoDateTime } from './types';

/** Fonte da data do jogo (research R6). */
export interface Clock {
  today(): IsoDate;
  now(): IsoDateTime;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Data local do aparelho. Usado no jogo publicado. */
export class DeviceClock implements Clock {
  constructor(private readonly nowFn: () => Date = () => new Date()) {}

  today(): IsoDate {
    const d = this.nowFn();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  now(): IsoDateTime {
    const d = this.nowFn();
    return `${this.today()}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}

/** Data fixa escolhida pelo desenvolvedor (somente DEV e testes — FR-027). */
export class SimulatedClock implements Clock {
  private date: IsoDate;
  private time: string;

  constructor(date: IsoDate, time = '08:00') {
    if (!isIsoDate(date)) throw new Error(`Data simulada inválida: ${date}`);
    this.date = date;
    this.time = time;
  }

  today(): IsoDate {
    return this.date;
  }

  now(): IsoDateTime {
    return `${this.date}T${this.time}`;
  }

  set(date: IsoDate, time = this.time): void {
    if (!isIsoDate(date)) throw new Error(`Data simulada inválida: ${date}`);
    this.date = date;
    this.time = time;
  }
}
