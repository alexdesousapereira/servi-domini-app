import Phaser from 'phaser';
import { isLectionary, sectionLabel } from '../../core/marking/books';
import { evaluateMarking } from '../../core/marking/evaluate';
import type { Book, BookId, Celebration, MarkingResult, Placement, Readings, RibbonId, RibbonRequirement } from '../../core/types';
import { button, txt } from '../ui/text';

export interface MarkingSceneData {
  kind: 'missal' | 'lecionario';
  celebration: Celebration;
  readings: Readings;
  requirements: RibbonRequirement[];
  books: Book[];
  /** result = null quando o jogador fecha sem confirmar. */
  onDone: (result: MarkingResult | null, book: BookId) => void;
}

const RIBBON_INFO: Record<RibbonId, { label: string; color: number }> = {
  proprio: { label: 'Próprio do dia', color: 0x2f7d32 },
  ordinario: { label: 'Ordinário', color: 0xc62828 },
  prefacio: { label: 'Prefácio', color: 0xd4af37 },
  'oracao-eucaristica': { label: 'Oração Eucarística', color: 0x6a1b9a },
  bencao: { label: 'Bênção solene', color: 0xf5f5f5 },
  leituras: { label: 'Leituras do dia', color: 0x1565c0 },
};

const COLOR_NAMES: Record<string, number> = {
  verde: 0x2f7d32,
  roxo: 0x6a1b9a,
  branco: 0xf5f5f5,
  vermelho: 0xc62828,
  rosa: 0xf48fb1,
  preto: 0x222222,
};

/**
 * Tela de marcação das fitas (US1 treino / US2 dia real).
 * Toque numa fita à esquerda e depois na seção à direita. A avaliação é feita pelo core.
 */
export class MarkingScene extends Phaser.Scene {
  private d!: MarkingSceneData;
  private reqs: RibbonRequirement[] = [];
  private selected = 0;
  private placements = new Map<RibbonId, Placement>();
  private lecBook: BookId = 'lec-dominical';
  private ui: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('Marking');
  }

  create(data: MarkingSceneData): void {
    this.d = data;
    this.reqs = data.requirements.filter((r) => (data.kind === 'missal' ? r.book === 'missal' : isLectionary(r.book)));
    this.selected = 0;
    this.placements = new Map();
    this.lecBook = 'lec-dominical';
    this.input.keyboard?.on('keydown-ESC', () => this.finish(null));
    this.render();
  }

  private clear(): void {
    for (const o of this.ui) o.destroy();
    this.ui = [];
  }

  private add2<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.ui.push(o);
    return o;
  }

  private render(): void {
    this.clear();
    const { width, height } = this.scale.gameSize;
    const c = this.d.celebration;
    this.add2(this.add.rectangle(0, 0, width, height, 0x2b1d14, 0.97).setOrigin(0));

    const title = this.d.kind === 'missal' ? 'Missal Romano' : 'Lecionários';
    this.add2(txt(this, 6, 4, title, 10, '#f5d77a', { fontStyle: 'bold' }));
    this.add2(this.add.rectangle(width - 12, 9, 8, 8, COLOR_NAMES[c.color] ?? 0xffffff).setStrokeStyle(1, 0xffffff));
    this.add2(txt(this, width - 20, 4, `Cor: ${c.color}`, 7, '#cccccc').setOrigin(1, 0));
    this.add2(txt(this, 6, 18, `Hoje: ${c.name}`, 7, '#ffffff', { wordWrap: { width: width - 12 } }));

    if (this.d.kind === 'lecionario') {
      const r = this.d.readings;
      const refs = [r.firstReading.ref, r.psalm.ref, r.secondReading?.ref, r.gospel.ref].filter(Boolean).join(' · ');
      this.add2(txt(this, 6, 28, `Diretório litúrgico: ${refs}`, 7, '#bbdefb', { wordWrap: { width: width - 12 } }));
    }

    const top = 42;
    // ---- coluna esquerda: fitas (missal) ou volumes (lecionário) ----
    if (this.d.kind === 'lecionario') {
      this.add2(txt(this, 6, top, 'Escolha o lecionário:', 7, '#cccccc'));
      const vols = this.d.books.filter((b) => isLectionary(b.id));
      vols.forEach((b, i) => {
        const active = b.id === this.lecBook;
        this.add2(
          button(this, 6, top + 10 + i * 24, 122, 20, b.name, () => {
            this.lecBook = b.id;
            this.render();
          }, { fill: active ? 0x5d4030 : 0x3d2b1f, color: active ? '#f5d77a' : '#ffffff' }),
        );
      });
    }
    const ribbonsTop = this.d.kind === 'lecionario' ? top + 10 + 3 * 24 + 6 : top;
    this.reqs.forEach((req, i) => {
      const info = RIBBON_INFO[req.ribbon];
      const y = ribbonsTop + i * 26;
      const active = i === this.selected;
      const bg = this.add2(
        this.add.rectangle(6, y, 122, 22, active ? 0x5d4030 : 0x3d2b1f).setOrigin(0).setStrokeStyle(1, active ? 0xf5d77a : 0x7a5a40),
      );
      bg.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        this.selected = i;
        this.render();
      });
      this.add2(this.add.rectangle(10, y + 3, 5, 16, info.color).setOrigin(0));
      this.add2(txt(this, 19, y + 2, info.label, 7, '#ffffff'));
      const placed = this.placements.get(req.ribbon);
      this.add2(
        txt(this, 19, y + 11, placed ? sectionLabel(this.d.books, placed.book, placed.sectionId) : '— sem fita —', 6, placed ? '#c8e6c9' : '#999999', {
          wordWrap: { width: 106 },
        }),
      );
    });

    // ---- coluna direita: seções ----
    const req = this.reqs[this.selected];
    const bookId: BookId = this.d.kind === 'missal' ? 'missal' : this.lecBook;
    const book = this.d.books.find((b) => b.id === bookId);
    const sections = (book?.sections ?? []).filter((s) => this.d.kind === 'lecionario' || s.group === req?.ribbon);
    this.add2(txt(this, 136, top, `${book?.name ?? ''} — toque na seção para pôr a fita`, 7, '#cccccc'));
    sections.forEach((s, i) => {
      const y = top + 10 + i * 15;
      const placed = req && this.placements.get(req.ribbon);
      const isHere = !!placed && placed.book === bookId && placed.sectionId === s.id;
      const bg = this.add2(
        this.add.rectangle(136, y, width - 142, 13, isHere ? 0x33502f : 0x3d2b1f).setOrigin(0).setStrokeStyle(1, 0x7a5a40),
      );
      bg.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        if (!req) return;
        this.placements.set(req.ribbon, { ribbon: req.ribbon, book: bookId, sectionId: s.id });
        if (this.selected < this.reqs.length - 1 && this.d.kind === 'missal') this.selected++;
        this.render();
      });
      this.add2(txt(this, 140, y + 2, s.label, 7, '#ffffff'));
      this.add2(txt(this, width - 10, y + 2, `p. ${s.page}`, 7, '#bbbbbb').setOrigin(1, 0));
    });

    // ---- rodapé ----
    this.add2(button(this, 6, height - 24, 70, 18, 'Voltar', () => this.finish(null), { fill: 0x4a3a30 }));
    const allPlaced = this.reqs.every((r) => this.placements.has(r.ribbon));
    this.add2(
      button(this, width - 106, height - 24, 100, 18, allPlaced ? 'Confirmar' : 'Coloque as fitas', () => {
        if (allPlaced) this.showResult();
      }, { fill: allPlaced ? 0x2f5d2f : 0x3d3d3d }),
    );
  }

  private showResult(): void {
    const marking = {
      celebrationId: this.d.celebration.id,
      date: this.d.celebration.date,
      placements: [...this.placements.values()],
    };
    const result = evaluateMarking(this.reqs, marking);
    this.clear();
    const { width, height } = this.scale.gameSize;
    this.add2(this.add.rectangle(0, 0, width, height, 0x2b1d14, 0.97).setOrigin(0));
    const perfect = result.score === 100;
    this.add2(txt(this, width / 2, 14, perfect ? 'Tudo certo!' : `Acertos: ${result.score}%`, 12, perfect ? '#a5d6a7' : '#ffcc80', { fontStyle: 'bold' }).setOrigin(0.5));
    result.perRibbon.forEach((r, i) => {
      const y = 36 + i * 22;
      const info = RIBBON_INFO[r.ribbon];
      this.add2(txt(this, 12, y, `${r.correct ? '✔' : '✘'} ${info.label}`, 8, r.correct ? '#a5d6a7' : '#ef9a9a'));
      const chosen = r.chosen ? sectionLabel(this.d.books, r.chosen.book, r.chosen.sectionId) : 'sem fita';
      this.add2(txt(this, 24, y + 10, `Você marcou: ${chosen}`, 7, '#dddddd'));
    });
    this.add2(button(this, width / 2 - 50, height - 26, 100, 20, 'Continuar', () => this.finish(result)));
  }

  private finish(result: MarkingResult | null): void {
    const book: BookId = this.d.kind === 'missal' ? 'missal' : (this.reqs[0]?.book ?? 'lec-semanal');
    const cb = this.d.onDone;
    this.scene.stop();
    cb(result, book);
  }
}
