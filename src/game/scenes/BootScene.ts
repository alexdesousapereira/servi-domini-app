import Phaser from 'phaser';
import { createPlaceholderTextures } from '../textures';

/** Gera a arte provisória e vai para o título. (Quando houver arte final, o carregamento entra aqui.) */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    createPlaceholderTextures(this);
    this.scene.start('Title');
  }
}
