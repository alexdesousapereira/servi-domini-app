// Motor das lições (trilha de aprendizado). Puro: a camada Phaser só desenha os passos.

export interface OrderItem {
  id: string;
  label: string;
  icon?: string;
}

export type LessonStep =
  | { type: 'card'; title: string; text: string; icon?: string }
  | { type: 'quiz'; question: string; options: string[]; answer: number; explain: string; icon?: string }
  | { type: 'order'; prompt: string; items: OrderItem[]; explain: string }
  | { type: 'marking'; book: 'missal' | 'lecionario'; title: string }
  | { type: 'world'; title: string };

export interface Lesson {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  xp: number;
  steps: LessonStep[];
}

export interface LessonRun {
  lessonId: string;
  index: number;
  mistakes: number;
  finished: boolean;
}

export function startLesson(lesson: Lesson): LessonRun {
  return { lessonId: lesson.id, index: 0, mistakes: 0, finished: lesson.steps.length === 0 };
}

/** Avança para o próximo passo, somando erros cometidos no passo atual. */
export function nextStep(run: LessonRun, lesson: Lesson, mistakesInStep = 0): LessonRun {
  const index = run.index + 1;
  return { ...run, index, mistakes: run.mistakes + mistakesInStep, finished: index >= lesson.steps.length };
}

export function checkQuiz(step: Extract<LessonStep, { type: 'quiz' }>, choice: number): boolean {
  return choice === step.answer;
}

/** Confere a ordem montada pelo jogador. firstWrong = índice da primeira posição errada (-1 se tudo certo). */
export function checkOrder(step: Extract<LessonStep, { type: 'order' }>, ids: string[]): { correct: boolean; firstWrong: number } {
  const expected = step.items.map((i) => i.id);
  const firstWrong = expected.findIndex((id, i) => ids[i] !== id);
  return { correct: firstWrong === -1 && ids.length === expected.length, firstWrong };
}

/** 0 erros = 3 estrelas; até 2 = 2; mais = 1. */
export function starsFor(mistakes: number): 1 | 2 | 3 {
  return mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
}

/** Embaralhamento determinístico (mesma ordem para o mesmo seed), nunca igual à resposta. */
export function shuffled<T extends { id: string }>(items: T[], seed: number): T[] {
  const a = [...items];
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.length > 1 && a.every((x, i) => x.id === items[i].id)) a.push(a.shift()!);
  return a;
}

/** Problemas de conteúdo (usado pelos testes de dados). */
export function validateLessons(lessons: Lesson[]): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const l of lessons) {
    if (ids.has(l.id)) problems.push(`lição duplicada: ${l.id}`);
    ids.add(l.id);
    if (!l.steps.length) problems.push(`${l.id}: sem passos`);
    l.steps.forEach((s, i) => {
      if (s.type === 'quiz' && (s.answer < 0 || s.answer >= s.options.length)) problems.push(`${l.id}#${i}: resposta fora das opções`);
      if (s.type === 'order' && s.items.length < 3) problems.push(`${l.id}#${i}: ordem com poucos itens`);
      if (s.type === 'order' && new Set(s.items.map((x) => x.id)).size !== s.items.length) problems.push(`${l.id}#${i}: itens repetidos`);
    });
  }
  return problems;
}
