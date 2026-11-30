import { addDays, weekday, ymd, yearOf } from '../dates';
import type { IsoDate } from '../types';

// Limites do ano litúrgico (data-model.md LiturgicalYear.startAdvent / endChristKing).
// O cálculo completo do calendário (Páscoa, tempos, santoral) entra na US2.

/** 1º domingo do Advento do ano civil `year`: o 4º domingo antes do Natal (27/nov a 3/dez). */
export function firstSundayOfAdvent(year: number): IsoDate {
  const christmas = ymd(year, 12, 25);
  const wd = weekday(christmas);
  const sundayBeforeChristmas = addDays(christmas, -(wd === 0 ? 7 : wd));
  return addDays(sundayBeforeChristmas, -21);
}

/** Primeiro 1º domingo do Advento em `date` ou depois dela. */
export function nextAdventStart(date: IsoDate): IsoDate {
  const thisYear = firstSundayOfAdvent(yearOf(date));
  return date <= thisYear ? thisYear : firstSundayOfAdvent(yearOf(date) + 1);
}

/** Solenidade de Cristo Rei que encerra o ano litúrgico iniciado em `adventStart`. */
export function christKingAfter(adventStart: IsoDate): IsoDate {
  return addDays(firstSundayOfAdvent(yearOf(adventStart) + 1), -7);
}
