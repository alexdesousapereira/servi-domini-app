import { addDays, toUtc, weekday, ymd, yearOf } from '../dates';
import type { Celebration, IsoDate, LectionaryVolume, LiturgicalColor, Rank, Season, SectionRef } from '../types';
import { easterSunday } from './easter';
import { firstSundayOfAdvent } from './year';

// Calendário litúrgico (Rito Romano, particularidades do Brasil) — research R3.
// Puro e determinístico; dados do santoral entram por parâmetro.

export interface SanctoralEntry {
  id: string;
  name: string;
  month: number;
  day: number;
  rank: 'solenidade' | 'festa';
  color: LiturgicalColor;
  isPrecept?: boolean;
  kind: 'senhor' | 'maria' | 'apostolo' | 'martir' | 'santo' | 'defuntos';
  preface: string[];
  transferToSunday?: boolean;
  simplification?: boolean;
}

const WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const range = (a: number, b: number, p: string) => Array.from({ length: b - a + 1 }, (_, i) => `${p}${a + i}`);
const PREF = {
  adv1: ['prefacio-advento-1'],
  adv2: ['prefacio-advento-2'],
  natal: range(1, 3, 'prefacio-natal-'),
  quaresma: range(1, 4, 'prefacio-quaresma-'),
  paixao2: ['prefacio-paixao-2'],
  pascal1: ['prefacio-pascal-1'],
  pascal: range(1, 5, 'prefacio-pascal-'),
  ascensao: range(1, 2, 'prefacio-ascensao-'),
  dominicalTC: range(1, 8, 'prefacio-dominical-to-'),
  comum: range(1, 6, 'prefacio-comum-'),
  proprio: ['prefacio-proprio'],
  epifania: ['prefacio-epifania'],
};

/** Prioridade (menor vence) — Normas Universais do Ano Litúrgico, n. 59 (simplificada). */
interface Candidate {
  priority: number;
  id: string;
  name: string;
  season: Season;
  rank: Rank;
  color: LiturgicalColor;
  isPrecept: boolean;
  hasMass: boolean;
  seasonLabel: string;
  proprio: SectionRef;
  prefaces: string[];
  volume: LectionaryVolume;
  lectionary: SectionRef;
  simplification: boolean;
}

export interface YearInfo {
  advent: IsoDate;
  christmas: IsoDate;
  epiphany: IsoDate;
  baptism: IsoDate;
  holyFamily: IsoDate;
  ash: IsoDate;
  palm: IsoDate;
  easter: IsoDate;
  ascension: IsoDate;
  pentecost: IsoDate;
  trinity: IsoDate;
  corpus: IsoDate;
  sacredHeart: IsoDate;
  christKing: IsoDate;
  nextAdvent: IsoDate;
  sundayCycle: 'A' | 'B' | 'C';
  weekdayCycle: 'I' | 'II';
}

/** Datas-chave do ano litúrgico que contém `date`. */
export function liturgicalYear(date: IsoDate): YearInfo {
  let advent = firstSundayOfAdvent(yearOf(date));
  if (date < advent) advent = firstSundayOfAdvent(yearOf(date) - 1);
  const Y = yearOf(advent);
  const E = Y + 1;
  const christmas = ymd(Y, 12, 25);
  let epiphany = ymd(E, 1, 2);
  while (weekday(epiphany) !== 0) epiphany = addDays(epiphany, 1); // Brasil: domingo entre 2 e 8/jan
  const baptism = epiphany >= ymd(E, 1, 7) ? addDays(epiphany, 1) : addDays(epiphany, 7);
  let holyFamily = ymd(Y, 12, 30);
  for (let d = 26; d <= 31; d++) if (weekday(ymd(Y, 12, d)) === 0) holyFamily = ymd(Y, 12, d);
  const easter = easterSunday(E);
  const pentecost = addDays(easter, 49);
  const nextAdvent = firstSundayOfAdvent(E);
  return {
    advent,
    christmas,
    epiphany,
    baptism,
    holyFamily,
    ash: addDays(easter, -46),
    palm: addDays(easter, -7),
    easter,
    ascension: addDays(easter, 42), // Brasil: 7º domingo da Páscoa
    pentecost,
    trinity: addDays(pentecost, 7),
    corpus: addDays(pentecost, 11),
    sacredHeart: addDays(pentecost, 19),
    christKing: addDays(nextAdvent, -7),
    nextAdvent,
    sundayCycle: (['C', 'A', 'B'] as const)[E % 3],
    weekdayCycle: E % 2 === 1 ? 'I' : 'II',
  };
}

const days = (a: IsoDate, b: IsoDate) => Math.round((toUtc(b).getTime() - toUtc(a).getTime()) / 86_400_000);
const ordM = (n: number) => `${n}º`;
const ordF = (n: number) => `${n}ª`;

function dateLabel(date: IsoDate): string {
  return `${+date.slice(8, 10)} de ${MONTHS[+date.slice(5, 7) - 1]}`;
}

/** Celebração do Próprio do Tempo para a data (ignora o santoral). */
export function temporalOf(date: IsoDate): Candidate {
  const L = liturgicalYear(date);
  const wd = weekday(date);
  const wdName = WEEKDAYS[wd];
  const sunday = wd === 0;
  const C = L.sundayCycle;
  const W = L.weekdayCycle;
  const mk = (o: Partial<Candidate> & Pick<Candidate, 'id' | 'name' | 'season' | 'color' | 'priority' | 'seasonLabel' | 'proprio' | 'prefaces'>): Candidate => {
    const rank: Rank = o.rank ?? (sunday ? 'domingo' : 'feria');
    const volume: LectionaryVolume = o.volume ?? (sunday || rank === 'solenidade' ? 'dominical' : 'semanal');
    const ot = o.season === 'comum';
    const lectionary: SectionRef =
      o.lectionary ??
      (volume === 'dominical'
        ? { id: `dom-${C}-${o.id}`, label: `${o.name} — Ano ${C}` }
        : { id: ot ? `sem-${W}-${o.id}` : `sem-${o.id}`, label: ot ? `${o.name} — Ano ${W}` : o.name });
    return { rank, volume, lectionary, isPrecept: sunday, hasMass: true, simplification: false, ...o } as Candidate;
  };

  // ----- Advento -----
  if (date < L.christmas) {
    const week = Math.floor(days(L.advent, date) / 7) + 1;
    const dec = +date.slice(8, 10);
    const late = date.slice(5, 7) === '12' && dec >= 17;
    if (sunday)
      return mk({
        priority: 2, id: `adv-${week}-dom`, name: `${ordM(week)} Domingo do Advento`, season: 'advento',
        color: week === 3 ? 'rosa' : 'roxo', seasonLabel: 'Tempo do Advento',
        proprio: { id: `proprio-adv-${week}`, label: `Advento — ${ordF(week)} semana` }, prefaces: late ? PREF.adv2 : PREF.adv1,
      });
    if (late)
      return mk({
        priority: 9, id: `adv-dez-${dec}`, name: `${wdName} — ${dec} de dezembro (Advento)`, season: 'advento', color: 'roxo',
        seasonLabel: 'Advento — dias 17 a 24', proprio: { id: `proprio-adv-dez-${dec}`, label: `Advento — ${dec} de dezembro` }, prefaces: PREF.adv2,
      });
    return mk({
      priority: 13, id: `adv-${week}-${wd}`, name: `${wdName} da ${ordF(week)} Semana do Advento`, season: 'advento', color: 'roxo',
      seasonLabel: `${ordF(week)} Semana do Advento`, proprio: { id: `proprio-adv-${week}`, label: `Advento — ${ordF(week)} semana` }, prefaces: PREF.adv1,
    });
  }

  // ----- Natal -----
  if (date <= L.baptism) {
    const natal = (o: Partial<Candidate> & Pick<Candidate, 'id' | 'name' | 'priority'>) =>
      mk({ season: 'natal', color: 'branco', seasonLabel: 'Tempo do Natal', proprio: { id: `proprio-${o.id}`, label: o.name }, prefaces: PREF.natal, ...o });
    if (date === L.christmas) return { ...natal({ id: 'natal', name: 'Natal do Senhor', priority: 2, rank: 'solenidade' }), isPrecept: true };
    if (date === L.epiphany) return natal({ id: 'epifania', name: 'Epifania do Senhor', priority: 2, rank: 'solenidade', prefaces: PREF.epifania });
    if (date === L.baptism)
      return natal({ id: 'batismo', name: 'Batismo do Senhor', priority: 5, rank: 'festa', prefaces: PREF.proprio, volume: 'dominical' });
    if (date === L.holyFamily)
      return natal({ id: 'sagrada-familia', name: 'Sagrada Família de Jesus, Maria e José', priority: 5, rank: 'festa', volume: 'dominical' });
    if (days(L.christmas, date) <= 7)
      return natal({
        id: `natal-oitava-${date.slice(8, 10)}`, name: `${dateLabel(date)} — Oitava do Natal`, priority: 9,
        proprio: { id: 'proprio-natal-oitava', label: 'Natal — dias da Oitava' },
      });
    return natal({
      id: `natal-${date.slice(5)}`, name: `${wdName} do Tempo do Natal (${dateLabel(date)})`, priority: 13,
      proprio: { id: 'proprio-natal-semana', label: 'Natal — dias de semana' },
    });
  }

  // ----- Tempo Comum (1ª parte) -----
  if (date < L.ash) {
    const start = weekday(L.baptism) === 0 ? L.baptism : addDays(L.baptism, -1);
    const week = Math.floor(days(start, date) / 7) + 1;
    return tc(mk, week, sunday, wdName, wd);
  }

  // ----- Quaresma e Tríduo -----
  if (date < L.easter) {
    const q = (o: Partial<Candidate> & Pick<Candidate, 'id' | 'name' | 'priority' | 'proprio'>) =>
      mk({ season: 'quaresma', color: 'roxo', seasonLabel: 'Tempo da Quaresma', prefaces: PREF.quaresma, ...o });
    const fromAsh = days(L.ash, date);
    if (fromAsh === 0) return q({ id: 'cinzas', name: 'Quarta-feira de Cinzas', priority: 2, proprio: { id: 'proprio-cinzas', label: 'Quaresma — Cinzas e dias seguintes' } });
    if (fromAsh < 4)
      return q({ id: `cinzas-${wd}`, name: `${wdName} depois das Cinzas`, priority: 9, proprio: { id: 'proprio-cinzas', label: 'Quaresma — Cinzas e dias seguintes' } });
    const triduo = days(date, L.easter);
    if (triduo === 3)
      return mk({ priority: 1, id: 'ceia-do-senhor', name: 'Quinta-feira Santa — Missa da Ceia do Senhor', season: 'triduo', color: 'branco', rank: 'solenidade', seasonLabel: 'Tríduo Pascal', proprio: { id: 'proprio-ceia', label: 'Tríduo — Ceia do Senhor' }, prefaces: PREF.proprio, volume: 'dominical' });
    if (triduo === 2)
      return { ...mk({ priority: 1, id: 'paixao-do-senhor', name: 'Sexta-feira da Paixão do Senhor', season: 'triduo', color: 'vermelho', rank: 'solenidade', seasonLabel: 'Tríduo Pascal', proprio: { id: 'proprio-paixao', label: 'Tríduo — Paixão do Senhor' }, prefaces: PREF.proprio, volume: 'dominical' }), hasMass: false };
    if (triduo === 1)
      return { ...mk({ priority: 1, id: 'sabado-santo', name: 'Sábado Santo (Vigília Pascal à noite)', season: 'triduo', color: 'roxo', rank: 'solenidade', seasonLabel: 'Tríduo Pascal', proprio: { id: 'proprio-vigilia', label: 'Tríduo — Vigília Pascal' }, prefaces: PREF.proprio, volume: 'dominical' }), hasMass: false };
    if (date === L.palm)
      return q({ id: 'ramos', name: 'Domingo de Ramos e da Paixão do Senhor', priority: 2, color: 'vermelho', prefaces: PREF.proprio, proprio: { id: 'proprio-ramos', label: 'Domingo de Ramos' } });
    if (date > L.palm)
      return q({ id: `santa-${wd}`, name: `${wdName} Santa`, priority: 2, seasonLabel: 'Semana Santa', prefaces: PREF.paixao2, proprio: { id: 'proprio-semana-santa', label: 'Semana Santa' } });
    const week = Math.floor(days(addDays(L.ash, 4), date) / 7) + 1;
    if (sunday)
      return q({ id: `qua-${week}-dom`, name: `${ordM(week)} Domingo da Quaresma`, priority: 2, color: week === 4 ? 'rosa' : 'roxo', prefaces: PREF.proprio, proprio: { id: `proprio-qua-${week}`, label: `Quaresma — ${ordF(week)} semana` } });
    return q({ id: `qua-${week}-${wd}`, name: `${wdName} da ${ordF(week)} Semana da Quaresma`, priority: 9, seasonLabel: `${ordF(week)} Semana da Quaresma`, proprio: { id: `proprio-qua-${week}`, label: `Quaresma — ${ordF(week)} semana` } });
  }

  // ----- Páscoa -----
  if (date <= L.pentecost) {
    const p = (o: Partial<Candidate> & Pick<Candidate, 'id' | 'name' | 'priority' | 'proprio'>) =>
      mk({ season: 'pascoa', color: 'branco', seasonLabel: 'Tempo Pascal', prefaces: PREF.pascal, ...o });
    const n = days(L.easter, date);
    if (n === 0) return p({ id: 'pascoa', name: 'Domingo da Páscoa da Ressurreição do Senhor', priority: 2, rank: 'solenidade', prefaces: PREF.pascal1, proprio: { id: 'proprio-pascoa', label: 'Páscoa — Domingo e Oitava' } });
    if (n < 7) return p({ id: `oitava-${wd}`, name: `${wdName} da Oitava da Páscoa`, priority: 2, rank: 'solenidade', volume: 'semanal', prefaces: PREF.pascal1, proprio: { id: 'proprio-pascoa', label: 'Páscoa — Domingo e Oitava' } });
    if (date === L.ascension) return p({ id: 'ascensao', name: 'Ascensão do Senhor', priority: 2, rank: 'solenidade', prefaces: PREF.ascensao, proprio: { id: 'proprio-ascensao', label: 'Ascensão do Senhor' } });
    if (date === L.pentecost) return p({ id: 'pentecostes', name: 'Domingo de Pentecostes', priority: 2, rank: 'solenidade', color: 'vermelho', prefaces: PREF.proprio, proprio: { id: 'proprio-pentecostes', label: 'Pentecostes' } });
    const week = Math.floor(n / 7) + 1;
    const after = date > L.ascension ? [...PREF.pascal, ...PREF.ascensao] : PREF.pascal;
    if (sunday)
      return p({ id: `pas-${week}-dom`, name: week === 2 ? '2º Domingo da Páscoa (da Divina Misericórdia)' : `${ordM(week)} Domingo da Páscoa`, priority: 2, prefaces: week === 2 ? PREF.pascal1 : after, proprio: { id: `proprio-pas-${week}`, label: `Páscoa — ${ordF(week)} semana` } });
    return p({ id: `pas-${week}-${wd}`, name: `${wdName} da ${ordF(week)} Semana da Páscoa`, priority: 13, seasonLabel: `${ordF(week)} Semana da Páscoa`, prefaces: after, proprio: { id: `proprio-pas-${week}`, label: `Páscoa — ${ordF(week)} semana` } });
  }

  // ----- Tempo Comum (2ª parte) e solenidades do Senhor -----
  const sol = (id: string, name: string, color: LiturgicalColor = 'branco', precept = false): Candidate => ({
    ...mk({ priority: 3, id, name, season: 'comum', color, rank: 'solenidade', seasonLabel: 'Tempo Comum', prefaces: PREF.proprio, proprio: { id: `proprio-${id}`, label: name }, volume: 'dominical' }),
    isPrecept: precept || sunday,
  });
  if (date === L.trinity) return sol('trindade', 'Santíssima Trindade');
  if (date === L.corpus) return sol('corpus-christi', 'Santíssimo Corpo e Sangue de Cristo (Corpus Christi)', 'branco', true);
  if (date === L.sacredHeart) return sol('sagrado-coracao', 'Sagrado Coração de Jesus');
  if (date === L.christKing) return sol('cristo-rei', 'Nosso Senhor Jesus Cristo, Rei do Universo');
  const sundayOnOrBefore = addDays(date, -wd);
  const week = 34 - Math.floor(days(sundayOnOrBefore, L.christKing) / 7);
  return tc(mk, week, sunday, wdName, wd);
}

function tc(
  mk: (o: Partial<Candidate> & Pick<Candidate, 'id' | 'name' | 'season' | 'color' | 'priority' | 'seasonLabel' | 'proprio' | 'prefaces'>) => Candidate,
  week: number,
  sunday: boolean,
  wdName: string,
  wd: number,
): Candidate {
  const proprio = { id: `proprio-tc-${week}`, label: `Tempo Comum — ${ordF(week)} semana` };
  if (sunday)
    return mk({ priority: 6, id: `tc-${week}-dom`, name: `${ordM(week)} Domingo do Tempo Comum`, season: 'comum', color: 'verde', seasonLabel: `${ordF(week)} Semana do Tempo Comum`, proprio, prefaces: PREF.dominicalTC });
  return mk({ priority: 13, id: `tc-${week}-${wd}`, name: `${wdName} da ${ordF(week)} Semana do Tempo Comum`, season: 'comum', color: 'verde', seasonLabel: `${ordF(week)} Semana do Tempo Comum`, proprio, prefaces: PREF.comum });
}

/** Data em que a celebração do santoral é observada no ano civil `year` (com transferências). */
export function observedDate(e: SanctoralEntry, year: number): IsoDate {
  let d = ymd(year, e.month, e.day);
  const L = liturgicalYear(d);
  if (e.transferToSunday && weekday(d) !== 0) return addDays(d, 7 - weekday(d));
  if (e.id === 'imaculada-conceicao' && weekday(d) === 0) return addDays(d, 1);
  if (e.id === 'sao-jose') {
    if (d >= L.palm && d < L.easter) return addDays(L.palm, -1);
    if (weekday(d) === 0) d = addDays(d, 1);
  }
  if (e.id === 'anunciacao') {
    if (d >= L.palm && d <= addDays(L.easter, 7)) return addDays(L.easter, 8);
    if (weekday(d) === 0) d = addDays(d, 1);
  }
  return d;
}

function sanctoralCandidate(e: SanctoralEntry, date: IsoDate, base: Candidate): Candidate {
  const priority = e.rank === 'solenidade' ? 3 : e.kind === 'senhor' ? 5 : 7;
  const dm = `${String(e.day).padStart(2, '0')}/${String(e.month).padStart(2, '0')}`;
  return {
    priority,
    id: e.id,
    name: e.name,
    season: base.season,
    rank: e.rank,
    color: e.color,
    isPrecept: !!e.isPrecept || weekday(date) === 0,
    hasMass: true,
    seasonLabel: base.seasonLabel,
    proprio: { id: `proprio-santos-${e.id}`, label: `Próprio dos Santos — ${e.name.split(',')[0]} (${dm})` },
    prefaces: e.preface,
    volume: 'santoral',
    lectionary: { id: `san-${e.id}`, label: `${e.name} (${dm})` },
    simplification: !!e.simplification,
  };
}

/** Celebração do dia: vence a de menor prioridade entre o Próprio do Tempo e o santoral. */
export function getCelebration(date: IsoDate, sanctoral: SanctoralEntry[]): Celebration {
  const temporal = temporalOf(date);
  const L = liturgicalYear(date);
  let best = temporal;
  for (const e of sanctoral) {
    if (observedDate(e, yearOf(date)) !== date) continue;
    const cand = sanctoralCandidate(e, date, temporal);
    if (cand.priority < best.priority) best = cand;
  }
  return {
    date,
    id: best.id,
    name: best.name,
    season: best.season,
    rank: best.rank,
    color: best.color,
    isPrecept: best.isPrecept,
    hasMass: best.hasMass,
    readingsKey: best.lectionary.id,
    lectionaryVolume: best.volume,
    simplification: best.simplification,
    seasonLabel: best.seasonLabel,
    sundayCycle: L.sundayCycle,
    weekdayCycle: L.weekdayCycle,
    proprio: best.proprio,
    prefaces: best.prefaces,
    lectionary: best.lectionary,
  };
}

export function formatDateLong(date: IsoDate): string {
  return `${WEEKDAYS[weekday(date)]}, ${dateLabel(date)} de ${yearOf(date)}`;
}
