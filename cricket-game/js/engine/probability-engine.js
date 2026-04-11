/**
 * CricketGame.ProbabilityEngine
 * THE BRAIN — computes zone configurations for the batting arc.
 *
 * Takes team/player ratings, pitch/weather modifiers, shot type, and match
 * situation and returns a symmetrical zone array with degree ranges,
 * colours, and a cursor speed value.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.ProbabilityEngine = (function () {

  // ---- Zone colour constants ----
  var ZONE_COLORS = {
    WICKET:  '#ff2d55',
    DOT:     '#3a3a4a',
    SINGLE:  '#ffffff',
    DOUBLE:  '#30d158',
    TRIPLE:  '#34c759',
    FOUR:    '#ffd60a',
    SIX:     '#ff9500',
    WIDE:    '#5ac8fa',
    NO_BALL: '#5ac8fa'
  };

  /**
   * Linear interpolation.
   * @param {number} min - Value when t = 0
   * @param {number} max - Value when t = 1
   * @param {number} t   - Normalised factor (0-1)
   * @returns {number}
   */
  function lerp(min, max, t) {
    t = Math.max(0, Math.min(1, t));
    return min + (max - min) * t;
  }

  /**
   * Default modifiers used when none are provided.
   */
  var DEFAULT_PITCH_MOD = {
    wicketZoneMultiplier: 1,
    dotZoneMultiplier: 1,
    fourZoneMultiplier: 1,
    sixZoneMultiplier: 1,
    cursorSpeedMultiplier: 1
  };

  var DEFAULT_WEATHER_MOD = {
    wicketZoneMultiplier: 1,
    boundaryMultiplier: 1,
    cursorSpeedMultiplier: 1
  };

  var DEFAULT_SHOT_TYPE = {
    fourMultiplier: 1,
    sixMultiplier: 1,
    wicketMultiplier: 1,
    speedMultiplier: 1
  };

  /**
   * Calculate zone configurations.
   * @param {Object} config
   * @returns {{ zones: Array, cursorSpeed: number, edgeZoneWidth: number }}
   */
  function calculateZones(config) {
    config = config || {};

    var teamRating    = config.teamRating    || 0.5;
    var batsmanRating = config.batsmanRating || 0.5;
    var bowlerRating  = config.bowlerRating  || 0.5;
    var pitchMod      = Object.assign({}, DEFAULT_PITCH_MOD, config.pitchModifiers);
    var weatherMod    = Object.assign({}, DEFAULT_WEATHER_MOD, config.weatherModifiers);
    var shotType      = Object.assign({}, DEFAULT_SHOT_TYPE, config.shotType);
    var matchSituation = config.matchSituation || {};

    // ---- Compute effective rating (0-1) ----
    var effectiveRating = (teamRating * 0.4) + (batsmanRating * 0.4) + ((1 - bowlerRating) * 0.2);

    // Match situation adjustments
    if (matchSituation.pressure) {
      effectiveRating *= (1 - matchSituation.pressure * 0.15);
    }
    if (matchSituation.fatigue) {
      effectiveRating *= (1 - matchSituation.fatigue * 0.1);
    }
    effectiveRating = Math.max(0, Math.min(1, effectiveRating));

    // ---- Raw zone widths (degrees out of 180) ----
    var rawWicket = lerp(20, 6, effectiveRating)
                    * pitchMod.wicketZoneMultiplier
                    * weatherMod.wicketZoneMultiplier
                    * shotType.wicketMultiplier;

    var rawDot    = lerp(30, 15, effectiveRating)
                    * pitchMod.dotZoneMultiplier;

    var rawSingle = lerp(20, 25, effectiveRating);

    var rawDouble = lerp(12, 18, effectiveRating);

    var rawTriple = lerp(6, 10, effectiveRating);

    var rawFour   = lerp(12, 30, effectiveRating)
                    * pitchMod.fourZoneMultiplier
                    * weatherMod.boundaryMultiplier
                    * shotType.fourMultiplier;

    var rawSix    = lerp(4, 16, effectiveRating)
                    * pitchMod.sixZoneMultiplier
                    * shotType.sixMultiplier;

    var rawWide   = 5;   // fixed
    var rawNoBall = 3;   // fixed

    // ---- Normalise to exactly 180 degrees ----
    // Layout: WICKET, WIDE, DOT, SINGLE, DOUBLE, TRIPLE, FOUR, SIX (centre)
    //         then mirror: SIX, FOUR, TRIPLE, DOUBLE, SINGLE, DOT, NO_BALL, WICKET
    // Total unique widths used per half = wicket + wide/noBall + dot + single + double + triple + four + six/2
    // But since SIX is split across centre, each half gets half of SIX.

    // Full left half:  WICKET + WIDE + DOT + SINGLE + DOUBLE + TRIPLE + FOUR + SIX/2
    // Full right half: SIX/2 + FOUR + TRIPLE + DOUBLE + SINGLE + DOT + NO_BALL + WICKET

    var halfSix = rawSix / 2;
    var leftSum  = rawWicket + rawWide + rawDot + rawSingle + rawDouble + rawTriple + rawFour + halfSix;
    var rightSum = halfSix + rawFour + rawTriple + rawDouble + rawSingle + rawDot + rawNoBall + rawWicket;
    var totalRaw = leftSum + rightSum;

    var scale = 180 / totalRaw;

    var wWicket = rawWicket * scale;
    var wWide   = rawWide   * scale;
    var wDot    = rawDot    * scale;
    var wSingle = rawSingle * scale;
    var wDouble = rawDouble * scale;
    var wTriple = rawTriple * scale;
    var wFour   = rawFour   * scale;
    var wSix    = rawSix    * scale;
    var wNoBall = rawNoBall * scale;

    // ---- Build zone array from 0 to 180 degrees ----
    var zones = [];
    var cursor = 0;

    function addZone(type, width) {
      if (width <= 0) return;
      zones.push({
        type:     type,
        startDeg: cursor,
        endDeg:   cursor + width,
        color:    ZONE_COLORS[type]
      });
      cursor += width;
    }

    // Left half (0 -> ~90)
    addZone('WICKET', wWicket);
    addZone('WIDE',   wWide);
    addZone('DOT',    wDot);
    addZone('SINGLE', wSingle);
    addZone('DOUBLE', wDouble);
    addZone('TRIPLE', wTriple);
    addZone('FOUR',   wFour);

    // Centre SIX (split)
    addZone('SIX', wSix);

    // Right half (~90 -> 180)
    addZone('FOUR',   wFour);
    addZone('TRIPLE', wTriple);
    addZone('DOUBLE', wDouble);
    addZone('SINGLE', wSingle);
    addZone('DOT',    wDot);
    addZone('NO_BALL', wNoBall);
    addZone('WICKET', wWicket);

    // ---- Cursor speed ----
    var cursorSpeed = lerp(4.0, 2.0, effectiveRating)
                      * pitchMod.cursorSpeedMultiplier
                      * weatherMod.cursorSpeedMultiplier
                      * (shotType.speedMultiplier || 1);

    return {
      zones: zones,
      cursorSpeed: cursorSpeed,
      edgeZoneWidth: 2.5,
      effectiveRating: effectiveRating
    };
  }

  // Public API
  return {
    calculateZones: calculateZones,
    lerp: lerp,
    ZONE_COLORS: ZONE_COLORS
  };
})();
