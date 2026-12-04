import Phaser from 'phaser';
import { isLectionary, sectionLabel } from '../../core/marking/books';
import { evaluateMarking } from '../../core/marking/evaluate';
import type { Book, BookId, Celebration, MarkingResult, Placement, Readings, RibbonId, RibbonRequirement } from '../../core/types';
import type { Folheto } from '../../core/liturgy/folheto';
import { COLORS, CSS, drawPanel, PillButton, uiText } from '../ui/theme';

export interface MarkingSceneData {
  kind: 'missal' | 'lecionario';
  celebration: Celebration;
  /** Leituras (missa de treino). Na missa do dia, o jogador consulta o folheto. */
  readings?: Readings;
  folheto?: Folheto;
  requirements: RibbonRequirement[];
  books: Book[];
  /** result = null quando o jogador fecha sem confirmar. */
  onDone: (result: MarkingResult | null, book: BookId) => void;
}

const RIBBON_INFO: Record<RibbonId, { label: string; color: number }> = {
  proprio: { label: 'Próprio do dia', color: 0x2f8a3c },
  ordinario: { label: 'Ordinário da Missa', color: 0xc62828 },
  prefacio: { label: 'Prefácio', color: 0xe0a82e },
  'oracao-eucaristica': { label: 'Oração Eucarística', color: 0x7b2fa0 },
  bencao: { label: 'Bênção solene', color: 0xeeeeee },
  leituras: { label: 'Leituras do dia', color: 0x1e63c4 },
};

const LITURGICAL: Record<string, [number, string]> = {
  verde: [0x2f8a3c, 'Verde'],
  roxo: [0x6a1b9a, 'Roxo'],
  branco: [0xf5f5f5, 'Branco'],
  vermelho: [0xc62828, 'Vermelho'],
  rosa: [0xf48fb1, 'Rosa'],
  preto: [0x222222, 'Preto'],
};

const BOOK_COVERS: Record<string, number> = {
  missal: 0x7d1424,
  'lec-dominical': 0x1f6b3a,
  'lec-semanal': 0x1f4f9a,
  'lec-santoral': 0x8a2232,
};

/**
 * Marcação das fitas em formato de livro aberto (US1 treino / US2 dia real).
 * Toque numa fita (página esquerda) e depois na seção (página direita). Avaliação no core.
 */
export class MarkingScene extends Phaser.Scene {
  private d!: MarkingSceneData;
  private reqs: RibbonRequirement[] = [];
  private selected = 0;
  private placements = new Map<RibbonId, Placement>();
  private lecBook: BookId | null = null;
  private sub: string | null = null;
  private layer!: Phaser.GameObjects.Container;
  private result: MarkingResult | null = null;

  constructor() {
    super('Marking');
  }

  create(data: MarkingSceneData): void {
    this.d = data;
    this.reqs = data.requirements.filter((r) => (data.kind === 'missal' ? r.book === 'missal' : isLectionary(r.book)));
    this.selected = 0;
    this.placements = new Map();
    this.lecBook = null;
    this.sub = null;
    this.result = null;
    this.layer = this.add.container(0, 0);
    this.input.keyboard?.on('keydown-ESC', () => this.finish(null));
    this.scale.on('resize', this.render, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.render, this));
    this.render();
    this.layer.setAlpha(0).setY(20);
    this.tweens.add({ targets: this.layer, alpha: 1, y: 0, duration: 220, ease: 'Cubic.Out' });
  }

  private put<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.layer.add(o);
    return o;
  }

  private render(): void {
    this.layer.removeAll(true);
    if (this.result) return this.renderResult();
    const { width: W, height: H } = this.scale;
    this.put(this.add.rectangle(0, 0, W, H, 0x0b0d1c, 0.72).setOrigin(0).setInteractive());

    const bw = Math.min(W - 20, 960);
    const bh = Math.min(H - 20, 560);
    const bx = (W - bw) / 2;
    const by = (H - bh) / 2;
    const cover = this.d.kind === 'missal' ? BOOK_COVERS.missal : BOOK_COVERS[this.lecBook ?? 'lec-semanal'];

    // capa (couro) e páginas
    const g = this.put(this.add.graphics());
    drawPanel(g, bx, by, bw, bh, { fill: cover, alpha: 1, radius: 20 });
    g.lineStyle(2, COLORS.gold, 0.7).strokeRoundedRect(bx + 6, by + 6, bw - 12, bh - 12, 16);
    const pad = 14;
    const px0 = bx + pad;
    const py0 = by + pad;
    const pw = bw - pad * 2;
    const ph = bh - pad * 2 - 58;
    const split = Math.round(pw * 0.42);
    g.fillStyle(COLORS.parchment, 1).fillRoundedRect(px0, py0, pw, ph, 10);
    g.fillStyle(COLORS.parchmentDark, 1).fillRect(px0 + split - 10, py0, 20, ph);
    g.fillStyle(0x000000, 0.08).fillRect(px0 + split - 3, py0, 6, ph);

    this.renderLeftPage(px0 + 16, py0 + 14, split - 36, ph - 28);
    this.renderRightPage(px0 + split + 20, py0 + 14, pw - split - 36, ph - 28);

    // rodapé
    const fy = by + bh - 36;
    this.put(new PillButton(this, bx + 90, fy, 'Voltar', () => this.finish(null), { w: 150, h: 46, variant: 'secondary', size: 16 }));
    const all = this.reqs.every((r) => this.placements.has(r.ribbon));
    const confirm = this.put(
      new PillButton(this, bx + bw - 110, fy, all ? 'Confirmar ✓' : `Fitas ${this.placements.size}/${this.reqs.length}`, () => {
        if (!all) return;
        this.result = evaluateMarking(this.reqs, {
          celebrationId: this.d.celebration.id,
          date: this.d.celebration.date,
          placements: [...this.placements.values()],
        });
        this.render();
      }, { w: 190, h: 46, size: 16 }),
    );
    confirm.setEnabled(all);
  }

  private renderLeftPage(x: number, y: number, w: number, h: number) {
    const c = this.d.celebration;
    const title = this.d.kind === 'missal' ? 'MISSAL ROMANO' : 'LECIONÁRIOS';
    this.put(uiText(this, x, y, title, { size: 13, weight: 900, color: '#8a1a2a' }));
    // cartão "Hoje"
    const [col, colName] = LITURGICAL[c.color] ?? [0xffffff, c.color];
    const cardY = y + 22;
    const nameT = uiText(this, x + 40, cardY + 24, c.name, { size: 15, weight: 800, color: CSS.ink, wrap: w - 52 });
    const cardH = nameT.height + 40;
    const g = this.put(this.add.graphics());
    g.fillStyle(0xffffff, 0.65).fillRoundedRect(x, cardY, w, cardH, 12);
    g.fillStyle(col, 1).fillCircle(x + 20, cardY + 22, 10);
    g.lineStyle(2, 0x000000, 0.25).strokeCircle(x + 20, cardY + 22, 10);
    this.put(uiText(this, x + 40, cardY + 8, `HOJE · cor ${colName.toLowerCase()}`, { size: 11, weight: 900, color: CSS.brown }));
    this.put(nameT);
    let cy = cardY + cardH + 12;

    if (this.d.folheto) {
      const fb = this.put(
        new PillButton(this, x + 95, cy + 16, 'Consultar folheto', () => {
          this.scene.pause();
          this.scene.launch('Folheto', { folheto: this.d.folheto, onClose: () => this.scene.resume() });
          this.scene.bringToTop('Folheto');
        }, { w: 190, h: 34, size: 13, variant: 'secondary', icon: '📄' }),
      );
      void fb;
      cy += 44;
    }
    if (this.d.kind === 'lecionario') {
      const r = this.d.readings;
      if (r) {
        const refs = [r.firstReading, r.psalm, r.secondReading, r.gospel].filter(Boolean).map((x) => `• ${x!.title}: ${x!.ref}`);
        const t = this.put(uiText(this, x, cy, `Diretório litúrgico\n${refs.join('\n')}`, { size: 12, weight: 700, color: '#28407a', wrap: w }));
        cy += t.height + 12;
      }
      this.put(uiText(this, x, cy, 'ESCOLHA O LIVRO', { size: 11, weight: 900, color: CSS.brown }));
      cy += 18;
      const vols = this.d.books.filter((b) => isLectionary(b.id));
      const vw = (w - 12) / 3;
      vols.forEach((b, i) => {
        const vx = x + i * (vw + 6);
        const active = b.id === this.lecBook;
        const vg = this.put(this.add.graphics());
        vg.fillStyle(0x000000, 0.2).fillRoundedRect(vx + 2, cy + 4, vw, 58, 8);
        vg.fillStyle(BOOK_COVERS[b.id], 1).fillRoundedRect(vx, cy + (active ? -4 : 0), vw, 58, 8);
        if (active) vg.lineStyle(3, COLORS.gold, 1).strokeRoundedRect(vx, cy - 4, vw, 58, 8);
        vg.fillStyle(0xf2c14e, 1).fillRect(vx + vw / 2 - 1, cy + 10 + (active ? -4 : 0), 2, 12);
        const label = b.name.replace('Lecionário ', '');
        this.put(uiText(this, vx + vw / 2, cy + 38 + (active ? -4 : 0), label, { size: 12, weight: 800, align: 'center' }).setOrigin(0.5));
        const zone = this.put(this.add.zone(vx, cy - 4, vw, 62).setOrigin(0).setInteractive({ useHandCursor: true }));
        zone.on('pointerup', () => {
          this.lecBook = b.id;
          this.render();
        });
      });
      cy += 70;
    }

    this.put(uiText(this, x, cy, 'FITAS', { size: 11, weight: 900, color: CSS.brown }));
    cy += 18;
    const rowH = Phaser.Math.Clamp(Math.floor((y + h - cy) / Math.max(1, this.reqs.length)), 34, 52);
    this.reqs.forEach((req, i) => {
      const info = RIBBON_INFO[req.ribbon];
      const ry = cy + i * rowH;
      const active = i === this.selected;
      const placed = this.placements.get(req.ribbon);
      const rg = this.put(this.add.graphics());
      if (active) {
        rg.fillStyle(COLORS.gold, 0.35).fillRoundedRect(x - 4, ry, w + 8, rowH - 4, 10);
        rg.lineStyle(2, COLORS.goldDark, 1).strokeRoundedRect(x - 4, ry, w + 8, rowH - 4, 10);
      }
      // fita de seda
      rg.fillStyle(info.color, 1).fillRect(x + 4, ry + 4, 12, rowH - 12);
      rg.fillTriangle(x + 4, ry + rowH - 8, x + 16, ry + rowH - 8, x + 10, ry + rowH - 14);
      rg.fillStyle(0xffffff, 0.3).fillRect(x + 6, ry + 4, 3, rowH - 14);
      this.put(uiText(this, x + 26, ry + 4, info.label, { size: 14, weight: 800, color: CSS.ink }));
      this.put(
        uiText(this, x + 26, ry + 22, placed ? `✓ ${sectionLabel(this.d.books, placed.book, placed.sectionId)}` : 'toque e escolha a página →', {
          size: 11,
          weight: 700,
          color: placed ? CSS.green : '#8a7a62',
          wrap: w - 30,
        }),
      );
      const zone = this.put(this.add.zone(x - 4, ry, w + 8, rowH - 4).setOrigin(0).setInteractive({ useHandCursor: true }));
      zone.on('pointerup', () => {
        this.selected = i;
        this.sub = null;
        this.render();
      });
    });
  }

  private renderRightPage(x: number, y: number, w: number, h: number) {
    const req = this.reqs[this.selected];
    const bookId: BookId | null = this.d.kind === 'missal' ? 'missal' : this.lecBook;
    if (!bookId) {
      this.put(uiText(this, x + w / 2, y + h / 2, 'Escolha primeiro qual lecionário\nvocê vai usar hoje ←', { size: 16, weight: 800, color: '#8a7a62', align: 'center' }).setOrigin(0.5));
      return;
    }
    const book = this.d.books.find((b) => b.id === bookId);
    let sections = (book?.sections ?? []).filter((s) => this.d.kind === 'lecionario' || s.group === req?.ribbon);
    this.put(uiText(this, x, y, `${book?.name ?? ''}`.toUpperCase(), { size: 13, weight: 900, color: '#8a1a2a' }));
    this.put(uiText(this, x, y + 18, `Onde vai a fita “${RIBBON_INFO[req.ribbon].label}”?`, { size: 13, weight: 700, color: CSS.brown, wrap: w }));
    let top = y + 46;
    const placed = req && this.placements.get(req.ribbon);
    // listas longas (prefácios) ganham abas por grupo
    const subs = [...new Set(sections.map((s) => s.sub).filter((s): s is string => !!s))];
    if (subs.length > 1) {
      const placedSub = sections.find((s) => s.id === placed?.sectionId)?.sub;
      if (!this.sub || !subs.includes(this.sub)) this.sub = placedSub ?? subs[0];
      let cx = x - 4;
      let cyy = top;
      for (const sb of subs) {
        const t = uiText(this, 0, 0, sb, { size: 12, weight: 800, color: sb === this.sub ? CSS.ink : CSS.brown });
        const cw = t.width + 18;
        if (cx + cw > x + w) {
          cx = x - 4;
          cyy += 30;
        }
        const cg = this.put(this.add.graphics());
        cg.fillStyle(sb === this.sub ? COLORS.gold : 0x8a7a62, sb === this.sub ? 1 : 0.18).fillRoundedRect(cx, cyy, cw, 26, 13);
        t.setPosition(cx + 9, cyy + 13).setOrigin(0, 0.5);
        this.put(t);
        const z = this.put(this.add.zone(cx, cyy, cw, 26).setOrigin(0).setInteractive({ useHandCursor: true }));
        z.on('pointerup', () => {
          this.sub = sb;
          this.render();
        });
        cx += cw + 6;
      }
      top = cyy + 34;
      sections = sections.filter((s) => s.sub === this.sub);
    }
    const rowH = Phaser.Math.Clamp(Math.floor((y + h - top) / Math.max(1, sections.length)), 26, 40);
    sections.forEach((s, i) => {
      const ry = top + i * rowH;
      const isHere = !!placed && placed.book === bookId && placed.sectionId === s.id;
      const g = this.put(this.add.graphics());
      g.fillStyle(isHere ? 0xd9eecf : 0xffffff, isHere ? 1 : i % 2 ? 0.25 : 0.45).fillRoundedRect(x - 6, ry, w + 12, rowH - 3, 8);
      if (isHere) {
        const col = RIBBON_INFO[req.ribbon].color;
        g.fillStyle(col, 1).fillRect(x + w - 26, ry - 4, 12, rowH + 4);
        g.fillTriangle(x + w - 26, ry + rowH, x + w - 14, ry + rowH, x + w - 20, ry + rowH - 6);
      }
      const size = rowH < 32 ? 13 : 15;
      const label = this.put(uiText(this, x + 4, ry + (rowH - 3) / 2, s.label, { size, weight: 700, color: CSS.ink }).setOrigin(0, 0.5));
      const pageT = this.put(uiText(this, x + w - (isHere ? 34 : 6), ry + (rowH - 3) / 2, `p. ${s.page}`, { size: 12, weight: 800, color: '#8a7a62' }).setOrigin(1, 0.5));
      // pontilhado até o número da página
      const dotsStart = label.x + label.width + 8;
      const dotsEnd = pageT.x - pageT.width - 8;
      for (let dx = dotsStart; dx < dotsEnd; dx += 6) g.fillStyle(0x8a7a62, 0.5).fillRect(dx, ry + rowH / 2 + 2, 2, 2);
      const zone = this.put(this.add.zone(x - 6, ry, w + 12, rowH - 3).setOrigin(0).setInteractive({ useHandCursor: true }));
      zone.on('pointerup', () => {
        this.placements.set(req.ribbon, { ribbon: req.ribbon, book: bookId, sectionId: s.id });
        const next = this.reqs.findIndex((r) => !this.placements.has(r.ribbon));
        if (next >= 0 && next !== this.selected) {
          this.selected = next;
          this.sub = null;
        }
        this.render();
      });
    });
  }

  private renderResult(): void {
    const r = this.result!;
    const { width: W, height: H } = this.scale;
    this.put(this.add.rectangle(0, 0, W, H, 0x0b0d1c, 0.78).setOrigin(0).setInteractive());
    const cw = Math.min(W - 30, 520);
    const rows = r.perRibbon.length;
    const ch = Math.min(H - 30, 190 + rows * 46);
    const cx = (W - cw) / 2;
    const cy = (H - ch) / 2;
    const g = this.put(this.add.graphics());
    drawPanel(g, cx, cy, cw, ch, { radius: 22, border: COLORS.gold, borderAlpha: 0.7 });
    const stars = r.score === 100 ? 3 : r.score >= 60 ? 2 : 1;
    for (let i = 0; i < 3; i++) {
      const s = this.put(uiText(this, W / 2 + (i - 1) * 54, cy + 40, '★', { size: 46, weight: 900, color: i < stars ? CSS.gold : '#3a4070' }).setOrigin(0.5));
      if (i < stars) {
        s.setScale(0);
        this.tweens.add({ targets: s, scale: 1, delay: 150 + i * 160, duration: 260, ease: 'Back.Out' });
      }
    }
    const title = r.score === 100 ? 'Perfeito!' : r.score >= 60 ? 'Quase lá!' : 'Vamos tentar de novo';
    this.put(uiText(this, W / 2, cy + 84, title, { size: 24, weight: 900, color: CSS.cream }).setOrigin(0.5));
    r.perRibbon.forEach((rr, i) => {
      const y = cy + 112 + i * 46;
      const info = RIBBON_INFO[rr.ribbon];
      const rg = this.put(this.add.graphics());
      rg.fillStyle(0xffffff, 0.06).fillRoundedRect(cx + 18, y, cw - 36, 40, 10);
      rg.fillStyle(info.color, 1).fillRect(cx + 28, y + 6, 8, 28);
      this.put(uiText(this, cx + 46, y + 4, info.label, { size: 14, weight: 800 }));
      const chosen = rr.chosen ? sectionLabel(this.d.books, rr.chosen.book, rr.chosen.sectionId) : 'sem fita';
      this.put(uiText(this, cx + 46, y + 22, chosen, { size: 12, weight: 600, color: CSS.muted, wrap: cw - 120 }));
      this.put(uiText(this, cx + cw - 34, y + 20, rr.correct ? '✓' : '✗', { size: 24, weight: 900, color: rr.correct ? '#6fdc8c' : '#ff7b72' }).setOrigin(0.5));
    });
    this.put(new PillButton(this, W / 2, cy + ch - 36, 'Continuar', () => this.finish(r), { w: 200, h: 48 }));
  }

  private finish(result: MarkingResult | null): void {
    const book: BookId = this.d.kind === 'missal' ? 'missal' : (this.lecBook ?? this.reqs[0]?.book ?? 'lec-semanal');
    const cb = this.d.onDone;
    this.scene.stop();
    cb(result, book);
  }
}
