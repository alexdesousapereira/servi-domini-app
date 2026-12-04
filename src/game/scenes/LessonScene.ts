import Phaser from 'phaser';
import { checkOrder, checkQuiz, nextStep, shuffled, startLesson, starsFor, type Lesson, type LessonRun, type LessonStep, type OrderItem } from '../../core/lessons/engine';
import { completeLesson, completeMission } from '../../core/progress/xp';
import type { MarkingResult } from '../../core/types';
import { iconKey } from '../art';
import { books, lessons, trainingCelebration } from '../content';
import { session } from '../session';
import { today } from '../today';
import { COLORS, CSS, drawPanel, gradientTexture, PillButton, uiText } from '../ui/theme';
import type { MarkingSceneData } from './MarkingScene';

type Quiz = Extract<LessonStep, { type: 'quiz' }>;
type Order = Extract<LessonStep, { type: 'order' }>;

/** Lição em etapas (cartões, quiz, ordem, marcação), estilo app de aprendizado mobile. */
export class LessonScene extends Phaser.Scene {
  private lesson!: Lesson;
  private run!: LessonRun;
  private stepMistakes = 0;
  private layer!: Phaser.GameObjects.Container;
  // estado do passo atual
  private answered: number | null = null;
  private placed: OrderItem[] = [];
  private pool: OrderItem[] = [];
  private orderFeedback: { correct: boolean; firstWrong: number } | null = null;
  private markingFeedback: string[] | null = null;

  constructor() {
    super('Lesson');
  }

  create(data: { lessonId: string }): void {
    this.lesson = lessons.find((l) => l.id === data.lessonId)!;
    this.run = startLesson(this.lesson);
    this.registered = false;
    this.gained = 0;
    this.layer = this.add.container(0, 0);
    this.resetStep();
    this.render();
    this.scale.on('resize', this.render, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.render, this));
    this.cameras.main.fadeIn(200);
  }

  private resetStep() {
    this.stepMistakes = 0;
    this.answered = null;
    this.orderFeedback = null;
    this.markingFeedback = null;
    const step = this.lesson.steps[this.run.index];
    if (step?.type === 'order') {
      this.placed = [];
      this.pool = shuffled(step.items, this.run.index * 97 + this.lesson.id.length * 13);
    }
  }

  private put<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.layer.add(o);
    return o;
  }

  private render() {
    this.layer.removeAll(true);
    const { width: W, height: H } = this.scale;
    this.put(this.add.image(0, 0, gradientTexture(this, 'lesson-bg', [[0, '#1c2348'], [1, '#2c2347']])).setOrigin(0).setDisplaySize(W, H));
    if (this.run.finished) return this.renderEnd();

    // topo: fechar, barra de progresso
    const close = this.put(uiText(this, 26, 30, '✕', { size: 26, weight: 900, color: CSS.muted }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    close.on('pointerup', () => this.exit());
    const bx = 54;
    const bw = W - bx - 80;
    const g = this.put(this.add.graphics());
    g.fillStyle(0xffffff, 0.12).fillRoundedRect(bx, 24, bw, 14, 7);
    const prog = this.run.index / this.lesson.steps.length;
    g.fillStyle(COLORS.gold, 1).fillRoundedRect(bx, 24, Math.max(14, bw * prog), 14, 7);
    this.put(uiText(this, W - 20, 31, `${this.run.index + 1}/${this.lesson.steps.length}`, { size: 14, weight: 900, color: CSS.gold }).setOrigin(1, 0.5));

    const step = this.lesson.steps[this.run.index];
    const area = { x: 20, y: 56, w: W - 40, h: H - 56 - 16 };
    if (step.type === 'card') this.renderCard(step, area);
    else if (step.type === 'quiz') this.renderQuiz(step, area);
    else if (step.type === 'order') this.renderOrder(step, area);
    else if (step.type === 'marking') this.renderMarking(step, area);
  }

  // ---------- cartão ----------
  private renderCard(step: Extract<LessonStep, { type: 'card' }>, a: Area) {
    const wide = a.w > a.h * 1.3;
    const cw = Math.min(a.w, 900);
    const cx = a.x + (a.w - cw) / 2;
    const ch = a.h - 70;
    const g = this.put(this.add.graphics());
    drawPanel(g, cx, a.y, cw, ch, { fill: COLORS.parchment, alpha: 1, radius: 22 });
    const iconSize = Math.min(ch * 0.55, wide ? cw * 0.28 : cw * 0.4);
    if (step.icon) {
      const ix = wide ? cx + 30 + iconSize / 2 : cx + cw / 2;
      const iy = wide ? a.y + ch / 2 : a.y + 20 + iconSize / 2;
      const bg = this.put(this.add.graphics());
      bg.fillStyle(0x1c2348, 0.08).fillCircle(ix, iy, iconSize * 0.62);
      const ic = this.put(this.add.image(ix, iy, iconKey(step.icon)));
      ic.setScale(iconSize / Math.max(ic.width, ic.height));
      this.tweens.add({ targets: ic, y: iy - 6, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    const tx = wide ? cx + 60 + iconSize : cx + 28;
    const tw = wide ? cw - iconSize - 90 : cw - 56;
    const size = Phaser.Math.Clamp(Math.round(a.h / 24), 15, 24);
    const titleT = this.put(uiText(this, tx, 0, step.title, { size: size + 8, weight: 900, color: '#7a1424', wrap: tw }));
    const bodyT = this.put(uiText(this, tx, 0, step.text, { size, weight: 700, color: CSS.ink, wrap: tw, lineSpacing: 6 }));
    const blockH = titleT.height + 14 + bodyT.height;
    const ty = wide ? a.y + Math.max(24, (ch - blockH) / 2) : a.y + 40 + iconSize;
    titleT.setY(ty);
    bodyT.setY(ty + titleT.height + 14);
    this.continueButton(a, () => this.advance());
  }

  // ---------- quiz ----------
  private renderQuiz(step: Quiz, a: Area) {
    const wide = a.w > a.h * 1.3;
    const size = Phaser.Math.Clamp(Math.round(a.h / 24), 15, 24);
    let qx = a.x;
    if (step.icon && wide) {
      const ic = this.put(this.add.image(a.x + 70, a.y + 60, iconKey(step.icon)));
      ic.setScale(96 / Math.max(ic.width, ic.height));
      qx = a.x + 140;
    }
    const q = this.put(uiText(this, qx, a.y + 20, step.question, { size: size + 4, weight: 900, wrap: a.x + a.w - qx }));
    const optTop = Math.max(a.y + 130, q.y + q.height + 24);
    const avail = a.y + a.h - 80 - optTop;
    const oh = Math.min(64, avail / step.options.length - 10);
    const ow = Math.min(a.w, 720);
    step.options.forEach((opt, i) => {
      const y = optTop + i * (oh + 10);
      const x = a.x + (a.w - ow) / 2;
      const g = this.put(this.add.graphics());
      let fill = 0xffffff;
      let alpha = 0.1;
      let border = 0xffffff;
      if (this.answered !== null) {
        if (i === step.answer) [fill, alpha, border] = [COLORS.green, 0.55, 0x7be495];
        else if (i === this.answered) [fill, alpha, border] = [COLORS.red, 0.5, 0xff8a80];
      }
      g.fillStyle(fill, alpha).fillRoundedRect(x, y, ow, oh, 14);
      g.lineStyle(2, border, 0.5).strokeRoundedRect(x, y, ow, oh, 14);
      g.fillStyle(0xffffff, 0.15).fillCircle(x + 26, y + oh / 2, 14);
      this.put(uiText(this, x + 26, y + oh / 2, String.fromCharCode(65 + i), { size: 15, weight: 900 }).setOrigin(0.5));
      this.put(uiText(this, x + 52, y + oh / 2, opt, { size, weight: 800, wrap: ow - 70 }).setOrigin(0, 0.5));
      if (this.answered === null) {
        const z = this.put(this.add.zone(x, y, ow, oh).setOrigin(0).setInteractive({ useHandCursor: true }));
        z.on('pointerup', () => {
          this.answered = i;
          if (!checkQuiz(step, i)) this.stepMistakes++;
          this.render();
        });
      }
    });
    if (this.answered !== null) {
      const ok = this.answered === step.answer;
      this.feedbackBanner(a, ok, ok ? `Isso mesmo! ${step.explain}` : step.explain, ok ? 'Continuar' : 'Entendi', () => this.advance());
    }
  }

  // ---------- ordenar ----------
  private renderOrder(step: Order, a: Area) {
    const size = Phaser.Math.Clamp(Math.round(a.h / 30), 13, 18);
    this.put(uiText(this, a.x, a.y + 6, step.prompt, { size: size + 6, weight: 900, wrap: a.w }));
    const top = a.y + 62;
    const n = step.items.length;
    const rowH = Math.min(56, (a.y + a.h - 80 - top) / n - 6);
    const colW = (a.w - 20) / 2;
    this.put(uiText(this, a.x, top - 2, 'SUA ORDEM', { size: 11, weight: 900, color: CSS.gold }).setOrigin(0, 1));
    this.put(uiText(this, a.x + colW + 20, top - 2, 'TOQUE PARA COLOCAR', { size: 11, weight: 900, color: CSS.muted }).setOrigin(0, 1));
    for (let i = 0; i < n; i++) {
      const y = top + 4 + i * (rowH + 6);
      const item = this.placed[i];
      const g = this.put(this.add.graphics());
      const wrong = this.orderFeedback && !this.orderFeedback.correct && i >= this.orderFeedback.firstWrong && item;
      const right = this.orderFeedback && (this.orderFeedback.correct || i < this.orderFeedback.firstWrong) && item;
      g.fillStyle(right ? COLORS.green : wrong ? COLORS.red : 0xffffff, item ? (right || wrong ? 0.5 : 0.14) : 0.05).fillRoundedRect(a.x, y, colW, rowH, 12);
      g.lineStyle(2, 0xffffff, item ? 0.3 : 0.15).strokeRoundedRect(a.x, y, colW, rowH, 12);
      this.put(uiText(this, a.x + 18, y + rowH / 2, `${i + 1}`, { size: size + 2, weight: 900, color: CSS.gold }).setOrigin(0.5));
      if (item) {
        this.chip(item, a.x + 34, y, colW - 40, rowH, size);
        if (!this.orderFeedback) {
          const z = this.put(this.add.zone(a.x, y, colW, rowH).setOrigin(0).setInteractive({ useHandCursor: true }));
          z.on('pointerup', () => {
            this.placed.splice(i, 1);
            this.pool.push(item);
            this.render();
          });
        }
      }
    }
    this.pool.forEach((item, i) => {
      const y = top + 4 + i * (rowH + 6);
      const x = a.x + colW + 20;
      const g = this.put(this.add.graphics());
      g.fillStyle(COLORS.navyLight, 1).fillRoundedRect(x, y, colW, rowH, 12);
      g.lineStyle(2, COLORS.gold, 0.5).strokeRoundedRect(x, y, colW, rowH, 12);
      this.chip(item, x + 6, y, colW - 12, rowH, size);
      const z = this.put(this.add.zone(x, y, colW, rowH).setOrigin(0).setInteractive({ useHandCursor: true }));
      z.on('pointerup', () => {
        this.pool.splice(i, 1);
        this.placed.push(item);
        this.render();
      });
    });

    if (this.orderFeedback) {
      const ok = this.orderFeedback.correct;
      this.feedbackBanner(a, ok, ok ? `Perfeito! ${step.explain}` : `A posição ${this.orderFeedback.firstWrong + 1} não está certa. Tente de novo!`, ok ? 'Continuar' : 'Tentar de novo', () => {
        if (ok) return this.advance();
        // mantém o começo certo e devolve o resto
        const keep = this.placed.slice(0, this.orderFeedback!.firstWrong);
        this.pool = [...this.pool, ...this.placed.slice(this.orderFeedback!.firstWrong)];
        this.placed = keep;
        this.orderFeedback = null;
        this.render();
      });
    } else if (this.placed.length === n) {
      this.put(
        new PillButton(this, a.x + a.w / 2, a.y + a.h - 30, 'Verificar', () => {
          this.orderFeedback = checkOrder(step, this.placed.map((p) => p.id));
          if (!this.orderFeedback.correct) this.stepMistakes++;
          this.render();
        }, { w: Math.min(320, a.w), h: 52 }),
      );
    }
  }

  private chip(item: OrderItem, x: number, y: number, w: number, h: number, size: number) {
    let tx = x + 10;
    if (item.icon) {
      const ic = this.put(this.add.image(x + h / 2, y + h / 2, iconKey(item.icon)));
      ic.setScale((h * 0.72) / Math.max(ic.width, ic.height));
      tx = x + h + 4;
    }
    this.put(uiText(this, tx, y + h / 2, item.label, { size, weight: 800, wrap: x + w - tx - 6 }).setOrigin(0, 0.5));
  }

  // ---------- marcação ----------
  private renderMarking(step: Extract<LessonStep, { type: 'marking' }>, a: Area) {
    const ic = this.put(this.add.image(a.x + a.w / 2, a.y + a.h * 0.3, step.book === 'missal' ? 'ic-missal' : 'ic-lecionario'));
    ic.setScale(Math.min(a.h * 0.3, 140) / 32);
    this.put(uiText(this, a.x + a.w / 2, a.y + a.h * 0.52, step.title, { size: 22, weight: 900, align: 'center', wrap: a.w }).setOrigin(0.5));
    if (this.markingFeedback) {
      this.put(uiText(this, a.x + a.w / 2, a.y + a.h * 0.6, this.markingFeedback.join('\n'), { size: 15, weight: 700, color: '#ffb4a8', align: 'center', wrap: Math.min(a.w, 760) }).setOrigin(0.5, 0));
    }
    this.put(
      new PillButton(this, a.x + a.w / 2, a.y + a.h - 30, this.markingFeedback ? 'Tentar de novo' : 'Abrir o livro', () => this.openMarking(step.book), {
        w: Math.min(320, a.w),
        h: 54,
        icon: '📖',
      }),
    );
  }

  private openMarking(kind: 'missal' | 'lecionario') {
    const data: MarkingSceneData = {
      kind,
      celebration: trainingCelebration.celebration,
      readings: trainingCelebration.readings,
      requirements: trainingCelebration.requirements,
      books,
      onDone: (result: MarkingResult | null) => {
        this.scene.resume();
        if (!result) return;
        if (result.score === 100) return this.advance();
        this.stepMistakes++;
        this.markingFeedback = result.perRibbon.filter((r) => !r.correct).map((r) => r.explanation);
        this.render();
      },
    };
    this.scene.pause();
    this.scene.launch('Marking', data);
    this.scene.bringToTop('Marking');
  }

  // ---------- comum ----------
  private continueButton(a: Area, onClick: () => void) {
    this.put(new PillButton(this, a.x + a.w / 2, a.y + a.h - 28, 'Continuar', onClick, { w: Math.min(320, a.w), h: 52 }));
  }

  private feedbackBanner(a: Area, ok: boolean, text: string, button: string, onClick: () => void) {
    const { width: W, height: H } = this.scale;
    const bh = Math.min(150, H * 0.32);
    const g = this.put(this.add.graphics());
    g.fillStyle(ok ? 0x1f5a35 : 0x6a2228, 0.97).fillRoundedRect(0, H - bh, W, bh + 20, 22);
    this.put(uiText(this, 24, H - bh + 14, ok ? '✓ Correto!' : '✗ Ainda não', { size: 20, weight: 900, color: ok ? '#9ff0b4' : '#ffb4a8' }));
    this.put(uiText(this, 24, H - bh + 44, text, { size: 15, weight: 700, wrap: W - 260 > 300 ? W - 260 : W - 48 }));
    this.put(new PillButton(this, W - 120, H - bh / 2, button, onClick, { w: 200, h: 50, variant: ok ? 'primary' : 'danger' }));
    void a;
  }

  private advance() {
    this.run = nextStep(this.run, this.lesson, this.stepMistakes);
    this.resetStep();
    this.layer.setAlpha(0);
    this.render();
    this.tweens.add({ targets: this.layer, alpha: 1, duration: 180 });
  }

  private renderEnd() {
    const { width: W, height: H } = this.scale;
    const stars = starsFor(this.run.mistakes);
    const first = !session.save.progress.lessons[this.lesson.id];
    if (!this.registered) {
      this.registered = true;
      const r = completeLesson(session.save, this.lesson.id, stars, this.lesson.xp);
      session.save = r.save;
      this.gained = r.gained;
      const m = completeMission(session.save, today().date, 'licao');
      session.save = m.save;
      this.gained += m.gained;
      void session.persist();
    }
    const cw = Math.min(520, W - 40);
    const ch = Math.min(360, H - 40);
    const g = this.put(this.add.graphics());
    drawPanel(g, (W - cw) / 2, (H - ch) / 2, cw, ch, { radius: 26, border: COLORS.gold, borderAlpha: 0.7 });
    for (let i = 0; i < 3; i++) {
      const s = this.put(uiText(this, W / 2 + (i - 1) * 70, (H - ch) / 2 + 60, '★', { size: 64, weight: 900, color: i < stars ? CSS.gold : '#3a4070' }).setOrigin(0.5));
      if (i < stars) {
        s.setScale(0);
        this.tweens.add({ targets: s, scale: 1, delay: 200 + i * 220, duration: 320, ease: 'Back.Out' });
      }
    }
    this.put(uiText(this, W / 2, (H - ch) / 2 + 130, first ? 'Lição concluída!' : 'Lição revisada!', { size: 28, weight: 900 }).setOrigin(0.5));
    this.put(uiText(this, W / 2, (H - ch) / 2 + 170, this.lesson.title, { size: 18, weight: 800, color: CSS.muted }).setOrigin(0.5));
    const xp = this.put(uiText(this, W / 2, (H - ch) / 2 + 215, `+${this.gained} XP`, { size: 30, weight: 900, color: CSS.gold }).setOrigin(0.5));
    this.tweens.add({ targets: xp, scale: { from: 0.6, to: 1 }, duration: 400, ease: 'Back.Out', delay: 800 });
    this.put(new PillButton(this, W / 2, (H + ch) / 2 - 44, 'Voltar à trilha', () => this.exit(), { w: 240, h: 54 }));
  }
  private registered = false;
  private gained = 0;

  private exit() {
    this.registered = false;
    this.cameras.main.fadeOut(200, 10, 10, 20);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Hub'));
  }
}

interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
