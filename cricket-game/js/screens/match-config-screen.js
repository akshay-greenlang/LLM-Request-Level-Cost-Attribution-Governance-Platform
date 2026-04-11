/**
 * CricketGame.MatchConfigScreen
 * Match configuration: format, pitch type, weather, and coin toss.
 * Stores all selections in GameState and transitions to PLAYING_XI.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.MatchConfigScreen = (function () {

  var FORMATS = [
    { id: 'T20',  label: 'T20',  overs: 20,  desc: '20 Overs per side' },
    { id: 'ODI',  label: 'ODI',  overs: 50,  desc: '50 Overs per side' },
    { id: 'TEST', label: 'TEST', overs: 'Unlimited', desc: '5 Day / 2 Innings each' }
  ];

  var PITCH_TYPES = [
    { id: 'green',      name: 'Green Top',     icon: '\uD83C\uDF3F', brief: 'Pace & seam',           desc: 'Fresh, grass-covered pitch offering seam movement and extra bounce for pace bowlers.', modifiers: 'Bowler advantage +60%' },
    { id: 'dry',        name: 'Dry & Dusty',   icon: '\uD83C\uDFDC\uFE0F', brief: 'Spin paradise',   desc: 'Cracked, dry surface offering huge turn and variable bounce for spin bowlers.', modifiers: 'Spin advantage +70%' },
    { id: 'flat',       name: 'Flat Track',     icon: '\uD83D\uDEB6', brief: 'Batting friendly',      desc: 'Hard, even surface with true bounce and minimal movement. A batsman\'s dream.', modifiers: 'Batting advantage +50%' },
    { id: 'balanced',   name: 'Balanced',       icon: '\u2696\uFE0F', brief: 'Fair contest',          desc: 'Well-prepared pitch offering something for both bat and ball throughout the match.', modifiers: 'No advantage' },
    { id: 'damp',       name: 'Damp',           icon: '\uD83D\uDCA7', brief: 'Swing conditions',      desc: 'Moisture in the surface and atmosphere assisting swing and seam movement.', modifiers: 'Swing advantage +55%' },
    { id: 'deteriorating', name: 'Deteriorating', icon: '\uD83E\uDEA8', brief: 'Gets worse over time', desc: 'Starts fair but breaks up, offering increasing turn and variable bounce as match progresses.', modifiers: 'Spin advantage grows +40% per session' }
  ];

  var WEATHER_OPTIONS = [
    { id: 'sunny',    name: 'Sunny',       icon: '\u2600\uFE0F',       desc: 'Clear skies. No advantage for bowling. Dew may form in evening.' },
    { id: 'cloudy',   name: 'Cloudy',      icon: '\u2601\uFE0F',       desc: 'Overcast conditions assist swing bowling. Reduced visibility.' },
    { id: 'overcast', name: 'Overcast',    icon: '\uD83C\uDF25\uFE0F', desc: 'Heavy cloud cover. Significant swing movement. Batting difficulty +25%.' },
    { id: 'drizzle',  name: 'Drizzle',     icon: '\uD83C\uDF26\uFE0F', desc: 'Light rain possible. DLS may apply. Grip issues for bowlers.' },
    { id: 'humid',    name: 'Humid',       icon: '\uD83D\uDCA8',       desc: 'Hot and humid. Ball swings more. Player fatigue increases.' },
    { id: 'windy',    name: 'Windy',       icon: '\uD83C\uDF2C\uFE0F', desc: 'Strong winds affect ball flight. High catches become adventurous.' },
    { id: 'evening',  name: 'Day/Night',   icon: '\uD83C\uDF19',       desc: 'Match under lights. Dew factor increases in second innings. Pink ball conditions.' }
  ];

  function MatchConfigScreen() {
    this.container = null;
    this.root = null;
    this._boundListeners = [];
    this.selectedFormat = null;
    this.selectedPitch = null;
    this.selectedWeather = null;
    this.tossResult = null;
    this._tossAnimTimer = null;
    this._coinEl = null;
    this._tossResultEl = null;
  }

  function createSectionHeader(text) {
    var h = document.createElement('h3');
    h.textContent = text;
    h.style.cssText = [
      'margin:0 0 12px 0;font-size:1rem;letter-spacing:0.12em',
      'color:#FFD700;text-transform:uppercase'
    ].join(';');
    return h;
  }

  function createOptionCard(label, sublabel, isSelected) {
    var card = document.createElement('div');
    card.style.cssText = [
      'padding:14px 18px;border-radius:10px;cursor:pointer',
      'border:2px solid ' + (isSelected ? '#FFD700' : 'rgba(255,255,255,0.1)'),
      'background:' + (isSelected ? 'rgba(255,215,0,0.1)' : 'rgba(255,255,255,0.04)'),
      'transition:all 0.2s ease;text-align:center'
    ].join(';');

    if (isSelected) {
      card.style.boxShadow = '0 0 15px rgba(255,215,0,0.15)';
    }

    var labelEl = document.createElement('div');
    labelEl.textContent = label;
    labelEl.style.cssText = 'font-weight:700;font-size:1rem;margin-bottom:4px';
    card.appendChild(labelEl);

    if (sublabel) {
      var subEl = document.createElement('div');
      subEl.textContent = sublabel;
      subEl.style.cssText = 'font-size:0.75rem;color:rgba(255,255,255,0.5)';
      card.appendChild(subEl);
    }

    return card;
  }

  MatchConfigScreen.prototype.mount = function (container) {
    this.container = container;
    this.selectedFormat = CricketGame.GameState.getData('format') || null;
    this.selectedPitch = CricketGame.GameState.getData('pitchType') || null;
    this.selectedWeather = CricketGame.GameState.getData('weather') || null;
    this.tossResult = null;

    var root = document.createElement('div');
    root.className = 'match-config-screen';
    root.style.cssText = [
      'position:absolute;top:0;left:0;width:100%;height:100%',
      'display:flex;flex-direction:column',
      'background:linear-gradient(180deg,#0a0e27,#1a1a2e)',
      'font-family:"Segoe UI",Arial,sans-serif;color:#fff;overflow:hidden'
    ].join(';');
    this.root = root;

    this._buildUI();
    container.appendChild(root);
  };

  MatchConfigScreen.prototype._buildUI = function () {
    var self = this;
    var root = this.root;
    while (root.firstChild) root.removeChild(root.firstChild);
    this._boundListeners = [];

    // Header
    var header = document.createElement('div');
    header.style.cssText = [
      'display:flex;align-items:center;padding:1rem 1.5rem;gap:1rem',
      'border-bottom:1px solid rgba(255,255,255,0.08)'
    ].join(';');

    var backBtn = document.createElement('button');
    backBtn.textContent = '\u2190 BACK';
    backBtn.style.cssText = [
      'padding:8px 16px;border:1px solid rgba(255,255,255,0.2);border-radius:6px',
      'background:transparent;color:#fff;cursor:pointer;font-size:0.9rem'
    ].join(';');
    var backHandler = function () {
      CricketGame.GameState.transition(CricketGame.GameState.States.STADIUM_SELECT);
    };
    backBtn.addEventListener('click', backHandler);
    this._boundListeners.push({ el: backBtn, event: 'click', fn: backHandler });
    header.appendChild(backBtn);

    var title = document.createElement('h2');
    title.textContent = 'MATCH CONFIGURATION';
    title.style.cssText = 'margin:0;font-size:1.4rem;letter-spacing:0.08em;color:#FFD700';
    header.appendChild(title);
    root.appendChild(header);

    // Scrollable content area
    var content = document.createElement('div');
    content.style.cssText = 'flex:1;overflow-y:auto;padding:1.5rem;display:flex;flex-direction:column;gap:2rem';

    // ---- SECTION 1: FORMAT ----
    var formatSection = document.createElement('div');
    formatSection.appendChild(createSectionHeader('FORMAT SELECTION'));

    var formatGrid = document.createElement('div');
    formatGrid.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap';

    for (var fi = 0; fi < FORMATS.length; fi++) {
      (function (fmt) {
        var card = createOptionCard(fmt.label, fmt.desc, self.selectedFormat === fmt.id);
        card.style.flex = '1';
        card.style.minWidth = '140px';

        var clickHandler = function () {
          self.selectedFormat = fmt.id;
          CricketGame.GameState.setData('format', fmt.id);
          CricketGame.GameState.setData('overs', fmt.overs);
          self._buildUI();
          if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
            CricketGame.AudioManager.play('ui_select');
          }
        };
        card.addEventListener('click', clickHandler);
        self._boundListeners.push({ el: card, event: 'click', fn: clickHandler });

        formatGrid.appendChild(card);
      })(FORMATS[fi]);
    }
    formatSection.appendChild(formatGrid);
    content.appendChild(formatSection);

    // ---- SECTION 2: PITCH TYPE ----
    var pitchSection = document.createElement('div');
    pitchSection.appendChild(createSectionHeader('PITCH TYPE'));

    var pitchGrid = document.createElement('div');
    pitchGrid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:10px';

    for (var pi = 0; pi < PITCH_TYPES.length; pi++) {
      (function (pitch) {
        var isSelected = self.selectedPitch === pitch.id;
        var card = document.createElement('div');
        card.style.cssText = [
          'padding:14px;border-radius:10px;cursor:pointer',
          'border:2px solid ' + (isSelected ? '#FFD700' : 'rgba(255,255,255,0.1)'),
          'background:' + (isSelected ? 'rgba(255,215,0,0.1)' : 'rgba(255,255,255,0.04)'),
          'transition:all 0.2s ease'
        ].join(';');
        if (isSelected) card.style.boxShadow = '0 0 15px rgba(255,215,0,0.15)';

        var iconRow = document.createElement('div');
        iconRow.style.cssText = 'font-size:1.5rem;margin-bottom:6px';
        iconRow.textContent = pitch.icon;
        card.appendChild(iconRow);

        var nameEl = document.createElement('div');
        nameEl.textContent = pitch.name;
        nameEl.style.cssText = 'font-weight:700;font-size:0.9rem;margin-bottom:4px';
        card.appendChild(nameEl);

        var briefEl = document.createElement('div');
        briefEl.textContent = pitch.brief;
        briefEl.style.cssText = 'font-size:0.7rem;color:rgba(255,255,255,0.5)';
        card.appendChild(briefEl);

        var clickHandler = function () {
          self.selectedPitch = pitch.id;
          CricketGame.GameState.setData('pitchType', pitch.id);
          self._buildUI();
          if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
            CricketGame.AudioManager.play('ui_select');
          }
        };
        card.addEventListener('click', clickHandler);
        self._boundListeners.push({ el: card, event: 'click', fn: clickHandler });

        pitchGrid.appendChild(card);
      })(PITCH_TYPES[pi]);
    }
    pitchSection.appendChild(pitchGrid);

    // Pitch description area
    if (this.selectedPitch) {
      var selectedPitchData = null;
      for (var sp = 0; sp < PITCH_TYPES.length; sp++) {
        if (PITCH_TYPES[sp].id === this.selectedPitch) { selectedPitchData = PITCH_TYPES[sp]; break; }
      }
      if (selectedPitchData) {
        var pitchInfo = document.createElement('div');
        pitchInfo.style.cssText = [
          'margin-top:10px;padding:12px 16px;border-radius:8px',
          'background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08)'
        ].join(';');

        var pitchDesc = document.createElement('div');
        pitchDesc.textContent = selectedPitchData.desc;
        pitchDesc.style.cssText = 'font-size:0.85rem;color:rgba(255,255,255,0.7);line-height:1.5;margin-bottom:6px';
        pitchInfo.appendChild(pitchDesc);

        var pitchMod = document.createElement('div');
        pitchMod.textContent = selectedPitchData.modifiers;
        pitchMod.style.cssText = 'font-size:0.8rem;color:#FFD700;font-weight:700';
        pitchInfo.appendChild(pitchMod);

        pitchSection.appendChild(pitchInfo);
      }
    }
    content.appendChild(pitchSection);

    // ---- SECTION 3: WEATHER ----
    var weatherSection = document.createElement('div');
    weatherSection.appendChild(createSectionHeader('WEATHER'));

    var weatherGrid = document.createElement('div');
    weatherGrid.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:10px';

    for (var wi = 0; wi < WEATHER_OPTIONS.length; wi++) {
      (function (weather) {
        var isSelected = self.selectedWeather === weather.id;
        var card = document.createElement('div');
        card.style.cssText = [
          'padding:12px;border-radius:10px;cursor:pointer;text-align:center',
          'border:2px solid ' + (isSelected ? '#FFD700' : 'rgba(255,255,255,0.1)'),
          'background:' + (isSelected ? 'rgba(255,215,0,0.1)' : 'rgba(255,255,255,0.04)'),
          'transition:all 0.2s ease'
        ].join(';');
        if (isSelected) card.style.boxShadow = '0 0 15px rgba(255,215,0,0.15)';

        var iconEl = document.createElement('div');
        iconEl.textContent = weather.icon;
        iconEl.style.fontSize = '1.5rem';
        card.appendChild(iconEl);

        var nameEl = document.createElement('div');
        nameEl.textContent = weather.name;
        nameEl.style.cssText = 'font-size:0.8rem;font-weight:700;margin-top:4px';
        card.appendChild(nameEl);

        var clickHandler = function () {
          self.selectedWeather = weather.id;
          CricketGame.GameState.setData('weather', weather.id);
          self._buildUI();
          if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
            CricketGame.AudioManager.play('ui_select');
          }
        };
        card.addEventListener('click', clickHandler);
        self._boundListeners.push({ el: card, event: 'click', fn: clickHandler });

        weatherGrid.appendChild(card);
      })(WEATHER_OPTIONS[wi]);
    }
    weatherSection.appendChild(weatherGrid);

    // Weather effect description
    if (this.selectedWeather) {
      var selectedWeatherData = null;
      for (var sw = 0; sw < WEATHER_OPTIONS.length; sw++) {
        if (WEATHER_OPTIONS[sw].id === this.selectedWeather) { selectedWeatherData = WEATHER_OPTIONS[sw]; break; }
      }
      if (selectedWeatherData) {
        var weatherInfo = document.createElement('div');
        weatherInfo.style.cssText = [
          'margin-top:10px;padding:12px 16px;border-radius:8px',
          'background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08)',
          'font-size:0.85rem;color:rgba(255,255,255,0.7);line-height:1.5'
        ].join(';');
        weatherInfo.textContent = selectedWeatherData.desc;
        weatherSection.appendChild(weatherInfo);
      }
    }
    content.appendChild(weatherSection);

    // ---- SECTION 4: TOSS ----
    var tossSection = document.createElement('div');
    tossSection.appendChild(createSectionHeader('TOSS'));

    if (!this.tossResult) {
      // Coin element
      var coinContainer = document.createElement('div');
      coinContainer.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:16px';

      var coin = document.createElement('div');
      coin.style.cssText = [
        'width:100px;height:100px;border-radius:50%',
        'background:linear-gradient(135deg,#FFD700,#FFA000)',
        'display:flex;align-items:center;justify-content:center',
        'font-size:0.8rem;font-weight:700;color:#333;text-transform:uppercase',
        'box-shadow:0 4px 15px rgba(255,215,0,0.3)',
        'transition:transform 0.1s ease'
      ].join(';');
      coin.textContent = 'TOSS';
      this._coinEl = coin;
      coinContainer.appendChild(coin);

      var flipBtn = document.createElement('button');
      flipBtn.textContent = 'FLIP COIN';
      flipBtn.style.cssText = [
        'padding:12px 32px;border:2px solid #FFD700;border-radius:8px',
        'background:transparent;color:#FFD700;font-size:1rem',
        'font-weight:700;cursor:pointer;letter-spacing:0.08em',
        'transition:all 0.2s ease'
      ].join(';');

      var flipHandler = function () {
        self._animateToss();
      };
      flipBtn.addEventListener('click', flipHandler);
      self._boundListeners.push({ el: flipBtn, event: 'click', fn: flipHandler });
      coinContainer.appendChild(flipBtn);

      tossSection.appendChild(coinContainer);
    } else {
      // Show toss result
      var resultDiv = document.createElement('div');
      resultDiv.style.cssText = [
        'padding:20px;border-radius:10px;text-align:center',
        'background:rgba(255,215,0,0.08);border:1px solid rgba(255,215,0,0.2)'
      ].join(';');

      var resultText = document.createElement('div');
      resultText.textContent = this.tossResult.text;
      resultText.style.cssText = 'font-size:1.1rem;font-weight:700;color:#FFD700;margin-bottom:8px';
      resultDiv.appendChild(resultText);

      var choiceText = document.createElement('div');
      choiceText.textContent = this.tossResult.choice;
      choiceText.style.cssText = 'font-size:0.9rem;color:rgba(255,255,255,0.7)';
      resultDiv.appendChild(choiceText);

      tossSection.appendChild(resultDiv);
    }
    content.appendChild(tossSection);

    root.appendChild(content);

    // Bottom bar with Start Match
    var bottomBar = document.createElement('div');
    bottomBar.style.cssText = [
      'padding:1rem 1.5rem;border-top:1px solid rgba(255,255,255,0.08)',
      'display:flex;justify-content:flex-end'
    ].join(';');

    var allSelected = this.selectedFormat && this.selectedPitch && this.selectedWeather && this.tossResult;

    var startBtn = document.createElement('button');
    startBtn.textContent = 'START MATCH \u2192';
    startBtn.style.cssText = [
      'padding:14px 36px;border:1px solid rgba(255,215,0,0.4);border-radius:8px',
      'background:' + (allSelected ? 'rgba(255,215,0,0.2)' : 'rgba(255,215,0,0.05)'),
      'color:#FFD700;font-size:1.1rem;font-weight:700;cursor:pointer;letter-spacing:0.06em',
      'opacity:' + (allSelected ? '1' : '0.4'),
      'pointer-events:' + (allSelected ? 'auto' : 'none'),
      'transition:all 0.25s ease'
    ].join(';');

    var startHandler = function () {
      if (!allSelected) return;
      if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
        CricketGame.AudioManager.play('ui_select');
      }
      // Store toss info
      CricketGame.GameState.setData('tossWinner', self.tossResult.winner);
      CricketGame.GameState.setData('tossChoice', self.tossResult.batOrBowl);
      CricketGame.GameState.setData('battingFirst', self.tossResult.battingFirst);

      // Transition: MATCH_CONFIG -> TOSS -> PLAYING_XI
      // The FSM requires going through TOSS state
      CricketGame.GameState.transition(CricketGame.GameState.States.TOSS);
      // Immediately jump to PLAYING_XI since toss is already done
      setTimeout(function () {
        CricketGame.GameState.transition(CricketGame.GameState.States.PLAYING_XI);
      }, 50);
    };
    startBtn.addEventListener('click', startHandler);
    this._boundListeners.push({ el: startBtn, event: 'click', fn: startHandler });

    bottomBar.appendChild(startBtn);
    root.appendChild(bottomBar);
  };

  MatchConfigScreen.prototype._animateToss = function () {
    var self = this;
    if (this._tossAnimTimer) return;

    var playerTeamId = CricketGame.GameState.getData('playerTeam') || 'IND';
    var opponentTeamId = CricketGame.GameState.getData('opponentTeam') || 'AUS';
    var teams = CricketGame.Teams || {};
    var playerName = (teams[playerTeamId] && teams[playerTeamId].name) || playerTeamId;
    var opponentName = (teams[opponentTeamId] && teams[opponentTeamId].name) || opponentTeamId;

    var coin = this._coinEl;
    if (!coin) return;

    var count = 0;
    var maxFlips = 16;

    if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
      CricketGame.AudioManager.play('coin_flip');
    }

    this._tossAnimTimer = setInterval(function () {
      count++;
      var showPlayer = (count % 2 === 0);
      coin.textContent = showPlayer ? playerName : opponentName;
      coin.style.transform = 'rotateY(' + (count * 180) + 'deg)';

      if (count >= maxFlips) {
        clearInterval(self._tossAnimTimer);
        self._tossAnimTimer = null;

        // Determine winner
        var playerWon = Math.random() < 0.5;
        var winnerName = playerWon ? playerName : opponentName;
        var winnerId = playerWon ? playerTeamId : opponentTeamId;
        coin.textContent = winnerName;
        coin.style.transform = 'rotateY(0deg)';

        // Determine bat/bowl choice
        var batOrBowl;
        if (playerWon) {
          // For simplicity, player always chooses to bat when winning toss
          batOrBowl = 'bat';
        } else {
          // AI decides based on conditions
          var pitch = self.selectedPitch || 'balanced';
          var bowlingPitches = ['green', 'damp', 'deteriorating'];
          batOrBowl = (bowlingPitches.indexOf(pitch) !== -1) ? 'bowl' : 'bat';
        }

        var battingFirst = (batOrBowl === 'bat') ? winnerId : (winnerId === playerTeamId ? opponentTeamId : playerTeamId);

        self.tossResult = {
          winner: winnerId,
          winnerName: winnerName,
          batOrBowl: batOrBowl,
          battingFirst: battingFirst,
          text: winnerName + ' won the toss',
          choice: winnerName + ' chose to ' + batOrBowl + ' first'
        };

        // Rebuild UI to show result
        setTimeout(function () {
          self._buildUI();
        }, 300);
      }
    }, 100);
  };

  MatchConfigScreen.prototype.unmount = function () {
    if (this._tossAnimTimer) {
      clearInterval(this._tossAnimTimer);
      this._tossAnimTimer = null;
    }
    for (var i = 0; i < this._boundListeners.length; i++) {
      var l = this._boundListeners[i];
      l.el.removeEventListener(l.event, l.fn);
    }
    this._boundListeners = [];
    this._coinEl = null;
    this._tossResultEl = null;

    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.root = null;
    this.container = null;
  };

  MatchConfigScreen.prototype.update = function (dt) {};

  MatchConfigScreen.prototype.resize = function (w, h) {
    if (!this.root) return;
    var pitchGrid = this.root.querySelectorAll('[style*="grid-template-columns: repeat(3"]');
    // Handled by CSS within cards
  };

  return MatchConfigScreen;
})();
