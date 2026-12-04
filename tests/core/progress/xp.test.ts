import { describe, expect, it } from 'vitest';
import { migrate } from '../../../src/core/progress/migrations';
import { newSave } from '../../../src/core/progress/save';
import {
  DAILY_MISSIONS,
  completeLesson,
  completeMission,
  currentStreak,
  isLessonUnlocked,
  levelOf,
  missionsDone,
} from '../../../src/core/progress/xp';
import fixtureV1 from './fixtures/save-v1.json';

describe('níveis', () => {
  it('começa como Aspirante e sobe com XP', () => {
    expect(levelOf(0).title).toBe('Aspirante');
    expect(levelOf(150).title).toBe('Coroinha');
    expect(levelOf(150).progress).toBeCloseTo(0.25);
    expect(levelOf(5000).nextAt).toBeNull();
  });
});

describe('lições', () => {
  const order = ['a', 'b', 'c'];
  it('libera em sequência', () => {
    let s = newSave();
    expect(isLessonUnlocked(s, order, 'a')).toBe(true);
    expect(isLessonUnlocked(s, order, 'b')).toBe(false);
    s = completeLesson(s, 'a', 2, 60).save;
    expect(isLessonUnlocked(s, order, 'b')).toBe(true);
  });
  it('XP cheio só na primeira vez; guarda a melhor nota', () => {
    const r1 = completeLesson(newSave(), 'a', 2, 60);
    expect(r1.gained).toBe(60);
    const r2 = completeLesson(r1.save, 'a', 3, 60);
    expect(r2.gained).toBe(5);
    expect(r2.save.progress.lessons.a.stars).toBe(3);
    const r3 = completeLesson(r2.save, 'a', 1, 60);
    expect(r3.save.progress.lessons.a.stars).toBe(3);
  });
});

describe('missões do dia', () => {
  it('cada missão vale uma vez por dia e zera no dia seguinte', () => {
    let s = newSave();
    const r = completeMission(s, '2026-11-30', 'folheto');
    expect(r.gained).toBe(10);
    expect(completeMission(r.save, '2026-11-30', 'folheto').gained).toBe(0);
    s = r.save;
    expect(missionsDone(s, '2026-11-30')).toEqual(['folheto']);
    expect(missionsDone(s, '2026-12-01')).toEqual([]);
  });

  it('sequência sobe ao completar todas em dias seguidos e zera se pular', () => {
    let s = newSave();
    for (const day of ['2026-11-30', '2026-12-01']) for (const m of DAILY_MISSIONS) s = completeMission(s, day, m.id).save;
    expect(s.progress.streak.count).toBe(2);
    expect(currentStreak(s, '2026-12-02')).toBe(2);
    expect(currentStreak(s, '2026-12-04')).toBe(0);
  });
});

describe('migração v1 → v2', () => {
  it('adiciona o progresso da trilha', () => {
    const s = migrate(fixtureV1, newSave);
    expect(s.schemaVersion).toBe(2);
    expect(s.progress.xp).toBe(0);
    expect(s.progress.lessons).toEqual({});
  });
  it('quem já concluiu o treino ganha a lição 1', () => {
    const s = migrate({ ...fixtureV1, campaign: { phase: 'preparacao' } }, newSave);
    expect(s.progress.lessons['primeiro-dia'].stars).toBe(3);
  });
});
