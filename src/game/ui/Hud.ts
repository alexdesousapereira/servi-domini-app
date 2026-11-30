import Phaser from 'phaser';
import { txt } from './text';

/** Faixa superior com o objetivo atual e o nome do local. */
export class Hud {
  private objective: Phaser.GameObjects.Text;
  private place: Phaser.GameObjects.Text;
  private band: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene) {
    const { width } = scene.scale.gameSize;
    this.band = scene.add.rectangle(0, 0, width, 14, 0x000000, 0.55).setOrigin(0);
    this.objective = txt(scene, 4, 3, '', 8, '#f5d77a');
    this.place = txt(scene, width - 4, 3, '', 7, '#cccccc').setOrigin(1, 0);
    for (const o of [this.band, this.objective, this.place]) o.setScrollFactor(0).setDepth(800);
  }

  setObjective(text: string): void {
    this.objective.setText(text ? `◆ ${text}` : '');
  }

  setPlace(text: string): void {
    this.place.setText(text);
  }
}
