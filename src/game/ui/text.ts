import Phaser from 'phaser';

export const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

/** Texto nítido em resolução lógica baixa (renderiza em resolução maior). */
export function txt(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  size = 8,
  color = '#ffffff',
  extra: Phaser.Types.GameObjects.Text.TextStyle = {},
): Phaser.GameObjects.Text {
  return scene.add.text(x, y, text, {
    fontFamily: FONT,
    fontSize: `${size}px`,
    color,
    resolution: 4,
    ...extra,
  });
}

/** Botão retangular simples, tocável/clicável. Alvo mínimo ~44pt na tela do celular (constituição I). */
export function button(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  onClick: () => void,
  opts: { fill?: number; size?: number; color?: string } = {},
): Phaser.GameObjects.Container {
  const bg = scene.add.rectangle(0, 0, w, h, opts.fill ?? 0x3d2b1f).setStrokeStyle(1, 0xd4af37).setOrigin(0);
  const t = txt(scene, w / 2, h / 2, label, opts.size ?? 8, opts.color ?? '#ffffff').setOrigin(0.5);
  const c = scene.add.container(x, y, [bg, t]);
  c.setSize(w, h);
  bg.setInteractive({ useHandCursor: true }).on('pointerup', onClick);
  bg.on('pointerover', () => bg.setFillStyle((opts.fill ?? 0x3d2b1f) + 0x111111));
  bg.on('pointerout', () => bg.setFillStyle(opts.fill ?? 0x3d2b1f));
  return c;
}
