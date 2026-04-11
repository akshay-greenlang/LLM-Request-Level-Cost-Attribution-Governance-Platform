/**
 * CricketGame.InningsBreakScreen
 * Brief innings break summary screen shown between first and second innings.
 * Displays first innings score, top scorer, best bowler, and target.
 * Auto-continues after 8 seconds or on button click.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.InningsBreakScreen = (function () {

  function InningsBreakScreen() {
    this.container = null;
    this.root = null;
    this._boundListeners = [];
    this._autoTimer = null;
    this._countdownInterval = null;
    this._transitioned = false;
  }

  /**
   * Find the top scorer from batsmenStats object.
   * Returns { name, runs, balls } or null.
   */
  function findTopScorer(batsmenStats) {
    var best = null;
    var bestRuns = -1;
    for (var key in batsmenStats) {
      if (batsmenStats.hasOwnProperty(key)) {
        var b = batsmenStats[key];
        if (b.runs > bestRuns) {
          bestRuns = b.runs;
          best = b;
        }
      }
    }
    return best;
  }

  /**
   * Find the best bowler from bowlerStats object.
   * Returns { name, wickets, runs, overs } or null.
   */
  function findBestBowler(bowlerStats) {
    var best = null;
    var bestWickets = -1;
    var bestEcon = Infinity;
    for (var key in bowlerStats) {
      if (bowlerStats.hasOwnProperty(key)) {
        var bw = bowlerStats[key];
        if (bw.wickets > bestWickets || (bw.wickets === bestWickets && bw.economy < bestEcon)) {
          bestWickets = bw.wickets;
          bestEcon = bw.economy;
          best = bw;
        }
      }
    }
    return best;
  }

  /**
   * Format overs display: e.g. 20.0 or 18.3
   */
  function formatOvers(overs, balls) {
    if (balls !== undefined && balls > 0) {
      return overs + '.' + balls;
    }
    return overs + '.0';
  }

  /**
   * Get a short display name: "R. Sharma" from "Rohit Sharma" etc.
   */
  function shortName(name) {
    if (!name) return 'Unknown';
    var parts = name.split(' ');
    if (parts.length <= 1) return name;
    return parts[0].charAt(0) + '. ' + parts.slice(1).join(' ');
  }

  InningsBreakScreen.prototype.mount = function (container) {
    this.container = container;
    this._transitioned = false;
    this._boundListeners = [];

    var self = this;

    // Read match data
    var matchData = CricketGame.GameState.getData('matchState') || {};
    var innings = matchData.innings || [];
    var firstInnings = innings[0] || {};
    var battingTeam = firstInnings.battingTeam || {};
    var bowlingTeam = firstInnings.bowlingTeam || {};
    var score = firstInnings.score || 0;
    var wickets = firstInnings.wickets || 0;
    var overs = firstInnings.overs || 0;
    var balls = firstInnings.balls || 0;
    var target = score + 1;
    var totalOvers = matchData.totalOvers || 20;
    var totalBalls = totalOvers * 6;

    var topScorer = findTopScorer(firstInnings.batsmenStats || {});
    var bestBowler = findBestBowler(firstInnings.bowlerStats || {});

    // Inject styles
    this._injectStyles();

    // Root overlay
    var root = document.createElement('div');
    root.className = 'innings-break-screen';
    root.style.cssText = [
      'position:absolute;top:0;left:0;width:100%;height:100%',
      'display:flex;align-items:center;justify-content:center',
      'background:rgba(0,0,0,0.85)',
      'backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)',
      'font-family:"Segoe UI",Arial,sans-serif;color:#fff',
      'z-index:10;animation:breakFadeIn 0.4s ease'
    ].join(';');
    this.root = root;

    // Glass card
    var card = document.createElement('div');
    card.className = 'break-card';
    card.style.cssText = [
      'background:rgba(20,20,50,0.92)',
      'border:1px solid rgba(255,215,0,0.25)',
      'border-radius:20px;padding:2.5rem 3rem',
      'box-shadow:0 20px 60px rgba(0,0,0,0.6),0 0 40px rgba(255,215,0,0.08)',
      'text-align:center;min-width:420px;max-width:90%',
      'display:flex;flex-direction:column;align-items:center;gap:1.2rem',
      'animation:breakCardSlide 0.5s ease'
    ].join(';');

    // Header
    var header = document.createElement('h2');
    header.className = 'break-header';
    header.textContent = 'INNINGS BREAK';
    header.style.cssText = [
      'margin:0;font-size:2rem;letter-spacing:0.15em;color:#FFD700',
      'text-shadow:0 0 20px rgba(255,215,0,0.5)',
      'font-family:"Bebas Neue",Impact,sans-serif'
    ].join(';');
    card.appendChild(header);

    // Divider
    var divider = document.createElement('div');
    divider.style.cssText = 'width:80%;height:1px;background:linear-gradient(90deg,transparent,rgba(255,215,0,0.4),transparent)';
    card.appendChild(divider);

    // Summary section
    var summary = document.createElement('div');
    summary.className = 'break-summary';
    summary.style.cssText = [
      'display:flex;flex-direction:column;align-items:center;gap:0.8rem;width:100%'
    ].join(';');

    // Team score line
    var scoreLine = document.createElement('div');
    scoreLine.style.cssText = 'display:flex;align-items:center;gap:10px;font-size:1.6rem;font-weight:700';

    var teamFlag = document.createElement('span');
    teamFlag.textContent = battingTeam.flag || '';
    teamFlag.style.cssText = 'font-size:1.8rem';
    scoreLine.appendChild(teamFlag);

    var teamName = document.createElement('span');
    teamName.textContent = battingTeam.shortName || battingTeam.name || 'Team 1';
    teamName.style.cssText = 'letter-spacing:0.05em';
    scoreLine.appendChild(teamName);

    var scoreText = document.createElement('span');
    scoreText.textContent = score + '/' + wickets;
    scoreText.style.cssText = 'color:#FFD700;margin-left:6px';
    scoreLine.appendChild(scoreText);

    var oversText = document.createElement('span');
    oversText.textContent = '(' + formatOvers(overs, balls) + ' ov)';
    oversText.style.cssText = 'font-size:1rem;color:rgba(255,255,255,0.5);font-weight:400';
    scoreLine.appendChild(oversText);

    summary.appendChild(scoreLine);

    // Stats row
    var statsRow = document.createElement('div');
    statsRow.className = 'break-stats';
    statsRow.style.cssText = [
      'display:flex;gap:2rem;justify-content:center;flex-wrap:wrap;margin-top:0.4rem'
    ].join(';');

    // Top scorer
    if (topScorer) {
      var scorerBox = document.createElement('div');
      scorerBox.style.cssText = 'text-align:center';

      var scorerLabel = document.createElement('div');
      scorerLabel.textContent = 'TOP SCORER';
      scorerLabel.style.cssText = 'font-size:0.7rem;color:rgba(255,255,255,0.4);letter-spacing:0.1em;margin-bottom:4px';
      scorerBox.appendChild(scorerLabel);

      var scorerVal = document.createElement('div');
      scorerVal.textContent = shortName(topScorer.name) + ' ' + topScorer.runs + ' (' + topScorer.balls + ')';
      scorerVal.style.cssText = [
        'font-size:1rem;font-weight:600;color:#FFD700',
        'text-shadow:0 0 8px rgba(255,215,0,0.3)'
      ].join(';');
      scorerBox.appendChild(scorerVal);

      statsRow.appendChild(scorerBox);
    }

    // Best bowler
    if (bestBowler) {
      var bowlerBox = document.createElement('div');
      bowlerBox.style.cssText = 'text-align:center';

      var bowlerLabel = document.createElement('div');
      bowlerLabel.textContent = 'BEST BOWLER';
      bowlerLabel.style.cssText = 'font-size:0.7rem;color:rgba(255,255,255,0.4);letter-spacing:0.1em;margin-bottom:4px';
      bowlerBox.appendChild(bowlerLabel);

      var bowlerOversDisplay = Math.floor(bestBowler.balls / 6);
      if (bestBowler.balls % 6 > 0) {
        bowlerOversDisplay = bowlerOversDisplay + '.' + (bestBowler.balls % 6);
      }

      var bowlerVal = document.createElement('div');
      bowlerVal.textContent = shortName(bestBowler.name) + ' ' + bestBowler.wickets + '/' + bestBowler.runs + ' (' + bowlerOversDisplay + ')';
      bowlerVal.style.cssText = [
        'font-size:1rem;font-weight:600;color:#ef5350',
        'text-shadow:0 0 8px rgba(239,83,80,0.3)'
      ].join(';');
      bowlerBox.appendChild(bowlerVal);

      statsRow.appendChild(bowlerBox);
    }

    summary.appendChild(statsRow);
    card.appendChild(summary);

    // Divider 2
    var divider2 = document.createElement('div');
    divider2.style.cssText = 'width:80%;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent)';
    card.appendChild(divider2);

    // Target display
    var targetDisplay = document.createElement('div');
    targetDisplay.className = 'break-target';
    var chasingTeamName = bowlingTeam.name || bowlingTeam.shortName || 'Team 2';
    targetDisplay.textContent = chasingTeamName + ' need ' + target + ' runs to win from ' + totalBalls + ' balls';
    targetDisplay.style.cssText = [
      'font-size:1.3rem;font-weight:700;color:#FFD700;letter-spacing:0.03em',
      'text-shadow:0 0 15px rgba(255,215,0,0.4)',
      'line-height:1.5;max-width:400px'
    ].join(';');
    card.appendChild(targetDisplay);

    // Continue button
    var btnWrap = document.createElement('div');
    btnWrap.style.cssText = 'margin-top:0.6rem;display:flex;flex-direction:column;align-items:center;gap:6px';

    var continueBtn = document.createElement('button');
    continueBtn.textContent = 'CONTINUE';
    continueBtn.style.cssText = [
      'padding:14px 48px;border:1px solid rgba(255,215,0,0.5);border-radius:10px',
      'background:rgba(255,215,0,0.15);color:#FFD700;font-size:1.1rem',
      'font-weight:700;cursor:pointer;letter-spacing:0.08em',
      'transition:all 0.25s ease',
      'box-shadow:0 4px 20px rgba(255,215,0,0.1)'
    ].join(';');

    var continueHandler = function () {
      self._continue();
    };
    continueBtn.addEventListener('click', continueHandler);
    this._boundListeners.push({ el: continueBtn, event: 'click', fn: continueHandler });

    var hoverHandler = function () {
      continueBtn.style.background = 'rgba(255,215,0,0.25)';
      continueBtn.style.boxShadow = '0 6px 30px rgba(255,215,0,0.2)';
      if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
        CricketGame.AudioManager.play('ui_hover');
      }
    };
    var leaveHandler = function () {
      continueBtn.style.background = 'rgba(255,215,0,0.15)';
      continueBtn.style.boxShadow = '0 4px 20px rgba(255,215,0,0.1)';
    };
    continueBtn.addEventListener('mouseenter', hoverHandler);
    continueBtn.addEventListener('mouseleave', leaveHandler);
    this._boundListeners.push(
      { el: continueBtn, event: 'mouseenter', fn: hoverHandler },
      { el: continueBtn, event: 'mouseleave', fn: leaveHandler }
    );

    btnWrap.appendChild(continueBtn);

    // Countdown text
    var countdownText = document.createElement('div');
    countdownText.textContent = 'Auto-continuing in 8s';
    countdownText.style.cssText = 'font-size:0.8rem;color:rgba(255,255,255,0.35);letter-spacing:0.05em';
    btnWrap.appendChild(countdownText);

    card.appendChild(btnWrap);

    root.appendChild(card);
    container.appendChild(root);

    // Auto-continue countdown
    var countdown = 8;
    this._countdownInterval = setInterval(function () {
      countdown -= 1;
      if (countdown <= 0) {
        countdownText.textContent = 'Continuing...';
        self._continue();
      } else {
        countdownText.textContent = 'Auto-continuing in ' + countdown + 's';
      }
    }, 1000);

    this._autoTimer = setTimeout(function () {
      self._continue();
    }, 8000);

    // Play break sound
    if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
      CricketGame.AudioManager.play('innings_break');
    }
  };

  InningsBreakScreen.prototype._continue = function () {
    if (this._transitioned) return;
    this._transitioned = true;

    if (this._autoTimer) {
      clearTimeout(this._autoTimer);
      this._autoTimer = null;
    }
    if (this._countdownInterval) {
      clearInterval(this._countdownInterval);
      this._countdownInterval = null;
    }

    if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
      CricketGame.AudioManager.play('ui_select');
    }

    CricketGame.EventBus.emit('innings:break:continue');
    CricketGame.GameState.transition(CricketGame.GameState.States.MATCH_PLAY);
  };

  InningsBreakScreen.prototype._injectStyles = function () {
    if (document.getElementById('innings-break-styles')) return;
    var style = document.createElement('style');
    style.id = 'innings-break-styles';
    style.textContent = [
      '@keyframes breakFadeIn {',
      '  from { opacity: 0; }',
      '  to { opacity: 1; }',
      '}',
      '@keyframes breakCardSlide {',
      '  from { opacity: 0; transform: translateY(30px) scale(0.95); }',
      '  to { opacity: 1; transform: translateY(0) scale(1); }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  };

  InningsBreakScreen.prototype.unmount = function () {
    if (this._autoTimer) {
      clearTimeout(this._autoTimer);
      this._autoTimer = null;
    }
    if (this._countdownInterval) {
      clearInterval(this._countdownInterval);
      this._countdownInterval = null;
    }

    for (var i = 0; i < this._boundListeners.length; i++) {
      var l = this._boundListeners[i];
      l.el.removeEventListener(l.event, l.fn);
    }
    this._boundListeners = [];

    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.root = null;
    this.container = null;
  };

  InningsBreakScreen.prototype.update = function (dt) {
    // No per-frame updates needed
  };

  InningsBreakScreen.prototype.resize = function (w, h) {
    if (!this.root) return;
    var card = this.root.querySelector('.break-card');
    if (card) {
      if (w < 500) {
        card.style.padding = '1.5rem 1.2rem';
        card.style.minWidth = '90%';
      } else {
        card.style.padding = '2.5rem 3rem';
        card.style.minWidth = '420px';
      }
    }
    var header = this.root.querySelector('.break-header');
    if (header) {
      header.style.fontSize = w < 500 ? '1.4rem' : '2rem';
    }
    var target = this.root.querySelector('.break-target');
    if (target) {
      target.style.fontSize = w < 500 ? '1rem' : '1.3rem';
    }
  };

  return InningsBreakScreen;
})();
