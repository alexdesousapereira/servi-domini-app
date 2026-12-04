import Phaser from 'phaser';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@fontsource/nunito/900.css';
import '@fontsource/nunito/600-italic.css';
import { BootScene } from './game/scenes/BootScene';
import { FolhetoScene } from './game/scenes/FolhetoScene';
import { HubScene } from './game/scenes/HubScene';
import { LessonScene } from './game/scenes/LessonScene';
import { MarkingScene } from './game/scenes/MarkingScene';
import { TitleScene } from './game/scenes/TitleScene';
import { UIScene } from './game/scenes/UIScene';
import { WorldScene } from './game/scenes/WorldScene';

// Tela cheia responsiva (estilo jogo mobile): o mundo em pixel art usa zoom inteiro,
// a interface é desenhada em pixels de tela para ficar nítida.
async function start() {
  try {
    await Promise.all(['600', '700', '800', '900'].map((w) => document.fonts.load(`${w} 16px Nunito`)));
  } catch {
    /* segue com a fonte do sistema */
  }
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#141726',
    pixelArt: false,
    antialias: true,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    input: { activePointers: 3 },
    scene: [BootScene, TitleScene, HubScene, LessonScene, WorldScene, UIScene, MarkingScene, FolhetoScene],
  });
  // só em desenvolvimento: permite testes automatizados abrirem telas diretamente
  if (import.meta.env.DEV) (window as unknown as { __game: Phaser.Game }).__game = game;
}

void start();
