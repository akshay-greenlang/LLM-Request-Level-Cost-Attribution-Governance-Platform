window.CricketGame = window.CricketGame || {};

CricketGame.MiniScorecard = class {
  constructor() {
    this.element = null;
    this._expanded = false;
    this._toggleBtn = null;
    this._panel = null;
    this._battingBody = null;
    this._fowBody = null;
    this._bowlingBody = null;
  }

  create() {
    var container = document.createElement('div');
    container.className = 'cg-mini-scorecard';
    container.style.cssText =
      'position:relative;font-family:Arial,Helvetica,sans-serif;user-select:none;';

    var btn = document.createElement('button');
    btn.className = 'cg-ms-toggle';
    btn.type = 'button';
    btn.style.cssText =
      'display:flex;align-items:center;gap:6px;padding:6px 14px;' +
      'background:rgba(20,20,40,0.9);color:#aaaacc;border:1px solid #333355;' +
      'border-radius:6px;cursor:pointer;font-family:inherit;font-size:12px;' +
      'transition:background 0.2s;';

    var iconSpan = document.createElement('span');
    iconSpan.style.cssText = 'font-size:14px;';
    iconSpan.textContent = '\u25B6';

    var labelSpan = document.createElement('span');
    labelSpan.textContent = 'Scorecard';

    btn.appendChild(iconSpan);
    btn.appendChild(labelSpan);
    container.appendChild(btn);
    this._toggleBtn = btn;

    var self = this;
    btn.addEventListener('click', function() {
      self.toggle();
    });
    btn.addEventListener('mouseenter', function() {
      btn.style.background = 'rgba(40,40,70,0.95)';
    });
    btn.addEventListener('mouseleave', function() {
      btn.style.background = 'rgba(20,20,40,0.9)';
    });

    var panel = document.createElement('div');
    panel.className = 'cg-ms-panel';
    panel.style.cssText =
      'display:none;position:absolute;bottom:100%;left:0;margin-bottom:4px;' +
      'background:rgba(16,16,32,0.96);border:1px solid #333355;border-radius:8px;' +
      'padding:12px;min-width:340px;max-height:420px;overflow-y:auto;' +
      'box-shadow:0 4px 20px rgba(0,0,0,0.6);z-index:100;';
    container.appendChild(panel);
    this._panel = panel;

    this._buildBattingSection(panel);
    this._buildFowSection(panel);
    this._buildBowlingSection(panel);

    this.element = container;
    return container;
  }

  _buildBattingSection(panel) {
    var section = document.createElement('div');
    section.style.cssText = 'margin-bottom:10px;';

    var title = document.createElement('div');
    title.style.cssText =
      'font-size:11px;color:#666688;text-transform:uppercase;' +
      'letter-spacing:1px;margin-bottom:6px;border-bottom:1px solid #282840;' +
      'padding-bottom:4px;';
    title.textContent = 'Batting';
    section.appendChild(title);

    var table = document.createElement('table');
    table.style.cssText = 'width:100%;border-collapse:collapse;font-size:12px;';

    var thead = document.createElement('thead');
    var headRow = document.createElement('tr');
    var cols = ['Batsman', 'R', 'B', '4s', '6s', 'SR'];
    for (var i = 0; i < cols.length; i++) {
      var th = document.createElement('th');
      th.style.cssText =
        'text-align:' + (i === 0 ? 'left' : 'right') + ';' +
        'padding:2px 4px;color:#555577;font-weight:normal;font-size:10px;';
      th.textContent = cols[i];
      headRow.appendChild(th);
    }
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    tbody.className = 'cg-ms-batting-body';
    table.appendChild(tbody);
    this._battingBody = tbody;

    section.appendChild(table);
    panel.appendChild(section);
  }

  _buildFowSection(panel) {
    var section = document.createElement('div');
    section.style.cssText = 'margin-bottom:10px;';

    var title = document.createElement('div');
    title.style.cssText =
      'font-size:11px;color:#666688;text-transform:uppercase;' +
      'letter-spacing:1px;margin-bottom:4px;border-bottom:1px solid #282840;' +
      'padding-bottom:4px;';
    title.textContent = 'Fall of Wickets';
    section.appendChild(title);

    var fowContainer = document.createElement('div');
    fowContainer.className = 'cg-ms-fow-body';
    fowContainer.style.cssText = 'font-size:11px;color:#888899;line-height:1.6;';
    section.appendChild(fowContainer);
    this._fowBody = fowContainer;

    panel.appendChild(section);
  }

  _buildBowlingSection(panel) {
    var section = document.createElement('div');

    var title = document.createElement('div');
    title.style.cssText =
      'font-size:11px;color:#666688;text-transform:uppercase;' +
      'letter-spacing:1px;margin-bottom:6px;border-bottom:1px solid #282840;' +
      'padding-bottom:4px;';
    title.textContent = 'Bowling';
    section.appendChild(title);

    var table = document.createElement('table');
    table.style.cssText = 'width:100%;border-collapse:collapse;font-size:12px;';

    var thead = document.createElement('thead');
    var headRow = document.createElement('tr');
    var cols = ['Bowler', 'O', 'M', 'R', 'W', 'Econ'];
    for (var i = 0; i < cols.length; i++) {
      var th = document.createElement('th');
      th.style.cssText =
        'text-align:' + (i === 0 ? 'left' : 'right') + ';' +
        'padding:2px 4px;color:#555577;font-weight:normal;font-size:10px;';
      th.textContent = cols[i];
      headRow.appendChild(th);
    }
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    tbody.className = 'cg-ms-bowling-body';
    table.appendChild(tbody);
    this._bowlingBody = tbody;

    section.appendChild(table);
    panel.appendChild(section);
  }

  update(matchState) {
    if (!this.element || !matchState) return;

    this._updateBatting(matchState.battingOrder || []);
    this._updateFow(matchState.fallOfWickets || []);
    this._updateBowling(matchState.bowlingFigures || []);
  }

  _updateBatting(battingOrder) {
    if (!this._battingBody) return;

    while (this._battingBody.firstChild) {
      this._battingBody.removeChild(this._battingBody.firstChild);
    }

    for (var i = 0; i < battingOrder.length; i++) {
      var bat = battingOrder[i];
      var tr = document.createElement('tr');

      var isActive = bat.status === 'batting' || bat.status === 'not out';
      var isDismissed = bat.status === 'out' || (bat.dismissal && bat.dismissal !== '');

      tr.style.cssText = isDismissed
        ? 'color:#777788;'
        : isActive ? 'color:#ffffff;' : 'color:#999999;';

      var nameTd = document.createElement('td');
      nameTd.style.cssText = 'padding:2px 4px;text-align:left;max-width:140px;';

      var nameText = document.createElement('span');
      nameText.textContent = bat.name || 'Batsman ' + (i + 1);
      nameTd.appendChild(nameText);

      if (bat.dismissal && bat.dismissal !== '' && bat.dismissal !== 'not out') {
        var dismissalSpan = document.createElement('div');
        dismissalSpan.style.cssText = 'font-size:9px;color:#666677;';
        dismissalSpan.textContent = bat.dismissal;
        nameTd.appendChild(dismissalSpan);
      } else if (isActive) {
        var badge = document.createElement('span');
        badge.style.cssText = 'font-size:9px;color:#44cc66;margin-left:4px;';
        badge.textContent = bat.isStriker ? '*' : '';
        nameTd.appendChild(badge);
      }

      tr.appendChild(nameTd);

      var runs = bat.runs !== undefined ? bat.runs : 0;
      var balls = bat.balls !== undefined ? bat.balls : 0;
      var fours = bat.fours !== undefined ? bat.fours : 0;
      var sixes = bat.sixes !== undefined ? bat.sixes : 0;
      var sr = balls > 0 ? ((runs / balls) * 100).toFixed(1) : '0.0';

      var values = [runs, balls, fours, sixes, sr];
      for (var v = 0; v < values.length; v++) {
        var td = document.createElement('td');
        td.style.cssText = 'padding:2px 4px;text-align:right;';
        if (v === 0 && runs >= 50) {
          td.style.color = '#ffcc44';
          td.style.fontWeight = 'bold';
        }
        if (v === 0 && runs >= 100) {
          td.style.color = '#ff8844';
        }
        td.textContent = String(values[v]);
        tr.appendChild(td);
      }

      this._battingBody.appendChild(tr);
    }

    if (battingOrder.length === 0) {
      var emptyRow = document.createElement('tr');
      var emptyTd = document.createElement('td');
      emptyTd.colSpan = 6;
      emptyTd.style.cssText = 'padding:6px 4px;color:#555566;text-align:center;font-size:11px;';
      emptyTd.textContent = 'No batting data';
      emptyRow.appendChild(emptyTd);
      this._battingBody.appendChild(emptyRow);
    }
  }

  _updateFow(fallOfWickets) {
    if (!this._fowBody) return;

    while (this._fowBody.firstChild) {
      this._fowBody.removeChild(this._fowBody.firstChild);
    }

    if (fallOfWickets.length === 0) {
      var empty = document.createElement('span');
      empty.style.cssText = 'color:#555566;font-size:11px;';
      empty.textContent = 'No wickets fallen';
      this._fowBody.appendChild(empty);
      return;
    }

    for (var i = 0; i < fallOfWickets.length; i++) {
      var fow = fallOfWickets[i];
      var entry = document.createElement('span');
      entry.style.cssText = 'margin-right:8px;';

      var wicketNum = document.createElement('span');
      wicketNum.style.cssText = 'color:#cc5555;font-weight:bold;';
      wicketNum.textContent = (i + 1) + '-';

      var scoreText = document.createElement('span');
      scoreText.textContent = (fow.score !== undefined ? fow.score : '?');

      var playerText = document.createElement('span');
      playerText.style.cssText = 'color:#777788;font-size:10px;';
      playerText.textContent = fow.batsmanName ? ' (' + fow.batsmanName + ', ' + (fow.overs || '?') + ' ov)' : '';

      entry.appendChild(wicketNum);
      entry.appendChild(scoreText);
      entry.appendChild(playerText);

      if (i < fallOfWickets.length - 1) {
        var comma = document.createElement('span');
        comma.style.cssText = 'color:#444455;margin-right:2px;';
        comma.textContent = ',';
        entry.appendChild(comma);
      }

      this._fowBody.appendChild(entry);
    }
  }

  _updateBowling(bowlingFigures) {
    if (!this._bowlingBody) return;

    while (this._bowlingBody.firstChild) {
      this._bowlingBody.removeChild(this._bowlingBody.firstChild);
    }

    for (var i = 0; i < bowlingFigures.length; i++) {
      var bowl = bowlingFigures[i];
      var tr = document.createElement('tr');

      var isCurrent = bowl.isCurrent || false;
      tr.style.cssText = isCurrent ? 'color:#ffffff;' : 'color:#aaaabb;';

      var nameTd = document.createElement('td');
      nameTd.style.cssText = 'padding:2px 4px;text-align:left;';
      nameTd.textContent = bowl.name || 'Bowler ' + (i + 1);
      if (isCurrent) {
        var currentBadge = document.createElement('span');
        currentBadge.style.cssText = 'font-size:9px;color:#44cc66;margin-left:4px;';
        currentBadge.textContent = '*';
        nameTd.appendChild(currentBadge);
      }
      tr.appendChild(nameTd);

      var overs = bowl.overs !== undefined ? bowl.overs : 0;
      var maidens = bowl.maidens !== undefined ? bowl.maidens : 0;
      var runs = bowl.runsConceded !== undefined ? bowl.runsConceded : 0;
      var wickets = bowl.wickets !== undefined ? bowl.wickets : 0;
      var econ = overs > 0 ? (runs / overs).toFixed(1) : '0.0';

      var values = [overs, maidens, runs, wickets, econ];
      for (var v = 0; v < values.length; v++) {
        var td = document.createElement('td');
        td.style.cssText = 'padding:2px 4px;text-align:right;';

        if (v === 3 && wickets >= 3) {
          td.style.color = '#ff8844';
          td.style.fontWeight = 'bold';
        }
        if (v === 3 && wickets >= 5) {
          td.style.color = '#ff4444';
        }

        if (v === 4) {
          var econNum = parseFloat(econ);
          if (econNum > 10) {
            td.style.color = '#ff4444';
          } else if (econNum > 8) {
            td.style.color = '#ff8844';
          } else if (econNum < 5) {
            td.style.color = '#44cc66';
          }
        }

        td.textContent = String(values[v]);
        tr.appendChild(td);
      }

      this._bowlingBody.appendChild(tr);
    }

    if (bowlingFigures.length === 0) {
      var emptyRow = document.createElement('tr');
      var emptyTd = document.createElement('td');
      emptyTd.colSpan = 6;
      emptyTd.style.cssText = 'padding:6px 4px;color:#555566;text-align:center;font-size:11px;';
      emptyTd.textContent = 'No bowling data';
      emptyRow.appendChild(emptyTd);
      this._bowlingBody.appendChild(emptyRow);
    }
  }

  toggle() {
    this._expanded = !this._expanded;

    if (this._panel) {
      this._panel.style.display = this._expanded ? 'block' : 'none';
    }

    if (this._toggleBtn) {
      var icon = this._toggleBtn.querySelector('span');
      if (icon) {
        icon.textContent = this._expanded ? '\u25BC' : '\u25B6';
      }
    }
  }

  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.element = null;
    this._toggleBtn = null;
    this._panel = null;
    this._battingBody = null;
    this._fowBody = null;
    this._bowlingBody = null;
  }
};
