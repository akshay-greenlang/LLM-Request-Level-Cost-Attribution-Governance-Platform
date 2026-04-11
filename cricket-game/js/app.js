window.CricketGame = window.CricketGame || {};

(function() {
  'use strict';

  const G = CricketGame;

  // Remove preload message
  const preloadMsg = document.querySelector('.preload-msg');
  if (preloadMsg) preloadMsg.remove();

  // Setup canvases
  function setupCanvases() {
    const gameCanvas = document.getElementById('game-canvas');
    const particleCanvas = document.getElementById('particle-canvas');
    const w = window.innerWidth;
    const h = window.innerHeight;
    gameCanvas.width = w;
    gameCanvas.height = h;
    particleCanvas.width = w;
    particleCanvas.height = h;
    G.gameCanvas = gameCanvas;
    G.particleCanvas = particleCanvas;
  }

  // Register all screens with the screen manager
  function registerScreens() {
    const SM = G.ScreenManager;
    SM.registerScreen('SPLASH', G.SplashScreen);
    SM.registerScreen('MAIN_MENU', G.MainMenuScreen);
    SM.registerScreen('TEAM_SELECT', G.TeamSelectScreen);
    SM.registerScreen('STADIUM_SELECT', G.StadiumSelectScreen);
    SM.registerScreen('MATCH_CONFIG', G.MatchConfigScreen);
    SM.registerScreen('TOSS', G.MatchConfigScreen);
    SM.registerScreen('PLAYING_XI', G.PlayingXIScreen);
    SM.registerScreen('MATCH_PLAY', G.MatchScreen);
    SM.registerScreen('INNINGS_BREAK', G.InningsBreakScreen);
    SM.registerScreen('MATCH_SUMMARY', G.MatchSummaryScreen);
    SM.registerScreen('TOURNAMENT_SETUP', G.TournamentScreen);
    SM.registerScreen('TOURNAMENT_BRACKET', G.TournamentScreen);
    SM.registerScreen('TOURNAMENT_WINNER', G.TournamentScreen);
  }

  // Listen for state changes and transition screens
  function setupStateListener() {
    G.EventBus.on('state:changed', function(data) {
      G.ScreenManager.transition(data.newState);
    });
  }

  // Handle window resize
  function setupResize() {
    window.addEventListener('resize', function() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (G.gameCanvas) {
        G.gameCanvas.width = w;
        G.gameCanvas.height = h;
      }
      if (G.particleCanvas) {
        G.particleCanvas.width = w;
        G.particleCanvas.height = h;
      }
      G.ScreenManager.resize(w, h);
    });
  }

  // Initialize audio on first user interaction
  function setupAudioInit() {
    function initAudio() {
      if (G.AudioManager && !G.AudioManager.initialized) {
        G.AudioManager.init();
      }
      document.removeEventListener('click', initAudio);
      document.removeEventListener('keydown', initAudio);
      document.removeEventListener('touchstart', initAudio);
    }
    document.addEventListener('click', initAudio);
    document.addEventListener('keydown', initAudio);
    document.addEventListener('touchstart', initAudio);
  }

  // Main game loop
  let lastTime = 0;
  function gameLoop(timestamp) {
    const dt = lastTime ? (timestamp - lastTime) / 1000 : 0.016;
    lastTime = timestamp;
    G.ScreenManager.update(dt);
    requestAnimationFrame(gameLoop);
  }

  // Boot the game
  function boot() {
    setupCanvases();
    registerScreens();
    setupStateListener();
    setupResize();
    setupAudioInit();

    // Start the game loop
    requestAnimationFrame(gameLoop);

    // Begin with splash screen
    G.GameState.transition('SPLASH');
  }

  // Wait for DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
