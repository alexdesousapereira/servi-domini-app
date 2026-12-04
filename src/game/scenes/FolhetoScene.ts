import Phaser from 'phaser';
import type { Folheto } from '../../core/liturgy/folheto';
import { LITURGICAL_COLORS, today } from '../today';
import { COLORS, CSS, drawPanel, PillButton, uiText } from '../ui/theme';

/** Folheto da Missa de hoje: o que marcar no Missal e no Lecionário. Abre por cima de outra cena. */
export class FolhetoScene extends Phaser.Scene {
  private onClose: (() => void) | null = null;
  private layer!: Phaser.GameObjects.Container;
  private folheto!: Folheto;

  constructor() {
    super('Folheto');
  }

  create(data: { onClose?: () => void; folheto?: Folheto }): void {
    this.onClose = data.onClose ?? null;
    this.folheto = data.folheto ?? today().folheto;
    this.layer = this.add.container(0, 0);
    this.render();
    this.scale.on('resize', this.render, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.render, this));
    this.layer.setY(30).setAlpha(0);
    this.tweens.add({ targets: this.layer, y: 0, alpha: 1, duration: 220, ease: 'Cubic.Out' });
  }

  private put<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.layer.add(o);
    return o;
  }

  private render() {
    this.layer.removeAll(true);
    const f = this.folheto;
    const { width: W, height: H } = this.scale;
    this.put(this.add.rectangle(0, 0, W, H, 0x0b0d1c, 0.72).setOrigin(0).setInteractive());
    const pw = Math.min(W - 24, 820);
    const ph = Math.min(H - 20, 600);
    const px = (W - pw) / 2;
    const py = (H - ph) / 2;
    const g = this.put(this.add.graphics());
    drawPanel(g, px, py, pw, ph, { fill: 0xfffdf6, alpha: 1, radius: 18 });
    const col = LITURGICAL_COLORS[f.color] ?? 0xffffff;
    g.fillStyle(col, 1).fillRoundedRect(px, py, pw, 14, { tl: 18, tr: 18, bl: 0, br: 0 });
    if (f.color === 'branco') g.lineStyle(1, 0xd6cfbd, 1).strokeRoundedRect(px, py, pw, 14, { tl: 18, tr: 18, bl: 0, br: 0 });

    const compact = ph < 460;
    const sz = compact ? 13 : 15;
    let y = py + 24;
    this.put(uiText(this, px + 24, y, 'FOLHETO DA MISSA', { size: 12, weight: 900, color: '#8a1a2a' }));
    this.put(uiText(this, px + pw - 24, y, f.dateLabel, { size: 12, weight: 800, color: '#6b6b80' }).setOrigin(1, 0));
    y += 20;
    const title = this.put(uiText(this, px + 24, y, f.title, { size: compact ? 20 : 26, weight: 900, color: CSS.ink, wrap: pw - 48 }));
    y += title.height + 6;
    const chips = [`Cor: ${f.color}`, f.rankLabel, f.season, f.precept ? '⛪ Dia de preceito' : ''].filter(Boolean);
    let cx = px + 24;
    for (const ch of chips) {
      const t = this.put(uiText(this, cx + 10, y + 13, ch, { size: 12, weight: 800, color: CSS.ink }).setOrigin(0, 0.5));
      const cg = this.put(this.add.graphics());
      cg.fillStyle(ch.startsWith('Cor') ? col : 0x1c2348, ch.startsWith('Cor') ? 0.35 : 0.08).fillRoundedRect(cx, y, t.width + 20, 26, 13);
      this.layer.moveDown(cg);
      cx += t.width + 28;
    }
    y += 38;

    if (!f.hasMass) {
      this.put(uiText(this, px + 24, y, 'Hoje não há celebração da Missa (Tríduo Pascal). Siga as orientações da equipe de liturgia.', { size: sz + 1, weight: 800, color: '#8a1a2a', wrap: pw - 48 }));
      y += 50;
    }

    // duas colunas: Missal | Lecionário
    const colW = (pw - 72) / 2;
    const section = (x: number, heading: string, icon: string, rows: { label: string; value: string }[]) => {
      const sg = this.put(this.add.graphics());
      const ic = this.put(this.add.image(x + 18, y + 16, icon).setScale(1));
      void ic;
      this.put(uiText(this, x + 42, y + 6, heading, { size: sz + 2, weight: 900, color: '#7a1424' }));
      let ry = y + 40;
      for (const r of rows) {
        this.put(uiText(this, x, ry, r.label.toUpperCase(), { size: 11, weight: 900, color: '#8a7a62' }));
        const v = this.put(uiText(this, x, ry + 15, r.value, { size: sz, weight: 800, color: CSS.ink, wrap: colW }));
        ry += v.height + 26;
      }
      sg.fillStyle(0xf3ead6, 1).fillRoundedRect(x - 10, y - 4, colW + 20, ry - y + 4, 12);
      this.layer.moveDown(sg);
      return ry;
    };
    const end1 = section(px + 30, 'Missal Romano', 'ic-missal', f.missal);
    const end2 = section(px + 42 + colW, 'Lecionário', 'ic-lecionario', [...f.lecionario, { label: 'Ciclo', value: f.cycle }]);
    y = Math.max(end1, end2) + 10;

    if (f.tip && y + 50 < py + ph - 70) {
      const tg = this.put(this.add.graphics());
      const t = this.put(uiText(this, px + 50, y + 10, f.tip, { size: sz - 1, weight: 700, color: '#28407a', wrap: pw - 90 }));
      tg.fillStyle(0xdfe8fb, 1).fillRoundedRect(px + 24, y, pw - 48, t.height + 20, 12);
      this.put(uiText(this, px + 34, y + 9, '💡', { size: sz }));
      this.layer.moveDown(tg);
      y += t.height + 28;
    }
    if (f.simplification) {
      this.put(uiText(this, px + 24, y, '* Data simplificada no jogo; confira o Diretório Litúrgico da CNBB.', { size: 11, weight: 700, color: '#8a7a62' }));
      y += 22;
    }
    // ajusta o papel ao conteúdo (sem espaço vazio) e centraliza na tela
    const realH = Math.min(ph, y - py + 74);
    const shift = (ph - realH) / 2;
    g.clear();
    drawPanel(g, px, py + shift, pw, realH, { fill: 0xfffdf6, alpha: 1, radius: 18 });
    g.fillStyle(col, 1).fillRoundedRect(px, py + shift, pw, 14, { tl: 18, tr: 18, bl: 0, br: 0 });
    this.layer.each((o: Phaser.GameObjects.GameObject) => {
      if (o !== g && o !== this.layer.first) (o as unknown as { y: number }).y += shift;
    });
    this.put(new PillButton(this, W / 2, py + shift + realH - 34, 'Entendi', () => this.close(), { w: 200, h: 48 }));
    void COLORS;
  }

  private close() {
    const cb = this.onClose;
    this.scene.stop();
    cb?.();
  }
}
