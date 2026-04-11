window.CricketGame = window.CricketGame || {};

CricketGame.PartnershipDisplay = class {
  constructor() {
    this.element = null;
    this._summaryEl = null;
    this._bat1El = null;
    this._bat2El = null;
    this._barEl = null;
    this._bar1Fill = null;
    this._bar2Fill = null;
  }

  create() {
    var container = document.createElement('div');
    container.className = 'cg-partnership';
    container.style.cssText =
      'padding:8px 14px;background:rgba(20,20,40,0.85);border-radius:6px;' +
      'font-family:Arial,Helvetica,sans-serif;user-select:none;min-width:220px;';

    var header = document.createElement('div');
    header.style.cssText =
      'font-size:10px;color:#666688;text-transform:uppercase;' +
      'letter-spacing:1px;margin-bottom:4px;';
    header.textContent = 'Partnership';
    container.appendChild(header);

    var summary = document.createElement('div');
    summary.className = 'cg-part-summary';
    summary.style.cssText = 'font-size:15px;color:#ffffff;font-weight:bold;margin-bottom:6px;';
    summary.textContent = '0 runs (0 balls)';
    container.appendChild(summary);
    this._summaryEl = summary;

    var batsmenRow = document.createElement('div');
    batsmenRow.style.cssText = 'display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;';

    var bat1 = document.createElement('span');
    bat1.className = 'cg-part-bat1';
    bat1.style.cssText = 'color:#ffcc44;';
    bat1.textContent = 'Batsman 1: 0(0)';

    var bat2 = document.createElement('span');
    bat2.className = 'cg-part-bat2';
    bat2.style.cssText = 'color:#88aadd;';
    bat2.textContent = 'Batsman 2: 0(0)';

    batsmenRow.appendChild(bat1);
    batsmenRow.appendChild(bat2);
    container.appendChild(batsmenRow);
    this._bat1El = bat1;
    this._bat2El = bat2;

    var barContainer = document.createElement('div');
    barContainer.style.cssText =
      'display:flex;height:6px;border-radius:3px;overflow:hidden;' +
      'background:#222233;';

    var bar1 = document.createElement('div');
    bar1.className = 'cg-part-bar1';
    bar1.style.cssText =
      'height:100%;background:#ffcc44;transition:width 0.3s ease;width:50%;';

    var bar2 = document.createElement('div');
    bar2.className = 'cg-part-bar2';
    bar2.style.cssText =
      'height:100%;background:#5588cc;transition:width 0.3s ease;width:50%;';

    barContainer.appendChild(bar1);
    barContainer.appendChild(bar2);
    container.appendChild(barContainer);
    this._bar1Fill = bar1;
    this._bar2Fill = bar2;
    this._barEl = barContainer;

    var runRate = document.createElement('div');
    runRate.className = 'cg-part-rr';
    runRate.style.cssText = 'font-size:10px;color:#666688;margin-top:4px;text-align:right;';
    runRate.textContent = '';
    container.appendChild(runRate);

    this.element = container;
    return container;
  }

  update(partnership) {
    if (!this.element || !partnership) return;

    var totalRuns = partnership.runs !== undefined ? partnership.runs : 0;
    var totalBalls = partnership.balls !== undefined ? partnership.balls : 0;

    if (this._summaryEl) {
      this._summaryEl.textContent = totalRuns + ' runs (' + totalBalls + ' balls)';
    }

    var bat1Name = '';
    var bat1Runs = 0;
    var bat1Balls = 0;
    var bat2Name = '';
    var bat2Runs = 0;
    var bat2Balls = 0;

    if (partnership.batsman1) {
      bat1Name = partnership.batsman1.name || 'Batsman 1';
      bat1Runs = partnership.batsman1.runs !== undefined ? partnership.batsman1.runs : 0;
      bat1Balls = partnership.batsman1.balls !== undefined ? partnership.batsman1.balls : 0;
    }

    if (partnership.batsman2) {
      bat2Name = partnership.batsman2.name || 'Batsman 2';
      bat2Runs = partnership.batsman2.runs !== undefined ? partnership.batsman2.runs : 0;
      bat2Balls = partnership.batsman2.balls !== undefined ? partnership.batsman2.balls : 0;
    }

    if (this._bat1El) {
      this._bat1El.textContent = bat1Name + ': ' + bat1Runs + '(' + bat1Balls + ')';
    }
    if (this._bat2El) {
      this._bat2El.textContent = bat2Name + ': ' + bat2Runs + '(' + bat2Balls + ')';
    }

    var total = bat1Runs + bat2Runs;
    if (total > 0 && this._bar1Fill && this._bar2Fill) {
      var pct1 = (bat1Runs / total) * 100;
      var pct2 = (bat2Runs / total) * 100;
      this._bar1Fill.style.width = pct1.toFixed(1) + '%';
      this._bar2Fill.style.width = pct2.toFixed(1) + '%';
    } else if (this._bar1Fill && this._bar2Fill) {
      this._bar1Fill.style.width = '50%';
      this._bar2Fill.style.width = '50%';
    }

    var rrEl = this.element.querySelector('.cg-part-rr');
    if (rrEl && totalBalls > 0) {
      var partRR = (totalRuns / (totalBalls / 6)).toFixed(2);
      rrEl.textContent = 'Partnership RR: ' + partRR;
    } else if (rrEl) {
      rrEl.textContent = '';
    }
  }

  reset() {
    if (this._summaryEl) {
      this._summaryEl.textContent = '0 runs (0 balls)';
    }
    if (this._bat1El) {
      this._bat1El.textContent = 'Batsman 1: 0(0)';
    }
    if (this._bat2El) {
      this._bat2El.textContent = 'Batsman 2: 0(0)';
    }
    if (this._bar1Fill) {
      this._bar1Fill.style.width = '50%';
    }
    if (this._bar2Fill) {
      this._bar2Fill.style.width = '50%';
    }
    var rrEl = this.element ? this.element.querySelector('.cg-part-rr') : null;
    if (rrEl) {
      rrEl.textContent = '';
    }
  }

  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.element = null;
    this._summaryEl = null;
    this._bat1El = null;
    this._bat2El = null;
    this._barEl = null;
    this._bar1Fill = null;
    this._bar2Fill = null;
  }
};
