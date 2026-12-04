import Phaser from 'phaser';
import { completeMission, currentStreak, DAILY_MISSIONS, isLessonUnlocked, lessonStars, levelOf, missionsDone } from '../../core/progress/xp';
import type { MarkingResult } from '../../core/types';
import { iconKey } from '../art';
import { lessonOrder, lessons } from '../content';
import { session } from '../session';
import { LITURGICAL_COLORS, today } from '../today';
import { COLORS, CSS, drawPanel, gradientTexture, IconButton, PillButton, uiText } from '../ui/theme';
import type { MarkingSceneData } from './MarkingScene';

/**
 * Tela principal (estilo jogo mobile): perfil com XP e sequência, celebração de hoje,
 * trilha de lições e missões do dia.
 */
export class HubScene extends Phaser.Scene {
  private toastC: Phaser.GameObjects.Container | null = null;
  private highlightLesson: string | null = null;

  constructor() {
    super('Hub');
  }

  create(data?: { toast?: string; highlight?: string }): void {
    this.highlightLesson = data?.highlight ?? null;
    this.build();
    this.scale.on('resize', this.rebuild, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.rebuild, this));
    this.cameras.main.fadeIn(220);
    if (data?.toast) this.time.delayedCall(300, () => this.toast(data.toast!));
  }

  private rebuild() {
    this.tweens.killAll();
    this.children.removeAll(true);
    this.toastC = null;
    this.build();
  }

  private build(): void {
    const { width: W, height: H } = this.scale;
    const k = Phaser.Math.Clamp(Math.min(W / 1280, H / 720), 0.55, 1.2); // escala geral
    const save = session.save;
    const t = today();
    const done = missionsDone(save, t.date);
    const trained = lessonStars(save, 'primeiro-dia') > 0;

    // fundo
    this.add.image(0, 0, gradientTexture(this, 'hub-bg', [[0, '#1c2348'], [0.6, '#3a2f5c'], [1, '#6a4a5e']])).setOrigin(0).setDisplaySize(W, H);
    this.add.image(W * 0.5, H, 'facade').setOrigin(0.5, 1).setScale(Math.max(1, H / 300)).setAlpha(0.12);
    this.add.particles(0, 0, 'mote', { x: { min: 0, max: W }, y: { min: 0, max: H }, lifespan: 7000, speedY: { min: -8, max: -2 }, alpha: { start: 0.5, end: 0 }, frequency: 300, blendMode: 'ADD' });

    // ---------- barra superior ----------
    const barH = Math.round(64 * k + 8);
    const g = this.add.graphics();
    drawPanel(g, 10, 10, W - 20, barH, { radius: barH / 2, alpha: 0.85 });
    const av = Math.round(barH - 12);
    const avatar = this.add.image(10 + 6 + av / 2, 10 + barH / 2 + av * 0.1, `portrait-alex-${save.player.outfit}`).setDisplaySize(av, (av * 112) / 96);
    const mask = this.add.graphics().fillCircle(avatar.x, avatar.y, av / 2).setVisible(false);
    avatar.setMask(mask.createGeometryMask());
    this.add.circle(avatar.x, avatar.y, av / 2).setStrokeStyle(3, COLORS.gold);
    const lv = levelOf(save.progress.xp);
    const nx = avatar.x + av / 2 + 12;
    uiText(this, nx, 10 + barH * 0.18, 'Alex', { size: Math.round(20 * k + 4), weight: 900 });
    uiText(this, nx + Math.round(62 * k + 6), 10 + barH * 0.2, `Nível ${lv.level} · ${lv.title}`, { size: Math.round(12 * k + 3), weight: 800, color: CSS.gold });
    const xbw = Math.min(W * 0.28, 300);
    const xby = 10 + barH * 0.66;
    const xb = this.add.graphics();
    xb.fillStyle(0x000000, 0.35).fillRoundedRect(nx, xby, xbw, 10, 5);
    xb.fillStyle(COLORS.gold, 1).fillRoundedRect(nx, xby, Math.max(10, xbw * lv.progress), 10, 5);
    uiText(this, nx + xbw + 8, xby - 3, lv.nextAt ? `${lv.xp}/${lv.nextAt} XP` : `${lv.xp} XP`, { size: 11, weight: 800, color: CSS.muted });

    const streak = currentStreak(save, t.date);
    const pillY = 10 + barH / 2;
    this.pill(W - 80 - 96 * k - 70, pillY, `🔥 ${streak}`, streak > 0 ? '#ff9f43' : CSS.muted, k);
    this.pill(W - 80 - 96 * k + 20, pillY, `⭐ ${save.progress.xp}`, CSS.gold, k);
    new IconButton(this, W - 44, pillY, '☰', () => this.openMenu(), Math.round(40 * k + 6));

    // ---------- layout principal ----------
    const top = 10 + barH + 12;
    const bottomBarH = Math.round(48 * k + 10);
    const mainH = H - top - bottomBarH - 22;
    const rightW = Math.min(Math.max(W * 0.34, 300), 440);
    const leftW = W - rightW - 34;

    // cartão de hoje
    const c = t.celebration;
    const todayH = Math.round(54 * k + 20);
    const tg = this.add.graphics();
    drawPanel(tg, 12, top, leftW, todayH, { radius: 16, alpha: 0.85 });
    tg.fillStyle(LITURGICAL_COLORS[c.color] ?? 0xffffff, 1).fillRoundedRect(12, top, 10, todayH, { tl: 16, bl: 16, tr: 0, br: 0 });
    uiText(this, 34, top + 8, `HOJE · ${t.folheto.dateLabel.toUpperCase()}`, { size: Math.round(10 * k + 3), weight: 900, color: CSS.gold });
    uiText(this, 34, top + 8 + Math.round(14 * k + 6), c.name, { size: Math.round(16 * k + 4), weight: 900, wrap: leftW - 170 });
    const badge = c.isPrecept ? 'Dia de preceito' : t.folheto.rankLabel;
    uiText(this, 12 + leftW - 14, top + 10, badge, { size: Math.round(11 * k + 3), weight: 800, color: c.isPrecept ? '#ffcf6b' : CSS.muted }).setOrigin(1, 0);
    new PillButton(this, 12 + leftW - 66 * k - 14, top + todayH - 22 * k - 8, 'Folheto', () => this.openFolheto(), { w: Math.round(120 * k + 10), h: Math.round(30 * k + 6), size: Math.round(12 * k + 3), variant: 'secondary', icon: '📄' });

    // trilha de lições
    const trailTop = top + todayH + 12;
    const trailH = mainH - todayH - 12;
    const trg = this.add.graphics();
    drawPanel(trg, 12, trailTop, leftW, trailH, { radius: 18, alpha: 0.6 });
    uiText(this, 30, trailTop + 10, 'TRILHA DO ACÓLITO', { size: Math.round(12 * k + 3), weight: 900, color: CSS.gold });
    this.drawTrail(24, trailTop + 30, leftW - 24, trailH - 40, k);

    // missões do dia
    const mx = W - rightW - 12;
    const mg = this.add.graphics();
    drawPanel(mg, mx, top, rightW, mainH, { radius: 18, alpha: 0.88, border: COLORS.gold, borderAlpha: 0.35 });
    uiText(this, mx + 18, top + 14, '🎯 Missões do dia', { size: Math.round(16 * k + 4), weight: 900 });
    const doneCount = DAILY_MISSIONS.filter((m) => done.includes(m.id)).length;
    uiText(this, mx + rightW - 18, top + 18, `${doneCount}/${DAILY_MISSIONS.length}`, { size: Math.round(13 * k + 3), weight: 900, color: CSS.gold }).setOrigin(1, 0);
    const listTop = top + Math.round(30 * k + 24);
    if (!trained) {
      uiText(this, mx + rightW / 2, top + mainH / 2, '🔒\nConclua a lição\n“Primeiro dia”\npara liberar as missões', { size: Math.round(14 * k + 3), weight: 800, align: 'center', color: CSS.muted }).setOrigin(0.5);
    } else {
      const rowH = Math.min(Math.round(66 * k + 8), (mainH - (listTop - top) - 10) / DAILY_MISSIONS.length);
      DAILY_MISSIONS.forEach((m, i) => this.missionRow(m, done.includes(m.id), mx + 12, listTop + i * rowH, rightW - 24, rowH - 8, k));
    }

    // barra inferior
    const by = H - bottomBarH / 2 - 10;
    const bw = Math.round(170 * k + 30);
    new PillButton(this, 12 + bw / 2, by, trained ? 'Explorar a igreja' : 'Começar o 1º dia', () => this.explore(), { w: bw, h: bottomBarH, size: Math.round(13 * k + 4), icon: '⛪' });
    new PillButton(this, 12 + bw + 10 + bw / 2, by, 'Folheto', () => this.openFolheto(), { w: bw * 0.8, h: bottomBarH, size: Math.round(13 * k + 4), variant: 'secondary', icon: '📄' });
  }

  private pill(x: number, y: number, text: string, color: string, k: number) {
    const t = uiText(this, x, y, text, { size: Math.round(14 * k + 4), weight: 900, color }).setOrigin(0.5);
    const g = this.add.graphics();
    const w = t.width + 24;
    const h = Math.round(28 * k + 6);
    g.fillStyle(0x000000, 0.35).fillRoundedRect(x - w / 2, y - h / 2, w, h, h / 2);
    t.setDepth(1);
  }

  private drawTrail(x: number, y: number, w: number, h: number, k: number) {
    const n = lessons.length;
    const r = Math.min(Math.round(34 * k + 6), w / (n * 2.6), h / 3.2);
    const pts = lessons.map((_, i) => ({
      x: x + r + 10 + (i * (w - 2 * r - 30)) / (n - 1),
      y: y + h * (i % 2 === 0 ? 0.36 : 0.62),
    }));
    // caminho
    const path = this.add.graphics();
    for (let i = 0; i < n - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const unlocked = isLessonUnlocked(session.save, lessonOrder, lessons[i + 1].id);
      path.lineStyle(Math.max(4, r * 0.22), unlocked ? COLORS.gold : 0x5a5f80, unlocked ? 0.8 : 0.5);
      const curve = new Phaser.Curves.CubicBezier(
        new Phaser.Math.Vector2(a.x, a.y),
        new Phaser.Math.Vector2((a.x + b.x) / 2, a.y),
        new Phaser.Math.Vector2((a.x + b.x) / 2, b.y),
        new Phaser.Math.Vector2(b.x, b.y),
      );
      curve.draw(path, 24);
    }
    const nextId = lessons.find((l) => isLessonUnlocked(session.save, lessonOrder, l.id) && lessonStars(session.save, l.id) === 0)?.id;
    lessons.forEach((l, i) => {
      const { x: cx, y: cy } = pts[i];
      const unlocked = isLessonUnlocked(session.save, lessonOrder, l.id);
      const stars = lessonStars(session.save, l.id);
      const col = Phaser.Display.Color.HexStringToColor(l.color).color;
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.35).fillCircle(cx, cy + 5, r);
      g.fillStyle(unlocked ? col : 0x3a3f5e, 1).fillCircle(cx, cy, r);
      g.fillStyle(0xffffff, unlocked ? 0.2 : 0.05).fillCircle(cx - r * 0.25, cy - r * 0.3, r * 0.45);
      g.lineStyle(4, stars > 0 ? COLORS.gold : 0xffffff, stars > 0 ? 1 : 0.4).strokeCircle(cx, cy, r);
      const ic = this.add.image(cx, cy, iconKey(l.icon)).setAlpha(unlocked ? 1 : 0.35);
      ic.setScale((r * 1.25) / Math.max(ic.width, ic.height));
      if (!unlocked) uiText(this, cx, cy, '🔒', { size: Math.round(r * 0.6) }).setOrigin(0.5);
      const label = uiText(this, cx, cy + r + 8, l.title, { size: Math.round(11 * k + 4), weight: 900, align: 'center', wrap: r * 2.8 }).setOrigin(0.5, 0);
      label.setAlpha(unlocked ? 1 : 0.5);
      uiText(this, cx, cy - r - 4, stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '', { size: Math.round(12 * k + 4), weight: 900, color: CSS.gold }).setOrigin(0.5, 1);
      if (l.id === nextId || l.id === this.highlightLesson) {
        const halo = this.add.circle(cx, cy, r + 8).setStrokeStyle(4, COLORS.gold, 0.9);
        this.tweens.add({ targets: halo, scale: 1.18, alpha: 0, duration: 1100, repeat: -1 });
        const tag = uiText(this, cx, cy - r - (stars ? 26 : 10), 'COMEÇAR', { size: 11, weight: 900, color: CSS.ink }).setOrigin(0.5, 1);
        const tg = this.add.graphics();
        tg.fillStyle(COLORS.gold, 1).fillRoundedRect(tag.x - tag.width / 2 - 8, tag.y - tag.height - 3, tag.width + 16, tag.height + 6, 8);
        tag.setDepth(1);
        this.tweens.add({ targets: [tag, tg], y: '-=4', duration: 600, yoyo: true, repeat: -1 });
      }
      const zone = this.add.zone(cx, cy, r * 2.4, r * 2.4).setInteractive({ useHandCursor: true });
      zone.on('pointerup', () => {
        if (!unlocked) return this.toast('Conclua a lição anterior para liberar 🔒');
        this.openLessonCard(l.id);
      });
    });
  }

  private missionRow(m: (typeof DAILY_MISSIONS)[number], isDone: boolean, x: number, y: number, w: number, h: number, k: number) {
    const g = this.add.graphics();
    g.fillStyle(isDone ? 0x2f6b45 : 0xffffff, isDone ? 0.5 : 0.07).fillRoundedRect(x, y, w, h, 12);
    const icons: Record<string, string> = { folheto: 'ic-folheto', missal: 'ic-missal', lecionario: 'ic-lecionario', licao: 'ic-acolito' };
    const ic = this.add.image(x + h / 2 + 2, y + h / 2, iconKey(icons[m.id]));
    ic.setScale((h * 0.62) / Math.max(ic.width, ic.height));
    uiText(this, x + h + 8, y + h / 2 - Math.round(9 * k + 2), m.title, { size: Math.round(12 * k + 3), weight: 800, wrap: w - h - 90 }).setOrigin(0, 0.5);
    uiText(this, x + h + 8, y + h / 2 + Math.round(10 * k + 2), `+${m.xp} XP`, { size: Math.round(11 * k + 2), weight: 900, color: CSS.gold }).setOrigin(0, 0.5);
    if (isDone) {
      uiText(this, x + w - 26, y + h / 2, '✓', { size: Math.round(22 * k + 4), weight: 900, color: '#7be495' }).setOrigin(0.5);
    } else {
      new PillButton(this, x + w - 40, y + h / 2, 'Ir', () => this.startMission(m.id), { w: 62, h: Math.min(h - 10, 40), size: 15 });
    }
  }

  // ---------- ações ----------

  private startMission(id: string) {
    if (id === 'folheto') return this.openFolheto();
    if (id === 'licao') {
      const next = lessons.find((l) => isLessonUnlocked(session.save, lessonOrder, l.id) && lessonStars(session.save, l.id) === 0) ?? lessons[1];
      return this.openLessonCard(next.id);
    }
    const t = today();
    if (!t.celebration.hasMass) {
      this.award(id as 'missal' | 'lecionario');
      return this.toast('Hoje não há Missa. Missão registrada 🙏');
    }
    const kind = id === 'missal' ? 'missal' : 'lecionario';
    const data: MarkingSceneData = {
      kind,
      celebration: t.celebration,
      requirements: t.requirements,
      books: t.books,
      folheto: t.folheto,
      onDone: (result: MarkingResult | null) => {
        this.scene.resume();
        if (!result) return;
        if (result.score === 100) this.award(id as 'missal' | 'lecionario');
        else this.toast('Quase! Confira o folheto e tente de novo 📄');
      },
    };
    this.scene.pause();
    this.scene.launch('Marking', data);
    this.scene.bringToTop('Marking');
  }

  private award(id: 'folheto' | 'missal' | 'lecionario' | 'licao') {
    const r = completeMission(session.save, today().date, id);
    session.save = r.save;
    void session.persist();
    this.rebuild();
    if (r.gained) this.toast(`Missão cumprida! +${r.gained} XP ⭐`);
  }

  private openFolheto() {
    this.scene.pause();
    this.scene.launch('Folheto', {
      onClose: () => {
        this.scene.resume();
        if (lessonStars(session.save, 'primeiro-dia') > 0) this.award('folheto');
      },
    });
    this.scene.bringToTop('Folheto');
  }

  private openLessonCard(id: string) {
    const l = lessons.find((x) => x.id === id)!;
    const { width: W, height: H } = this.scale;
    const dim = this.add.rectangle(0, 0, W, H, 0x0b0d1c, 0.65).setOrigin(0).setInteractive().setDepth(3000);
    const cw = Math.min(460, W - 40);
    const ch = Math.min(320, H - 40);
    const g = this.add.graphics().setDepth(3001);
    drawPanel(g, (W - cw) / 2, (H - ch) / 2, cw, ch, { radius: 24, border: COLORS.gold, borderAlpha: 0.6 });
    const ic = this.add.image(W / 2, (H - ch) / 2 + ch * 0.24, iconKey(l.icon)).setDepth(3002);
    ic.setScale((ch * 0.26) / Math.max(ic.width, ic.height));
    const title = uiText(this, W / 2, (H - ch) / 2 + ch * 0.44, l.title, { size: 24, weight: 900, color: CSS.gold }).setOrigin(0.5).setDepth(3002);
    const sub = uiText(this, W / 2, (H - ch) / 2 + ch * 0.56, `${l.subtitle}\n${l.steps.length} ${l.steps.length === 1 ? 'etapa' : 'etapas'} · +${l.xp} XP`, { size: 15, weight: 700, align: 'center', color: CSS.cream }).setOrigin(0.5).setDepth(3002);
    const items: Phaser.GameObjects.GameObject[] = [dim, g, ic, title, sub];
    const close = () => items.forEach((o) => o.destroy());
    items.push(new PillButton(this, W / 2 - 80, (H + ch) / 2 - 40, 'Voltar', close, { w: 130, h: 46, variant: 'secondary', size: 16 }).setDepth(3002));
    items.push(
      new PillButton(this, W / 2 + 70, (H + ch) / 2 - 40, 'Começar ▶', () => {
        close();
        this.startLesson(l.id);
      }, { w: 170, h: 50, size: 17 }).setDepth(3002),
    );
    dim.on('pointerup', close);
  }

  private startLesson(id: string) {
    const l = lessons.find((x) => x.id === id)!;
    this.cameras.main.fadeOut(200, 10, 10, 20);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      if (l.steps[0]?.type === 'world') {
        if (session.save.campaign.phase !== 'treino') {
          // refazer o primeiro dia: recomeça o treino sem perder o resto do progresso
          session.save = { ...session.save, campaign: { phase: 'treino' }, training: { step: 'chegada', completedSteps: [], attempts: {}, seen: [] } };
        }
        this.scene.start('World', { map: 'exterior', spawn: 'start', fresh: true });
      } else {
        this.scene.start('Lesson', { lessonId: id });
      }
    });
  }

  private explore() {
    if (lessonStars(session.save, 'primeiro-dia') === 0) return this.startLesson('primeiro-dia');
    this.cameras.main.fadeOut(200, 10, 10, 20);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('World', { map: 'exterior', spawn: 'start' }));
  }

  private openMenu() {
    const { width: W, height: H } = this.scale;
    const dim = this.add.rectangle(0, 0, W, H, 0x0b0d1c, 0.6).setOrigin(0).setInteractive().setDepth(3000);
    const pw = Math.min(340, W - 40);
    const ph = 250;
    const g = this.add.graphics().setDepth(3001);
    drawPanel(g, (W - pw) / 2, (H - ph) / 2, pw, ph, { radius: 22, border: COLORS.gold, borderAlpha: 0.6 });
    const t = uiText(this, W / 2, (H - ph) / 2 + 32, 'Menu', { size: 24, weight: 900, color: CSS.gold }).setOrigin(0.5).setDepth(3002);
    const items: Phaser.GameObjects.GameObject[] = [dim, g, t];
    const close = () => items.forEach((o) => o.destroy());
    const bw = pw - 50;
    items.push(new PillButton(this, W / 2, H / 2 - 22, 'Continuar', close, { w: bw, h: 48 }).setDepth(3002));
    items.push(
      new PillButton(this, W / 2, H / 2 + 36, this.scale.isFullscreen ? 'Sair da tela cheia' : 'Tela cheia', () => {
        close();
        if (this.scale.isFullscreen) this.scale.stopFullscreen();
        else this.scale.startFullscreen();
      }, { w: bw, h: 48, variant: 'secondary' }).setDepth(3002),
    );
    items.push(
      new PillButton(this, W / 2, H / 2 + 94, 'Tela inicial', () => this.scene.start('Title'), { w: bw, h: 48, variant: 'secondary' }).setDepth(3002),
    );
    dim.on('pointerup', close);
  }

  toast(text: string) {
    this.toastC?.destroy();
    const { width: W } = this.scale;
    const tt = uiText(this, 0, 0, text, { size: 16, weight: 900, color: CSS.ink }).setOrigin(0.5);
    const g = this.add.graphics();
    const w = tt.width + 40;
    g.fillStyle(0x000000, 0.3).fillRoundedRect(-w / 2, -20 + 3, w, 40, 20);
    g.fillStyle(COLORS.gold, 1).fillRoundedRect(-w / 2, -20, w, 40, 20);
    this.toastC = this.add.container(W / 2, 110, [g, tt]).setDepth(5000).setAlpha(0);
    this.tweens.add({ targets: this.toastC, alpha: 1, y: 120, duration: 200, hold: 1900, yoyo: true });
  }
}
