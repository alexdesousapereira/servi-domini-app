import Phaser from 'phaser';
import { txt } from './text';

/**
 * Joystick virtual (esquerda) + botão de ação (direita) — research R9.
 * Só é criado em aparelhos de toque ou com ?touch=1.
 */
export class TouchControls {
  readonly vector = new Phaser.Math.Vector2(0, 0);
  private actionQueued = false;
  private base: Phaser.GameObjects.Arc;
  private knob: Phaser.GameObjects.Arc;
  private stickPointer: number | null = null;
  private readonly radius = 22;

  constructor(scene: Phaser.Scene) {
    const { width, height } = scene.scale.gameSize;
    scene.input.addPointer(2);

    const bx = 40;
    const by = height - 40;
    this.base = scene.add.circle(bx, by, this.radius, 0xffffff, 0.15).setStrokeStyle(1, 0xffffff, 0.4);
    this.knob = scene.add.circle(bx, by, 10, 0xffffff, 0.35);
    // Botão de ação: 36px lógicos ≈ 44pt+ em celulares comuns após o escalonamento.
    const action = scene.add.circle(width - 36, height - 40, 18, 0xd4af37, 0.45).setStrokeStyle(1, 0xffffff, 0.6);
    const actionLabel = txt(scene, width - 36, height - 40, 'A', 12, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    for (const o of [this.base, this.knob, action, actionLabel]) o.setScrollFactor(0).setDepth(900);

    action.setInteractive().on('pointerdown', () => {
      this.actionQueued = true;
    });

    scene.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.stickPointer === null && p.x < width / 2 && p.y > height / 3) {
        this.stickPointer = p.id;
        this.base.setPosition(p.x, p.y);
        this.knob.setPosition(p.x, p.y);
      }
    });
    scene.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.id !== this.stickPointer) return;
      const dx = p.x - this.base.x;
      const dy = p.y - this.base.y;
      const len = Math.min(Math.hypot(dx, dy), this.radius);
      const ang = Math.atan2(dy, dx);
      this.knob.setPosition(this.base.x + Math.cos(ang) * len, this.base.y + Math.sin(ang) * len);
      this.vector.set(len > 4 ? Math.cos(ang) : 0, len > 4 ? Math.sin(ang) : 0);
    });
    const release = (p: Phaser.Input.Pointer) => {
      if (p.id !== this.stickPointer) return;
      this.stickPointer = null;
      this.vector.set(0, 0);
      this.base.setPosition(bx, by);
      this.knob.setPosition(bx, by);
    };
    scene.input.on('pointerup', release);
    scene.input.on('pointerupoutside', release);
  }

  /** true uma única vez por toque no botão de ação. */
  consumeAction(): boolean {
    const a = this.actionQueued;
    this.actionQueued = false;
    return a;
  }
}
