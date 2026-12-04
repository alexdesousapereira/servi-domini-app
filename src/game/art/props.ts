import Phaser from 'phaser';
import { canvasTexture, px, pxEllipse, pxLine, rng, speckle, vgrad, type Ctx } from './canvas';

// Cenário e objetos, inspirados nas fotos da Paróquia N. Sra. Aparecida (arte original).

function bricks(c: Ctx, x: number, y: number, w: number, h: number, seed: number) {
  px(c, '#9a5a37', x, y, w, h);
  const r = rng(seed);
  for (let row = 0; row * 6 < h; row++) {
    const off = row % 2 ? 6 : 0;
    for (let col = -1; col * 12 < w; col++) {
      const bx = x + col * 12 + off;
      const by = y + row * 6;
      const tone = ['#c27d52', '#b87149', '#cc8a5d', '#b06a43'][Math.floor(r() * 4)];
      const x0 = Math.max(x, bx + 1);
      const x1 = Math.min(x + w, bx + 12);
      if (x1 > x0) {
        px(c, tone, x0, by + 1, x1 - x0, Math.min(5, y + h - by - 1));
        px(c, 'rgba(255,230,190,0.18)', x0, by + 1, x1 - x0, 1);
      }
    }
  }
}

function facade(c: Ctx) {
  const W = 384;
  const H = 256;
  // corpo creme com empena (telhado de duas águas, bem baixo)
  c.fillStyle = '#efd9a8';
  c.beginPath();
  c.moveTo(0, 60);
  c.lineTo(W / 2, 14);
  c.lineTo(W, 60);
  c.lineTo(W, H);
  c.lineTo(0, H);
  c.closePath();
  c.fill();
  // luz de fim de tarde
  const g = c.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, 'rgba(255,214,140,0.35)');
  g.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(120,80,40,0.18)');
  c.fillStyle = g;
  c.fillRect(0, 14, W, H);
  // beiral
  pxLine(c, '#cdb07a', 0, 60, W / 2, 14);
  pxLine(c, '#cdb07a', W / 2, 14, W, 60);
  pxLine(c, '#fff1cf', 0, 61, W / 2, 15);
  // painel central de tijolos
  const bx = 120;
  const bw = 144;
  c.save();
  c.beginPath();
  c.moveTo(bx, 46);
  c.lineTo(W / 2, 24);
  c.lineTo(bx + bw, 46);
  c.lineTo(bx + bw, H);
  c.lineTo(bx, H);
  c.closePath();
  c.clip();
  bricks(c, bx, 20, bw, H - 20, 4);
  c.restore();
  px(c, 'rgba(0,0,0,0.12)', bx + bw, 46, 3, 120);
  // cruz de vidro dourado
  px(c, '#e9c77e', 184, 36, 16, 112);
  px(c, '#e9c77e', 148, 62, 88, 14);
  px(c, '#f7e2a8', 186, 38, 4, 108);
  px(c, '#f7e2a8', 150, 64, 84, 3);
  for (let y = 44; y < 146; y += 10) px(c, '#c9a04f', 184, y, 16, 1);
  for (let x = 156; x < 236; x += 12) px(c, '#c9a04f', x, 62, 1, 14);
  // marquise de concreto
  px(c, '#e8e1d2', 96, 150, 192, 12);
  px(c, '#f7f2e8', 96, 150, 192, 2);
  px(c, '#b9ae98', 96, 162, 192, 4);
  pxEllipse(c, '#e2dacb', 192, 168, 44, 8);
  pxEllipse(c, '#f3eee4', 192, 166, 42, 5);
  px(c, 'rgba(0,0,0,0.22)', 104, 166, 176, 6);
  // porta de vidro com reflexo dourado
  px(c, '#6e3d1f', 156, 182, 72, 74);
  vgrad(c, 160, 186, 64, 70, [
    [0, '#f6cf7d'],
    [0.5, '#d99a4a'],
    [1, '#a8642c'],
  ]);
  px(c, '#6e3d1f', 191, 186, 2, 70);
  px(c, '#6e3d1f', 160, 214, 64, 2);
  px(c, 'rgba(255,255,255,0.35)', 166, 190, 3, 20);
  px(c, 'rgba(255,255,255,0.35)', 198, 190, 3, 20);
  // degraus
  px(c, '#cfc8bb', 140, 250, 104, 6);
  px(c, '#e6e0d5', 140, 250, 104, 1);
  // sombras e rodapé
  px(c, 'rgba(0,0,0,0.08)', 0, 236, W, 20);
  px(c, '#c9b07c', 0, 252, bx, 4);
  px(c, '#c9b07c', bx + bw, 252, W - bx - bw, 4);
  speckle(c, ['rgba(120,90,40,0.12)'], 0, 70, bx, 180, 120, 9);
  speckle(c, ['rgba(120,90,40,0.12)'], bx + bw, 70, W - bx - bw, 180, 120, 10);
  // recorta tudo o que ficou fora da silhueta do prédio (luz/sombras vazavam no céu)
  c.save();
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = '#000000'; // precisa ser opaco: destination-in multiplica pelo alpha
  c.beginPath();
  c.moveTo(0, 60);
  c.lineTo(W / 2, 13);
  c.lineTo(W, 60);
  c.lineTo(W, H);
  c.lineTo(0, H);
  c.closePath();
  c.fill();
  c.restore();
}

function tower(c: Ctx) {
  const H = 288;
  const col = '#efd9a8';
  const shade = '#c9ad78';
  px(c, col, 0, 0, 64, 18);
  px(c, '#fff0c8', 0, 0, 64, 2);
  px(c, shade, 0, 16, 64, 2);
  px(c, col, 2, 18, 14, H - 18);
  px(c, col, 48, 18, 14, H - 18);
  px(c, '#fff0c8', 2, 18, 3, H - 18);
  px(c, shade, 58, 18, 4, H - 18);
  px(c, shade, 12, 18, 4, H - 18);
  px(c, col, 2, 140, 60, 14);
  px(c, '#fff0c8', 2, 140, 60, 2);
  px(c, shade, 2, 152, 60, 2);
  // sino
  pxEllipse(c, '#b8892f', 32, 44, 9, 10);
  px(c, '#d9ad4a', 26, 38, 4, 10);
  px(c, '#8f6a22', 23, 52, 18, 3);
  px(c, '#4d3a14', 31, 55, 2, 3);
  px(c, '#6b5a3a', 31, 18, 2, 18);
  px(c, 'rgba(0,0,0,0.15)', 2, H - 20, 60, 20);
}

function palm(c: Ctx, seed: number) {
  pxEllipse(c, 'rgba(0,0,0,0.25)', 32, 108, 18, 4);
  const r = rng(seed);
  // tronco curvo
  for (let y = 108; y > 34; y--) {
    const t = (108 - y) / 74;
    const x = 30 + Math.sin(t * 1.6) * 6;
    px(c, '#7a5a3a', x - 3, y, 7, 1);
    px(c, '#9b7a52', x - 2, y, 2, 1);
    if (y % 6 === 0) px(c, '#5e4229', x - 3, y, 7, 1);
  }
  // folhas
  const cx = 36;
  const cy = 34;
  const leaves = [
    [-1, -0.35], [-0.8, 0.2], [-0.4, 0.55], [0.4, 0.6], [0.85, 0.25], [1, -0.3], [0.3, -0.9], [-0.35, -0.85],
  ];
  for (const [dx, dy] of leaves) {
    const len = 26 + r() * 6;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const x = cx + dx * i;
      const y = cy + dy * i + t * t * 10;
      px(c, '#2f6b2c', x - 1, y - 1, 3, 3);
      px(c, '#4f9a3e', x, y - 1, 2, 1);
      if (i % 3 === 0) {
        px(c, '#3e8a35', x - dy * 4, y + dx * 3, 2, 2);
        px(c, '#3e8a35', x + dy * 4, y - dx * 3 + 2, 2, 2);
      }
    }
  }
  pxEllipse(c, '#5b4022', cx, cy + 2, 4, 3);
}

function bench(c: Ctx) {
  px(c, 'rgba(0,0,0,0.22)', 4, 32, 56, 6);
  px(c, '#2e2a27', 6, 22, 3, 14);
  px(c, '#2e2a27', 55, 22, 3, 14);
  px(c, '#6e4524', 2, 6, 60, 6); // encosto
  px(c, '#8b5a30', 2, 6, 60, 2);
  px(c, '#8b5a30', 2, 16, 60, 5); // assento
  px(c, '#a46c3a', 2, 16, 60, 1);
  px(c, '#8b5a30', 2, 22, 60, 5);
  px(c, '#a46c3a', 2, 22, 60, 1);
  px(c, '#2e2a27', 6, 4, 3, 20);
  px(c, '#2e2a27', 55, 4, 3, 20);
}

function lamp(c: Ctx) {
  pxEllipse(c, 'rgba(0,0,0,0.25)', 12, 85, 8, 3);
  px(c, '#2b2b2f', 10, 18, 4, 68);
  px(c, '#44444a', 10, 18, 1, 68);
  px(c, '#2b2b2f', 6, 82, 12, 5);
  px(c, '#2b2b2f', 4, 4, 16, 3);
  px(c, '#ffe9a8', 6, 7, 12, 11);
  px(c, '#fff8d8', 8, 9, 4, 6);
  px(c, '#2b2b2f', 6, 17, 12, 2);
  px(c, '#2b2b2f', 11, 0, 2, 4);
}

function nicheAparecida(c: Ctx) {
  // painel redondo azul com peixes dourados (como na matriz)
  pxEllipse(c, '#13306b', 32, 28, 28, 27);
  pxEllipse(c, '#1f4a99', 32, 28, 26, 25);
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    px(c, '#2c5bb3', 32 + Math.cos(a) * 18, 28 + Math.sin(a) * 17, 2, 1);
  }
  const fish = (x: number, y: number, flip: boolean) => {
    px(c, '#f0c75a', x, y, 6, 2);
    px(c, '#f0c75a', flip ? x - 2 : x + 6, y - 1, 2, 4);
    px(c, '#fff0b0', x + 1, y, 2, 1);
  };
  fish(10, 12, false);
  fish(46, 14, true);
  fish(8, 36, false);
  fish(48, 40, true);
  fish(22, 50, false);
  fish(36, 6, true);
  // imagem de Nossa Senhora Aparecida
  pxEllipse(c, '#f6e7b0', 32, 30, 10, 14);
  c.fillStyle = '#1d2240';
  c.beginPath();
  c.moveTo(32, 18);
  c.lineTo(25, 42);
  c.lineTo(39, 42);
  c.closePath();
  c.fill();
  px(c, '#2c3566', 30, 22, 4, 18);
  px(c, '#e2b23c', 28, 14, 8, 4); // coroa
  px(c, '#e2b23c', 29, 12, 1, 2);
  px(c, '#e2b23c', 31, 11, 2, 3);
  px(c, '#e2b23c', 34, 12, 1, 2);
  px(c, '#6b3f2a', 31, 19, 2, 2);
  px(c, '#e2b23c', 27, 40, 10, 2);
}

function altar(c: Ctx) {
  px(c, 'rgba(0,0,0,0.22)', 4, 72, 120, 8);
  px(c, '#e8e2d4', 4, 26, 120, 48);
  px(c, '#f8f5ee', 4, 26, 120, 4);
  px(c, '#d2cbbb', 4, 66, 120, 8);
  // toalha
  px(c, '#ffffff', 0, 18, 128, 12);
  px(c, '#f1ede4', 0, 28, 128, 2);
  px(c, '#d6a93a', 0, 29, 128, 1);
  // relevo de cruz na frente
  px(c, '#cfc6b2', 60, 38, 8, 26);
  px(c, '#cfc6b2', 50, 46, 28, 7);
  // castiçais e flores
  for (const x of [14, 110]) {
    px(c, '#c9a13a', x, 6, 4, 14);
    px(c, '#fffbe6', x + 1, 0, 2, 7);
    px(c, '#ffc94a', x + 1, -1, 2, 2);
  }
  px(c, '#c9a13a', 62, 2, 4, 18); // crucifixo de altar
  px(c, '#c9a13a', 57, 6, 14, 3);
  for (let i = 0; i < 6; i++) {
    px(c, ['#ffffff', '#f48fb1', '#fff176'][i % 3], 26 + i * 4, 12 + (i % 2) * 2, 3, 3);
    px(c, ['#ffffff', '#f48fb1', '#fff176'][i % 3], 82 + i * 4, 12 + ((i + 1) % 2) * 2, 3, 3);
  }
  px(c, '#4e8a3e', 26, 16, 24, 2);
  px(c, '#4e8a3e', 82, 16, 24, 2);
}

function ambao(c: Ctx) {
  px(c, 'rgba(0,0,0,0.22)', 4, 46, 24, 6);
  px(c, '#7a4a24', 8, 18, 16, 30);
  px(c, '#9a6234', 8, 18, 3, 30);
  px(c, '#5e3818', 6, 10, 20, 10);
  px(c, '#f6f2e6', 9, 24, 14, 12); // tecido
  px(c, '#6a8f3a', 9, 34, 14, 2);
  px(c, '#d6a93a', 15, 26, 2, 7);
  px(c, '#d6a93a', 13, 28, 6, 2);
}

function plant(c: Ctx) {
  px(c, 'rgba(0,0,0,0.22)', 6, 44, 20, 4);
  px(c, '#b5653a', 9, 30, 14, 16);
  px(c, '#d07a48', 9, 30, 14, 3);
  for (const [x, y, w, h] of [
    [6, 8, 6, 18], [12, 2, 7, 26], [19, 6, 7, 20], [3, 16, 7, 10], [22, 14, 7, 12],
  ]) {
    px(c, '#2f7a3a', x, y, w, h);
    px(c, '#4fa055', x + 1, y + 1, 2, h - 4);
  }
}

function candleStand(c: Ctx) {
  px(c, 'rgba(0,0,0,0.2)', 2, 44, 12, 4);
  px(c, '#c9a13a', 6, 12, 4, 34);
  px(c, '#e8c25a', 6, 12, 1, 34);
  px(c, '#c9a13a', 2, 42, 12, 4);
  px(c, '#c9a13a', 3, 10, 10, 3);
  px(c, '#fffbe6', 6, 2, 4, 9);
  px(c, '#ffb300', 7, -1 + 1, 2, 3);
}

function chandelier(c: Ctx) {
  for (let i = 0; i < 360; i += 3) {
    const a = (i * Math.PI) / 180;
    px(c, 'rgba(40,30,20,0.55)', 48 + Math.cos(a) * 30, 36 + Math.sin(a) * 18, 2, 2);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const x = 48 + Math.cos(a) * 30;
    const y = 36 + Math.sin(a) * 18;
    pxEllipse(c, 'rgba(255,236,170,0.35)', x, y, 5, 4);
    px(c, '#fff7d6', x - 1, y - 1, 3, 3);
  }
  px(c, 'rgba(40,30,20,0.5)', 47, 0, 2, 36);
}

function wardrobe(c: Ctx) {
  px(c, 'rgba(0,0,0,0.25)', 4, 88, 88, 8);
  px(c, '#4a2b14', 2, 4, 92, 88);
  px(c, '#6b3f1f', 4, 10, 42, 78);
  px(c, '#6b3f1f', 50, 10, 42, 78);
  px(c, '#7e4c26', 8, 14, 34, 32);
  px(c, '#7e4c26', 54, 14, 34, 32);
  px(c, '#7e4c26', 8, 52, 34, 32);
  px(c, '#7e4c26', 54, 52, 34, 32);
  px(c, '#5a3318', 0, 0, 96, 6);
  px(c, '#8d5a2e', 0, 0, 96, 2);
  px(c, '#e3b74a', 44, 46, 2, 8);
  px(c, '#e3b74a', 50, 46, 2, 8);
  // túnica pendurada aparecendo
  px(c, '#f4f4ef', 46, 30, 4, 40);
}

function credence(c: Ctx) {
  px(c, 'rgba(0,0,0,0.22)', 4, 36, 152, 6);
  px(c, '#5e3818', 6, 18, 4, 20);
  px(c, '#5e3818', 150, 18, 4, 20);
  px(c, '#ffffff', 0, 4, 160, 18);
  px(c, '#f0ece2', 0, 18, 160, 4);
  px(c, '#d6a93a', 0, 20, 160, 1);
  px(c, '#e8e2d4', 0, 4, 160, 2);
}

function table(c: Ctx) {
  px(c, 'rgba(0,0,0,0.22)', 4, 56, 120, 8);
  px(c, '#5e3818', 8, 40, 5, 20);
  px(c, '#5e3818', 115, 40, 5, 20);
  px(c, '#7e4c26', 0, 8, 128, 36);
  px(c, '#9a6234', 0, 8, 128, 3);
  px(c, '#2f5d3a', 16, 12, 96, 26); // toalha verde
  px(c, '#3c7049', 16, 12, 96, 2);
  px(c, '#d6a93a', 16, 37, 96, 1);
  px(c, '#f2efe6', 30, 18, 18, 12); // folheto
  px(c, '#9aa0a8', 33, 21, 12, 1);
  px(c, '#9aa0a8', 33, 24, 10, 1);
  px(c, '#c62828', 80, 18, 16, 10);
}

function crucifix(c: Ctx) {
  px(c, '#5e3818', 10, 0, 5, 40);
  px(c, '#5e3818', 2, 8, 21, 5);
  px(c, '#e9c9a0', 11, 9, 3, 16);
  px(c, '#e9c9a0', 5, 9, 15, 2);
}

function lectern(c: Ctx) {
  px(c, 'rgba(0,0,0,0.22)', 4, 42, 24, 6);
  px(c, '#6b3f1f', 13, 14, 6, 30);
  px(c, '#5e3818', 6, 42, 20, 4);
  px(c, '#7e4c26', 2, 6, 28, 10);
  px(c, '#9a6234', 2, 6, 28, 2);
}

function bookstand(c: Ctx) {
  px(c, 'rgba(0,0,0,0.22)', 2, 36, 28, 4);
  px(c, '#6b3f1f', 2, 10, 28, 28);
  px(c, '#7e4c26', 4, 12, 24, 10);
  px(c, '#7e4c26', 4, 24, 24, 12);
  px(c, '#9a6234', 2, 10, 28, 2);
}

// ---- ícones de objetos interativos ----
function galhetas(c: Ctx) {
  for (const [x, liquid] of [
    [1, 'rgba(170,215,240,0.9)'],
    [9, '#8e1f3a'],
  ] as const) {
    px(c, 'rgba(220,235,245,0.9)', x, 6, 6, 11);
    px(c, liquid, x + 1, 9, 4, 7);
    px(c, '#ffffff', x + 1, 7, 1, 8);
    px(c, 'rgba(220,235,245,0.9)', x + 2, 2, 2, 4);
    px(c, '#c9a13a', x + 1, 1, 4, 2);
  }
}
function calice(c: Ctx) {
  pxEllipse(c, '#d4a83a', 7, 4, 6, 3);
  px(c, '#d4a83a', 2, 4, 11, 4);
  px(c, '#f2d77a', 3, 3, 3, 4);
  px(c, '#b8892f', 6, 8, 3, 6);
  px(c, '#d4a83a', 3, 14, 9, 3);
}
function sineta(c: Ctx) {
  px(c, '#6b3f1f', 6, 0, 3, 6);
  pxEllipse(c, '#d4a83a', 4, 11, 4, 4);
  pxEllipse(c, '#d4a83a', 11, 11, 4, 4);
  pxEllipse(c, '#e8c25a', 7, 9, 4, 4);
  px(c, '#fff0b0', 6, 7, 2, 2);
}
function missalIcon(c: Ctx) {
  px(c, '#6e1420', 0, 0, 24, 14);
  px(c, '#9c2232', 1, 1, 22, 12);
  px(c, '#f2e6c8', 23, 1, 1, 12);
  px(c, '#e2b23c', 10, 3, 3, 8);
  px(c, '#e2b23c', 8, 5, 7, 2);
  const cols = ['#2f7d32', '#c62828', '#e2b23c', '#6a1b9a'];
  cols.forEach((col, i) => px(c, col, 4 + i * 4, 13, 2, 5));
}
function lecionarioIcon(c: Ctx) {
  const cols = [
    ['#1f5c2e', '#2f7d42'],
    ['#7d1f2a', '#a22a38'],
    ['#1f3f7d', '#2a56a8'],
  ];
  cols.forEach(([d, l], i) => {
    px(c, d, i * 9, 2, 8, 14);
    px(c, l, i * 9 + 1, 3, 6, 12);
    px(c, '#e2b23c', i * 9 + 2, 6, 4, 1);
  });
}

export function createProps(scene: Phaser.Scene): void {
  canvasTexture(scene, 'facade', 384, 256, facade);
  canvasTexture(scene, 'tower', 64, 288, tower);
  canvasTexture(scene, 'palm', 64, 112, (c) => palm(c, 3));
  canvasTexture(scene, 'bench', 64, 40, bench);
  canvasTexture(scene, 'lamp', 24, 88, lamp);
  canvasTexture(scene, 'niche-aparecida', 64, 56, nicheAparecida);
  canvasTexture(scene, 'altar', 128, 80, altar);
  canvasTexture(scene, 'ambao', 32, 52, ambao);
  canvasTexture(scene, 'plant', 32, 48, plant);
  canvasTexture(scene, 'candle-stand', 16, 48, candleStand);
  canvasTexture(scene, 'chandelier', 96, 72, chandelier);
  canvasTexture(scene, 'wardrobe', 96, 96, wardrobe);
  canvasTexture(scene, 'credence', 160, 42, credence);
  canvasTexture(scene, 'table', 128, 64, table);
  canvasTexture(scene, 'crucifix', 24, 40, crucifix);
  canvasTexture(scene, 'lectern', 32, 48, lectern);
  canvasTexture(scene, 'bookstand', 32, 40, bookstand);
  canvasTexture(scene, 'obj-galhetas', 16, 18, galhetas);
  canvasTexture(scene, 'obj-calice', 15, 18, calice);
  canvasTexture(scene, 'obj-sineta', 16, 16, sineta);
  canvasTexture(scene, 'obj-missal', 24, 18, missalIcon);
  canvasTexture(scene, 'obj-lecionario', 26, 16, lecionarioIcon);
  // partícula de luz / poeira
  canvasTexture(scene, 'mote', 4, 4, (c) => {
    px(c, 'rgba(255,240,200,0.5)', 0, 1, 4, 2);
    px(c, 'rgba(255,240,200,0.5)', 1, 0, 2, 4);
    px(c, '#fffbe6', 1, 1, 2, 2);
  });
  // brilho suave (luz de vela/lâmpada) — sem nearest para ficar macio
  if (!scene.textures.exists('glow')) {
    const t = scene.textures.createCanvas('glow', 64, 64);
    if (t) {
      const c = t.getContext();
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,230,160,0.9)');
      g.addColorStop(0.4, 'rgba(255,210,120,0.35)');
      g.addColorStop(1, 'rgba(255,200,100,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
      t.refresh();
    }
  }
}
