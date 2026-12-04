import { describe, expect, it } from 'vitest';
import { checkOrder, checkQuiz, nextStep, shuffled, startLesson, starsFor, validateLessons, type Lesson, type LessonStep } from '../../../src/core/lessons/engine';
import { dayBooks, requiredRibbons } from '../../../src/core/marking/daily';
import { evaluateMarking, referenceMarking } from '../../../src/core/marking/evaluate';
import { findSection } from '../../../src/core/marking/books';
import { getCelebration, type SanctoralEntry } from '../../../src/core/liturgy/calendar';
import { buildFolheto } from '../../../src/core/liturgy/folheto';
import lessonsJson from '../../../src/data/lessons.json';
import santoral from '../../../src/data/liturgy/santoral-br.json';
import missal from '../../../src/data/books/missal.json';
import lecionarios from '../../../src/data/books/lecionarios.json';
import type { Book } from '../../../src/core/types';

const lessons = lessonsJson as Lesson[];

describe('lições (conteúdo)', () => {
  it('sem problemas de estrutura', () => expect(validateLessons(lessons)).toEqual([]));
  it('trilha começa no primeiro dia', () => expect(lessons[0].id).toBe('primeiro-dia'));
});

describe('motor da lição', () => {
  const order = lessons.find((l) => l.id === 'procissao')!.steps.find((s) => s.type === 'order') as Extract<LessonStep, { type: 'order' }>;
  it('quiz', () => {
    const q = lessons[1].steps.find((s) => s.type === 'quiz') as Extract<LessonStep, { type: 'quiz' }>;
    expect(checkQuiz(q, q.answer)).toBe(true);
    expect(checkQuiz(q, q.answer + 1)).toBe(false);
  });
  it('ordem da procissão', () => {
    expect(checkOrder(order, order.items.map((i) => i.id)).correct).toBe(true);
    const wrong = order.items.map((i) => i.id).reverse();
    expect(checkOrder(order, wrong)).toEqual({ correct: false, firstWrong: 0 });
  });
  it('embaralhar nunca entrega a resposta pronta', () => {
    for (let seed = 1; seed < 50; seed++) {
      const ids = shuffled(order.items, seed).map((i) => i.id);
      expect(ids).not.toEqual(order.items.map((i) => i.id));
      expect([...ids].sort()).toEqual(order.items.map((i) => i.id).sort());
    }
  });
  it('estrelas e avanço', () => {
    const l = lessons[1];
    let run = startLesson(l);
    for (let i = 0; i < l.steps.length; i++) run = nextStep(run, l, i === 2 ? 1 : 0);
    expect(run.finished).toBe(true);
    expect(run.mistakes).toBe(1);
    expect(starsFor(0)).toBe(3);
    expect(starsFor(2)).toBe(2);
    expect(starsFor(5)).toBe(1);
  });
});

describe('marcação do dia real', () => {
  const S = santoral as SanctoralEntry[];
  const base = missal as Book;
  it.each(['2026-11-29', '2026-11-30', '2026-12-18', '2027-01-11', '2027-03-28', '2027-07-25', '2027-10-12'])('%s: a solução existe nos livros e vale 100', (date) => {
    const c = getCelebration(date, S);
    const books = dayBooks(date, S, base, lecionarios as Book[]);
    const reqs = requiredRibbons(c, books[0]);
    for (const r of reqs) expect(r.accepted.some((a) => findSection(books, r.book, a)), `${date} ${r.ribbon}`).toBe(true);
    const fixed = referenceMarking(reqs, c.id, date);
    fixed.placements = fixed.placements.map((p) => {
      const r = reqs.find((x) => x.ribbon === p.ribbon)!;
      return { ...p, sectionId: r.accepted.find((a) => findSection(books, r.book, a))! };
    });
    expect(evaluateMarking(reqs, fixed).score).toBe(100);
  });
  it('folheto de hoje (Santo André) orienta o Santoral e o Prefácio dos Apóstolos', () => {
    const f = buildFolheto(getCelebration('2026-11-30', S), base);
    expect(f.title).toBe('Santo André, Apóstolo');
    expect(f.lecionario[0].value).toBe('Lecionário Santoral');
    expect(f.missal[1].value).toContain('Apóstolos');
  });
});
