/**
 * CricketGame.CommentaryEngine
 * Dynamic commentary generator with template interpolation,
 * milestone detection, and recency-based deduplication.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.CommentaryEngine = (function () {

  // ---- Commentary template bank ----
  var TEMPLATES = {
    DOT: [
      { id: 'd1',  text: 'Dot ball! {bowler} keeps it tight.',                         priority: 1 },
      { id: 'd2',  text: 'No run. {batsman} defends solidly.',                         priority: 1 },
      { id: 'd3',  text: 'Good length delivery, {batsman} plays and misses.',          priority: 1 },
      { id: 'd4',  text: '{bowler} beats the bat! Superb bowling.',                    priority: 2 },
      { id: 'd5',  text: 'Played back to the bowler. Dot ball.',                       priority: 1 },
      { id: 'd6',  text: '{batsman} shoulders arms, ball goes through to the keeper.', priority: 1 },
      { id: 'd7',  text: 'Left alone outside off stump. Good judgement by {batsman}.', priority: 1 },
      { id: 'd8',  text: 'Tight delivery from {bowler}, no room to score.',            priority: 1 }
    ],
    SINGLE: [
      { id: 's1',  text: 'Pushed for a single. {batsman} rotates the strike.',         priority: 1 },
      { id: 's2',  text: 'Quick single taken. Smart cricket from {batsman}.',          priority: 1 },
      { id: 's3',  text: 'Tapped into the gap for one. {score}/{wickets}.',            priority: 1 },
      { id: 's4',  text: '{batsman} works it to the leg side for a single.',           priority: 1 },
      { id: 's5',  text: 'Nudged off the pads for one run.',                           priority: 1 },
      { id: 's6',  text: 'Easy single through the covers. Batsmen cross.',             priority: 1 }
    ],
    DOUBLE: [
      { id: 'db1', text: 'Good running! Two runs to {batsman}.',                       priority: 1 },
      { id: 'db2', text: 'Placed into the gap, they come back for two.',               priority: 1 },
      { id: 'db3', text: 'Excellent placement by {batsman}. Two more to the total.',   priority: 1 },
      { id: 'db4', text: 'Driven through the off side, comfortable two.',              priority: 1 }
    ],
    TRIPLE: [
      { id: 't1',  text: 'Three runs! Great running between the wickets.',             priority: 2 },
      { id: 't2',  text: '{batsman} finds the deep gap, they sprint back for three!',  priority: 2 },
      { id: 't3',  text: 'Misfield! The batsmen take advantage and run three.',        priority: 2 }
    ],
    FOUR: [
      { id: 'f1',  text: 'FOUR! {batsman} sends that racing to the boundary!',         priority: 3 },
      { id: 'f2',  text: 'Cracking shot! That\'s four through the covers.',            priority: 3 },
      { id: 'f3',  text: 'FOUR! {batsman} punishes the loose delivery from {bowler}.', priority: 3 },
      { id: 'f4',  text: 'Beautiful timing! The ball speeds to the rope. Four runs.',  priority: 3 },
      { id: 'f5',  text: 'Swept away for FOUR! {batsman} is in fine touch.',           priority: 3 },
      { id: 'f6',  text: 'Cut hard and it races past point. FOUR!',                    priority: 3 },
      { id: 'f7',  text: '{batsman} drives through mid-off. No stopping that! FOUR!',  priority: 3 },
      { id: 'f8',  text: 'Too short from {bowler}, pulled emphatically for four!',     priority: 3 }
    ],
    SIX: [
      { id: 'x1',  text: 'SIX! {batsman} launches it into the stands!',                priority: 4 },
      { id: 'x2',  text: 'MASSIVE SIX! That\'s gone miles!',                           priority: 4 },
      { id: 'x3',  text: 'Over the rope! {batsman} smashes {bowler} for a huge six!',  priority: 4 },
      { id: 'x4',  text: 'That\'s out of the ground! Incredible hitting by {batsman}.', priority: 4 },
      { id: 'x5',  text: 'SIX! {batsman} deposits it into row Z!',                     priority: 4 },
      { id: 'x6',  text: '{bowler} can only watch as {batsman} clears the boundary!',  priority: 4 }
    ],
    WICKET: [
      { id: 'w1',  text: 'OUT! {batsman} has to go! Great bowling from {bowler}!',     priority: 5 },
      { id: 'w2',  text: 'WICKET! {bowler} strikes! {batsman} departs for {runs}.',    priority: 5 },
      { id: 'w3',  text: 'He\'s gone! {batsman} falls to {bowler}. {score}/{wickets}.', priority: 5 },
      { id: 'w4',  text: 'Timber! The stumps are rattled! {batsman} is out!',          priority: 5 },
      { id: 'w5',  text: '{bowler} gets the breakthrough! {batsman} walks back.',      priority: 5 },
      { id: 'w6',  text: 'OUT! Big wicket! {batsman} goes for {runs}. {team} in trouble.', priority: 5 }
    ],
    WIDE: [
      { id: 'wd1', text: 'Wide ball called. Extra run to the batting side.',            priority: 1 },
      { id: 'wd2', text: 'That\'s a wide from {bowler}. Loose delivery.',              priority: 1 },
      { id: 'wd3', text: 'Wide! Down the leg side. Free run for {team}.',              priority: 1 }
    ],
    NO_BALL: [
      { id: 'nb1', text: 'No ball! Free hit coming up!',                               priority: 2 },
      { id: 'nb2', text: '{bowler} oversteps. No ball called. Free hit next delivery.', priority: 2 },
      { id: 'nb3', text: 'That\'s a no ball! Extra run and a free hit to follow.',      priority: 2 }
    ],
    MILESTONE_50: [
      { id: 'm50a', text: 'FIFTY for {batsman}! A well-crafted half-century!',          priority: 4 },
      { id: 'm50b', text: 'Milestone! {batsman} reaches 50. The crowd rises!',          priority: 4 },
      { id: 'm50c', text: '{batsman} brings up the fifty off {balls} balls. Great knock!', priority: 4 }
    ],
    MILESTONE_100: [
      { id: 'm100a', text: 'CENTURY! {batsman} reaches 100! What an innings!',          priority: 5 },
      { id: 'm100b', text: 'A HUNDRED for {batsman}! Standing ovation from the crowd!', priority: 5 },
      { id: 'm100c', text: '{batsman} brings up the ton! Magnificent batting!',          priority: 5 }
    ],
    MILESTONE_5W: [
      { id: 'm5wa', text: 'FIVE wickets for {bowler}! A superb bowling spell!',         priority: 5 },
      { id: 'm5wb', text: '{bowler} takes the fifth! A five-wicket haul!',              priority: 5 }
    ],
    CHASE: [
      { id: 'ch1', text: '{team} need {runsNeeded} runs from {ballsRemaining} balls.',  priority: 3 },
      { id: 'ch2', text: 'Required rate is now {requiredRate}. Pressure building.',     priority: 3 },
      { id: 'ch3', text: 'The chase is heating up! {runsNeeded} needed off {ballsRemaining}.', priority: 3 }
    ]
  };

  // ---- Constructor ----

  function CommentaryEngine() {
    this.recentIds = [];
    this.MAX_RECENT = 20;
  }

  // ---- Prototype ----

  CommentaryEngine.prototype = {

    /**
     * Generate commentary for a match event.
     * @param {Object} event
     * @returns {{ text: string, priority: number }}
     */
    generate: function (event) {
      var type = event.type;
      var lines = [];

      // Check milestones first
      var milestone = this.checkMilestone(event);
      if (milestone) {
        var milestoneComm = this.pickTemplate(milestone.templates, event);
        if (milestoneComm) {
          lines.push(milestoneComm);
        }
      }

      // Main commentary
      var templates = TEMPLATES[type];
      if (templates) {
        var main = this.pickTemplate(templates, event);
        if (main) {
          lines.push(main);
        }
      }

      // Add chase context in second innings
      if (event.target && event.runsNeeded > 0 && (type === 'FOUR' || type === 'SIX' || type === 'WICKET')) {
        var chaseComm = this.pickTemplate(TEMPLATES.CHASE, event);
        if (chaseComm) {
          lines.push(chaseComm);
        }
      }

      if (lines.length === 0) {
        return { text: '', priority: 0 };
      }

      // Combine lines
      var maxPriority = 0;
      var textParts = [];
      for (var i = 0; i < lines.length; i++) {
        textParts.push(lines[i].text);
        if (lines[i].priority > maxPriority) {
          maxPriority = lines[i].priority;
        }
      }

      return {
        text: textParts.join(' '),
        priority: maxPriority
      };
    },

    /**
     * Pick a template from a list, avoiding recently used ones.
     * @param {Array} templates
     * @param {Object} data
     * @returns {{ text: string, priority: number }|null}
     */
    pickTemplate: function (templates, data) {
      if (!templates || templates.length === 0) return null;

      // Filter out recently used
      var self = this;
      var available = templates.filter(function (t) {
        return self.recentIds.indexOf(t.id) === -1;
      });

      // If all used, reset and use full list
      if (available.length === 0) {
        available = templates;
      }

      // Random selection
      var idx = Math.floor(Math.random() * available.length);
      var selected = available[idx];

      // Track usage
      this.recentIds.push(selected.id);
      if (this.recentIds.length > this.MAX_RECENT) {
        this.recentIds.shift();
      }

      return {
        text: this.interpolate(selected.text, data),
        priority: selected.priority
      };
    },

    /**
     * Replace placeholders in a template string.
     * @param {string} template
     * @param {Object} data
     * @returns {string}
     */
    interpolate: function (template, data) {
      var result = template;
      var replacements = {
        '{batsman}':        data.batsman || 'Batsman',
        '{bowler}':         data.bowler || 'Bowler',
        '{runs}':           data.runs !== undefined ? String(data.runs) : '0',
        '{score}':          data.score !== undefined ? String(data.score) : '0',
        '{wickets}':        data.wickets !== undefined ? String(data.wickets) : '0',
        '{overs}':          data.overs !== undefined ? String(data.overs) : '0',
        '{team}':           data.team || 'Team',
        '{target}':         data.target !== undefined ? String(data.target) : '',
        '{requiredRate}':   data.requiredRate !== undefined ? data.requiredRate.toFixed(2) : '',
        '{runsNeeded}':     data.runsNeeded !== undefined ? String(data.runsNeeded) : '',
        '{ballsRemaining}': data.ballsRemaining !== undefined ? String(data.ballsRemaining) : '',
        '{balls}':          data.balls !== undefined ? String(data.balls) : '0'
      };

      for (var placeholder in replacements) {
        if (replacements.hasOwnProperty(placeholder)) {
          while (result.indexOf(placeholder) !== -1) {
            result = result.replace(placeholder, replacements[placeholder]);
          }
        }
      }

      return result;
    },

    /**
     * Check if the event triggers a milestone.
     * @param {Object} event
     * @returns {{ templates: Array }|null}
     */
    checkMilestone: function (event) {
      // Batsman milestone: 50 or 100
      if (event.batsmanRuns !== undefined) {
        var prevRuns = event.batsmanRuns - (event.runsScored || 0);
        if (prevRuns < 100 && event.batsmanRuns >= 100) {
          return { templates: TEMPLATES.MILESTONE_100 };
        }
        if (prevRuns < 50 && event.batsmanRuns >= 50) {
          return { templates: TEMPLATES.MILESTONE_50 };
        }
      }

      // Bowler milestone: 5 wickets
      if (event.bowlerWickets !== undefined && event.bowlerWickets === 5 && event.type === 'WICKET') {
        return { templates: TEMPLATES.MILESTONE_5W };
      }

      return null;
    },

    /**
     * Clear the recent-usage tracker.
     */
    reset: function () {
      this.recentIds = [];
    }
  };

  return CommentaryEngine;
})();
