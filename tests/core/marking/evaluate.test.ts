import { describe, expect, it } from 'vitest';
import { lectionaryBookId } from '../../../src/core/marking/books';
import { evaluateMarking, referenceMarking } from '../../../src/core/marking/evaluate';
import type { Marking, RibbonRequirement } from '../../../src/core/types';
import tc from '../../../src/data/training-celebration.json';

const reqs = tc.requirements as RibbonRequirement[];
const base = (placements: Marking['placements']): Marking => ({ celebrationId: 'x', date: '2000-01-01', placements });

describe('evaluateMarking', () => {
  it('primeiras seções aceitas → 100', () => {
    expect(evaluateMarking(reqs, referenceMarking(reqs, 'x', '2000-01-01')).score).toBe(100);
  });

  it('qualquer seção aceita vale (ex.: Prefácio Comum III, OE III)', () => {
    const m = referenceMarking(reqs, 'x', '2000-01-01');
    m.placements = m.placements.map((p) =>
      p.ribbon === 'prefacio' ? { ...p, sectionId: 'prefacio-comum-3' } : p.ribbon === 'oracao-eucaristica' ? { ...p, sectionId: 'oe-3' } : p,
    );
    expect(evaluateMarking(reqs, m).score).toBe(100);
  });

  it('fita ausente = incorreta', () => {
    const r = evaluateMarking(reqs, base([]));
    expect(r.score).toBe(0);
    expect(r.perRibbon.every((x) => !x.correct && x.chosen === undefined)).toBe(true);
  });

  it('volume errado do lecionário = leituras incorretas', () => {
    const lec = reqs.filter((r) => r.ribbon === 'leituras');
    const r = evaluateMarking(lec, base([{ ribbon: 'leituras', book: 'lec-dominical', sectionId: 'sem-to-14-2' }]));
    expect(r.perRibbon[0].correct).toBe(false);
  });

  it('score = % de fitas corretas, arredondado', () => {
    const m = referenceMarking(reqs, 'x', '2000-01-01');
    m.placements[0] = { ...m.placements[0], sectionId: 'proprio-to-15' };
    m.placements[1] = { ...m.placements[1], sectionId: 'nao-existe' };
    expect(evaluateMarking(reqs, m).score).toBe(60);
  });

  it('mapeia volume → livro do lecionário', () => {
    expect(lectionaryBookId('semanal')).toBe('lec-semanal');
  });
});
