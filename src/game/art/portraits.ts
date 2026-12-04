import Phaser from 'phaser';
import { px, pxEllipse, rng, type Ctx } from './canvas';

// Retratos (bustos) detalhados para diálogos e cartões: grade 48x48 desenhada em escala 2 (96x96).
// Arte original baseada nas descrições do requisitos/dicisoes.md.

type P = (color: string, x: number, y: number, w?: number, h?: number) => void;
const S = 2;

function painter(c: Ctx): P {
  return (color, x, y, w = 1, h = 1) => px(c, color, x * S, y * S, w * S, h * S);
}

function ring(p: P, color: string, cx: number, cy: number, r: number) {
  for (let a = 0; a < 360; a += 6) {
    const x = Math.round(cx + Math.cos((a * Math.PI) / 180) * r);
    const y = Math.round(cy + Math.sin((a * Math.PI) / 180) * r);
    p(color, x, y);
  }
}

function outline(c: Ctx) {
  const w = c.canvas.width;
  const h = c.canvas.height;
  const img = c.getImageData(0, 0, w, h);
  const d = img.data;
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 60;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0); // coordenadas reais do canvas
  c.fillStyle = 'rgba(25,16,14,0.92)';
  for (let y = 0; y < h; y += S) {
    for (let x = 0; x < w; x += S) {
      if (solid(x, y)) continue;
      if (solid(x - S, y) || solid(x + S, y) || solid(x, y - S) || solid(x, y + S)) c.fillRect(x, y, S, S);
    }
  }
  c.restore();
}

interface Face {
  skin: string;
  shade: string;
  hi: string;
  eyes: string;
  brows: string;
  lips: string;
}

function face(p: P, f: Face, smileTeeth = true) {
  // orelhas
  p(f.skin, 11, 19, 2, 7);
  p(f.skin, 35, 19, 2, 7);
  p(f.shade, 12, 21, 1, 3);
  p(f.shade, 35, 21, 1, 3);
  // rosto
  p(f.skin, 13, 11, 22, 19);
  p(f.skin, 14, 30, 20, 2);
  p(f.skin, 16, 32, 16, 2);
  p(f.skin, 19, 34, 10, 1);
  p(f.shade, 31, 13, 4, 17);
  p(f.shade, 29, 30, 3, 3);
  p(f.hi, 15, 13, 4, 6);
  // sobrancelhas grossas
  p(f.brows, 16, 15, 6, 2);
  p(f.brows, 26, 15, 6, 2);
  // olhos
  p('#ffffff', 17, 18, 4, 3);
  p('#ffffff', 27, 18, 4, 3);
  p(f.eyes, 18, 18, 2, 3);
  p(f.eyes, 28, 18, 2, 3);
  p('#ffffff', 18, 18, 1, 1);
  p('#ffffff', 28, 18, 1, 1);
  // nariz
  p(f.shade, 23, 21, 2, 4);
  p(f.shade, 22, 24, 4, 1);
  p(f.hi, 23, 20, 1, 2);
  // boca sorrindo
  if (smileTeeth) {
    p(f.lips, 19, 27, 10, 3);
    p('#ffffff', 20, 27, 8, 1);
    p('#f3e9e2', 20, 28, 8, 1);
    p(f.lips, 18, 26, 1, 1);
    p(f.lips, 29, 26, 1, 1);
  } else {
    p(f.lips, 20, 28, 8, 1);
    p(f.lips, 19, 27, 1, 1);
    p(f.lips, 28, 27, 1, 1);
  }
}

function roundGlasses(p: P) {
  const g = '#151515';
  for (const cx of [19, 29]) {
    p('rgba(200,230,255,0.25)', cx - 3, 16, 7, 6);
    ring(p, g, cx, 19, 4);
  }
  p(g, 23, 18, 2, 1);
  p(g, 12, 18, 3, 1);
  p(g, 33, 18, 3, 1);
  p('rgba(255,255,255,0.6)', 16, 17, 1, 2);
  p('rgba(255,255,255,0.6)', 26, 17, 1, 2);
}

function shoulders(c: Ctx, shirt: string, shade: string) {
  pxEllipse(c, shade, 48, 96, 44, 16);
  pxEllipse(c, shirt, 46, 96, 41, 15);
}

/** Alex: cabelo escuro curto com volume em cima e laterais baixas, barba cheia, óculos redondos, sorriso. */
function alex(c: Ctx, robe: boolean) {
  const p = painter(c);
  const hair = '#24160d';
  const hairHi = '#4a2f1c';
  const beard = '#2a1a10';
  shoulders(c, robe ? '#f6f6f1' : '#1e1e25', robe ? '#d8d8cf' : '#101014');
  if (robe) {
    px(c, '#e3e3da', 34, 74, 28, 6); // gola da túnica
    px(c, '#ffffff', 36, 74, 24, 2);
  } else {
    px(c, '#121216', 36, 76, 24, 4); // gola careca
  }
  p('#e2ad88', 20, 33, 8, 6); // pescoço
  p('#c58d6a', 20, 33, 8, 2);
  face(p, { skin: '#ecbd98', shade: '#cf9672', hi: '#f8d6b8', eyes: '#3a2415', brows: '#1e120a', lips: '#9b4b3e' });
  // cabelo: topo com volume penteado para cima/trás
  p(hair, 17, 3, 15, 1);
  p(hair, 15, 4, 19, 2);
  p(hair, 13, 6, 22, 5);
  p(hair, 14, 11, 4, 1);
  p(hair, 30, 11, 5, 1);
  p(hairHi, 18, 4, 8, 1);
  p(hairHi, 16, 6, 5, 1);
  p(hairHi, 24, 5, 6, 1);
  p(hairHi, 20, 8, 7, 1);
  // laterais baixas (degradê)
  p('rgba(36,22,13,0.85)', 12, 11, 2, 6);
  p('rgba(36,22,13,0.85)', 34, 11, 2, 6);
  p('rgba(36,22,13,0.45)', 12, 17, 2, 2);
  p('rgba(36,22,13,0.45)', 34, 17, 2, 2);
  // barba cheia aparada (costeletas → bochechas → queixo) e bigode
  p(beard, 12, 19, 3, 6);
  p(beard, 33, 19, 3, 6);
  p(beard, 13, 24, 4, 7);
  p(beard, 31, 24, 4, 7);
  p(beard, 15, 29, 18, 4);
  p(beard, 17, 33, 14, 2);
  p(beard, 20, 35, 8, 1);
  p(beard, 19, 25, 10, 2); // bigode
  const r = rng(7);
  for (let i = 0; i < 40; i++) p('#3d2818', 13 + Math.floor(r() * 22), 24 + Math.floor(r() * 11));
  // boca por cima da barba
  p('#9b4b3e', 19, 27, 10, 3);
  p('#ffffff', 20, 27, 8, 1);
  p('#f3e9e2', 20, 28, 8, 1);
  roundGlasses(p);
  outline(c);
}

/** Heliara: cabelo longo escuro ondulado, risca no meio, sorriso, camiseta preta estampada. */
function heliara(c: Ctx) {
  const p = painter(c);
  const hair = '#22140c';
  const hairHi = '#46291a';
  // cabelo por trás (longo)
  p(hair, 9, 8, 30, 36);
  p('#170d07', 10, 30, 28, 14);
  shoulders(c, '#1d1d24', '#0f0f13');
  px(c, '#d4a83a', 58, 84, 18, 4); // estampa
  px(c, '#d4a83a', 61, 90, 12, 3);
  px(c, '#e8c45a', 60, 86, 3, 2);
  p('#d39c78', 20, 33, 8, 5);
  p('#b8805e', 20, 33, 8, 2);
  face(p, { skin: '#e0a882', shade: '#c48862', hi: '#f0c5a2', eyes: '#2b180c', brows: '#1d1109', lips: '#b04a55' });
  // cílios e blush
  p('#1d1109', 16, 17, 5, 1);
  p('#1d1109', 27, 17, 5, 1);
  p('rgba(230,120,120,0.45)', 15, 23, 3, 2);
  p('rgba(230,120,120,0.45)', 30, 23, 3, 2);
  // cabelo da frente, risca no meio, ondas
  p(hair, 15, 4, 18, 3);
  p(hair, 13, 6, 22, 4);
  p(hair, 12, 10, 5, 8);
  p(hair, 31, 10, 5, 8);
  p(hair, 22, 10, 4, 2);
  p('#170d07', 23, 4, 1, 7); // risca
  p(hair, 10, 18, 4, 24);
  p(hair, 34, 18, 4, 24);
  p(hairHi, 17, 6, 4, 1);
  p(hairHi, 27, 6, 4, 1);
  p(hairHi, 11, 22, 1, 8);
  p(hairHi, 36, 24, 1, 8);
  p(hairHi, 12, 34, 1, 5);
  outline(c);
}

function padre(c: Ctx) {
  const p = painter(c);
  shoulders(c, '#202026', '#101013');
  px(c, '#ffffff', 42, 72, 12, 6); // colarinho clerical
  p('#e8b996', 20, 33, 8, 5);
  face(p, { skin: '#f0c6a3', shade: '#d3a07c', hi: '#fadcc3', eyes: '#2b2b2b', brows: '#777777', lips: '#a8665a' }, false);
  p('#8d8d8d', 13, 7, 22, 4);
  p('#8d8d8d', 12, 10, 3, 9);
  p('#8d8d8d', 33, 10, 3, 9);
  p('#b5b5b5', 17, 7, 8, 1);
  p('#f0c6a3', 16, 9, 14, 2); // entradas
  outline(c);
}

function bispo(c: Ctx) {
  const p = painter(c);
  shoulders(c, '#f4efe0', '#d8cfb6');
  px(c, '#d4a83a', 30, 78, 36, 4); // galão dourado da casula
  px(c, '#d4a83a', 46, 82, 4, 14);
  px(c, '#d4a83a', 42, 86, 12, 3); // cruz peitoral
  p('#e8b996', 20, 33, 8, 5);
  face(p, { skin: '#f0c6a3', shade: '#d3a07c', hi: '#fadcc3', eyes: '#2b2b2b', brows: '#9a9a9a', lips: '#a8665a' }, false);
  p('#a5a5a5', 12, 11, 3, 8);
  p('#a5a5a5', 33, 11, 3, 8);
  // mitra
  c.fillStyle = '#fbf8ef';
  c.beginPath();
  c.moveTo(13 * S, 12 * S);
  c.lineTo(35 * S, 12 * S);
  c.lineTo(33 * S, 0);
  c.lineTo(24 * S, -6 * S);
  c.lineTo(15 * S, 0);
  c.closePath();
  c.fill();
  p('#d4a83a', 13, 10, 22, 2);
  p('#d4a83a', 23, 0, 2, 10);
  p('#d4a83a', 19, 4, 10, 2);
  outline(c);
}

function leitor(c: Ctx) {
  const p = painter(c);
  shoulders(c, '#3a5a8c', '#2a4268');
  p('#c98f6c', 20, 33, 8, 5);
  face(p, { skin: '#d79e7a', shade: '#b98060', hi: '#e8b896', eyes: '#2b1a10', brows: '#2b1a10', lips: '#9b4b3e' });
  p('#3b2a1e', 13, 5, 22, 6);
  p('#3b2a1e', 12, 10, 3, 6);
  p('#3b2a1e', 33, 10, 3, 6);
  outline(c);
}

export function createPortraits(scene: Phaser.Scene): void {
  const make = (key: string, draw: (c: Ctx) => void) => {
    if (scene.textures.exists(key)) return;
    const t = scene.textures.createCanvas(key, 96, 112);
    if (!t) return;
    const c = t.getContext();
    c.imageSmoothingEnabled = false;
    c.save();
    c.translate(0, 6 * S); // espaço para a mitra
    draw(c);
    c.restore();
    t.refresh();
    t.setFilter(Phaser.Textures.FilterMode.NEAREST);
  };
  make('portrait-alex-comum', (c) => alex(c, false));
  make('portrait-alex-acolito', (c) => alex(c, true));
  make('portrait-heliara', heliara);
  make('portrait-padre', padre);
  make('portrait-bispo', bispo);
  make('portrait-leitor', leitor);
}
