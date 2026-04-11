/**
 * CricketGame.MatchEngine
 * Core match simulation engine — tracks score, wickets, overs, individual stats,
 * partnerships, ball log, and handles innings transitions, run chases, and AI batting.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.MatchEngine = (function () {

  var FORMAT_OVERS = { T20: 20, ODI: 50, TEST: 90 };
  var RUNS_FOR_OUTCOME = {
    DOT: 0, SINGLE: 1, DOUBLE: 2, TRIPLE: 3, FOUR: 4, SIX: 6,
    WIDE: 1, NO_BALL: 1, WICKET: 0
  };

  // ---- Constructor ----

  /**
   * @param {Object} config
   * @param {string} config.format        - 'T20', 'ODI', or 'TEST'
   * @param {Object} config.battingTeam   - Team object with players array and rating
   * @param {Object} config.bowlingTeam   - Team object
   * @param {string} config.pitch         - Pitch id
   * @param {string} config.weather       - Weather id
   * @param {Object} config.stadium       - Stadium object
   * @param {boolean} config.battingFirst - Whether the user is batting first
   */
  function MatchEngine(config) {
    this.format = config.format || 'T20';
    this.totalOvers = FORMAT_OVERS[this.format] || 20;
    this.battingTeam = config.battingTeam;
    this.bowlingTeam = config.bowlingTeam;
    this.pitch = config.pitch || 'standard';
    this.weather = config.weather || 'sunny';
    this.stadium = config.stadium || {};
    this.battingFirst = config.battingFirst !== undefined ? config.battingFirst : true;

    // Innings tracking
    this.innings = [];
    this.currentInnings = 0; // 0 = first, 1 = second

    // Current innings state
    this.score = 0;
    this.wickets = 0;
    this.overs = 0;
    this.balls = 0;           // balls in current over (0-5)
    this.totalBallsBowled = 0;
    this.extras = { wides: 0, noBalls: 0, byes: 0, legByes: 0 };

    this.currentStriker = null;
    this.currentNonStriker = null;
    this.currentBowler = null;
    this.lastBowler = null;

    this.target = null;
    this.ballLog = [];
    this.partnership = { runs: 0, balls: 0, batsman1: null, batsman2: null };
    this.batsmenStats = {};
    this.bowlerStats = {};
    this.fallOfWickets = [];
    this.currentOverRuns = 0;
    this.currentOverBalls = [];

    // Match outcome
    this.matchEnded = false;
    this.matchResult = null;

    // Batting order tracking
    this.nextBatsmanIndex = 2; // 0 and 1 are openers
  }

  // ---- Prototype ----

  MatchEngine.prototype = {

    /**
     * Start an innings.
     * @param {Object} battingTeam
     * @param {Object} bowlingTeam
     */
    startInnings: function (battingTeam, bowlingTeam) {
      this.score = 0;
      this.wickets = 0;
      this.overs = 0;
      this.balls = 0;
      this.totalBallsBowled = 0;
      this.extras = { wides: 0, noBalls: 0, byes: 0, legByes: 0 };
      this.ballLog = [];
      this.batsmenStats = {};
      this.bowlerStats = {};
      this.fallOfWickets = [];
      this.currentOverRuns = 0;
      this.currentOverBalls = [];
      this.nextBatsmanIndex = 2;
      this.lastBowler = null;

      this.battingTeam = battingTeam;
      this.bowlingTeam = bowlingTeam;

      // Open with first two batsmen
      var players = battingTeam.players || battingTeam.playingXI || [];
      this.currentStriker = players[0] || { name: 'Batsman 1', id: 'b1', rating: 0.5 };
      this.currentNonStriker = players[1] || { name: 'Batsman 2', id: 'b2', rating: 0.5 };

      this.initBatsmanStats(this.currentStriker);
      this.initBatsmanStats(this.currentNonStriker);

      this.partnership = {
        runs: 0,
        balls: 0,
        batsman1: this.currentStriker.id || this.currentStriker.name,
        batsman2: this.currentNonStriker.id || this.currentNonStriker.name
      };

      CricketGame.EventBus.emit('innings:started', {
        innings: this.currentInnings + 1,
        battingTeam: battingTeam,
        bowlingTeam: bowlingTeam,
        target: this.target
      });
    },

    /**
     * Initialise stats for a batsman if not already tracked.
     */
    initBatsmanStats: function (batsman) {
      var key = batsman.id || batsman.name;
      if (!this.batsmenStats[key]) {
        this.batsmenStats[key] = {
          name: batsman.name,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          isOut: false,
          howOut: null,
          strikeRate: 0
        };
      }
    },

    /**
     * Initialise stats for a bowler if not already tracked.
     */
    initBowlerStats: function (bowler) {
      var key = bowler.id || bowler.name;
      if (!this.bowlerStats[key]) {
        this.bowlerStats[key] = {
          name: bowler.name,
          overs: 0,
          balls: 0,
          maidens: 0,
          runs: 0,
          wickets: 0,
          extras: 0,
          economy: 0
        };
      }
    },

    /**
     * Process a single delivery.
     * @param {Object} outcome - { type: 'FOUR'|'SIX'|'SINGLE'|'WICKET'|... }
     * @returns {Object} Delivery summary
     */
    processDelivery: function (outcome) {
      if (this.matchEnded) return null;

      var type = outcome.type;
      var runs = RUNS_FOR_OUTCOME[type] || 0;
      var isExtra = (type === 'WIDE' || type === 'NO_BALL');
      var isWicket = (type === 'WICKET');
      var isLegal = !isExtra;
      var strikerKey = this.currentStriker ? (this.currentStriker.id || this.currentStriker.name) : null;
      var bowlerKey = this.currentBowler ? (this.currentBowler.id || this.currentBowler.name) : null;

      // Ensure bowler stats exist
      if (this.currentBowler) {
        this.initBowlerStats(this.currentBowler);
      }

      // ---- Update score ----
      this.score += runs;
      this.currentOverRuns += runs;

      // ---- Batsman stats ----
      if (strikerKey && this.batsmenStats[strikerKey]) {
        if (isLegal) {
          this.batsmenStats[strikerKey].balls += 1;
        }
        if (!isExtra && !isWicket) {
          this.batsmenStats[strikerKey].runs += runs;
          if (type === 'FOUR') this.batsmenStats[strikerKey].fours += 1;
          if (type === 'SIX')  this.batsmenStats[strikerKey].sixes += 1;
        }
        // Recalculate strike rate
        var bs = this.batsmenStats[strikerKey];
        bs.strikeRate = bs.balls > 0 ? (bs.runs / bs.balls) * 100 : 0;
      }

      // ---- Bowler stats ----
      if (bowlerKey && this.bowlerStats[bowlerKey]) {
        if (isLegal) {
          this.bowlerStats[bowlerKey].balls += 1;
          // Update overs display (completed overs)
          this.bowlerStats[bowlerKey].overs = Math.floor(this.bowlerStats[bowlerKey].balls / 6) +
            (this.bowlerStats[bowlerKey].balls % 6) / 10;
        }
        if (isExtra) {
          this.bowlerStats[bowlerKey].extras += runs;
          this.bowlerStats[bowlerKey].runs += runs;
        } else if (!isWicket) {
          this.bowlerStats[bowlerKey].runs += runs;
        }
        if (isWicket) {
          this.bowlerStats[bowlerKey].wickets += 1;
        }
        // Economy
        var totalBowlerBalls = this.bowlerStats[bowlerKey].balls;
        if (totalBowlerBalls > 0) {
          this.bowlerStats[bowlerKey].economy =
            (this.bowlerStats[bowlerKey].runs / (totalBowlerBalls / 6));
        }
      }

      // ---- Extras tracking ----
      if (type === 'WIDE')    this.extras.wides += 1;
      if (type === 'NO_BALL') this.extras.noBalls += 1;

      // ---- Partnership ----
      if (isLegal) this.partnership.balls += 1;
      this.partnership.runs += runs;

      // ---- Ball count ----
      if (isLegal) {
        this.balls += 1;
        this.totalBallsBowled += 1;
      }

      // ---- Ball log ----
      var delivery = {
        over: this.overs,
        ball: this.balls,
        type: type,
        runs: runs,
        batsman: this.currentStriker ? this.currentStriker.name : '',
        bowler: this.currentBowler ? this.currentBowler.name : '',
        score: this.score,
        wickets: this.wickets,
        isExtra: isExtra,
        isWicket: isWicket,
        timestamp: Date.now()
      };
      this.ballLog.push(delivery);
      this.currentOverBalls.push(delivery);

      // ---- Rotate strike on odd runs ----
      if (runs % 2 === 1 && !isWicket) {
        this.rotateStrike();
      }

      // ---- Handle wicket ----
      if (isWicket) {
        this.processWicket('bowled');
      }

      // ---- Check over completion ----
      if (this.balls >= 6) {
        this.endOver();
      }

      // ---- Check innings end ----
      var inningsOver = this.checkInningsEnd();
      delivery.inningsOver = inningsOver;

      // ---- Emit delivery event ----
      CricketGame.EventBus.emit('delivery:completed', delivery);

      return delivery;
    },

    /**
     * Process a wicket.
     * @param {string} dismissalType - 'bowled', 'caught', 'lbw', 'run_out', 'stumped', 'hit_wicket'
     */
    processWicket: function (dismissalType) {
      var strikerKey = this.currentStriker ? (this.currentStriker.id || this.currentStriker.name) : null;

      if (strikerKey && this.batsmenStats[strikerKey]) {
        this.batsmenStats[strikerKey].isOut = true;
        this.batsmenStats[strikerKey].howOut = dismissalType || 'bowled';
      }

      this.wickets += 1;

      // Record fall of wicket
      this.fallOfWickets.push({
        wicketNumber: this.wickets,
        score: this.score,
        overs: this.overs + '.' + this.balls,
        batsman: this.currentStriker ? this.currentStriker.name : '',
        dismissal: dismissalType || 'bowled'
      });

      CricketGame.EventBus.emit('wicket:fallen', {
        wickets: this.wickets,
        score: this.score,
        batsman: this.currentStriker ? this.currentStriker.name : '',
        dismissal: dismissalType
      });

      // Bring in next batsman (if available)
      if (this.wickets < 10) {
        var players = this.battingTeam.players || this.battingTeam.playingXI || [];
        var nextBatsman = players[this.nextBatsmanIndex] || {
          name: 'Batsman ' + (this.nextBatsmanIndex + 1),
          id: 'b' + (this.nextBatsmanIndex + 1),
          rating: 0.4
        };
        this.nextBatsmanIndex += 1;

        // Reset partnership
        this.partnership = {
          runs: 0,
          balls: 0,
          batsman1: nextBatsman.id || nextBatsman.name,
          batsman2: this.currentNonStriker ? (this.currentNonStriker.id || this.currentNonStriker.name) : null
        };

        this.currentStriker = nextBatsman;
        this.initBatsmanStats(nextBatsman);
      }
    },

    /**
     * End the current over.
     */
    endOver: function () {
      // Check for maiden
      if (this.currentOverRuns === 0 && this.currentBowler) {
        var bowlerKey = this.currentBowler.id || this.currentBowler.name;
        if (this.bowlerStats[bowlerKey]) {
          this.bowlerStats[bowlerKey].maidens += 1;
        }
      }

      this.overs += 1;
      this.balls = 0;
      this.currentOverRuns = 0;
      this.currentOverBalls = [];

      // Rotate strike at end of over
      this.rotateStrike();

      // Store last bowler so we don't select them again next over
      this.lastBowler = this.currentBowler;

      CricketGame.EventBus.emit('over:completed', {
        overs: this.overs,
        score: this.score,
        wickets: this.wickets,
        runRate: this.getCurrentRunRate()
      });
    },

    /**
     * Swap striker and non-striker.
     */
    rotateStrike: function () {
      var temp = this.currentStriker;
      this.currentStriker = this.currentNonStriker;
      this.currentNonStriker = temp;
    },

    /**
     * Check if the current innings should end.
     * @returns {boolean}
     */
    checkInningsEnd: function () {
      // All out
      if (this.wickets >= 10) {
        this.endInnings();
        return true;
      }

      // Overs completed
      if (this.overs >= this.totalOvers) {
        this.endInnings();
        return true;
      }

      // Target chased (second innings)
      if (this.target !== null && this.score >= this.target) {
        this.endInnings();
        return true;
      }

      return false;
    },

    /**
     * End the current innings and save its data.
     */
    endInnings: function () {
      var inningsData = {
        innings: this.currentInnings + 1,
        battingTeam: this.battingTeam,
        bowlingTeam: this.bowlingTeam,
        score: this.score,
        wickets: this.wickets,
        overs: this.overs,
        balls: this.balls,
        extras: Object.assign({}, this.extras),
        batsmenStats: Object.assign({}, this.batsmenStats),
        bowlerStats: Object.assign({}, this.bowlerStats),
        fallOfWickets: this.fallOfWickets.slice(),
        ballLog: this.ballLog.slice(),
        runRate: this.getCurrentRunRate()
      };

      this.innings.push(inningsData);

      CricketGame.EventBus.emit('innings:ended', inningsData);

      // Is the match over?
      if (this.currentInnings >= 1) {
        this.endMatch();
      }
    },

    /**
     * Set up the second innings.
     */
    startSecondInnings: function () {
      this.currentInnings = 1;
      this.target = this.innings[0].score + 1;

      // Swap teams
      var prevBatting = this.battingTeam;
      var prevBowling = this.bowlingTeam;

      this.startInnings(prevBowling, prevBatting);
    },

    /**
     * End the match and determine the result.
     */
    endMatch: function () {
      this.matchEnded = true;
      this.matchResult = this.getMatchResult();
      CricketGame.EventBus.emit('match:ended', this.matchResult);
    },

    // ---- Getters ----

    /**
     * Get complete match state for UI rendering.
     */
    getMatchState: function () {
      return {
        format: this.format,
        totalOvers: this.totalOvers,
        currentInnings: this.currentInnings + 1,
        score: this.score,
        wickets: this.wickets,
        overs: this.overs,
        balls: this.balls,
        oversDisplay: this.overs + '.' + this.balls,
        target: this.target,
        extras: Object.assign({}, this.extras),
        striker: this.currentStriker,
        nonStriker: this.currentNonStriker,
        bowler: this.currentBowler,
        batsmenStats: this.batsmenStats,
        bowlerStats: this.bowlerStats,
        partnership: Object.assign({}, this.partnership),
        fallOfWickets: this.fallOfWickets.slice(),
        runRate: this.getCurrentRunRate(),
        requiredRate: this.getRequiredRunRate(),
        runsNeeded: this.target !== null ? Math.max(0, this.target - this.score) : null,
        ballsRemaining: (this.totalOvers * 6) - (this.overs * 6 + this.balls),
        matchEnded: this.matchEnded,
        matchResult: this.matchResult,
        lastBall: this.ballLog.length > 0 ? this.ballLog[this.ballLog.length - 1] : null,
        currentOverBalls: this.currentOverBalls.slice(),
        innings: this.innings.slice()
      };
    },

    /**
     * Current run rate.
     * @returns {number}
     */
    getCurrentRunRate: function () {
      var totalBalls = this.overs * 6 + this.balls;
      if (totalBalls === 0) return 0;
      return (this.score / totalBalls) * 6;
    },

    /**
     * Required run rate (second innings only).
     * @returns {number|null}
     */
    getRequiredRunRate: function () {
      if (this.target === null) return null;
      var runsNeeded = this.target - this.score;
      var ballsLeft = (this.totalOvers * 6) - (this.overs * 6 + this.balls);
      if (ballsLeft <= 0) return Infinity;
      return (runsNeeded / ballsLeft) * 6;
    },

    /**
     * Determine the match result.
     * @returns {Object}
     */
    getMatchResult: function () {
      if (this.innings.length < 2) return null;

      var first = this.innings[0];
      var second = this.innings[1];
      var result = {};

      if (second.score >= first.score + 1) {
        // Chasing team wins
        result.winner = second.battingTeam;
        result.loser = first.battingTeam;
        result.margin = (10 - second.wickets) + ' wickets';
        result.marginType = 'wickets';
      } else if (second.score < first.score + 1) {
        // First batting team wins
        result.winner = first.battingTeam;
        result.loser = second.battingTeam;
        result.margin = (first.score - second.score) + ' runs';
        result.marginType = 'runs';
      } else {
        // Tie
        result.winner = null;
        result.loser = null;
        result.margin = 'Match Tied';
        result.marginType = 'tie';
      }

      // Man of the Match — highest run scorer or best wicket taker
      result.manOfTheMatch = this.determineManOfTheMatch();

      return result;
    },

    /**
     * Determine Man of the Match based on combined performance.
     * @returns {Object}
     */
    determineManOfTheMatch: function () {
      var bestPlayer = null;
      var bestScore = -1;

      // Check batsmen across both innings
      for (var i = 0; i < this.innings.length; i++) {
        var inn = this.innings[i];
        var batStats = inn.batsmenStats;
        for (var bk in batStats) {
          if (batStats.hasOwnProperty(bk)) {
            var bs = batStats[bk];
            var batsmanScore = bs.runs + (bs.fours * 2) + (bs.sixes * 4);
            if (batsmanScore > bestScore) {
              bestScore = batsmanScore;
              bestPlayer = { name: bs.name, performance: bs.runs + ' (' + bs.balls + ')' };
            }
          }
        }

        // Check bowlers
        var bowlStats = inn.bowlerStats;
        for (var bowlKey in bowlStats) {
          if (bowlStats.hasOwnProperty(bowlKey)) {
            var bwl = bowlStats[bowlKey];
            var bowlerScore = (bwl.wickets * 30) + ((bwl.maidens || 0) * 5) - bwl.runs;
            if (bowlerScore > bestScore) {
              bestScore = bowlerScore;
              bestPlayer = { name: bwl.name, performance: bwl.wickets + '/' + bwl.runs };
            }
          }
        }
      }

      return bestPlayer;
    },

    // ---- AI Batting (opponent innings) ----

    /**
     * Simulate a single AI delivery using the probability engine.
     * @returns {Object} Delivery result
     */
    simulateAIDelivery: function () {
      var batsmanRating = this.currentStriker ? (this.currentStriker.rating || 0.5) : 0.5;
      var bowlerRating = this.currentBowler ? (this.currentBowler.rating || 0.5) : 0.5;
      var teamRating = this.battingTeam ? (this.battingTeam.rating || 0.5) : 0.5;

      // Get pitch and weather modifiers
      var pitchMod = CricketGame.PitchEffects
        ? CricketGame.PitchEffects.getModifiers(this.pitch, this.overs)
        : {};
      var weatherMod = CricketGame.WeatherEffects
        ? CricketGame.WeatherEffects.getModifiers(this.weather, this.currentInnings + 1)
        : {};

      // Calculate zones
      var zoneConfig = CricketGame.ProbabilityEngine.calculateZones({
        teamRating: teamRating,
        batsmanRating: batsmanRating,
        bowlerRating: bowlerRating,
        pitchModifiers: pitchMod,
        weatherModifiers: weatherMod,
        matchSituation: {
          pressure: this.target !== null ? Math.min(1, this.getRequiredRunRate() / 12) : 0
        }
      });

      // Randomly pick an angle (weighted toward middle for AI advantage)
      var angle = Math.random() * 180;

      // Determine outcome from zone
      var outcomeType = 'DOT';
      for (var i = 0; i < zoneConfig.zones.length; i++) {
        var zone = zoneConfig.zones[i];
        if (angle >= zone.startDeg && angle < zone.endDeg) {
          outcomeType = zone.type;
          break;
        }
      }

      // Process the delivery
      return this.processDelivery({ type: outcomeType });
    },

    /**
     * Set the current bowler.
     * @param {Object} bowler
     */
    setBowler: function (bowler) {
      this.currentBowler = bowler;
      this.initBowlerStats(bowler);
    },

    /**
     * Check if the match has ended.
     * @returns {boolean}
     */
    isMatchOver: function () {
      return this.matchEnded;
    },

    /**
     * Reduce total overs (for rain interruption via DLS).
     * @param {number} newTotalOvers
     */
    reduceOvers: function (newTotalOvers) {
      if (newTotalOvers < this.overs) {
        console.warn('MatchEngine: cannot reduce overs below already bowled');
        return;
      }
      this.totalOvers = newTotalOvers;
      CricketGame.EventBus.emit('overs:reduced', { newTotal: newTotalOvers });
    }
  };

  return MatchEngine;
})();
