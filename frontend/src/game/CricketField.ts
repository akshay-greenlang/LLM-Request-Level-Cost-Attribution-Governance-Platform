export function drawCricketField(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  teamColor1: string,
  teamColor2: string
) {
  // Sky / background
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, '#0a1628');
  skyGrad.addColorStop(1, '#0f2035');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Stadium lights glow
  ctx.fillStyle = 'rgba(245, 158, 11, 0.03)';
  ctx.beginPath();
  ctx.arc(width * 0.2, 0, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(width * 0.8, 0, 150, 0, Math.PI * 2);
  ctx.fill();

  // Ground (oval)
  const cx = width / 2;
  const cy = height * 0.48;
  const rx = width * 0.46;
  const ry = height * 0.4;

  // Ground shadow
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, rx + 5, ry + 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fill();
  ctx.restore();

  // Main ground
  const groundGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
  groundGrad.addColorStop(0, '#1a5c32');
  groundGrad.addColorStop(0.7, '#145228');
  groundGrad.addColorStop(1, '#0e3d1d');
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = groundGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Inner circle (30-yard circle)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.5, ry * 0.5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Pitch
  const pitchW = width * 0.06;
  const pitchH = height * 0.25;
  const pitchX = cx - pitchW / 2;
  const pitchY = cy - pitchH / 2;

  ctx.fillStyle = '#c4a050';
  ctx.fillRect(pitchX, pitchY, pitchW, pitchH);
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pitchX, pitchY, pitchW, pitchH);

  // Crease lines
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.5;
  // Batting crease (bottom)
  const creaseY1 = pitchY + pitchH - pitchH * 0.12;
  ctx.beginPath();
  ctx.moveTo(pitchX - 10, creaseY1);
  ctx.lineTo(pitchX + pitchW + 10, creaseY1);
  ctx.stroke();
  // Bowling crease (top)
  const creaseY2 = pitchY + pitchH * 0.12;
  ctx.beginPath();
  ctx.moveTo(pitchX - 10, creaseY2);
  ctx.lineTo(pitchX + pitchW + 10, creaseY2);
  ctx.stroke();

  // Stumps
  drawStumps(ctx, cx, creaseY1 + 2, 3);
  drawStumps(ctx, cx, creaseY2 - 2, 3);

  // Fielders as dots
  drawFielders(ctx, cx, cy, rx, ry, teamColor2);

  // Bowler (at top of pitch)
  drawBowler(ctx, cx, creaseY2 - 15, teamColor2);

  // Batsman (at bottom of pitch)
  drawBatsman(ctx, cx + 8, creaseY1 + 5, teamColor1);
}

function drawStumps(ctx: CanvasRenderingContext2D, x: number, y: number, count: number) {
  ctx.fillStyle = '#e8d5a3';
  const gap = 4;
  const stumpW = 2;
  const stumpH = 14;
  const startX = x - ((count - 1) * gap) / 2;

  for (let i = 0; i < count; i++) {
    ctx.fillRect(startX + i * gap - stumpW / 2, y - stumpH, stumpW, stumpH);
  }
  // Bails
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(startX - 2, y - stumpH - 2, (count - 1) * gap + 4, 2);
}

function drawBowler(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  // Body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 8, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head
  ctx.fillStyle = '#deb887';
  ctx.beginPath();
  ctx.arc(x, y - 16, 6, 0, Math.PI * 2);
  ctx.fill();
  // Arm (bowling arm raised)
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 6, y - 6);
  ctx.lineTo(x + 14, y - 20);
  ctx.stroke();
}

function drawBatsman(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  // Body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 8, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + helmet
  ctx.fillStyle = '#4a90d9';
  ctx.beginPath();
  ctx.arc(x, y - 16, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#deb887';
  ctx.beginPath();
  ctx.arc(x, y - 15, 5, 0, Math.PI);
  ctx.fill();
  // Bat
  ctx.fillStyle = '#d4a76a';
  ctx.save();
  ctx.translate(x - 10, y - 5);
  ctx.rotate(-0.4);
  ctx.fillRect(0, 0, 4, 22);
  ctx.fillRect(-1, 22, 6, 8);
  ctx.restore();
}

function drawFielders(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
) {
  // Standard field positions (normalized -1 to 1)
  const positions = [
    { x: 0.1, y: -0.6, label: 'WK' },   // Wicket keeper
    { x: 0.35, y: -0.3 },   // Slip
    { x: -0.5, y: -0.15 },  // Mid-off
    { x: 0.5, y: -0.15 },   // Mid-on
    { x: -0.7, y: 0.1 },    // Cover
    { x: 0.7, y: 0.1 },     // Mid-wicket
    { x: -0.4, y: 0.55 },   // Deep cover
    { x: 0.4, y: 0.55 },    // Deep mid-wicket
    { x: 0, y: 0.7 },       // Long-on
  ];

  for (const pos of positions) {
    const fx = cx + pos.x * rx;
    const fy = cy + pos.y * ry;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(fx, fy, 4, 0, Math.PI * 2);
    ctx.fill();

    // White outline
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export function drawBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number = 5
) {
  // Ball shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x + 2, y + 2, radius, radius * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ball
  const ballGrad = ctx.createRadialGradient(x - 1, y - 1, 0, x, y, radius);
  ballGrad.addColorStop(0, '#dc2626');
  ballGrad.addColorStop(1, '#991b1b');
  ctx.fillStyle = ballGrad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Seam
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.6, -0.5, 0.5);
  ctx.stroke();
}

export function drawTimingMeter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  progress: number // 0-1
) {
  const h = 12;

  // Background bar
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.roundRect(x, y, width, h, 6);
  ctx.fill();

  // Zones: red-yellow-green-yellow-red
  const zones = [
    { start: 0, end: 0.2, color: '#ef4444' },
    { start: 0.2, end: 0.35, color: '#f59e0b' },
    { start: 0.35, end: 0.65, color: '#10b981' },
    { start: 0.65, end: 0.8, color: '#f59e0b' },
    { start: 0.8, end: 1, color: '#ef4444' },
  ];

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, h, 6);
  ctx.clip();
  for (const zone of zones) {
    ctx.fillStyle = zone.color + '40';
    ctx.fillRect(x + zone.start * width, y, (zone.end - zone.start) * width, h);
  }
  ctx.restore();

  // Indicator line
  const indicatorX = x + progress * width;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(indicatorX - 1.5, y - 2, 3, h + 4);

  // Glow on indicator
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath();
  ctx.arc(indicatorX, y + h / 2, 8, 0, Math.PI * 2);
  ctx.fill();
}

export function drawShotResult(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  color: string,
  scale: number
) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, scale);
  ctx.font = `bold ${Math.floor(36 * scale)}px Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillText(text, cx + 2, cy + 2);

  // Main text
  ctx.fillStyle = color;
  ctx.fillText(text, cx, cy);
  ctx.restore();
}
