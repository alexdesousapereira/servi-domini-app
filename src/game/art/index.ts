import Phaser from 'phaser';
import { createCharacters } from './characters';
import { createIcons } from './icons';
import { createPortraits } from './portraits';
import { createProps } from './props';
import { createTiles } from './tiles';

/** Gera toda a arte do jogo (pixel art desenhada por código). */
export function createArt(scene: Phaser.Scene): void {
  createTiles(scene);
  createProps(scene);
  createCharacters(scene);
  createPortraits(scene);
  createIcons(scene);
}

export { TILE, SOLID_TILES, groundFor, tileKey, hasOwnTile, TILE_VARIANTS } from './tiles';
export { iconKey } from './icons';
