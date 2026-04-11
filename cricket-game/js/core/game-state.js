/**
 * CricketGame.GameState
 * Finite state machine governing the entire game flow.
 * Validates transitions and emits 'state:changed' events via EventBus.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.GameState = (function () {

  // ---- State constants ----
  var States = {
    LOADING:           'LOADING',
    SPLASH:            'SPLASH',
    MAIN_MENU:         'MAIN_MENU',
    TEAM_SELECT:       'TEAM_SELECT',
    STADIUM_SELECT:    'STADIUM_SELECT',
    MATCH_CONFIG:      'MATCH_CONFIG',
    TOSS:              'TOSS',
    PLAYING_XI:        'PLAYING_XI',
    MATCH_PLAY:        'MATCH_PLAY',
    INNINGS_BREAK:     'INNINGS_BREAK',
    MATCH_SUMMARY:     'MATCH_SUMMARY',
    TOURNAMENT_SETUP:  'TOURNAMENT_SETUP',
    TOURNAMENT_BRACKET:'TOURNAMENT_BRACKET',
    TOURNAMENT_WINNER: 'TOURNAMENT_WINNER'
  };

  // ---- Valid transitions map ----
  // Each key lists the states it may transition TO.
  var validTransitions = {};
  validTransitions[States.LOADING]            = [States.SPLASH];
  validTransitions[States.SPLASH]             = [States.MAIN_MENU];
  validTransitions[States.MAIN_MENU]          = [States.TEAM_SELECT, States.TOURNAMENT_SETUP, States.MATCH_CONFIG];
  validTransitions[States.TEAM_SELECT]        = [States.STADIUM_SELECT, States.MAIN_MENU];
  validTransitions[States.STADIUM_SELECT]     = [States.MATCH_CONFIG, States.TEAM_SELECT];
  validTransitions[States.MATCH_CONFIG]       = [States.TOSS, States.STADIUM_SELECT, States.TEAM_SELECT, States.MAIN_MENU];
  validTransitions[States.TOSS]               = [States.PLAYING_XI, States.MATCH_CONFIG];
  validTransitions[States.PLAYING_XI]         = [States.MATCH_PLAY, States.TOSS];
  validTransitions[States.MATCH_PLAY]         = [States.INNINGS_BREAK, States.MATCH_SUMMARY];
  validTransitions[States.INNINGS_BREAK]      = [States.MATCH_PLAY];
  validTransitions[States.MATCH_SUMMARY]      = [States.MAIN_MENU, States.TOURNAMENT_BRACKET];
  validTransitions[States.TOURNAMENT_SETUP]   = [States.TOURNAMENT_BRACKET, States.MAIN_MENU];
  validTransitions[States.TOURNAMENT_BRACKET] = [States.TEAM_SELECT, States.MATCH_CONFIG, States.TOSS, States.MATCH_PLAY, States.TOURNAMENT_WINNER, States.MAIN_MENU];
  validTransitions[States.TOURNAMENT_WINNER]  = [States.MAIN_MENU];

  // ---- Private state ----
  var currentState = States.LOADING;
  var stateData = {};

  return {
    States: States,

    /**
     * Attempt to transition to newState.
     * @param {string} newState - One of the States constants
     * @returns {boolean} true if transition succeeded
     */
    transition: function (newState) {
      if (!States[newState] && !Object.values(States).includes(newState)) {
        console.error('GameState.transition: unknown state "' + newState + '"');
        return false;
      }

      var allowed = validTransitions[currentState];
      if (!allowed || allowed.indexOf(newState) === -1) {
        console.warn(
          'GameState.transition: invalid transition from "' +
          currentState + '" to "' + newState + '"'
        );
        return false;
      }

      var previousState = currentState;
      currentState = newState;

      CricketGame.EventBus.emit('state:changed', {
        from: previousState,
        to: newState,
        data: stateData
      });

      return true;
    },

    /**
     * Get the current state.
     * @returns {string}
     */
    getCurrentState: function () {
      return currentState;
    },

    /**
     * Retrieve a piece of state-associated data.
     * @param {string} key
     * @returns {*}
     */
    getData: function (key) {
      if (key === undefined) {
        return Object.assign({}, stateData);
      }
      return stateData[key];
    },

    /**
     * Set state-associated data (selected teams, stadium, etc.).
     * @param {string} key
     * @param {*} value
     */
    setData: function (key, value) {
      stateData[key] = value;
    },

    /**
     * Check whether a transition from current state to target is valid.
     * @param {string} targetState
     * @returns {boolean}
     */
    canTransitionTo: function (targetState) {
      var allowed = validTransitions[currentState];
      return allowed ? allowed.indexOf(targetState) !== -1 : false;
    },

    /**
     * Force the state (for restoring saved games). Does NOT validate transitions
     * but still emits the event.
     * @param {string} state
     */
    forceState: function (state) {
      var prev = currentState;
      currentState = state;
      CricketGame.EventBus.emit('state:changed', {
        from: prev,
        to: state,
        data: stateData,
        forced: true
      });
    },

    /**
     * Clear all state-associated data.
     */
    clearData: function () {
      stateData = {};
    }
  };
})();
