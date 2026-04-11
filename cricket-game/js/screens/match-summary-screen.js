/**
 * CricketGame.MatchSummaryScreen
 * Full post-match scorecard with batting/bowling tables, innings tabs,
 * man of the match card, and play again / rematch buttons.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.MatchSummaryScreen = (function () {

  function MatchSummaryScreen() {
    this.container = null;
    this.root = null;
    this._boundListeners = [];
    this._selectedInnings = 0; // 0 = first innings, 1 = second innings
    this._matchData = null;
    this._scorecardContainer = null;
  }

  /**
   * Format strike rate to one decimal.
   */
  function formatSR(sr) {
    if (!sr && sr !== 0) return '0.00';
    return sr.toFixed(2);
  }

  /**
   * Format economy to two decimals.
   */
  function formatEcon(econ) {
    if (!econ && econ !== 0) return '0.00';
    return econ.toFixed(2);
  }

  /**
   * Format overs from balls count: e.g. 24 balls = "4.0", 25 balls = "4.1"
   */
  function formatOversFromBalls(balls) {
    var completedOvers = Math.floor(balls / 6);
    var remaining = balls % 6;
    return completedOvers + '.' + remaining;
  }

  /**
   * Format dismissal text for how-out column.
   */
  function formatHowOut(batStats) {
    if (!batStats.isOut) return 'not out';
    var d = batStats.howOut || 'bowled';
    // Capitalize first letter
    return d.charAt(0).toUpperCase() + d.slice(1).replace(/_/g, ' ');
  }

  /**
   * Get short display name.
   */
  function shortName(name) {
    if (!name) return 'Unknown';
    var parts = name.split(' ');
    if (parts.length <= 1) return name;
    return parts[0].charAt(0) + '. ' + parts.slice(1).join(' ');
  }

  /**
   * Create a text element with specified tag, text, and style.
   */
  function createEl(tag, text, style) {
    var el = document.createElement(tag);
    if (text !== undefined && text !== null) el.textContent = text;
    if (style) el.style.cssText = style;
    return el;
  }

  MatchSummaryScreen.prototype.mount = function (container) {
    this.container = container;
    this._boundListeners = [];
    this._selectedInnings = 0;

    // Read match data
    var matchState = CricketGame.GameState.getData('matchState') || {};
    var matchResult = matchState.matchResult || CricketGame.GameState.getData('matchResult') || {};
    this._matchData = {
      innings: matchState.innings || [],
      result: matchResult,
      format: matchState.format || 'T20',
      totalOvers: matchState.totalOvers || 20
    };

    this._injectStyles();

    var root = document.createElement('div');
    root.className = 'summary-screen';
    root.style.cssText = [
      'position:absolute;top:0;left:0;width:100%;height:100%',
      'display:flex;flex-direction:column',
      'background:linear-gradient(180deg,#0a0e27 0%,#1a1a2e 50%,#16213e 100%)',
      'font-family:"Segoe UI",Arial,sans-serif;color:#fff;overflow:hidden'
    ].join(';');
    this.root = root;

    this._buildResultBanner(root);
    this._buildInningsTabs(root);
    this._buildScorecardArea(root);
    this._buildManOfMatch(root);
    this._buildActions(root);

    // Render initial scorecard
    this._renderScorecard(this._selectedInnings);

    container.appendChild(root);

    // Play match end sound
    if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
      CricketGame.AudioManager.play('match_end');
    }
  };

  /**
   * Build the top result banner.
   */
  MatchSummaryScreen.prototype._buildResultBanner = function (root) {
    var result = this._matchData.result;
    var banner = document.createElement('div');
    banner.className = 'result-banner';
    banner.style.cssText = [
      'padding:1.5rem 2rem;text-align:center',
      'background:linear-gradient(180deg,rgba(255,215,0,0.08),transparent)',
      'border-bottom:1px solid rgba(255,215,0,0.15)',
      'flex-shrink:0'
    ].join(';');

    var resultText = document.createElement('h1');
    resultText.style.cssText = [
      'margin:0;font-family:"Bebas Neue",Impact,sans-serif;letter-spacing:0.1em',
      'font-size:2.2rem;line-height:1.2'
    ].join(';');

    if (result.winner) {
      var winnerName = (result.winner.name || result.winner.shortName || 'Unknown').toUpperCase();
      resultText.textContent = winnerName + ' WON BY ' + (result.margin || '').toUpperCase() + '!';
      resultText.style.color = '#FFD700';
      resultText.style.textShadow = '0 0 30px rgba(255,215,0,0.5),0 0 60px rgba(255,215,0,0.2)';
    } else {
      resultText.textContent = 'MATCH TIED!';
      resultText.style.color = '#fff';
      resultText.style.textShadow = '0 0 20px rgba(255,255,255,0.3)';
    }

    banner.appendChild(resultText);
    root.appendChild(banner);
  };

  /**
   * Build the innings tabs (1st Innings | 2nd Innings).
   */
  MatchSummaryScreen.prototype._buildInningsTabs = function (root) {
    var self = this;
    var innings = this._matchData.innings;

    var tabBar = document.createElement('div');
    tabBar.className = 'innings-tabs';
    tabBar.style.cssText = [
      'display:flex;justify-content:center;gap:0;padding:0 2rem;flex-shrink:0',
      'border-bottom:1px solid rgba(255,255,255,0.08)'
    ].join(';');

    this._tabButtons = [];

    for (var i = 0; i < 2; i++) {
      (function (index) {
        var inn = innings[index];
        var teamName = inn ? (inn.battingTeam.shortName || inn.battingTeam.name || 'Team') : ('Innings ' + (index + 1));
        var label = (index === 0 ? '1st' : '2nd') + ' Innings - ' + teamName;

        var tab = document.createElement('button');
        tab.textContent = label;
        tab.style.cssText = [
          'padding:12px 24px;font-size:0.95rem;font-weight:600;letter-spacing:0.04em',
          'border:none;border-bottom:3px solid transparent',
          'background:transparent;color:rgba(255,255,255,0.5);cursor:pointer',
          'transition:all 0.25s ease;font-family:"Segoe UI",Arial,sans-serif'
        ].join(';');

        if (index === self._selectedInnings) {
          tab.style.color = '#FFD700';
          tab.style.borderBottomColor = '#FFD700';
          tab.classList.add('tab-active');
        }

        var clickHandler = function () {
          self._selectedInnings = index;
          self._updateTabStyles();
          self._renderScorecard(index);
          if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
            CricketGame.AudioManager.play('ui_select');
          }
        };
        tab.addEventListener('click', clickHandler);
        self._boundListeners.push({ el: tab, event: 'click', fn: clickHandler });

        self._tabButtons.push(tab);
        tabBar.appendChild(tab);
      })(i);
    }

    root.appendChild(tabBar);
  };

  /**
   * Update tab button styles to reflect selection.
   */
  MatchSummaryScreen.prototype._updateTabStyles = function () {
    for (var i = 0; i < this._tabButtons.length; i++) {
      var tab = this._tabButtons[i];
      if (i === this._selectedInnings) {
        tab.style.color = '#FFD700';
        tab.style.borderBottomColor = '#FFD700';
        tab.classList.add('tab-active');
      } else {
        tab.style.color = 'rgba(255,255,255,0.5)';
        tab.style.borderBottomColor = 'transparent';
        tab.classList.remove('tab-active');
      }
    }
  };

  /**
   * Build the scrollable scorecard area.
   */
  MatchSummaryScreen.prototype._buildScorecardArea = function (root) {
    var area = document.createElement('div');
    area.style.cssText = 'flex:1;overflow-y:auto;padding:1rem 2rem';
    this._scorecardContainer = area;
    root.appendChild(area);
  };

  /**
   * Render the scorecard for a given innings index.
   */
  MatchSummaryScreen.prototype._renderScorecard = function (inningsIndex) {
    var container = this._scorecardContainer;
    if (!container) return;

    // Clear current scorecard
    while (container.firstChild) container.removeChild(container.firstChild);

    var innings = this._matchData.innings;
    var inn = innings[inningsIndex];
    if (!inn) {
      var noData = createEl('div', 'No innings data available', 'text-align:center;color:rgba(255,255,255,0.4);margin-top:3rem;font-size:1rem');
      container.appendChild(noData);
      return;
    }

    // ---- Batting scorecard ----
    var battingHeader = createEl('h3', 'BATTING', [
      'margin:0 0 0.8rem 0;font-size:1rem;letter-spacing:0.1em',
      'color:rgba(255,255,255,0.6)'
    ].join(';'));
    container.appendChild(battingHeader);

    var battingTable = this._buildBattingTable(inn);
    container.appendChild(battingTable);

    // Fall of wickets
    if (inn.fallOfWickets && inn.fallOfWickets.length > 0) {
      var fowHeader = createEl('div', 'FALL OF WICKETS', [
        'margin:1rem 0 0.4rem 0;font-size:0.75rem;letter-spacing:0.1em',
        'color:rgba(255,255,255,0.4)'
      ].join(';'));
      container.appendChild(fowHeader);

      var fowLine = document.createElement('div');
      fowLine.style.cssText = 'font-size:0.85rem;color:rgba(255,255,255,0.5);line-height:1.6';
      var fowParts = [];
      for (var f = 0; f < inn.fallOfWickets.length; f++) {
        var fow = inn.fallOfWickets[f];
        fowParts.push(fow.wicketNumber + '-' + fow.score + ' (' + fow.batsman + ', ' + fow.overs + ' ov)');
      }
      fowLine.textContent = fowParts.join(', ');
      container.appendChild(fowLine);
    }

    // Spacer
    var spacer = document.createElement('div');
    spacer.style.cssText = 'height:1.5rem';
    container.appendChild(spacer);

    // ---- Bowling scorecard ----
    var bowlingHeader = createEl('h3', 'BOWLING', [
      'margin:0 0 0.8rem 0;font-size:1rem;letter-spacing:0.1em',
      'color:rgba(255,255,255,0.6)'
    ].join(';'));
    container.appendChild(bowlingHeader);

    var bowlingTable = this._buildBowlingTable(inn);
    container.appendChild(bowlingTable);
  };

  /**
   * Build the batting scorecard table.
   */
  MatchSummaryScreen.prototype._buildBattingTable = function (inn) {
    var batsmenStats = inn.batsmenStats || {};
    var table = document.createElement('div');
    table.className = 'scorecard-table';
    table.style.cssText = 'width:100%;border-radius:8px;overflow:hidden';

    // Find top scorer for highlighting
    var topRuns = -1;
    var topScorerKey = null;
    for (var k in batsmenStats) {
      if (batsmenStats.hasOwnProperty(k) && batsmenStats[k].runs > topRuns) {
        topRuns = batsmenStats[k].runs;
        topScorerKey = k;
      }
    }

    // Header row
    var headerRow = document.createElement('div');
    headerRow.style.cssText = [
      'display:grid;grid-template-columns:2fr 2fr 0.6fr 0.6fr 0.6fr 0.6fr 0.8fr',
      'padding:10px 12px;background:rgba(255,255,255,0.08)',
      'font-size:0.75rem;font-weight:700;letter-spacing:0.08em',
      'color:rgba(255,255,255,0.5);border-bottom:1px solid rgba(255,255,255,0.08)'
    ].join(';');

    var headers = ['Batsman', 'How Out', 'R', 'B', '4s', '6s', 'SR'];
    for (var h = 0; h < headers.length; h++) {
      var th = createEl('div', headers[h], h >= 2 ? 'text-align:center' : '');
      headerRow.appendChild(th);
    }
    table.appendChild(headerRow);

    // Data rows
    var batKeys = Object.keys(batsmenStats);
    for (var i = 0; i < batKeys.length; i++) {
      var key = batKeys[i];
      var bs = batsmenStats[key];
      var isTopScorer = (key === topScorerKey && topRuns > 0);

      var row = document.createElement('div');
      row.style.cssText = [
        'display:grid;grid-template-columns:2fr 2fr 0.6fr 0.6fr 0.6fr 0.6fr 0.8fr',
        'padding:10px 12px;font-size:0.9rem',
        'border-bottom:1px solid rgba(255,255,255,0.04)',
        isTopScorer ? 'background:rgba(255,215,0,0.06)' : ''
      ].join(';');

      // Batsman name
      var nameCell = createEl('div', shortName(bs.name), [
        'font-weight:600',
        isTopScorer ? 'color:#FFD700' : 'color:#fff'
      ].join(';'));
      row.appendChild(nameCell);

      // How out
      var howOutCell = createEl('div', formatHowOut(bs), [
        'font-size:0.85rem',
        bs.isOut ? 'color:rgba(255,255,255,0.5)' : 'color:#4fc3f7'
      ].join(';'));
      row.appendChild(howOutCell);

      // Runs
      var runsCell = createEl('div', String(bs.runs), [
        'text-align:center;font-weight:700',
        isTopScorer ? 'color:#FFD700' : ''
      ].join(';'));
      row.appendChild(runsCell);

      // Balls
      row.appendChild(createEl('div', String(bs.balls), 'text-align:center;color:rgba(255,255,255,0.6)'));

      // 4s
      row.appendChild(createEl('div', String(bs.fours), 'text-align:center;color:rgba(255,255,255,0.6)'));

      // 6s
      row.appendChild(createEl('div', String(bs.sixes), 'text-align:center;color:rgba(255,255,255,0.6)'));

      // SR
      row.appendChild(createEl('div', formatSR(bs.strikeRate), 'text-align:center;color:rgba(255,255,255,0.5);font-size:0.85rem'));

      table.appendChild(row);
    }

    // Extras row
    var extras = inn.extras || {};
    var totalExtras = (extras.wides || 0) + (extras.noBalls || 0) + (extras.byes || 0) + (extras.legByes || 0);
    var extrasRow = document.createElement('div');
    extrasRow.style.cssText = [
      'display:grid;grid-template-columns:2fr 2fr 0.6fr 0.6fr 0.6fr 0.6fr 0.8fr',
      'padding:10px 12px;font-size:0.85rem',
      'border-top:1px solid rgba(255,255,255,0.08);color:rgba(255,255,255,0.5)'
    ].join(';');
    var extrasLabel = createEl('div', 'Extras', 'font-weight:600');
    extrasRow.appendChild(extrasLabel);
    var extrasDetail = createEl('div', '(w ' + (extras.wides || 0) + ', nb ' + (extras.noBalls || 0) + ', b ' + (extras.byes || 0) + ', lb ' + (extras.legByes || 0) + ')', 'font-size:0.8rem');
    extrasRow.appendChild(extrasDetail);
    extrasRow.appendChild(createEl('div', String(totalExtras), 'text-align:center;font-weight:600'));
    // Fill remaining columns
    for (var x = 0; x < 4; x++) {
      extrasRow.appendChild(createEl('div', '', ''));
    }
    table.appendChild(extrasRow);

    // Total row
    var totalRow = document.createElement('div');
    totalRow.style.cssText = [
      'display:grid;grid-template-columns:2fr 2fr 0.6fr 0.6fr 0.6fr 0.6fr 0.8fr',
      'padding:12px;font-size:1rem;font-weight:700',
      'background:rgba(255,255,255,0.06);border-top:2px solid rgba(255,215,0,0.2)'
    ].join(';');
    totalRow.appendChild(createEl('div', 'TOTAL', 'color:#FFD700'));
    var oversDisplay = inn.overs + (inn.balls > 0 ? '.' + inn.balls : '.0');
    totalRow.appendChild(createEl('div', '(' + oversDisplay + ' overs)', 'font-size:0.85rem;color:rgba(255,255,255,0.5);font-weight:400'));
    totalRow.appendChild(createEl('div', inn.score + '/' + inn.wickets, 'text-align:center;color:#FFD700'));
    for (var t = 0; t < 4; t++) {
      totalRow.appendChild(createEl('div', '', ''));
    }
    table.appendChild(totalRow);

    return table;
  };

  /**
   * Build the bowling scorecard table.
   */
  MatchSummaryScreen.prototype._buildBowlingTable = function (inn) {
    var bowlerStats = inn.bowlerStats || {};
    var table = document.createElement('div');
    table.className = 'scorecard-table';
    table.style.cssText = 'width:100%;border-radius:8px;overflow:hidden';

    // Find best bowler for highlighting
    var bestWickets = -1;
    var bestBowlerKey = null;
    var bestEcon = Infinity;
    for (var k in bowlerStats) {
      if (bowlerStats.hasOwnProperty(k)) {
        var bw = bowlerStats[k];
        if (bw.wickets > bestWickets || (bw.wickets === bestWickets && bw.economy < bestEcon)) {
          bestWickets = bw.wickets;
          bestEcon = bw.economy;
          bestBowlerKey = k;
        }
      }
    }

    // Header row
    var headerRow = document.createElement('div');
    headerRow.style.cssText = [
      'display:grid;grid-template-columns:2.5fr 0.7fr 0.7fr 0.7fr 0.7fr 0.9fr',
      'padding:10px 12px;background:rgba(255,255,255,0.08)',
      'font-size:0.75rem;font-weight:700;letter-spacing:0.08em',
      'color:rgba(255,255,255,0.5);border-bottom:1px solid rgba(255,255,255,0.08)'
    ].join(';');

    var headers = ['Bowler', 'O', 'M', 'R', 'W', 'Econ'];
    for (var h = 0; h < headers.length; h++) {
      var th = createEl('div', headers[h], h >= 1 ? 'text-align:center' : '');
      headerRow.appendChild(th);
    }
    table.appendChild(headerRow);

    // Data rows
    var bowlKeys = Object.keys(bowlerStats);
    for (var i = 0; i < bowlKeys.length; i++) {
      var key = bowlKeys[i];
      var bw = bowlerStats[key];
      var isBest = (key === bestBowlerKey && bestWickets > 0);

      var row = document.createElement('div');
      row.style.cssText = [
        'display:grid;grid-template-columns:2.5fr 0.7fr 0.7fr 0.7fr 0.7fr 0.9fr',
        'padding:10px 12px;font-size:0.9rem',
        'border-bottom:1px solid rgba(255,255,255,0.04)',
        isBest ? 'background:rgba(239,83,80,0.06)' : ''
      ].join(';');

      // Bowler name
      var nameCell = createEl('div', shortName(bw.name), [
        'font-weight:600',
        isBest ? 'color:#ef5350' : 'color:#fff'
      ].join(';'));
      row.appendChild(nameCell);

      // Overs
      row.appendChild(createEl('div', formatOversFromBalls(bw.balls), 'text-align:center;color:rgba(255,255,255,0.6)'));

      // Maidens
      row.appendChild(createEl('div', String(bw.maidens || 0), 'text-align:center;color:rgba(255,255,255,0.6)'));

      // Runs
      row.appendChild(createEl('div', String(bw.runs), 'text-align:center;color:rgba(255,255,255,0.6)'));

      // Wickets
      row.appendChild(createEl('div', String(bw.wickets), [
        'text-align:center;font-weight:700',
        isBest ? 'color:#ef5350' : ''
      ].join(';')));

      // Economy
      row.appendChild(createEl('div', formatEcon(bw.economy), 'text-align:center;color:rgba(255,255,255,0.5);font-size:0.85rem'));

      table.appendChild(row);
    }

    return table;
  };

  /**
   * Build the Man of the Match card.
   */
  MatchSummaryScreen.prototype._buildManOfMatch = function (root) {
    var result = this._matchData.result;
    var mom = result.manOfTheMatch;
    if (!mom) return;

    var momCard = document.createElement('div');
    momCard.className = 'mom-card';
    momCard.style.cssText = [
      'margin:0 2rem;padding:1rem 1.5rem;flex-shrink:0',
      'border:2px solid rgba(255,215,0,0.4);border-radius:12px',
      'background:rgba(255,215,0,0.05)',
      'box-shadow:0 0 20px rgba(255,215,0,0.08),0 0 40px rgba(255,215,0,0.04)',
      'display:flex;align-items:center;gap:1.2rem'
    ].join(';');

    // Trophy icon
    var trophy = createEl('div', '\uD83C\uDFC6', 'font-size:2.2rem;flex-shrink:0');
    momCard.appendChild(trophy);

    // Info area
    var info = document.createElement('div');
    info.style.cssText = 'flex:1';

    var momLabel = createEl('div', 'MAN OF THE MATCH', [
      'font-size:0.7rem;letter-spacing:0.12em;color:rgba(255,215,0,0.7);margin-bottom:2px'
    ].join(';'));
    info.appendChild(momLabel);

    var momName = createEl('div', mom.name || 'Unknown', [
      'font-size:1.2rem;font-weight:700;color:#FFD700',
      'text-shadow:0 0 10px rgba(255,215,0,0.3)'
    ].join(';'));
    info.appendChild(momName);

    if (mom.performance) {
      var momPerf = createEl('div', mom.performance, [
        'font-size:0.9rem;color:rgba(255,255,255,0.6);margin-top:2px'
      ].join(';'));
      info.appendChild(momPerf);
    }

    momCard.appendChild(info);
    root.appendChild(momCard);
  };

  /**
   * Build the bottom action buttons.
   */
  MatchSummaryScreen.prototype._buildActions = function (root) {
    var self = this;

    var actionsBar = document.createElement('div');
    actionsBar.className = 'summary-actions';
    actionsBar.style.cssText = [
      'display:flex;justify-content:center;gap:1rem;padding:1.2rem 2rem;flex-shrink:0',
      'border-top:1px solid rgba(255,255,255,0.08)'
    ].join(';');

    // Play Again button -> MAIN_MENU
    var playAgainBtn = this._createActionButton('PLAY AGAIN', false);
    var playAgainHandler = function () {
      if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
        CricketGame.AudioManager.play('ui_select');
      }
      CricketGame.GameState.transition(CricketGame.GameState.States.MAIN_MENU);
    };
    playAgainBtn.addEventListener('click', playAgainHandler);
    this._boundListeners.push({ el: playAgainBtn, event: 'click', fn: playAgainHandler });
    actionsBar.appendChild(playAgainBtn);

    // Check if we are in a tournament
    var tournamentState = CricketGame.GameState.getData('tournamentState');
    if (tournamentState) {
      // In tournament: show "NEXT MATCH" -> go back to bracket
      var nextMatchBtn = this._createActionButton('NEXT MATCH', true);
      var nextMatchHandler = function () {
        if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
          CricketGame.AudioManager.play('ui_select');
        }
        CricketGame.GameState.transition(CricketGame.GameState.States.TOURNAMENT_BRACKET);
      };
      nextMatchBtn.addEventListener('click', nextMatchHandler);
      this._boundListeners.push({ el: nextMatchBtn, event: 'click', fn: nextMatchHandler });
      actionsBar.appendChild(nextMatchBtn);
    } else {
      // Rematch button -> MATCH_PLAY with same config
      var rematchBtn = this._createActionButton('REMATCH', true);
      var rematchHandler = function () {
        if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
          CricketGame.AudioManager.play('ui_select');
        }
        // Keep same match config and transition
        CricketGame.GameState.transition(CricketGame.GameState.States.MATCH_PLAY);
      };
      rematchBtn.addEventListener('click', rematchHandler);
      this._boundListeners.push({ el: rematchBtn, event: 'click', fn: rematchHandler });
      actionsBar.appendChild(rematchBtn);
    }

    root.appendChild(actionsBar);
  };

  /**
   * Create a styled action button.
   */
  MatchSummaryScreen.prototype._createActionButton = function (label, isPrimary) {
    var self = this;
    var btn = document.createElement('button');
    btn.textContent = label;

    var baseBg = isPrimary ? 'rgba(255,215,0,0.15)' : 'rgba(255,255,255,0.08)';
    var baseBorder = isPrimary ? 'rgba(255,215,0,0.5)' : 'rgba(255,255,255,0.2)';
    var baseColor = isPrimary ? '#FFD700' : '#fff';
    var hoverBg = isPrimary ? 'rgba(255,215,0,0.25)' : 'rgba(255,255,255,0.15)';

    btn.style.cssText = [
      'padding:14px 36px;border:1px solid ' + baseBorder + ';border-radius:10px',
      'background:' + baseBg + ';color:' + baseColor,
      'font-size:1rem;font-weight:700;cursor:pointer;letter-spacing:0.06em',
      'transition:all 0.25s ease;font-family:"Segoe UI",Arial,sans-serif'
    ].join(';');

    var hoverHandler = function () {
      btn.style.background = hoverBg;
      btn.style.transform = 'translateY(-2px)';
      if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
        CricketGame.AudioManager.play('ui_hover');
      }
    };
    var leaveHandler = function () {
      btn.style.background = baseBg;
      btn.style.transform = 'translateY(0)';
    };
    btn.addEventListener('mouseenter', hoverHandler);
    btn.addEventListener('mouseleave', leaveHandler);
    this._boundListeners.push(
      { el: btn, event: 'mouseenter', fn: hoverHandler },
      { el: btn, event: 'mouseleave', fn: leaveHandler }
    );

    return btn;
  };

  MatchSummaryScreen.prototype._injectStyles = function () {
    if (document.getElementById('match-summary-styles')) return;
    var style = document.createElement('style');
    style.id = 'match-summary-styles';
    style.textContent = [
      '.summary-screen .scorecard-table > div:hover {',
      '  background: rgba(255,255,255,0.03) !important;',
      '}',
      '.summary-screen .result-banner {',
      '  animation: summaryBannerGlow 2s ease-in-out infinite;',
      '}',
      '@keyframes summaryBannerGlow {',
      '  0%,100% { box-shadow: inset 0 -20px 40px rgba(255,215,0,0.02); }',
      '  50% { box-shadow: inset 0 -20px 40px rgba(255,215,0,0.06); }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  };

  MatchSummaryScreen.prototype.unmount = function () {
    for (var i = 0; i < this._boundListeners.length; i++) {
      var l = this._boundListeners[i];
      l.el.removeEventListener(l.event, l.fn);
    }
    this._boundListeners = [];
    this._tabButtons = [];
    this._scorecardContainer = null;
    this._matchData = null;

    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.root = null;
    this.container = null;
  };

  MatchSummaryScreen.prototype.update = function (dt) {
    // No per-frame updates needed
  };

  MatchSummaryScreen.prototype.resize = function (w, h) {
    if (!this.root) return;
    var banner = this.root.querySelector('.result-banner h1');
    if (banner) {
      banner.style.fontSize = w < 600 ? '1.4rem' : '2.2rem';
    }
    var tables = this.root.querySelectorAll('.scorecard-table');
    for (var i = 0; i < tables.length; i++) {
      if (w < 600) {
        tables[i].style.fontSize = '0.8rem';
      } else {
        tables[i].style.fontSize = '';
      }
    }
    var momCard = this.root.querySelector('.mom-card');
    if (momCard) {
      momCard.style.margin = w < 600 ? '0 1rem' : '0 2rem';
    }
  };

  return MatchSummaryScreen;
})();
