/**
 * CricketGame.StadiumSelectScreen
 * Stadium selection with a scrollable 3-column grid of stadium cards.
 * Each card shows gradient background, name, city, capacity, pitch bias,
 * and characteristics. Expanded preview for selected stadium.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.StadiumSelectScreen = (function () {

  // Fallback stadium data used when CricketGame.Stadiums is not loaded
  var DEFAULT_STADIUMS = {
    lords:            { id: 'lords',            name: "Lord's",                   city: 'London, England',        capacity: 30000, pitchBias: 'Balanced',    palette: ['#2c5f2d','#97bc62'],   tags: ['Historic','Swing'],           description: "The Home of Cricket. Known for variable conditions and swing bowling assistance.", modifiers: { swing: 1.2, pace: 1.1 } },
    the_oval:         { id: 'the_oval',         name: 'The Oval',                 city: 'London, England',        capacity: 25500, pitchBias: 'Batting',     palette: ['#4a6741','#c9b037'],   tags: ['Batting-friendly','True Bounce'], description: "Traditionally a batting paradise with true bounce and even carry.", modifiers: { batting: 1.15 } },
    headingley:       { id: 'headingley',       name: 'Headingley',               city: 'Leeds, England',         capacity: 18350, pitchBias: 'Bowling',     palette: ['#2d572c','#83a78f'],   tags: ['Seam','Overcast'],            description: "Green-top pitch offering seam and swing movement in overcast conditions.", modifiers: { seam: 1.3, swing: 1.2 } },
    trent_bridge:     { id: 'trent_bridge',     name: 'Trent Bridge',             city: 'Nottingham, England',    capacity: 17500, pitchBias: 'Bowling',     palette: ['#3e6b48','#b6c199'],   tags: ['Swing','Pace'],               description: "A pace bowler's dream with consistent swing and seam movement.", modifiers: { pace: 1.2, swing: 1.3 } },
    old_trafford:     { id: 'old_trafford',     name: 'Old Trafford',             city: 'Manchester, England',    capacity: 26000, pitchBias: 'Balanced',    palette: ['#1e3d59','#f5f0e1'],   tags: ['Spin-friendly','Variable'],   description: "The pitch tends to deteriorate offering turn for spinners as the match progresses.", modifiers: { spin: 1.2 } },
    mcg:              { id: 'mcg',              name: 'MCG',                      city: 'Melbourne, Australia',   capacity: 100024,pitchBias: 'Batting',     palette: ['#003831','#c8a951'],   tags: ['Big Ground','Pace','Bounce'], description: "The colosseum of cricket. Huge boundaries reward stroke play but offer pace and bounce.", modifiers: { batting: 1.1, pace: 1.1, boundaries: 0.9 } },
    scg:              { id: 'scg',              name: 'SCG',                      city: 'Sydney, Australia',      capacity: 48000, pitchBias: 'Spin',        palette: ['#0d3b66','#faf0ca'],   tags: ['Spin','Deteriorating'],       description: "Renowned for its turn and bounce for spinners, especially on days 4-5.", modifiers: { spin: 1.35 } },
    gabba:            { id: 'gabba',            name: 'The Gabba',                city: 'Brisbane, Australia',    capacity: 42000, pitchBias: 'Pace',        palette: ['#006d5b','#fdc500'],   tags: ['Pace','Extra Bounce','Fast'], description: "Extra bounce and pace make this a fast bowler's fortress.", modifiers: { pace: 1.3, bounce: 1.3 } },
    adelaide_oval:    { id: 'adelaide_oval',    name: 'Adelaide Oval',            city: 'Adelaide, Australia',    capacity: 53583, pitchBias: 'Batting',     palette: ['#1d3557','#e63946'],   tags: ['Day-Night','Batting','Scenic'],description: "A picturesque ground known for flat batting tracks and pink-ball Tests.", modifiers: { batting: 1.2 } },
    eden_gardens:     { id: 'eden_gardens',     name: 'Eden Gardens',             city: 'Kolkata, India',         capacity: 68000, pitchBias: 'Spin',        palette: ['#1a0533','#ff6b35'],   tags: ['Spin','Atmosphere','Historic'], description: "The amphitheatre of Indian cricket. Offers prodigious turn for spinners.", modifiers: { spin: 1.3, atmosphere: 1.3 } },
    wankhede:         { id: 'wankhede',         name: 'Wankhede Stadium',         city: 'Mumbai, India',          capacity: 33108, pitchBias: 'Batting',     palette: ['#0b2545','#13a89e'],   tags: ['Batting','Sea Breeze','Dew'], description: "A batting paradise with late dew making conditions favorable for chasing.", modifiers: { batting: 1.15, dew: 1.2 } },
    chinnaswamy:      { id: 'chinnaswamy',      name: 'M. Chinnaswamy Stadium',   city: 'Bangalore, India',       capacity: 40000, pitchBias: 'Batting',     palette: ['#540b0e','#ffd166'],   tags: ['High Scoring','Small Ground','Altitude'], description: "Small boundaries and altitude make this the highest-scoring venue in India.", modifiers: { batting: 1.3, boundaries: 1.2 } },
    wanderers:        { id: 'wanderers',        name: 'The Wanderers',            city: 'Johannesburg, SA',       capacity: 34000, pitchBias: 'Pace',        palette: ['#073b3a','#ffd700'],   tags: ['Pace','Bounce','Altitude'],   description: "The Bullring. Altitude-assisted pace and bounce create lively conditions.", modifiers: { pace: 1.3, bounce: 1.2 } },
    centurion:        { id: 'centurion',        name: 'SuperSport Park',          city: 'Centurion, SA',          capacity: 22000, pitchBias: 'Pace',        palette: ['#264653','#2a9d8f'],   tags: ['Pace','Grass Cover'],         description: "Known for its green top offering lavish seam movement.", modifiers: { pace: 1.25, seam: 1.3 } },
    galle:            { id: 'galle',            name: 'Galle International',      city: 'Galle, Sri Lanka',       capacity: 35000, pitchBias: 'Spin',        palette: ['#5f0f40','#fb8b24'],   tags: ['Spin','Coastal','Crumbling'], description: "A spinner's paradise near the coast. The pitch crumbles as the match progresses.", modifiers: { spin: 1.4 } },
    sabina_park:      { id: 'sabina_park',      name: 'Sabina Park',              city: 'Kingston, Jamaica',      capacity: 20000, pitchBias: 'Pace',        palette: ['#006400','#ffaa00'],   tags: ['Pace','Bounce','Caribbean'], description: "Fearsome pace and bounce on a Caribbean classic track.", modifiers: { pace: 1.3, bounce: 1.25 } },
    kensington_oval:  { id: 'kensington_oval',  name: 'Kensington Oval',          city: 'Bridgetown, Barbados',   capacity: 28000, pitchBias: 'Balanced',    palette: ['#004e64','#25a18e'],   tags: ['Balanced','Caribbean'],       description: "One of the more balanced Caribbean venues with something for everyone.", modifiers: {} },
    hagley_oval:      { id: 'hagley_oval',      name: 'Hagley Oval',              city: 'Christchurch, NZ',       capacity: 18000, pitchBias: 'Bowling',     palette: ['#2d6a4f','#d4a373'],   tags: ['Swing','Green Top','Scenic'], description: "Scenic ground offering swing and seam in ideal bowling conditions.", modifiers: { swing: 1.3, seam: 1.2 } },
    basin_reserve:    { id: 'basin_reserve',    name: 'Basin Reserve',            city: 'Wellington, NZ',         capacity: 11600, pitchBias: 'Bowling',     palette: ['#344e41','#a3b18a'],   tags: ['Wind','Swing','Test Only'],   description: "Famous for swirling winds that assist swing bowlers tremendously.", modifiers: { swing: 1.35 } },
    national_stadium: { id: 'national_stadium', name: 'National Stadium',         city: 'Karachi, Pakistan',      capacity: 34228, pitchBias: 'Batting',     palette: ['#01411c','#f1faee'],   tags: ['Flat','Batting','Spin Late'], description: "Traditionally flat but offers turn as the surface ages.", modifiers: { batting: 1.15, spin: 1.1 } },
    dubai_international:{ id: 'dubai_international', name: 'Dubai International', city: 'Dubai, UAE',             capacity: 25000, pitchBias: 'Spin',        palette: ['#c9a227','#1a1a2e'],   tags: ['Spin','Low Bounce','Neutral'], description: "Slow, low-bouncing surface that favors spin bowling.", modifiers: { spin: 1.3, bounce: 0.8 } },
    sharjah:          { id: 'sharjah',          name: 'Sharjah Cricket Stadium',  city: 'Sharjah, UAE',           capacity: 27000, pitchBias: 'Batting',     palette: ['#daa520','#2f4f4f'],   tags: ['Batting','Desert','Historic'], description: "Desert classic known for high-scoring ODIs and flat surfaces.", modifiers: { batting: 1.2 } }
  };

  function StadiumSelectScreen() {
    this.container = null;
    this.root = null;
    this.selectedStadiumId = null;
    this._boundListeners = [];
    this._previewPanel = null;
    this._continueBtn = null;
  }

  function getStadiums() {
    return CricketGame.Stadiums || DEFAULT_STADIUMS;
  }

  StadiumSelectScreen.prototype.mount = function (container) {
    this.container = container;
    this.selectedStadiumId = null;
    var self = this;

    var root = document.createElement('div');
    root.className = 'stadium-select-screen';
    root.style.cssText = [
      'position:absolute;top:0;left:0;width:100%;height:100%',
      'display:flex;flex-direction:column',
      'background:linear-gradient(180deg,#0a0e27,#1a1a2e)',
      'font-family:"Segoe UI",Arial,sans-serif;color:#fff;overflow:hidden'
    ].join(';');
    this.root = root;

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
      CricketGame.GameState.transition(CricketGame.GameState.States.TEAM_SELECT);
    };
    backBtn.addEventListener('click', backHandler);
    this._boundListeners.push({ el: backBtn, event: 'click', fn: backHandler });
    header.appendChild(backBtn);

    var title = document.createElement('h2');
    title.textContent = 'SELECT STADIUM';
    title.style.cssText = 'margin:0;font-size:1.4rem;letter-spacing:0.08em;color:#FFD700';
    header.appendChild(title);
    root.appendChild(header);

    // Main content
    var mainArea = document.createElement('div');
    mainArea.style.cssText = 'flex:1;display:flex;overflow:hidden;padding:1rem';

    // Grid area (scrollable)
    var gridWrap = document.createElement('div');
    gridWrap.style.cssText = 'flex:1;overflow-y:auto;padding-right:1rem';

    var grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:12px';

    var stadiums = getStadiums();
    var stadiumIds = Object.keys(stadiums);

    for (var i = 0; i < stadiumIds.length; i++) {
      (function (sId) {
        var stadium = stadiums[sId];
        if (!stadium) return;

        var card = document.createElement('div');
        card.setAttribute('data-stadium-id', sId);

        var paletteColors = stadium.palette || ['#333', '#555'];
        var gradStr = Array.isArray(paletteColors)
          ? 'linear-gradient(135deg,' + paletteColors[0] + ',' + paletteColors[1] + ')'
          : 'linear-gradient(135deg,#333,#555)';

        card.style.cssText = [
          'padding:16px;border-radius:10px;cursor:pointer',
          'background:' + gradStr,
          'border:2px solid rgba(255,255,255,0.08)',
          'transition:all 0.25s ease;position:relative;overflow:hidden',
          'min-height:130px'
        ].join(';');

        // Overlay for readability
        var overlay = document.createElement('div');
        overlay.style.cssText = 'position:absolute;inset:0;background:rgba(0,0,0,0.45);border-radius:8px';
        card.appendChild(overlay);

        // Content
        var contentDiv = document.createElement('div');
        contentDiv.style.cssText = 'position:relative;z-index:1';

        var nameEl = document.createElement('div');
        nameEl.textContent = stadium.name;
        nameEl.style.cssText = 'font-weight:700;font-size:1rem;margin-bottom:4px';
        contentDiv.appendChild(nameEl);

        var cityEl = document.createElement('div');
        cityEl.textContent = stadium.city || '';
        cityEl.style.cssText = 'font-size:0.8rem;color:rgba(255,255,255,0.6);margin-bottom:6px';
        contentDiv.appendChild(cityEl);

        var capEl = document.createElement('div');
        capEl.textContent = 'Capacity: ' + (stadium.capacity ? stadium.capacity.toLocaleString() : 'N/A');
        capEl.style.cssText = 'font-size:0.75rem;color:rgba(255,255,255,0.5);margin-bottom:8px';
        contentDiv.appendChild(capEl);

        // Pitch bias badge
        if (stadium.pitchBias) {
          var biasColors = {
            Batting: '#4fc3f7', Bowling: '#ef5350', Spin: '#ce93d8',
            Pace: '#ff8a65', Balanced: '#81c784'
          };
          var badge = document.createElement('span');
          badge.textContent = stadium.pitchBias;
          badge.style.cssText = [
            'display:inline-block;padding:3px 10px;border-radius:12px',
            'font-size:0.7rem;font-weight:700;letter-spacing:0.05em',
            'background:' + (biasColors[stadium.pitchBias] || '#888'),
            'color:#000;margin-bottom:8px'
          ].join(';');
          contentDiv.appendChild(badge);
        }

        // Tags
        if (stadium.tags && stadium.tags.length > 0) {
          var tagsRow = document.createElement('div');
          tagsRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px';
          for (var t = 0; t < stadium.tags.length; t++) {
            var tag = document.createElement('span');
            tag.textContent = stadium.tags[t];
            tag.style.cssText = [
              'padding:2px 8px;border-radius:8px;font-size:0.65rem',
              'background:rgba(255,255,255,0.12);color:rgba(255,255,255,0.7)'
            ].join(';');
            tagsRow.appendChild(tag);
          }
          contentDiv.appendChild(tagsRow);
        }

        card.appendChild(contentDiv);

        // Events
        var hoverHandler = function () {
          if (self.selectedStadiumId !== sId) {
            card.style.borderColor = 'rgba(255,215,0,0.4)';
            card.style.transform = 'translateY(-2px)';
          }
        };
        var leaveHandler = function () {
          if (self.selectedStadiumId !== sId) {
            card.style.borderColor = 'rgba(255,255,255,0.08)';
            card.style.transform = 'none';
          }
        };
        var clickHandler = function () {
          if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
            CricketGame.AudioManager.play('ui_select');
          }
          self.selectedStadiumId = sId;
          self._highlightSelected(grid);
          self._updatePreview();
        };

        card.addEventListener('mouseenter', hoverHandler);
        card.addEventListener('mouseleave', leaveHandler);
        card.addEventListener('click', clickHandler);
        self._boundListeners.push(
          { el: card, event: 'mouseenter', fn: hoverHandler },
          { el: card, event: 'mouseleave', fn: leaveHandler },
          { el: card, event: 'click', fn: clickHandler }
        );

        grid.appendChild(card);
      })(stadiumIds[i]);
    }

    gridWrap.appendChild(grid);
    mainArea.appendChild(gridWrap);

    // Preview panel
    var preview = document.createElement('div');
    preview.className = 'stadium-preview-panel';
    preview.style.cssText = [
      'width:300px;min-width:300px;padding:1.5rem;border-radius:12px',
      'background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08)',
      'display:flex;flex-direction:column;gap:10px;overflow-y:auto'
    ].join(';');

    var placeholder = document.createElement('div');
    placeholder.textContent = 'Select a stadium to see details';
    placeholder.style.cssText = 'color:rgba(255,255,255,0.3);text-align:center;margin-top:3rem;font-size:0.95rem';
    preview.appendChild(placeholder);
    this._previewPanel = preview;
    mainArea.appendChild(preview);

    root.appendChild(mainArea);

    // Bottom bar
    var bottomBar = document.createElement('div');
    bottomBar.style.cssText = [
      'padding:1rem 1.5rem;border-top:1px solid rgba(255,255,255,0.08)',
      'display:flex;justify-content:flex-end'
    ].join(';');

    var continueBtn = document.createElement('button');
    continueBtn.textContent = 'CONTINUE \u2192';
    continueBtn.style.cssText = [
      'padding:12px 32px;border:1px solid rgba(255,215,0,0.4);border-radius:8px',
      'background:rgba(255,215,0,0.1);color:#FFD700;font-size:1rem',
      'font-weight:700;cursor:pointer;letter-spacing:0.06em',
      'opacity:0.4;pointer-events:none;transition:all 0.25s ease'
    ].join(';');
    this._continueBtn = continueBtn;

    var continueHandler = function () {
      if (!self.selectedStadiumId) return;
      CricketGame.GameState.setData('stadium', self.selectedStadiumId);
      CricketGame.GameState.transition(CricketGame.GameState.States.MATCH_CONFIG);
    };
    continueBtn.addEventListener('click', continueHandler);
    this._boundListeners.push({ el: continueBtn, event: 'click', fn: continueHandler });
    bottomBar.appendChild(continueBtn);
    root.appendChild(bottomBar);

    container.appendChild(root);
  };

  StadiumSelectScreen.prototype._highlightSelected = function (grid) {
    var cards = grid.children;
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.getAttribute('data-stadium-id') === this.selectedStadiumId) {
        card.style.borderColor = '#FFD700';
        card.style.boxShadow = '0 0 20px rgba(255,215,0,0.2)';
        card.style.transform = 'translateY(-2px)';
      } else {
        card.style.borderColor = 'rgba(255,255,255,0.08)';
        card.style.boxShadow = 'none';
        card.style.transform = 'none';
      }
    }
    if (this._continueBtn) {
      this._continueBtn.style.opacity = '1';
      this._continueBtn.style.pointerEvents = 'auto';
    }
  };

  StadiumSelectScreen.prototype._updatePreview = function () {
    var panel = this._previewPanel;
    if (!panel || !this.selectedStadiumId) return;
    var stadiums = getStadiums();
    var stadium = stadiums[this.selectedStadiumId];
    if (!stadium) return;

    while (panel.firstChild) panel.removeChild(panel.firstChild);

    var nameEl = document.createElement('h3');
    nameEl.textContent = stadium.name;
    nameEl.style.cssText = 'margin:0;font-size:1.3rem;color:#FFD700';
    panel.appendChild(nameEl);

    var cityEl = document.createElement('div');
    cityEl.textContent = stadium.city || '';
    cityEl.style.cssText = 'font-size:0.9rem;color:rgba(255,255,255,0.6)';
    panel.appendChild(cityEl);

    var divider = document.createElement('div');
    divider.style.cssText = 'height:1px;background:rgba(255,255,255,0.1);margin:8px 0';
    panel.appendChild(divider);

    if (stadium.description) {
      var descEl = document.createElement('p');
      descEl.textContent = stadium.description;
      descEl.style.cssText = 'font-size:0.85rem;color:rgba(255,255,255,0.7);line-height:1.5;margin:0';
      panel.appendChild(descEl);
    }

    // Modifiers
    if (stadium.modifiers) {
      var modHeader = document.createElement('div');
      modHeader.textContent = 'PITCH MODIFIERS';
      modHeader.style.cssText = 'font-size:0.7rem;color:rgba(255,255,255,0.4);letter-spacing:0.1em;margin-top:8px';
      panel.appendChild(modHeader);

      var modKeys = Object.keys(stadium.modifiers);
      for (var m = 0; m < modKeys.length; m++) {
        var modRow = document.createElement('div');
        modRow.style.cssText = 'display:flex;justify-content:space-between;font-size:0.85rem;padding:2px 0';

        var modLabel = document.createElement('span');
        modLabel.textContent = modKeys[m].charAt(0).toUpperCase() + modKeys[m].slice(1);
        modLabel.style.cssText = 'color:rgba(255,255,255,0.7)';
        modRow.appendChild(modLabel);

        var modVal = document.createElement('span');
        var pct = Math.round((stadium.modifiers[modKeys[m]] - 1) * 100);
        modVal.textContent = (pct >= 0 ? '+' : '') + pct + '%';
        modVal.style.cssText = 'color:' + (pct >= 0 ? '#66bb6a' : '#ef5350') + ';font-weight:700';
        modRow.appendChild(modVal);

        panel.appendChild(modRow);
      }
    }
  };

  StadiumSelectScreen.prototype.unmount = function () {
    for (var i = 0; i < this._boundListeners.length; i++) {
      var l = this._boundListeners[i];
      l.el.removeEventListener(l.event, l.fn);
    }
    this._boundListeners = [];
    this._previewPanel = null;
    this._continueBtn = null;
    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.root = null;
    this.container = null;
  };

  StadiumSelectScreen.prototype.update = function (dt) {};

  StadiumSelectScreen.prototype.resize = function (w, h) {
    if (!this.root) return;
    var grid = this.root.querySelector('[style*="grid-template-columns"]');
    if (grid) {
      grid.style.gridTemplateColumns = (w < 700) ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)';
    }
    if (this._previewPanel) {
      this._previewPanel.style.display = (w < 700) ? 'none' : 'flex';
    }
  };

  return StadiumSelectScreen;
})();
