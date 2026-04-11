window.CricketGame = window.CricketGame || {};

CricketGame.PlayerRenderer = class {
  constructor() {
    this.colors = {
      striker: { head: '#4488ff', body: '#3366cc', bat: '#cc9944' },
      nonStriker: { head: '#6699dd', body: '#5588bb', bat: '#bb8833' },
      bowler: { head: '#dd3333', body: '#bb2222', ball: '#cc0000' },
      fielder: { head: '#ffffff', body: '#dddddd' },
      keeper: { head: '#ffcc00', body: '#ddaa00', gloves: '#ffee88' }
    };
  }

  drawBatsman(ctx, x, y, isStriker) {
    var c = isStriker ? this.colors.striker : this.colors.nonStriker;
    var headRadius = isStriker ? 6 : 5;
    var bodyLen = isStriker ? 14 : 11;

    ctx.save();

    ctx.beginPath();
    ctx.arc(x, y - headRadius, headRadius, 0, Math.PI * 2);
    ctx.fillStyle = c.head;
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.fillStyle = '#333333';
    ctx.beginPath();
    ctx.ellipse(x, y - headRadius - headRadius * 0.6, headRadius * 0.9, headRadius * 0.3, 0, 0, Math.PI);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + bodyLen);
    ctx.strokeStyle = c.body;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + bodyLen);
    ctx.lineTo(x - 5, y + bodyLen + 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y + bodyLen);
    ctx.lineTo(x + 5, y + bodyLen + 8);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + 3);
    ctx.lineTo(x - 6, y + 8);
    ctx.strokeStyle = c.body;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + 3);
    ctx.lineTo(x + 5, y - 2);
    ctx.strokeStyle = c.body;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (isStriker) {
      ctx.beginPath();
      ctx.moveTo(x + 5, y - 2);
      ctx.lineTo(x + 12, y - 12);
      ctx.strokeStyle = c.bat;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x + 12, y - 12);
      ctx.lineTo(x + 15, y - 20);
      ctx.lineWidth = 4;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x + 5, y - 2);
      ctx.lineTo(x + 8, y + 6);
      ctx.strokeStyle = c.bat;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 2);
    ctx.lineTo(x + 3, y + 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 4);
    ctx.lineTo(x + 3, y + 4);
    ctx.stroke();

    ctx.restore();
  }

  drawBowler(ctx, x, y, isRunningUp) {
    var c = this.colors.bowler;

    ctx.save();

    ctx.beginPath();
    ctx.arc(x, y - 6, 6, 0, Math.PI * 2);
    ctx.fillStyle = c.head;
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 14);
    ctx.strokeStyle = c.body;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (isRunningUp) {
      ctx.beginPath();
      ctx.moveTo(x, y + 14);
      ctx.lineTo(x - 7, y + 22);
      ctx.strokeStyle = c.body;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + 14);
      ctx.lineTo(x + 3, y + 23);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, y + 3);
      ctx.lineTo(x + 8, y - 6);
      ctx.strokeStyle = c.body;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x + 8, y - 7, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = c.ball;
      ctx.fill();
      ctx.strokeStyle = '#880000';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, y + 3);
      ctx.lineTo(x - 7, y + 1);
      ctx.strokeStyle = c.body;
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x, y + 14);
      ctx.lineTo(x - 5, y + 22);
      ctx.strokeStyle = c.body;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + 14);
      ctx.lineTo(x + 5, y + 22);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, y + 3);
      ctx.lineTo(x - 6, y + 8);
      ctx.strokeStyle = c.body;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + 3);
      ctx.lineTo(x + 6, y + 8);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x + 6, y + 8, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = c.ball;
      ctx.fill();
      ctx.strokeStyle = '#880000';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    ctx.restore();
  }

  drawFielder(ctx, x, y, label) {
    var c = this.colors.fielder;

    ctx.save();

    ctx.beginPath();
    ctx.arc(x, y - 4, 4, 0, Math.PI * 2);
    ctx.fillStyle = c.head;
    ctx.fill();
    ctx.strokeStyle = '#666666';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 9);
    ctx.strokeStyle = c.body;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + 9);
    ctx.lineTo(x - 4, y + 15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y + 9);
    ctx.lineTo(x + 4, y + 15);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + 2);
    ctx.lineTo(x - 5, y + 6);
    ctx.strokeStyle = c.body;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y + 2);
    ctx.lineTo(x + 5, y + 6);
    ctx.stroke();

    if (label) {
      ctx.fillStyle = '#aaaaaa';
      ctx.font = '8px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(label, x, y + 17);
    }

    ctx.restore();
  }

  drawWicketkeeper(ctx, x, y) {
    var c = this.colors.keeper;

    ctx.save();

    ctx.beginPath();
    ctx.arc(x, y - 4, 5, 0, Math.PI * 2);
    ctx.fillStyle = c.head;
    ctx.fill();
    ctx.strokeStyle = '#886600';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + 1);
    ctx.lineTo(x, y + 8);
    ctx.strokeStyle = c.body;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x - 5, y + 12);
    ctx.strokeStyle = c.body;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x + 5, y + 12);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + 3);
    ctx.lineTo(x - 7, y);
    ctx.strokeStyle = c.body;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y + 3);
    ctx.lineTo(x + 7, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x - 8, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = c.gloves;
    ctx.fill();
    ctx.strokeStyle = '#ccaa44';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x + 8, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = c.gloves;
    ctx.fill();
    ctx.strokeStyle = '#ccaa44';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    ctx.fillStyle = '#ccaa00';
    ctx.font = '7px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('WK', x, y + 14);

    ctx.restore();
  }
};
