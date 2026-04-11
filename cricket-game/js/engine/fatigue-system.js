/**
 * CricketGame.FatigueSystem
 * Player fatigue model that reduces effectiveness based on workload
 * (balls bowled / faced) and environmental conditions.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.FatigueSystem = (function () {

  /**
   * Clamp a value between min and max.
   */
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  return {
    /**
     * Calculate fatigue factor for a bowler.
     * Returns a value from 0 (no fatigue) to 1 (completely exhausted).
     *
     * @param {Object} bowler                  - Bowler player object (may include .stamina 0-1)
     * @param {number} ballsBowled             - Total balls bowled in this innings
     * @param {number} [weatherFatigueMultiplier=1] - Weather-based fatigue modifier (e.g. 1.4 for humid)
     * @returns {number} Fatigue factor 0-1
     */
    calculateBowlerFatigue: function (bowler, ballsBowled, weatherFatigueMultiplier) {
      weatherFatigueMultiplier = weatherFatigueMultiplier || 1;
      var stamina = (bowler && bowler.stamina !== undefined) ? bowler.stamina : 0.7;

      // Base fatigue: starts accumulating after 12 balls (2 overs)
      // Ramps up more steeply after 24 balls (4 overs)
      var baseFatigue = 0;

      if (ballsBowled <= 12) {
        baseFatigue = 0;
      } else if (ballsBowled <= 24) {
        // Gentle ramp: 0 to ~0.15
        baseFatigue = ((ballsBowled - 12) / 12) * 0.15;
      } else if (ballsBowled <= 36) {
        // Moderate ramp: 0.15 to ~0.35
        baseFatigue = 0.15 + ((ballsBowled - 24) / 12) * 0.20;
      } else {
        // Steep ramp beyond 6 overs
        baseFatigue = 0.35 + ((ballsBowled - 36) / 24) * 0.35;
      }

      // Stamina modifies fatigue: high stamina reduces fatigue effect
      // stamina of 1.0 halves fatigue, stamina of 0.0 doubles it
      var staminaModifier = 2 - stamina;

      // Weather modifier
      var fatigue = baseFatigue * staminaModifier * weatherFatigueMultiplier;

      return clamp(fatigue, 0, 1);
    },

    /**
     * Calculate fatigue factor for a batsman.
     * Batsmen fatigue much more slowly; effect kicks in after 80+ balls faced.
     *
     * @param {Object} batsman                 - Batsman player object (may include .stamina 0-1)
     * @param {number} ballsFaced              - Total balls faced in this innings
     * @param {number} [weatherFatigueMultiplier=1] - Weather-based fatigue modifier
     * @returns {number} Fatigue factor 0-1
     */
    calculateBatsmanFatigue: function (batsman, ballsFaced, weatherFatigueMultiplier) {
      weatherFatigueMultiplier = weatherFatigueMultiplier || 1;
      var stamina = (batsman && batsman.stamina !== undefined) ? batsman.stamina : 0.7;

      var baseFatigue = 0;

      if (ballsFaced <= 80) {
        // No noticeable fatigue under 80 balls
        baseFatigue = 0;
      } else if (ballsFaced <= 140) {
        // Slight fatigue: 0 to ~0.12
        baseFatigue = ((ballsFaced - 80) / 60) * 0.12;
      } else if (ballsFaced <= 200) {
        // Moderate fatigue: 0.12 to ~0.25
        baseFatigue = 0.12 + ((ballsFaced - 140) / 60) * 0.13;
      } else {
        // Increasing fatigue beyond 200 balls (marathon innings)
        baseFatigue = 0.25 + ((ballsFaced - 200) / 100) * 0.2;
      }

      // Stamina modifier
      var staminaModifier = 2 - stamina;

      // Weather modifier
      var fatigue = baseFatigue * staminaModifier * weatherFatigueMultiplier;

      return clamp(fatigue, 0, 1);
    },

    /**
     * Get the effectiveness multiplier from a fatigue value.
     * Effectiveness = 1 - fatigue (but never below 0.3 to keep the game playable).
     *
     * @param {number} fatigue - Fatigue factor (0-1)
     * @returns {number} Effectiveness multiplier (0.3-1.0)
     */
    getEffectivenessMultiplier: function (fatigue) {
      return clamp(1 - fatigue, 0.3, 1.0);
    },

    /**
     * Get a human-readable fatigue level description.
     * @param {number} fatigue - Fatigue factor (0-1)
     * @returns {string}
     */
    getFatigueLabel: function (fatigue) {
      if (fatigue < 0.1) return 'Fresh';
      if (fatigue < 0.25) return 'Comfortable';
      if (fatigue < 0.45) return 'Tiring';
      if (fatigue < 0.65) return 'Fatigued';
      if (fatigue < 0.85) return 'Exhausted';
      return 'Spent';
    }
  };
})();
