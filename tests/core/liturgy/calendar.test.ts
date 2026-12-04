import { describe, expect, it } from 'vitest';
import { easterSunday } from '../../../src/core/liturgy/easter';
import { getCelebration, liturgicalYear, type SanctoralEntry } from '../../../src/core/liturgy/calendar';
import santoral from '../../../src/data/liturgy/santoral-br.json';

const S = santoral as SanctoralEntry[];
const cel = (d: string) => getCelebration(d, S);

describe('Páscoa', () => {
  it.each([
    [2025, '2025-04-20'],
    [2026, '2026-04-05'],
    [2027, '2027-03-28'],
    [2028, '2028-04-16'],
    [2030, '2030-04-21'],
    [2035, '2035-03-25'],
  ])('%i → %s', (y, d) => expect(easterSunday(y)).toBe(d));
});

describe('ano litúrgico 2026/2027', () => {
  const L = liturgicalYear('2027-01-15');
  it('datas-chave', () => {
    expect(L.advent).toBe('2026-11-29');
    expect(L.epiphany).toBe('2027-01-03');
    expect(L.baptism).toBe('2027-01-10');
    expect(L.ash).toBe('2027-02-10');
    expect(L.easter).toBe('2027-03-28');
    expect(L.ascension).toBe('2027-05-09');
    expect(L.pentecost).toBe('2027-05-16');
    expect(L.corpus).toBe('2027-05-27');
    expect(L.christKing).toBe('2027-11-21');
  });
  it('ciclos: domingos ano B, semana ano I', () => {
    expect(L.sundayCycle).toBe('B');
    expect(L.weekdayCycle).toBe('I');
  });
});

describe('celebração do dia (quickstart V5)', () => {
  it.each([
    ['2026-11-29', '1º Domingo do Advento', 'roxo', true],
    ['2026-11-30', 'Santo André, Apóstolo', 'vermelho', false],
    ['2026-12-01', 'Terça-feira da 1ª Semana do Advento', 'roxo', false],
    ['2026-12-08', 'Imaculada Conceição de Nossa Senhora', 'branco', true],
    ['2026-12-13', '3º Domingo do Advento', 'rosa', true],
    ['2026-12-25', 'Natal do Senhor', 'branco', true],
    ['2026-12-27', 'Sagrada Família de Jesus, Maria e José', 'branco', true],
    ['2027-01-01', 'Santa Maria, Mãe de Deus', 'branco', true],
    ['2027-01-03', 'Epifania do Senhor', 'branco', true],
    ['2027-01-10', 'Batismo do Senhor', 'branco', true],
    ['2027-01-11', 'Segunda-feira da 1ª Semana do Tempo Comum', 'verde', false],
    ['2027-01-17', '2º Domingo do Tempo Comum', 'verde', true],
    ['2027-02-10', 'Quarta-feira de Cinzas', 'roxo', false],
    ['2027-03-21', 'Domingo de Ramos e da Paixão do Senhor', 'vermelho', true],
    ['2027-03-28', 'Domingo da Páscoa da Ressurreição do Senhor', 'branco', true],
    ['2027-05-09', 'Ascensão do Senhor', 'branco', true],
    ['2027-05-16', 'Domingo de Pentecostes', 'vermelho', true],
    ['2027-05-27', 'Santíssimo Corpo e Sangue de Cristo (Corpus Christi)', 'branco', true],
    ['2027-10-12', 'Nossa Senhora da Conceição Aparecida, Padroeira do Brasil', 'branco', false],
    ['2027-11-21', 'Nosso Senhor Jesus Cristo, Rei do Universo', 'branco', true],
  ])('%s → %s', (date, name, color, precept) => {
    const c = cel(date);
    expect(c.name).toBe(name);
    expect(c.color).toBe(color);
    expect(c.isPrecept).toBe(precept);
  });

  it('Sexta-feira da Paixão e Sábado Santo não têm Missa', () => {
    expect(cel('2027-03-26').hasMass).toBe(false);
    expect(cel('2027-03-27').hasMass).toBe(false);
    expect(cel('2027-03-25').hasMass).toBe(true);
  });

  it('festa de santo não vence domingo do Tempo Comum', () => {
    // 2027-07-25 é domingo: São Tiago (festa) cede ao 16º/17º domingo
    expect(cel('2027-07-25').rank).toBe('domingo');
  });

  it('festa do Senhor vence domingo do Tempo Comum', () => {
    // 2028-08-06 é domingo: Transfiguração
    expect(cel('2028-08-06').name).toBe('Transfiguração do Senhor');
  });

  it('Imaculada no domingo do Advento passa para segunda', () => {
    // 2030-12-08 é domingo
    expect(cel('2030-12-08').name).toBe('2º Domingo do Advento');
    expect(cel('2030-12-09').name).toBe('Imaculada Conceição de Nossa Senhora');
  });

  it('livros do dia: domingo = Dominical; semana = Semanal (ano I/II no TC); santo = Santoral', () => {
    expect(cel('2026-11-29').lectionaryVolume).toBe('dominical');
    expect(cel('2026-12-01').lectionaryVolume).toBe('semanal');
    expect(cel('2026-11-30').lectionaryVolume).toBe('santoral');
    expect(cel('2027-01-11').lectionary?.label).toContain('Ano I');
  });

  it('prefácios do Advento: I até 16/12, II de 17 a 24', () => {
    expect(cel('2026-12-02').prefaces).toEqual(['prefacio-advento-1']);
    expect(cel('2026-12-18').prefaces).toEqual(['prefacio-advento-2']);
  });

  it('todas as datas de 2026 a 2035 têm uma celebração válida', () => {
    let d = new Date(Date.UTC(2026, 0, 1));
    const end = Date.UTC(2035, 11, 31);
    while (d.getTime() <= end) {
      const iso = d.toISOString().slice(0, 10);
      const c = cel(iso);
      expect(c.name, iso).toBeTruthy();
      expect(c.proprio?.id, iso).toBeTruthy();
      expect(c.prefaces?.length, iso).toBeGreaterThan(0);
      expect(c.lectionary?.id, iso).toBeTruthy();
      d = new Date(d.getTime() + 86_400_000);
    }
  });
});
