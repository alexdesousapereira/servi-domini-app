import Phaser from 'phaser';
import { SimulatedClock } from '../../core/clock';
import { hasSave, loadGame, newSave } from '../../core/progress/save';
import { session } from '../session';
import { CSS, gradientTexture, PillButton, uiText } from '../ui/theme';

/** Tela inicial ilustrada: céu de fim de tarde, a matriz, Alex e Heliara. */
export class TitleScene extends Phaser.Scene {
  private confirmNew = false;
  private status!: Phaser.GameObjects.Text;

  constructor() {
    super('Title');
  }

  create(): void {
    this.confirmNew = false;
    this.build();
    this.scale.on('resize', this.rebuild, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.rebuild, this));
  }

  private rebuild() {
    this.children.removeAll(true);
    this.tweens.killAll();
    this.build();
  }

  private build(): void {
    const { width: W, height: H } = this.scale;
    this.cameras.main.setBackgroundColor('#1b2140');

    // céu
    const sky = gradientTexture(this, 'sky-dusk', [
      [0, '#27346b'],
      [0.45, '#7b5c8f'],
      [0.75, '#e39a6a'],
      [1, '#f6cf8f'],
    ]);
    this.add.image(0, 0, sky).setOrigin(0).setDisplaySize(W, H);
    this.add.image(W * 0.78, H * 0.62, 'glow').setScale(9).setAlpha(0.55).setBlendMode(Phaser.BlendModes.ADD);
    // nuvens suaves
    for (let i = 0; i < 5; i++) {
      const c = this.add.ellipse((W / 5) * i + 60, H * (0.12 + (i % 3) * 0.08), 220, 34, 0xffffff, 0.12);
      this.tweens.add({ targets: c, x: c.x + 40, duration: 9000 + i * 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }

    // layout: paisagem (celular deitado / PC) = logo e botões à esquerda, cena à direita
    const landscape = W >= H * 1.25;
    const sceneX = landscape ? W * 0.7 : W / 2;
    const uiX = landscape ? W * 0.27 : W / 2;

    // cena: chão, igreja, palmeiras, personagens
    const groundY = H * (landscape ? 0.9 : 0.88);
    const s = Phaser.Math.Clamp((landscape ? Math.min(H * 0.52, W * 0.3) : H * 0.36) / 256, 0.6, 2.6);
    this.add.rectangle(0, groundY, W, H - groundY, 0xcdb894).setOrigin(0);
    this.add.rectangle(0, groundY, W, 4, 0xa99470).setOrigin(0);
    const church = this.add.image(sceneX + 20 * s, groundY + 2, 'facade').setOrigin(0.5, 1).setScale(s);
    this.add.image(church.x - church.displayWidth / 2 - 22 * s, groundY + 2, 'tower').setOrigin(0.5, 1).setScale(s);
    const palms: [number, boolean][] = landscape
      ? [
          [church.x - church.displayWidth / 2 - 70 * s, false],
          [church.x + church.displayWidth / 2 + 30 * s, true],
          [church.x + church.displayWidth / 2 + 80 * s, false],
        ]
      : [
          [W * 0.08, false],
          [W * 0.92, true],
        ];
    for (const [x, flip] of palms) {
      this.add.image(x, groundY + 6, 'palm').setOrigin(0.5, 1).setScale(s * 1.3).setFlipX(flip);
    }
    const alex = this.add.sprite(church.x - 30 * s, groundY + 4, 'alex-acolito', 'down-0').setOrigin(0.5, 1).setScale(s * 1.6);
    const heliara = this.add.sprite(church.x + 30 * s, groundY + 4, 'heliara', 'down-0').setOrigin(0.5, 1).setScale(s * 1.6);
    for (const ch of [alex, heliara]) {
      this.tweens.add({ targets: ch, scaleY: ch.scaleY * 1.025, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    this.add
      .particles(0, 0, 'mote', {
        x: { min: 0, max: W },
        y: { min: 0, max: H },
        lifespan: 7000,
        speedY: { min: -10, max: -2 },
        scale: { min: 0.8, max: 1.6 },
        alpha: { start: 0.7, end: 0 },
        frequency: 220,
        blendMode: 'ADD',
      });

    // logotipo
    const logoY = landscape ? H * 0.26 : Math.max(70, H * 0.14);
    const title = uiText(this, uiX, logoY, 'Servi Domini', {
      size: Math.round(Math.min((landscape ? W * 0.5 : W) / 7, H / 6, 80)),
      weight: 900,
      color: CSS.gold,
      stroke: '#3a2410',
      strokeThickness: 8,
      shadow: true,
    }).setOrigin(0.5);
    this.tweens.add({ targets: title, y: logoY - 4, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    uiText(this, uiX, logoY + title.height / 2 + 14, 'O dia a dia de um acólito', {
      size: 18,
      weight: 800,
      color: '#fff7e6',
      stroke: '#3a2410',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // botões
    this.status = uiText(this, W / 2, H - 16, '', { size: 13, weight: 700, color: '#fff7e6', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5, 1);
    if (session.clock instanceof SimulatedClock) this.status.setText(`[DEV] Data simulada: ${session.clock.today()}`);
    const by = landscape ? H * 0.56 : Math.min(H * 0.38, logoY + 110);
    void hasSave(session.storage).then((exists) => {
      if (!this.scene.isActive()) return;
      if (exists) {
        new PillButton(this, uiX, by, 'Continuar', () => void this.continueGame(), { w: 240, h: 56, icon: '▶' });
        const nb = new PillButton(this, uiX, by + 68, 'Novo jogo', () => {
          if (!this.confirmNew) {
            this.confirmNew = true;
            nb.setText('Toque de novo p/ confirmar');
            this.status.setText('Um novo jogo apaga o progresso salvo.');
            return;
          }
          void this.newGame();
        }, { w: 240, h: 50, variant: 'secondary', size: 16 });
      } else {
        new PillButton(this, uiX, by + 20, 'Começar', () => void this.newGame(), { w: 240, h: 58, icon: '▶', size: 20 });
      }
    });
  }

  private async newGame(): Promise<void> {
    session.save = newSave();
    await session.persist();
    this.go({ map: 'exterior', spawn: 'start', fresh: true });
  }

  private async continueGame(): Promise<void> {
    const r = await loadGame(session.storage);
    session.save = r.save;
    if (r.status === 'recovered') {
      this.status.setText('O progresso salvo estava danificado. Uma cópia foi guardada e um novo jogo começou.');
      await session.persist();
      this.time.delayedCall(1800, () => this.go({ map: 'exterior', spawn: 'start', fresh: true }));
      return;
    }
    this.go({ map: session.save.player.location, useSaved: true });
  }

  private go(data: object) {
    this.cameras.main.fadeOut(260, 10, 10, 20);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Hub', data));
  }
}
