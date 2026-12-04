import { describe, expect, it } from 'vitest';
import { migrate, SaveError } from '../../../src/core/progress/migrations';
import {
  BACKUP_KEY,
  SAVE_KEY,
  loadGame,
  newSave,
  saveGame,
  serialize,
  setOutfit,
  type StorageAdapter,
} from '../../../src/core/progress/save';
import fixtureV1 from './fixtures/save-v1.json';

class MemStorage implements StorageAdapter {
  data = new Map<string, string>();
  async get(k: string) {
    return this.data.get(k) ?? null;
  }
  async set(k: string, v: string) {
    this.data.set(k, v);
  }
  async remove(k: string) {
    this.data.delete(k);
  }
}

describe('save', () => {
  it('novo save começa no treino, roupa comum, versão 2', () => {
    const s = newSave();
    expect(s.schemaVersion).toBe(2);
    expect(s.progress.xp).toBe(0);
    expect(s.campaign.phase).toBe('treino');
    expect(s.training.step).toBe('chegada');
    expect(s.player.outfit).toBe('comum');
  });

  it('ida e volta em JSON preserva tudo', () => {
    const s = setOutfit(newSave(), 'acolito');
    expect(migrate(serialize(s), newSave)).toEqual(s);
  });

  it('migra a fixture v1', () => {
    const s = migrate(fixtureV1, newSave);
    expect(s.training.step).toBe('objetos-liturgicos');
    expect(s.player.outfit).toBe('acolito');
    expect(s.messages).toEqual([]);
  });

  it('save corrompido lança SaveError', () => {
    expect(() => migrate('{nao é json', newSave)).toThrow(SaveError);
    expect(() => migrate({ foo: 1 }, newSave)).toThrow(SaveError);
    expect(() => migrate({ schemaVersion: 99 }, newSave)).toThrow(SaveError);
  });

  it('loadGame: sem save → novo', async () => {
    const r = await loadGame(new MemStorage());
    expect(r.status).toBe('new');
  });

  it('loadGame: salva e lê de volta', async () => {
    const st = new MemStorage();
    await saveGame(st, setOutfit(newSave(), 'acolito'));
    const r = await loadGame(st);
    expect(r.status).toBe('loaded');
    expect(r.save.player.outfit).toBe('acolito');
  });

  it('loadGame: corrompido → guarda cópia .bak e começa novo (nunca apaga em silêncio)', async () => {
    const st = new MemStorage();
    await st.set(SAVE_KEY, 'lixo');
    const r = await loadGame(st);
    expect(r.status).toBe('recovered');
    expect(await st.get(BACKUP_KEY)).toBe('lixo');
  });
});
