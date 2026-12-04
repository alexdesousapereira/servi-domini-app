import Phaser from 'phaser';
import { SPEAKER_NAMES, type DialogLine } from '../content';
import { COLORS, CSS, drawPanel, uiText } from './theme';

/**
 * Caixa de diálogo estilo jogo mobile: painel arredondado, retrato do personagem,
 * etiqueta com o nome e texto digitado letra a letra. Toque/E: completa a fala ou avança.
 */
export class DialogBox {
  private root: Phaser.GameObjects.Container;
  private panel: Phaser.GameObjects.Graphics;
  private portraitBg: Phaser.GameObjects.Graphics;
  private portrait: Phaser.GameObjects.Image;
  private namePill: Phaser.GameObjects.Graphics;
  private nameText: Phaser.GameObjects.Text;
  private body: Phaser.GameObjects.Text;
  private arrow: Phaser.GameObjects.Text;
  private hit: Phaser.GameObjects.Zone;
  private queue: DialogLine[] = [];
  private onDone: (() => void) | null = null;
  private full = '';
  private shown = 0;
  private typing: Phaser.Time.TimerEvent | null = null;
  private openedAt = 0;
  private rect = { x: 0, y: 0, w: 0, h: 0, portrait: 0 };

  constructor(
    private scene: Phaser.Scene,
    private portraitFor: (speaker: string) => string | null,
  ) {
    this.panel = scene.add.graphics();
    this.portraitBg = scene.add.graphics();
    this.portrait = scene.add.image(0, 0, '__WHITE').setOrigin(0.5, 1);
    this.namePill = scene.add.graphics();
    this.nameText = uiText(scene, 0, 0, '', { size: 16, weight: 900, color: CSS.ink });
    this.body = uiText(scene, 0, 0, '', { size: 18, weight: 600, color: CSS.cream, lineSpacing: 4 });
    this.arrow = uiText(scene, 0, 0, '▼', { size: 16, color: CSS.gold }).setOrigin(1, 1);
    this.hit = scene.add.zone(0, 0, 10, 10).setOrigin(0).setInteractive();
    this.hit.on('pointerup', () => this.advance());
    this.root = scene.add.container(0, 0, [this.hit, this.panel, this.portraitBg, this.portrait, this.namePill, this.nameText, this.body, this.arrow]);
    this.root.setDepth(1000).setVisible(false);
    this.hit.disableInteractive(); // só captura toques com o diálogo aberto
    scene.tweens.add({ targets: this.arrow, y: '+=4', duration: 450, yoyo: true, repeat: -1 });
    this.layout(scene.scale.width, scene.scale.height);
  }

  get isOpen(): boolean {
    return this.root.visible;
  }

  layout(w: number, h: number): void {
    const pw = Math.min(w - 24, 880);
    const ph = Phaser.Math.Clamp(Math.round(h * 0.27), 118, 176);
    const x = Math.round((w - pw) / 2);
    const y = h - ph - 12;
    const portrait = Math.round(ph * 1.05);
    this.rect = { x, y, w: pw, h: ph, portrait };
    this.hit.setPosition(0, 0).setSize(w, h);
    if (this.hit.input) this.hit.input.hitArea.setTo(0, 0, w, h);
    if (this.isOpen && this.queue.length) this.renderLine(false);
  }

  show(lines: DialogLine[], onDone?: () => void): void {
    if (lines.length === 0) {
      onDone?.();
      return;
    }
    this.queue = [...lines];
    this.onDone = onDone ?? null;
    this.openedAt = this.scene.time.now;
    this.hit.setInteractive();
    this.root.setVisible(true).setAlpha(0);
    this.scene.tweens.add({ targets: this.root, alpha: 1, duration: 140 });
    this.renderLine(true);
  }

  advance(): void {
    if (!this.isOpen || this.scene.time.now - this.openedAt < 180) return;
    if (this.shown < this.full.length) {
      this.finishTyping();
      return;
    }
    this.queue.shift();
    if (this.queue.length === 0) {
      this.close();
      return;
    }
    this.renderLine(true);
  }

  private close() {
    this.typing?.remove();
    this.root.setVisible(false);
    this.hit.disableInteractive();
    const cb = this.onDone;
    this.onDone = null;
    cb?.();
  }

  private renderLine(restartTyping: boolean) {
    const line = this.queue[0];
    const { x, y, w, h, portrait } = this.rect;
    const key = this.portraitFor(line.speaker);
    const hasPortrait = !!key && this.scene.textures.exists(key);
    const name = SPEAKER_NAMES[line.speaker] ?? line.speaker;
    const narr = line.speaker === 'narrador';

    this.panel.clear();
    drawPanel(this.panel, x, y, w, h, { fill: narr ? 0x241b30 : COLORS.navy, alpha: 0.95, radius: 18, border: COLORS.gold, borderAlpha: 0.55 });

    this.portraitBg.clear();
    let textX = x + 22;
    if (hasPortrait) {
      const pw = portrait * 0.82;
      this.portraitBg.fillStyle(COLORS.navyLight, 1);
      this.portraitBg.fillRoundedRect(x + 12, y + 12, pw, h - 24, 14);
      this.portraitBg.fillStyle(0xffffff, 0.06);
      this.portraitBg.fillCircle(x + 12 + pw / 2, y + h * 0.45, pw * 0.42);
      this.portrait.setTexture(key!).setVisible(true);
      const s = (h - 24) / this.portrait.height;
      this.portrait.setScale(s).setPosition(x + 12 + pw / 2, y + h - 12);
      textX = x + 12 + pw + 18;
    } else {
      this.portrait.setVisible(false);
    }

    this.namePill.clear();
    if (name) {
      this.nameText.setText(name).setVisible(true);
      const nw = this.nameText.width + 28;
      this.namePill.fillStyle(0x000000, 0.25).fillRoundedRect(textX, y - 14 + 3, nw, 30, 15);
      this.namePill.fillStyle(COLORS.gold, 1).fillRoundedRect(textX, y - 14, nw, 30, 15);
      this.nameText.setPosition(textX + 14, y - 14 + 15).setOrigin(0, 0.5);
    } else {
      this.nameText.setVisible(false);
    }

    const size = Phaser.Math.Clamp(Math.round(h * 0.13), 15, 20);
    this.body.setFontSize(size);
    this.body.setFontStyle(narr ? 'italic 600' : '600');
    this.body.setColor(narr ? '#e8dcff' : CSS.cream);
    this.body.setPosition(textX, y + (name ? 24 : 18));
    this.body.setWordWrapWidth(x + w - textX - 26, true);
    this.arrow.setPosition(x + w - 16, y + h - 10);

    this.full = line.text;
    if (restartTyping) {
      this.shown = 0;
      this.typing?.remove();
      this.body.setText('');
      this.arrow.setVisible(false);
      this.typing = this.scene.time.addEvent({
        delay: 18,
        loop: true,
        callback: () => {
          this.shown = Math.min(this.full.length, this.shown + 1);
          this.body.setText(this.full.slice(0, this.shown));
          if (this.shown >= this.full.length) this.finishTyping();
        },
      });
    } else {
      this.body.setText(this.full.slice(0, this.shown));
    }
  }

  private finishTyping() {
    this.typing?.remove();
    this.typing = null;
    this.shown = this.full.length;
    this.body.setText(this.full);
    this.arrow.setVisible(true);
  }
}
