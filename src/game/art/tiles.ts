import Phaser from 'phaser';
import { canvasTexture, px, rng, speckle, vgrad, type Ctx } from './canvas';

export const TILE = 32;
export const TILE_VARIANTS = 3;

/** Tiles que bloqueiam a passagem. */
export const SOLID_TILES = new Set(['#', 'V', 'W', 'B', 'T', 'G', 'L', 'N', 'F', 'P', 'A', 'K']);

/** Chão desenhado por baixo de tiles de objeto/decoração. */
export function groundFor(ch: string, mapFloor: string): string {
  switch (ch) {
    case 'W':
    case 'G':
    case 'L':
    case 'N':
      return '=';
    case 'B':
    case 'T':
      return ',';
    case 'A':
      return 'S';
    case 'P':
      return '.';
    case 'K':
      return mapFloor === '=' ? '=' : mapFloor;
    default:
      return ch;
  }
}

function grass(c: Ctx, seed: number) {
  px(c, '#5f9a45', 0, 0, 32, 32);
  speckle(c, ['#6aa94e', '#548c3c', '#73b257'], 0, 0, 32, 32, 70, seed);
  const r = rng(seed + 7);
  for (let i = 0; i < 6; i++) {
    const x = Math.floor(r() * 30);
    const y = Math.floor(r() * 28);
    px(c, '#7cbd5d', x, y, 1, 2);
    px(c, '#7cbd5d', x + 1, y - 1, 1, 2);
  }
  if (seed % 3 === 0) {
    px(c, '#f4f0c8', 8 + (seed % 13), 20, 2, 2);
    px(c, '#e889a8', 22, 6 + (seed % 9), 2, 2);
  }
}

function paving(c: Ctx, seed: number) {
  px(c, '#cdb894', 0, 0, 32, 32);
  const r = rng(seed);
  for (let row = 0; row < 4; row++) {
    const off = row % 2 === 0 ? 0 : 8;
    for (let col = -1; col < 3; col++) {
      const x = col * 16 + off;
      const y = row * 8;
      const tone = ['#d4c09d', '#c9b38d', '#d9c7a6'][Math.floor(r() * 3)];
      px(c, tone, x + 1, y + 1, 14, 6);
      px(c, '#e3d4b6', x + 1, y + 1, 14, 1);
    }
  }
  for (let row = 0; row < 4; row++) px(c, '#a99470', 0, row * 8, 32, 1);
  for (let row = 0; row < 4; row++) {
    const off = row % 2 === 0 ? 0 : 8;
    for (let col = 0; col < 3; col++) px(c, '#a99470', col * 16 + off, row * 8, 1, 8);
  }
  speckle(c, ['#b9a37d'], 0, 0, 32, 32, 10, seed + 3);
}

function road(c: Ctx, seed: number) {
  px(c, '#4b4d55', 0, 0, 32, 32);
  speckle(c, ['#555862', '#41434a', '#5c5f69'], 0, 0, 32, 32, 90, seed);
}

function granite(c: Ctx, seed: number, base: string, dots: string[], grout: string) {
  px(c, base, 0, 0, 32, 32);
  speckle(c, dots, 0, 0, 32, 32, 60, seed);
  px(c, grout, 0, 31, 32, 1);
  px(c, grout, 31, 0, 1, 32);
  px(c, 'rgba(255,255,255,0.25)', 0, 0, 32, 1);
}

function carpet(c: Ctx) {
  px(c, '#97222f', 0, 0, 32, 32);
  speckle(c, ['#a22a38', '#8a1d29'], 0, 0, 32, 32, 40, 11);
  px(c, '#d6a93a', 0, 0, 2, 32);
  px(c, '#d6a93a', 30, 0, 2, 32);
  px(c, '#7a1822', 2, 0, 1, 32);
  px(c, '#7a1822', 29, 0, 1, 32);
}

function wallTop(c: Ctx) {
  px(c, '#e9e1d0', 0, 0, 32, 32);
  px(c, '#d8cdb7', 0, 28, 32, 4);
  px(c, '#f5efe3', 0, 0, 32, 2);
}

function wallFace(c: Ctx) {
  vgrad(c, 0, 0, 32, 32, [
    [0, '#f6efe0'],
    [1, '#e8dcc5'],
  ]);
  px(c, '#8a6a4a', 0, 27, 32, 5);
  px(c, '#a5825d', 0, 27, 32, 1);
}

function door(c: Ctx) {
  px(c, '#e9e1d0', 0, 0, 32, 32);
  px(c, '#5a3418', 2, 0, 28, 32);
  px(c, '#7a4a24', 4, 2, 11, 30);
  px(c, '#7a4a24', 17, 2, 11, 30);
  px(c, '#8d5a2e', 5, 3, 9, 12);
  px(c, '#8d5a2e', 18, 3, 9, 12);
  px(c, '#8d5a2e', 5, 17, 9, 13);
  px(c, '#8d5a2e', 18, 17, 9, 13);
  px(c, '#e3b74a', 14, 16, 1, 3);
  px(c, '#e3b74a', 17, 16, 1, 3);
}

function pew(c: Ctx) {
  granite(c, 5, '#e2d8c6', ['#d6cab5', '#ece4d6'], '#cfc3ad');
  px(c, 'rgba(0,0,0,0.18)', 0, 22, 32, 6);
  px(c, '#5b3519', 0, 3, 32, 6); // encosto
  px(c, '#744420', 0, 3, 32, 2);
  px(c, '#8a5428', 0, 10, 32, 11); // assento
  px(c, '#a06636', 0, 10, 32, 2);
  px(c, '#5b3519', 0, 20, 32, 2);
  for (let x = 0; x < 32; x += 8) px(c, 'rgba(0,0,0,0.08)', x, 12, 1, 8);
}

function fence(c: Ctx) {
  paving(c, 3);
  px(c, 'rgba(0,0,0,0.18)', 0, 26, 32, 4);
  px(c, '#2f2a26', 0, 6, 32, 2);
  px(c, '#2f2a26', 0, 22, 32, 2);
  for (let x = 1; x < 32; x += 4) {
    px(c, '#3a3430', x, 2, 2, 24);
    px(c, '#5a524c', x, 2, 1, 24);
    px(c, '#3a3430', x, 0, 2, 2);
  }
}

function flowerbed(c: Ctx, seed: number) {
  px(c, '#8b4a2b', 0, 0, 32, 32);
  px(c, '#a85d38', 0, 0, 32, 2);
  px(c, '#6e3820', 0, 30, 32, 2);
  px(c, '#4f8a3a', 3, 3, 26, 25);
  speckle(c, ['#5f9c48', '#43792f'], 3, 3, 26, 25, 50, seed);
  const r = rng(seed + 1);
  const cols = ['#f06292', '#ffd54f', '#ffffff', '#ba68c8'];
  for (let i = 0; i < 9; i++) {
    const x = 5 + Math.floor(r() * 21);
    const y = 5 + Math.floor(r() * 19);
    const col = cols[i % cols.length];
    px(c, col, x, y, 3, 3);
    px(c, '#fff59d', x + 1, y + 1, 1, 1);
  }
}

const DRAWERS: Record<string, (c: Ctx, v: number) => void> = {
  ',': (c, v) => grass(c, 101 + v * 31),
  '=': (c, v) => paving(c, 7 + v * 13),
  R: (c, v) => road(c, 55 + v * 17),
  '.': (c, v) => granite(c, 21 + v * 5, '#e2d8c6', ['#d6cab5', '#ece4d6', '#cbbfa9'], '#cfc3ad'),
  S: (c, v) => granite(c, 61 + v * 5, '#cdb795', ['#bfa883', '#d9c6a6', '#b39b76'], '#b8a17c'),
  C: (c) => carpet(c),
  '#': (c) => wallTop(c),
  V: (c) => wallFace(c),
  D: (c) => door(c),
  P: (c) => pew(c),
  G: (c) => fence(c),
  F: (c, v) => flowerbed(c, 300 + v),
};

export function tileKey(ch: string, variant: number): string {
  return `tile-${ch}-${variant}`;
}

export function createTiles(scene: Phaser.Scene): void {
  for (const [ch, draw] of Object.entries(DRAWERS)) {
    for (let v = 0; v < TILE_VARIANTS; v++) canvasTexture(scene, tileKey(ch, v), TILE, TILE, (c) => draw(c, v));
  }
}

/** Tiles que realmente têm desenho próprio (os demais usam o chão). */
export function hasOwnTile(ch: string): boolean {
  return ch in DRAWERS;
}
