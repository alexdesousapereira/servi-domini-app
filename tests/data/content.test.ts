import { describe, expect, it } from 'vitest';
import { findSection, validateBooks } from '../../src/core/marking/books';
import type { Book, RibbonRequirement } from '../../src/core/types';
import type { TrainingStepDef } from '../../src/core/training/steps';
import missal from '../../src/data/books/missal.json';
import lecionarios from '../../src/data/books/lecionarios.json';
import training from '../../src/data/training.json';
import tc from '../../src/data/training-celebration.json';
import dTreino from '../../src/data/dialogs/treino.json';
import dObjetos from '../../src/data/dialogs/objetos.json';
import exterior from '../../src/data/maps/exterior.json';
import nave from '../../src/data/maps/nave.json';
import sacristia from '../../src/data/maps/sacristia.json';

const books = [missal, ...lecionarios] as Book[];
const dialogs: Record<string, { speaker: string; text: string }[]> = { ...dTreino, ...dObjetos };
const maps = [exterior, nave, sacristia];
const SPEAKERS = new Set(['heliara', 'alex', 'padre', 'narrador']);
const TILE_CHARS = new Set(['#', 'V', 'W', 'B', 'T', 'G', 'L', 'N', 'F', 'P', 'A', 'K', '.', 'S', 'C', ',', '=', 'R', 'D']);

describe('livros', () => {
  it('sem duplicatas, páginas positivas, rótulos preenchidos', () => {
    expect(validateBooks(books)).toEqual([]);
  });
});

describe('celebração do treino', () => {
  it('está marcada como simplificação (FR-011)', () => {
    expect(tc.celebration.simplification).toBe(true);
  });

  it('toda seção aceita existe no livro exigido', () => {
    for (const r of tc.requirements as RibbonRequirement[]) {
      for (const s of r.accepted) expect(findSection(books, r.book, s), `${r.book}/${s}`).toBeDefined();
    }
  });

  it('resumos das leituras ≤ 120 caracteres (nunca o texto bíblico)', () => {
    const r = tc.readings;
    for (const x of [r.firstReading, r.psalm, r.gospel]) expect(x.summary.length).toBeLessThanOrEqual(120);
  });
});

describe('diálogos', () => {
  it('todo diálogo citado no treino existe', () => {
    for (const d of training as TrainingStepDef[]) {
      for (const id of [d.introDialog, d.doneDialog]) if (id) expect(dialogs[id], id).toBeDefined();
    }
  });

  it('todo objeto de mapa tem diálogo', () => {
    for (const m of maps) for (const o of m.objects) expect(dialogs[o.dialog], `${m.id}/${o.id}`).toBeDefined();
  });

  it('falas têm autor conhecido e texto', () => {
    for (const [id, lines] of Object.entries(dialogs)) {
      expect(lines.length, id).toBeGreaterThan(0);
      for (const l of lines) {
        expect(SPEAKERS.has(l.speaker), `${id}: ${l.speaker}`).toBe(true);
        expect(l.text.trim().length, id).toBeGreaterThan(0);
      }
    }
  });
});

describe('mapas', () => {
  it('grade retangular com tiles conhecidos', () => {
    for (const m of maps) {
      expect(m.tiles).toHaveLength(m.height);
      for (const row of m.tiles) {
        expect(row).toHaveLength(m.width);
        for (const ch of row) expect(TILE_CHARS.has(ch), `${m.id}: '${ch}'`).toBe(true);
      }
    }
  });

  it('portas ficam em tiles D e apontam para spawns existentes', () => {
    const byId = Object.fromEntries(maps.map((m) => [m.id, m]));
    for (const m of maps) {
      for (const d of m.doors) {
        expect(m.tiles[d.y][d.x], `${m.id} porta ${d.x},${d.y}`).toBe('D');
        expect(byId[d.to]?.spawns[d.spawn as keyof (typeof byId)[string]['spawns']], `${m.id} → ${d.to}/${d.spawn}`).toBeDefined();
      }
    }
  });

  it('spawns ficam em tiles livres', () => {
    const solid = new Set(['#', 'V', 'W', 'B', 'T', 'G', 'L', 'N', 'F', 'P', 'A', 'K', 'D']);
    for (const m of maps) {
      for (const [name, [x, y]] of Object.entries(m.spawns)) {
        expect(solid.has(m.tiles[y][x]), `${m.id}/${name}`).toBe(false);
      }
    }
  });

  it('objetos do treino existem na sacristia', () => {
    const ids = sacristia.objects.map((o) => o.id);
    for (const id of ['armario', 'galhetas', 'calice', 'sineta', 'missal', 'lecionario']) expect(ids).toContain(id);
  });
});
