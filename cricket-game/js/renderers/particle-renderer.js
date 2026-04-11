window.CricketGame = window.CricketGame || {};

CricketGame.ParticleRenderer = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.weatherParticles = [];
    this._weatherType = null;
    this._weatherIntensity = 0;
    this._windDirection = 0;
    this._flashOverlay = null;
  }

  emitFireworks(x, y) {
    var colors = [
      '#ffcc00', '#ff8800', '#ff3300',
      '#ffee44', '#ffaa22', '#ff5500',
      '#ffffff', '#ffe066'
    ];

    for (var i = 0; i < 50; i++) {
      var angle = (Math.PI * 2 * i) / 50 + (Math.random() - 0.5) * 0.4;
      var speed = 2 + Math.random() * 5;
      var color = colors[Math.floor(Math.random() * colors.length)];

      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        maxLife: 1.0,
        decay: 0.008 + Math.random() * 0.012,
        color: color,
        size: 2 + Math.random() * 3,
        gravity: 0.05,
        type: 'firework'
      });
    }

    for (var j = 0; j < 15; j++) {
      var sparkAngle = Math.random() * Math.PI * 2;
      var sparkSpeed = 1 + Math.random() * 2;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(sparkAngle) * sparkSpeed,
        vy: Math.sin(sparkAngle) * sparkSpeed,
        life: 1.0,
        maxLife: 1.0,
        decay: 0.02 + Math.random() * 0.02,
        color: '#ffffff',
        size: 1 + Math.random() * 1.5,
        gravity: 0.02,
        type: 'spark'
      });
    }
  }

  emitBoundaryFlash() {
    var cx = this.canvas.width / 2;
    var cy = this.canvas.height / 2;

    this.particles.push({
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      life: 1.0,
      maxLife: 1.0,
      decay: 0.015,
      color: '#ffdd44',
      size: 10,
      gravity: 0,
      type: 'ring',
      radius: 10,
      maxRadius: Math.max(this.canvas.width, this.canvas.height) * 0.5
    });

    var rx = this.canvas.width * 0.44;
    var ry = this.canvas.height * 0.44;
    var count = 30;

    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 * i) / count;
      var px = cx + Math.cos(angle) * rx;
      var py = cy + Math.sin(angle) * ry;

      this.particles.push({
        x: px,
        y: py,
        vx: (Math.random() - 0.5) * 2,
        vy: -1 - Math.random() * 2,
        life: 1.0,
        maxLife: 1.0,
        decay: 0.015 + Math.random() * 0.01,
        color: '#ffcc00',
        size: 2 + Math.random() * 2,
        gravity: 0.03,
        type: 'boundary'
      });
    }
  }

  emitWicketEffect() {
    var cx = this.canvas.width / 2;
    var cy = this.canvas.height * 0.61;

    for (var i = 0; i < 30; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 1.5 + Math.random() * 4;

      this.particles.push({
        x: cx + (Math.random() - 0.5) * 10,
        y: cy + (Math.random() - 0.5) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 1.0,
        maxLife: 1.0,
        decay: 0.015 + Math.random() * 0.01,
        color: i < 20 ? '#ff2200' : '#ff8800',
        size: 2 + Math.random() * 2.5,
        gravity: 0.06,
        type: 'wicket'
      });
    }

    for (var j = 0; j < 6; j++) {
      var sy = Math.random();
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 4,
        y: cy - 5 + sy * 10,
        vx: (Math.random() - 0.5) * 6,
        vy: -3 - Math.random() * 4,
        life: 1.0,
        maxLife: 1.0,
        decay: 0.025,
        color: '#ddbb66',
        size: 1.5,
        gravity: 0.12,
        type: 'stump_fragment'
      });
    }

    this._flashOverlay = { life: 1.0, color: 'rgba(255, 0, 0, 0.15)' };
  }

  startRain(intensity) {
    this._weatherType = 'rain';
    this._weatherIntensity = Math.max(0, Math.min(1, intensity));
    this.weatherParticles = [];

    var count = Math.floor(60 + 140 * this._weatherIntensity);
    for (var i = 0; i < count; i++) {
      this._spawnRainDrop();
    }
  }

  _spawnRainDrop() {
    var w = this.canvas.width;
    var h = this.canvas.height;
    this.weatherParticles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: -0.5 + this._windDirection * 2,
      vy: 4 + Math.random() * 4 + this._weatherIntensity * 4,
      length: 6 + Math.random() * 8 + this._weatherIntensity * 4,
      alpha: 0.15 + Math.random() * 0.25,
      type: 'rain'
    });
  }

  startWind(direction) {
    this._windDirection = direction;
    this._weatherType = 'wind';
    this.weatherParticles = [];

    var count = 25;
    for (var i = 0; i < count; i++) {
      this._spawnWindStreak();
    }
  }

  _spawnWindStreak() {
    var w = this.canvas.width;
    var h = this.canvas.height;
    var dir = this._windDirection > 0 ? 1 : -1;

    this.weatherParticles.push({
      x: dir > 0 ? -10 : w + 10,
      y: Math.random() * h,
      vx: dir * (5 + Math.random() * 8),
      vy: (Math.random() - 0.5) * 0.5,
      length: 15 + Math.random() * 25,
      alpha: 0.08 + Math.random() * 0.12,
      type: 'wind'
    });
  }

  startFog() {
    this._weatherType = 'fog';
    this.weatherParticles = [];

    var count = 40;
    for (var i = 0; i < count; i++) {
      this.weatherParticles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.15,
        radius: 30 + Math.random() * 60,
        alpha: 0.04 + Math.random() * 0.08,
        type: 'fog'
      });
    }
  }

  stopWeather() {
    this._weatherType = null;
    this._weatherIntensity = 0;
    this.weatherParticles = [];
  }

  update(dt) {
    var i, p;
    var w = this.canvas.width;
    var h = this.canvas.height;

    for (i = this.particles.length - 1; i >= 0; i--) {
      p = this.particles[i];
      p.life -= p.decay;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      if (p.type === 'ring') {
        p.radius += (p.maxRadius - p.radius) * 0.06;
        continue;
      }

      p.vx *= 0.98;
      p.vy *= 0.98;
      p.vy += (p.gravity || 0);

      p.x += p.vx;
      p.y += p.vy;
    }

    if (this._flashOverlay) {
      this._flashOverlay.life -= dt * 4;
      if (this._flashOverlay.life <= 0) {
        this._flashOverlay = null;
      }
    }

    for (i = this.weatherParticles.length - 1; i >= 0; i--) {
      p = this.weatherParticles[i];

      if (p.type === 'rain') {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h + 10) {
          p.y = -10;
          p.x = Math.random() * w;
        }
        if (p.x < -10 || p.x > w + 10) {
          p.x = Math.random() * w;
          p.y = -10;
        }
      } else if (p.type === 'wind') {
        p.x += p.vx;
        p.y += p.vy;
        if ((p.vx > 0 && p.x > w + 30) || (p.vx < 0 && p.x < -30)) {
          p.x = p.vx > 0 ? -20 : w + 20;
          p.y = Math.random() * h;
        }
      } else if (p.type === 'fog') {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -p.radius) p.x = w + p.radius;
        if (p.x > w + p.radius) p.x = -p.radius;
        if (p.y < -p.radius) p.y = h + p.radius;
        if (p.y > h + p.radius) p.y = -p.radius;
      }
    }

    if (this._weatherType === 'rain') {
      var targetCount = Math.floor(60 + 140 * this._weatherIntensity);
      while (this.weatherParticles.length < targetCount) {
        this._spawnRainDrop();
      }
    } else if (this._weatherType === 'wind') {
      while (this.weatherParticles.length < 25) {
        this._spawnWindStreak();
      }
    }
  }

  render() {
    var ctx = this.ctx;
    var i, p;

    ctx.save();

    for (i = 0; i < this.weatherParticles.length; i++) {
      p = this.weatherParticles[i];

      if (p.type === 'rain') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 0.3, p.y + p.length);
        ctx.strokeStyle = 'rgba(180, 200, 255, ' + p.alpha.toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (p.type === 'wind') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.length * Math.sign(p.vx), p.y + p.vy * 2);
        ctx.strokeStyle = 'rgba(200, 210, 220, ' + p.alpha.toFixed(3) + ')';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      } else if (p.type === 'fog') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(220, 220, 230, ' + p.alpha.toFixed(3) + ')';
        ctx.fill();
      }
    }

    for (i = 0; i < this.particles.length; i++) {
      p = this.particles[i];
      var alpha = Math.max(0, p.life / p.maxLife);

      if (p.type === 'ring') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 221, 68, ' + (alpha * 0.5).toFixed(3) + ')';
        ctx.lineWidth = 3 * alpha;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius - 2, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, ' + (alpha * 0.3).toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.stroke();
        continue;
      }

      var size = p.size * (0.5 + alpha * 0.5);

      if (p.type === 'spark') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
        ctx.fill();
        continue;
      }

      if (p.type === 'stump_fragment') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = 'rgba(200, 170, 90, ' + alpha.toFixed(3) + ')';
        ctx.fillRect(-4, -1, 8, 2);
        ctx.restore();
        continue;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2);

      var r = parseInt(p.color.slice(1, 3), 16);
      var g = parseInt(p.color.slice(3, 5), 16);
      var b = parseInt(p.color.slice(5, 7), 16);
      ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + alpha.toFixed(3) + ')';
      ctx.fill();

      if (p.type === 'firework' && alpha > 0.5) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, size + 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + (alpha * 0.15).toFixed(3) + ')';
        ctx.fill();
      }
    }

    if (this._flashOverlay) {
      var fa = this._flashOverlay.life * 0.15;
      ctx.fillStyle = 'rgba(255, 0, 0, ' + fa.toFixed(3) + ')';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    ctx.restore();
  }

  clear() {
    this.particles = [];
    this._flashOverlay = null;
  }
};
