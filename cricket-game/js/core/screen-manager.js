/**
 * CricketGame.ScreenManager
 * Manages screen lifecycle: registration, mounting, unmounting,
 * and animated transitions between screens mapped to game states.
 *
 * Each screen class must implement:
 *   mount(container)   — create DOM and attach to container
 *   unmount()          — cleanup DOM, event listeners, timers
 *   update(dt)         — per-frame update (delta time in seconds)
 *   resize(w, h)       — respond to viewport changes
 */
window.CricketGame = window.CricketGame || {};

CricketGame.ScreenManager = (function () {

  var ANIMATION_DURATION_MS = 400; // CSS transition length

  var registry = {};          // stateId -> screen constructor
  var currentScreen = null;   // active screen instance
  var currentStateId = null;
  var container = null;       // #screen-container DOM element
  var transitioning = false;

  /**
   * Ensure the shared container div exists.
   */
  function getContainer() {
    if (container) return container;
    container = document.getElementById('screen-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'screen-container';
      container.style.position = 'relative';
      container.style.width = '100%';
      container.style.height = '100%';
      container.style.overflow = 'hidden';
      document.body.appendChild(container);
    }
    return container;
  }

  /**
   * Wait for a CSS transition / animation to complete on an element.
   * Falls back to a timeout if transitionend never fires.
   */
  function waitForAnimation(element, className) {
    return new Promise(function (resolve) {
      var resolved = false;
      function done() {
        if (resolved) return;
        resolved = true;
        element.removeEventListener('transitionend', done);
        element.removeEventListener('animationend', done);
        resolve();
      }
      element.addEventListener('transitionend', done);
      element.addEventListener('animationend', done);
      // Safety timeout
      setTimeout(done, ANIMATION_DURATION_MS + 50);
      // Trigger the class after a micro-task so the browser sees the initial state
      requestAnimationFrame(function () {
        element.classList.add(className);
      });
    });
  }

  return {
    /**
     * Map a game state to a screen constructor / class.
     * @param {string} stateId - One of CricketGame.GameState.States values
     * @param {Function} ScreenClass - Constructor; new ScreenClass() must provide mount/unmount/update/resize
     */
    registerScreen: function (stateId, ScreenClass) {
      registry[stateId] = ScreenClass;
    },

    /**
     * Transition to a new screen.
     * Unmounts the current screen with an exit animation, then mounts the new screen
     * with an enter animation.
     * @param {string} newStateId
     * @returns {Promise}
     */
    transition: function (newStateId) {
      if (transitioning) {
        console.warn('ScreenManager: transition already in progress');
        return Promise.resolve();
      }

      var ScreenClass = registry[newStateId];
      if (!ScreenClass) {
        console.warn('ScreenManager: no screen registered for state "' + newStateId + '"');
        return Promise.resolve();
      }

      transitioning = true;
      var cont = getContainer();
      var oldScreen = currentScreen;
      var oldStateId = currentStateId;

      // Create new screen instance
      var newScreen = new ScreenClass();
      currentScreen = newScreen;
      currentStateId = newStateId;

      function mountNewScreen() {
        // Create wrapper for the new screen
        var wrapper = document.createElement('div');
        wrapper.className = 'screen-wrapper';
        wrapper.style.position = 'absolute';
        wrapper.style.top = '0';
        wrapper.style.left = '0';
        wrapper.style.width = '100%';
        wrapper.style.height = '100%';
        wrapper.setAttribute('data-state', newStateId);
        cont.appendChild(wrapper);

        // Mount the screen into its wrapper
        newScreen.mount(wrapper);

        // Animate entry
        return waitForAnimation(wrapper, 'screen-enter').then(function () {
          wrapper.classList.remove('screen-enter');
          wrapper.classList.add('screen-active');
          transitioning = false;
          CricketGame.EventBus.emit('screen:mounted', { stateId: newStateId });
        });
      }

      if (oldScreen) {
        // Find old wrapper
        var oldWrapper = cont.querySelector('[data-state="' + oldStateId + '"]');
        if (oldWrapper) {
          return waitForAnimation(oldWrapper, 'screen-exit').then(function () {
            // Unmount old screen
            try { oldScreen.unmount(); } catch (e) { console.error('Screen unmount error:', e); }
            if (oldWrapper.parentNode) {
              oldWrapper.parentNode.removeChild(oldWrapper);
            }
            return mountNewScreen();
          });
        } else {
          try { oldScreen.unmount(); } catch (e) { console.error('Screen unmount error:', e); }
          return mountNewScreen();
        }
      }

      return mountNewScreen();
    },

    /**
     * Get the currently active screen instance.
     * @returns {Object|null}
     */
    getCurrentScreen: function () {
      return currentScreen;
    },

    /**
     * Forward an update tick to the current screen.
     * @param {number} dt - Delta time in seconds
     */
    update: function (dt) {
      if (currentScreen && typeof currentScreen.update === 'function') {
        currentScreen.update(dt);
      }
    },

    /**
     * Forward resize events to the current screen.
     * @param {number} w
     * @param {number} h
     */
    resize: function (w, h) {
      if (currentScreen && typeof currentScreen.resize === 'function') {
        currentScreen.resize(w, h);
      }
    },

    /**
     * Check if a transition is in progress.
     * @returns {boolean}
     */
    isTransitioning: function () {
      return transitioning;
    },

    /**
     * Initialize: listen for state changes and auto-transition screens.
     */
    init: function () {
      var self = this;
      CricketGame.EventBus.on('state:changed', function (evt) {
        self.transition(evt.to);
      });

      // Handle window resize
      window.addEventListener('resize', function () {
        self.resize(window.innerWidth, window.innerHeight);
      });
    }
  };
})();
