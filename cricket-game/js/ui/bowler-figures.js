window.CricketGame = window.CricketGame || {};

CricketGame.BowlerFigures = class {
  constructor() {
    this.element = null;
    this._nameEl = null;
    this._figuresEl = null;
    this._economyEl = null;
    this._spellDotsContainer = null;
  }

  create() {
    var container = document.createElement('div');
    container.className = 'cg-bowler-figures';
    container.style.cssText =
      'padding:8px 14px;background:rgba(20,20,40,0.85);border-radius:6px;' +
      'font-family:Arial,Helvetica,sans-serif;user-select:none;min-width:200px;';

    var header = document.createElement('div');
    header.style.cssText =
      'font-size:10px;color:#666688;text-transform:uppercase;' +
      'letter-spacing:1px;margin-bottom:4px;';
    header.textContent = 'Bowling';
    container.appendChild(header);

    var topRow = document.createElement('div');
    topRow.style.cssText =
      'display:flex;align-items:baseline;justify-content:space-between;margin-bottom:4px;';

    var nameEl = document.createElement('span');
    nameEl.className = 'cg-bf-name';
    nameEl.style.cssText = 'font-size:14px;color:#ffffff;font-weight:bold;';
    nameEl.textContent = 'Bowler';

    var figuresEl = document.createElement('span');
    figuresEl.className = 'cg-bf-figures';
    figuresEl.style.cssText = 'font-size:14px;color:#88aacc;font-weight:bold;';
    figuresEl.textContent = '0-0-0-0';

    topRow.appendChild(nameEl);
    topRow.appendChild(figuresEl);
    container.appendChild(topRow);
    this._nameEl = nameEl;
    this._figuresEl = figuresEl;

    var statsRow = document.createElement('div');
    statsRow.style.cssText =
      'display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;';

    var economyBox = document.createElement('div');
    economyBox.style.cssText = 'display:flex;align-items:center;gap:4px;';

    var econLabel = document.createElement('span');
    econLabel.style.cssText = 'font-size:10px;color:#666688;';
    econLabel.textContent = 'Econ:';

    var econValue = document.createElement('span');
    econValue.className = 'cg-bf-economy';
    econValue.style.cssText = 'font-size:13px;color:#88ccaa;font-weight:bold;transition:color 0.3s;';
    econValue.textContent = '0.00';

    economyBox.appendChild(econLabel);
    economyBox.appendChild(econValue);
    statsRow.appendChild(economyBox);
    this._economyEl = econValue;

    var spellLabel = document.createElement('span');
    spellLabel.style.cssText = 'font-size:10px;color:#666688;';
    spellLabel.textContent = 'This over:';
    statsRow.appendChild(spellLabel);

    container.appendChild(statsRow);

    var spellDots = document.createElement('div');
    spellDots.className = 'cg-bf-spell';
    spellDots.style.cssText = 'display:flex;gap:4px;align-items:center;';

    for (var i = 0; i < 6; i++) {
      var dotSlot = document.createElement('span');
      dotSlot.style.cssText =
        'display:inline-flex;align-items:center;justify-content:center;' +
        'width:18px;height:18px;border-radius:50%;font-size:9px;' +
        'background:#222233;color:#555566;border:1px solid #333344;';
      dotSlot.textContent = '\u2022';
      spellDots.appendChild(dotSlot);
    }

    container.appendChild(spellDots);
    this._spellDotsContainer = spellDots;

    this.element = container;
    return container;
  }

  update(bowlerStats) {
    if (!this.element || !bowlerStats) return;

    var name = bowlerStats.name || 'Bowler';
    var overs = bowlerStats.overs !== undefined ? bowlerStats.overs : 0;
    var maidens = bowlerStats.maidens !== undefined ? bowlerStats.maidens : 0;
    var runsConceded = bowlerStats.runsConceded !== undefined ? bowlerStats.runsConceded : 0;
    var wickets = bowlerStats.wickets !== undefined ? bowlerStats.wickets : 0;
    var currentOverBalls = bowlerStats.currentOverBalls || [];
    var economy = bowlerStats.economy;

    if (this._nameEl) {
      this._nameEl.textContent = name;
    }

    if (this._figuresEl) {
      this._figuresEl.textContent = overs + '-' + maidens + '-' + runsConceded + '-' + wickets;

      if (wickets >= 3) {
        this._figuresEl.style.color = '#ff8844';
      } else if (wickets >= 5) {
        this._figuresEl.style.color = '#ff4444';
      } else {
        this._figuresEl.style.color = '#88aacc';
      }
    }

    if (this._economyEl) {
      if (economy === undefined && overs > 0) {
        economy = runsConceded / overs;
      } else if (economy === undefined) {
        economy = 0;
      }

      this._economyEl.textContent = economy.toFixed(2);

      if (economy > 10) {
        this._economyEl.style.color = '#ff4444';
      } else if (economy > 8) {
        this._economyEl.style.color = '#ff8844';
      } else if (economy > 6) {
        this._economyEl.style.color = '#ffcc44';
      } else if (economy > 4) {
        this._economyEl.style.color = '#88ccaa';
      } else {
        this._economyEl.style.color = '#44cc66';
      }
    }

    if (this._spellDotsContainer) {
      var dots = this._spellDotsContainer.children;
      for (var i = 0; i < 6; i++) {
        var dot = dots[i];
        if (!dot) continue;

        if (i < currentOverBalls.length) {
          var info = this._ballInfo(currentOverBalls[i]);
          dot.textContent = info.label;
          dot.style.background = info.bg;
          dot.style.color = info.fg;
          dot.style.borderColor = info.border;
        } else {
          dot.textContent = '\u2022';
          dot.style.background = '#222233';
          dot.style.color = '#555566';
          dot.style.borderColor = '#333344';
        }
      }
    }
  }

  _ballInfo(outcome) {
    var s = String(outcome).toUpperCase().trim();
    switch (s) {
      case '0':
      case 'DOT':
        return { label: '\u2022', bg: '#333344', fg: '#888888', border: '#444455' };
      case '1':
      case 'SINGLE':
        return { label: '1', bg: '#2a2a44', fg: '#cccccc', border: '#444466' };
      case '2':
      case 'DOUBLE':
        return { label: '2', bg: '#1a3322', fg: '#44cc66', border: '#338844' };
      case '3':
      case 'TRIPLE':
        return { label: '3', bg: '#1a3322', fg: '#44cc66', border: '#338844' };
      case '4':
      case 'FOUR':
        return { label: '4', bg: '#3a2a00', fg: '#ffcc00', border: '#aa8800' };
      case '6':
      case 'SIX':
        return { label: '6', bg: '#3a1a00', fg: '#ff8800', border: '#aa5500' };
      case 'W':
      case 'WICKET':
        return { label: 'W', bg: '#3a1111', fg: '#ff3333', border: '#aa2222' };
      case 'WD':
      case 'WIDE':
        return { label: 'Wd', bg: '#1a2244', fg: '#4488ff', border: '#335599' };
      case 'NB':
      case 'NO_BALL':
        return { label: 'Nb', bg: '#1a2244', fg: '#4488ff', border: '#335599' };
      default:
        return { label: s, bg: '#2a2a44', fg: '#cccccc', border: '#444466' };
    }
  }

  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.element = null;
    this._nameEl = null;
    this._figuresEl = null;
    this._economyEl = null;
    this._spellDotsContainer = null;
  }
};
