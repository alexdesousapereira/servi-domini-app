import Phaser from 'phaser';
import type { Outfit } from '../../core/types';
import { TILE } from '../textures';

export type Facing = 'down' | 'up' | 'left' | 'right';

/** Alex no mapa. Movimento em 4/8 direções com colisão por tiles (sem motor de física). */
export class Player {
  readonly sprite: Phaser.GameObjects.Sprite;
  facing: Facing = 'down';
  private readonly speed = 72;
  // caixa de colisão nos pés (relativa ao ponto x,y = centro dos pés)
  private readonly halfW = 5;
  private readonly halfH = 3;
  private walkTime = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    outfit: Outfit,
    private readonly isSolidAt: (px: number, py: number) => boolean,
  ) {
    this.sprite = scene.add.sprite(x, y, textureFor(outfit)).setOrigin(0.5, 1);
  }

  get x(): number {
    return this.sprite.x;
  }
  get y(): number {
    return this.sprite.y - 2;
  }

  setOutfit(outfit: Outfit): void {
    this.sprite.setTexture(textureFor(outfit));
  }

  /** Move pelo vetor de entrada (cada eixo em -1..1) durante `dt` ms. */
  move(ix: number, iy: number, dt: number): void {
    const len = Math.hypot(ix, iy);
    if (len < 0.1) {
      this.walkTime = 0;
      this.sprite.setScale(1, 1);
      return;
    }
    const nx = ix / Math.max(1, len);
    const ny = iy / Math.max(1, len);
    if (Math.abs(nx) > Math.abs(ny)) this.facing = nx > 0 ? 'right' : 'left';
    else this.facing = ny > 0 ? 'down' : 'up';
    this.sprite.setFlipX(this.facing === 'left');

    const step = (this.speed * dt) / 1000;
    const dx = nx * step;
    const dy = ny * step;
    if (!this.collides(this.sprite.x + dx, this.y)) this.sprite.x += dx;
    if (!this.collides(this.sprite.x, this.y + dy)) this.sprite.y += dy;

    // "passo" simples enquanto anda (placeholder de animação)
    this.walkTime += dt;
    this.sprite.setScale(1, Math.floor(this.walkTime / 140) % 2 === 0 ? 1 : 0.94);
    this.sprite.setDepth(this.sprite.y);
  }

  /** Ponto logo à frente de Alex, usado para interagir. */
  frontPoint(distance = 12): { x: number; y: number } {
    const d = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[this.facing];
    return { x: this.x + d[0] * distance, y: this.y - 4 + d[1] * distance };
  }

  tile(): { tx: number; ty: number } {
    return { tx: Math.floor(this.x / TILE), ty: Math.floor(this.y / TILE) };
  }

  private collides(px: number, py: number): boolean {
    return (
      this.isSolidAt(px - this.halfW, py - this.halfH) ||
      this.isSolidAt(px + this.halfW, py - this.halfH) ||
      this.isSolidAt(px - this.halfW, py + this.halfH) ||
      this.isSolidAt(px + this.halfW, py + this.halfH)
    );
  }
}

function textureFor(outfit: Outfit): string {
  return outfit === 'acolito' ? 'alex-acolito' : 'alex-comum';
}
