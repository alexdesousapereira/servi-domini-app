import type { IsoDate, LocationId, Outfit } from '../types';
import type { TrainingState } from '../training/steps';
import { initialTraining } from '../training/steps';
import { migrate, SaveError } from './migrations';

// Formato do save: specs/001-dia-a-dia-acolito/contracts/save-format.md

export const SAVE_KEY = 'servi-domini/save';
export const BACKUP_KEY = 'servi-domini/save.bak';
export const CURRENT_SCHEMA_VERSION = 2;

/** v2: trilha de aprendizado, XP, missões do dia e sequência. */
export interface Progress {
  xp: number;
  lessons: Record<string, { stars: number }>;
  daily: { date: IsoDate; done: string[] };
  streak: { count: number; lastDate?: IsoDate };
}

export function newProgress(): Progress {
  return { xp: 0, lessons: {}, daily: { date: '', done: [] }, streak: { count: 0 } };
}

export type CampaignPhase = 'treino' | 'preparacao' | 'campanha' | 'encerrada' | 'livre';

export interface Campaign {
  phase: CampaignPhase;
  trainingCompletedOn?: IsoDate;
  campaignStart?: IsoDate;
  campaignEnd?: IsoDate;
  lastPlayedDate?: IsoDate;
}

export interface PlayerState {
  outfit: Outfit;
  location: LocationId;
  x: number;
  y: number;
}

export interface GameSave {
  schemaVersion: number;
  campaign: Campaign;
  training: TrainingState;
  currentDay: unknown | null; // GameDay — US4
  history: Record<IsoDate, unknown>; // DaySummary por data — US4
  messages: unknown[]; // ChatMessage — US3
  flags: Record<string, boolean | number | string>;
  player: PlayerState;
  stats: { massesServed: number; perfectMarkings: number };
  progress: Progress;
}

export function newSave(): GameSave {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    campaign: { phase: 'treino' },
    training: initialTraining(),
    currentDay: null,
    history: {},
    messages: [],
    flags: {},
    player: { outfit: 'comum', location: 'exterior', x: -1, y: -1 },
    stats: { massesServed: 0, perfectMarkings: 0 },
    progress: newProgress(),
  };
}

/** data-model.md Character.outfit */
export function setOutfit(save: GameSave, outfit: Outfit): GameSave {
  return { ...save, player: { ...save.player, outfit } };
}

export function serialize(save: GameSave): string {
  return JSON.stringify(save);
}

/** Interface de armazenamento; implementações em src/platform/storage.ts. */
export interface StorageAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export interface LoadResult {
  save: GameSave;
  /** new: não havia save; loaded: save lido; recovered: save corrompido, cópia em .bak. */
  status: 'new' | 'loaded' | 'recovered';
}

export async function loadGame(storage: StorageAdapter): Promise<LoadResult> {
  const raw = await storage.get(SAVE_KEY);
  if (raw === null) return { save: newSave(), status: 'new' };
  try {
    return { save: migrate(raw, newSave), status: 'loaded' };
  } catch (err) {
    if (!(err instanceof SaveError)) throw err;
    // Regra 5: nunca apagar silenciosamente — guarda cópia e começa de novo.
    await storage.set(BACKUP_KEY, raw);
    return { save: newSave(), status: 'recovered' };
  }
}

export async function saveGame(storage: StorageAdapter, save: GameSave): Promise<void> {
  await storage.set(SAVE_KEY, serialize(save));
}

export async function hasSave(storage: StorageAdapter): Promise<boolean> {
  return (await storage.get(SAVE_KEY)) !== null;
}

export async function deleteSave(storage: StorageAdapter): Promise<void> {
  await storage.remove(SAVE_KEY);
}
