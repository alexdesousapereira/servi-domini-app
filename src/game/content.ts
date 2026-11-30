import type { Book, Celebration, LocationId, Readings, RibbonRequirement } from '../core/types';
import type { TrainingStepDef } from '../core/training/steps';

import missalJson from '../data/books/missal.json';
import lecionariosJson from '../data/books/lecionarios.json';
import trainingJson from '../data/training.json';
import trainingCelebrationJson from '../data/training-celebration.json';
import dialogsTreino from '../data/dialogs/treino.json';
import dialogsObjetos from '../data/dialogs/objetos.json';
import exteriorMap from '../data/maps/exterior.json';
import naveMap from '../data/maps/nave.json';
import sacristiaMap from '../data/maps/sacristia.json';

// Carrega o conteúdo JSON de src/data com tipos. Nenhuma regra de jogo aqui.

export interface DialogLine {
  speaker: string;
  text: string;
}
export type DialogLibrary = Record<string, DialogLine[]>;

export interface MapDoor {
  x: number;
  y: number;
  to: LocationId;
  spawn: string;
  /** Passo do treino que precisa estar concluído para a porta abrir. */
  requires?: string;
}
export interface MapObject {
  id: string;
  x: number;
  y: number;
  dialog: string;
}
export interface MapNpc {
  id: string;
  x: number;
  y: number;
  duringSteps?: string[];
  exceptSteps?: string[];
}
export interface MapDef {
  id: LocationId;
  name: string;
  width: number;
  height: number;
  tiles: string[];
  doors: MapDoor[];
  spawns: Record<string, number[]>;
  objects: MapObject[];
  npcs: MapNpc[];
}

export interface TrainingCelebration {
  celebration: Celebration;
  readings: Readings;
  requirements: RibbonRequirement[];
}

export const books: Book[] = [missalJson as Book, ...(lecionariosJson as Book[])];
export const trainingSteps = trainingJson as TrainingStepDef[];
export const trainingCelebration = trainingCelebrationJson as TrainingCelebration;
export const dialogs: DialogLibrary = { ...(dialogsTreino as DialogLibrary), ...(dialogsObjetos as DialogLibrary) };
export const maps: Record<string, MapDef> = {
  exterior: exteriorMap as MapDef,
  nave: naveMap as MapDef,
  sacristia: sacristiaMap as MapDef,
};

export const SPEAKER_NAMES: Record<string, string> = {
  heliara: 'Heliara',
  alex: 'Alex',
  padre: 'Padre',
  narrador: '',
};
