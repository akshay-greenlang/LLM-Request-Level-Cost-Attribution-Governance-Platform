/**
 * CricketGame.BowlingAI
 * AI bowling strategy: selects bowlers, delivery types, and field settings
 * based on match situation, team composition, and tactical considerations.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.BowlingAI = (function () {

  // ---- Delivery type definitions ----
  var DELIVERY_TYPES = {
    pace_full: {
      name: 'Full Length',
      type: 'pace',
      modifiers: {
        wicketZoneMultiplier: 1.0,
        fourZoneMultiplier: 1.1,
        sixZoneMultiplier: 0.8,
        cursorSpeedMultiplier: 1.0
      }
    },
    pace_short: {
      name: 'Short Pitched',
      type: 'pace',
      modifiers: {
        wicketZoneMultiplier: 0.9,
        fourZoneMultiplier: 0.9,
        sixZoneMultiplier: 1.3,
        cursorSpeedMultiplier: 1.15
      }
    },
    pace_yorker: {
      name: 'Yorker',
      type: 'pace',
      modifiers: {
        wicketZoneMultiplier: 1.3,
        fourZoneMultiplier: 0.6,
        sixZoneMultiplier: 0.4,
        cursorSpeedMultiplier: 1.25
      }
    },
    spin_flight: {
      name: 'Flighted Spin',
      type: 'spin',
      modifiers: {
        wicketZoneMultiplier: 1.1,
        fourZoneMultiplier: 1.0,
        sixZoneMultiplier: 1.2,
        cursorSpeedMultiplier: 0.85
      }
    },
    spin_flat: {
      name: 'Flat Spin',
      type: 'spin',
      modifiers: {
        wicketZoneMultiplier: 0.85,
        fourZoneMultiplier: 0.85,
        sixZoneMultiplier: 0.7,
        cursorSpeedMultiplier: 1.0
      }
    },
    spin_doosra: {
      name: 'Doosra / Mystery Ball',
      type: 'spin',
      modifiers: {
        wicketZoneMultiplier: 1.4,
        fourZoneMultiplier: 0.7,
        sixZoneMultiplier: 0.9,
        cursorSpeedMultiplier: 1.2
      }
    }
  };

  // ---- Field settings ----
  var FIELD_SETTINGS = {
    attacking: {
      name: 'Attacking',
      modifiers: {
        wicketZoneMultiplier: 1.2,
        fourZoneMultiplier: 1.15,
        sixZoneMultiplier: 1.1
      }
    },
    defensive: {
      name: 'Defensive',
      modifiers: {
        wicketZoneMultiplier: 0.75,
        fourZoneMultiplier: 0.7,
        sixZoneMultiplier: 0.8
      }
    },
    normal: {
      name: 'Normal',
      modifiers: {
        wicketZoneMultiplier: 1.0,
        fourZoneMultiplier: 1.0,
        sixZoneMultiplier: 1.0
      }
    }
  };

  // ---- Constructor ----

  /**
   * @param {Object} bowlingTeam - Team object with players array
   * @param {string} pitch       - Pitch id
   * @param {string} weather     - Weather id
   */
  function BowlingAI(bowlingTeam, pitch, weather) {
    this.bowlingTeam = bowlingTeam;
    this.pitch = pitch || 'standard';
    this.weather = weather || 'sunny';

    // Categorise bowlers
    this.paceBowlers = [];
    this.spinBowlers = [];
    this.allRounders = [];

    var players = bowlingTeam.players || bowlingTeam.playingXI || [];
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      var role = (p.role || p.bowlingStyle || '').toLowerCase();
      if (role.indexOf('pace') !== -1 || role.indexOf('fast') !== -1 || role.indexOf('seam') !== -1 || role.indexOf('medium') !== -1) {
        this.paceBowlers.push(p);
      } else if (role.indexOf('spin') !== -1 || role.indexOf('off') !== -1 || role.indexOf('leg') !== -1) {
        this.spinBowlers.push(p);
      } else if (role.indexOf('allround') !== -1 || role.indexOf('all-round') !== -1) {
        this.allRounders.push(p);
        // Also classify them
        if (p.bowlingType === 'spin') {
          this.spinBowlers.push(p);
        } else {
          this.paceBowlers.push(p);
        }
      }
    }

    // Fallback: if no bowlers categorised, use last 5 players
    if (this.paceBowlers.length === 0 && this.spinBowlers.length === 0) {
      var start = Math.max(0, players.length - 5);
      for (var j = start; j < players.length; j++) {
        if (j < start + 3) {
          this.paceBowlers.push(players[j]);
        } else {
          this.spinBowlers.push(players[j]);
        }
      }
    }

    // Track bowler usage
    this.bowlerOvers = {}; // bowlerId -> overs bowled
  }

  // ---- Prototype ----

  BowlingAI.prototype = {

    /**
     * Select the next bowler based on match situation.
     * @param {number} oversCompleted
     * @param {number} wicketsFallen
     * @param {Object|null} lastBowler - Cannot bowl two consecutive overs
     * @returns {Object} Player object
     */
    selectBowler: function (oversCompleted, wicketsFallen, lastBowler) {
      var lastBowlerId = lastBowler ? (lastBowler.id || lastBowler.name) : null;
      var totalOvers = 20; // default T20

      // Determine phase
      var isPowerplay = oversCompleted < 6;
      var isMiddle = oversCompleted >= 6 && oversCompleted < 15;
      var isDeath = oversCompleted >= 15;

      var candidates = [];

      if (isPowerplay) {
        // Prefer pace bowlers in the powerplay
        candidates = this.paceBowlers.slice();
        // Add one spinner for variety
        if (this.spinBowlers.length > 0 && oversCompleted >= 3) {
          candidates.push(this.spinBowlers[0]);
        }
      } else if (isMiddle) {
        // Mix of pace and spin
        candidates = this.paceBowlers.concat(this.spinBowlers);
      } else {
        // Death overs: best bowlers
        candidates = this.getSortedByRating(this.paceBowlers.concat(this.spinBowlers));
      }

      // Filter out last bowler
      candidates = candidates.filter(function (b) {
        var bid = b.id || b.name;
        return bid !== lastBowlerId;
      });

      // Filter out bowlers who have completed their quota (max 4 overs in T20)
      var maxOversPerBowler = Math.ceil(totalOvers / 5);
      var self = this;
      candidates = candidates.filter(function (b) {
        var bid = b.id || b.name;
        return (self.bowlerOvers[bid] || 0) < maxOversPerBowler;
      });

      if (candidates.length === 0) {
        // Emergency fallback: any bowler except last
        var allBowlers = this.paceBowlers.concat(this.spinBowlers);
        candidates = allBowlers.filter(function (b) {
          return (b.id || b.name) !== lastBowlerId;
        });
        if (candidates.length === 0) {
          candidates = allBowlers;
        }
      }

      // Pick highest rated candidate, with some randomness
      candidates = this.getSortedByRating(candidates);
      var pickIndex = 0;
      if (candidates.length > 1 && Math.random() < 0.3) {
        pickIndex = 1; // Occasionally pick second best for variety
      }
      var selected = candidates[pickIndex] || candidates[0];

      // Track overs
      var selId = selected.id || selected.name;
      this.bowlerOvers[selId] = (this.bowlerOvers[selId] || 0) + 1;

      return selected;
    },

    /**
     * Select a delivery type for the given bowler and match situation.
     * @param {Object} bowler
     * @param {Object} matchSituation - { overs, score, wickets, runRate, target }
     * @returns {Object} { type: string, modifiers: Object }
     */
    selectDelivery: function (bowler, matchSituation) {
      var role = (bowler.role || bowler.bowlingStyle || bowler.bowlingType || '').toLowerCase();
      var isSpin = role.indexOf('spin') !== -1 || role.indexOf('off') !== -1 || role.indexOf('leg') !== -1;

      var options;
      if (isSpin) {
        options = ['spin_flight', 'spin_flat', 'spin_doosra'];
      } else {
        options = ['pace_full', 'pace_short', 'pace_yorker'];
      }

      // Tactical selection based on situation
      var overs = matchSituation.overs || 0;
      var wickets = matchSituation.wickets || 0;
      var runRate = matchSituation.runRate || 0;

      var selectedType;

      if (overs >= 16 && !isSpin) {
        // Death overs: yorkers more likely
        var deathRoll = Math.random();
        if (deathRoll < 0.45) selectedType = 'pace_yorker';
        else if (deathRoll < 0.75) selectedType = 'pace_full';
        else selectedType = 'pace_short';
      } else if (wickets >= 5) {
        // Many wickets down: attack more
        if (isSpin) {
          selectedType = Math.random() < 0.4 ? 'spin_doosra' : 'spin_flight';
        } else {
          selectedType = Math.random() < 0.4 ? 'pace_yorker' : 'pace_full';
        }
      } else if (runRate > 10) {
        // High run rate: be aggressive
        if (isSpin) {
          selectedType = Math.random() < 0.35 ? 'spin_doosra' : 'spin_flat';
        } else {
          var aggRoll = Math.random();
          if (aggRoll < 0.4) selectedType = 'pace_yorker';
          else if (aggRoll < 0.7) selectedType = 'pace_short';
          else selectedType = 'pace_full';
        }
      } else {
        // Normal: random from pool
        selectedType = options[Math.floor(Math.random() * options.length)];
      }

      var delivery = DELIVERY_TYPES[selectedType];
      return {
        type: selectedType,
        name: delivery.name,
        modifiers: Object.assign({}, delivery.modifiers)
      };
    },

    /**
     * Set the field based on match situation.
     * @param {Object} matchSituation - { overs, score, wickets, runRate, target }
     * @returns {Object} { setting: string, modifiers: Object }
     */
    setField: function (matchSituation) {
      var overs = matchSituation.overs || 0;
      var wickets = matchSituation.wickets || 0;
      var runRate = matchSituation.runRate || 0;
      var target = matchSituation.target || null;

      var setting = 'normal';

      // Powerplay: mostly attacking
      if (overs < 6) {
        setting = 'attacking';
      }
      // Death overs with runs to defend: defensive
      else if (overs >= 15 && target && runRate < 8) {
        setting = 'defensive';
      }
      // Team collapsing: attacking to press advantage
      else if (wickets >= 5) {
        setting = 'attacking';
      }
      // Big run rate: defensive to stem flow
      else if (runRate > 10) {
        setting = 'defensive';
      }
      // Low run rate: attacking to push for wickets
      else if (runRate < 5 && overs > 6) {
        setting = 'attacking';
      }

      var fieldDef = FIELD_SETTINGS[setting];
      return {
        setting: setting,
        name: fieldDef.name,
        modifiers: Object.assign({}, fieldDef.modifiers)
      };
    },

    /**
     * Sort players by rating (descending).
     * @param {Array} players
     * @returns {Array}
     */
    getSortedByRating: function (players) {
      return players.slice().sort(function (a, b) {
        return (b.rating || b.bowlingRating || 0.5) - (a.rating || a.bowlingRating || 0.5);
      });
    },

    /**
     * Get delivery type definitions.
     * @returns {Object}
     */
    getDeliveryTypes: function () {
      return DELIVERY_TYPES;
    },

    /**
     * Get field setting definitions.
     * @returns {Object}
     */
    getFieldSettings: function () {
      return FIELD_SETTINGS;
    }
  };

  return BowlingAI;
})();
