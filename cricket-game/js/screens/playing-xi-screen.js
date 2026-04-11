/**
 * CricketGame.PlayingXIScreen
 * Playing XI reveal with two side-by-side columns.
 * Each player card slides in with staggered animation.
 * Auto-selects 11 players from each team roster.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.PlayingXIScreen = (function () {

  var ROLE_COLORS = {
    batsman: '#42a5f5',
    bowler: '#ef5350',
    allrounder: '#ab47bc',
    keeper: '#66bb6a',
    'wicketkeeper-batsman': '#66bb6a',
    'batting-allrounder': '#ab47bc',
    'bowling-allrounder': '#ab47bc'
  };

  var ROLE_LABELS = {
    batsman: 'BAT',
    bowler: 'BOWL',
    allrounder: 'ALL',
    keeper: 'WK',
    'wicketkeeper-batsman': 'WK',
    'batting-allrounder': 'ALL',
    'bowling-allrounder': 'ALL'
  };

  /**
   * Auto-select a balanced XI from a team roster.
   * Target composition: 1 keeper, 4-5 batsmen, 2-3 allrounders, 3-4 bowlers.
   */
  function selectPlayingXI(teamId) {
    var players = CricketGame.Players || {};
    var roster = [];
    var keys = Object.keys(players);

    for (var i = 0; i < keys.length; i++) {
      var p = players[keys[i]];
      if (p && p.team === teamId) {
        roster.push(Object.assign({ _id: keys[i] }, p));
      }
    }

    // If no player data, generate placeholder roster
    if (roster.length < 11) {
      roster = _generatePlaceholderRoster(teamId);
    }

    // Categorise
    var keepers = [], batsmen = [], allrounders = [], bowlers = [];
    for (var j = 0; j < roster.length; j++) {
      var r = (roster[j].role || '').toLowerCase();
      if (r === 'keeper' || r === 'wicketkeeper-batsman' || roster[j].isKeeper) {
        keepers.push(roster[j]);
      } else if (r === 'batsman') {
        batsmen.push(roster[j]);
      } else if (r === 'allrounder' || r === 'batting-allrounder' || r === 'bowling-allrounder') {
        allrounders.push(roster[j]);
      } else if (r === 'bowler') {
        bowlers.push(roster[j]);
      } else {
        batsmen.push(roster[j]); // default bucket
      }
    }

    // Sort each group by overall rating descending
    var sortByRating = function (a, b) {
      return ((b.overallRating || b.battingRating || 0) - (a.overallRating || a.battingRating || 0));
    };
    keepers.sort(sortByRating);
    batsmen.sort(sortByRating);
    allrounders.sort(sortByRating);
    bowlers.sort(sortByRating);

    // Build XI
    var xi = [];

    // 1 keeper
    if (keepers.length > 0) {
      xi.push(Object.assign({}, keepers[0], { isKeeper: true, displayRole: 'keeper' }));
    }

    // 4-5 batsmen
    var batCount = Math.min(batsmen.length, 5);
    for (var b = 0; b < batCount && xi.length < 11; b++) {
      xi.push(Object.assign({}, batsmen[b], { displayRole: 'batsman' }));
    }

    // 2-3 allrounders
    var arCount = Math.min(allrounders.length, 3);
    for (var a = 0; a < arCount && xi.length < 11; a++) {
      xi.push(Object.assign({}, allrounders[a], { displayRole: 'allrounder' }));
    }

    // Fill rest with bowlers
    for (var bw = 0; bw < bowlers.length && xi.length < 11; bw++) {
      xi.push(Object.assign({}, bowlers[bw], { displayRole: 'bowler' }));
    }

    // If still not 11, fill from remaining players
    var all = batsmen.concat(allrounders).concat(bowlers).concat(keepers);
    for (var f = 0; f < all.length && xi.length < 11; f++) {
      var exists = false;
      for (var e = 0; e < xi.length; e++) {
        if (xi[e]._id === all[f]._id || xi[e].name === all[f].name) { exists = true; break; }
      }
      if (!exists) xi.push(Object.assign({}, all[f], { displayRole: all[f].role || 'batsman' }));
    }

    // Mark captain (first batsman or highest rated)
    if (xi.length > 0) {
      xi[0].isCaptain = true;
    }

    return xi;
  }

  function _generatePlaceholderRoster(teamId) {
    var teams = CricketGame.Teams || {};
    var team = teams[teamId] || {};
    var teamName = team.name || teamId;
    var roles = [
      'keeper', 'batsman', 'batsman', 'batsman', 'batsman', 'batsman',
      'allrounder', 'allrounder', 'bowler', 'bowler', 'bowler',
      'bowler', 'bowler', 'allrounder', 'batsman'
    ];
    var roster = [];
    for (var i = 0; i < 15; i++) {
      roster.push({
        _id: teamId + '_player_' + i,
        name: teamName + ' Player ' + (i + 1),
        team: teamId,
        role: roles[i] || 'batsman',
        isKeeper: (roles[i] === 'keeper'),
        battingRating: 50 + Math.floor(Math.random() * 40),
        bowlingRating: 30 + Math.floor(Math.random() * 50),
        overallRating: 50 + Math.floor(Math.random() * 40)
      });
    }
    return roster;
  }

  function PlayingXIScreen() {
    this.container = null;
    this.root = null;
    this._boundListeners = [];
    this._animTimers = [];
  }

  PlayingXIScreen.prototype.mount = function (container) {
    this.container = container;
    var self = this;

    var playerTeamId = CricketGame.GameState.getData('playerTeam') || 'IND';
    var opponentTeamId = CricketGame.GameState.getData('opponentTeam') || 'AUS';
    var teams = CricketGame.Teams || {};
    var playerTeam = teams[playerTeamId] || {};
    var opponentTeam = teams[opponentTeamId] || {};

    // Select playing XIs
    var playerXI = selectPlayingXI(playerTeamId);
    var opponentXI = selectPlayingXI(opponentTeamId);

    // Store in GameState
    CricketGame.GameState.setData('playerXI', playerXI);
    CricketGame.GameState.setData('opponentXI', opponentXI);

    var root = document.createElement('div');
    root.className = 'playing-xi-screen';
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
      'text-align:center;padding:1rem;border-bottom:1px solid rgba(255,255,255,0.08)'
    ].join(';');
    var titleEl = document.createElement('h2');
    titleEl.textContent = 'PLAYING XI';
    titleEl.style.cssText = 'margin:0;font-size:1.4rem;letter-spacing:0.1em;color:#FFD700';
    header.appendChild(titleEl);
    root.appendChild(header);

    // Main area - two columns
    var mainArea = document.createElement('div');
    mainArea.style.cssText = [
      'flex:1;display:flex;gap:1.5rem;padding:1rem 1.5rem;overflow:hidden'
    ].join(';');

    // Helper to build a team column
    function buildTeamColumn(team, xi, side) {
      var col = document.createElement('div');
      col.style.cssText = 'flex:1;display:flex;flex-direction:column;overflow-y:auto';

      // Team header
      var teamHeader = document.createElement('div');
      teamHeader.style.cssText = [
        'display:flex;align-items:center;gap:10px;padding:10px;margin-bottom:8px',
        'border-radius:8px;background:rgba(255,255,255,0.05)'
      ].join(';');

      var flagEl = document.createElement('span');
      flagEl.textContent = team.flag || '';
      flagEl.style.fontSize = '1.8rem';
      teamHeader.appendChild(flagEl);

      var nameEl = document.createElement('span');
      nameEl.textContent = team.name || team.shortName || '';
      nameEl.style.cssText = 'font-size:1.1rem;font-weight:700;letter-spacing:0.06em';
      teamHeader.appendChild(nameEl);

      col.appendChild(teamHeader);

      // Player cards
      for (var p = 0; p < xi.length && p < 11; p++) {
        (function (player, index) {
          var card = document.createElement('div');
          card.style.cssText = [
            'display:flex;align-items:center;gap:10px;padding:10px 12px',
            'margin-bottom:4px;border-radius:8px',
            'background:rgba(255,255,255,0.03)',
            'border:1px solid rgba(255,255,255,0.06)',
            'opacity:0;transform:translateY(20px)',
            'transition:opacity 0.4s ease,transform 0.4s ease'
          ].join(';');

          // Number
          var numEl = document.createElement('span');
          numEl.textContent = String(index + 1);
          numEl.style.cssText = [
            'width:24px;height:24px;border-radius:50%;display:flex',
            'align-items:center;justify-content:center;font-size:0.7rem',
            'font-weight:700;background:rgba(255,255,255,0.1);flex-shrink:0'
          ].join(';');
          card.appendChild(numEl);

          // Name + tags
          var infoDiv = document.createElement('div');
          infoDiv.style.cssText = 'flex:1;min-width:0';

          var nameRow = document.createElement('div');
          nameRow.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap';

          var pName = document.createElement('span');
          pName.textContent = player.name || 'Player ' + (index + 1);
          pName.style.cssText = 'font-size:0.85rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
          nameRow.appendChild(pName);

          if (player.isCaptain) {
            var capBadge = document.createElement('span');
            capBadge.textContent = '(c)';
            capBadge.style.cssText = 'font-size:0.7rem;color:#FFD700;font-weight:700';
            nameRow.appendChild(capBadge);
          }
          if (player.isKeeper) {
            var wkBadge = document.createElement('span');
            wkBadge.textContent = '(wk)';
            wkBadge.style.cssText = 'font-size:0.7rem;color:#66bb6a;font-weight:700';
            nameRow.appendChild(wkBadge);
          }

          infoDiv.appendChild(nameRow);
          card.appendChild(infoDiv);

          // Role badge
          var role = (player.displayRole || player.role || 'batsman').toLowerCase();
          var roleBadge = document.createElement('span');
          roleBadge.textContent = ROLE_LABELS[role] || 'BAT';
          roleBadge.style.cssText = [
            'padding:3px 8px;border-radius:4px;font-size:0.65rem;font-weight:700',
            'letter-spacing:0.05em;flex-shrink:0',
            'background:' + (ROLE_COLORS[role] || '#42a5f5'),
            'color:#fff'
          ].join(';');
          card.appendChild(roleBadge);

          // Ratings
          var ratingsDiv = document.createElement('div');
          ratingsDiv.style.cssText = 'display:flex;gap:6px;flex-shrink:0';

          var batRating = document.createElement('span');
          batRating.textContent = '\uD83C\uDFCF ' + (player.battingRating || '-');
          batRating.style.cssText = 'font-size:0.7rem;color:rgba(255,255,255,0.5)';
          ratingsDiv.appendChild(batRating);

          var bowlRating = document.createElement('span');
          bowlRating.textContent = '\u26BE ' + (player.bowlingRating || '-');
          bowlRating.style.cssText = 'font-size:0.7rem;color:rgba(255,255,255,0.5)';
          ratingsDiv.appendChild(bowlRating);

          card.appendChild(ratingsDiv);

          col.appendChild(card);

          // Staggered animation
          var delayMs = 200 + (index * 50) + (side === 'right' ? 25 : 0);
          var timer = setTimeout(function () {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, delayMs);
          self._animTimers.push(timer);
        })(xi[p], p);
      }

      return col;
    }

    mainArea.appendChild(buildTeamColumn(playerTeam, playerXI, 'left'));

    // Divider
    var divider = document.createElement('div');
    divider.style.cssText = 'width:1px;background:rgba(255,255,255,0.1);flex-shrink:0';
    mainArea.appendChild(divider);

    mainArea.appendChild(buildTeamColumn(opponentTeam, opponentXI, 'right'));

    root.appendChild(mainArea);

    // Bottom bar
    var bottomBar = document.createElement('div');
    bottomBar.style.cssText = [
      'padding:1rem 1.5rem;border-top:1px solid rgba(255,255,255,0.08)',
      'display:flex;justify-content:center'
    ].join(';');

    var playBtn = document.createElement('button');
    playBtn.textContent = 'PLAY \u25B6';
    playBtn.style.cssText = [
      'padding:14px 48px;border:2px solid #FFD700;border-radius:10px',
      'background:rgba(255,215,0,0.15);color:#FFD700;font-size:1.2rem',
      'font-weight:700;cursor:pointer;letter-spacing:0.08em',
      'transition:all 0.25s ease;opacity:0',
      'box-shadow:0 0 20px rgba(255,215,0,0.1)'
    ].join(';');

    var playHandler = function () {
      if (CricketGame.AudioManager && CricketGame.AudioManager.play) {
        CricketGame.AudioManager.play('match_start');
      }
      CricketGame.GameState.transition(CricketGame.GameState.States.MATCH_PLAY);
    };
    playBtn.addEventListener('click', playHandler);
    this._boundListeners.push({ el: playBtn, event: 'click', fn: playHandler });

    // Fade in play button after all players
    var playBtnTimer = setTimeout(function () {
      playBtn.style.opacity = '1';
    }, 200 + 11 * 50 + 400);
    this._animTimers.push(playBtnTimer);

    bottomBar.appendChild(playBtn);
    root.appendChild(bottomBar);

    container.appendChild(root);
  };

  PlayingXIScreen.prototype.unmount = function () {
    for (var i = 0; i < this._animTimers.length; i++) {
      clearTimeout(this._animTimers[i]);
    }
    this._animTimers = [];

    for (var j = 0; j < this._boundListeners.length; j++) {
      var l = this._boundListeners[j];
      l.el.removeEventListener(l.event, l.fn);
    }
    this._boundListeners = [];

    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.root = null;
    this.container = null;
  };

  PlayingXIScreen.prototype.update = function (dt) {};

  PlayingXIScreen.prototype.resize = function (w, h) {
    // Columns already flexbox-based, should adapt
  };

  return PlayingXIScreen;
})();
