import Phaser from 'phaser';
import { SimulatedClock } from '../../core/clock';
import { hasSave, loadGame, newSave } from '../../core/progress/save';
import { session } from '../session';
import { button, txt } from '../ui/text';

export class TitleScene extends Phaser.Scene {
  private confirmNew = false;

  constructor() {
    super('Title');
  }

  async create(): Promise<void> {
    const { width, height } = this.scale.gameSize;
    this.confirmNew = false;
    this.cameras.main.setBackgroundColor('#1b1b2f');

    // vitral estilizado
    const g = this.add.graphics();
    g.fillStyle(0x1e3c8c, 0.9).fillCircle(width / 2, 70, 46);
    g.lineStyle(1, 0xd4af37, 0.8).strokeCircle(width / 2, 70, 46);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.fillStyle(0xd4af37, 0.85).fillEllipse(width / 2 + Math.cos(a) * 34, 70 + Math.sin(a) * 34, 8, 3);
    }
    g.fillStyle(0x2a2a3a).fillTriangle(width / 2, 46, width / 2 - 10, 92, width / 2 + 10, 92);
    g.fillStyle(0xd4af37).fillRect(width / 2 - 5, 42, 10, 5);

    txt(this, width / 2, 128, 'Servi Domini', 20, '#f5d77a', { fontStyle: 'bold' }).setOrigin(0.5);
    txt(this, width / 2, 146, 'O dia a dia de um acólito', 8, '#dddddd').setOrigin(0.5);

    const exists = await hasSave(session.storage);
    const status = txt(this, width / 2, height - 12, '', 7, '#aaaaaa').setOrigin(0.5);
    if (session.clock instanceof SimulatedClock) status.setText(`[DEV] Data simulada: ${session.clock.today()}`);

    const bw = 120;
    if (exists) {
      button(this, width / 2 - bw - 4, 162, bw, 24, 'Continuar', () => void this.continueGame(status));
      const nb = button(this, width / 2 + 4, 162, bw, 24, 'Novo jogo', () => {
        if (!this.confirmNew) {
          this.confirmNew = true;
          (nb.list[1] as Phaser.GameObjects.Text).setText('Confirmar novo jogo?');
          status.setText('Um novo jogo apaga o progresso salvo.');
          return;
        }
        void this.newGame();
      });
    } else {
      button(this, width / 2 - bw / 2, 162, bw, 24, 'Começar', () => void this.newGame());
    }
  }

  private async newGame(): Promise<void> {
    session.save = newSave();
    await session.persist();
    this.scene.start('World', { map: 'exterior', spawn: 'start', fresh: true });
  }

  private async continueGame(status: Phaser.GameObjects.Text): Promise<void> {
    const r = await loadGame(session.storage);
    session.save = r.save;
    if (r.status === 'recovered') {
      status.setText('O progresso salvo estava danificado. Uma cópia foi guardada e um novo jogo começou.');
      await session.persist();
      this.time.delayedCall(1800, () => this.scene.start('World', { map: 'exterior', spawn: 'start', fresh: true }));
      return;
    }
    this.scene.start('World', { map: session.save.player.location, useSaved: true });
  }
}
