import Phaser from 'phaser';
import { BootScene } from './game/scenes/BootScene';
import { MarkingScene } from './game/scenes/MarkingScene';
import { TitleScene } from './game/scenes/TitleScene';
import { WorldScene } from './game/scenes/WorldScene';

// Resolução lógica 384x216 (16:9), pixel art, paisagem (research R8).
new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 384,
  height: 216,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#1b1b2f',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  input: { activePointers: 3 },
  scene: [BootScene, TitleScene, WorldScene, MarkingScene],
});
