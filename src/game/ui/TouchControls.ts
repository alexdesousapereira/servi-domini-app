import Phaser from 'phaser';
import { COLORS, CSS, uiText } from './theme';

/**
 * Controles de toque estilo jogo mobile: joystick flutuante (aparece onde o dedo toca,
 * na metade esquerda) e botão de ação grande com o nome da ação ("Falar", "Vestir"...).
 */
export class TouchControls {
  readonly vector = new Phaser.Math.Vector2(0, 0);
  private actionQueued = false;
  private base: Phaser.GameObjects.Arc;
  private knob: Phaser.GameObjects.Arc;
  private action: Phaser.GameObjects.Container;
  private actionBg: Phaser.GameObjects.Graphics;
  private actionLabel: Phaser.GameObjects.Text;
  private stickPointer: number | null = null;
  private home = { x: 0, y: 0 };
  private readonly radius = 56;
  private hasTarget = false;

  constructor(private scene: Phaser.Scene, private isBlocked: () => boolean) {
    scene.input.addPointer(2);
    this.base = scene.add.circle(0, 0, this.radius, 0xffffff, 0.12).setStrokeStyle(3, 0xffffff, 0.35).setDepth(900);
    this.knob = scene.add.circle(0, 0, 26, 0xffffff, 0.45).setStrokeStyle(2, 0xffffff, 0.7).setDepth(901);
    this.actionBg = scene.add.graphics();
    this.actionLabel = uiText(scene, 0, 0, '', { size: 16, weight: 900, color: CSS.ink }).setOrigin(0.5);
    this.action = scene.add.container(0, 0, [this.actionBg, this.actionLabel]).setDepth(901);
    this.action.setSize(96, 96).setInteractive();
    this.action.on('pointerdown', () => {
      this.actionQueued = true;
      scene.tweens.add({ targets: this.action, scale: 0.9, duration: 60, yoyo: true });
    });

    scene.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.isBlocked()) return;
      const { width, height } = scene.scale;
      if (this.stickPointer === null && p.x < width * 0.5 && p.y > height * 0.3) {
        this.stickPointer = p.id;
        this.base.setPosition(p.x, p.y).setAlpha(1);
        this.knob.setPosition(p.x, p.y).setAlpha(1);
      }
    });
    scene.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.id !== this.stickPointer) return;
      const dx = p.x - this.base.x;
      const dy = p.y - this.base.y;
      const len = Math.min(Math.hypot(dx, dy), this.radius);
      const ang = Math.atan2(dy, dx);
      this.knob.setPosition(this.base.x + Math.cos(ang) * len, this.base.y + Math.sin(ang) * len);
      const k = len > 8 ? len / this.radius : 0;
      this.vector.set(Math.cos(ang) * k, Math.sin(ang) * k);
    });
    const release = (p: Phaser.Input.Pointer) => {
      if (p.id !== this.stickPointer) return;
      this.stickPointer = null;
      this.vector.set(0, 0);
      this.base.setPosition(this.home.x, this.home.y).setAlpha(0.6);
      this.knob.setPosition(this.home.x, this.home.y).setAlpha(0.6);
    };
    scene.input.on('pointerup', release);
    scene.input.on('pointerupoutside', release);
    this.layout(scene.scale.width, scene.scale.height);
    this.setActionLabel(null);
  }

  layout(w: number, h: number): void {
    this.home = { x: 96, y: h - 96 };
    if (this.stickPointer === null) {
      this.base.setPosition(this.home.x, this.home.y).setAlpha(0.6);
      this.knob.setPosition(this.home.x, this.home.y).setAlpha(0.6);
    }
    this.action.setPosition(w - 92, h - 96);
  }

  setVisible(on: boolean): void {
    for (const o of [this.base, this.knob, this.action]) o.setVisible(on);
  }

  /** null = nada por perto (botão apagado). */
  setActionLabel(label: string | null): void {
    const has = !!label;
    if (has === this.hasTarget && this.actionLabel.text === (label ?? '•')) return;
    this.hasTarget = has;
    this.actionLabel.setText(label ?? '•');
    const g = this.actionBg;
    g.clear();
    g.fillStyle(0x000000, 0.3).fillCircle(0, 4, 46);
    g.fillStyle(has ? COLORS.gold : 0xffffff, has ? 1 : 0.18).fillCircle(0, 0, 46);
    g.lineStyle(3, 0xffffff, has ? 0.9 : 0.35).strokeCircle(0, 0, 46);
    this.actionLabel.setColor(has ? CSS.ink : CSS.cream);
    if (has) this.scene.tweens.add({ targets: this.action, scale: { from: 1.15, to: 1 }, duration: 180 });
  }

  consumeAction(): boolean {
    const a = this.actionQueued;
    this.actionQueued = false;
    return a;
  }
}
