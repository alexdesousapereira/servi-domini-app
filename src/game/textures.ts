import Phaser from 'phaser';

// Arte PROVISÓRIA desenhada por código (research R8: placeholders primeiro).
// Será substituída por pixel art original em public/assets/ (tarefas de polimento).

export const TILE = 16;

/** Tiles que bloqueiam a passagem. */
export const SOLID_TILES = new Set(['#', 'W', 'T', 'P', 'A', 'K', 'F']);

type Draw = (g: Phaser.GameObjects.Graphics) => void;

function make(scene: Phaser.Scene, key: string, w: number, h: number, draw: Draw): void {
  if (scene.textures.exists(key)) return;
  const g = scene.add.graphics();
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

function tile(scene: Phaser.Scene, ch: string, draw: Draw): void {
  make(scene, `tile-${ch}`, TILE, TILE, draw);
}

export function createPlaceholderTextures(scene: Phaser.Scene): void {
  // ---- Tiles ----
  tile(scene, '.', (g) => {
    g.fillStyle(0xd8cfc0).fillRect(0, 0, 16, 16);
    g.fillStyle(0xcdc3b2).fillRect(0, 15, 16, 1).fillRect(15, 0, 1, 16);
  });
  tile(scene, 'S', (g) => {
    g.fillStyle(0xc9b38f).fillRect(0, 0, 16, 16);
    g.fillStyle(0xbba47e).fillRect(0, 15, 16, 1).fillRect(15, 0, 1, 16);
  });
  tile(scene, 'C', (g) => {
    g.fillStyle(0x9e2f33).fillRect(0, 0, 16, 16);
    g.fillStyle(0xb8454a).fillRect(1, 0, 1, 16).fillRect(14, 0, 1, 16);
  });
  tile(scene, '#', (g) => {
    g.fillStyle(0xefe9dd).fillRect(0, 0, 16, 16);
    g.fillStyle(0xd9d0bf).fillRect(0, 12, 16, 4);
  });
  tile(scene, 'W', (g) => {
    g.fillStyle(0xf1ede4).fillRect(0, 0, 16, 16);
    g.fillStyle(0xd7cfbf).fillRect(0, 0, 16, 1).fillRect(0, 8, 16, 1);
    g.fillStyle(0x7a8fb0).fillRect(6, 2, 4, 5);
  });
  tile(scene, ',', (g) => {
    g.fillStyle(0x5f9e4f).fillRect(0, 0, 16, 16);
    g.fillStyle(0x6fb05c).fillRect(3, 4, 1, 2).fillRect(11, 9, 1, 2).fillRect(7, 13, 1, 2);
  });
  tile(scene, '=', (g) => {
    g.fillStyle(0xbfae90).fillRect(0, 0, 16, 16);
    g.fillStyle(0xa8977a).fillRect(0, 7, 16, 1).fillRect(0, 15, 16, 1).fillRect(7, 0, 1, 7).fillRect(15, 8, 1, 7);
  });
  tile(scene, 'T', (g) => {
    g.fillStyle(0x5f9e4f).fillRect(0, 0, 16, 16);
    g.fillStyle(0x6b4a2b).fillRect(7, 10, 2, 6);
    g.fillStyle(0x2f6b34).fillCircle(8, 7, 7);
    g.fillStyle(0x3f8a43).fillCircle(6, 5, 3);
  });
  tile(scene, 'F', (g) => {
    g.fillStyle(0x6b4a2b).fillRect(0, 0, 16, 16);
    g.fillStyle(0x4f8f3f).fillRect(1, 1, 14, 14);
    g.fillStyle(0xe58fb5).fillCircle(5, 5, 2).fillCircle(11, 6, 2).fillCircle(7, 11, 2);
    g.fillStyle(0xfff3a0).fillCircle(5, 5, 1).fillCircle(11, 6, 1).fillCircle(7, 11, 1);
  });
  tile(scene, 'P', (g) => {
    g.fillStyle(0xd8cfc0).fillRect(0, 0, 16, 16);
    g.fillStyle(0x6e4524).fillRect(0, 2, 16, 5);
    g.fillStyle(0x87582f).fillRect(0, 8, 16, 6);
  });
  tile(scene, 'A', (g) => {
    g.fillStyle(0xf6f3ea).fillRect(0, 0, 16, 16);
    g.fillStyle(0xd4af37).fillRect(0, 0, 16, 2);
    g.fillStyle(0xe2dccd).fillRect(0, 14, 16, 2);
  });
  tile(scene, 'K', (g) => {
    g.fillStyle(0x6b4426).fillRect(0, 0, 16, 16);
    g.fillStyle(0x83552f).fillRect(1, 1, 14, 5);
    g.fillStyle(0x553419).fillRect(0, 15, 16, 1);
  });
  tile(scene, 'D', (g) => {
    g.fillStyle(0x5b3a1e).fillRect(0, 0, 16, 16);
    g.fillStyle(0x7a4f2a).fillRect(2, 2, 12, 14);
    g.fillStyle(0xd4af37).fillRect(11, 8, 2, 2);
  });

  // ---- Personagens (16x20) ----
  const person = (key: string, o: { skin: number; hair: number; shirt: number; legs: number; robe?: boolean; glasses?: boolean; beard?: boolean; longHair?: boolean }) =>
    make(scene, key, 16, 20, (g) => {
      g.fillStyle(0x000000, 0.25).fillEllipse(8, 19, 12, 3);
      if (o.longHair) g.fillStyle(o.hair).fillRect(3, 3, 10, 9);
      if (o.robe) {
        g.fillStyle(o.shirt).fillRect(3, 9, 10, 10);
        g.fillStyle(0xdedede).fillRect(3, 18, 10, 1).fillRect(7, 10, 1, 8);
      } else {
        g.fillStyle(o.shirt).fillRect(3, 9, 10, 6);
        g.fillStyle(o.legs).fillRect(4, 15, 3, 4).fillRect(9, 15, 3, 4);
      }
      g.fillStyle(o.skin).fillRect(4, 2, 8, 8);
      g.fillStyle(o.hair).fillRect(4, 1, 8, 3);
      if (o.beard) g.fillStyle(0x3b2a1e).fillRect(4, 8, 8, 2);
      if (o.glasses) {
        g.lineStyle(1, 0x111111).strokeCircle(6, 6, 1.6).strokeCircle(10, 6, 1.6);
        g.fillStyle(0x111111).fillRect(7, 6, 2, 1);
      } else {
        g.fillStyle(0x222222).fillRect(6, 5, 1, 2).fillRect(9, 5, 1, 2);
      }
      g.fillStyle(o.skin).fillRect(1, 10, 2, 5).fillRect(13, 10, 2, 5);
    });

  person('alex-comum', { skin: 0xe0ac8a, hair: 0x2b1d14, shirt: 0x3b6ea5, legs: 0x2b2b3a, glasses: true, beard: true });
  person('alex-acolito', { skin: 0xe0ac8a, hair: 0x2b1d14, shirt: 0xf7f7f7, legs: 0xf7f7f7, robe: true, glasses: true, beard: true });
  person('heliara', { skin: 0xd9a27e, hair: 0x2a1a12, shirt: 0x1d1d24, legs: 0x5b7fb0, longHair: true });
  person('padre', { skin: 0xe8b996, hair: 0x6b6b6b, shirt: 0x2a2a2a, legs: 0x2a2a2a, robe: true });

  // ---- Ícones de objetos (12x12) ----
  const icon = (key: string, draw: Draw) => make(scene, `obj-${key}`, 12, 12, draw);
  icon('armario', (g) => {
    g.fillStyle(0x4f2f17).fillRect(1, 0, 10, 12);
    g.fillStyle(0xf7f7f7).fillRect(3, 2, 6, 8);
  });
  icon('galhetas', (g) => {
    g.fillStyle(0xbfe3f2).fillRect(2, 4, 3, 7);
    g.fillStyle(0x8e1f3a).fillRect(7, 4, 3, 7);
    g.fillStyle(0xdddddd).fillRect(2, 2, 3, 2).fillRect(7, 2, 3, 2);
  });
  icon('calice', (g) => {
    g.fillStyle(0xd4af37).fillTriangle(2, 1, 10, 1, 6, 6).fillRect(5, 6, 2, 3).fillRect(3, 9, 6, 2);
  });
  icon('sineta', (g) => {
    g.fillStyle(0xd4af37).fillTriangle(6, 1, 1, 10, 11, 10);
    g.fillStyle(0x6b4426).fillRect(5, 0, 2, 2);
  });
  icon('missal', (g) => {
    g.fillStyle(0x8e1f2a).fillRect(1, 2, 10, 8);
    g.fillStyle(0xd4af37).fillRect(5, 4, 2, 4).fillRect(4, 5, 4, 1);
    g.fillStyle(0x2f7d32).fillRect(3, 10, 1, 2);
    g.fillStyle(0xc62828).fillRect(5, 10, 1, 2);
    g.fillStyle(0xf9d71c).fillRect(7, 10, 1, 2);
  });
  icon('lecionario', (g) => {
    g.fillStyle(0x1f4e8e).fillRect(0, 3, 4, 8);
    g.fillStyle(0x2f7d32).fillRect(4, 3, 4, 8);
    g.fillStyle(0x8e1f2a).fillRect(8, 3, 4, 8);
  });
  icon('imagem-aparecida', (g) => {
    g.fillStyle(0x1e3c8c).fillCircle(6, 6, 6);
    g.fillStyle(0x2a2a3a).fillTriangle(6, 2, 3, 11, 9, 11);
    g.fillStyle(0xd4af37).fillRect(4, 1, 4, 2);
  });
  icon('ambao', (g) => {
    g.fillStyle(0xf9f5ea).fillRect(2, 4, 8, 8);
    g.fillStyle(0xd4af37).fillRect(2, 3, 8, 1);
  });
  icon('altar', (g) => {
    g.fillStyle(0xd4af37).fillRect(5, 0, 2, 8).fillRect(3, 2, 6, 1);
  });

  // indicador de interação
  make(scene, 'hint', 6, 6, (g) => {
    g.fillStyle(0xffffff).fillTriangle(0, 0, 6, 0, 3, 5);
  });
}
