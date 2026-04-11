/**
 * CricketGame.TeamSelectScreen
 * Two-phase team selection: pick your team, then pick the opponent.
 * Displays a 4x3 grid of team cards with preview panel.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.TeamSelectScreen = (function () {

  function TeamSelectScreen() {
    this.container = null;
    this.root = null;
    this.phase = 'player'; // 'player' or 'opponent'
    this.selectedTeamId = null;
    this.playerTeamId = null;
    this._boundListeners = [];
  }

  /**
   * Generate star rating string from a 0-1 strength value.
   */
  function starsFromRating(val) {
    var out = Math.round(val * 5);
    var str = '';
    for (var i = 0; i < 5; i++) {
      str += (i < out) ? '\u2605' : '\u2606';
    }
    return str;
  }

  /**
   * Create a colored stat bar.
   */
  function createStatBar(label, value, color) {
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:6px';

    var lbl = document.createElement('span');
    lbl.textContent = label;
    lbl.style.cssText = 'font-size:0.8rem;color:rgba(255,255,255,0.7);min-width:70px';
    row.appendChild(lbl);

    var barBg = document.createElement('div');
    barBg.style.cssText = 'flex:1;height:8px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden';

    var barFill = document.createElement('div');
    barFill.style.cssText = [
      'height:100%;border-radius:4px',
      'background:' + color,
      'width:' + (value * 100) + '%',
      'transition:width 0.5s ease'
    ].join(';');
    barBg.appendChild(barFill);
    row.appendChild(barBg);

    var valText = document.createElement('span');
    valText.textContent = Math.round(value * 100);
    valText.style.cssText = 'font-size:0.8rem;color:rgba(255,255,255,0.6);min-width:28px;text-align:right';
    row.appendChild(valText);

    return row;
  }

  TeamSelectScreen.prototype.mount = function (container) {
    this.container = container;
    this.phase = 'player';
    this.selectedTeamId = null;
    this.playerTeamId = CricketGame.GameState.getData('playerTeam') || null;

    var root = document.createElement('div');
    root.className = 'team-select-screen';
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

  TeamSelectScreen.prototype._buildUI = function () {
    var self = this;
    var root = this.root;

    // Clear root
    while (root.firstChild) root.removeChild(root.firstChild);
    this._boundListeners = [];

    // Header bar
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
      if (self.phase === 'opponent') {
        self.phase = 'player';
        self.selectedTeamId = null;
        self._buildUI();
      } else {
        CricketGame.GameState.transition(CricketGame.GameState.States.MAIN_MENU);
      }
    };
    backBtn.addEventListener('click', backHandler);
    this._boundListeners.push({ el: backBtn, event: 'click', fn: backHandler });
    header.appendChild(backBtn);

    var title = document.createElement('h2');
    title.textContent = (this.phase === 'player') ? 'SELECT YOUR TEAM' : 'SELECT OPPONENT';
    title.style.cssText = 'margin:0;font-size:1.4rem;letter-spacing:0.08em;color:#FFD700';
    header.appendChild(title);

    root.appendChild(header);

    // Main content area
    var mainArea = document.createElement('div');
    mainArea.style.cssText = [
      'flex:1;display:flex;overflow:hidden;padding:1rem'
    ].join(';');

    // Grid area
    var gridWrap = document.createElement('div');
    gridWrap.style.cssText = [
      'flex:1;overflow-y:auto;padding-right:1rem'
    ].join(';');

    var grid = document.createElement('div');
    grid.style.cssText = [
      'display:grid;grid-template-columns:repeat(4,1fr);gap:12px'
    ].join(';');

    var teams = CricketGame.Teams || {};
    var teamIds = Object.keys(teams);

    for (var i = 0; i < teamIds.length; i++) {
      (function (teamId) {
        var team = teams[teamId];
        if (!team) return;

        // Skip player's team in opponent phase
        if (self.phase === 'opponent' && teamId === self.playerTeamId) return;

        var card = document.createElement('div');
        card.setAttribute('data-team-id', teamId);
        card.style.cssText = [
          'padding:16px;border-radius:10px;cursor:pointer',
          'background:rgba(255,255,255,0.05)',
          'border:2px solid rgba(255,255,255,0.08)',
          'text-align:center;transition:all 0.25s ease',
          'display:flex;flex-direction:column;align-items:center;gap:6px'
        ].join(';');

        var flag = document.createElement('div');
        flag.textContent = team.flag || '';
        flag.style.cssText = 'font-size:2.2rem;line-height:1';
        card.appendChild(flag);

        var name = document.createElement('div');
        name.textContent = team.shortName || teamId;
        name.style.cssText = 'font-weight:700;font-size:1rem;letter-spacing:0.05em';
        card.appendChild(name);

        var stars = document.createElement('div');
        stars.textContent = starsFromRating(team.overallStrength || 0);
        stars.style.cssText = 'font-size:0.85rem;color:#FFD700';
        card.appendChild(stars);

        // Hover
        var hoverHandler = function () {
          if (self.selectedTeamId !== teamId) {
            card.style.borderColor = 'rgba(255,215,0,0.3)';
            card.style.background = 'rgba(255,255,255,0.08)';
          }
          if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
            CricketGame.AudioManager.play('ui_hover');
          }
        };
        var leaveHandler = function () {
          if (self.selectedTeamId !== teamId) {
            card.style.borderColor = 'rgba(255,255,255,0.08)';
            card.style.background = 'rgba(255,255,255,0.05)';
          }
        };
        var clickHandler = function () {
          if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
            CricketGame.AudioManager.play('ui_select');
          }
          self.selectedTeamId = teamId;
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
      })(teamIds[i]);
    }

    gridWrap.appendChild(grid);
    mainArea.appendChild(gridWrap);

    // Preview panel (right side)
    var preview = document.createElement('div');
    preview.className = 'team-preview-panel';
    preview.style.cssText = [
      'width:280px;min-width:280px;padding:1.5rem;border-radius:12px',
      'background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08)',
      'display:flex;flex-direction:column;gap:12px',
      'transition:opacity 0.3s ease'
    ].join(';');

    var previewPlaceholder = document.createElement('div');
    previewPlaceholder.textContent = 'Select a team to see details';
    previewPlaceholder.style.cssText = 'color:rgba(255,255,255,0.3);text-align:center;margin-top:3rem;font-size:0.95rem';
    preview.appendChild(previewPlaceholder);

    this._previewPanel = preview;
    mainArea.appendChild(preview);

    root.appendChild(mainArea);

    // Bottom bar with Continue button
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
      if (!self.selectedTeamId) return;
      if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
        CricketGame.AudioManager.play('ui_select');
      }

      if (self.phase === 'player') {
        self.playerTeamId = self.selectedTeamId;
        CricketGame.GameState.setData('playerTeam', self.playerTeamId);
        self.phase = 'opponent';
        self.selectedTeamId = null;
        self._buildUI();
      } else {
        CricketGame.GameState.setData('opponentTeam', self.selectedTeamId);
        CricketGame.GameState.transition(CricketGame.GameState.States.STADIUM_SELECT);
      }
    };
    continueBtn.addEventListener('click', continueHandler);
    this._boundListeners.push({ el: continueBtn, event: 'click', fn: continueHandler });

    bottomBar.appendChild(continueBtn);
    root.appendChild(bottomBar);
  };

  TeamSelectScreen.prototype._highlightSelected = function (grid) {
    var cards = grid.children;
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.getAttribute('data-team-id') === this.selectedTeamId) {
        card.style.borderColor = '#FFD700';
        card.style.background = 'rgba(255,215,0,0.1)';
        card.style.boxShadow = '0 0 20px rgba(255,215,0,0.15)';
      } else {
        card.style.borderColor = 'rgba(255,255,255,0.08)';
        card.style.background = 'rgba(255,255,255,0.05)';
        card.style.boxShadow = 'none';
      }
    }

    // Enable continue button
    if (this._continueBtn) {
      this._continueBtn.style.opacity = '1';
      this._continueBtn.style.pointerEvents = 'auto';
    }
  };

  TeamSelectScreen.prototype._updatePreview = function () {
    var panel = this._previewPanel;
    if (!panel || !this.selectedTeamId) return;

    var teams = CricketGame.Teams || {};
    var team = teams[this.selectedTeamId];
    if (!team) return;

    // Clear panel
    while (panel.firstChild) panel.removeChild(panel.firstChild);

    // Flag + name
    var flagEl = document.createElement('div');
    flagEl.textContent = team.flag || '';
    flagEl.style.cssText = 'font-size:3rem;text-align:center';
    panel.appendChild(flagEl);

    var nameEl = document.createElement('h3');
    nameEl.textContent = team.name || team.shortName;
    nameEl.style.cssText = 'margin:0;text-align:center;font-size:1.3rem;letter-spacing:0.06em';
    panel.appendChild(nameEl);

    // Divider
    var divider = document.createElement('div');
    divider.style.cssText = 'height:1px;background:rgba(255,255,255,0.1);margin:8px 0';
    panel.appendChild(divider);

    // Stat bars
    panel.appendChild(createStatBar('Batting', team.battingStrength || 0, '#4fc3f7'));
    panel.appendChild(createStatBar('Bowling', team.bowlingStrength || 0, '#ef5350'));
    panel.appendChild(createStatBar('Fielding', team.fieldingStrength || 0, '#66bb6a'));

    // Overall rating
    var overallRow = document.createElement('div');
    overallRow.style.cssText = 'text-align:center;margin-top:8px';
    var overallLabel = document.createElement('div');
    overallLabel.textContent = 'OVERALL';
    overallLabel.style.cssText = 'font-size:0.7rem;color:rgba(255,255,255,0.5);letter-spacing:0.1em';
    overallRow.appendChild(overallLabel);
    var overallVal = document.createElement('div');
    overallVal.textContent = Math.round((team.overallStrength || 0) * 100);
    overallVal.style.cssText = 'font-size:2rem;font-weight:700;color:#FFD700';
    overallRow.appendChild(overallVal);
    panel.appendChild(overallRow);

    // Top players placeholder
    var topPlayersHeader = document.createElement('div');
    topPlayersHeader.textContent = 'TOP PLAYERS';
    topPlayersHeader.style.cssText = 'font-size:0.75rem;color:rgba(255,255,255,0.5);letter-spacing:0.1em;margin-top:8px';
    panel.appendChild(topPlayersHeader);

    // Use CricketGame.Players if available, otherwise show placeholder names
    var players = CricketGame.Players || {};
    var teamPlayers = [];
    var playerKeys = Object.keys(players);
    for (var i = 0; i < playerKeys.length; i++) {
      var pl = players[playerKeys[i]];
      if (pl && pl.team === this.selectedTeamId) {
        teamPlayers.push(pl);
      }
    }
    // Sort by overall rating if available, take top 3
    teamPlayers.sort(function (a, b) {
      return (b.overallRating || b.battingRating || 0) - (a.overallRating || a.battingRating || 0);
    });
    var topN = teamPlayers.slice(0, 3);

    if (topN.length > 0) {
      for (var j = 0; j < topN.length; j++) {
        var pRow = document.createElement('div');
        pRow.textContent = topN[j].name || topN[j].shortName || 'Player ' + (j + 1);
        pRow.style.cssText = 'font-size:0.85rem;color:rgba(255,255,255,0.7);padding:2px 0';
        panel.appendChild(pRow);
      }
    } else {
      var placeholder = document.createElement('div');
      placeholder.textContent = 'Player data loading...';
      placeholder.style.cssText = 'font-size:0.85rem;color:rgba(255,255,255,0.3);font-style:italic';
      panel.appendChild(placeholder);
    }
  };

  TeamSelectScreen.prototype.unmount = function () {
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

  TeamSelectScreen.prototype.update = function (dt) {
    // No continuous updates needed
  };

  TeamSelectScreen.prototype.resize = function (w, h) {
    if (!this.root) return;
    // Switch to stacked layout on narrow screens
    var grid = this.root.querySelector('[style*="grid-template-columns"]');
    if (grid) {
      grid.style.gridTemplateColumns = (w < 700) ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)';
    }
    if (this._previewPanel) {
      if (w < 700) {
        this._previewPanel.style.display = 'none';
      } else {
        this._previewPanel.style.display = 'flex';
      }
    }
  };

  return TeamSelectScreen;
})();
