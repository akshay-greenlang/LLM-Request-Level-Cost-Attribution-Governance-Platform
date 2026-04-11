window.CricketGame = window.CricketGame || {};

CricketGame.BallRenderer = class {
  constructor(ctx) {
    this.ctx = ctx;
    this.active = false;
    this.ballX = 0;
    this.ballY = 0;
    this.startX = 0;
    this.startY = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.progress = 0;
    this.speed = 0.02;
    this.arcHeight = 0;
    this.trail = [];
    this.maxTrailLength = 20;
    this.outcome = '';
    this.onComplete = null;
  }

  startAnimation(outcome, fieldWidth, fieldHeight, onComplete) {
    this.active = true;
    this.progress = 0;
    this.trail = [];
    this.outcome = outcome;
    this.onComplete = onComplete || null;

    this.startX = fieldWidth / 2;
    this.startY = fieldHeight / 2;

    var boundaryRx = fieldWidth * 0.44;
    var boundaryRy = fieldHeight * 0.44;
    var cx = fieldWidth / 2;
    var cy = fieldHeight / 2;
    var angle, dist;

    switch (outcome) {
      case 'FOUR':
        angle = (Math.random() * Math.PI * 1.4) - Math.PI * 0.7;
        dist = 1.0;
        this.speed = 0.016;
        this.arcHeight = 0;
        this.targetX = cx + Math.sin(angle) * boundaryRx * dist;
        this.targetY = cy - Math.cos(angle) * boundaryRy * dist;
        break;

      case 'SIX':
        angle = (Math.random() * Math.PI * 1.0) - Math.PI * 0.5;
        dist = 1.15;
        this.speed = 0.012;
        this.arcHeight = fieldHeight * 0.15;
        this.targetX = cx + Math.sin(angle) * boundaryRx * dist;
        this.targetY = cy - Math.cos(angle) * boundaryRy * dist;
        break;

      case 'SINGLE':
        angle = (Math.random() * Math.PI * 1.6) - Math.PI * 0.8;
        dist = 0.35 + Math.random() * 0.15;
        this.speed = 0.025;
        this.arcHeight = 0;
        this.targetX = cx + Math.sin(angle) * boundaryRx * dist;
        this.targetY = cy - Math.cos(angle) * boundaryRy * dist;
        break;

      case 'DOUBLE':
        angle = (Math.random() * Math.PI * 1.4) - Math.PI * 0.7;
        dist = 0.50 + Math.random() * 0.15;
        this.speed = 0.020;
        this.arcHeight = 0;
        this.targetX = cx + Math.sin(angle) * boundaryRx * dist;
        this.targetY = cy - Math.cos(angle) * boundaryRy * dist;
        break;

      case 'TRIPLE':
        angle = (Math.random() * Math.PI * 1.4) - Math.PI * 0.7;
        dist = 0.65 + Math.random() * 0.15;
        this.speed = 0.018;
        this.arcHeight = 0;
        this.targetX = cx + Math.sin(angle) * boundaryRx * dist;
        this.targetY = cy - Math.cos(angle) * boundaryRy * dist;
        break;

      case 'DOT':
        angle = (Math.random() * Math.PI * 1.6) - Math.PI * 0.8;
        dist = 0.20 + Math.random() * 0.12;
        this.speed = 0.030;
        this.arcHeight = 0;
        this.targetX = cx + Math.sin(angle) * boundaryRx * dist;
        this.targetY = cy - Math.cos(angle) * boundaryRy * dist;
        break;

      case 'WICKET':
        this.speed = 0.035;
        this.arcHeight = 0;
        this.targetX = cx;
        this.targetY = cy + fieldHeight * 0.11;
        break;

      case 'WIDE':
      case 'NO_BALL':
        angle = (Math.random() > 0.5 ? 1 : -1) * (Math.PI * 0.15 + Math.random() * 0.1);
        dist = 0.18;
        this.speed = 0.028;
        this.arcHeight = 0;
        this.targetX = cx + Math.sin(angle) * boundaryRx * dist;
        this.targetY = cy - Math.cos(angle) * boundaryRy * dist;
        break;

      default:
        angle = (Math.random() * Math.PI * 1.2) - Math.PI * 0.6;
        dist = 0.25;
        this.speed = 0.025;
        this.arcHeight = 0;
        this.targetX = cx + Math.sin(angle) * boundaryRx * dist;
        this.targetY = cy - Math.cos(angle) * boundaryRy * dist;
    }
  }

  update(dt) {
    if (!this.active) return false;

    this.progress += dt * this.speed * 60;

    var t = this._easeOutCubic(Math.min(this.progress, 1));

    this.ballX = this.startX + (this.targetX - this.startX) * t;
    this.ballY = this.startY + (this.targetY - this.startY) * t;

    if (this.arcHeight > 0) {
      this.ballY -= Math.sin(t * Math.PI) * this.arcHeight;
    }

    this.trail.push({
      x: this.ballX,
      y: this.ballY,
      life: 1.0
    });

    while (this.trail.length > this.maxTrailLength) {
      this.trail.shift();
    }

    for (var i = 0; i < this.trail.length; i++) {
      this.trail[i].life -= dt * 3;
    }

    this.trail = this.trail.filter(function(p) { return p.life > 0; });

    if (this.progress >= 1) {
      this.active = false;
      if (typeof this.onComplete === 'function') {
        this.onComplete();
      }
      return true;
    }

    return false;
  }

  render() {
    if (!this.active && this.trail.length === 0) return;

    var ctx = this.ctx;
    ctx.save();

    for (var i = 0; i < this.trail.length; i++) {
      var pt = this.trail[i];
      var alpha = pt.life * 0.6 * (i / this.trail.length);
      var size = 1.5 + (i / this.trail.length) * 1.5;

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 100, 80, ' + alpha.toFixed(3) + ')';
      ctx.fill();
    }

    if (this.active) {
      var ballSize = 4;
      if (this.outcome === 'SIX') {
        ballSize = 4 + Math.sin(this.progress * Math.PI) * 2.5;
      }

      ctx.beginPath();
      ctx.arc(this.ballX, this.ballY, ballSize + 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 200, 100, 0.25)';
      ctx.fill();

      var grad = ctx.createRadialGradient(
        this.ballX - 1, this.ballY - 1, 0,
        this.ballX, this.ballY, ballSize
      );
      grad.addColorStop(0, '#ff5544');
      grad.addColorStop(0.4, '#cc1100');
      grad.addColorStop(1, '#880000');

      ctx.beginPath();
      ctx.arc(this.ballX, this.ballY, ballSize, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(this.ballX - ballSize * 0.3, this.ballY - ballSize * 0.3, ballSize * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,200,0.4)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.arc(this.ballX, this.ballY, ballSize * 0.7, -0.3, 0.8);
      ctx.stroke();
    }

    ctx.restore();
  }

  reset() {
    this.active = false;
    this.progress = 0;
    this.trail = [];
    this.onComplete = null;
  }

  _easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  _easeOutQuad(t) {
    return t * (2 - t);
  }
};
