/**
 * CricketGame.AudioManager
 * Web Audio API procedural sound system.
 * All sounds are generated programmatically — no external audio files needed.
 * AudioContext is created lazily on first user interaction to comply with
 * browser autoplay policies.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.AudioManager = (function () {

  var ctx = null;          // AudioContext (created on first interaction)
  var masterGain = null;
  var categoryGains = {};  // { sfx, music, crowd }
  var muted = false;
  var initialized = false;

  var volumes = {
    sfx:   0.7,
    music: 0.5,
    crowd: 0.6
  };

  /**
   * Lazily initialise the AudioContext and gain graph.
   */
  function ensureContext() {
    if (ctx) return true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = 1.0;
      masterGain.connect(ctx.destination);

      ['sfx', 'music', 'crowd'].forEach(function (cat) {
        var g = ctx.createGain();
        g.gain.value = volumes[cat];
        g.connect(masterGain);
        categoryGains[cat] = g;
      });

      initialized = true;
      return true;
    } catch (e) {
      console.warn('AudioManager: Web Audio API not available', e);
      return false;
    }
  }

  /**
   * Resume the AudioContext if it is suspended (autoplay policy).
   */
  function resumeIfNeeded() {
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  }

  // ---- Sound generators ----

  /**
   * Create a noise buffer of a given duration.
   */
  function createNoiseBuffer(duration) {
    var sampleRate = ctx.sampleRate;
    var length = Math.floor(sampleRate * duration);
    var buffer = ctx.createBuffer(1, length, sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Play a burst of filtered white noise.
   * @param {Object} opts
   */
  function playNoiseBurst(opts) {
    var duration   = opts.duration || 0.1;
    var frequency  = opts.frequency || 2000;
    var filterType = opts.filterType || 'bandpass';
    var filterQ    = opts.filterQ || 1;
    var gainValue  = opts.gain || 0.5;
    var fadeOut     = opts.fadeOut !== undefined ? opts.fadeOut : duration * 0.5;
    var category   = opts.category || 'sfx';
    var startDelay = opts.startDelay || 0;

    var now = ctx.currentTime + startDelay;
    var noiseBuffer = createNoiseBuffer(duration);

    var source = ctx.createBufferSource();
    source.buffer = noiseBuffer;

    var filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    filter.Q.value = filterQ;

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.linearRampToValueAtTime(0, now + fadeOut);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(categoryGains[category] || categoryGains.sfx);

    source.start(now);
    source.stop(now + duration);
  }

  /**
   * Play a sine tone.
   * @param {Object} opts
   */
  function playSineTone(opts) {
    var frequency  = opts.frequency || 440;
    var endFreq    = opts.endFrequency || opts.frequency || 440;
    var duration   = opts.duration || 0.1;
    var gainValue  = opts.gain || 0.3;
    var category   = opts.category || 'sfx';
    var startDelay = opts.startDelay || 0;

    var now = ctx.currentTime + startDelay;

    var osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, now);
    if (endFreq !== frequency) {
      osc.frequency.linearRampToValueAtTime(endFreq, now + duration);
    }

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.linearRampToValueAtTime(0, now + duration);

    osc.connect(gain);
    gain.connect(categoryGains[category] || categoryGains.sfx);

    osc.start(now);
    osc.stop(now + duration);
  }

  // ---- Named sound definitions ----

  var soundGenerators = {
    bat_hit: function () {
      playNoiseBurst({
        duration: 0.10,
        frequency: 2000,
        filterType: 'bandpass',
        filterQ: 2,
        gain: 0.5,
        fadeOut: 0.08,
        category: 'sfx'
      });
    },

    bat_hit_hard: function () {
      playNoiseBurst({
        duration: 0.15,
        frequency: 1400,
        filterType: 'bandpass',
        filterQ: 1.5,
        gain: 0.7,
        fadeOut: 0.12,
        category: 'sfx'
      });
    },

    crowd_cheer: function () {
      playNoiseBurst({
        duration: 0.5,
        frequency: 1200,
        filterType: 'lowpass',
        filterQ: 0.5,
        gain: 0.4,
        fadeOut: 0.45,
        category: 'crowd'
      });
    },

    crowd_roar: function () {
      playNoiseBurst({
        duration: 1.0,
        frequency: 800,
        filterType: 'lowpass',
        filterQ: 0.5,
        gain: 0.6,
        fadeOut: 0.9,
        category: 'crowd'
      });
    },

    crowd_gasp: function () {
      playNoiseBurst({
        duration: 0.2,
        frequency: 1600,
        filterType: 'bandpass',
        filterQ: 1,
        gain: 0.45,
        fadeOut: 0.15,
        category: 'crowd'
      });
    },

    wicket_stumps: function () {
      playNoiseBurst({
        duration: 0.2,
        frequency: 3000,
        filterType: 'highpass',
        filterQ: 2,
        gain: 0.6,
        fadeOut: 0.15,
        category: 'sfx'
      });
      playSineTone({
        frequency: 800,
        duration: 0.2,
        gain: 0.4,
        category: 'sfx'
      });
    },

    boundary_four: function () {
      soundGenerators.bat_hit();
      setTimeout(function () {
        if (ctx) soundGenerators.crowd_cheer();
      }, 80);
    },

    boundary_six: function () {
      soundGenerators.bat_hit_hard();
      setTimeout(function () {
        if (ctx) soundGenerators.crowd_roar();
      }, 100);
    },

    ui_hover: function () {
      playSineTone({
        frequency: 440,
        duration: 0.05,
        gain: 0.1,
        category: 'sfx'
      });
    },

    ui_select: function () {
      playSineTone({
        frequency: 660,
        duration: 0.1,
        gain: 0.2,
        category: 'sfx'
      });
    },

    ui_back: function () {
      playSineTone({
        frequency: 440,
        endFrequency: 220,
        duration: 0.1,
        gain: 0.2,
        category: 'sfx'
      });
    }
  };

  // ---- Auto-initialise on first user gesture ----
  function initOnGesture() {
    if (initialized) return;
    ensureContext();
    document.removeEventListener('click', initOnGesture);
    document.removeEventListener('keydown', initOnGesture);
    document.removeEventListener('touchstart', initOnGesture);
  }
  document.addEventListener('click', initOnGesture);
  document.addEventListener('keydown', initOnGesture);
  document.addEventListener('touchstart', initOnGesture);

  // ---- Public API ----
  return {
    /**
     * Play a named sound.
     * @param {string} soundName
     */
    play: function (soundName) {
      if (muted) return;
      if (!ensureContext()) return;
      resumeIfNeeded();

      var generator = soundGenerators[soundName];
      if (!generator) {
        console.warn('AudioManager.play: unknown sound "' + soundName + '"');
        return;
      }
      generator();
    },

    /**
     * Generate and play a sound by type (alias for play).
     * @param {string} type
     */
    generateSound: function (type) {
      this.play(type);
    },

    /**
     * Set the volume for a category.
     * @param {string} category - 'sfx', 'music', or 'crowd'
     * @param {number} level - 0.0 to 1.0
     */
    setVolume: function (category, level) {
      level = Math.max(0, Math.min(1, level));
      volumes[category] = level;
      if (categoryGains[category]) {
        categoryGains[category].gain.setValueAtTime(level, ctx.currentTime);
      }
    },

    /**
     * Get current volume for a category.
     * @param {string} category
     * @returns {number}
     */
    getVolume: function (category) {
      return volumes[category] !== undefined ? volumes[category] : 1;
    },

    /**
     * Mute all audio output.
     */
    mute: function () {
      muted = true;
      if (masterGain) {
        masterGain.gain.setValueAtTime(0, ctx.currentTime);
      }
    },

    /**
     * Unmute audio output.
     */
    unmute: function () {
      muted = false;
      if (masterGain) {
        masterGain.gain.setValueAtTime(1, ctx.currentTime);
      }
    },

    /**
     * Toggle mute state.
     * @returns {boolean} New mute state
     */
    toggleMute: function () {
      if (muted) { this.unmute(); } else { this.mute(); }
      return muted;
    },

    /**
     * Whether audio is currently muted.
     * @returns {boolean}
     */
    isMuted: function () {
      return muted;
    },

    /**
     * Whether the AudioContext has been created.
     * @returns {boolean}
     */
    isInitialized: function () {
      return initialized;
    }
  };
})();
