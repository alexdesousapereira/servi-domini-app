import {
  TRAINING_STEPS,
  advanceTraining,
  currentStepDef,
  isTrainingComplete,
  type TrainingEvent,
  type TrainingState,
  type TrainingStepDef,
} from '../core/training/steps';
import type { DialogLibrary, DialogLine, MapDoor, MapNpc } from './content';

export interface DirectorOutcome {
  state: TrainingState;
  /** Falas a mostrar, em ordem. */
  lines: DialogLine[];
  advanced: boolean;
  /** true quando este evento concluiu o último passo. */
  finished: boolean;
}

/**
 * Liga o treino (regras em src/core/training) aos eventos do mundo.
 * Não decide regras: só escolhe quais diálogos mostrar a partir do resultado do core.
 */
export class TrainingDirector {
  constructor(
    private readonly defs: TrainingStepDef[],
    private readonly dialogs: DialogLibrary,
  ) {}

  objective(s: TrainingState): string {
    if (isTrainingComplete(s)) return 'Treino concluído!';
    return currentStepDef(s, this.defs)?.objective ?? '';
  }

  introLines(s: TrainingState): DialogLine[] {
    const def = currentStepDef(s, this.defs);
    return def?.introDialog ? this.dialog(def.introDialog) : [];
  }

  handle(s: TrainingState, event: TrainingEvent): DirectorOutcome {
    if (isTrainingComplete(s)) return { state: s, lines: [], advanced: false, finished: false };
    const before = currentStepDef(s, this.defs);
    const r = advanceTraining(s, event, this.defs);
    const lines: DialogLine[] = [];
    if (r.feedback?.length) {
      lines.push(...this.dialog('marcacao-erro-intro'));
      for (const f of r.feedback) lines.push({ speaker: 'heliara', text: f });
      lines.push({ speaker: 'heliara', text: 'Tente de novo na estante. Você consegue!' });
    }
    if (r.advanced) {
      if (before?.doneDialog) lines.push(...this.dialog(before.doneDialog));
      lines.push(...this.introLines(r.state));
    }
    return { state: r.state, lines, advanced: r.advanced, finished: r.advanced && isTrainingComplete(r.state) };
  }

  isStepDone(s: TrainingState, stepId: string): boolean {
    return isTrainingComplete(s) || s.completedSteps.includes(stepId as TrainingState['step']);
  }

  isDoorOpen(s: TrainingState, door: MapDoor): boolean {
    return !door.requires || this.isStepDone(s, door.requires);
  }

  isNpcVisible(s: TrainingState, npc: MapNpc): boolean {
    if (npc.duringSteps) return npc.duringSteps.includes(s.step);
    if (npc.exceptSteps) return !npc.exceptSteps.includes(s.step);
    return true;
  }

  isStep(s: TrainingState, step: (typeof TRAINING_STEPS)[number]): boolean {
    return s.step === step;
  }

  dialog(id: string): DialogLine[] {
    return this.dialogs[id] ?? [{ speaker: 'narrador', text: `[diálogo ausente: ${id}]` }];
  }
}
