import { describe, expect, it } from 'vitest';
import { evaluateMarking, referenceMarking } from '../../../src/core/marking/evaluate';
import {
  TRAINING_STEPS,
  advanceTraining,
  initialTraining,
  isTrainingComplete,
  type TrainingEvent,
  type TrainingState,
  type TrainingStepDef,
} from '../../../src/core/training/steps';
import trainingJson from '../../../src/data/training.json';
import tc from '../../../src/data/training-celebration.json';
import type { RibbonRequirement } from '../../../src/core/types';

const defs = trainingJson as TrainingStepDef[];
const reqs = tc.requirements as RibbonRequirement[];
const missalReqs = reqs.filter((r) => r.book === 'missal');
const lecReqs = reqs.filter((r) => r.book !== 'missal');

const perfect = (rs: RibbonRequirement[]) => evaluateMarking(rs, referenceMarking(rs, 'x', '2000-01-01'));

/** Evento que conclui cada passo, na ordem. */
const happyPath: TrainingEvent[][] = [
  [{ type: 'talk', target: 'heliara' }],
  [{ type: 'enter', target: 'sacristia' }],
  [{ type: 'interact', target: 'armario' }],
  [
    { type: 'interact', target: 'galhetas' },
    { type: 'interact', target: 'calice' },
    { type: 'interact', target: 'sineta' },
  ],
  [{ type: 'interact', target: 'missal' }],
  [{ type: 'marking', book: 'missal', result: perfect(missalReqs) }],
  [{ type: 'interact', target: 'lecionario' }],
  [{ type: 'marking', book: 'lec-semanal', result: perfect(lecReqs) }],
  [{ type: 'talk', target: 'heliara' }],
];

function run(s: TrainingState, events: TrainingEvent[]) {
  let state = s;
  let last;
  for (const e of events) {
    last = advanceTraining(state, e, defs);
    state = last.state;
  }
  return { state, last: last! };
}

describe('treino', () => {
  it('os dados cobrem todos os passos, na ordem', () => {
    expect(defs.map((d) => d.id)).toEqual([...TRAINING_STEPS]);
  });

  it('caminho feliz conclui o treino', () => {
    let s = initialTraining();
    happyPath.forEach((events, i) => {
      expect(s.step).toBe(TRAINING_STEPS[i]);
      const r = run(s, events);
      expect(r.last.advanced).toBe(true);
      s = r.state;
    });
    expect(isTrainingComplete(s)).toBe(true);
    expect(s.completedSteps).toEqual([...TRAINING_STEPS]);
  });

  it('eventos fora de ordem são ignorados', () => {
    const s = initialTraining();
    const r = advanceTraining(s, { type: 'enter', target: 'sacristia' }, defs);
    expect(r.advanced).toBe(false);
    expect(r.state).toBe(s);
  });

  it('interactAll exige todos os objetos, em qualquer ordem, sem repetir', () => {
    let s: TrainingState = { ...initialTraining(), step: 'objetos-liturgicos' };
    s = advanceTraining(s, { type: 'interact', target: 'sineta' }, defs).state;
    s = advanceTraining(s, { type: 'interact', target: 'sineta' }, defs).state;
    expect(s.step).toBe('objetos-liturgicos');
    s = advanceTraining(s, { type: 'interact', target: 'galhetas' }, defs).state;
    const r = advanceTraining(s, { type: 'interact', target: 'calice' }, defs);
    expect(r.advanced).toBe(true);
    expect(r.state.seen).toEqual([]);
  });

  it('marcação errada: não avança, conta tentativa, explica e não retrocede (FR-006)', () => {
    const s: TrainingState = { ...initialTraining(), step: 'marcar-exemplo' };
    const wrong = evaluateMarking(missalReqs, {
      celebrationId: 'x',
      date: '2000-01-01',
      placements: [
        { ribbon: 'proprio', book: 'missal', sectionId: 'proprio-to-14' },
        { ribbon: 'ordinario', book: 'missal', sectionId: 'ordinario' },
        { ribbon: 'prefacio', book: 'missal', sectionId: 'prefacio-advento-1' },
        { ribbon: 'oracao-eucaristica', book: 'missal', sectionId: 'oe-4' },
      ],
    });
    const r1 = advanceTraining(s, { type: 'marking', book: 'missal', result: wrong }, defs);
    expect(r1.advanced).toBe(false);
    expect(r1.state.step).toBe('marcar-exemplo');
    expect(r1.state.attempts['marcar-exemplo']).toBe(1);
    expect(r1.feedback).toHaveLength(2);
    const r2 = advanceTraining(r1.state, { type: 'marking', book: 'missal', result: wrong }, defs);
    expect(r2.state.attempts['marcar-exemplo']).toBe(2);
    const r3 = advanceTraining(r2.state, { type: 'marking', book: 'missal', result: perfect(missalReqs) }, defs);
    expect(r3.advanced).toBe(true);
  });

  it('marcação do livro errado (lecionário no passo do missal) é ignorada', () => {
    const s: TrainingState = { ...initialTraining(), step: 'marcar-exemplo' };
    const r = advanceTraining(s, { type: 'marking', book: 'lec-semanal', result: perfect(lecReqs) }, defs);
    expect(r.advanced).toBe(false);
  });
});
