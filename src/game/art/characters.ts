import Phaser from 'phaser';
import { px, pxEllipse, type Ctx } from './canvas';

// Personagens em pixel art 32x48 com 3 direções (baixo, cima, lado) x 4 quadros de caminhada.
// Baseados nas descrições de requisitos/dicisoes.md (arte original, não derivada de fotos).

export const CHAR_W = 32;
export const CHAR_H = 48;
export const DIRS = ['down', 'up', 'side'] as const;
export type Dir = (typeof DIRS)[number];
const FRAMES = 4;

export interface Look {
  skin: string;
  skinShade: string;
  skinHi: string;
  hair: string;
  hairHi: string;
  hairShade: string;
  eyes: string;
  lips: string;
  shirt: string;
  shirtHi: string;
  shirtShade: string;
  pants: string;
  pantsShade: string;
  pantsHi: string;
  shoes: string;
  glasses?: boolean;
  beard?: string;
  longHair?: boolean;
  robe?: boolean;
  /** cor do cabelo grisalho/curto do padre */
  bald?: boolean;
}

const BASE_ALEX: Look = {
  skin: '#e9b892',
  skinShade: '#c98f6c',
  skinHi: '#f6d0b0',
  hair: '#2b1a10',
  hairHi: '#4d3220',
  hairShade: '#1a0f09',
  eyes: '#3b2414',
  lips: '#a65a4a',
  shirt: '#202027',
  shirtHi: '#383843',
  shirtShade: '#121216',
  pants: '#40618f',
  pantsShade: '#2e4a70',
  pantsHi: '#5679aa',
  shoes: '#141414',
  glasses: true,
  beard: '#2f1e13',
};

export const LOOKS: Record<string, Look> = {
  'alex-comum': BASE_ALEX,
  'alex-acolito': { ...BASE_ALEX, robe: true },
  heliara: {
    skin: '#dda27c',
    skinShade: '#bb7f5c',
    skinHi: '#eebc98',
    hair: '#25160e',
    hairHi: '#45291a',
    hairShade: '#140b06',
    eyes: '#2e1a0e',
    lips: '#b24f5b',
    shirt: '#1f1f26',
    shirtHi: '#363642',
    shirtShade: '#111115',
    pants: '#4b6da3',
    pantsShade: '#36537f',
    pantsHi: '#6387bf',
    shoes: '#1d1d1d',
    longHair: true,
  },
  padre: {
    skin: '#eec29f',
    skinShade: '#cc9c7a',
    skinHi: '#f8d8bd',
    hair: '#8a8a8a',
    hairHi: '#b0b0b0',
    hairShade: '#5e5e5e',
    eyes: '#2b2b2b',
    lips: '#a8665a',
    shirt: '#26262c',
    shirtHi: '#3a3a44',
    shirtShade: '#141418',
    pants: '#26262c',
    pantsShade: '#18181c',
    pantsHi: '#34343c',
    shoes: '#111111',
    bald: true,
  },
};

// ---------- partes ----------

type P = (color: string, x: number, y: number, w?: number, h?: number) => void;

function painter(c: Ctx, ox: number, oy: number, s = 1): P {
  return (color, x, y, w = 1, h = 1) => px(c, color, ox + x * s, oy + y * s, w * s, h * s);
}

/** Cabeça de frente. Coordenadas no quadro 32x48 (cabeça ocupa ~x8..23, y2..21). */
function headFront(p: P, L: Look) {
  // cabelo longo por trás
  if (L.longHair) {
    p(L.hairShade, 6, 8, 20, 22);
    p(L.hair, 7, 8, 18, 21);
  }
  // orelhas
  p(L.skin, 8, 12, 1, 4);
  p(L.skin, 23, 12, 1, 4);
  p(L.skinShade, 8, 13, 1, 2);
  p(L.skinShade, 23, 13, 1, 2);
  // rosto
  p(L.skin, 9, 7, 14, 12);
  p(L.skin, 10, 19, 12, 1);
  p(L.skin, 11, 20, 10, 1);
  p(L.skinShade, 21, 9, 2, 10); // sombra lateral
  p(L.skinShade, 12, 20, 8, 1);
  p(L.skinHi, 10, 9, 2, 3);
  // cabelo
  if (L.bald) {
    p(L.hair, 9, 6, 14, 2);
    p(L.hair, 8, 8, 2, 5);
    p(L.hair, 22, 8, 2, 5);
    p(L.hairHi, 11, 6, 6, 1);
  } else if (L.longHair) {
    p(L.hair, 10, 2, 12, 1);
    p(L.hair, 8, 3, 16, 5);
    p(L.hair, 9, 8, 6, 2); // franja lado esquerdo
    p(L.hair, 17, 8, 6, 1);
    p(L.hair, 7, 8, 3, 14);
    p(L.hair, 22, 8, 3, 14);
    p(L.hairHi, 11, 3, 4, 1);
    p(L.hairHi, 18, 4, 3, 1);
    p(L.hairShade, 15, 3, 1, 5); // risca
  } else {
    // Alex: volume em cima penteado para trás, laterais baixas (degradê)
    p(L.hair, 11, 0, 10, 1);
    p(L.hair, 10, 1, 12, 2);
    p(L.hair, 9, 3, 14, 4);
    p(L.hair, 11, 7, 10, 1);
    p('rgba(43,26,16,0.75)', 9, 7, 2, 4);
    p('rgba(43,26,16,0.75)', 21, 7, 2, 4);
    p(L.hairHi, 13, 1, 6, 1);
    p(L.hairHi, 12, 3, 3, 1);
    p(L.hairHi, 17, 2, 3, 1);
    p(L.hairShade, 9, 6, 14, 1);
  }
  // sobrancelhas
  p(L.hairShade, 11, 11, 3, 1);
  p(L.hairShade, 18, 11, 3, 1);
  // olhos
  p('#ffffff', 11, 13, 3, 2);
  p('#ffffff', 18, 13, 3, 2);
  p(L.eyes, 12, 13, 2, 2);
  p(L.eyes, 19, 13, 2, 2);
  p('#ffffff', 12, 13, 1, 1);
  p('#ffffff', 19, 13, 1, 1);
  if (L.longHair) {
    p(L.hairShade, 10, 12, 4, 1); // cílios
    p(L.hairShade, 18, 12, 4, 1);
    p('#e89a8a', 10, 16, 2, 1); // blush
    p('#e89a8a', 20, 16, 2, 1);
  }
  // nariz
  p(L.skinShade, 15, 15, 2, 2);
  p(L.skinHi, 15, 14, 1, 1);
  // barba (Alex)
  if (L.beard) {
    p(L.beard, 9, 15, 2, 4);
    p(L.beard, 21, 15, 2, 4);
    p(L.beard, 10, 18, 12, 2);
    p(L.beard, 11, 20, 10, 1);
    p(L.beard, 13, 17, 6, 1); // bigode
  }
  // boca (sorriso aberto)
  if (L.beard) {
    p('#ffffff', 14, 18, 4, 1);
    p(L.lips, 14, 19, 4, 1);
  } else {
    p(L.lips, 14, 18, 4, 1);
    p(L.skinShade, 14, 19, 4, 1);
  }
  p(L.lips, 13, 17, 1, 1);
  p(L.lips, 18, 17, 1, 1);
  // óculos redondos estilo Harry Potter
  if (L.glasses) {
    const g = '#141414';
    for (const cx of [12, 19]) {
      p(g, cx - 2, 11, 4, 1);
      p(g, cx - 2, 16, 4, 1);
      p(g, cx - 3, 12, 1, 4);
      p(g, cx + 2, 12, 1, 4);
      p('rgba(190,225,255,0.28)', cx - 2, 12, 4, 4);
    }
    p(g, 15, 13, 2, 1); // ponte
    p(g, 8, 13, 1, 1);
    p(g, 23, 13, 1, 1);
  }
}

function headBack(p: P, L: Look) {
  p(L.skin, 8, 12, 1, 4);
  p(L.skin, 23, 12, 1, 4);
  if (L.longHair) {
    p(L.hairShade, 7, 3, 18, 28);
    p(L.hair, 8, 2, 16, 28);
    p(L.hairHi, 11, 4, 3, 10);
    p(L.hairHi, 18, 6, 2, 10);
    p(L.hairShade, 15, 2, 1, 26);
    return;
  }
  p(L.skin, 11, 18, 10, 3); // nuca
  p(L.hair, 11, 1, 10, 1);
  p(L.hair, 9, 2, 14, 16);
  p(L.hair, 10, 18, 12, 1);
  p(L.hairHi, 12, 3, 6, 2);
  p(L.hairShade, 9, 15, 14, 2);
  if (L.bald) p(L.skin, 11, 3, 10, 6);
}

function headSide(p: P, L: Look) {
  if (L.longHair) {
    p(L.hairShade, 8, 6, 8, 25);
    p(L.hair, 9, 5, 7, 25);
  }
  p(L.skin, 11, 6, 11, 13);
  p(L.skin, 12, 19, 9, 2);
  p(L.skin, 22, 14, 1, 3); // nariz
  p(L.skinShade, 12, 19, 5, 2);
  p(L.skin, 13, 12, 2, 4); // orelha
  p(L.skinShade, 13, 13, 1, 2);
  if (L.bald) {
    p(L.hair, 10, 6, 5, 6);
  } else if (L.longHair) {
    p(L.hair, 10, 2, 12, 5);
    p(L.hair, 19, 7, 4, 2);
    p(L.hairHi, 14, 3, 5, 1);
  } else {
    p(L.hair, 11, 1, 10, 2);
    p(L.hair, 9, 3, 13, 4);
    p(L.hair, 10, 7, 4, 5);
    p(L.hairHi, 14, 2, 5, 1);
  }
  p(L.hairShade, 18, 11, 3, 1); // sobrancelha
  p('#ffffff', 18, 13, 3, 2);
  p(L.eyes, 19, 13, 2, 2);
  p(L.lips, 19, 18, 3, 1);
  if (L.beard) {
    p(L.beard, 13, 16, 3, 4);
    p(L.beard, 14, 19, 8, 2);
    p(L.beard, 19, 17, 3, 1);
  }
  if (L.glasses) {
    const g = '#141414';
    p(g, 17, 11, 4, 1);
    p(g, 17, 16, 4, 1);
    p(g, 21, 12, 1, 4);
    p(g, 16, 12, 1, 4);
    p('rgba(190,225,255,0.28)', 17, 12, 4, 4);
    p(g, 13, 13, 3, 1);
  }
}

/** Corpo de frente/costas. legL/legR: deslocamento vertical das pernas; armL/armR: balanço. */
function bodyFrontBack(p: P, L: Look, legL: number, legR: number, armL: number, armR: number, back: boolean) {
  if (L.robe) {
    // túnica branca (alva) até os tornozelos, com cíngulo
    p('#141414', 10, 44 + Math.min(0, legL), 5, 2);
    p('#141414', 17, 44 + Math.min(0, legR), 5, 2);
    p('#e7e7e0', 8, 22, 16, 23);
    p('#f8f8f4', 9, 22, 13, 22);
    p('#dcdcd3', 7, 38, 18, 6);
    p('#f4f4ef', 8, 38, 15, 5);
    p('#d5d5cc', 12, 26, 1, 18); // pregas
    p('#d5d5cc', 19, 27, 1, 17);
    p('#cfcfc6', 21, 23, 2, 21);
    p('#cbb27a', 8, 31, 16, 1); // cíngulo
    if (!back) {
      p('#cbb27a', 18, 32, 1, 7);
      p('#b39758', 18, 39, 2, 1);
    }
    // mangas largas
    p('#e9e9e2', 4, 23 + armL, 5, 11);
    p('#e9e9e2', 23, 23 + armR, 5, 11);
    p('#f8f8f4', 5, 23 + armL, 3, 10);
    p('#f8f8f4', 24, 23 + armR, 3, 10);
    p(L.skin, 5, 34 + armL, 3, 2);
    p(L.skin, 24, 34 + armR, 3, 2);
    if (!back) p('#ecece6', 13, 22, 6, 2); // gola
    return;
  }
  // pernas (jeans) e sapatos
  p(L.pants, 10, 33, 6, 10 + legL);
  p(L.pants, 16, 33, 6, 10 + legR);
  p(L.pantsShade, 15, 34, 2, 9);
  p(L.pantsHi, 11, 34, 1, 7 + legL);
  p(L.pantsShade, 20, 34, 2, 9 + legR);
  p(L.shoes, 9, 42 + legL, 7, 3);
  p(L.shoes, 16, 42 + legR, 7, 3);
  p('#3a3a3a', 10, 42 + legL, 5, 1);
  p('#3a3a3a', 17, 42 + legR, 5, 1);
  // tronco (camisa preta)
  p(L.shirt, 9, 22, 14, 12);
  p(L.shirt, 10, 21, 12, 1);
  p(L.shirtHi, 10, 23, 2, 9);
  p(L.shirtShade, 20, 23, 2, 10);
  p(L.pantsShade, 9, 33, 14, 1); // cós
  if (!back) {
    p(L.skin, 14, 21, 4, 2); // pescoço
    p(L.shirtShade, 13, 22, 6, 1); // gola
  }
  // braços
  p(L.shirt, 6, 22 + armL, 3, 7);
  p(L.shirt, 23, 22 + armR, 3, 7);
  p(L.skin, 6, 29 + armL, 3, 4);
  p(L.skin, 23, 29 + armR, 3, 4);
  p(L.skinShade, 6, 32 + armL, 3, 1);
  p(L.skinShade, 23, 32 + armR, 3, 1);
}

function bodySide(p: P, L: Look, stride: number) {
  // stride: -2..2 (perna da frente avança)
  if (L.robe) {
    p('#141414', 13 + stride, 44, 6, 2);
    p('#141414', 13 - stride, 44, 5, 2);
    p('#e7e7e0', 11, 22, 11, 23);
    p('#f8f8f4', 12, 22, 8, 22);
    p('#dcdcd3', 10, 38, 13, 6);
    p('#cbb27a', 11, 31, 11, 1);
    p('#e9e9e2', 14 + stride, 23, 5, 11);
    p('#f8f8f4', 15 + stride, 23, 3, 10);
    p(L.skin, 15 + stride, 34, 3, 2);
    return;
  }
  p(L.pantsShade, 13 - stride, 33, 5, 10);
  p(L.shoes, 12 - stride, 42, 7, 3);
  p(L.pants, 13 + stride, 33, 5, 10);
  p(L.pantsHi, 14 + stride, 34, 1, 7);
  p(L.shoes, 13 + stride, 42, 8, 3);
  p('#3a3a3a', 14 + stride, 42, 6, 1);
  p(L.shirt, 11, 22, 10, 12);
  p(L.shirtHi, 12, 23, 2, 9);
  p(L.shirtShade, 19, 23, 2, 10);
  p(L.pantsShade, 11, 33, 10, 1);
  p(L.skin, 15, 21, 4, 2);
  // braço visível balançando
  p(L.shirtShade, 14 - stride, 23, 4, 7);
  p(L.shirt, 14 - stride, 22, 3, 7);
  p(L.skin, 14 - stride, 29, 3, 4);
}

/** Contorno escuro de 1px ao redor da silhueta (legibilidade no celular). */
function outline(c: Ctx, x0: number, y0: number, w: number, h: number) {
  const img = c.getImageData(x0, y0, w, h);
  const d = img.data;
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40;
  const marks: number[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (solid(x, y)) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) marks.push(x, y);
    }
  }
  c.fillStyle = 'rgba(28,18,16,0.9)';
  for (let i = 0; i < marks.length; i += 2) c.fillRect(x0 + marks[i], y0 + marks[i + 1], 1, 1);
}

function drawFrame(c: Ctx, L: Look, dir: Dir, f: number, ox: number, oy: number) {
  const bob = f === 1 || f === 3 ? -1 : 0;
  const p = painter(c, ox, oy);
  const pb = painter(c, ox, oy + bob);
  if (dir === 'side') {
    const stride = [0, 2, 0, -2][f];
    bodySide(pb, L, stride);
    headSide(pb, L);
  } else {
    const legL = f === 1 ? -2 : 0;
    const legR = f === 3 ? -2 : 0;
    const armL = f === 1 ? 1 : f === 3 ? -1 : 0;
    const armR = -armL;
    const back = dir === 'up';
    if (back && L.longHair) headBack(pb, L);
    bodyFrontBack(f === 0 || f === 2 ? p : pb, L, legL, legR, armL, armR, back);
    if (back) {
      if (!L.longHair) headBack(pb, L);
    } else {
      headFront(pb, L);
      if (L.longHair) {
        // mechas da frente por cima dos ombros
        pb(L.hair, 7, 20, 3, 9);
        pb(L.hair, 22, 20, 3, 9);
        pb(L.hairHi, 8, 21, 1, 6);
      }
    }
  }
  outline(c, ox, oy, CHAR_W, CHAR_H);
}

/** Cria a textura com todos os quadros e as animações `${key}-walk-${dir}` e `${key}-idle-${dir}`. */
export function createCharacter(scene: Phaser.Scene, key: string, L: Look): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, CHAR_W * FRAMES, CHAR_H * DIRS.length);
  if (!tex) return;
  const c = tex.getContext();
  c.imageSmoothingEnabled = false;
  DIRS.forEach((dir, di) => {
    for (let f = 0; f < FRAMES; f++) {
      drawFrame(c, L, dir, f, f * CHAR_W, di * CHAR_H);
      tex.add(`${dir}-${f}`, 0, f * CHAR_W, di * CHAR_H, CHAR_W, CHAR_H);
    }
  });
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  for (const dir of DIRS) {
    scene.anims.create({
      key: `${key}-walk-${dir}`,
      frames: [0, 1, 2, 3].map((f) => ({ key, frame: `${dir}-${f}` })),
      frameRate: 8,
      repeat: -1,
    });
    scene.anims.create({ key: `${key}-idle-${dir}`, frames: [{ key, frame: `${dir}-0` }], frameRate: 1 });
  }
}

export function createCharacters(scene: Phaser.Scene): void {
  for (const [key, look] of Object.entries(LOOKS)) {
    createCharacter(scene, key, look);
  }
  // sombra no chão
  if (!scene.textures.exists('shadow')) {
    const t = scene.textures.createCanvas('shadow', 24, 8);
    if (t) {
      pxEllipse(t.getContext(), 'rgba(0,0,0,0.28)', 12, 4, 11, 3);
      t.refresh();
    }
  }
}
