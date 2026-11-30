import type { BookId, LocationId, MarkingResult } from '../types';

// Treino guiado (US1; data-model.md TrainingState.step / attempts).
// Sequência linear; erro não retrocede (FR-006).

export const TRAINING_STEPS = [
  'chegada',
  'conhecer-heliara',
  'sacristia-veste',
  'objetos-liturgicos',
  'missal-intro',
  'marcar-exemplo',
  'lecionario-intro',
  'marcar-leituras-exemplo',
  'conclusao',
] as const;

export type TrainingStepId = (typeof TRAINING_STEPS)[number] | 'concluido';

export interface TrainingState {
  step: TrainingStepId;
  completedSteps: TrainingStepId[];
  attempts: Partial<Record<TrainingStepId, number>>;
  /** Objetos já vistos no passo atual (para condições "interagir com todos"). */
  seen: string[];
}

/** Condição de conclusão de um passo (definida em src/data/training.json). */
export type CompleteWhen =
  | { event: 'talk'; target: string }
  | { event: 'enter'; target: LocationId }
  | { event: 'interact'; target: string }
  | { event: 'interactAll'; targets: string[] }
  | { event: 'marking'; book: 'missal' | 'lecionario' };

export interface TrainingStepDef {
  id: (typeof TRAINING_STEPS)[number];
  location: LocationId;
  objective: string;
  /** Diálogo mostrado quando o passo começa (opcional). */
  introDialog?: string;
  /** Diálogo mostrado quando o passo é concluído (opcional). */
  doneDialog?: string;
  completeWhen: CompleteWhen;
}

export type TrainingEvent =
  | { type: 'talk'; target: string }
  | { type: 'enter'; target: LocationId }
  | { type: 'interact'; target: string }
  | { type: 'marking'; book: BookId; result: MarkingResult };

export interface AdvanceResult {
  state: TrainingState;
  /** true quando o passo atual foi concluído com este evento. */
  advanced: boolean;
  /** Texto explicativo quando o jogador errou (ex.: marcação incorreta). */
  feedback?: string[];
}

export function initialTraining(): TrainingState {
  return { step: TRAINING_STEPS[0], completedSteps: [], attempts: {}, seen: [] };
}

export function isTrainingComplete(s: TrainingState): boolean {
  return s.step === 'concluido';
}

export function currentStepDef(s: TrainingState, defs: TrainingStepDef[]): TrainingStepDef | undefined {
  return defs.find((d) => d.id === s.step);
}

function nextStep(step: TrainingStepId): TrainingStepId {
  const i = TRAINING_STEPS.indexOf(step as (typeof TRAINING_STEPS)[number]);
  return i < 0 || i === TRAINING_STEPS.length - 1 ? 'concluido' : TRAINING_STEPS[i + 1];
}

function bookKind(book: BookId): 'missal' | 'lecionario' {
  return book === 'missal' ? 'missal' : 'lecionario';
}

function complete(s: TrainingState): TrainingState {
  return { ...s, step: nextStep(s.step), completedSteps: [...s.completedSteps, s.step], seen: [] };
}

/** Aplica um evento do mundo ao treino. Eventos que não dizem respeito ao passo atual são ignorados. */
export function advanceTraining(s: TrainingState, event: TrainingEvent, defs: TrainingStepDef[]): AdvanceResult {
  const def = currentStepDef(s, defs);
  if (!def) return { state: s, advanced: false };
  const cond = def.completeWhen;

  switch (cond.event) {
    case 'talk':
    case 'enter':
    case 'interact':
      if (event.type === cond.event && event.target === cond.target) {
        return { state: complete(s), advanced: true };
      }
      return { state: s, advanced: false };

    case 'interactAll': {
      if (event.type !== 'interact' || !cond.targets.includes(event.target)) return { state: s, advanced: false };
      const seen = s.seen.includes(event.target) ? s.seen : [...s.seen, event.target];
      const next = { ...s, seen };
      if (cond.targets.every((t) => seen.includes(t))) return { state: complete(next), advanced: true };
      return { state: next, advanced: false };
    }

    case 'marking': {
      if (event.type !== 'marking' || bookKind(event.book) !== cond.book) return { state: s, advanced: false };
      if (event.result.score === 100) return { state: complete(s), advanced: true };
      const attempts = { ...s.attempts, [s.step]: (s.attempts[s.step] ?? 0) + 1 };
      const feedback = event.result.perRibbon.filter((r) => !r.correct).map((r) => r.explanation);
      return { state: { ...s, attempts }, advanced: false, feedback };
    }
  }
}
