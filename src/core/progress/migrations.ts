import type { GameSave } from './save';

export class SaveError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SaveError';
  }
}

type Migration = (raw: Record<string, unknown>) => Record<string, unknown>;

/**
 * Migrações v(n) → v(n+1). Índice = versão de origem.
 * Cada nova versão exige uma migração aqui + teste com fixture da versão anterior.
 */
const MIGRATIONS: Record<number, Migration> = {
  // v1 → v2: progresso da trilha. Quem já terminou o treino ganha a lição 1 concluída.
  1: (raw) => {
    const campaign = isRecord(raw.campaign) ? raw.campaign : {};
    const trained = typeof campaign.phase === 'string' && campaign.phase !== 'treino';
    return {
      ...raw,
      schemaVersion: 2,
      progress: {
        xp: trained ? 50 : 0,
        lessons: trained ? { 'primeiro-dia': { stars: 3 } } : {},
        daily: { date: '', done: [] },
        streak: { count: 0 },
      },
    };
  },
};

const LATEST = 2;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Converte um save bruto (string JSON ou objeto) para o formato atual. Lança SaveError se irreparável. */
export function migrate(raw: unknown, defaults: () => GameSave): GameSave {
  let data: unknown = raw;
  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw);
    } catch {
      throw new SaveError('Save não é um JSON válido.');
    }
  }
  if (!isRecord(data)) throw new SaveError('Save não é um objeto.');
  let version = data.schemaVersion;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    throw new SaveError('Save sem schemaVersion válido.');
  }
  if (version > LATEST) throw new SaveError(`Save de versão futura (${version}).`);

  let current: Record<string, unknown> = data;
  while (version < LATEST) {
    const step = MIGRATIONS[version];
    if (!step) throw new SaveError(`Sem migração a partir da versão ${version}.`);
    current = step(current);
    version += 1;
  }

  // Completa campos ausentes com padrões, preservando o que existe.
  const base = defaults();
  const merged = { ...base, ...current, schemaVersion: LATEST } as GameSave;
  if (!isRecord(merged.campaign) || typeof merged.campaign.phase !== 'string') {
    throw new SaveError('Save com campanha inválida.');
  }
  if (!isRecord(merged.training) || typeof merged.training.step !== 'string') {
    throw new SaveError('Save com treino inválido.');
  }
  merged.player = { ...base.player, ...(isRecord(current.player) ? current.player : {}) } as GameSave['player'];
  merged.progress = { ...base.progress, ...(isRecord(current.progress) ? current.progress : {}) } as GameSave['progress'];
  return merged;
}
