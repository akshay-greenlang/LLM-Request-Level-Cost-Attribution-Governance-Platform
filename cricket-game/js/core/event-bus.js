/**
 * CricketGame.EventBus
 * Lightweight publish/subscribe event system for decoupled communication
 * between game modules.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.EventBus = {
  listeners: {},

  /**
   * Subscribe to an event.
   * @param {string} event - Event name (e.g. 'state:changed', 'batting:outcome')
   * @param {Function} callback - Handler function receiving (data) argument
   * @returns {Function} The callback, for convenient storage / removal
   */
  on: function (event, callback) {
    if (typeof callback !== 'function') {
      throw new TypeError('EventBus.on: callback must be a function');
    }
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
    return callback;
  },

  /**
   * Unsubscribe a specific callback from an event.
   * If callback is omitted, all listeners for that event are removed.
   * @param {string} event
   * @param {Function} [callback]
   */
  off: function (event, callback) {
    if (!this.listeners[event]) {
      return;
    }
    if (!callback) {
      delete this.listeners[event];
      return;
    }
    this.listeners[event] = this.listeners[event].filter(function (cb) {
      return cb !== callback && cb._original !== callback;
    });
    if (this.listeners[event].length === 0) {
      delete this.listeners[event];
    }
  },

  /**
   * Emit an event, invoking all registered listeners with the supplied data.
   * @param {string} event
   * @param {*} [data]
   */
  emit: function (event, data) {
    if (!this.listeners[event]) {
      return;
    }
    // Copy the array so that listeners removed during iteration don't cause issues
    var callbacks = this.listeners[event].slice();
    for (var i = 0; i < callbacks.length; i++) {
      try {
        callbacks[i](data);
      } catch (err) {
        console.error('EventBus error in listener for "' + event + '":', err);
      }
    }
  },

  /**
   * Subscribe to an event for a single invocation only.
   * The listener is automatically removed after it fires once.
   * @param {string} event
   * @param {Function} callback
   * @returns {Function} The wrapper callback (use this for manual off())
   */
  once: function (event, callback) {
    if (typeof callback !== 'function') {
      throw new TypeError('EventBus.once: callback must be a function');
    }
    var self = this;
    var wrapper = function (data) {
      self.off(event, wrapper);
      callback(data);
    };
    // Store original reference so off(event, originalCallback) also works
    wrapper._original = callback;
    this.on(event, wrapper);
    return wrapper;
  }
};
