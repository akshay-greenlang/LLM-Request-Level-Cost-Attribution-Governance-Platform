/**
 * CricketGame.SplashScreen
 * Animated splash/loading screen with game title, subtitle,
 * and loading animation. Auto-transitions to MAIN_MENU after 3 seconds
 * or on click/tap.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.SplashScreen = (function () {

  function SplashScreen() {
    this.container = null;
    this.root = null;
    this.timer = null;
    this.animFrame = null;
    this.gradientAngle = 0;
    this._boundClick = null;
    this._dotInterval = null;
    this._transitioned = false;
  }

  SplashScreen.prototype.mount = function (container) {
    this.container = container;
    this._transitioned = false;

    // Root wrapper
    var root = document.createElement('div');
    root.className = 'splash-screen';
    root.style.cssText = [
      'position:absolute;top:0;left:0;width:100%;height:100%',
      'display:flex;flex-direction:column;align-items:center;justify-content:center',
      'font-family:"Bebas Neue",Impact,sans-serif',
      'cursor:pointer;user-select:none;overflow:hidden',
      'background:linear-gradient(135deg,#0a0e27,#1a1a2e,#16213e)',
      'transition:opacity 0.5s ease'
    ].join(';');
    this.root = root;

    // Title
    var title = document.createElement('h1');
    title.className = 'splash-title';
    title.textContent = 'CRICKET LEGENDS';
    title.style.cssText = [
      'font-size:5rem;letter-spacing:0.15em;margin:0',
      'color:#FFD700',
      'text-shadow:0 0 30px rgba(255,215,0,0.6),0 0 60px rgba(255,215,0,0.3),0 4px 8px rgba(0,0,0,0.5)',
      'animation:splashTitlePulse 2s ease-in-out infinite',
      'opacity:0;transform:translateY(-30px)',
      'transition:opacity 0.8s ease 0.2s,transform 0.8s ease 0.2s'
    ].join(';');
    root.appendChild(title);

    // Subtitle
    var subtitle = document.createElement('p');
    subtitle.className = 'splash-subtitle';
    subtitle.textContent = 'THE ULTIMATE CRICKET EXPERIENCE';
    subtitle.style.cssText = [
      'font-family:"Segoe UI",Arial,sans-serif;font-size:1.2rem;letter-spacing:0.3em',
      'color:rgba(255,255,255,0.7);margin:1rem 0 3rem 0',
      'opacity:0;transform:translateY(20px)',
      'transition:opacity 0.8s ease 0.6s,transform 0.8s ease 0.6s'
    ].join(';');
    root.appendChild(subtitle);

    // Loading dots
    var loading = document.createElement('div');
    loading.className = 'splash-loading';
    loading.style.cssText = [
      'display:flex;gap:12px;position:absolute;bottom:80px',
      'opacity:0;transition:opacity 0.8s ease 1s'
    ].join(';');

    for (var i = 0; i < 3; i++) {
      var dot = document.createElement('span');
      dot.style.cssText = [
        'width:12px;height:12px;border-radius:50%',
        'background:#FFD700;display:inline-block',
        'animation:splashDotBounce 1.4s ease-in-out infinite',
        'animation-delay:' + (i * 0.2) + 's'
      ].join(';');
      loading.appendChild(dot);
    }
    root.appendChild(loading);

    // Skip text
    var skipText = document.createElement('p');
    skipText.textContent = 'Click anywhere to skip';
    skipText.style.cssText = [
      'position:absolute;bottom:40px;font-family:"Segoe UI",Arial,sans-serif',
      'font-size:0.85rem;color:rgba(255,255,255,0.3);letter-spacing:0.1em',
      'opacity:0;transition:opacity 0.8s ease 1.5s'
    ].join(';');
    root.appendChild(skipText);

    // Inject keyframe animations
    this._injectStyles();

    container.appendChild(root);

    // Trigger entrance animations on next frame
    requestAnimationFrame(function () {
      title.style.opacity = '1';
      title.style.transform = 'translateY(0)';
      subtitle.style.opacity = '1';
      subtitle.style.transform = 'translateY(0)';
      loading.style.opacity = '1';
      skipText.style.opacity = '1';
    });

    // Animated gradient background
    var self = this;
    this.gradientAngle = 135;
    this.animFrame = requestAnimationFrame(function loop() {
      self.gradientAngle = (self.gradientAngle + 0.15) % 360;
      if (self.root) {
        self.root.style.background = 'linear-gradient(' +
          self.gradientAngle + 'deg, #0a0e27, #1a1a2e, #16213e, #0d1b3e)';
      }
      self.animFrame = requestAnimationFrame(loop);
    });

    // Auto-transition after 3 seconds
    this.timer = setTimeout(function () {
      self._goToMenu();
    }, 3000);

    // Click to skip
    this._boundClick = function () {
      self._goToMenu();
    };
    root.addEventListener('click', this._boundClick);

    // Play splash sound if available
    if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
      CricketGame.AudioManager.play('splash_intro');
    }
  };

  SplashScreen.prototype._goToMenu = function () {
    if (this._transitioned) return;
    this._transitioned = true;

    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    CricketGame.GameState.transition(CricketGame.GameState.States.MAIN_MENU);
  };

  SplashScreen.prototype._injectStyles = function () {
    if (document.getElementById('splash-screen-styles')) return;
    var style = document.createElement('style');
    style.id = 'splash-screen-styles';
    style.textContent = [
      '@keyframes splashTitlePulse {',
      '  0%,100%{text-shadow:0 0 30px rgba(255,215,0,0.6),0 0 60px rgba(255,215,0,0.3),0 4px 8px rgba(0,0,0,0.5)}',
      '  50%{text-shadow:0 0 50px rgba(255,215,0,0.8),0 0 100px rgba(255,215,0,0.5),0 4px 8px rgba(0,0,0,0.5)}',
      '}',
      '@keyframes splashDotBounce {',
      '  0%,80%,100%{transform:scale(0.6);opacity:0.4}',
      '  40%{transform:scale(1);opacity:1}',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  };

  SplashScreen.prototype.unmount = function () {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }
    if (this._dotInterval) {
      clearInterval(this._dotInterval);
      this._dotInterval = null;
    }
    if (this.root && this._boundClick) {
      this.root.removeEventListener('click', this._boundClick);
      this._boundClick = null;
    }
    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.root = null;
    this.container = null;
  };

  SplashScreen.prototype.update = function (dt) {
    // No per-frame logic needed beyond the animation frame loop
  };

  SplashScreen.prototype.resize = function (w, h) {
    // Responsive title sizing
    if (this.root) {
      var titleEl = this.root.querySelector('.splash-title');
      if (titleEl) {
        titleEl.style.fontSize = (w < 600) ? '2.5rem' : '5rem';
      }
      var subtitleEl = this.root.querySelector('.splash-subtitle');
      if (subtitleEl) {
        subtitleEl.style.fontSize = (w < 600) ? '0.75rem' : '1.2rem';
      }
    }
  };

  return SplashScreen;
})();
