import { DeviceClock, SimulatedClock, type Clock } from '../core/clock';
import { isIsoDate } from '../core/dates';
import { newSave, saveGame, type GameSave, type StorageAdapter } from '../core/progress/save';
import { urlParam } from '../platform/device';
import { createStorage } from '../platform/storage';

// Estado da sessão de jogo compartilhado entre cenas. Não contém regras de jogo.

function createClock(): Clock {
  // Data simulada só em desenvolvimento (FR-027). Em produção este ramo é removido pelo Vite.
  if (import.meta.env.DEV) {
    const d = urlParam('data');
    if (d && isIsoDate(d)) return new SimulatedClock(d);
  }
  return new DeviceClock();
}

class Session {
  readonly storage: StorageAdapter = createStorage();
  readonly clock: Clock = createClock();
  save: GameSave = newSave();

  async persist(): Promise<void> {
    await saveGame(this.storage, this.save);
  }
}

export const session = new Session();
