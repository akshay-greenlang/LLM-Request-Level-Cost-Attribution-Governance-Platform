/**
 * CricketGame.WeatherEffects
 * Weather effect engine — returns modifiers consumed by ProbabilityEngine,
 * handles day/night second-innings adjustments and rain interruptions.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.WeatherEffects = (function () {

  // ---- Weather type definitions ----
  var WEATHER_TYPES = {
    sunny: {
      id: 'sunny',
      name: 'Sunny',
      description: 'Clear skies, hard and dry pitch, true bounce.',
      modifiers: {
        wicketZoneMultiplier: 0.9,
        boundaryMultiplier: 1.1,
        cursorSpeedMultiplier: 0.95,
        fatigueMultiplier: 1.2
      },
      secondInningsModifiers: null,
      rainProbability: 0,
      rainOversRange: [0, 0]
    },
    overcast: {
      id: 'overcast',
      name: 'Overcast',
      description: 'Cloud cover aids swing bowling. Ball moves more.',
      modifiers: {
        wicketZoneMultiplier: 1.25,
        boundaryMultiplier: 0.9,
        cursorSpeedMultiplier: 1.1,
        fatigueMultiplier: 0.9
      },
      secondInningsModifiers: null,
      rainProbability: 0.15,
      rainOversRange: [1, 5]
    },
    drizzle: {
      id: 'drizzle',
      name: 'Light Drizzle',
      description: 'Occasional drizzle makes the ball slippery, some grip lost.',
      modifiers: {
        wicketZoneMultiplier: 1.15,
        boundaryMultiplier: 0.85,
        cursorSpeedMultiplier: 1.05,
        fatigueMultiplier: 1.0
      },
      secondInningsModifiers: null,
      rainProbability: 0.35,
      rainOversRange: [2, 8]
    },
    humid: {
      id: 'humid',
      name: 'Hot & Humid',
      description: 'Oppressive humidity saps energy; reverse swing possible.',
      modifiers: {
        wicketZoneMultiplier: 1.1,
        boundaryMultiplier: 1.0,
        cursorSpeedMultiplier: 1.0,
        fatigueMultiplier: 1.4
      },
      secondInningsModifiers: null,
      rainProbability: 0.1,
      rainOversRange: [1, 3]
    },
    windy: {
      id: 'windy',
      name: 'Windy',
      description: 'Strong winds make lofted shots risky but can carry the ball.',
      modifiers: {
        wicketZoneMultiplier: 1.05,
        boundaryMultiplier: 1.05,
        cursorSpeedMultiplier: 1.15,
        fatigueMultiplier: 1.0
      },
      secondInningsModifiers: null,
      rainProbability: 0.05,
      rainOversRange: [0, 2]
    },
    daynight: {
      id: 'daynight',
      name: 'Day/Night',
      description: 'Starts in daylight, transitions to floodlights. Dew factor in 2nd innings.',
      modifiers: {
        wicketZoneMultiplier: 1.0,
        boundaryMultiplier: 1.0,
        cursorSpeedMultiplier: 1.0,
        fatigueMultiplier: 1.0
      },
      secondInningsModifiers: {
        wicketZoneMultiplier: 0.85,
        boundaryMultiplier: 1.15,
        cursorSpeedMultiplier: 0.95,
        fatigueMultiplier: 0.95
      },
      rainProbability: 0.05,
      rainOversRange: [1, 3]
    },
    foggy: {
      id: 'foggy',
      name: 'Foggy',
      description: 'Reduced visibility makes timing harder for batsmen.',
      modifiers: {
        wicketZoneMultiplier: 1.2,
        boundaryMultiplier: 0.9,
        cursorSpeedMultiplier: 1.2,
        fatigueMultiplier: 0.95
      },
      secondInningsModifiers: null,
      rainProbability: 0.1,
      rainOversRange: [0, 2]
    }
  };

  // ---- Public API ----

  return {
    /**
     * Get modifiers for a weather condition.
     * If it is the second innings and the weather has secondInningsModifiers,
     * those are used instead.
     * @param {string} weatherId
     * @param {number} innings - 1 or 2
     * @returns {Object}
     */
    getModifiers: function (weatherId, innings) {
      var weather = WEATHER_TYPES[weatherId] || WEATHER_TYPES.sunny;
      innings = innings || 1;

      if (innings === 2 && weather.secondInningsModifiers) {
        return Object.assign({}, weather.secondInningsModifiers);
      }
      return Object.assign({}, weather.modifiers);
    },

    /**
     * Determine whether rain causes an interruption and how many overs are lost.
     * @param {string} weatherId
     * @returns {{ interrupted: boolean, oversLost: number }}
     */
    checkRainInterruption: function (weatherId) {
      var weather = WEATHER_TYPES[weatherId] || WEATHER_TYPES.sunny;

      if (weather.rainProbability <= 0) {
        return { interrupted: false, oversLost: 0 };
      }

      var roll = Math.random();
      if (roll < weather.rainProbability) {
        var minOvers = weather.rainOversRange[0];
        var maxOvers = weather.rainOversRange[1];
        var oversLost = Math.floor(Math.random() * (maxOvers - minOvers + 1)) + minOvers;
        return { interrupted: true, oversLost: oversLost };
      }

      return { interrupted: false, oversLost: 0 };
    },

    /**
     * Get all weather type definitions.
     * @returns {Object}
     */
    getWeatherTypes: function () {
      return WEATHER_TYPES;
    },

    /**
     * Get a single weather type by id.
     * @param {string} weatherId
     * @returns {Object|null}
     */
    getWeatherType: function (weatherId) {
      return WEATHER_TYPES[weatherId] || null;
    }
  };
})();
