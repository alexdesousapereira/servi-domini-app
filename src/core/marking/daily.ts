import { addDays, weekday } from '../dates';
import { getCelebration, temporalOf, type SanctoralEntry } from '../liturgy/calendar';
import type { Book, BookId, Celebration, IsoDate, RibbonRequirement, Section, SectionRef } from '../types';
import { lectionaryBookId } from './books';

// Marcação da missa do dia real (US2): fitas exigidas e livros com opções plausíveis.

const OE_ACCEPTED = ['oe-2', 'oe-3', 'oe-1'];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}

function sectionLabelFrom(missal: Book, id: string): string {
  return missal.sections.find((s) => s.id === id)?.label ?? id;
}

/** Fitas que devem ser colocadas para a celebração (data-model.md RibbonRequirement). */
export function requiredRibbons(c: Celebration, missal: Book): RibbonRequirement[] {
  const prefaces = c.prefaces ?? [];
  const prefLabels = prefaces.slice(0, 2).map((p) => sectionLabelFrom(missal, p));
  const reqs: RibbonRequirement[] = [
    {
      ribbon: 'proprio',
      book: 'missal',
      accepted: c.proprio ? [c.proprio.id] : [],
      explanation: `Próprio do dia: hoje é ${c.name}. A fita vai em “${c.proprio?.label ?? ''}”.`,
    },
    { ribbon: 'ordinario', book: 'missal', accepted: ['ordinario'], explanation: 'Ordinário: as partes fixas de toda Missa.' },
    {
      ribbon: 'prefacio',
      book: 'missal',
      accepted: prefaces,
      explanation: `Prefácio: hoje se usa ${prefLabels.join(' ou ')}${prefaces.length > 2 ? ' (ou outro do mesmo grupo)' : ''}.`,
    },
    {
      ribbon: 'oracao-eucaristica',
      book: 'missal',
      accepted: OE_ACCEPTED,
      explanation: 'Oração Eucarística: I, II ou III. A IV tem prefácio próprio e não combina com o prefácio do dia.',
    },
    {
      ribbon: 'leituras',
      book: lectionaryBookId(c.lectionaryVolume),
      accepted: c.lectionary ? [c.lectionary.id] : [],
      explanation: `Leituras: ${volumeName(c.lectionaryVolume)} — ${c.lectionary?.label ?? ''}.`,
    },
  ];
  return reqs;
}

export function volumeName(v: string): string {
  return v === 'dominical' ? 'Lecionário Dominical' : v === 'semanal' ? 'Lecionário Semanal' : 'Lecionário Santoral';
}

function page(id: string, base: number, span: number): number {
  return base + (hash(id) % span);
}

function proprioPageBase(id: string): number {
  if (id.includes('-adv')) return 12;
  if (id.includes('natal') || id.includes('epifania') || id.includes('batismo') || id.includes('familia')) return 40;
  if (id.includes('-qua') || id.includes('cinzas') || id.includes('ramos') || id.includes('santa')) return 80;
  if (id.includes('ceia') || id.includes('paixao') || id.includes('vigilia')) return 140;
  if (id.includes('pas') || id.includes('ascensao') || id.includes('pentecostes')) return 170;
  if (id.includes('santos')) return 560;
  return 240;
}

/**
 * Livros para a tela de marcação do dia: o Missal (fixo + opções do Próprio) e os três
 * lecionários, cada um com a seção correta (se for o volume certo) e vizinhas plausíveis.
 */
export function dayBooks(date: IsoDate, sanctoral: SanctoralEntry[], missalBase: Book, lecBase: Book[]): Book[] {
  const c = getCelebration(date, sanctoral);
  const neighbors = [-7, -1, 1, 7, 14].map((d) => addDays(date, d));

  // Próprio: o certo + semanas vizinhas + outros tempos
  const proprios = new Map<string, string>();
  if (c.proprio) proprios.set(c.proprio.id, c.proprio.label);
  for (const d of neighbors) {
    const t = temporalOf(d);
    proprios.set(t.proprio.id, t.proprio.label);
  }
  const self = temporalOf(date);
  proprios.set(self.proprio.id, self.proprio.label);
  for (const [id, label] of [
    ['proprio-tc-14', 'Tempo Comum — 14ª semana'],
    ['proprio-pas-3', 'Páscoa — 3ª semana'],
    ['proprio-qua-2', 'Quaresma — 2ª semana'],
  ])
    if (proprios.size < 8) proprios.set(id, label);
  const proprioSections: Section[] = [...proprios].map(([id, label]) => ({ id, label, page: page(id, proprioPageBase(id), 30), group: 'proprio' }));

  const missal: Book = {
    ...missalBase,
    sections: [...proprioSections.sort((a, b) => a.page - b.page), ...missalBase.sections.filter((s) => s.group !== 'proprio')],
  };

  // Lecionários
  const volumes: Record<'dominical' | 'semanal' | 'santoral', Map<string, string>> = {
    dominical: new Map(),
    semanal: new Map(),
    santoral: new Map(),
  };
  const add = (v: keyof typeof volumes, r?: SectionRef) => r && volumes[v].set(r.id, r.label);
  add(c.lectionaryVolume, c.lectionary);
  for (const d of [date, ...neighbors]) {
    const t = temporalOf(d);
    add(t.volume === 'santoral' ? 'semanal' : t.volume, t.lectionary);
  }
  // o mesmo domingo em outro ano do ciclo, como distrator
  const sundayNear = weekday(date) === 0 ? date : addDays(date, 7 - weekday(date));
  const ts = temporalOf(sundayNear);
  if (ts.volume === 'dominical' && c.sundayCycle) {
    const other = c.sundayCycle === 'A' ? 'B' : c.sundayCycle === 'B' ? 'C' : 'A';
    volumes.dominical.set(ts.lectionary.id.replace(`dom-${c.sundayCycle}-`, `dom-${other}-`), ts.lectionary.label.replace(`Ano ${c.sundayCycle}`, `Ano ${other}`));
  }
  // santos próximos da data
  const md = +date.slice(5, 7) * 31 + +date.slice(8, 10);
  const near = [...sanctoral].sort((a, b) => Math.abs(a.month * 31 + a.day - md) - Math.abs(b.month * 31 + b.day - md)).slice(0, 4);
  for (const e of near) volumes.santoral.set(`san-${e.id}`, `${e.name} (${String(e.day).padStart(2, '0')}/${String(e.month).padStart(2, '0')})`);

  const lecs: Book[] = (['dominical', 'semanal', 'santoral'] as const).map((v) => {
    const baseBook = lecBase.find((b) => b.id === lectionaryBookId(v));
    const sections = [...volumes[v]].slice(0, 7).map(([id, label]) => ({ id, label, page: page(id, 20, 700), group: v }));
    // garante a seção correta na lista mesmo após o corte
    if (c.lectionaryVolume === v && c.lectionary && !sections.some((s) => s.id === c.lectionary!.id)) {
      sections[0] = { id: c.lectionary.id, label: c.lectionary.label, page: page(c.lectionary.id, 20, 700), group: v };
    }
    return { id: lectionaryBookId(v) as BookId, name: baseBook?.name ?? volumeName(v), sections: sections.sort((a, b) => a.page - b.page) };
  });
  return [missal, ...lecs];
}
