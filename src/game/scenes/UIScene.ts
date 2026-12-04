import Phaser from 'phaser';
import type { DialogLine } from '../content';
import { wantsTouchControls } from '../../platform/device';
import { DialogBox } from '../ui/DialogBox';
import { Hud } from '../ui/Hud';
import { COLORS, CSS, drawPanel, PillButton, uiText } from '../ui/theme';
import { TouchControls } from '../ui/TouchControls';

/**
 * Interface sobre o mundo, em pixels de tela (nítida em qualquer zoom):
 * HUD, diálogo, controles de toque, balão de ação e menu.
 */
export class UIScene extends Phaser.Scene {
  ready = false;
  hud!: Hud;
  dialog!: DialogBox;
  touch: TouchControls | null = null;
  private prompt!: Phaser.GameObjects.Container;
  private promptBg!: Phaser.GameObjects.Graphics;
  private promptText!: Phaser.GameObjects.Text;
  private keyCap!: Phaser.GameObjects.Text;
  private menu: Phaser.GameObjects.Container | null = null;
  private portraitResolver: (speaker: string) => string | null = () => null;

  constructor() {
    super('UI');
  }

  create(): void {
    this.ready = false;
    this.menu = null;
    this.hud = new Hud(this, () => this.toggleMenu());
    this.dialog = new DialogBox(this, (s) => this.portraitResolver(s));
    if (wantsTouchControls()) this.touch = new TouchControls(this, () => this.isBlocking());
    else this.touch = null;

    this.promptBg = this.add.graphics();
    this.promptText = uiText(this, 0, 0, '', { size: 14, weight: 800, color: CSS.ink }).setOrigin(0.5);
    this.keyCap = uiText(this, 0, 0, 'E', { size: 13, weight: 900, color: CSS.gold }).setOrigin(0.5);
    this.prompt = this.add.container(0, 0, [this.promptBg, this.keyCap, this.promptText]).setDepth(700).setVisible(false);

    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.onResize, this));
    this.ready = true;
    this.events.emit('ui-ready');
  }

  private onResize(size: Phaser.Structs.Size) {
    this.cameras.main.setSize(size.width, size.height);
    this.hud.layout(size.width);
    this.dialog.layout(size.width, size.height);
    this.touch?.layout(size.width, size.height);
    if (this.menu) {
      this.closeMenu();
      this.openMenu();
    }
  }

  setPortraitResolver(fn: (speaker: string) => string | null): void {
    this.portraitResolver = fn;
  }

  say(lines: DialogLine[], onDone?: () => void): void {
    this.prompt.setVisible(false);
    this.dialog.show(lines, onDone);
  }

  isBlocking(): boolean {
    return this.dialog.isOpen || this.menu !== null;
  }

  get moveVector(): Phaser.Math.Vector2 | null {
    return this.touch?.vector ?? null;
  }

  consumeTouchAction(): boolean {
    return this.touch?.consumeAction() ?? false;
  }

  /** Balão "E  Falar" sobre o alvo (posição em pixels de tela). null esconde. */
  showPrompt(sx: number, sy: number, label: string | null): void {
    this.touch?.setActionLabel(label);
    if (!label || this.isBlocking()) {
      this.prompt.setVisible(false);
      return;
    }
    if (this.promptText.text !== label || !this.prompt.visible) {
      this.promptText.setText(label);
      const key = !this.touch; // no PC mostra a tecla "E"
      const keyW = key ? 28 : 0;
      const w = this.promptText.width + 26 + keyW;
      const g = this.promptBg;
      g.clear();
      g.fillStyle(0x000000, 0.25).fillRoundedRect(-w / 2, -16 + 3, w, 32, 16);
      g.fillStyle(COLORS.cream, 1).fillRoundedRect(-w / 2, -16, w, 32, 16);
      g.fillTriangle(-7, 15, 7, 15, 0, 23);
      if (key) g.fillStyle(COLORS.navy, 1).fillRoundedRect(-w / 2 + 6, -11, 22, 22, 6);
      this.keyCap.setVisible(key).setPosition(-w / 2 + 17, 0);
      this.promptText.setPosition(keyW / 2, 0);
      this.prompt.setVisible(true).setScale(0.6);
      this.tweens.add({ targets: this.prompt, scale: 1, duration: 140, ease: 'Back.Out' });
    }
    this.prompt.setPosition(sx, sy - 22);
  }

  toggleMenu(): void {
    if (this.menu) this.closeMenu();
    else if (!this.dialog.isOpen) this.openMenu();
  }

  private openMenu() {
    const { width: w, height: h } = this.scale;
    const dim = this.add.rectangle(0, 0, w, h, 0x0b0d1c, 0.6).setOrigin(0).setInteractive();
    const pw = Math.min(360, w - 40);
    const ph = 300;
    const g = this.add.graphics();
    drawPanel(g, (w - pw) / 2, (h - ph) / 2, pw, ph, { radius: 22, border: COLORS.gold, borderAlpha: 0.6 });
    const title = uiText(this, w / 2, (h - ph) / 2 + 36, 'Pausa', { size: 26, weight: 900, color: CSS.gold }).setOrigin(0.5);
    const bw = pw - 60;
    const b1 = new PillButton(this, w / 2, h / 2 - 40, 'Continuar', () => this.closeMenu(), { w: bw, h: 50 });
    const fs = this.scale.isFullscreen;
    const b2 = new PillButton(this, w / 2, h / 2 + 22, fs ? 'Sair da tela cheia' : 'Tela cheia', () => {
      if (this.scale.isFullscreen) this.scale.stopFullscreen();
      else this.scale.startFullscreen();
      this.closeMenu();
    }, { w: bw, h: 50, variant: 'secondary' });
    const b3 = new PillButton(this, w / 2, h / 2 + 84, 'Salvar e sair', () => {
      this.closeMenu();
      this.events.emit('exit-to-title');
    }, { w: bw, h: 50, variant: 'secondary' });
    this.menu = this.add.container(0, 0, [dim, g, title, b1, b2, b3]).setDepth(2000).setAlpha(0);
    this.tweens.add({ targets: this.menu, alpha: 1, duration: 150 });
    this.prompt.setVisible(false);
  }

  private closeMenu() {
    this.menu?.destroy();
    this.menu = null;
  }
}
