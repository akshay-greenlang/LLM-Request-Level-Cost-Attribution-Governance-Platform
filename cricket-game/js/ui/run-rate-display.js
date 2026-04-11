window.CricketGame = window.CricketGame || {};

CricketGame.RunRateDisplay = class {
  constructor() {
    this.element = null;
    this._crrValueEl = null;
    this._rrrContainer = null;
    this._rrrValueEl = null;
  }

  create() {
    var container = document.createElement('div');
    container.className = 'cg-run-rate';
    container.style.cssText =
      'display:flex;align-items:center;gap:14px;padding:6px 14px;' +
      'background:rgba(20,20,40,0.85);border-radius:6px;' +
      'font-family:Arial,Helvetica,sans-serif;font-size:13px;user-select:none;';

    var crrBox = document.createElement('div');
    crrBox.style.cssText = 'display:flex;align-items:center;gap:4px;';

    var crrLabel = document.createElement('span');
    crrLabel.style.cssText = 'color:#888899;font-size:11px;';
    crrLabel.textContent = 'CRR:';

    var crrValue = document.createElement('span');
    crrValue.className = 'cg-rr-crr';
    crrValue.style.cssText = 'color:#ffffff;font-weight:bold;font-size:14px;';
    crrValue.textContent = '0.00';

    crrBox.appendChild(crrLabel);
    crrBox.appendChild(crrValue);
    container.appendChild(crrBox);
    this._crrValueEl = crrValue;

    var separator = document.createElement('span');
    separator.style.cssText = 'color:#444466;font-size:16px;';
    separator.textContent = '|';
    container.appendChild(separator);

    var rrrBox = document.createElement('div');
    rrrBox.className = 'cg-rr-rrr-container';
    rrrBox.style.cssText = 'display:none;align-items:center;gap:4px;';

    var rrrLabel = document.createElement('span');
    rrrLabel.style.cssText = 'color:#888899;font-size:11px;';
    rrrLabel.textContent = 'RRR:';

    var rrrValue = document.createElement('span');
    rrrValue.className = 'cg-rr-rrr';
    rrrValue.style.cssText = 'color:#44cc66;font-weight:bold;font-size:14px;transition:color 0.3s;';
    rrrValue.textContent = '0.00';

    rrrBox.appendChild(rrrLabel);
    rrrBox.appendChild(rrrValue);
    container.appendChild(rrrBox);
    this._rrrContainer = rrrBox;
    this._rrrValueEl = rrrValue;

    var diffBox = document.createElement('div');
    diffBox.className = 'cg-rr-diff';
    diffBox.style.cssText = 'display:none;align-items:center;gap:4px;margin-left:6px;';

    var diffArrow = document.createElement('span');
    diffArrow.className = 'cg-rr-diff-arrow';
    diffArrow.style.cssText = 'font-size:10px;';
    diffArrow.textContent = '';

    var diffValue = document.createElement('span');
    diffValue.className = 'cg-rr-diff-value';
    diffValue.style.cssText = 'font-size:11px;color:#888899;';
    diffValue.textContent = '';

    diffBox.appendChild(diffArrow);
    diffBox.appendChild(diffValue);
    container.appendChild(diffBox);

    this.element = container;
    return container;
  }

  update(currentRunRate, requiredRunRate) {
    if (!this.element) return;

    var crr = typeof currentRunRate === 'number' ? currentRunRate : 0;
    if (this._crrValueEl) {
      this._crrValueEl.textContent = crr.toFixed(2);

      if (crr >= 10) {
        this._crrValueEl.style.color = '#ff8844';
      } else if (crr >= 7) {
        this._crrValueEl.style.color = '#ffcc44';
      } else {
        this._crrValueEl.style.color = '#ffffff';
      }
    }

    var diffBox = this.element.querySelector('.cg-rr-diff');

    if (requiredRunRate !== undefined && requiredRunRate !== null) {
      var rrr = typeof requiredRunRate === 'number' ? requiredRunRate : 0;

      if (this._rrrContainer) {
        this._rrrContainer.style.display = 'flex';
      }

      if (this._rrrValueEl) {
        this._rrrValueEl.textContent = rrr.toFixed(2);

        if (rrr > 12) {
          this._rrrValueEl.style.color = '#ff3333';
        } else if (rrr > 8) {
          this._rrrValueEl.style.color = '#ff8844';
        } else if (rrr > 6) {
          this._rrrValueEl.style.color = '#ffcc44';
        } else {
          this._rrrValueEl.style.color = '#44cc66';
        }
      }

      if (diffBox) {
        diffBox.style.display = 'flex';
        var diff = rrr - crr;
        var arrowEl = diffBox.querySelector('.cg-rr-diff-arrow');
        var valueEl = diffBox.querySelector('.cg-rr-diff-value');

        if (arrowEl && valueEl) {
          if (diff > 0.5) {
            arrowEl.textContent = '\u25B2';
            arrowEl.style.color = '#ff4444';
            valueEl.textContent = '+' + diff.toFixed(2);
            valueEl.style.color = '#ff6666';
          } else if (diff < -0.5) {
            arrowEl.textContent = '\u25BC';
            arrowEl.style.color = '#44cc66';
            valueEl.textContent = diff.toFixed(2);
            valueEl.style.color = '#44cc66';
          } else {
            arrowEl.textContent = '\u25CF';
            arrowEl.style.color = '#ffcc44';
            valueEl.textContent = diff.toFixed(2);
            valueEl.style.color = '#ffcc44';
          }
        }
      }
    } else {
      if (this._rrrContainer) {
        this._rrrContainer.style.display = 'none';
      }
      if (diffBox) {
        diffBox.style.display = 'none';
      }
    }
  }

  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.element = null;
    this._crrValueEl = null;
    this._rrrContainer = null;
    this._rrrValueEl = null;
  }
};
