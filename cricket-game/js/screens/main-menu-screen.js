/**
 * CricketGame.MainMenuScreen
 * Main menu with game mode selection buttons, animated background particles,
 * and settings access.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.MainMenuScreen = (function () {

  var PARTICLE_COUNT = 40;
  var VERSION_TEXT = 'v1.0.0';

  function MainMenuScreen() {
    this.container = null;
    this.root = null;
    this.particles = [];
    this.particleContainer = null;
    this.animFrame = null;
    this._boundListeners = [];
    this._settingsModal = null;
  }

  MainMenuScreen.prototype.mount = function (container) {
    this.container = container;
    var self = this;

    // Root
    var root = document.createElement('div');
    root.className = 'main-menu-screen';
    root.style.cssText = [
      'position:absolute;top:0;left:0;width:100%;height:100%',
      'display:flex;flex-direction:column;align-items:center;justify-content:center',
      'background:linear-gradient(180deg,#0a0e27 0%,#1a1a2e 50%,#16213e 100%)',
      'font-family:"Segoe UI",Arial,sans-serif;overflow:hidden;user-select:none'
    ].join(';');
    this.root = root;

    // Particle container (behind everything)
    var pCont = document.createElement('div');
    pCont.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:0';
    root.appendChild(pCont);
    this.particleContainer = pCont;
    this._createParticles();

    // Content wrapper (above particles)
    var content = document.createElement('div');
    content.style.cssText = [
      'position:relative;z-index:1;display:flex;flex-direction:column',
      'align-items:center;justify-content:center;gap:2rem'
    ].join(';');
    root.appendChild(content);

    // Title
    var title = document.createElement('h1');
    title.textContent = 'CRICKET LEGENDS';
    title.style.cssText = [
      'font-family:"Bebas Neue",Impact,sans-serif;font-size:4rem;letter-spacing:0.12em',
      'color:#FFD700;margin:0 0 0.5rem 0',
      'text-shadow:0 0 30px rgba(255,215,0,0.5),0 4px 8px rgba(0,0,0,0.5)'
    ].join(';');
    content.appendChild(title);

    // Decorative line
    var line = document.createElement('div');
    line.style.cssText = [
      'width:200px;height:2px;margin-bottom:1.5rem',
      'background:linear-gradient(90deg,transparent,#FFD700,transparent)'
    ].join(';');
    content.appendChild(line);

    // Menu buttons
    var buttonDefs = [
      { label: 'QUICK MATCH', icon: '\u26A1', target: CricketGame.GameState.States.TEAM_SELECT },
      { label: 'TOURNAMENT', icon: '\uD83C\uDFC6', target: CricketGame.GameState.States.TOURNAMENT_SETUP },
      { label: 'SETTINGS', icon: '\u2699\uFE0F', target: null }
    ];

    var btnContainer = document.createElement('div');
    btnContainer.style.cssText = 'display:flex;flex-direction:column;gap:1rem;width:320px';

    for (var i = 0; i < buttonDefs.length; i++) {
      (function (def, index) {
        var btn = document.createElement('button');
        btn.style.cssText = [
          'display:flex;align-items:center;justify-content:center;gap:12px',
          'padding:18px 32px;font-size:1.3rem;font-weight:700;letter-spacing:0.08em',
          'border:1px solid rgba(255,255,255,0.15);border-radius:12px',
          'background:rgba(255,255,255,0.08)',
          'backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)',
          'color:#fff;cursor:pointer',
          'box-shadow:0 4px 20px rgba(0,0,0,0.3),inset 0 1px 0 rgba(255,255,255,0.1)',
          'transition:all 0.3s ease;opacity:0;transform:translateY(20px)',
          'font-family:"Segoe UI",Arial,sans-serif'
        ].join(';');

        var iconSpan = document.createElement('span');
        iconSpan.textContent = def.icon;
        iconSpan.style.fontSize = '1.5rem';
        btn.appendChild(iconSpan);

        var labelSpan = document.createElement('span');
        labelSpan.textContent = def.label;
        btn.appendChild(labelSpan);

        // Hover sound + style
        var hoverHandler = function () {
          btn.style.background = 'rgba(255,215,0,0.15)';
          btn.style.borderColor = 'rgba(255,215,0,0.4)';
          btn.style.transform = 'translateY(-2px) scale(1.02)';
          btn.style.boxShadow = '0 6px 30px rgba(255,215,0,0.15),inset 0 1px 0 rgba(255,255,255,0.15)';
          if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
            CricketGame.AudioManager.play('ui_hover');
          }
        };
        var leaveHandler = function () {
          btn.style.background = 'rgba(255,255,255,0.08)';
          btn.style.borderColor = 'rgba(255,255,255,0.15)';
          btn.style.transform = 'translateY(0) scale(1)';
          btn.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3),inset 0 1px 0 rgba(255,255,255,0.1)';
        };
        var clickHandler = function () {
          if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
            CricketGame.AudioManager.play('ui_select');
          }
          if (def.target) {
            CricketGame.GameState.transition(def.target);
          } else {
            self._openSettings();
          }
        };

        btn.addEventListener('mouseenter', hoverHandler);
        btn.addEventListener('mouseleave', leaveHandler);
        btn.addEventListener('click', clickHandler);

        self._boundListeners.push(
          { el: btn, event: 'mouseenter', fn: hoverHandler },
          { el: btn, event: 'mouseleave', fn: leaveHandler },
          { el: btn, event: 'click', fn: clickHandler }
        );

        btnContainer.appendChild(btn);

        // Staggered entrance
        setTimeout(function () {
          btn.style.opacity = '1';
          btn.style.transform = 'translateY(0)';
        }, 300 + index * 150);
      })(buttonDefs[i], i);
    }

    content.appendChild(btnContainer);

    // Footer version
    var footer = document.createElement('div');
    footer.style.cssText = [
      'position:absolute;bottom:20px;left:50%;transform:translateX(-50%)',
      'font-size:0.75rem;color:rgba(255,255,255,0.25);letter-spacing:0.1em',
      'z-index:1'
    ].join(';');
    footer.textContent = 'CRICKET LEGENDS ' + VERSION_TEXT;
    root.appendChild(footer);

    container.appendChild(root);

    // Start particle animation
    this._animateParticles();
  };

  MainMenuScreen.prototype._createParticles = function () {
    this.particles = [];
    for (var i = 0; i < PARTICLE_COUNT; i++) {
      var p = document.createElement('div');
      var size = 2 + Math.random() * 4;
      var x = Math.random() * 100;
      var y = Math.random() * 100;
      var speed = 0.2 + Math.random() * 0.5;
      var opacity = 0.1 + Math.random() * 0.3;

      p.style.cssText = [
        'position:absolute;border-radius:50%',
        'width:' + size + 'px;height:' + size + 'px',
        'background:rgba(255,215,0,' + opacity + ')',
        'left:' + x + '%;top:' + y + '%',
        'transition:none'
      ].join(';');

      this.particleContainer.appendChild(p);
      this.particles.push({
        el: p,
        x: x,
        y: y,
        speed: speed,
        drift: (Math.random() - 0.5) * 0.3
      });
    }
  };

  MainMenuScreen.prototype._animateParticles = function () {
    var self = this;
    function loop() {
      for (var i = 0; i < self.particles.length; i++) {
        var p = self.particles[i];
        p.y -= p.speed;
        p.x += p.drift;
        if (p.y < -5) {
          p.y = 105;
          p.x = Math.random() * 100;
        }
        if (p.x < -5) p.x = 105;
        if (p.x > 105) p.x = -5;
        p.el.style.top = p.y + '%';
        p.el.style.left = p.x + '%';
      }
      self.animFrame = requestAnimationFrame(loop);
    }
    self.animFrame = requestAnimationFrame(loop);
  };

  MainMenuScreen.prototype._openSettings = function () {
    if (this._settingsModal) return;

    var self = this;

    // Modal overlay
    var overlay = document.createElement('div');
    overlay.style.cssText = [
      'position:absolute;top:0;left:0;width:100%;height:100%',
      'background:rgba(0,0,0,0.7);z-index:100',
      'display:flex;align-items:center;justify-content:center',
      'backdrop-filter:blur(4px);animation:fadeIn 0.2s ease'
    ].join(';');

    // Modal panel
    var panel = document.createElement('div');
    panel.style.cssText = [
      'background:rgba(20,20,40,0.95);border:1px solid rgba(255,255,255,0.15)',
      'border-radius:16px;padding:2rem;min-width:360px;max-width:90%',
      'box-shadow:0 10px 40px rgba(0,0,0,0.5)',
      'font-family:"Segoe UI",Arial,sans-serif;color:#fff'
    ].join(';');

    var heading = document.createElement('h2');
    heading.textContent = 'SETTINGS';
    heading.style.cssText = 'margin:0 0 1.5rem 0;font-size:1.5rem;color:#FFD700;letter-spacing:0.1em';
    panel.appendChild(heading);

    // Settings items
    var settings = [
      { label: 'Master Volume', type: 'range', key: 'masterVolume', min: 0, max: 100, defaultVal: 80 },
      { label: 'SFX Volume', type: 'range', key: 'sfxVolume', min: 0, max: 100, defaultVal: 70 },
      { label: 'Music Volume', type: 'range', key: 'musicVolume', min: 0, max: 100, defaultVal: 60 },
      { label: 'Commentary', type: 'toggle', key: 'commentary', defaultVal: true },
      { label: 'Difficulty', type: 'select', key: 'difficulty', options: ['Easy', 'Medium', 'Hard', 'Legendary'], defaultVal: 'Medium' }
    ];

    for (var i = 0; i < settings.length; i++) {
      (function (s) {
        var row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem';

        var label = document.createElement('span');
        label.textContent = s.label;
        label.style.cssText = 'font-size:0.95rem;color:rgba(255,255,255,0.8)';
        row.appendChild(label);

        var currentVal = CricketGame.GameState.getData('settings_' + s.key);

        if (s.type === 'range') {
          var range = document.createElement('input');
          range.type = 'range';
          range.min = String(s.min);
          range.max = String(s.max);
          range.value = String(currentVal !== undefined ? currentVal : s.defaultVal);
          range.style.cssText = 'width:140px;accent-color:#FFD700';
          range.addEventListener('input', function () {
            CricketGame.GameState.setData('settings_' + s.key, Number(range.value));
          });
          self._boundListeners.push({ el: range, event: 'input', fn: function () {} });
          row.appendChild(range);
        } else if (s.type === 'toggle') {
          var toggle = document.createElement('button');
          var isOn = currentVal !== undefined ? currentVal : s.defaultVal;
          toggle.textContent = isOn ? 'ON' : 'OFF';
          toggle.style.cssText = [
            'padding:6px 18px;border:1px solid rgba(255,215,0,0.4);border-radius:6px',
            'background:' + (isOn ? 'rgba(255,215,0,0.2)' : 'rgba(255,255,255,0.05)'),
            'color:#fff;cursor:pointer;font-size:0.9rem'
          ].join(';');
          toggle.addEventListener('click', function () {
            isOn = !isOn;
            toggle.textContent = isOn ? 'ON' : 'OFF';
            toggle.style.background = isOn ? 'rgba(255,215,0,0.2)' : 'rgba(255,255,255,0.05)';
            CricketGame.GameState.setData('settings_' + s.key, isOn);
          });
          row.appendChild(toggle);
        } else if (s.type === 'select') {
          var select = document.createElement('select');
          select.style.cssText = [
            'padding:6px 12px;border:1px solid rgba(255,215,0,0.4);border-radius:6px',
            'background:#1a1a2e;color:#fff;font-size:0.9rem;cursor:pointer'
          ].join(';');
          for (var j = 0; j < s.options.length; j++) {
            var opt = document.createElement('option');
            opt.value = s.options[j];
            opt.textContent = s.options[j];
            if (s.options[j] === (currentVal || s.defaultVal)) {
              opt.selected = true;
            }
            select.appendChild(opt);
          }
          select.addEventListener('change', function () {
            CricketGame.GameState.setData('settings_' + s.key, select.value);
          });
          row.appendChild(select);
        }

        panel.appendChild(row);
      })(settings[i]);
    }

    // Close button
    var closeBtn = document.createElement('button');
    closeBtn.textContent = 'CLOSE';
    closeBtn.style.cssText = [
      'display:block;width:100%;margin-top:1.5rem;padding:12px',
      'border:1px solid rgba(255,215,0,0.4);border-radius:8px',
      'background:rgba(255,215,0,0.1);color:#FFD700;font-size:1rem',
      'font-weight:700;cursor:pointer;letter-spacing:0.08em'
    ].join(';');

    var closeHandler = function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      self._settingsModal = null;
    };
    closeBtn.addEventListener('click', closeHandler);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeHandler();
    });
    self._boundListeners.push(
      { el: closeBtn, event: 'click', fn: closeHandler }
    );
    panel.appendChild(closeBtn);

    overlay.appendChild(panel);
    this.root.appendChild(overlay);
    this._settingsModal = overlay;
  };

  MainMenuScreen.prototype.unmount = function () {
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }

    for (var i = 0; i < this._boundListeners.length; i++) {
      var l = this._boundListeners[i];
      l.el.removeEventListener(l.event, l.fn);
    }
    this._boundListeners = [];

    this.particles = [];
    this.particleContainer = null;
    this._settingsModal = null;

    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.root = null;
    this.container = null;
  };

  MainMenuScreen.prototype.update = function (dt) {
    // Particle animation handled by rAF loop
  };

  MainMenuScreen.prototype.resize = function (w, h) {
    if (!this.root) return;
    var title = this.root.querySelector('h1');
    if (title) {
      title.style.fontSize = (w < 600) ? '2.2rem' : '4rem';
    }
  };

  return MainMenuScreen;
})();
