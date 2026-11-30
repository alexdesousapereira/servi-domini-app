import { describe, expect, it } from 'vitest';
import { completeTraining } from '../../../src/core/progress/campaign';
import { newSave, setOutfit } from '../../../src/core/progress/save';
import { christKingAfter, firstSundayOfAdvent, nextAdventStart } from '../../../src/core/liturgy/year';

describe('limites do ano litúrgico', () => {
  it.each([
    [2022, '2022-11-27'],
    [2025, '2025-11-30'],
    [2026, '2026-11-29'],
    [2027, '2027-11-28'],
    [2028, '2028-12-03'],
  ])('1º domingo do Advento de %i = %s', (year, expected) => {
    expect(firstSundayOfAdvent(year)).toBe(expected);
  });

  it('próximo Advento a partir de uma data', () => {
    expect(nextAdventStart('2026-11-28')).toBe('2026-11-29');
    expect(nextAdventStart('2026-11-29')).toBe('2026-11-29');
    expect(nextAdventStart('2026-11-30')).toBe('2027-11-28');
  });

  it('Cristo Rei que encerra o ano', () => {
    expect(christKingAfter('2026-11-29')).toBe('2027-11-21');
  });
});

describe('completeTraining', () => {
  it('treino concluído antes do Advento → preparação', () => {
    const s = completeTraining(newSave(), '2026-11-28');
    expect(s.campaign.phase).toBe('preparacao');
    expect(s.campaign.trainingCompletedOn).toBe('2026-11-28');
    expect(s.campaign.campaignStart).toBe('2026-11-29');
    expect(s.campaign.campaignEnd).toBe('2027-11-21');
    expect(s.campaign.lastPlayedDate).toBe('2026-11-28');
  });

  it('treino concluído no 1º domingo do Advento → campanha direto', () => {
    const s = completeTraining(newSave(), '2026-11-29');
    expect(s.campaign.phase).toBe('campanha');
  });

  it('treino concluído no meio do ano → campanha começa no próximo Advento', () => {
    const s = completeTraining(newSave(), '2027-03-10');
    expect(s.campaign.campaignStart).toBe('2027-11-28');
    expect(s.campaign.campaignEnd).toBe('2028-11-26');
  });

  it('não refaz se o treino já foi concluído', () => {
    const once = completeTraining(newSave(), '2026-11-28');
    expect(completeTraining(once, '2027-01-01')).toBe(once);
  });
});

describe('setOutfit', () => {
  it('troca a roupa sem mexer no resto', () => {
    const s = newSave();
    const t = setOutfit(s, 'acolito');
    expect(t.player.outfit).toBe('acolito');
    expect(s.player.outfit).toBe('comum');
    expect(t.training).toBe(s.training);
  });
});
