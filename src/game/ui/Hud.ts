import Phaser from 'phaser';
import { COLORS, CSS, drawPanel, IconButton, uiText } from './theme';

/** HUD: local (pílula), cartão de objetivo e botão de menu. */
export class Hud {
  private placeBg: Phaser.GameObjects.Graphics;
  private placeText: Phaser.GameObjects.Text;
  private objBg: Phaser.GameObjects.Graphics;
  private objLabel: Phaser.GameObjects.Text;
  private objText: Phaser.GameObjects.Text;
  private objective = '';
  readonly menuButton: IconButton;
  private toastBox: Phaser.GameObjects.Container;
  private toastBg: Phaser.GameObjects.Graphics;
  private toastText: Phaser.GameObjects.Text;
  private w = 0;

  constructor(private scene: Phaser.Scene, onMenu: () => void) {
    this.placeBg = scene.add.graphics().setDepth(800);
    this.placeText = uiText(scene, 0, 0, '', { size: 15, weight: 800 }).setDepth(801);
    this.objBg = scene.add.graphics().setDepth(800);
    this.objLabel = uiText(scene, 0, 0, 'OBJETIVO', { size: 11, weight: 900, color: CSS.gold }).setDepth(801);
    this.objText = uiText(scene, 0, 0, '', { size: 15, weight: 700 }).setDepth(801);
    this.menuButton = new IconButton(scene, 0, 0, '☰', onMenu, 48).setDepth(802);
    this.toastBg = scene.add.graphics();
    this.toastText = uiText(scene, 0, 0, '', { size: 15, weight: 800, color: CSS.ink }).setOrigin(0.5);
    this.toastBox = scene.add.container(0, 0, [this.toastBg, this.toastText]).setDepth(1500).setAlpha(0);
    this.layout(scene.scale.width);
  }

  layout(w: number): void {
    this.w = w;
    this.menuButton.setPosition(w - 36, 36);
    this.drawPlace();
    this.drawObjective();
    this.toastBox.setPosition(w / 2, 92);
  }

  setPlace(text: string): void {
    this.placeText.setText(`⛪  ${text}`);
    this.drawPlace();
  }

  setObjective(text: string): void {
    const changed = text !== this.objective;
    this.objective = text;
    this.drawObjective();
    if (changed && text) {
      for (const o of [this.objBg, this.objText, this.objLabel]) {
        o.setAlpha(0);
        this.scene.tweens.add({ targets: o, alpha: 1, duration: 260 });
      }
      this.scene.tweens.add({ targets: this.objText, x: '+=6', duration: 120, yoyo: true });
    }
  }

  toast(text: string): void {
    this.toastText.setText(text);
    const tw = this.toastText.width + 36;
    this.toastBg.clear();
    this.toastBg.fillStyle(0x000000, 0.25).fillRoundedRect(-tw / 2, -18 + 3, tw, 36, 18);
    this.toastBg.fillStyle(COLORS.gold, 1).fillRoundedRect(-tw / 2, -18, tw, 36, 18);
    this.scene.tweens.killTweensOf(this.toastBox);
    this.toastBox.setAlpha(0).setY(80);
    this.scene.tweens.add({ targets: this.toastBox, alpha: 1, y: 92, duration: 200, hold: 1600, yoyo: true });
  }

  private drawPlace() {
    const tw = this.placeText.width + 32;
    this.placeBg.clear();
    drawPanel(this.placeBg, 12, 14, tw, 40, { radius: 20, alpha: 0.88 });
    this.placeText.setPosition(28, 34).setOrigin(0, 0.5);
  }

  private drawObjective() {
    this.objBg.clear();
    const visible = !!this.objective;
    this.objText.setVisible(visible);
    this.objLabel.setVisible(visible);
    if (!visible) return;
    const maxW = Math.min(this.w * 0.46, 400);
    this.objText.setWordWrapWidth(maxW - 34, true).setText(this.objective);
    const h = this.objText.height + 38;
    const w = Math.min(maxW, Math.max(this.objText.width, this.objLabel.width) + 40);
    drawPanel(this.objBg, 12, 62, w, h, { radius: 14, alpha: 0.88 });
    this.objBg.fillStyle(COLORS.gold, 1).fillRoundedRect(12, 62, 6, h, { tl: 14, bl: 14, tr: 0, br: 0 });
    this.objLabel.setPosition(28, 70);
    this.objText.setPosition(28, 87);
  }
}
