window.CricketGame = window.CricketGame || {};

CricketGame.FieldRenderer = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.centerX = this.width / 2;
    this.centerY = this.height / 2;
    this._animationId = null;

    this.fieldPositions = {
      attacking: [
        { name: '1st Slip', rx: 0.05, ry: -0.06 },
        { name: '2nd Slip', rx: 0.08, ry: -0.09 },
        { name: '3rd Slip', rx: 0.11, ry: -0.12 },
        { name: 'Gully', rx: 0.14, ry: -0.08 },
        { name: 'Point', rx: 0.25, ry: -0.12 },
        { name: 'Cover', rx: 0.28, ry: 0.05 },
        { name: 'Mid Off', rx: 0.12, ry: 0.18 },
        { name: 'Mid On', rx: -0.12, ry: 0.18 },
        { name: 'Short Leg', rx: -0.06, ry: -0.04 },
        { name: 'Mid Wkt', rx: -0.22, ry: 0.08 },
        { name: 'Fine Leg', rx: -0.15, ry: -0.32 }
      ],
      defensive: [
        { name: 'Third Man', rx: 0.30, ry: -0.30 },
        { name: 'Deep Pt', rx: 0.38, ry: -0.10 },
        { name: 'Deep Cov', rx: 0.35, ry: 0.15 },
        { name: 'Long Off', rx: 0.18, ry: 0.38 },
        { name: 'Long On', rx: -0.18, ry: 0.38 },
        { name: 'Deep MW', rx: -0.35, ry: 0.15 },
        { name: 'Deep SqL', rx: -0.38, ry: -0.10 },
        { name: 'Deep FL', rx: -0.25, ry: -0.35 },
        { name: 'Mid Off', rx: 0.10, ry: 0.15 },
        { name: 'Mid On', rx: -0.10, ry: 0.15 },
        { name: 'Cover', rx: 0.22, ry: 0.02 }
      ],
      normal: [
        { name: 'Slip', rx: 0.07, ry: -0.08 },
        { name: 'Gully', rx: 0.14, ry: -0.10 },
        { name: 'Point', rx: 0.28, ry: -0.08 },
        { name: 'Cover', rx: 0.28, ry: 0.08 },
        { name: 'Mid Off', rx: 0.12, ry: 0.20 },
        { name: 'Mid On', rx: -0.12, ry: 0.20 },
        { name: 'Midwicket', rx: -0.28, ry: 0.08 },
        { name: 'Sq Leg', rx: -0.28, ry: -0.08 },
        { name: 'Fine Leg', rx: -0.18, ry: -0.30 },
        { name: 'Long Off', rx: 0.12, ry: 0.38 },
        { name: 'Long On', rx: -0.12, ry: 0.38 }
      ]
    };
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  render(matchState, stadiumPalette) {
    this.clear();
    var palette = stadiumPalette || {
      ground: ['#2d7a2d', '#3a9e3a', '#4db84d'],
      sky: ['#87CEEB', '#4a90d9'],
      stands: ['#808080', '#a0a0a0']
    };
    this.drawOutfield(palette);
    this.drawBoundaryRope();
    this.drawPitch();
    this.drawCreaseLines();
    var fieldSetting = (matchState && matchState.field) ? matchState.field : 'normal';
    this.drawFielders(fieldSetting);
    this.drawBatsmen();
    this.drawBowler();
    this.drawUmpires();
  }

  drawOutfield(palette) {
    var ctx = this.ctx;
    var cx = this.centerX;
    var cy = this.centerY;
    var rx = this.width * 0.46;
    var ry = this.height * 0.46;

    var colors = palette.ground || ['#2d7a2d', '#3a9e3a', '#4db84d'];
    var gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
    gradient.addColorStop(0, colors[2] || '#4db84d');
    gradient.addColorStop(0.6, colors[1] || '#3a9e3a');
    gradient.addColorStop(1, colors[0] || '#2d7a2d');

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (var i = 1; i <= 5; i++) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * (i / 5), ry * (i / 5), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawBoundaryRope() {
    var ctx = this.ctx;
    var cx = this.centerX;
    var cy = this.centerY;
    var rx = this.width * 0.44;
    var ry = this.height * 0.44;

    ctx.save();
    ctx.setLineDash([12, 6]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#f0d060';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([12, 6]);
    ctx.lineDashOffset = 6;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  drawPitch() {
    var ctx = this.ctx;
    var cx = this.centerX;
    var cy = this.centerY;
    var pitchW = this.width * 0.035;
    var pitchH = this.height * 0.22;

    ctx.save();
    ctx.fillStyle = '#c4a74e';
    ctx.fillRect(cx - pitchW / 2, cy - pitchH / 2, pitchW, pitchH);

    var goodLenH = pitchH * 0.25;
    var goodLenY = cy - pitchH * 0.1;
    ctx.fillStyle = '#b8993d';
    ctx.fillRect(cx - pitchW / 2, goodLenY, pitchW, goodLenH);

    ctx.strokeStyle = '#a08030';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - pitchW / 2, cy - pitchH / 2, pitchW, pitchH);
    ctx.restore();

    this._drawStumps(cx, cy - pitchH / 2 + 4);
    this._drawStumps(cx, cy + pitchH / 2 - 4);
  }

  _drawStumps(x, y) {
    var ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    for (var i = -2; i <= 2; i += 2) {
      ctx.beginPath();
      ctx.moveTo(x + i, y - 3);
      ctx.lineTo(x + i, y + 3);
      ctx.stroke();
    }
    ctx.strokeStyle = '#ffdd44';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 2, y - 3);
    ctx.lineTo(x + 2, y - 3);
    ctx.stroke();
    ctx.restore();
  }

  drawCreaseLines() {
    var ctx = this.ctx;
    var cx = this.centerX;
    var cy = this.centerY;
    var pitchH = this.height * 0.22;
    var creaseW = this.width * 0.06;

    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;

    var topEnd = cy - pitchH / 2;
    ctx.beginPath();
    ctx.moveTo(cx - creaseW / 2, topEnd + 8);
    ctx.lineTo(cx + creaseW / 2, topEnd + 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - creaseW / 2, topEnd + 2);
    ctx.lineTo(cx + creaseW / 2, topEnd + 2);
    ctx.stroke();

    var botEnd = cy + pitchH / 2;
    ctx.beginPath();
    ctx.moveTo(cx - creaseW / 2, botEnd - 8);
    ctx.lineTo(cx + creaseW / 2, botEnd - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - creaseW / 2, botEnd - 2);
    ctx.lineTo(cx + creaseW / 2, botEnd - 2);
    ctx.stroke();

    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - creaseW / 2, topEnd + 2);
    ctx.lineTo(cx - creaseW / 2, topEnd + 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + creaseW / 2, topEnd + 2);
    ctx.lineTo(cx + creaseW / 2, topEnd + 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - creaseW / 2, botEnd - 2);
    ctx.lineTo(cx - creaseW / 2, botEnd - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + creaseW / 2, botEnd - 2);
    ctx.lineTo(cx + creaseW / 2, botEnd - 8);
    ctx.stroke();
    ctx.restore();
  }

  drawFielders(fieldSetting) {
    var ctx = this.ctx;
    var cx = this.centerX;
    var cy = this.centerY;
    var positions = this.fieldPositions[fieldSetting] || this.fieldPositions.normal;

    ctx.save();
    for (var i = 0; i < positions.length; i++) {
      var pos = positions[i];
      var fx = cx + pos.rx * this.width;
      var fy = cy + pos.ry * this.height;

      ctx.beginPath();
      ctx.arc(fx, fy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#333333';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#cccccc';
      ctx.font = '8px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(pos.name, fx, fy + 7);
    }
    ctx.restore();

    this._drawWicketkeeper(ctx, cx + this.width * 0.015, cy - this.height * 0.115);
  }

  _drawWicketkeeper(ctx, x, y) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffcc00';
    ctx.fill();
    ctx.strokeStyle = '#aa8800';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#cccc00';
    ctx.font = '7px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('WK', x, y + 7);
    ctx.restore();
  }

  drawBatsmen() {
    var ctx = this.ctx;
    var cx = this.centerX;
    var cy = this.centerY;
    var pitchH = this.height * 0.22;

    var strikerX = cx - 8;
    var strikerY = cy + pitchH / 2 - 12;
    ctx.save();
    ctx.beginPath();
    ctx.arc(strikerX, strikerY - 6, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#4488ff';
    ctx.fill();
    ctx.strokeStyle = '#2244aa';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(strikerX, strikerY - 1);
    ctx.lineTo(strikerX, strikerY + 10);
    ctx.strokeStyle = '#4488ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(strikerX + 3, strikerY);
    ctx.lineTo(strikerX + 10, strikerY - 8);
    ctx.strokeStyle = '#cc9944';
    ctx.lineWidth = 2;
    ctx.stroke();

    var nonStrikerX = cx + 8;
    var nonStrikerY = cy - pitchH / 2 + 12;
    ctx.beginPath();
    ctx.arc(nonStrikerX, nonStrikerY - 5, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#6699dd';
    ctx.fill();
    ctx.strokeStyle = '#3366aa';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(nonStrikerX, nonStrikerY);
    ctx.lineTo(nonStrikerX, nonStrikerY + 8);
    ctx.strokeStyle = '#6699dd';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  drawBowler() {
    var ctx = this.ctx;
    var cx = this.centerX;
    var cy = this.centerY;
    var pitchH = this.height * 0.22;

    var bx = cx;
    var by = cy - pitchH / 2 - 10;

    ctx.save();
    ctx.beginPath();
    ctx.arc(bx, by - 6, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#dd3333';
    ctx.fill();
    ctx.strokeStyle = '#882222';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(bx, by - 1);
    ctx.lineTo(bx, by + 10);
    ctx.strokeStyle = '#dd3333';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(bx, by + 2);
    ctx.lineTo(bx + 7, by - 5);
    ctx.strokeStyle = '#dd3333';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  drawUmpires() {
    var ctx = this.ctx;
    var cx = this.centerX;
    var cy = this.centerY;
    var pitchH = this.height * 0.22;

    ctx.save();
    ctx.fillStyle = '#222222';

    ctx.beginPath();
    ctx.arc(cx + this.width * 0.04, cy - pitchH / 2 - 5, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx - this.width * 0.22, cy + this.height * 0.01, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  animateBall(outcome, callback) {
    var self = this;
    var ctx = this.ctx;
    var cx = this.centerX;
    var cy = this.centerY;
    var pitchH = this.height * 0.22;

    var startX = cx;
    var startY = cy;
    var angle, distance, speed, arcHeight;

    switch (outcome) {
      case 'FOUR':
        angle = (Math.random() * Math.PI) - Math.PI / 2;
        distance = this.width * 0.44;
        speed = 0.018;
        arcHeight = 0;
        break;
      case 'SIX':
        angle = (Math.random() * Math.PI * 0.6) - Math.PI * 0.3;
        distance = this.width * 0.50;
        speed = 0.014;
        arcHeight = 60;
        break;
      case 'SINGLE':
        angle = (Math.random() * Math.PI) - Math.PI / 2;
        distance = this.width * 0.18;
        speed = 0.025;
        arcHeight = 0;
        break;
      case 'DOUBLE':
        angle = (Math.random() * Math.PI) - Math.PI / 2;
        distance = this.width * 0.25;
        speed = 0.022;
        arcHeight = 0;
        break;
      case 'TRIPLE':
        angle = (Math.random() * Math.PI) - Math.PI / 2;
        distance = this.width * 0.32;
        speed = 0.020;
        arcHeight = 0;
        break;
      case 'DOT':
        angle = (Math.random() * Math.PI) - Math.PI / 2;
        distance = this.width * 0.12;
        speed = 0.030;
        arcHeight = 0;
        break;
      case 'WICKET':
        angle = Math.PI / 2;
        distance = pitchH / 2;
        speed = 0.035;
        arcHeight = 0;
        break;
      default:
        angle = (Math.random() * Math.PI) - Math.PI / 2;
        distance = this.width * 0.15;
        speed = 0.025;
        arcHeight = 0;
    }

    var targetX = startX + Math.sin(angle) * distance;
    var targetY = startY - Math.cos(angle) * distance;
    var progress = 0;
    var trail = [];

    if (this._animationId) {
      cancelAnimationFrame(this._animationId);
    }

    function easeOut(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function frame() {
      progress += speed;
      if (progress > 1) progress = 1;

      var t = easeOut(progress);
      var bx = startX + (targetX - startX) * t;
      var by = startY + (targetY - startY) * t;

      if (arcHeight > 0) {
        by -= Math.sin(t * Math.PI) * arcHeight;
      }

      trail.push({ x: bx, y: by, alpha: 1 });
      if (trail.length > 15) {
        trail.shift();
      }

      ctx.save();
      for (var i = 0; i < trail.length; i++) {
        var pt = trail[i];
        var a = (i / trail.length) * 0.5;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 200, 50, ' + a + ')';
        ctx.fill();
      }

      var ballSize = outcome === 'SIX' ? 5 + Math.sin(t * Math.PI) * 3 : 4;
      ctx.beginPath();
      ctx.arc(bx, by, ballSize, 0, Math.PI * 2);
      var ballGrad = ctx.createRadialGradient(bx - 1, by - 1, 0, bx, by, ballSize);
      ballGrad.addColorStop(0, '#ff4444');
      ballGrad.addColorStop(0.5, '#cc0000');
      ballGrad.addColorStop(1, '#880000');
      ctx.fillStyle = ballGrad;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(bx - 1, by - 1, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fill();
      ctx.restore();

      if (progress < 1) {
        self._animationId = requestAnimationFrame(frame);
      } else {
        self._animationId = null;
        if (typeof callback === 'function') {
          callback();
        }
      }
    }

    this._animationId = requestAnimationFrame(frame);
  }

  resize(w, h) {
    this.canvas.width = w;
    this.canvas.height = h;
    this.width = w;
    this.height = h;
    this.centerX = w / 2;
    this.centerY = h / 2;
  }
};
