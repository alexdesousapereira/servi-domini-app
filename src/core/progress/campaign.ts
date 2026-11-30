import { maxDate } from '../dates';
import { christKingAfter, nextAdventStart } from '../liturgy/year';
import type { IsoDate } from '../types';
import type { GameSave } from './save';

// Campanha: Advento → Cristo Rei (spec FR-020; data-model.md Campaign.*).
// US1: conclusão do treino. US4 estende com effectiveDate/daysAbsent/updateCampaign.

/**
 * Conclui o treino em `date`.
 * - Campaign.phase → 'campanha' se `date` é o 1º domingo do Advento; senão 'preparacao'.
 * - Campaign.campaignStart = 1º domingo do Advento em `date` ou depois.
 * - Campaign.campaignEnd = Cristo Rei que encerra esse ano litúrgico.
 */
export function completeTraining(save: GameSave, date: IsoDate): GameSave {
  if (save.campaign.phase !== 'treino') return save;
  const campaignStart = nextAdventStart(date);
  const campaignEnd = christKingAfter(campaignStart);
  return {
    ...save,
    campaign: {
      ...save.campaign,
      phase: date === campaignStart ? 'campanha' : 'preparacao',
      trainingCompletedOn: date,
      campaignStart,
      campaignEnd,
      lastPlayedDate: save.campaign.lastPlayedDate ? maxDate(save.campaign.lastPlayedDate, date) : date,
    },
  };
}

export function isTrainingDone(save: GameSave): boolean {
  return save.campaign.phase !== 'treino';
}
