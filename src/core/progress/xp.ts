import { addDays } from '../dates';
import type { IsoDate } from '../types';
import type { GameSave } from './save';

// XP, níveis, lições concluídas, missões do dia e sequência de dias (streak).

export const LEVELS = [
  { min: 0, title: 'Aspirante' },
  { min: 100, title: 'Coroinha' },
  { min: 300, title: 'Acólito' },
  { min: 700, title: 'Acólito experiente' },
  { min: 1200, title: 'Cerimoniário' },
];

export function levelOf(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].min) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  const progress = next ? (xp - cur.min) / (next.min - cur.min) : 1;
  return { level: i + 1, title: cur.title, xp, nextAt: next?.min ?? null, progress: Math.max(0, Math.min(1, progress)) };
}

export interface DailyMission {
  id: 'folheto' | 'missal' | 'lecionario' | 'licao';
  title: string;
  xp: number;
}

export const DAILY_MISSIONS: DailyMission[] = [
  { id: 'folheto', title: 'Ler o folheto de hoje', xp: 10 },
  { id: 'missal', title: 'Marcar o Missal de hoje', xp: 20 },
  { id: 'lecionario', title: 'Marcar o Lecionário de hoje', xp: 20 },
  { id: 'licao', title: 'Fazer uma lição', xp: 15 },
];

export function addXp(save: GameSave, amount: number): GameSave {
  return { ...save, progress: { ...save.progress, xp: save.progress.xp + amount } };
}

export function lessonStars(save: GameSave, id: string): number {
  return save.progress.lessons[id]?.stars ?? 0;
}

/** A primeira lição está sempre liberada; as demais exigem a anterior concluída. */
export function isLessonUnlocked(save: GameSave, order: string[], id: string): boolean {
  const i = order.indexOf(id);
  return i <= 0 || lessonStars(save, order[i - 1]) > 0;
}

/** Registra a lição (melhor nota). XP cheio só na primeira vez; repetir vale 5 XP. */
export function completeLesson(save: GameSave, id: string, stars: number, xp: number): { save: GameSave; gained: number } {
  const prev = save.progress.lessons[id];
  const gained = prev ? 5 : xp;
  const lessons = { ...save.progress.lessons, [id]: { stars: Math.max(stars, prev?.stars ?? 0) } };
  return { save: { ...save, progress: { ...save.progress, lessons, xp: save.progress.xp + gained } }, gained };
}

export function missionsDone(save: GameSave, today: IsoDate): string[] {
  return save.progress.daily.date === today ? save.progress.daily.done : [];
}

/** Conclui uma missão do dia (idempotente). Atualiza a sequência quando todas terminam. */
export function completeMission(save: GameSave, today: IsoDate, id: DailyMission['id']): { save: GameSave; gained: number } {
  const done = missionsDone(save, today);
  if (done.includes(id)) return { save, gained: 0 };
  const mission = DAILY_MISSIONS.find((m) => m.id === id);
  const gained = mission?.xp ?? 0;
  const newDone = [...done, id];
  let streak = save.progress.streak;
  if (DAILY_MISSIONS.every((m) => newDone.includes(m.id)) && streak.lastDate !== today) {
    const continues = streak.lastDate === addDays(today, -1);
    streak = { count: continues ? streak.count + 1 : 1, lastDate: today };
  }
  return {
    save: { ...save, progress: { ...save.progress, xp: save.progress.xp + gained, daily: { date: today, done: newDone }, streak } },
    gained,
  };
}

/** Sequência atual (zera se o último dia completo foi antes de ontem). */
export function currentStreak(save: GameSave, today: IsoDate): number {
  const s = save.progress.streak;
  if (!s.lastDate) return 0;
  return s.lastDate === today || s.lastDate === addDays(today, -1) ? s.count : 0;
}
