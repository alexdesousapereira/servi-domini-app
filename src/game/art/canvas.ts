import Phaser from 'phaser';

// Utilitários para desenhar pixel art em CanvasTexture (arte gerada por código).

export type Ctx = CanvasRenderingContext2D;

/** Cria uma textura desenhada em canvas, com filtro nearest (pixel art nítida). */
export function canvasTexture(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

/** Retângulo de pixels. */
export function px(c: Ctx, color: string, x: number, y: number, w = 1, h = 1): void {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Elipse preenchida "pixelada" (sem anti-aliasing). */
export function pxEllipse(c: Ctx, color: string, cx: number, cy: number, rx: number, ry: number): void {
  c.fillStyle = color;
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    c.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2, 1);
  }
}

/** Gerador pseudoaleatório determinístico (mesma arte em toda execução). */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

/** Salpica pontos de cor (textura de grama, granito, asfalto...). */
export function speckle(c: Ctx, colors: string[], x: number, y: number, w: number, h: number, count: number, seed: number, size = 1): void {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    px(c, colors[Math.floor(r() * colors.length)], x + Math.floor(r() * w), y + Math.floor(r() * h), size, size);
  }
}

/** Gradiente vertical. */
export function vgrad(c: Ctx, x: number, y: number, w: number, h: number, stops: [number, string][]): void {
  const g = c.createLinearGradient(0, y, 0, y + h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

/** Linha de 1px entre dois pontos (Bresenham). */
export function pxLine(c: Ctx, color: string, x0: number, y0: number, x1: number, y1: number): void {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  c.fillStyle = color;
  for (;;) {
    c.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}
