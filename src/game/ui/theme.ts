import Phaser from 'phaser';

// Tema visual da interface (estilo jogo de celular): Nunito, painéis arredondados, dourado litúrgico.

export const FONT = 'Nunito, "Segoe UI", system-ui, sans-serif';

export const COLORS = {
  navy: 0x1c2140,
  navyLight: 0x2a3160,
  ink: 0x12152b,
  gold: 0xf2c14e,
  goldDark: 0xc8932b,
  cream: 0xfff7e6,
  parchment: 0xf6eedb,
  parchmentDark: 0xe6d6b3,
  green: 0x3fa45b,
  red: 0xd9534f,
  white: 0xffffff,
};

export const CSS = {
  gold: '#f2c14e',
  cream: '#fff7e6',
  ink: '#1c2140',
  muted: '#b8bdd8',
  brown: '#5a3a22',
  green: '#2e7d4a',
  red: '#c0392b',
};

export interface TextOpts {
  size?: number;
  color?: string;
  weight?: 400 | 600 | 700 | 800 | 900;
  wrap?: number;
  align?: 'left' | 'center' | 'right';
  stroke?: string;
  strokeThickness?: number;
  shadow?: boolean;
  lineSpacing?: number;
}

export function uiText(scene: Phaser.Scene, x: number, y: number, str: string, o: TextOpts = {}): Phaser.GameObjects.Text {
  const t = scene.add.text(x, y, str, {
    fontFamily: FONT,
    fontSize: `${o.size ?? 16}px`,
    fontStyle: String(o.weight ?? 700),
    color: o.color ?? CSS.cream,
    align: o.align ?? 'left',
    wordWrap: o.wrap ? { width: o.wrap, useAdvancedWrap: true } : undefined,
    stroke: o.stroke,
    strokeThickness: o.strokeThickness ?? 0,
    lineSpacing: o.lineSpacing ?? 2,
    resolution: Math.min(3, Math.max(2, window.devicePixelRatio || 1)),
  });
  if (o.shadow) t.setShadow(0, 2, 'rgba(0,0,0,0.45)', 4, true, true);
  return t;
}

export interface PanelOpts {
  fill?: number;
  alpha?: number;
  radius?: number;
  border?: number;
  borderAlpha?: number;
  borderWidth?: number;
  shadow?: boolean;
}

/** Desenha um painel arredondado (com sombra) num Graphics. */
export function drawPanel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, o: PanelOpts = {}): void {
  const r = Math.min(o.radius ?? 16, h / 2, w / 2);
  if (o.shadow !== false) {
    g.fillStyle(0x000000, 0.28);
    g.fillRoundedRect(x + 2, y + 5, w, h, r);
  }
  g.fillStyle(o.fill ?? COLORS.navy, o.alpha ?? 0.94);
  g.fillRoundedRect(x, y, w, h, r);
  if (o.border !== undefined) {
    g.lineStyle(o.borderWidth ?? 2, o.border, o.borderAlpha ?? 1);
    g.strokeRoundedRect(x, y, w, h, r);
  }
}

export interface ButtonOpts {
  w?: number;
  h?: number;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: number;
  icon?: string;
}

/** Botão em forma de pílula com animação de toque. Origem no centro. */
export class PillButton extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;
  private enabled = true;
  readonly w: number;
  readonly h: number;
  private variant: NonNullable<ButtonOpts['variant']>;

  constructor(scene: Phaser.Scene, x: number, y: number, text: string, onClick: () => void, o: ButtonOpts = {}) {
    super(scene, x, y);
    this.w = o.w ?? 200;
    this.h = o.h ?? 52;
    this.variant = o.variant ?? 'primary';
    this.bg = scene.add.graphics();
    this.label = uiText(scene, 0, 0, o.icon ? `${o.icon}  ${text}` : text, {
      size: o.size ?? 18,
      weight: 800,
      color: this.variant === 'primary' ? CSS.ink : CSS.cream,
    }).setOrigin(0.5);
    this.add([this.bg, this.label]);
    this.draw(false);
    this.setSize(this.w, this.h);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => {
      if (!this.enabled) return;
      this.draw(true);
      scene.tweens.add({ targets: this, scale: 0.95, duration: 70 });
    });
    this.on('pointerout', () => {
      this.draw(false);
      scene.tweens.add({ targets: this, scale: 1, duration: 90 });
    });
    this.on('pointerup', () => {
      if (!this.enabled) return;
      this.draw(false);
      scene.tweens.add({ targets: this, scale: 1, duration: 90 });
      onClick();
    });
    scene.add.existing(this);
  }

  setText(t: string): this {
    this.label.setText(t);
    return this;
  }

  setEnabled(on: boolean): this {
    this.enabled = on;
    this.setAlpha(on ? 1 : 0.5);
    return this;
  }

  private draw(pressed: boolean) {
    const g = this.bg;
    const { w, h } = this;
    g.clear();
    const fills: Record<string, [number, number]> = {
      primary: [COLORS.gold, COLORS.goldDark],
      secondary: [COLORS.navyLight, 0x161a33],
      ghost: [0xffffff, 0xffffff],
      danger: [COLORS.red, 0x8e2b28],
    };
    const [top, bottom] = fills[this.variant];
    const r = h / 2;
    const alpha = this.variant === 'ghost' ? 0.14 : 1;
    if (!pressed) {
      g.fillStyle(bottom, this.variant === 'ghost' ? 0.1 : 1);
      g.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, r);
    }
    g.fillStyle(top, alpha);
    g.fillRoundedRect(-w / 2, -h / 2 + (pressed ? 3 : 0), w, h, r);
    g.fillStyle(0xffffff, this.variant === 'primary' ? 0.25 : 0.08);
    g.fillRoundedRect(-w / 2 + 6, -h / 2 + 4 + (pressed ? 3 : 0), w - 12, h / 2 - 6, r / 1.6);
    if (this.variant === 'secondary' || this.variant === 'ghost') {
      g.lineStyle(2, COLORS.gold, 0.6);
      g.strokeRoundedRect(-w / 2, -h / 2 + (pressed ? 3 : 0), w, h, r);
    }
    this.label.setY(pressed ? 3 : 0);
  }
}

/** Botão redondo de ícone (menu, celular...). */
export class IconButton extends Phaser.GameObjects.Container {
  private badge: Phaser.GameObjects.Arc;
  constructor(scene: Phaser.Scene, x: number, y: number, icon: string, onClick: () => void, size = 48) {
    super(scene, x, y);
    const g = scene.add.graphics();
    g.fillStyle(0x000000, 0.3).fillCircle(0, 3, size / 2);
    g.fillStyle(COLORS.navy, 0.92).fillCircle(0, 0, size / 2);
    g.lineStyle(2, COLORS.gold, 0.7).strokeCircle(0, 0, size / 2);
    const t = uiText(scene, 0, 0, icon, { size: size * 0.42, weight: 900, color: CSS.gold }).setOrigin(0.5);
    this.badge = scene.add.circle(size / 2 - 6, -size / 2 + 6, 7, COLORS.red).setStrokeStyle(2, 0xffffff).setVisible(false);
    this.add([g, t, this.badge]);
    this.setSize(size, size);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => scene.tweens.add({ targets: this, scale: 0.9, duration: 60 }));
    this.on('pointerout', () => scene.tweens.add({ targets: this, scale: 1, duration: 80 }));
    this.on('pointerup', () => {
      scene.tweens.add({ targets: this, scale: 1, duration: 80 });
      onClick();
    });
    scene.add.existing(this);
  }
  setBadge(on: boolean): this {
    this.badge.setVisible(on);
    return this;
  }
}

/** Textura de gradiente vertical (para céus/fundos), esticada até o tamanho desejado. */
export function gradientTexture(scene: Phaser.Scene, key: string, stops: [number, string][]): string {
  if (!scene.textures.exists(key)) {
    const t = scene.textures.createCanvas(key, 4, 256);
    if (t) {
      const c = t.getContext();
      const g = c.createLinearGradient(0, 0, 0, 256);
      for (const [o, col] of stops) g.addColorStop(o, col);
      c.fillStyle = g;
      c.fillRect(0, 0, 4, 256);
      t.refresh();
    }
  }
  return key;
}
