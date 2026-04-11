/**
 * CricketGame.BattingMechanic
 * THE STAR FEATURE — The radial arc timing system.
 *
 * Two-phase batting interaction:
 *   Phase 1 (SHOT_SELECT) — Player picks a shot type
 *   Phase 2 (TIMING)      — A cursor sweeps across a coloured semicircular arc;
 *                            the player taps SPACE / clicks to lock the cursor.
 *                            The zone the cursor lands in determines the outcome.
 *
 * Designed to be driven by requestAnimationFrame and rendered on a <canvas>.
 */
window.CricketGame = window.CricketGame || {};

CricketGame.BattingMechanic = (function () {

  // ---- Shot type definitions ----
  var SHOT_TYPES = {
    Defensive: { fourMultiplier: 0.3, sixMultiplier: 0.1, wicketMultiplier: 0.3, speedMultiplier: 0.7, label: 'Defensive' },
    Drive:     { fourMultiplier: 1.2, sixMultiplier: 0.6, wicketMultiplier: 0.8, speedMultiplier: 1.0, label: 'Drive' },
    Pull:      { fourMultiplier: 1.0, sixMultiplier: 1.3, wicketMultiplier: 1.2, speedMultiplier: 1.2, label: 'Pull' },
    Sweep:     { fourMultiplier: 0.8, sixMultiplier: 0.5, wicketMultiplier: 1.0, speedMultiplier: 0.9, label: 'Sweep' },
    Loft:      { fourMultiplier: 0.7, sixMultiplier: 2.0, wicketMultiplier: 1.8, speedMultiplier: 1.5, label: 'Loft' },
    Nudge:     { fourMultiplier: 0.4, sixMultiplier: 0.2, wicketMultiplier: 0.4, speedMultiplier: 0.6, label: 'Nudge' }
  };

  var SHOT_NAMES = ['Defensive', 'Drive', 'Pull', 'Sweep', 'Loft', 'Nudge'];

  var Phase = {
    SHOT_SELECT: 'SHOT_SELECT',
    TIMING:      'TIMING',
    RESULT:      'RESULT'
  };

  // ---- Constructor ----

  /**
   * @param {HTMLCanvasElement} canvas
   */
  function BattingMechanic(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    this.phase = Phase.SHOT_SELECT;
    this.selectedShot = null;

    // Zone config (set by setZones)
    this.zones = [];
    this.cursorSpeed = 3.0;      // degrees per frame at 60 fps baseline
    this.edgeZoneWidth = 2.5;

    // Cursor state
    this.cursorAngle = 0;        // degrees (0-180)
    this.cursorDirection = 1;    // 1 = left-to-right, -1 = right-to-left
    this.cursorLocked = false;

    // Timing
    this.lastTimestamp = 0;

    // Result display
    this.resultText = '';
    this.resultColor = '#ffffff';
    this.resultTimer = 0;
    this.RESULT_DISPLAY_MS = 1500;

    // Flash effect
    this.flashZone = null;
    this.flashAlpha = 0;

    // Shot-select button rects (populated on draw)
    this.shotButtons = [];

    // Input binding
    this._boundKeyDown = this.handleKeyDown.bind(this);
    this._boundClick = this.handleClick.bind(this);

    this.enabled = false;
  }

  // ---- Prototype ----

  BattingMechanic.prototype = {

    // ---- Lifecycle ----

    /**
     * Enable the mechanic: bind inputs, start rendering.
     */
    enable: function () {
      if (this.enabled) return;
      this.enabled = true;
      this.phase = Phase.SHOT_SELECT;
      this.cursorLocked = false;
      document.addEventListener('keydown', this._boundKeyDown);
      this.canvas.addEventListener('click', this._boundClick);
    },

    /**
     * Disable the mechanic: unbind inputs.
     */
    disable: function () {
      this.enabled = false;
      document.removeEventListener('keydown', this._boundKeyDown);
      this.canvas.removeEventListener('click', this._boundClick);
    },

    // ---- Zone configuration ----

    /**
     * Accept zone config from ProbabilityEngine.calculateZones().
     * @param {Object} zoneConfig
     */
    setZones: function (zoneConfig) {
      this.zones = zoneConfig.zones || [];
      this.cursorSpeed = zoneConfig.cursorSpeed || 3.0;
      this.edgeZoneWidth = zoneConfig.edgeZoneWidth || 2.5;
    },

    // ---- Main render loop ----

    /**
     * Called from requestAnimationFrame.
     * @param {DOMHighResTimeStamp} timestamp
     */
    render: function (timestamp) {
      if (!this.enabled) return;

      var dt = 0;
      if (this.lastTimestamp > 0) {
        dt = (timestamp - this.lastTimestamp) / 1000; // seconds
      }
      this.lastTimestamp = timestamp;

      // Clamp dt to avoid huge jumps after tab switch
      if (dt > 0.1) dt = 0.016;

      var ctx = this.ctx;
      var w = this.canvas.width;
      var h = this.canvas.height;

      // Clear
      ctx.clearRect(0, 0, w, h);

      if (this.phase === Phase.SHOT_SELECT) {
        this.drawShotSelect(ctx, w, h);
      } else if (this.phase === Phase.TIMING) {
        this.updateCursor(dt);
        this.drawArc(ctx, w, h);
        this.drawCursor(ctx, w, h);
        this.drawLabels(ctx, w, h);
      } else if (this.phase === Phase.RESULT) {
        this.drawArc(ctx, w, h);
        this.drawCursor(ctx, w, h);
        this.drawFlash(ctx, w, h, dt);
        this.drawResult(ctx, w, h);
        this.resultTimer -= dt * 1000;
        if (this.resultTimer <= 0) {
          this.reset();
        }
      }
    },

    // ---- Shot select phase ----

    drawShotSelect: function (ctx, w, h) {
      var btnW = 140;
      var btnH = 50;
      var gap = 16;
      var cols = 3;
      var rows = 2;
      var totalW = cols * btnW + (cols - 1) * gap;
      var totalH = rows * btnH + (rows - 1) * gap;
      var startX = (w - totalW) / 2;
      var startY = (h - totalH) / 2;

      // Title
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('Select Your Shot', w / 2, startY - 30);

      this.shotButtons = [];

      for (var i = 0; i < SHOT_NAMES.length; i++) {
        var col = i % cols;
        var row = Math.floor(i / cols);
        var x = startX + col * (btnW + gap);
        var y = startY + row * (btnH + gap);

        // Button background
        ctx.fillStyle = '#1e1e2e';
        ctx.strokeStyle = '#5ac8fa';
        ctx.lineWidth = 2;
        this.roundRect(ctx, x, y, btnW, btnH, 8);
        ctx.fill();
        ctx.stroke();

        // Label
        ctx.fillStyle = '#ffffff';
        ctx.font = '16px "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(SHOT_NAMES[i], x + btnW / 2, y + btnH / 2);

        this.shotButtons.push({
          name: SHOT_NAMES[i],
          x: x,
          y: y,
          w: btnW,
          h: btnH
        });
      }
    },

    roundRect: function (ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    },

    // ---- Timing phase ----

    /**
     * Move the cursor back and forth across 0-180 degrees.
     * @param {number} dt - seconds
     */
    updateCursor: function (dt) {
      if (this.cursorLocked) return;

      // degrees per second (cursorSpeed is degrees per frame at 60fps)
      var degreesPerSecond = this.cursorSpeed * 60;
      this.cursorAngle += this.cursorDirection * degreesPerSecond * dt;

      if (this.cursorAngle >= 180) {
        this.cursorAngle = 180;
        this.cursorDirection = -1;
      } else if (this.cursorAngle <= 0) {
        this.cursorAngle = 0;
        this.cursorDirection = 1;
      }
    },

    /**
     * Draw the coloured semicircular arc (0 to PI at bottom of canvas).
     */
    drawArc: function (ctx, w, h) {
      var centerX = w / 2;
      var centerY = h - 40;
      var radius = Math.min(w * 0.42, h * 0.55);
      var innerRadius = radius * 0.65;

      for (var i = 0; i < this.zones.length; i++) {
        var zone = this.zones[i];
        var startRad = this.degToArcRad(zone.startDeg);
        var endRad   = this.degToArcRad(zone.endDeg);

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, startRad, endRad);
        ctx.arc(centerX, centerY, innerRadius, endRad, startRad, true);
        ctx.closePath();

        ctx.fillStyle = zone.color;
        ctx.globalAlpha = 0.85;
        ctx.fill();

        // Thin border between zones
        ctx.strokeStyle = '#0a0a12';
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 1;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    },

    /**
     * Draw the sweeping cursor line with a glow effect.
     */
    drawCursor: function (ctx, w, h) {
      var centerX = w / 2;
      var centerY = h - 40;
      var radius = Math.min(w * 0.42, h * 0.55);
      var innerRadius = radius * 0.65;

      var rad = this.degToArcRad(this.cursorAngle);
      var cosR = Math.cos(rad);
      var sinR = Math.sin(rad);

      var x1 = centerX + innerRadius * cosR;
      var y1 = centerY + innerRadius * sinR;
      var x2 = centerX + (radius + 10) * cosR;
      var y2 = centerY + (radius + 10) * sinR;

      // Glow
      ctx.save();
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 18;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();

      // Core line (crisp white)
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Small circle at tip
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x2, y2, 4, 0, Math.PI * 2);
      ctx.fill();
    },

    /**
     * Draw subtle zone labels along the arc.
     */
    drawLabels: function (ctx, w, h) {
      var centerX = w / 2;
      var centerY = h - 40;
      var radius = Math.min(w * 0.42, h * 0.55);
      var labelRadius = radius * 0.8;

      ctx.font = '11px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (var i = 0; i < this.zones.length; i++) {
        var zone = this.zones[i];
        var midDeg = (zone.startDeg + zone.endDeg) / 2;
        var span = zone.endDeg - zone.startDeg;

        // Skip label if zone is too narrow
        if (span < 6) continue;

        var rad = this.degToArcRad(midDeg);
        var lx = centerX + labelRadius * Math.cos(rad);
        var ly = centerY + labelRadius * Math.sin(rad);

        var label = this.zoneLabel(zone.type);

        ctx.fillStyle = zone.type === 'DOT' ? '#888888' : '#000000';
        ctx.globalAlpha = 0.8;
        ctx.fillText(label, lx, ly);
      }
      ctx.globalAlpha = 1;
    },

    /**
     * Flash the landed zone on result.
     */
    drawFlash: function (ctx, w, h, dt) {
      if (!this.flashZone) return;

      this.flashAlpha -= dt * 2;
      if (this.flashAlpha <= 0) {
        this.flashAlpha = 0;
        this.flashZone = null;
        return;
      }

      var centerX = w / 2;
      var centerY = h - 40;
      var radius = Math.min(w * 0.42, h * 0.55);
      var innerRadius = radius * 0.65;

      var startRad = this.degToArcRad(this.flashZone.startDeg);
      var endRad   = this.degToArcRad(this.flashZone.endDeg);

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius + 5, startRad, endRad);
      ctx.arc(centerX, centerY, innerRadius - 5, endRad, startRad, true);
      ctx.closePath();

      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = this.flashAlpha;
      ctx.fill();
      ctx.globalAlpha = 1;
    },

    /**
     * Draw result text overlay.
     */
    drawResult: function (ctx, w, h) {
      ctx.save();
      ctx.font = 'bold 48px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = this.resultColor;
      ctx.shadowColor = this.resultColor;
      ctx.shadowBlur = 20;
      ctx.fillText(this.resultText, w / 2, h / 2 - 40);
      ctx.restore();

      // Shot type subtitle
      if (this.selectedShot) {
        ctx.font = '18px "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#aaaaaa';
        ctx.fillText(this.selectedShot + ' shot', w / 2, h / 2 + 10);
      }
    },

    // ---- Input handling ----

    handleKeyDown: function (e) {
      if (!this.enabled) return;
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        this.handleInput();
      }
    },

    handleClick: function (e) {
      if (!this.enabled) return;

      if (this.phase === Phase.SHOT_SELECT) {
        var rect = this.canvas.getBoundingClientRect();
        var mx = e.clientX - rect.left;
        var my = e.clientY - rect.top;
        // Scale for canvas resolution
        mx *= (this.canvas.width / rect.width);
        my *= (this.canvas.height / rect.height);

        for (var i = 0; i < this.shotButtons.length; i++) {
          var btn = this.shotButtons[i];
          if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
            this.selectShot(btn.name);
            return;
          }
        }
        return;
      }

      if (this.phase === Phase.TIMING) {
        this.handleInput();
      }
    },

    handleInput: function () {
      if (this.phase === Phase.TIMING && !this.cursorLocked) {
        this.cursorLocked = true;
        var outcome = this.resolveOutcome(this.cursorAngle);
        this.showResult(outcome);
      }
    },

    // ---- Shot selection ----

    selectShot: function (shotName) {
      this.selectedShot = shotName;
      var shotDef = SHOT_TYPES[shotName];

      // Emit event so the game can recalculate zones with the shot modifier
      CricketGame.EventBus.emit('batting:shotSelected', {
        shotName: shotName,
        shotType: shotDef
      });

      // Transition to timing phase
      this.phase = Phase.TIMING;
      this.cursorAngle = 0;
      this.cursorDirection = 1;
      this.cursorLocked = false;

      if (CricketGame.AudioManager) {
        CricketGame.AudioManager.play('ui_select');
      }
    },

    // ---- Outcome resolution ----

    /**
     * Determine which zone the cursor is in and handle edge cases.
     * @param {number} angle - Cursor angle in degrees (0-180)
     * @returns {Object} { type, zone, angle }
     */
    resolveOutcome: function (angle) {
      var hitZone = null;
      var isEdge = false;

      for (var i = 0; i < this.zones.length; i++) {
        var zone = this.zones[i];
        if (angle >= zone.startDeg && angle <= zone.endDeg) {
          hitZone = zone;

          // Check edge proximity
          var distToStart = Math.abs(angle - zone.startDeg);
          var distToEnd   = Math.abs(angle - zone.endDeg);
          if (distToStart <= this.edgeZoneWidth || distToEnd <= this.edgeZoneWidth) {
            isEdge = true;
          }
          break;
        }
      }

      if (!hitZone) {
        // Fallback: closest zone
        var minDist = Infinity;
        for (var j = 0; j < this.zones.length; j++) {
          var mid = (this.zones[j].startDeg + this.zones[j].endDeg) / 2;
          var d = Math.abs(angle - mid);
          if (d < minDist) {
            minDist = d;
            hitZone = this.zones[j];
          }
        }
      }

      var outcomeType = hitZone.type;

      // Edge zone: probabilistic outcome
      if (isEdge) {
        outcomeType = this.resolveEdgeOutcome(angle, hitZone);
      }

      return {
        type: outcomeType,
        zone: hitZone,
        angle: angle,
        isEdge: isEdge,
        shotType: this.selectedShot
      };
    },

    /**
     * When the cursor is within edgeZoneWidth of a zone boundary,
     * there is a chance the outcome comes from the adjacent zone instead.
     */
    resolveEdgeOutcome: function (angle, currentZone) {
      var distToStart = Math.abs(angle - currentZone.startDeg);
      var distToEnd   = Math.abs(angle - currentZone.endDeg);

      // Find the adjacent zone
      var adjacentZone = null;
      var edgeDist = 0;

      if (distToStart <= this.edgeZoneWidth) {
        edgeDist = distToStart;
        // Find zone that ends at currentZone.startDeg
        for (var i = 0; i < this.zones.length; i++) {
          if (Math.abs(this.zones[i].endDeg - currentZone.startDeg) < 0.01 && this.zones[i] !== currentZone) {
            adjacentZone = this.zones[i];
            break;
          }
        }
      } else {
        edgeDist = distToEnd;
        // Find zone that starts at currentZone.endDeg
        for (var j = 0; j < this.zones.length; j++) {
          if (Math.abs(this.zones[j].startDeg - currentZone.endDeg) < 0.01 && this.zones[j] !== currentZone) {
            adjacentZone = this.zones[j];
            break;
          }
        }
      }

      if (!adjacentZone) return currentZone.type;

      // Probability of getting adjacent zone's outcome increases as cursor is closer to boundary
      var probability = 1 - (edgeDist / this.edgeZoneWidth);
      probability = probability * 0.5; // Max 50% chance of adjacent outcome

      if (Math.random() < probability) {
        return adjacentZone.type;
      }
      return currentZone.type;
    },

    // ---- Result display ----

    showResult: function (outcome) {
      this.phase = Phase.RESULT;
      this.resultTimer = this.RESULT_DISPLAY_MS;
      this.flashZone = outcome.zone;
      this.flashAlpha = 1;

      var display = this.outcomeDisplay(outcome.type);
      this.resultText = display.text;
      this.resultColor = display.color;

      // Play appropriate sound
      this.playOutcomeSound(outcome.type);

      // Emit event for match engine
      CricketGame.EventBus.emit('batting:outcome', {
        type: outcome.type,
        zone: outcome.zone,
        angle: outcome.angle,
        isEdge: outcome.isEdge,
        shotType: outcome.shotType
      });
    },

    outcomeDisplay: function (type) {
      switch (type) {
        case 'WICKET':  return { text: 'OUT!',      color: '#ff2d55' };
        case 'DOT':     return { text: 'Dot Ball',  color: '#888888' };
        case 'SINGLE':  return { text: '1 Run',     color: '#ffffff' };
        case 'DOUBLE':  return { text: '2 Runs',    color: '#30d158' };
        case 'TRIPLE':  return { text: '3 Runs',    color: '#34c759' };
        case 'FOUR':    return { text: 'FOUR!',     color: '#ffd60a' };
        case 'SIX':     return { text: 'SIX!',      color: '#ff9500' };
        case 'WIDE':    return { text: 'Wide',      color: '#5ac8fa' };
        case 'NO_BALL': return { text: 'No Ball',   color: '#5ac8fa' };
        default:        return { text: type,         color: '#ffffff' };
      }
    },

    playOutcomeSound: function (type) {
      if (!CricketGame.AudioManager) return;
      var am = CricketGame.AudioManager;

      switch (type) {
        case 'WICKET':  am.play('wicket_stumps'); am.play('crowd_gasp'); break;
        case 'FOUR':    am.play('boundary_four'); break;
        case 'SIX':     am.play('boundary_six'); break;
        case 'SINGLE':
        case 'DOUBLE':
        case 'TRIPLE':  am.play('bat_hit'); break;
        case 'DOT':     break;
        case 'WIDE':
        case 'NO_BALL': break;
      }
    },

    // ---- Reset ----

    /**
     * Prepare for the next delivery.
     */
    reset: function () {
      this.phase = Phase.SHOT_SELECT;
      this.cursorAngle = 0;
      this.cursorDirection = 1;
      this.cursorLocked = false;
      this.selectedShot = null;
      this.resultText = '';
      this.resultColor = '#ffffff';
      this.resultTimer = 0;
      this.flashZone = null;
      this.flashAlpha = 0;
    },

    // ---- Utilities ----

    /**
     * Convert zone degrees (0 = far left, 180 = far right) to canvas arc radians.
     * The arc is drawn at the bottom of the canvas as a semicircle from PI (left) to 0 (right).
     * So 0 degrees -> PI radians, 180 degrees -> 0 (2*PI) radians.
     */
    degToArcRad: function (deg) {
      // Map: 0 deg -> PI, 180 deg -> 0 (or 2*PI)
      return Math.PI - (deg * Math.PI / 180);
    },

    /**
     * Short label for a zone type.
     */
    zoneLabel: function (type) {
      switch (type) {
        case 'WICKET':  return 'W';
        case 'DOT':     return '.';
        case 'SINGLE':  return '1';
        case 'DOUBLE':  return '2';
        case 'TRIPLE':  return '3';
        case 'FOUR':    return '4';
        case 'SIX':     return '6';
        case 'WIDE':    return 'Wd';
        case 'NO_BALL': return 'Nb';
        default:        return '';
      }
    },

    /**
     * Get shot type definitions.
     * @returns {Object}
     */
    getShotTypes: function () {
      return SHOT_TYPES;
    }
  };

  // Expose Phase and SHOT_TYPES as statics
  BattingMechanic.Phase = Phase;
  BattingMechanic.SHOT_TYPES = SHOT_TYPES;
  BattingMechanic.SHOT_NAMES = SHOT_NAMES;

  return BattingMechanic;
})();
