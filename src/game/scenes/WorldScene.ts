import Phaser from 'phaser';
import { completeTraining } from '../../core/progress/campaign';
import { setOutfit } from '../../core/progress/save';
import type { TrainingEvent } from '../../core/training/steps';
import type { BookId, LocationId, MarkingResult } from '../../core/types';
import { SOLID_TILES, TILE, TILE_VARIANTS, groundFor, hasOwnTile, tileKey } from '../art';
import { books, dialogs, lessons, maps, trainingCelebration, trainingSteps, type DialogLine, type MapDef, type MapObject } from '../content';
import { completeLesson, completeMission } from '../../core/progress/xp';
import { starsFor } from '../../core/lessons/engine';
import { Character, keyFor, Player } from '../entities/Player';
import { session } from '../session';
import { TrainingDirector, type DirectorOutcome } from '../TrainingDirector';
import type { MarkingSceneData } from './MarkingScene';
import type { UIScene } from './UIScene';

export interface WorldSceneData {
  map: LocationId;
  spawn?: string;
  /** Usa a posição salva (Continuar). */
  useSaved?: boolean;
  /** Jogo novo: mostra a introdução do passo atual. */
  fresh?: boolean;
}

interface NpcView {
  id: string;
  ch: Character;
}

interface Target {
  x: number;
  y: number;
  label: string;
  use: () => void;
}

export class WorldScene extends Phaser.Scene {
  private map!: MapDef;
  private player!: Player;
  private ui!: UIScene;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private npcs: NpcView[] = [];
  private director = new TrainingDirector(trainingSteps, dialogs);
  private transitioning = false;
  private uiReady = false;

  constructor() {
    super('World');
  }

  create(data: WorldSceneData): void {
    this.transitioning = false;
    this.uiReady = false;
    this.npcs = [];
    this.map = maps[data.map] ?? maps.exterior;
    const save = session.save;

    this.drawGround();
    this.drawDecor();
    this.drawObjects();
    this.drawNpcs();
    this.addAtmosphere();

    // posição inicial
    let px: number;
    let py: number;
    if (data.useSaved && save.player.location === this.map.id && save.player.x >= 0) {
      px = save.player.x;
      py = save.player.y;
    } else {
      const sp = this.map.spawns[data.spawn ?? 'start'] ?? Object.values(this.map.spawns)[0];
      px = sp[0] * TILE + TILE / 2;
      py = sp[1] * TILE + TILE - 4;
    }
    this.player = new Player(this, px, py, save.player.outfit, (x, y) => this.isSolidAt(x, y));
    if (data.spawn === 'from-exterior' || data.spawn === 'from-nave') this.player.face(data.map === 'exterior' ? 'down' : 'up');

    // câmera
    const cam = this.cameras.main;
    cam.setBackgroundColor('#141726');
    cam.startFollow(this.player.sprite, true, 0.15, 0.15, 0, 16);
    cam.setRoundPixels(true);
    this.applyZoom();
    cam.fadeIn(260);
    if (this.renderer.type === Phaser.WEBGL) cam.postFX?.addVignette(0.5, 0.5, 0.92, 0.28);
    this.scale.on('resize', this.applyZoom, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.applyZoom, this));

    // teclado
    const kb = this.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.keys = kb.addKeys('W,A,S,D,E,SPACE,ENTER,ESC') as Record<string, Phaser.Input.Keyboard.Key>;

    // salva o local atual
    session.save = {
      ...session.save,
      player: { ...session.save.player, location: this.map.id, x: this.player.sprite.x, y: this.player.sprite.y },
    };

    // interface (cena paralela)
    if (!this.scene.isActive('UI')) this.scene.launch('UI');
    this.scene.bringToTop('UI');
    this.ui = this.scene.get('UI') as UIScene;
    const init = () => this.initUi(data);
    if (this.ui.ready) init();
    else this.ui.events.once('ui-ready', init);
  }

  private initUi(data: WorldSceneData) {
    this.uiReady = true;
    this.ui.setPortraitResolver((speaker) => {
      if (speaker === 'alex') return `portrait-${keyFor(session.save.player.outfit)}`;
      if (speaker === 'heliara' || speaker === 'padre') return `portrait-${speaker}`;
      return null;
    });
    this.ui.events.off('exit-to-title');
    this.ui.events.on('exit-to-title', () => void this.exitToTitle());
    this.ui.hud.setPlace(this.map.name);
    this.refreshObjective();
    const intro: DialogLine[] = data.fresh ? this.director.introLines(session.save.training) : [];
    const enter = this.director.handle(session.save.training, { type: 'enter', target: this.map.id });
    this.applyOutcome(enter, intro);
  }

  private applyZoom() {
    const { width: w, height: h } = this.scale;
    // celular deitado (~390px de altura) = 1.5x; PC 720p = 2x; 1080p = 3x
    const zoom = h < 500 ? 1.5 : Math.max(1, Math.round(h / 330));
    const cam = this.cameras.main;
    cam.setZoom(zoom);
    // mapa menor que a tela fica centralizado (sem faixa vazia de um lado só)
    const mw = this.map.width * TILE;
    const mh = this.map.height * TILE;
    const vw = w / zoom;
    const vh = h / zoom;
    const bx = mw < vw ? -(vw - mw) / 2 : 0;
    const by = mh < vh ? -(vh - mh) / 2 : 0;
    cam.setBounds(bx, by, Math.max(mw, vw), Math.max(mh, vh));
  }

  update(_time: number, delta: number): void {
    if (!this.uiReady) return;
    const keyAction =
      Phaser.Input.Keyboard.JustDown(this.keys.E) ||
      Phaser.Input.Keyboard.JustDown(this.keys.SPACE) ||
      Phaser.Input.Keyboard.JustDown(this.keys.ENTER);
    const touchAction = this.ui.consumeTouchAction();
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) this.ui.toggleMenu();

    if (this.ui.isBlocking()) {
      if ((keyAction || touchAction) && this.ui.dialog.isOpen) this.ui.dialog.advance();
      this.player.move(0, 0, delta);
      return;
    }
    if (this.transitioning) return;

    let ix = 0;
    let iy = 0;
    if (this.cursors.left.isDown || this.keys.A.isDown) ix -= 1;
    if (this.cursors.right.isDown || this.keys.D.isDown) ix += 1;
    if (this.cursors.up.isDown || this.keys.W.isDown) iy -= 1;
    if (this.cursors.down.isDown || this.keys.S.isDown) iy += 1;
    const mv = this.ui.moveVector;
    if (mv && ix === 0 && iy === 0) {
      ix = mv.x;
      iy = mv.y;
    }
    this.player.move(ix, iy, delta);
    this.checkDoor();

    const target = this.findInteractable();
    if (target) {
      const cam = this.cameras.main;
      const sx = (target.x - cam.worldView.x) * cam.zoom;
      const sy = (target.y - cam.worldView.y) * cam.zoom;
      this.ui.showPrompt(sx, sy, target.label);
    } else {
      this.ui.showPrompt(0, 0, null);
    }
    if ((keyAction || touchAction) && target) target.use();
  }

  // ---------- desenho do mapa ----------

  private drawGround(): void {
    const m = this.map;
    const rt = this.add.renderTexture(0, 0, m.width * TILE, m.height * TILE).setOrigin(0).setDepth(0);
    for (let y = 0; y < m.height; y++) {
      for (let x = 0; x < m.width; x++) {
        const ch = m.tiles[y][x];
        const v = Math.abs((x * 73856093) ^ (y * 19349663)) % TILE_VARIANTS;
        const ground = groundFor(ch, m.floor);
        if (hasOwnTile(ground)) rt.drawFrame(tileKey(ground, v), undefined, x * TILE, y * TILE);
        if (ch !== ground && hasOwnTile(ch)) rt.drawFrame(tileKey(ch, v), undefined, x * TILE, y * TILE);
      }
    }
    // janelas altas nas paredes laterais (nave)
    const g = this.add.graphics().setDepth(2);
    for (const w of m.windows ?? []) {
      for (const row of w.rows) {
        const x = w.side === 'left' ? 6 : (m.width - 1) * TILE + 6;
        const y = row * TILE - 20;
        g.fillStyle(0x6b4a2a, 1).fillRect(x - 2, y - 2, 24, 68);
        g.fillGradientStyle(0xbfe6ff, 0xbfe6ff, 0xffe2a8, 0xffe2a8, 1);
        g.fillRect(x, y, 20, 64);
        g.fillStyle(0x6b4a2a, 1).fillRect(x + 9, y, 2, 64).fillRect(x, y + 30, 20, 2);
        g.fillStyle(0xffffff, 0.5).fillRect(x + 2, y + 2, 3, 20);
      }
    }
  }

  private drawDecor(): void {
    for (const d of this.map.decor) {
      // lustres: vistos de cima confundiam (parecia um alvo); ficam só como luz em addAtmosphere()
      if (!this.textures.exists(d.sprite) || d.sprite === 'chandelier') continue;
      const img = this.add.image(d.x * TILE, d.y * TILE, d.sprite).setOrigin(0, 1);
      const layer = d.layer ?? 'sorted';
      img.setDepth(layer === 'below' ? 1 : layer === 'above' ? 20000 : d.y * TILE);
    }
  }

  private drawObjects(): void {
    for (const o of this.map.objects) {
      const key = `obj-${o.id}`;
      if (!this.textures.exists(key)) continue;
      const bottom = (o.y + 1) * TILE - (o.lift ?? 0);
      const img = this.add.image(o.x * TILE + TILE / 2, bottom, key).setOrigin(0.5, 1).setDepth((o.y + 1) * TILE + 1);
      // brilho sutil para indicar que é interativo
      this.tweens.add({ targets: img, y: bottom - 1, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
  }

  private drawNpcs(): void {
    for (const n of this.map.npcs) {
      if (!this.director.isNpcVisible(session.save.training, n)) continue;
      const ch = new Character(this, n.x * TILE + TILE / 2, n.y * TILE + TILE - 4, n.id);
      ch.face('down');
      // "respiração" sutil
      this.tweens.add({ targets: ch.sprite, scaleY: 1.02, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.npcs.push({ id: n.id, ch });
    }
  }

  /** Luzes, brilhos e partículas para dar vida ao ambiente. */
  private addAtmosphere(): void {
    const m = this.map;
    const W = m.width * TILE;
    const H = m.height * TILE;
    const add = (x: number, y: number, scale: number, alpha: number, depth = 15000) =>
      this.add.image(x, y, 'glow').setScale(scale).setAlpha(alpha).setBlendMode(Phaser.BlendModes.ADD).setDepth(depth);

    if (m.id === 'exterior') {
      // sol de fim de tarde (como na foto da matriz)
      add(W * 0.15, -40, 14, 0.35);
      for (const d of m.decor.filter((d) => d.sprite === 'lamp')) {
        const glow = add(d.x * TILE + 12, d.y * TILE - 76, 1.3, 0.55);
        this.tweens.add({ targets: glow, alpha: 0.4, duration: 1600, yoyo: true, repeat: -1 });
      }
      // folhas/pólen no ar
      this.add
        .particles(0, 0, 'mote', {
          x: { min: 0, max: W },
          y: { min: 0, max: H },
          lifespan: 6000,
          speedX: { min: 4, max: 14 },
          speedY: { min: -4, max: 4 },
          scale: { min: 0.5, max: 1 },
          alpha: { start: 0.6, end: 0 },
          frequency: 400,
          blendMode: 'ADD',
        })
        .setDepth(15001);
      return;
    }

    // interiores: fachos de luz das janelas
    const g = this.add.graphics().setDepth(14000).setBlendMode(Phaser.BlendModes.ADD);
    for (const w of m.windows ?? []) {
      for (const row of w.rows) {
        const left = w.side === 'left';
        const x0 = left ? 26 : W - 26;
        const y0 = row * TILE - 18;
        const dir = left ? 1 : -1;
        g.fillStyle(0xfff0c8, 0.07);
        g.fillPoints(
          [
            new Phaser.Math.Vector2(x0, y0),
            new Phaser.Math.Vector2(x0, y0 + 60),
            new Phaser.Math.Vector2(x0 + dir * 190, y0 + 150),
            new Phaser.Math.Vector2(x0 + dir * 150, y0 + 100),
          ],
          true,
        );
      }
    }
    for (const d of m.decor) {
      if (d.sprite === 'candle-stand') {
        const glow = add(d.x * TILE + 8, d.y * TILE - 46, 0.8, 0.7);
        this.tweens.add({ targets: glow, alpha: 0.45, scale: 0.7, duration: 220, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      }
      if (d.sprite === 'chandelier') add(d.x * TILE + 48, d.y * TILE - 36, 3.2, 0.32, 19999);
      if (d.sprite === 'altar') add(d.x * TILE + 64, d.y * TILE - 70, 2.5, 0.3);
      if (d.sprite === 'niche-aparecida') add(d.x * TILE + 32, d.y * TILE - 28, 1.8, 0.35, 2);
    }
    this.add
      .particles(0, 0, 'mote', {
        x: { min: TILE, max: W - TILE },
        y: { min: TILE * 2, max: H - TILE },
        lifespan: 8000,
        speedX: { min: -3, max: 3 },
        speedY: { min: -5, max: -1 },
        scale: { min: 0.4, max: 0.9 },
        alpha: { start: 0.5, end: 0 },
        frequency: 260,
        blendMode: 'ADD',
      })
      .setDepth(15001);
  }

  private tileAt(px: number, py: number): string {
    const tx = Math.floor(px / TILE);
    const ty = Math.floor(py / TILE);
    if (ty < 0 || ty >= this.map.height || tx < 0 || tx >= this.map.width) return '#';
    return this.map.tiles[ty][tx];
  }

  private isSolidAt(px: number, py: number): boolean {
    if (SOLID_TILES.has(this.tileAt(px, py))) return true;
    return this.npcs.some((n) => Math.abs(n.ch.sprite.x - px) < 10 && Math.abs(n.ch.sprite.y - 6 - py) < 7);
  }

  // ---------- portas ----------

  private checkDoor(): void {
    const { tx, ty } = this.player.tile();
    if (this.map.tiles[ty]?.[tx] !== 'D') return;
    const door = this.map.doors.find((d) => d.x === tx && d.y === ty);
    if (!door) return;
    if (!this.director.isDoorOpen(session.save.training, door)) {
      this.player.bump(12);
      this.ui.say(this.director.dialog('porta-fechada'));
      return;
    }
    this.transitioning = true;
    this.ui.showPrompt(0, 0, null);
    session.save = { ...session.save, player: { ...session.save.player, location: door.to, x: -1, y: -1 } };
    void session.persist();
    this.cameras.main.fadeOut(220, 10, 10, 20);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.restart({ map: door.to, spawn: door.spawn } satisfies WorldSceneData);
    });
  }

  // ---------- interação ----------

  private findInteractable(): Target | null {
    const p = this.player.frontPoint();
    const npc = this.npcs.find((n) => Phaser.Math.Distance.Between(n.ch.sprite.x, n.ch.sprite.y - 10, p.x, p.y) < 26);
    if (npc) return { x: npc.ch.sprite.x, y: npc.ch.sprite.y - 52, label: 'Falar', use: () => this.talk(npc) };
    const obj = this.map.objects.find(
      (o) => Phaser.Math.Distance.Between(o.x * TILE + TILE / 2, o.y * TILE + TILE / 2, p.x, p.y) < 26,
    );
    if (obj) {
      const step = session.save.training.step;
      const marking =
        (obj.id === 'missal' && step === 'marcar-exemplo') || (obj.id === 'lecionario' && step === 'marcar-leituras-exemplo');
      const label = marking ? 'Marcar' : obj.id === 'armario' && session.save.player.outfit === 'acolito' ? 'Ver' : obj.label ?? 'Ver';
      const top = (obj.y + 1) * TILE - (obj.lift ?? 0) - 26;
      return { x: obj.x * TILE + TILE / 2, y: top, label, use: () => this.useObject(obj) };
    }
    return null;
  }

  private talk(npc: NpcView): void {
    npc.ch.faceTowards(this.player.sprite.x, this.player.sprite.y);
    this.player.faceTowards(npc.ch.sprite.x, npc.ch.sprite.y);
    const o = this.director.handle(session.save.training, { type: 'talk', target: npc.id });
    if (!o.advanced && o.lines.length === 0) {
      this.ui.say(this.director.dialog('heliara-aguarda'));
      return;
    }
    this.applyOutcome(o);
  }

  private useObject(obj: MapObject): void {
    const step = session.save.training.step;
    if (obj.id === 'missal' && step === 'marcar-exemplo') return this.openMarking('missal');
    if (obj.id === 'lecionario' && step === 'marcar-leituras-exemplo') return this.openMarking('lecionario');

    let lines: DialogLine[];
    if (obj.id === 'armario') {
      if (session.save.player.outfit === 'comum') {
        session.save = setOutfit(session.save, 'acolito');
        this.player.setOutfit('acolito');
        this.cameras.main.flash(250, 255, 250, 235);
        lines = this.director.dialog('armario');
      } else {
        lines = this.director.dialog('armario-vestido');
      }
    } else {
      lines = this.director.dialog(obj.dialog);
    }
    this.applyOutcome(this.director.handle(session.save.training, { type: 'interact', target: obj.id }), lines);
  }

  private openMarking(kind: 'missal' | 'lecionario'): void {
    const data: MarkingSceneData = {
      kind,
      celebration: trainingCelebration.celebration,
      readings: trainingCelebration.readings,
      requirements: trainingCelebration.requirements,
      books,
      onDone: (result: MarkingResult | null, book: BookId) => {
        this.scene.resume();
        this.scene.get('UI').scene.setVisible(true);
        if (!result) return;
        const ev: TrainingEvent = { type: 'marking', book, result };
        this.applyOutcome(this.director.handle(session.save.training, ev));
      },
    };
    this.ui.showPrompt(0, 0, null);
    this.scene.pause();
    this.scene.get('UI').scene.setVisible(false);
    this.scene.launch('Marking', data);
    this.scene.bringToTop('Marking');
  }

  /** Aplica o resultado do treino: atualiza o save, mostra falas e salva quando avança. */
  private applyOutcome(o: DirectorOutcome, prefix: DialogLine[] = []): void {
    session.save = { ...session.save, training: o.state };
    const lines = [...prefix, ...o.lines];
    if (o.finished) {
      session.save = completeTraining(session.save, session.clock.today());
      lines.push(...this.director.dialog('treino-concluido'));
    }
    if (o.advanced) {
      session.save = {
        ...session.save,
        player: { ...session.save.player, location: this.map.id, x: this.player.sprite.x, y: this.player.sprite.y },
      };
      void session.persist().then(() => this.ui.hud.toast(o.finished ? 'Treino concluído! ✨' : 'Progresso salvo ✓'));
    }
    this.refreshObjective();
    this.ui.say(lines, o.finished ? () => this.finishFirstDay() : undefined);
  }

  /** Fim do "Primeiro dia": registra a lição 1 (estrelas pelos erros) e volta para a trilha. */
  private finishFirstDay(): void {
    const attempts = Object.values(session.save.training.attempts).reduce((a, b) => a + (b ?? 0), 0);
    const lesson = lessons.find((l) => l.id === 'primeiro-dia')!;
    const r = completeLesson(session.save, lesson.id, starsFor(attempts), lesson.xp);
    session.save = completeMission(r.save, session.clock.today(), 'licao').save;
    void session.persist();
    this.transitioning = true;
    this.cameras.main.fadeOut(300, 10, 10, 20);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop('UI');
      this.scene.start('Hub', { toast: `Lição “Primeiro dia” concluída! +${r.gained} XP ⭐`, highlight: 'missal' });
    });
  }

  private refreshObjective(): void {
    const t = session.save.training;
    this.ui.hud.setObjective(
      session.save.campaign.phase === 'treino'
        ? this.director.objective(t)
        : 'Explore a igreja. Use ☰ → “Salvar e sair” para voltar à trilha.',
    );
  }

  private async exitToTitle(): Promise<void> {
    session.save = {
      ...session.save,
      player: { ...session.save.player, location: this.map.id, x: this.player.sprite.x, y: this.player.sprite.y },
    };
    await session.persist();
    this.scene.stop('UI');
    this.scene.start('Hub');
  }
}
