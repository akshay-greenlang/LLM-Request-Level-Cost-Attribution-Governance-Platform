export function drawCricketField(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  teamColor1: string,
  teamColor2: string
) {
  // Night sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.4);
  skyGrad.addColorStop(0, '#050a18');
  skyGrad.addColorStop(0.5, '#0a1628');
  skyGrad.addColorStop(1, '#0f1f3a');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Stars
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  for (let i = 0; i < 30; i++) {
    const sx = (Math.sin(i * 7.3) * 0.5 + 0.5) * width;
    const sy = (Math.sin(i * 3.7) * 0.5 + 0.5) * height * 0.25;
    const sr = Math.random() * 1.2 + 0.3;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stadium structure (curved stands)
  const cx = width / 2;
  const groundCy = height * 0.48;
  const groundRx = width * 0.47;
  const groundRy = height * 0.38;

  // Crowd / stands behind the ground
  drawStadiumStands(ctx, cx, groundCy, groundRx, groundRy, width, height);

  // Floodlights
  drawFloodlight(ctx, width * 0.08, height * 0.05, width, height);
  drawFloodlight(ctx, width * 0.92, height * 0.05, width, height);
  drawFloodlight(ctx, width * 0.03, height * 0.35, width, height);
  drawFloodlight(ctx, width * 0.97, height * 0.35, width, height);

  // Ground shadow
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, groundCy + 4, groundRx + 3, groundRy + 3, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fill();
  ctx.restore();

  // Main ground - with lawn stripes
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, groundCy, groundRx, groundRy, 0, 0, Math.PI * 2);
  ctx.clip();

  // Base green
  const groundGrad = ctx.createRadialGradient(cx, groundCy, 0, cx, groundCy, groundRx);
  groundGrad.addColorStop(0, '#1d6b3a');
  groundGrad.addColorStop(0.5, '#186830');
  groundGrad.addColorStop(1, '#115524');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, 0, width, height);

  // Lawn stripes
  const stripeCount = 14;
  for (let i = 0; i < stripeCount; i++) {
    if (i % 2 === 0) continue;
    const sy = groundCy - groundRy + (i / stripeCount) * groundRy * 2;
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fillRect(0, sy, width, (groundRy * 2) / stripeCount);
  }

  ctx.restore();

  // Ground border (boundary rope)
  ctx.beginPath();
  ctx.ellipse(cx, groundCy, groundRx, groundRy, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Inner rope glow
  ctx.beginPath();
  ctx.ellipse(cx, groundCy, groundRx - 1, groundRy - 1, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 6;
  ctx.stroke();

  // 30-yard circle
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, groundCy, groundRx * 0.48, groundRy * 0.48, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Pitch
  const pitchW = width * 0.055;
  const pitchH = height * 0.24;
  const pitchX = cx - pitchW / 2;
  const pitchY = groundCy - pitchH / 2;

  // Pitch with clay texture
  const pitchGrad = ctx.createLinearGradient(pitchX, pitchY, pitchX + pitchW, pitchY + pitchH);
  pitchGrad.addColorStop(0, '#c9a84c');
  pitchGrad.addColorStop(0.3, '#d4b45a');
  pitchGrad.addColorStop(0.7, '#c4a048');
  pitchGrad.addColorStop(1, '#b89440');
  ctx.fillStyle = pitchGrad;
  ctx.fillRect(pitchX, pitchY, pitchW, pitchH);

  // Pitch cracks
  ctx.strokeStyle = 'rgba(139, 90, 43, 0.3)';
  ctx.lineWidth = 0.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    const crackX = pitchX + Math.random() * pitchW;
    const crackY = pitchY + pitchH * 0.3 + Math.random() * pitchH * 0.4;
    ctx.moveTo(crackX, crackY);
    ctx.lineTo(crackX + (Math.random() - 0.5) * 6, crackY + Math.random() * 8);
    ctx.stroke();
  }

  // Pitch border
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pitchX, pitchY, pitchW, pitchH);

  // Crease lines
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.5;
  // Batting crease (bottom)
  const creaseY1 = pitchY + pitchH - pitchH * 0.1;
  ctx.beginPath();
  ctx.moveTo(pitchX - 12, creaseY1);
  ctx.lineTo(pitchX + pitchW + 12, creaseY1);
  ctx.stroke();
  // Popping crease
  const poppingY1 = creaseY1 - pitchH * 0.06;
  ctx.beginPath();
  ctx.moveTo(pitchX - 12, poppingY1);
  ctx.lineTo(pitchX + pitchW + 12, poppingY1);
  ctx.stroke();
  // Bowling crease (top)
  const creaseY2 = pitchY + pitchH * 0.1;
  ctx.beginPath();
  ctx.moveTo(pitchX - 12, creaseY2);
  ctx.lineTo(pitchX + pitchW + 12, creaseY2);
  ctx.stroke();
  // Return creases
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pitchX - 8, creaseY1);
  ctx.lineTo(pitchX - 8, creaseY1 + 10);
  ctx.moveTo(pitchX + pitchW + 8, creaseY1);
  ctx.lineTo(pitchX + pitchW + 8, creaseY1 + 10);
  ctx.stroke();

  // Stumps with detail
  drawStumps(ctx, cx, creaseY1 + 2, 3);
  drawStumps(ctx, cx, creaseY2 - 2, 3);

  // Fielders
  drawFielders(ctx, cx, groundCy, groundRx, groundRy, teamColor2);

  // Non-striker batsman
  drawPlayer(ctx, cx - 12, creaseY2 + 8, teamColor1, 'batsman-idle', 0.85);

  // Bowler
  drawPlayer(ctx, cx, creaseY2 - 18, teamColor2, 'bowler', 1.0);

  // Striker batsman
  drawPlayer(ctx, cx + 10, creaseY1 + 6, teamColor1, 'batsman', 1.0);

  // Wicketkeeper
  drawPlayer(ctx, cx - 6, creaseY1 + 20, teamColor2, 'keeper', 0.9);
}

function drawStadiumStands(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  rx: number, ry: number,
  width: number, height: number
) {
  // Upper stands
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx + 20, ry + 20, 0, 0, Math.PI * 2);
  const standGrad = ctx.createRadialGradient(cx, cy, rx * 0.8, cx, cy, rx + 40);
  standGrad.addColorStop(0, 'rgba(30, 40, 60, 0)');
  standGrad.addColorStop(0.3, 'rgba(30, 40, 60, 0.6)');
  standGrad.addColorStop(1, 'rgba(20, 25, 40, 0.9)');
  ctx.fillStyle = standGrad;
  ctx.fill();
  ctx.restore();

  // Crowd dots (tiny colored dots in the stands)
  const crowdColors = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#a855f7', '#ec4899', '#ffffff'];
  for (let i = 0; i < 200; i++) {
    const angle = (i / 200) * Math.PI * 2;
    const dist = rx + 8 + Math.random() * 18;
    const distY = ry + 8 + Math.random() * 18;
    const px = cx + Math.cos(angle) * dist;
    const py = cy + Math.sin(angle) * distY;

    // Only draw if outside the ground
    const normX = (px - cx) / rx;
    const normY = (py - cy) / ry;
    if (normX * normX + normY * normY < 1.05) continue;
    if (px < 0 || px > width || py < 0 || py > height) continue;

    ctx.fillStyle = crowdColors[Math.floor(Math.random() * crowdColors.length)] + '60';
    ctx.beginPath();
    ctx.arc(px, py, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFloodlight(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  _width: number, _height: number
) {
  // Pole
  ctx.strokeStyle = '#4a5568';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 30);
  ctx.lineTo(x, y);
  ctx.stroke();

  // Light panel
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();

  // Light glow
  const glowGrad = ctx.createRadialGradient(x, y, 0, x, y, 40);
  glowGrad.addColorStop(0, 'rgba(251, 191, 36, 0.15)');
  glowGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(x, y, 40, 0, Math.PI * 2);
  ctx.fill();
}

function drawStumps(ctx: CanvasRenderingContext2D, x: number, y: number, count: number) {
  const gap = 3.5;
  const stumpW = 1.8;
  const stumpH = 16;
  const startX = x - ((count - 1) * gap) / 2;

  for (let i = 0; i < count; i++) {
    // Stump shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(startX + i * gap - stumpW / 2 + 1, y - stumpH + 1, stumpW, stumpH);

    // Stump
    const stumpGrad = ctx.createLinearGradient(startX + i * gap - stumpW / 2, 0, startX + i * gap + stumpW / 2, 0);
    stumpGrad.addColorStop(0, '#f5e6c8');
    stumpGrad.addColorStop(0.5, '#e8d5a3');
    stumpGrad.addColorStop(1, '#d4c08a');
    ctx.fillStyle = stumpGrad;
    ctx.fillRect(startX + i * gap - stumpW / 2, y - stumpH, stumpW, stumpH);
  }

  // Bails
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(startX - gap * 0.3, y - stumpH - 2.5, gap * (count - 1) + gap * 0.6, 2.5);
  // Bail shine
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(startX - gap * 0.3, y - stumpH - 2.5, gap * (count - 1) + gap * 0.6, 1);
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  color: string,
  type: 'batsman' | 'batsman-idle' | 'bowler' | 'keeper',
  scale: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.strokeStyle = '#e8e8e8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-3, 8);
  ctx.lineTo(-4, 14);
  ctx.moveTo(3, 8);
  ctx.lineTo(4, 14);
  ctx.stroke();

  // Shoes
  ctx.fillStyle = '#333';
  ctx.beginPath();
  ctx.ellipse(-4, 15, 3, 1.5, 0, 0, Math.PI * 2);
  ctx.ellipse(4, 15, 3, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body/jersey
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-7, -2);
  ctx.quadraticCurveTo(-8, 6, -4, 10);
  ctx.lineTo(4, 10);
  ctx.quadraticCurveTo(8, 6, 7, -2);
  ctx.closePath();
  ctx.fill();

  // Jersey number/stripe
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(-2, 1, 4, 5);

  // Arms
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;

  if (type === 'batsman') {
    // Batting stance - arms holding bat
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(-12, -4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(8, -6);
    ctx.stroke();

    // Gloves
    ctx.fillStyle = '#f5f5f5';
    ctx.beginPath();
    ctx.arc(-12, -4, 2, 0, Math.PI * 2);
    ctx.arc(8, -6, 2, 0, Math.PI * 2);
    ctx.fill();

    // Bat
    ctx.save();
    ctx.translate(-12, -6);
    ctx.rotate(-0.6);
    // Bat handle
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(-1, 0, 2.5, 12);
    // Bat grip
    ctx.fillStyle = '#333';
    ctx.fillRect(-1, 0, 2.5, 4);
    // Bat blade
    ctx.fillStyle = '#deb887';
    ctx.fillRect(-2, 12, 5, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(-1, 13, 3, 10);
    // Bat edge
    ctx.strokeStyle = '#c4a050';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(-2, 12, 5, 12);
    ctx.restore();
  } else if (type === 'batsman-idle') {
    // Non-striker standing
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(-8, 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(10, 3);
    ctx.stroke();

    // Bat resting on ground
    ctx.fillStyle = '#deb887';
    ctx.save();
    ctx.translate(10, 3);
    ctx.rotate(0.2);
    ctx.fillRect(-1, 0, 3, 14);
    ctx.restore();
  } else if (type === 'bowler') {
    // Bowling action - arm raised
    ctx.beginPath();
    ctx.moveTo(6, -1);
    ctx.lineTo(14, -18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(-10, 4);
    ctx.stroke();

    // Ball in hand
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(14, -19, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(14, -19, 2, -0.5, 0.5);
    ctx.stroke();
  } else if (type === 'keeper') {
    // Crouching keeper
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(-10, 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(10, 4);
    ctx.stroke();

    // Keeper gloves
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(-10, 4, 3, 0, Math.PI * 2);
    ctx.arc(10, 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Helmet/head
  if (type === 'batsman' || type === 'batsman-idle') {
    // Helmet
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(0, -10, 7, 0, Math.PI * 2);
    ctx.fill();
    // Visor
    ctx.fillStyle = '#1e3a5f';
    ctx.beginPath();
    ctx.arc(0, -8, 6, 0, Math.PI * 0.8);
    ctx.fill();
    // Helmet grill
    ctx.strokeStyle = 'rgba(200,200,200,0.4)';
    ctx.lineWidth = 0.5;
    for (let i = -3; i <= 3; i += 2) {
      ctx.beginPath();
      ctx.moveTo(i, -7);
      ctx.lineTo(i, -3);
      ctx.stroke();
    }
  } else {
    // Regular cap/head
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, -10, 6.5, 0, Math.PI * 2);
    ctx.fill();
    // Cap brim
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(3, -9, 5, 2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Face
    ctx.fillStyle = '#deb887';
    ctx.beginPath();
    ctx.arc(0, -8, 4.5, 0.3, Math.PI - 0.3);
    ctx.fill();
  }

  ctx.restore();
}

function drawFielders(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  rx: number, ry: number,
  color: string
) {
  const positions = [
    { x: 0.28, y: -0.25, label: 'Slip' },
    { x: -0.45, y: -0.12, label: 'Point' },
    { x: 0.45, y: -0.12, label: 'Mid-on' },
    { x: -0.65, y: 0.08, label: 'Cover' },
    { x: 0.65, y: 0.08, label: 'Midwicket' },
    { x: -0.35, y: 0.45, label: 'Deep cover' },
    { x: 0.35, y: 0.45, label: 'Deep MW' },
    { x: 0, y: 0.65, label: 'Long-on' },
    { x: -0.6, y: 0.45, label: 'Deep pt' },
  ];

  for (const pos of positions) {
    const fx = cx + pos.x * rx;
    const fy = cy + pos.y * ry;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(fx + 1, fy + 5, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(fx, fy, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(fx, fy - 8, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Cap brim
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.ellipse(fx + 1.5, fy - 7, 2.5, 1, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawBall(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  radius: number = 5
) {
  // Ball shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 2, y + 3, radius * 1.1, radius * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ball
  const ballGrad = ctx.createRadialGradient(x - 1, y - 2, 0, x, y, radius);
  ballGrad.addColorStop(0, '#ef4444');
  ballGrad.addColorStop(0.6, '#dc2626');
  ballGrad.addColorStop(1, '#991b1b');
  ctx.fillStyle = ballGrad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Seam
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.65, -0.6, 0.6);
  ctx.stroke();

  // Shine
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.arc(x - radius * 0.3, y - radius * 0.3, radius * 0.25, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTimingMeter(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  meterWidth: number,
  progress: number,
  isFreeHit: boolean
) {
  const h = 14;

  // Background bar
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath();
  ctx.roundRect(x, y, meterWidth, h, 7);
  ctx.fill();

  // Zones: red-yellow-green-yellow-red (green is the sweetspot)
  const zones = [
    { start: 0, end: 0.18, color: '#ef4444' },    // Miss zone
    { start: 0.18, end: 0.32, color: '#f97316' },  // Poor
    { start: 0.32, end: 0.42, color: '#f59e0b' },  // Average
    { start: 0.42, end: 0.58, color: '#10b981' },  // Sweetspot
    { start: 0.58, end: 0.68, color: '#f59e0b' },  // Average
    { start: 0.68, end: 0.82, color: '#f97316' },  // Poor
    { start: 0.82, end: 1, color: '#ef4444' },      // Miss zone
  ];

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, meterWidth, h, 7);
  ctx.clip();
  for (const zone of zones) {
    ctx.fillStyle = zone.color + '50';
    ctx.fillRect(x + zone.start * meterWidth, y, (zone.end - zone.start) * meterWidth, h);
  }
  ctx.restore();

  // Sweetspot marker
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 2]);
  ctx.beginPath();
  ctx.moveTo(x + 0.42 * meterWidth, y);
  ctx.lineTo(x + 0.42 * meterWidth, y + h);
  ctx.moveTo(x + 0.58 * meterWidth, y);
  ctx.lineTo(x + 0.58 * meterWidth, y + h);
  ctx.stroke();
  ctx.setLineDash([]);

  // Moving indicator
  const indicatorX = x + progress * meterWidth;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(indicatorX - 2, y - 3, 4, h + 6, 2);
  ctx.fill();

  // Indicator glow
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.arc(indicatorX, y + h / 2, 10, 0, Math.PI * 2);
  ctx.fill();

  // Free hit badge
  if (isFreeHit) {
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREE HIT!', x + meterWidth / 2, y - 8);
  }
}

export function drawShotResult(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  text: string,
  color: string,
  scale: number
) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, scale);

  const fontSize = Math.floor(40 * Math.min(scale, 1.2));
  ctx.font = `900 ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Outer glow
  ctx.shadowColor = color;
  ctx.shadowBlur = 20;

  // Shadow text
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillText(text, cx + 2, cy + 2);

  // Main text
  ctx.fillStyle = color;
  ctx.fillText(text, cx, cy);

  ctx.shadowBlur = 0;
  ctx.restore();
}

export function drawBallTrajectory(
  ctx: CanvasRenderingContext2D,
  startX: number, startY: number,
  endX: number, endY: number,
  progress: number // 0-1
) {
  // Trail
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  const currentX = startX + (endX - startX) * progress;
  const currentY = startY + (endY - startY) * progress;
  // Slight arc
  const midY = Math.min(startY, endY) - 20;
  const cp1x = startX + (endX - startX) * 0.3;
  const cp1y = midY;
  const cp2x = startX + (endX - startX) * 0.7;
  const cp2y = midY;
  ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, currentX, currentY);
  ctx.stroke();

  // Ball at current position
  drawBall(ctx, currentX, currentY, 5);
}
