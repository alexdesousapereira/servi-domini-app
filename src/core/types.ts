// Tipos compartilhados do núcleo de regras (ver specs/001-dia-a-dia-acolito/data-model.md).
// Este módulo NÃO importa Phaser, DOM ou Capacitor (constituição, princípio III).

/** Data local sem hora, formato AAAA-MM-DD. */
export type IsoDate = string;
/** Data e hora local, formato AAAA-MM-DDTHH:MM. */
export type IsoDateTime = string;

export type Season = 'advento' | 'natal' | 'quaresma' | 'triduo' | 'pascoa' | 'comum';
export type Rank = 'solenidade' | 'domingo' | 'festa' | 'memoria' | 'memoria-facultativa' | 'feria';
export type LiturgicalColor = 'branco' | 'vermelho' | 'verde' | 'roxo' | 'rosa' | 'preto';
export type LectionaryVolume = 'dominical' | 'semanal' | 'santoral';

export interface SectionRef {
  id: string;
  label: string;
}

export interface Celebration {
  date: IsoDate;
  id: string;
  name: string;
  season: Season;
  rank: Rank;
  color: LiturgicalColor;
  isPrecept: boolean;
  hasMass: boolean;
  readingsKey: string;
  lectionaryVolume: LectionaryVolume;
  simplification: boolean;
  /** Ex.: "1ª Semana do Advento", "Tempo Comum — 14ª semana". */
  seasonLabel?: string;
  sundayCycle?: 'A' | 'B' | 'C';
  weekdayCycle?: 'I' | 'II';
  /** Formulário do Missal (Próprio do Tempo ou dos Santos). */
  proprio?: SectionRef;
  /** Prefácios aceitos (ids do Missal). */
  prefaces?: string[];
  /** Seção do lecionário com as leituras do dia. */
  lectionary?: SectionRef;
}

export interface ReadingRef {
  ref: string;
  title: string;
  summary: string;
}

export interface Readings {
  key: string;
  firstReading: ReadingRef;
  psalm: ReadingRef;
  secondReading?: ReadingRef;
  gospel: ReadingRef;
}

// ---- Livros e marcação (data-model §2) ----

export type BookId = 'missal' | 'lec-dominical' | 'lec-semanal' | 'lec-santoral';
export type RibbonId = 'proprio' | 'ordinario' | 'prefacio' | 'oracao-eucaristica' | 'bencao' | 'leituras';

export interface Section {
  id: string;
  label: string;
  page: number;
  group: string;
  /** Subgrupo para filtrar listas longas (ex.: prefácios "Advento", "Páscoa"). */
  sub?: string;
}

export interface Book {
  id: BookId;
  name: string;
  sections: Section[];
}

export interface RibbonRequirement {
  ribbon: RibbonId;
  book: BookId;
  /** Seções aceitas — pode haver mais de uma resposta certa. */
  accepted: string[];
  explanation: string;
}

export interface Placement {
  ribbon: RibbonId;
  book: BookId;
  sectionId: string;
}

export interface Marking {
  celebrationId: string;
  date: IsoDate;
  placements: Placement[];
}

export interface RibbonResult {
  ribbon: RibbonId;
  correct: boolean;
  chosen?: Placement;
  accepted: string[];
  book: BookId;
  explanation: string;
}

export interface MarkingResult {
  /** 0..100 = % de fitas corretas. */
  score: number;
  perRibbon: RibbonResult[];
}

// ---- Personagens e locais (data-model §6) ----

export type Outfit = 'comum' | 'acolito';
export type LocationId = 'exterior' | 'nave' | 'presbiterio' | 'sacristia' | 'casa';

/** Convenção do projeto: 0 = domingo … 6 = sábado. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
