import Phaser from 'phaser';
import { SPEAKER_NAMES, type DialogLine } from '../content';
import { txt } from './text';

/**
 * Caixa de diálogo na parte de baixo da tela.
 * Avança com E/Espaço/Enter, clique ou toque. Fila de falas; callback ao terminar.
 */
export class DialogBox {
  private container: Phaser.GameObjects.Container;
  private nameText: Phaser.GameObjects.Text;
  private bodyText: Phaser.GameObjects.Text;
  private moreHint: Phaser.GameObjects.Text;
  private queue: DialogLine[] = [];
  private onDone: (() => void) | null = null;
  private openedAt = 0;

  constructor(private scene: Phaser.Scene) {
    const { width, height } = scene.scale.gameSize;
    const h = 56;
    const bg = scene.add.rectangle(4, height - h - 4, width - 8, h, 0x1b1420, 0.92).setOrigin(0).setStrokeStyle(1, 0xd4af37);
    this.nameText = txt(scene, 12, height - h, '', 8, '#f5d77a', { fontStyle: 'bold' });
    this.bodyText = txt(scene, 12, height - h + 12, '', 8, '#ffffff', { wordWrap: { width: width - 32 }, lineSpacing: 2 });
    this.moreHint = txt(scene, width - 14, height - 14, '▼', 8, '#f5d77a').setOrigin(1, 0);
    this.container = scene.add.container(0, 0, [bg, this.nameText, this.bodyText, this.moreHint]);
    this.container.setScrollFactor(0).setDepth(1000).setVisible(false);

    bg.setInteractive().on('pointerup', () => this.advance());
    scene.tweens.add({ targets: this.moreHint, alpha: 0.3, duration: 500, yoyo: true, repeat: -1 });
  }

  get isOpen(): boolean {
    return this.container.visible;
  }

  show(lines: DialogLine[], onDone?: () => void): void {
    if (lines.length === 0) {
      onDone?.();
      return;
    }
    this.queue = [...lines];
    this.onDone = onDone ?? null;
    this.openedAt = this.scene.time.now;
    this.container.setVisible(true);
    this.renderCurrent();
  }

  /** Avança uma fala. Ignora toques no mesmo instante em que abriu (evita pular a 1ª fala). */
  advance(): void {
    if (!this.isOpen || this.scene.time.now - this.openedAt < 150) return;
    this.queue.shift();
    if (this.queue.length === 0) {
      this.container.setVisible(false);
      const cb = this.onDone;
      this.onDone = null;
      cb?.();
      return;
    }
    this.renderCurrent();
  }

  private renderCurrent(): void {
    const line = this.queue[0];
    const name = SPEAKER_NAMES[line.speaker] ?? line.speaker;
    this.nameText.setText(name);
    this.bodyText.setY(this.nameText.y + (name ? 12 : 2));
    this.bodyText.setText(line.text);
    this.bodyText.setFontStyle(line.speaker === 'narrador' ? 'italic' : 'normal');
  }
}
