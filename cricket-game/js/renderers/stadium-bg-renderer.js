window.CricketGame = window.CricketGame || {};

CricketGame.StadiumBgRenderer = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this._crowdDots = [];
    this._crowdInitialized = false;
    this._tickCounter = 0;
    this._lightsOn = false;
  }

  render(stadiumPalette, weatherEffects) {
    var ctx = this.ctx;
    var w = this.width;
    var h = this.height;
    var palette = stadiumPalette || {
      sky: ['#87CEEB', '#4a90d9'],
      stands: ['#808080', '#a0a0a0'],
      ground: ['#2d7a2d', '#3a9e3a', '#4db84d']
    };
    var weather = weatherEffects || {};
    var brightness = weather.brightness !== undefined ? weather.brightness : 1.0;
    var isNight = weather.isNight || false;
    var isDayNight = weather.isDayNight || false;

    ctx.clearRect(0, 0, w, h);
    ctx.save();

    this._drawSky(ctx, w, h, palette, brightness, isNight, isDayNight);
    this._drawStands(ctx, w, h, palette, brightness);
    this._drawCrowd(ctx, w, h, brightness);

    if (isNight || isDayNight) {
      this._drawStadiumLights(ctx, w, h);
    }

    this._drawWeatherOverlay(ctx, w, h, weather);

    ctx.restore();
    this._tickCounter++;
  }

  _drawSky(ctx, w, h, palette, brightness, isNight, isDayNight) {
    var skyColors = palette.sky || ['#87CEEB', '#4a90d9'];
    var skyHeight = h * 0.35;

    var grad = ctx.createLinearGradient(0, 0, 0, skyHeight);

    if (isNight) {
      grad.addColorStop(0, this._adjustBrightness('#0a0a2e', brightness * 0.4));
      grad.addColorStop(0.5, this._adjustBrightness('#141440', brightness * 0.5));
      grad.addColorStop(1, this._adjustBrightness('#1e1e55', brightness * 0.6));
    } else if (isDayNight) {
      grad.addColorStop(0, this._adjustBrightness('#2a2a60', brightness * 0.7));
      grad.addColorStop(0.4, this._adjustBrightness('#4a4a90', brightness * 0.8));
      grad.addColorStop(1, this._adjustBrightness(skyColors[1] || '#4a90d9', brightness * 0.7));
    } else {
      grad.addColorStop(0, this._adjustBrightness(skyColors[0] || '#87CEEB', brightness));
      grad.addColorStop(1, this._adjustBrightness(skyColors[1] || '#4a90d9', brightness));
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, skyHeight);

    if (isNight) {
      for (var s = 0; s < 30; s++) {
        var sx = ((s * 137 + 53) % 1000) / 1000 * w;
        var sy = ((s * 97 + 29) % 1000) / 1000 * skyHeight * 0.8;
        var ss = 0.5 + ((s * 73) % 100) / 100 * 1.5;
        var twinkle = 0.5 + Math.sin(this._tickCounter * 0.05 + s) * 0.3;

        ctx.beginPath();
        ctx.arc(sx, sy, ss, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 240, ' + twinkle.toFixed(3) + ')';
        ctx.fill();
      }
    }

    if (!isNight) {
      for (var ci = 0; ci < 5; ci++) {
        var cloudX = ((ci * 200 + 80 + this._tickCounter * 0.05) % (w + 100)) - 50;
        var cloudY = skyHeight * (0.15 + ((ci * 37) % 100) / 250);
        var cloudAlpha = 0.12 + ((ci * 53) % 100) / 500;

        ctx.fillStyle = 'rgba(255, 255, 255, ' + cloudAlpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(cloudX, cloudY, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cloudX + 18, cloudY + 3, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cloudX - 15, cloudY + 4, 13, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawStands(ctx, w, h, palette, brightness) {
    var standColors = palette.stands || ['#808080', '#a0a0a0'];
    var skyH = h * 0.35;
    var standH = h * 0.12;

    var topGrad = ctx.createLinearGradient(0, skyH, 0, skyH + standH);
    topGrad.addColorStop(0, this._adjustBrightness(standColors[0] || '#808080', brightness));
    topGrad.addColorStop(1, this._adjustBrightness(standColors[1] || '#a0a0a0', brightness));
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, skyH, w, standH);

    ctx.strokeStyle = this._adjustBrightness('#666666', brightness);
    ctx.lineWidth = 0.5;

    var sectionWidth = w / 12;
    for (var i = 1; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(i * sectionWidth, skyH);
      ctx.lineTo(i * sectionWidth, skyH + standH);
      ctx.stroke();
    }

    var rowCount = 4;
    var rowH = standH / rowCount;
    for (var row = 1; row < rowCount; row++) {
      ctx.beginPath();
      ctx.moveTo(0, skyH + row * rowH);
      ctx.lineTo(w, skyH + row * rowH);
      ctx.stroke();
    }

    var leftStandW = w * 0.06;
    var rightStandW = w * 0.06;
    var sideStandTop = skyH + standH * 0.3;
    var sideStandH = h - sideStandTop;

    var leftGrad = ctx.createLinearGradient(0, 0, leftStandW, 0);
    leftGrad.addColorStop(0, this._adjustBrightness(standColors[0], brightness * 0.9));
    leftGrad.addColorStop(1, this._adjustBrightness(standColors[1], brightness * 0.7));
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, sideStandTop, leftStandW, sideStandH);

    var rightGrad = ctx.createLinearGradient(w - rightStandW, 0, w, 0);
    rightGrad.addColorStop(0, this._adjustBrightness(standColors[1], brightness * 0.7));
    rightGrad.addColorStop(1, this._adjustBrightness(standColors[0], brightness * 0.9));
    ctx.fillStyle = rightGrad;
    ctx.fillRect(w - rightStandW, sideStandTop, rightStandW, sideStandH);

    var bottomStandH = h * 0.05;
    ctx.fillStyle = this._adjustBrightness(standColors[0], brightness * 0.85);
    ctx.fillRect(leftStandW, h - bottomStandH, w - leftStandW - rightStandW, bottomStandH);
  }

  _drawCrowd(ctx, w, h, brightness) {
    var skyH = h * 0.35;
    var standH = h * 0.12;

    if (!this._crowdInitialized) {
      this._crowdDots = [];
      var crowdCount = 200;
      for (var i = 0; i < crowdCount; i++) {
        this._crowdDots.push({
          x: Math.random() * w,
          y: skyH + Math.random() * standH,
          baseX: 0,
          baseY: 0,
          color: this._randomCrowdColor(),
          size: 1.5 + Math.random() * 1.5,
          wobbleSpeed: 0.5 + Math.random() * 2.0,
          wobbleAmp: 0.3 + Math.random() * 0.7,
          wobblePhase: Math.random() * Math.PI * 2
        });
        this._crowdDots[i].baseX = this._crowdDots[i].x;
        this._crowdDots[i].baseY = this._crowdDots[i].y;
      }

      var sideCount = 60;
      var leftW = w * 0.06;
      var rightX = w - w * 0.06;
      var sideTop = skyH + standH * 0.3;
      for (var si = 0; si < sideCount; si++) {
        var isLeft = si < sideCount / 2;
        this._crowdDots.push({
          x: isLeft ? Math.random() * leftW : rightX + Math.random() * leftW,
          y: sideTop + Math.random() * (h - sideTop - h * 0.05),
          baseX: 0,
          baseY: 0,
          color: this._randomCrowdColor(),
          size: 1.2 + Math.random() * 1.0,
          wobbleSpeed: 0.3 + Math.random() * 1.5,
          wobbleAmp: 0.2 + Math.random() * 0.5,
          wobblePhase: Math.random() * Math.PI * 2
        });
        var last = this._crowdDots[this._crowdDots.length - 1];
        last.baseX = last.x;
        last.baseY = last.y;
      }
      this._crowdInitialized = true;
    }

    var time = this._tickCounter * 0.02;
    for (var d = 0; d < this._crowdDots.length; d++) {
      var dot = this._crowdDots[d];
      var wobX = Math.sin(time * dot.wobbleSpeed + dot.wobblePhase) * dot.wobbleAmp;
      var wobY = Math.cos(time * dot.wobbleSpeed * 0.7 + dot.wobblePhase) * dot.wobbleAmp * 0.5;
      var dx = dot.baseX + wobX;
      var dy = dot.baseY + wobY;

      ctx.beginPath();
      ctx.arc(dx, dy, dot.size, 0, Math.PI * 2);
      ctx.fillStyle = dot.color;
      ctx.globalAlpha = brightness * 0.8;
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;
  }

  _drawStadiumLights(ctx, w, h) {
    var lightPositions = [
      { x: w * 0.12, y: h * 0.04 },
      { x: w * 0.35, y: h * 0.02 },
      { x: w * 0.65, y: h * 0.02 },
      { x: w * 0.88, y: h * 0.04 },
      { x: w * 0.02, y: h * 0.25 },
      { x: w * 0.98, y: h * 0.25 }
    ];

    for (var i = 0; i < lightPositions.length; i++) {
      var lp = lightPositions[i];

      ctx.fillStyle = '#444444';
      ctx.fillRect(lp.x - 1.5, lp.y, 3, 12);

      var glowGrad = ctx.createRadialGradient(lp.x, lp.y, 0, lp.x, lp.y, 40);
      glowGrad.addColorStop(0, 'rgba(255, 240, 180, 0.5)');
      glowGrad.addColorStop(0.3, 'rgba(255, 240, 180, 0.2)');
      glowGrad.addColorStop(1, 'rgba(255, 240, 180, 0)');
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 40, 0, Math.PI * 2);
      ctx.fillStyle = glowGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff8e0';
      ctx.fill();
      ctx.strokeStyle = '#cccc88';
      ctx.lineWidth = 1;
      ctx.stroke();

      var beamGrad = ctx.createRadialGradient(lp.x, lp.y, 5, lp.x, lp.y + 80, 120);
      beamGrad.addColorStop(0, 'rgba(255, 250, 220, 0.08)');
      beamGrad.addColorStop(1, 'rgba(255, 250, 220, 0)');
      ctx.beginPath();
      ctx.moveTo(lp.x - 30, lp.y + 5);
      ctx.lineTo(lp.x + 30, lp.y + 5);
      ctx.lineTo(lp.x + 60, lp.y + 120);
      ctx.lineTo(lp.x - 60, lp.y + 120);
      ctx.closePath();
      ctx.fillStyle = beamGrad;
      ctx.fill();
    }
  }

  _drawWeatherOverlay(ctx, w, h, weather) {
    if (weather.rain) {
      var rainAlpha = 0.03 + (weather.rain || 0) * 0.05;
      ctx.fillStyle = 'rgba(100, 120, 150, ' + rainAlpha.toFixed(3) + ')';
      ctx.fillRect(0, 0, w, h);
    }

    if (weather.fog) {
      var fogGrad = ctx.createLinearGradient(0, h * 0.3, 0, h);
      fogGrad.addColorStop(0, 'rgba(200, 200, 210, 0)');
      fogGrad.addColorStop(0.5, 'rgba(200, 200, 210, 0.08)');
      fogGrad.addColorStop(1, 'rgba(200, 200, 210, 0.15)');
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, 0, w, h);
    }

    if (weather.overcast) {
      ctx.fillStyle = 'rgba(80, 80, 90, 0.12)';
      ctx.fillRect(0, 0, w, h * 0.35);
    }
  }

  _adjustBrightness(hexColor, factor) {
    var hex = hexColor.replace('#', '');
    var r = parseInt(hex.substring(0, 2), 16);
    var g = parseInt(hex.substring(2, 4), 16);
    var b = parseInt(hex.substring(4, 6), 16);

    r = Math.min(255, Math.max(0, Math.round(r * factor)));
    g = Math.min(255, Math.max(0, Math.round(g * factor)));
    b = Math.min(255, Math.max(0, Math.round(b * factor)));

    return '#' +
      (r < 16 ? '0' : '') + r.toString(16) +
      (g < 16 ? '0' : '') + g.toString(16) +
      (b < 16 ? '0' : '') + b.toString(16);
  }

  _randomCrowdColor() {
    var colors = [
      '#dd3333', '#3344dd', '#ffffff', '#ffcc00',
      '#33aa33', '#ff8800', '#cc44cc', '#44cccc',
      '#eeeeee', '#ffaa44', '#ff6666', '#6666ff'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  resize(w, h) {
    this.canvas.width = w;
    this.canvas.height = h;
    this.width = w;
    this.height = h;
    this._crowdInitialized = false;
  }
};
