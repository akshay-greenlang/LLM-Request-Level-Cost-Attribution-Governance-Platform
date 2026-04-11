/**
 * CricketGame.StorageManager
 * localStorage wrapper with JSON serialisation, namespaced keys,
 * and convenience methods for tournament state and settings.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.StorageManager = (function () {

  var PREFIX = 'cricketLegends_';

  /**
   * Build a namespaced key to avoid collisions.
   */
  function prefixedKey(key) {
    return PREFIX + key;
  }

  /**
   * Check if localStorage is available.
   */
  function storageAvailable() {
    try {
      var test = '__storage_test__';
      localStorage.setItem(test, '1');
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }

  return {
    /**
     * Save data under the given key. Data is JSON-stringified.
     * @param {string} key
     * @param {*} data
     * @returns {boolean} Success
     */
    save: function (key, data) {
      if (!storageAvailable()) {
        console.warn('StorageManager: localStorage is not available');
        return false;
      }
      try {
        var json = JSON.stringify(data);
        localStorage.setItem(prefixedKey(key), json);
        return true;
      } catch (e) {
        console.error('StorageManager.save error:', e);
        return false;
      }
    },

    /**
     * Load data for the given key. Returns parsed JSON or null.
     * @param {string} key
     * @returns {*|null}
     */
    load: function (key) {
      if (!storageAvailable()) return null;
      try {
        var raw = localStorage.getItem(prefixedKey(key));
        if (raw === null) return null;
        return JSON.parse(raw);
      } catch (e) {
        console.error('StorageManager.load error:', e);
        return null;
      }
    },

    /**
     * Remove data for the given key.
     * @param {string} key
     */
    remove: function (key) {
      if (!storageAvailable()) return;
      try {
        localStorage.removeItem(prefixedKey(key));
      } catch (e) {
        console.error('StorageManager.remove error:', e);
      }
    },

    /**
     * Save current tournament state so it can be resumed.
     * @param {Object} state
     * @returns {boolean}
     */
    saveTournamentState: function (state) {
      return this.save('tournamentState', state);
    },

    /**
     * Load saved tournament state.
     * @returns {Object|null}
     */
    loadTournamentState: function () {
      return this.load('tournamentState');
    },

    /**
     * Save user settings (volume, controls, etc.).
     * @param {Object} settings
     * @returns {boolean}
     */
    saveSettings: function (settings) {
      return this.save('settings', settings);
    },

    /**
     * Load user settings.
     * @returns {Object|null}
     */
    loadSettings: function () {
      return this.load('settings');
    },

    /**
     * Remove all Cricket Legends data from localStorage.
     */
    clearAll: function () {
      if (!storageAvailable()) return;
      var keysToRemove = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(function (k) {
        localStorage.removeItem(k);
      });
    },

    /**
     * List all saved keys (without prefix).
     * @returns {string[]}
     */
    listKeys: function () {
      if (!storageAvailable()) return [];
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) {
          keys.push(k.substring(PREFIX.length));
        }
      }
      return keys;
    }
  };
})();
