import type { Marking, MarkingResult, RibbonRequirement } from '../types';

/**
 * Avalia as fitas colocadas pelo jogador (data-model.md MarkingResult.score, RibbonRequirement.accepted).
 * - Uma fita é correta se está no livro exigido e numa das seções aceitas.
 * - Fita ausente = incorreta.
 * - Livro errado (ex.: volume errado do lecionário) = incorreta.
 * - score = % de fitas corretas, arredondado.
 */
export function evaluateMarking(requirements: RibbonRequirement[], marking: Marking): MarkingResult {
  const perRibbon = requirements.map((req) => {
    const chosen = marking.placements.find((p) => p.ribbon === req.ribbon);
    const correct = !!chosen && chosen.book === req.book && req.accepted.includes(chosen.sectionId);
    return {
      ribbon: req.ribbon,
      correct,
      chosen,
      accepted: req.accepted,
      book: req.book,
      explanation: req.explanation,
    };
  });
  const total = perRibbon.length;
  const ok = perRibbon.filter((r) => r.correct).length;
  return { score: total === 0 ? 100 : Math.round((ok / total) * 100), perRibbon };
}

/** Solução de referência: a primeira seção aceita de cada fita. Útil para testes e para a tela de resultado. */
export function referenceMarking(requirements: RibbonRequirement[], celebrationId: string, date: string): Marking {
  return {
    celebrationId,
    date,
    placements: requirements.map((r) => ({ ribbon: r.ribbon, book: r.book, sectionId: r.accepted[0] })),
  };
}
