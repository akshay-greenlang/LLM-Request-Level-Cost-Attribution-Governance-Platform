window.CricketGame = window.CricketGame || {};

CricketGame.WagonWheelRenderer = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.shots = [];
    this.width = canvas.width;
    this.height = canvas.height;
    this.centerX = this.width / 2;
    this.centerY = this.height / 2;
    this.radius = Math.min(this.width, this.height) * 0.42;

    this.runColors = {
      0: '#888888',
      1: '#ffffff',
      2: '#44cc44',
      3: '#33bb33',
      4: '#ffcc00',
      6: '#ff8800'
    };
  }

  render(shots) {
    var displayShots = shots || this.shots;
    var ctx = this.ctx;
    var cx = this.centerX;
    var cy = this.centerY;
    var r = this.radius;

    ctx.clearRect(0, 0, this.width, this.height);

    ctx.save();

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    var bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    bgGrad.addColorStop(0, '#2a6e2a');
    bgGrad.addColorStop(1, '#1a4e1a');
    ctx.fillStyle = bgGrad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 0.5;
    for (var ring = 1; ring <= 4; ring++) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * (ring / 4), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 0.5;
    for (var seg = 0; seg < 8; seg++) {
      var segAngle = (Math.PI * 2 * seg) / 8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(segAngle) * r, cy + Math.sin(segAngle) * r);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 220, 100, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    var pitchW = r * 0.06;
    var pitchH = r * 0.35;
    ctx.fillStyle = 'rgba(180, 150, 80, 0.4)';
    ctx.fillRect(cx - pitchW / 2, cy - pitchH / 2, pitchW, pitchH);

    ctx.font = '8px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,0.3)';

    var labels = [
      { name: 'Off', angle: -Math.PI / 2 },
      { name: 'Leg', angle: Math.PI / 2 },
      { name: 'Straight', angle: 0 },
      { name: 'Behind', angle: Math.PI }
    ];
    for (var li = 0; li < labels.length; li++) {
      var lbl = labels[li];
      var lx = cx + Math.cos(lbl.angle) * (r + 14);
      var ly = cy + Math.sin(lbl.angle) * (r + 14);
      ctx.fillText(lbl.name, lx, ly);
    }

    for (var i = 0; i < displayShots.length; i++) {
      var shot = displayShots[i];
      var shotAngle = shot.angle;
      var distance = Math.min(shot.distance || (shot.runs >= 6 ? 1.0 : shot.runs >= 4 ? 0.95 : shot.runs * 0.25 + 0.1), 1.0);
      var shotDist = distance * r;
      var endX = cx + Math.cos(shotAngle) * shotDist;
      var endY = cy + Math.sin(shotAngle) * shotDist;
      var color = this.runColors[shot.runs] || this.runColors[1];

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = color;
      ctx.lineWidth = shot.runs >= 4 ? 2.5 : 1.5;
      ctx.globalAlpha = 0.7;
      ctx.stroke();
      ctx.globalAlpha = 1.0;

      ctx.beginPath();
      ctx.arc(endX, endY, shot.runs >= 4 ? 4 : 3, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      if (shot.runs >= 4) {
        ctx.beginPath();
        ctx.arc(endX, endY, 6, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      }
    }

    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    this._drawLegend(ctx);

    ctx.restore();
  }

  _drawLegend(ctx) {
    var lx = 8;
    var ly = this.height - 70;

    ctx.font = '9px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    var items = [
      { label: '1', color: this.runColors[1] },
      { label: '2', color: this.runColors[2] },
      { label: '4', color: this.runColors[4] },
      { label: '6', color: this.runColors[6] }
    ];

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var iy = ly + i * 14;

      ctx.beginPath();
      ctx.arc(lx + 5, iy, 3, 0, Math.PI * 2);
      ctx.fillStyle = item.color;
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText(item.label + (item.label === '1' ? ' run' : ' runs'), lx + 12, iy);
    }
  }

  addShot(angle, runs) {
    var distance;
    if (runs >= 6) {
      distance = 1.0;
    } else if (runs >= 4) {
      distance = 0.92 + Math.random() * 0.08;
    } else if (runs === 3) {
      distance = 0.65 + Math.random() * 0.15;
    } else if (runs === 2) {
      distance = 0.45 + Math.random() * 0.15;
    } else if (runs === 1) {
      distance = 0.25 + Math.random() * 0.15;
    } else {
      distance = 0.1 + Math.random() * 0.1;
    }

    this.shots.push({
      angle: angle,
      distance: distance,
      runs: runs
    });
  }

  clear() {
    this.shots = [];
  }

  resize(w, h) {
    this.canvas.width = w;
    this.canvas.height = h;
    this.width = w;
    this.height = h;
    this.centerX = w / 2;
    this.centerY = h / 2;
    this.radius = Math.min(w, h) * 0.42;
  }
};
