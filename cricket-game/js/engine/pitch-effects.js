/**
 * CricketGame.PitchEffects
 * Pitch effect definitions and deterioration model.
 * Returns modifier objects consumed by the ProbabilityEngine.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.PitchEffects = (function () {

  // ---- Pitch type definitions ----
  var PITCH_TYPES = {
    green: {
      id: 'green',
      name: 'Green Top',
      description: 'Seam-friendly pitch with extra bounce and movement.',
      baseModifiers: {
        wicketZoneMultiplier: 1.35,
        dotZoneMultiplier: 1.2,
        fourZoneMultiplier: 0.85,
        sixZoneMultiplier: 0.7,
        cursorSpeedMultiplier: 1.15
      },
      deterioration: {
        wicketPerOver: 0.003,
        fourPerOver: 0.004,
        sixPerOver: 0.003,
        cursorSpeedPerOver: -0.002
      }
    },
    flat: {
      id: 'flat',
      name: 'Flat Track',
      description: 'Batting paradise with true bounce and no assistance for bowlers.',
      baseModifiers: {
        wicketZoneMultiplier: 0.7,
        dotZoneMultiplier: 0.85,
        fourZoneMultiplier: 1.25,
        sixZoneMultiplier: 1.3,
        cursorSpeedMultiplier: 0.9
      },
      deterioration: {
        wicketPerOver: 0.005,
        fourPerOver: -0.002,
        sixPerOver: -0.002,
        cursorSpeedPerOver: 0.001
      }
    },
    dusty: {
      id: 'dusty',
      name: 'Dusty Turner',
      description: 'Dry, crumbling pitch that assists spinners enormously.',
      baseModifiers: {
        wicketZoneMultiplier: 1.2,
        dotZoneMultiplier: 1.15,
        fourZoneMultiplier: 0.9,
        sixZoneMultiplier: 0.8,
        cursorSpeedMultiplier: 1.1
      },
      deterioration: {
        wicketPerOver: 0.008,
        fourPerOver: -0.003,
        sixPerOver: -0.003,
        cursorSpeedPerOver: 0.003
      }
    },
    bouncy: {
      id: 'bouncy',
      name: 'Bouncy Track',
      description: 'Hard surface with extra pace and bounce — rewarding for aggressive batsmen.',
      baseModifiers: {
        wicketZoneMultiplier: 1.1,
        dotZoneMultiplier: 1.0,
        fourZoneMultiplier: 1.1,
        sixZoneMultiplier: 1.15,
        cursorSpeedMultiplier: 1.2
      },
      deterioration: {
        wicketPerOver: 0.002,
        fourPerOver: 0.001,
        sixPerOver: 0.001,
        cursorSpeedPerOver: -0.001
      }
    },
    damp: {
      id: 'damp',
      name: 'Damp Pitch',
      description: 'Moisture makes the ball grip and move unpredictably.',
      baseModifiers: {
        wicketZoneMultiplier: 1.45,
        dotZoneMultiplier: 1.25,
        fourZoneMultiplier: 0.75,
        sixZoneMultiplier: 0.65,
        cursorSpeedMultiplier: 1.2
      },
      deterioration: {
        wicketPerOver: -0.006,
        fourPerOver: 0.005,
        sixPerOver: 0.004,
        cursorSpeedPerOver: -0.003
      }
    },
    standard: {
      id: 'standard',
      name: 'Standard Pitch',
      description: 'Balanced pitch offering something for everyone.',
      baseModifiers: {
        wicketZoneMultiplier: 1.0,
        dotZoneMultiplier: 1.0,
        fourZoneMultiplier: 1.0,
        sixZoneMultiplier: 1.0,
        cursorSpeedMultiplier: 1.0
      },
      deterioration: {
        wicketPerOver: 0.004,
        fourPerOver: -0.001,
        sixPerOver: -0.001,
        cursorSpeedPerOver: 0.001
      }
    }
  };

  // ---- Public API ----

  return {
    /**
     * Get current modifiers for a pitch, adjusted for deterioration.
     * @param {string} pitchId - One of the PITCH_TYPES keys
     * @param {number} oversElapsed - Overs bowled so far in the innings
     * @returns {Object} Modifier object for ProbabilityEngine
     */
    getModifiers: function (pitchId, oversElapsed) {
      var pitch = PITCH_TYPES[pitchId] || PITCH_TYPES.standard;
      var base = pitch.baseModifiers;
      var det = pitch.deterioration;
      oversElapsed = oversElapsed || 0;

      return {
        wicketZoneMultiplier:  Math.max(0.3, base.wicketZoneMultiplier + det.wicketPerOver * oversElapsed),
        dotZoneMultiplier:     Math.max(0.3, base.dotZoneMultiplier),
        fourZoneMultiplier:    Math.max(0.3, base.fourZoneMultiplier + det.fourPerOver * oversElapsed),
        sixZoneMultiplier:     Math.max(0.2, base.sixZoneMultiplier + det.sixPerOver * oversElapsed),
        cursorSpeedMultiplier: Math.max(0.5, base.cursorSpeedMultiplier + det.cursorSpeedPerOver * oversElapsed)
      };
    },

    /**
     * Get all pitch type definitions.
     * @returns {Object}
     */
    getPitchTypes: function () {
      return PITCH_TYPES;
    },

    /**
     * Get a single pitch type by id.
     * @param {string} pitchId
     * @returns {Object|null}
     */
    getPitchType: function (pitchId) {
      return PITCH_TYPES[pitchId] || null;
    }
  };
})();
