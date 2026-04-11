window.CricketGame = window.CricketGame || {};

CricketGame.Scoreboard = class {
  constructor() {
    this.element = null;
    this._prevScore = -1;
    this._flashTimeout = null;
  }

  create() {
    var container = document.createElement('div');
    container.className = 'cg-scoreboard';
    container.style.cssText =
      'position:relative;background:linear-gradient(180deg,#1a1a2e,#16213e);' +
      'color:#e0e0e0;font-family:Arial,Helvetica,sans-serif;padding:10px 16px;' +
      'border-radius:8px;box-shadow:0 2px 12px rgba(0,0,0,0.5);' +
      'min-width:320px;user-select:none;';

    var teamRow = document.createElement('div');
    teamRow.style.cssText =
      'display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;';

    var teamInfo = document.createElement('div');
    teamInfo.style.cssText = 'display:flex;align-items:center;gap:8px;';

    var flagSpan = document.createElement('span');
    flagSpan.className = 'cg-sb-flag';
    flagSpan.style.cssText = 'font-size:18px;';
    flagSpan.textContent = '';

    var teamName = document.createElement('span');
    teamName.className = 'cg-sb-team';
    teamName.style.cssText = 'font-weight:bold;font-size:16px;color:#ffffff;';
    teamName.textContent = 'Team';

    teamInfo.appendChild(flagSpan);
    teamInfo.appendChild(teamName);

    var scoreBox = document.createElement('div');
    scoreBox.style.cssText = 'display:flex;align-items:baseline;gap:6px;';

    var scoreValue = document.createElement('span');
    scoreValue.className = 'cg-sb-score';
    scoreValue.style.cssText =
      'font-size:28px;font-weight:bold;color:#ffffff;' +
      'transition:color 0.3s;';
    scoreValue.textContent = '0/0';

    var oversValue = document.createElement('span');
    oversValue.className = 'cg-sb-overs';
    oversValue.style.cssText = 'font-size:13px;color:#aaaacc;';
    oversValue.textContent = '(0.0)';

    scoreBox.appendChild(scoreValue);
    scoreBox.appendChild(oversValue);

    teamRow.appendChild(teamInfo);
    teamRow.appendChild(scoreBox);
    container.appendChild(teamRow);

    var sep1 = document.createElement('div');
    sep1.style.cssText = 'height:1px;background:rgba(255,255,255,0.1);margin:4px 0;';
    container.appendChild(sep1);

    var batsmenRow = document.createElement('div');
    batsmenRow.className = 'cg-sb-batsmen';
    batsmenRow.style.cssText =
      'display:flex;justify-content:space-between;font-size:13px;margin:4px 0;';

    var striker = document.createElement('span');
    striker.className = 'cg-sb-striker';
    striker.style.cssText = 'color:#ffcc44;';
    striker.textContent = 'Striker* 0(0)';

    var nonStriker = document.createElement('span');
    nonStriker.className = 'cg-sb-nonstriker';
    nonStriker.style.cssText = 'color:#aaaacc;';
    nonStriker.textContent = 'Non-striker 0(0)';

    batsmenRow.appendChild(striker);
    batsmenRow.appendChild(nonStriker);
    container.appendChild(batsmenRow);

    var sep2 = document.createElement('div');
    sep2.style.cssText = 'height:1px;background:rgba(255,255,255,0.1);margin:4px 0;';
    container.appendChild(sep2);

    var bowlerRow = document.createElement('div');
    bowlerRow.className = 'cg-sb-bowler-row';
    bowlerRow.style.cssText = 'font-size:12px;color:#88aacc;';

    var bowlerLabel = document.createElement('span');
    bowlerLabel.style.cssText = 'color:#888899;margin-right:4px;';
    bowlerLabel.textContent = 'vs ';

    var bowlerName = document.createElement('span');
    bowlerName.className = 'cg-sb-bowler';
    bowlerName.textContent = 'Bowler: 0-0-0-0';

    bowlerRow.appendChild(bowlerLabel);
    bowlerRow.appendChild(bowlerName);
    container.appendChild(bowlerRow);

    var targetRow = document.createElement('div');
    targetRow.className = 'cg-sb-target';
    targetRow.style.cssText =
      'font-size:12px;color:#cc8844;margin-top:4px;display:none;';
    targetRow.textContent = '';
    container.appendChild(targetRow);

    this.element = container;
    return container;
  }

  update(matchState) {
    if (!this.element || !matchState) return;

    var flagEl = this.element.querySelector('.cg-sb-flag');
    var teamEl = this.element.querySelector('.cg-sb-team');
    var scoreEl = this.element.querySelector('.cg-sb-score');
    var oversEl = this.element.querySelector('.cg-sb-overs');
    var strikerEl = this.element.querySelector('.cg-sb-striker');
    var nonStrikerEl = this.element.querySelector('.cg-sb-nonstriker');
    var bowlerEl = this.element.querySelector('.cg-sb-bowler');
    var targetEl = this.element.querySelector('.cg-sb-target');

    if (flagEl && matchState.battingTeamFlag !== undefined) {
      flagEl.textContent = matchState.battingTeamFlag || '';
    }
    if (teamEl) {
      teamEl.textContent = matchState.battingTeamName || 'Team';
    }

    var runs = matchState.runs !== undefined ? matchState.runs : 0;
    var wickets = matchState.wickets !== undefined ? matchState.wickets : 0;
    var overs = matchState.overs !== undefined ? matchState.overs : 0;
    var balls = matchState.balls !== undefined ? matchState.balls : 0;

    if (scoreEl) {
      scoreEl.textContent = runs + '/' + wickets;

      if (this._prevScore >= 0 && runs !== this._prevScore) {
        scoreEl.style.color = '#ffee44';
        var self = this;
        if (this._flashTimeout) clearTimeout(this._flashTimeout);
        this._flashTimeout = setTimeout(function() {
          scoreEl.style.color = '#ffffff';
          self._flashTimeout = null;
        }, 400);
      }
      this._prevScore = runs;
    }

    if (oversEl) {
      oversEl.textContent = '(' + overs + '.' + balls + ')';
    }

    if (strikerEl && matchState.striker) {
      var s = matchState.striker;
      strikerEl.textContent =
        (s.name || 'Striker') + '* ' +
        (s.runs !== undefined ? s.runs : 0) + '(' +
        (s.balls !== undefined ? s.balls : 0) + ')';
    }

    if (nonStrikerEl && matchState.nonStriker) {
      var ns = matchState.nonStriker;
      nonStrikerEl.textContent =
        (ns.name || 'Non-striker') + ' ' +
        (ns.runs !== undefined ? ns.runs : 0) + '(' +
        (ns.balls !== undefined ? ns.balls : 0) + ')';
    }

    if (bowlerEl && matchState.bowler) {
      var b = matchState.bowler;
      bowlerEl.textContent =
        (b.name || 'Bowler') + ': ' +
        (b.overs !== undefined ? b.overs : 0) + '-' +
        (b.maidens !== undefined ? b.maidens : 0) + '-' +
        (b.runsConceded !== undefined ? b.runsConceded : 0) + '-' +
        (b.wickets !== undefined ? b.wickets : 0);
    }

    if (targetEl) {
      if (matchState.innings === 2 && matchState.target !== undefined) {
        var need = matchState.target - runs;
        var ballsRemaining = matchState.totalBalls !== undefined
          ? matchState.totalBalls - (overs * 6 + balls)
          : 0;
        targetEl.textContent =
          'Target: ' + matchState.target +
          ' | Need: ' + Math.max(0, need) +
          ' from ' + Math.max(0, ballsRemaining) + ' balls';
        targetEl.style.display = 'block';
      } else {
        targetEl.style.display = 'none';
      }
    }
  }

  destroy() {
    if (this._flashTimeout) {
      clearTimeout(this._flashTimeout);
      this._flashTimeout = null;
    }
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.element = null;
  }
};
