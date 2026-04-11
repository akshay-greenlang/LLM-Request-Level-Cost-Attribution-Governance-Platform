/**
 * CricketGame.DLSCalculator
 * Simplified Duckworth-Lewis-Stern method for rain-interrupted matches.
 * Uses a resource table to calculate revised targets based on
 * overs remaining and wickets lost.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.DLSCalculator = (function () {

  /**
   * Resource table: resourcesRemaining[wicketsLost][oversRemaining]
   * Values represent the percentage of resources remaining (0-100).
   * This is a simplified 11x51 table covering 0-10 wickets and 0-50 overs.
   *
   * Row index = wickets lost (0 to 10)
   * Column index = overs remaining (0 to 50)
   */
  var resourceTable = [];

  // Generate the simplified resource table algorithmically.
  // Based on the concept: more overs remaining and fewer wickets lost = more resources.
  (function buildTable() {
    for (var w = 0; w <= 10; w++) {
      resourceTable[w] = [];
      for (var o = 0; o <= 50; o++) {
        if (w === 10 || o === 0) {
          // All out or no overs left: 0% resources
          resourceTable[w][o] = 0;
        } else {
          // Base resource for overs remaining (diminishing returns at higher overs)
          var overFactor = 1 - Math.exp(-0.065 * o);

          // Wicket penalty: each wicket lost reduces the remaining batting depth
          // Early wickets are more costly
          var wicketPenalty;
          if (w <= 2) {
            wicketPenalty = w * 0.06;
          } else if (w <= 5) {
            wicketPenalty = 0.12 + (w - 2) * 0.09;
          } else if (w <= 7) {
            wicketPenalty = 0.39 + (w - 5) * 0.12;
          } else {
            wicketPenalty = 0.63 + (w - 7) * 0.15;
          }

          var resource = overFactor * (1 - wicketPenalty) * 100;
          resourceTable[w][o] = Math.max(0, Math.min(100, Math.round(resource * 10) / 10));
        }
      }
    }
  })();

  return {
    /**
     * Get the resource percentage remaining given overs left and wickets lost.
     * @param {number} oversRemaining - Overs remaining (can be fractional)
     * @param {number} wicketsLost    - Wickets fallen (0-10)
     * @returns {number} Percentage of resources remaining (0-100)
     */
    getResourcePercentage: function (oversRemaining, wicketsLost) {
      wicketsLost = Math.max(0, Math.min(10, Math.floor(wicketsLost)));
      var oversFloor = Math.max(0, Math.min(50, Math.floor(oversRemaining)));
      var oversCeil = Math.min(50, oversFloor + 1);
      var fraction = oversRemaining - oversFloor;

      // Interpolate between floor and ceiling overs for fractional values
      var resourceFloor = resourceTable[wicketsLost][oversFloor];
      var resourceCeil = resourceTable[wicketsLost][oversCeil] || resourceFloor;

      return resourceFloor + (resourceCeil - resourceFloor) * fraction;
    },

    /**
     * Calculate a revised target for a rain-interrupted match.
     *
     * @param {number} team1Score              - Team 1's final score
     * @param {number} team1Overs              - Overs available to Team 1
     * @param {number} team2OversAvailable     - Reduced overs available to Team 2 after interruption
     * @param {number} wicketsLostAtInterruption - Wickets Team 2 had lost when rain arrived
     * @returns {{ revisedTarget: number, team1Resources: number, team2Resources: number }}
     */
    calculateRevisedTarget: function (team1Score, team1Overs, team2OversAvailable, wicketsLostAtInterruption) {
      wicketsLostAtInterruption = wicketsLostAtInterruption || 0;
      team1Overs = Math.min(50, team1Overs);
      team2OversAvailable = Math.min(50, team2OversAvailable);

      // Team 1 resources: resources at start of innings (all 50 or allocated overs, 0 wickets)
      var team1Resources = this.getResourcePercentage(team1Overs, 0);

      // Team 2 resources: resources at the point of interruption
      // They still have team2OversAvailable overs and have lost wicketsLostAtInterruption
      var team2Resources = this.getResourcePercentage(team2OversAvailable, wicketsLostAtInterruption);

      if (team1Resources === 0) {
        return {
          revisedTarget: team1Score + 1,
          team1Resources: team1Resources,
          team2Resources: team2Resources
        };
      }

      // Ratio of resources
      var resourceRatio = team2Resources / team1Resources;

      // Revised par score
      var revisedParScore = Math.round(team1Score * resourceRatio);

      // Target is par + 1
      var revisedTarget = revisedParScore + 1;

      // Ensure target is at least 1
      revisedTarget = Math.max(1, revisedTarget);

      return {
        revisedTarget: revisedTarget,
        team1Resources: Math.round(team1Resources * 10) / 10,
        team2Resources: Math.round(team2Resources * 10) / 10,
        resourceRatio: Math.round(resourceRatio * 1000) / 1000,
        parScore: revisedParScore
      };
    },

    /**
     * Get the full resource table (for debugging / display).
     * @returns {Array}
     */
    getResourceTable: function () {
      return resourceTable;
    },

    /**
     * Calculate par score at any point during a rain-affected chase.
     * @param {number} team1Score
     * @param {number} team1Overs
     * @param {number} oversRemaining
     * @param {number} wicketsLost
     * @returns {number}
     */
    getParScore: function (team1Score, team1Overs, oversRemaining, wicketsLost) {
      var team1Resources = this.getResourcePercentage(team1Overs, 0);
      var currentResources = this.getResourcePercentage(oversRemaining, wicketsLost);

      if (team1Resources === 0) return 0;

      var resourcesUsed = team1Resources - currentResources;
      var parScore = Math.round(team1Score * (resourcesUsed / team1Resources));
      return Math.max(0, parScore);
    }
  };
})();
