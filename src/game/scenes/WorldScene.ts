import Phaser from 'phaser';
import { completeTraining } from '../../core/progress/campaign';
import { setOutfit } from '../../core/progress/save';
import type { TrainingEvent } from '../../core/training/steps';
import type { BookId, LocationId, MarkingResult } from '../../core/types';
import { books, dialogs, maps, trainingCelebration, trainingSteps, type DialogLine, type MapDef, type MapObject } from '../content';
import { Player } from '../entities/Player';
import { session } from '../session';
import { SOLID_TILES, TILE } from '../textures';
import { TrainingDirector, type DirectorOutcome } from '../TrainingDirector';
import { DialogBox } from '../ui/DialogBox';
import { Hud } from '../ui/Hud';
import { TouchControls } from '../ui/TouchControls';
import { wantsTouchControls } from '../../platform/device';
import type { MarkingSceneData } from './MarkingScene';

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
  sprite: Phaser.GameObjects.Sprite;
}

export class WorldScene extends Phaser.Scene {
  private map!: MapDef;
  private player!: Player;
  private dialog!: DialogBox;
  private hud!: Hud;
  private touch: TouchControls | null = null;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private npcs: NpcView[] = [];
  private hint!: Phaser.GameObjects.Image;
  private director = new TrainingDirector(trainingSteps, dialogs);
  private transitioning = false;

  constructor() {
    super('World');
  }

  create(data: WorldSceneData): void {
    this.transitioning = false;
    this.npcs = [];
    this.map = maps[data.map] ?? maps.exterior;
    const save = session.save;

    this.drawMap();

    // posição inicial
    let px: number;
    let py: number;
    if (data.useSaved && save.player.location === this.map.id && save.player.x >= 0) {
      px = save.player.x;
      py = save.player.y;
    } else {
      const sp = this.map.spawns[data.spawn ?? 'start'] ?? Object.values(this.map.spawns)[0];
      px = sp[0] * TILE + TILE / 2;
      py = sp[1] * TILE + TILE - 2;
    }
    this.player = new Player(this, px, py, save.player.outfit, (x, y) => this.isSolidAt(x, y));
    this.player.sprite.setDepth(py);

    // câmera
    const cam = this.cameras.main;
    const { width: vw, height: vh } = this.scale.gameSize;
    const mw = this.map.width * TILE;
    const mh = this.map.height * TILE;
    cam.setBounds(mw < vw ? -(vw - mw) / 2 : 0, mh < vh ? -(vh - mh) / 2 : 0, Math.max(mw, vw), Math.max(mh, vh));
    cam.startFollow(this.player.sprite, true, 0.2, 0.2);
    cam.setBackgroundColor('#1b1b2f');
    cam.fadeIn(200);

    // entrada
    const kb = this.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.keys = kb.addKeys('W,A,S,D,E,SPACE,ENTER') as Record<string, Phaser.Input.Keyboard.Key>;
    if (wantsTouchControls()) this.touch = new TouchControls(this);

    this.hint = this.add.image(0, 0, 'hint').setVisible(false).setDepth(5000);
    this.tweens.add({ targets: this.hint, y: '-=2', duration: 400, yoyo: true, repeat: -1 });

    this.hud = new Hud(this);
    this.hud.setPlace(this.map.name);
    this.dialog = new DialogBox(this);
    this.refreshObjective();

    // salva o local atual
    session.save = {
      ...session.save,
      player: { ...session.save.player, location: this.map.id, x: this.player.sprite.x, y: this.player.sprite.y },
    };

    const intro: DialogLine[] = data.fresh ? this.director.introLines(session.save.training) : [];
    const enter = this.director.handle(session.save.training, { type: 'enter', target: this.map.id });
    this.applyOutcome(enter, intro);
  }

  update(_time: number, delta: number): void {
    const actionPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.E) ||
      Phaser.Input.Keyboard.JustDown(this.keys.SPACE) ||
      Phaser.Input.Keyboard.JustDown(this.keys.ENTER) ||
      (this.touch?.consumeAction() ?? false);

    if (this.dialog.isOpen) {
      if (actionPressed) this.dialog.advance();
      this.hint.setVisible(false);
      return;
    }
    if (this.transitioning) return;

    let ix = 0;
    let iy = 0;
    if (this.cursors.left.isDown || this.keys.A.isDown) ix -= 1;
    if (this.cursors.right.isDown || this.keys.D.isDown) ix += 1;
    if (this.cursors.up.isDown || this.keys.W.isDown) iy -= 1;
    if (this.cursors.down.isDown || this.keys.S.isDown) iy += 1;
    if (this.touch && ix === 0 && iy === 0) {
      ix = this.touch.vector.x;
      iy = this.touch.vector.y;
    }
    this.player.move(ix, iy, delta);

    this.checkDoor();
    const target = this.findInteractable();
    if (target) {
      this.hint.setPosition(target.x, target.y - 14).setVisible(true);
    } else {
      this.hint.setVisible(false);
    }
    if (actionPressed && target) target.use();
  }

  // ---------- mapa ----------

  private drawMap(): void {
    const m = this.map;
    for (let y = 0; y < m.height; y++) {
      for (let x = 0; x < m.width; x++) {
        const ch = m.tiles[y][x];
        this.add.image(x * TILE + TILE / 2, y * TILE + TILE / 2, `tile-${ch}`).setDepth(0);
      }
    }
    for (const o of m.objects) {
      const key = `obj-${o.id}`;
      if (this.textures.exists(key)) {
        this.add.image(o.x * TILE + TILE / 2, o.y * TILE + TILE / 2 - 2, key).setDepth(o.y * TILE + TILE - 1);
      }
    }
    for (const n of m.npcs) {
      if (!this.director.isNpcVisible(session.save.training, n)) continue;
      const s = this.add.sprite(n.x * TILE + TILE / 2, n.y * TILE + TILE, n.id).setOrigin(0.5, 1);
      s.setDepth(s.y);
      this.npcs.push({ id: n.id, sprite: s });
    }
  }

  private tileAt(px: number, py: number): string {
    const tx = Math.floor(px / TILE);
    const ty = Math.floor(py / TILE);
    if (ty < 0 || ty >= this.map.height || tx < 0 || tx >= this.map.width) return '#';
    return this.map.tiles[ty][tx];
  }

  private isSolidAt(px: number, py: number): boolean {
    if (SOLID_TILES.has(this.tileAt(px, py))) return true;
    // NPCs também bloqueiam
    return this.npcs.some((n) => Math.abs(n.sprite.x - px) < 6 && Math.abs(n.sprite.y - 3 - py) < 4);
  }

  // ---------- portas ----------

  private checkDoor(): void {
    const { tx, ty } = this.player.tile();
    if (this.map.tiles[ty]?.[tx] !== 'D') return;
    const door = this.map.doors.find((d) => d.x === tx && d.y === ty);
    if (!door) return;
    if (!this.director.isDoorOpen(session.save.training, door)) {
      // empurra de volta e explica
      const back = { down: [0, -6], up: [0, 6], left: [6, 0], right: [-6, 0] }[this.player.facing];
      this.player.sprite.x += back[0];
      this.player.sprite.y += back[1];
      this.dialog.show(this.director.dialog('porta-fechada'));
      return;
    }
    this.transitioning = true;
    session.save = { ...session.save, player: { ...session.save.player, location: door.to, x: -1, y: -1 } };
    void session.persist();
    this.cameras.main.fadeOut(150);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.restart({ map: door.to, spawn: door.spawn } satisfies WorldSceneData);
    });
  }

  // ---------- interação ----------

  private findInteractable(): { x: number; y: number; use: () => void } | null {
    const p = this.player.frontPoint();
    const npc = this.npcs.find((n) => Phaser.Math.Distance.Between(n.sprite.x, n.sprite.y - 6, p.x, p.y) < 14);
    if (npc) return { x: npc.sprite.x, y: npc.sprite.y - 20, use: () => this.talk(npc.id) };
    const obj = this.map.objects.find(
      (o) => Phaser.Math.Distance.Between(o.x * TILE + TILE / 2, o.y * TILE + TILE / 2, p.x, p.y) < 13,
    );
    if (obj) return { x: obj.x * TILE + TILE / 2, y: obj.y * TILE + TILE / 2, use: () => this.useObject(obj) };
    return null;
  }

  private talk(npcId: string): void {
    const o = this.director.handle(session.save.training, { type: 'talk', target: npcId });
    if (!o.advanced && o.lines.length === 0) {
      this.dialog.show(this.director.dialog('heliara-aguarda'));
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
        if (!result) return; // jogador fechou sem confirmar
        const ev: TrainingEvent = { type: 'marking', book, result };
        this.applyOutcome(this.director.handle(session.save.training, ev));
      },
    };
    this.scene.pause();
    this.scene.launch('Marking', data);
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
      void session.persist();
    }
    this.refreshObjective();
    this.dialog.show(lines);
  }

  private refreshObjective(): void {
    const t = session.save.training;
    this.hud.setObjective(
      session.save.campaign.phase === 'treino'
        ? this.director.objective(t)
        : 'Treino concluído! O dia a dia de acólito chega na próxima versão.',
    );
  }
}
