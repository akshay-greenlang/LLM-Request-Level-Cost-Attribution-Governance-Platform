window.CricketGame = window.CricketGame || {};

CricketGame.OverTracker = class {
  constructor() {
    this.element = null;
    this._dotsContainer = null;
    this._overLabel = null;
  }

  create() {
    var container = document.createElement('div');
    container.className = 'cg-over-tracker';
    container.style.cssText =
      'display:flex;align-items:center;gap:6px;padding:6px 12px;' +
      'background:rgba(20,20,40,0.85);border-radius:6px;' +
      'font-family:Arial,Helvetica,sans-serif;user-select:none;';

    var label = document.createElement('span');
    label.className = 'cg-ot-label';
    label.style.cssText = 'font-size:11px;color:#888899;margin-right:4px;';
    label.textContent = 'This Over:';
    container.appendChild(label);

    this._overLabel = label;

    var dotsRow = document.createElement('div');
    dotsRow.className = 'cg-ot-dots';
    dotsRow.style.cssText = 'display:flex;gap:5px;align-items:center;';
    container.appendChild(dotsRow);

    this._dotsContainer = dotsRow;
    this.element = container;
    return container;
  }

  update(currentOverBalls) {
    if (!this._dotsContainer) return;

    while (this._dotsContainer.firstChild) {
      this._dotsContainer.removeChild(this._dotsContainer.firstChild);
    }

    if (!currentOverBalls || currentOverBalls.length === 0) return;

    for (var i = 0; i < currentOverBalls.length; i++) {
      var dot = this._createDot(currentOverBalls[i], false);
      this._dotsContainer.appendChild(dot);
    }
  }

  addBall(outcome) {
    if (!this._dotsContainer) return;

    var dot = this._createDot(outcome, true);
    this._dotsContainer.appendChild(dot);
  }

  newOver() {
    if (!this._dotsContainer) return;
    while (this._dotsContainer.firstChild) {
      this._dotsContainer.removeChild(this._dotsContainer.firstChild);
    }
  }

  _createDot(outcome, animate) {
    var dot = document.createElement('span');
    var info = this._getOutcomeInfo(outcome);

    dot.style.cssText =
      'display:inline-flex;align-items:center;justify-content:center;' +
      'width:26px;height:26px;border-radius:50%;font-size:11px;font-weight:bold;' +
      'color:' + info.textColor + ';' +
      'background:' + info.bgColor + ';' +
      'border:2px solid ' + info.borderColor + ';' +
      'line-height:1;';

    dot.textContent = info.label;

    if (animate) {
      dot.style.transform = 'scale(0)';
      dot.style.transition = 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1)';
      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          dot.style.transform = 'scale(1)';
        });
      });
    }

    return dot;
  }

  _getOutcomeInfo(outcome) {
    var normalized = String(outcome).toUpperCase().trim();
    var info = { label: '', bgColor: '', textColor: '', borderColor: '' };

    switch (normalized) {
      case 'DOT':
      case '0':
        info.label = '\u2022';
        info.bgColor = '#444455';
        info.textColor = '#aaaaaa';
        info.borderColor = '#555566';
        break;
      case '1':
      case 'SINGLE':
        info.label = '1';
        info.bgColor = '#333344';
        info.textColor = '#ffffff';
        info.borderColor = '#555577';
        break;
      case '2':
      case 'DOUBLE':
        info.label = '2';
        info.bgColor = '#1a4422';
        info.textColor = '#44dd66';
        info.borderColor = '#33aa44';
        break;
      case '3':
      case 'TRIPLE':
        info.label = '3';
        info.bgColor = '#1a4422';
        info.textColor = '#44dd66';
        info.borderColor = '#33aa44';
        break;
      case '4':
      case 'FOUR':
        info.label = '4';
        info.bgColor = '#443300';
        info.textColor = '#ffcc00';
        info.borderColor = '#cc9900';
        break;
      case '6':
      case 'SIX':
        info.label = '6';
        info.bgColor = '#442200';
        info.textColor = '#ff8800';
        info.borderColor = '#cc6600';
        break;
      case 'W':
      case 'WICKET':
        info.label = 'W';
        info.bgColor = '#441111';
        info.textColor = '#ff3333';
        info.borderColor = '#cc2222';
        break;
      case 'WD':
      case 'WIDE':
        info.label = 'Wd';
        info.bgColor = '#1a2244';
        info.textColor = '#4488ff';
        info.borderColor = '#3366cc';
        break;
      case 'NB':
      case 'NO_BALL':
      case 'NOBALL':
        info.label = 'Nb';
        info.bgColor = '#1a2244';
        info.textColor = '#4488ff';
        info.borderColor = '#3366cc';
        break;
      case 'LB':
      case 'LEG_BYE':
        info.label = 'Lb';
        info.bgColor = '#333344';
        info.textColor = '#cc88ff';
        info.borderColor = '#8855aa';
        break;
      case 'B':
      case 'BYE':
        info.label = 'B';
        info.bgColor = '#333344';
        info.textColor = '#88ccff';
        info.borderColor = '#5588aa';
        break;
      default:
        info.label = String(outcome);
        info.bgColor = '#333344';
        info.textColor = '#cccccc';
        info.borderColor = '#555566';
    }

    return info;
  }

  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.element = null;
    this._dotsContainer = null;
    this._overLabel = null;
  }
};
