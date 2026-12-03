// ==========================================================================
// UNU CAMPUS ADVENTURE — APPLICATION ENTRY POINT
// ==========================================================================

import { Game } from './engine/Game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    console.error('Canvas element not found!');
    return;
  }

  // Initialize Game Instance
  const game = new Game(canvas);
  window.__GAME_INSTANCE__ = game; // useful for testing and debugging

  // Spacebar to start game from main menu
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && game.state === 'MENU') {
      const modal = document.getElementById('modal-controls');
      if (modal && modal.classList.contains('hidden')) {
        game.startGame();
      }
    }
  });

  console.log('UNU Campus Adventure initialized successfully!');
});
