import Phaser from 'phaser';
import type { Outfit } from '../../core/types';
import { TILE } from '../art';

export type Facing = 'down' | 'up' | 'left' | 'right';

/** Direção do spritesheet para cada orientação (esquerda = lado espelhado). */
export function animDir(f: Facing): 'down' | 'up' | 'side' {
  return f === 'left' || f === 'right' ? 'side' : f;
}

/** Personagem animado com sombra (Alex ou NPC). Origem nos pés. */
export class Character {
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly shadow: Phaser.GameObjects.Image;
  facing: Facing = 'down';
  protected walking = false;

  constructor(
    protected scene: Phaser.Scene,
    x: number,
    y: number,
    protected key: string,
  ) {
    this.shadow = scene.add.image(x, y, 'shadow').setOrigin(0.5, 0.5);
    this.sprite = scene.add.sprite(x, y + 3, key, 'down-0').setOrigin(0.5, 1);
    this.syncDepth();
  }

  setKey(key: string): void {
    this.key = key;
    this.playAnim(true);
  }

  face(f: Facing): void {
    this.facing = f;
    this.playAnim(true);
  }

  faceTowards(x: number, y: number): void {
    const dx = x - this.sprite.x;
    const dy = y - this.sprite.y;
    this.face(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
  }

  protected playAnim(force = false): void {
    const dir = animDir(this.facing);
    const anim = `${this.key}-${this.walking ? 'walk' : 'idle'}-${dir}`;
    this.sprite.setFlipX(this.facing === 'left');
    if (force || this.sprite.anims.currentAnim?.key !== anim) this.sprite.play(anim, true);
  }

  protected syncDepth(): void {
    this.shadow.setPosition(this.sprite.x, this.sprite.y - 3);
    this.shadow.setDepth(this.sprite.y - 1);
    this.sprite.setDepth(this.sprite.y);
  }
}

/** Alex: movimento com colisão por tiles (sem motor de física). */
export class Player extends Character {
  private readonly speed = 112;
  private readonly halfW = 8;
  private readonly halfH = 5;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    outfit: Outfit,
    private readonly isSolidAt: (px: number, py: number) => boolean,
  ) {
    super(scene, x, y, keyFor(outfit));
    this.playAnim(true);
  }

  /** Ponto dos pés (para colisão e portas). */
  get x(): number {
    return this.sprite.x;
  }
  get y(): number {
    return this.sprite.y - 4;
  }

  setOutfit(outfit: Outfit): void {
    this.setKey(keyFor(outfit));
    this.scene.tweens.add({ targets: this.sprite, scaleX: { from: 1.25, to: 1 }, scaleY: { from: 0.8, to: 1 }, duration: 260, ease: 'Back.Out' });
  }

  move(ix: number, iy: number, dt: number): void {
    const len = Math.hypot(ix, iy);
    if (len < 0.15) {
      if (this.walking) {
        this.walking = false;
        this.playAnim();
      }
      return;
    }
    const nx = ix / Math.max(1, len);
    const ny = iy / Math.max(1, len);
    if (Math.abs(nx) > Math.abs(ny)) this.facing = nx > 0 ? 'right' : 'left';
    else this.facing = ny > 0 ? 'down' : 'up';
    this.walking = true;
    this.playAnim();
    this.sprite.anims.timeScale = Math.min(1.2, Math.max(0.6, len));

    const step = (this.speed * Math.min(1, len) * dt) / 1000;
    const dx = nx * step;
    const dy = ny * step;
    if (!this.collides(this.sprite.x + dx, this.y)) this.sprite.x += dx;
    if (!this.collides(this.sprite.x, this.y + dy)) this.sprite.y += dy;
    this.syncDepth();
  }

  /** Empurra levemente para trás (porta trancada). */
  bump(distance = 10): void {
    const back = { down: [0, -1], up: [0, 1], left: [1, 0], right: [-1, 0] }[this.facing];
    this.sprite.x += back[0] * distance;
    this.sprite.y += back[1] * distance;
    this.syncDepth();
  }

  /** Ponto logo à frente de Alex, usado para interagir. */
  frontPoint(distance = 20): { x: number; y: number } {
    const d = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[this.facing];
    return { x: this.x + d[0] * distance, y: this.y - 8 + d[1] * distance };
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

export function keyFor(outfit: Outfit): string {
  return outfit === 'acolito' ? 'alex-acolito' : 'alex-comum';
}
