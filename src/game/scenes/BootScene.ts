import Phaser from 'phaser';
import { createArt } from '../art';

/** Gera toda a arte (pixel art desenhada por código) e vai para o título. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    createArt(this);
    this.scene.start('Title');
  }
}
