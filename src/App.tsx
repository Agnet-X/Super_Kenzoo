import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { createGameConfig } from './game/GameConfig';

const GAME_CONTROL_KEYS = new Set([
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const preventScroll = (e: KeyboardEvent) => {
      if (GAME_CONTROL_KEYS.has(e.code)) {
        e.preventDefault();
      }
    };
    const ensureFocus = () => {
      window.focus();
    };
    window.addEventListener('keydown', preventScroll, { passive: false });
    window.addEventListener('pointerdown', ensureFocus);

    let game: Phaser.Game | null = null;
    if (containerRef.current) {
      game = new Phaser.Game(createGameConfig(containerRef.current));
      window.focus();
    }

    return () => {
      window.removeEventListener('keydown', preventScroll);
      window.removeEventListener('pointerdown', ensureFocus);
      if (game) {
        game.destroy(true);
        game = null;
      }
    };
  }, []);

  return <div id="game-container" ref={containerRef} />;
}
