import Phaser from 'phaser';
import { canvasTexture, px, pxEllipse, pxLine, type Ctx } from './canvas';

// Ícones 32x32 dos objetos litúrgicos (usados nas lições, missões e folheto).

const GOLD = '#d9a93a';
const GOLD_HI = '#f4d77a';
const GOLD_DK = '#9c7322';
const LINEN = '#fbfaf4';
const LINEN_SH = '#d9d6c9';

function outline(c: Ctx) {
  const img = c.getImageData(0, 0, 32, 32);
  const d = img.data;
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < 32 && y < 32 && d[(y * 32 + x) * 4 + 3] > 60;
  const marks: [number, number][] = [];
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) marks.push([x, y]);
  c.fillStyle = 'rgba(30,20,16,0.9)';
  for (const [x, y] of marks) c.fillRect(x, y, 1, 1);
}

const ICONS: Record<string, (c: Ctx) => void> = {
  'ic-missal': (c) => {
    px(c, '#6e1420', 4, 5, 24, 20);
    px(c, '#a02a3a', 5, 6, 21, 18);
    px(c, '#f3e8cc', 26, 6, 2, 18);
    px(c, GOLD, 14, 9, 3, 12);
    px(c, GOLD, 11, 12, 9, 3);
    ['#2f8a3c', '#c62828', GOLD, '#7b2fa0'].forEach((col, i) => px(c, col, 8 + i * 4, 24, 2, 6));
  },
  'ic-lecionario': (c) => {
    const books = [
      ['#1f5c2e', '#2f8a3c'],
      ['#7d1f2a', '#b02a3a'],
      ['#1f3f7d', '#2a62b8'],
    ];
    books.forEach(([d, l], i) => {
      px(c, d, 3 + i * 9, 6 + (i % 2) * 2, 8, 22);
      px(c, l, 4 + i * 9, 7 + (i % 2) * 2, 6, 20);
      px(c, GOLD, 5 + i * 9, 11 + (i % 2) * 2, 4, 1);
      px(c, GOLD, 5 + i * 9, 21 + (i % 2) * 2, 4, 1);
    });
  },
  'ic-evangeliario': (c) => {
    px(c, GOLD_DK, 5, 3, 22, 26);
    px(c, GOLD, 6, 4, 20, 24);
    px(c, GOLD_HI, 7, 5, 4, 22);
    px(c, '#c62828', 14, 8, 4, 16);
    px(c, '#c62828', 10, 13, 12, 4);
    for (const [x, y] of [[8, 6], [23, 6], [8, 25], [23, 25]]) px(c, '#3f8fd6', x, y, 2, 2);
  },
  'ic-folheto': (c) => {
    px(c, '#ffffff', 6, 3, 20, 26);
    px(c, '#eee9dc', 18, 3, 8, 26);
    px(c, '#7b2fa0', 9, 6, 6, 6);
    px(c, '#ffffff', 11, 7, 2, 4);
    px(c, '#ffffff', 10, 8, 4, 2);
    for (let y = 14; y < 27; y += 3) px(c, '#9aa0aa', 9, y, y % 2 ? 14 : 11, 1);
    px(c, GOLD, 17, 7, 6, 2);
  },
  'ic-calice': (c) => {
    pxEllipse(c, GOLD, 16, 6, 10, 3);
    px(c, GOLD, 6, 6, 21, 6);
    c.fillStyle = GOLD;
    c.beginPath();
    c.moveTo(6, 11);
    c.lineTo(26, 11);
    c.lineTo(18, 18);
    c.lineTo(14, 18);
    c.closePath();
    c.fill();
    px(c, GOLD_HI, 9, 7, 4, 7);
    px(c, GOLD_DK, 14, 18, 4, 6);
    pxEllipse(c, GOLD, 16, 20, 3, 2);
    pxEllipse(c, GOLD, 16, 27, 8, 3);
    px(c, GOLD_HI, 11, 26, 5, 1);
    px(c, '#8e1f3a', 9, 5, 14, 2);
  },
  'ic-patena': (c) => {
    pxEllipse(c, GOLD_DK, 16, 18, 14, 7);
    pxEllipse(c, GOLD, 16, 17, 13, 6);
    pxEllipse(c, GOLD_HI, 16, 16, 9, 3);
    pxEllipse(c, '#fffbe8', 16, 15, 7, 4);
    px(c, '#e7dcc0', 15, 13, 2, 5);
    px(c, '#e7dcc0', 13, 14, 6, 2);
  },
  'ic-corporal': (c) => {
    px(c, LINEN, 4, 8, 24, 18);
    px(c, LINEN_SH, 4, 16, 24, 1);
    px(c, LINEN_SH, 16, 8, 1, 18);
    px(c, '#c62828', 14, 20, 4, 1);
    px(c, '#c62828', 15, 19, 2, 4);
    px(c, 'rgba(0,0,0,0.08)', 4, 24, 24, 2);
  },
  'ic-galhetas': (c) => {
    for (const [x, liq] of [
      [4, 'rgba(160,210,240,0.95)'],
      [17, '#8e1f3a'],
    ] as const) {
      pxEllipse(c, 'rgba(225,238,246,0.95)', x + 6, 20, 6, 8);
      pxEllipse(c, liq, x + 6, 22, 5, 5);
      px(c, 'rgba(225,238,246,0.95)', x + 4, 6, 4, 8);
      px(c, GOLD, x + 3, 4, 6, 3);
      px(c, '#ffffff', x + 3, 15, 1, 8);
      px(c, 'rgba(225,238,246,0.95)', x + 11, 12, 2, 8);
    }
  },
  'ic-lavabo': (c) => {
    pxEllipse(c, '#9aa7b2', 16, 26, 14, 4);
    pxEllipse(c, '#c9d3da', 16, 24, 13, 4);
    pxEllipse(c, '#8fc6e8', 16, 24, 9, 2);
    px(c, '#c9d3da', 9, 6, 10, 14);
    px(c, '#e6ecf0', 10, 7, 3, 12);
    px(c, '#c9d3da', 19, 8, 6, 3);
    px(c, '#c9d3da', 4, 9, 5, 2);
    px(c, '#c9d3da', 4, 9, 2, 8);
    px(c, '#8fc6e8', 25, 11, 2, 7);
  },
  'ic-manustergio': (c) => {
    px(c, LINEN, 6, 6, 20, 22);
    px(c, LINEN_SH, 6, 13, 20, 1);
    px(c, LINEN_SH, 6, 21, 20, 1);
    px(c, '#c62828', 6, 25, 20, 1);
    px(c, '#c62828', 14, 8, 4, 1);
    px(c, '#c62828', 15, 7, 2, 4);
  },
  'ic-cruz': (c) => {
    px(c, '#7a4a24', 15, 12, 3, 20);
    px(c, GOLD, 14, 1, 5, 14);
    px(c, GOLD, 9, 5, 15, 4);
    px(c, GOLD_HI, 15, 2, 1, 12);
    px(c, '#e9c9a0', 15, 4, 3, 8);
    pxEllipse(c, GOLD, 16, 15, 3, 2);
  },
  'ic-vela': (c) => {
    px(c, GOLD_DK, 13, 22, 7, 10);
    px(c, GOLD, 10, 20, 13, 3);
    px(c, '#fffbe6', 13, 7, 7, 13);
    px(c, '#efe6c8', 18, 7, 2, 13);
    px(c, '#3a2a1a', 16, 5, 1, 2);
    pxEllipse(c, '#ffb300', 16, 3, 2, 3);
    px(c, '#fff3b0', 16, 2, 1, 2);
  },
  'ic-turibulo': (c) => {
    pxLine(c, GOLD_DK, 16, 0, 10, 14);
    pxLine(c, GOLD_DK, 16, 0, 22, 14);
    pxLine(c, GOLD_DK, 16, 0, 16, 14);
    pxEllipse(c, GOLD, 16, 18, 8, 5);
    px(c, GOLD, 8, 18, 17, 6);
    pxEllipse(c, GOLD_DK, 16, 24, 8, 3);
    px(c, GOLD_HI, 10, 17, 4, 4);
    px(c, GOLD_DK, 13, 27, 7, 3);
    for (const [x, y] of [[24, 10], [27, 6], [25, 2]]) pxEllipse(c, 'rgba(220,220,230,0.7)', x, y, 3, 2);
  },
  'ic-mitra': (c) => {
    c.fillStyle = '#fbf8ef';
    c.beginPath();
    c.moveTo(6, 28);
    c.lineTo(26, 28);
    c.lineTo(25, 10);
    c.lineTo(16, 1);
    c.lineTo(7, 10);
    c.closePath();
    c.fill();
    px(c, GOLD, 6, 24, 21, 4);
    px(c, GOLD, 15, 3, 3, 22);
    px(c, GOLD, 10, 12, 13, 3);
    px(c, '#c62828', 15, 25, 3, 2);
    px(c, GOLD, 8, 28, 2, 4);
    px(c, GOLD, 23, 28, 2, 4);
  },
  'ic-baculo': (c) => {
    px(c, GOLD_DK, 15, 12, 3, 20);
    px(c, GOLD, 15, 12, 1, 20);
    for (let a = 0; a < 300; a += 8) {
      const r = (a * Math.PI) / 180;
      px(c, GOLD, 18 + Math.cos(r - 1.6) * 6, 8 + Math.sin(r - 1.6) * 6, 3, 3);
    }
    pxEllipse(c, GOLD_HI, 16, 13, 3, 2);
  },
  'ic-solideu': (c) => {
    pxEllipse(c, '#6a1b5a', 16, 18, 12, 8);
    pxEllipse(c, '#8e2a7a', 15, 16, 9, 5);
    px(c, '#4a0f3e', 4, 22, 24, 3);
    px(c, '#b04a9a', 15, 10, 2, 2);
  },
  'ic-vimpa': (c) => {
    c.fillStyle = '#f2ecdc';
    c.beginPath();
    c.moveTo(4, 4);
    c.lineTo(28, 4);
    c.lineTo(26, 30);
    c.lineTo(6, 30);
    c.closePath();
    c.fill();
    px(c, GOLD, 4, 4, 24, 2);
    px(c, GOLD, 6, 27, 20, 2);
    px(c, '#ddd3bb', 12, 6, 1, 22);
    px(c, '#ddd3bb', 20, 6, 1, 22);
  },
};

export function createIcons(scene: Phaser.Scene): void {
  for (const [key, draw] of Object.entries(ICONS)) {
    canvasTexture(scene, key, 32, 32, (c) => {
      draw(c);
      outline(c);
    });
  }
}

/** Ícone de pessoa usa o retrato correspondente. */
const ALIASES: Record<string, string> = {
  'ic-acolito': 'portrait-alex-acolito',
  'ic-padre': 'portrait-padre',
  'ic-bispo': 'portrait-bispo',
  'ic-leitor': 'portrait-leitor',
  'ic-heliara': 'portrait-heliara',
};

export function iconKey(key: string): string {
  return ALIASES[key] ?? key;
}
