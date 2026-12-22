// room.js — draws the whole study in one frame: walls, floor, furniture, the three locks,
// the stopped clock (the clue in plain sight), and every searchable object. Pure canvas,
// no images, so the game plays offline from static files.

export const W = 1280;
export const H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function poly(ctx, pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}
function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
function text(ctx, s, x, y, font, fill, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function wood(ctx, x, y, w, h, base, dark) {
  rect(ctx, x, y, w, h, base);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y + (h / 5) * i + Math.sin(i * 7 + x) * 2);
    ctx.bezierCurveTo(x + w * 0.3, y + (h / 5) * i - 3, x + w * 0.7, y + (h / 5) * i + 3, x + w - 4, y + (h / 5) * i);
    ctx.stroke();
  }
}

function drawShell(ctx, t) {
  // Back wall with damask stripes, side walls in perspective, ceiling shadow.
  const wall = ctx.createLinearGradient(0, 60, 0, 545);
  wall.addColorStop(0, '#4a3b2e');
  wall.addColorStop(1, '#5d4a36');
  rect(ctx, 140, 60, 1000, 485, wall);
  ctx.fillStyle = 'rgba(255,220,170,0.05)';
  for (let x = 160; x < 1140; x += 56) ctx.fillRect(x, 60, 26, 485);
  poly(ctx, [[0, 0], [140, 60], [140, 545], [0, 720]], '#3a2d21');
  poly(ctx, [[1280, 0], [1140, 60], [1140, 545], [1280, 720]], '#33271c');
  poly(ctx, [[0, 0], [1280, 0], [1140, 60], [140, 60]], '#241a12');
  // Wainscoting + skirting on the back wall.
  rect(ctx, 140, 440, 1000, 105, '#41301f');
  rect(ctx, 140, 436, 1000, 8, '#6b5136');
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 190; x < 1120; x += 120) ctx.strokeRect(x, 458, 88, 66);
  // Floorboards converging to the back wall.
  poly(ctx, [[140, 545], [1140, 545], [1280, 720], [0, 720]], '#5a4028');
  ctx.strokeStyle = 'rgba(30,18,8,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const bx = 140 + i * (1000 / 12);
    const fx = -80 + i * (1440 / 12);
    line(ctx, bx, 545, fx, 720, 'rgba(30,18,8,0.5)', 2);
  }
  for (const [y, a] of [[575, 0.25], [612, 0.35], [658, 0.45]]) {
    line(ctx, 0, y + 40, 1280, y + 40, `rgba(30,18,8,${a})`, 2);
  }
  // Rug with a worn border pattern.
  ctx.save();
  ctx.translate(640, 622);
  ctx.scale(1, 0.30);
  circle(ctx, 0, 0, 330, '#6e2f2a');
  circle(ctx, 0, 0, 300, '#7d3830');
  circle(ctx, 0, 0, 238, '#5f2a33');
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 5;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.arc(0, 0, 268, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // Moonlight shaft from the window, dust motes drifting in it.
  const shaft = ctx.createLinearGradient(800, 130, 560, 640);
  shaft.addColorStop(0, 'rgba(180,205,255,0.20)');
  shaft.addColorStop(1, 'rgba(180,205,255,0)');
  poly(ctx, [[745, 330], [855, 330], [700, 650], [430, 650]], shaft);
  ctx.fillStyle = 'rgba(220,232,255,0.5)';
  for (let i = 0; i < 26; i++) {
    const px = 520 + ((i * 137 + t * 9) % 330);
    const py = 340 + ((i * 89 + t * 5) % 280);
    ctx.fillRect(px, py, 2, 2);
  }
}

function drawWindow(ctx) {
  rect(ctx, 728, 108, 144, 232, '#2c1f14');
  const sky = ctx.createLinearGradient(0, 118, 0, 330);
  sky.addColorStop(0, '#101c3a');
  sky.addColorStop(1, '#2a3d66');
  rect(ctx, 740, 120, 120, 208, sky);
  circle(ctx, 822, 162, 21, '#f4ecd2');
  circle(ctx, 813, 155, 18, '#1a2a4d');
  ctx.fillStyle = '#dfe8ff';
  for (let i = 0; i < 22; i++) ctx.fillRect(748 + ((i * 53) % 104), 128 + ((i * 37) % 180), 2, 2);
  poly(ctx, [[740, 328], [790, 272], [826, 328]], '#0c1426');
  poly(ctx, [[800, 328], [844, 286], [860, 328]], '#0c1426');
  rect(ctx, 796, 120, 8, 208, '#2c1f14');
  rect(ctx, 740, 218, 120, 8, '#2c1f14');
  // Curtains.
  for (const cx of [716, 858]) {
    poly(ctx, [[cx, 100], [cx + 34, 100], [cx + 24, 352], [cx + 2, 352]], '#5d2430');
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    for (let i = 1; i < 4; i++) line(ctx, cx + i * 8, 104, cx + i * 6, 348, 'rgba(0,0,0,0.35)', 2);
  }
  rect(ctx, 712, 94, 176, 10, '#8a6a3c');
}

function drawClock(ctx, state) {
  // The stopped wall clock: hands frozen at 7:25 — the safe code, hidden in plain sight.
  circle(ctx, 625, 178, 62, '#2c1f14');
  circle(ctx, 625, 178, 54, '#e8dcc0');
  circle(ctx, 625, 178, 54, 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#8a6a3c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(625, 178, 54, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx, 625 + Math.sin(a) * (big ? 42 : 47), 178 - Math.cos(a) * (big ? 42 : 47),
      625 + Math.sin(a) * 51, 178 - Math.cos(a) * 51, '#3a2c1c', big ? 4 : 2);
  }
  text(ctx, '12', 625, 140, 'bold 15px Georgia, serif', '#3a2c1c');
  text(ctx, '6', 625, 218, 'bold 15px Georgia, serif', '#3a2c1c');
  // Hour hand just past 7, minute hand on 5 (25 minutes): 7:25.
  const ha = ((7 + 25 / 60) / 12) * Math.PI * 2;
  const ma = (25 / 60) * Math.PI * 2;
  line(ctx, 625, 178, 625 + Math.sin(ha) * 30, 178 - Math.cos(ha) * 30, '#241a10', 6);
  line(ctx, 625, 178, 625 + Math.sin(ma) * 44, 178 - Math.cos(ma) * 44, '#241a10', 4);
  circle(ctx, 625, 178, 5, '#8a6a3c');
  text(ctx, state.clockSeen ? 'stopped · 7:25' : 'stopped', 625, 348, 'italic 14px Georgia, serif', '#d8c49a');
  // Pendulum case below.
  rect(ctx, 604, 238, 42, 92, '#2c1f14');
  rect(ctx, 611, 246, 28, 76, '#171008');
  line(ctx, 625, 248, 625, 300, '#8a6a3c', 3);
  circle(ctx, 625, 308, 11, '#c9a35c');
}

function drawPainting(ctx) {
  rect(ctx, 368, 128, 156, 196, '#8a6a3c');
  rect(ctx, 378, 138, 136, 176, '#c9a35c');
  const sky = ctx.createLinearGradient(0, 146, 0, 306);
  sky.addColorStop(0, '#d9a05b');
  sky.addColorStop(0.6, '#a85f3d');
  sky.addColorStop(1, '#5d3a2e');
  rect(ctx, 386, 146, 120, 160, sky);
  circle(ctx, 446, 196, 24, '#f2d492');
  poly(ctx, [[386, 306], [430, 232], [470, 306]], '#4a2e28');
  poly(ctx, [[440, 306], [482, 248], [506, 306]], '#38221e');
  // A tiny painted clock tower — its hands agree with the real clock.
  rect(ctx, 452, 262, 12, 34, '#2e1c16');
  circle(ctx, 458, 270, 6, '#e8dcc0');
  line(ctx, 458, 270, 455, 274, '#241a10', 2);
  line(ctx, 458, 270, 462, 273, '#241a10', 2);
  text(ctx, '“The Hour It Stopped”', 446, 342, 'italic 14px Georgia, serif', '#d8c49a');
}

const BOOK_COLORS = ['#7d3830', '#33506b', '#4a5d3a', '#8a6a3c', '#5d3a5e', '#2e5e5a', '#94502e'];
function drawBookshelf(ctx) {
  wood(ctx, 196, 150, 138, 300, '#3d2b1a', 'rgba(0,0,0,0.3)');
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = 168 + shelf * 94;
    rect(ctx, 206, sy + 66, 118, 8, '#2c1f14');
    let bx = 210;
    for (let i = 0; bx < 312; i++) {
      const bw = 11 + ((i * 7 + shelf * 5) % 8);
      const bh = 48 + ((i * 11 + shelf * 3) % 16);
      rect(ctx, bx, sy + 66 - bh, bw, bh, BOOK_COLORS[(i + shelf * 2) % BOOK_COLORS.length]);
      rect(ctx, bx + 2, sy + 66 - bh + 6, bw - 4, 3, 'rgba(232,220,192,0.55)');
      bx += bw + 2;
    }
  }
  // One book pulled out, spine blank.
  rect(ctx, 286, 356, 15, 62, '#e8dcc0');
  text(ctx, '?', 293, 388, 'bold 16px Georgia, serif', '#7d3830');
}

function drawPlant(ctx, state) {
  // Brass key glints under the pot until taken.
  if (!state.gotBrassKey) {
    circle(ctx, 322, 540, 7, 'rgba(242,212,146,0.35)');
    drawKey(ctx, 322, 540, 0.8, '#e6c26a');
  }
  poly(ctx, [[238, 478], [316, 478], [304, 545], [250, 545]], '#8a4a32');
  rect(ctx, 232, 462, 90, 20, '#9c5638');
  rect(ctx, 240, 494, 74, 6, 'rgba(0,0,0,0.25)');
  ctx.strokeStyle = '#3f6b3a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const leaves = [[277, 462, 240, 380], [277, 462, 277, 356], [277, 462, 318, 382], [277, 462, 222, 420], [277, 462, 334, 424]];
  for (const [x1, y1, x2, y2] of leaves) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 + 14, (y1 + y2) / 2, x2, y2);
    ctx.stroke();
    ctx.save();
    ctx.translate(x2, y2);
    ctx.rotate(Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2);
    ctx.fillStyle = '#4a7d44';
    ctx.beginPath();
    ctx.ellipse(0, -16, 11, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawKey(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.5);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-14, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, -5, 0, 24, 0, color, 5);
  line(ctx, 16, 0, 16, 9, color, 5);
  line(ctx, 24, 0, 24, 11, color, 5);
  ctx.restore();
}

function drawDesk(ctx, state, t) {
  // Desk body, top, legs.
  wood(ctx, 384, 448, 330, 92, '#4c3620', 'rgba(0,0,0,0.3)');
  rect(ctx, 372, 432, 354, 20, '#5d4226');
  rect(ctx, 372, 448, 354, 5, 'rgba(0,0,0,0.35)');
  rect(ctx, 392, 540, 18, 34, '#3d2b1a');
  rect(ctx, 688, 540, 18, 34, '#3d2b1a');
  // Left cupboard with gears stencilled on it.
  ctx.strokeStyle = 'rgba(201,163,92,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(452, 494, 26, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.05;
    line(ctx, 452 + Math.cos(a) * 26, 494 + Math.sin(a) * 26, 452 + Math.cos(a) * 33, 494 + Math.sin(a) * 33, 'rgba(201,163,92,0.5)', 4);
  }
  circle(ctx, 452, 494, 6, 'rgba(201,163,92,0.6)');
  // LOCK 1 — the desk drawer.
  const dx = 528, dy = 462, dw = 164, dh = 62;
  if (state.drawerOpen) {
    rect(ctx, dx, dy, dw, dh, '#241708');
    poly(ctx, [[dx, dy + dh], [dx + dw, dy + dh], [dx + dw - 14, dy + dh + 34], [dx + 14, dy + dh + 34]], '#5d4226');
    poly(ctx, [[dx + 14, dy + dh + 34], [dx + dw - 14, dy + dh + 34], [dx + dw - 14, dy + dh + 48], [dx + 14, dy + dh + 48]], '#4c3620');
    if (!state.gotScrewdriver) drawScrewdriver(ctx, dx + 82, dy + dh + 22, 1);
    // Torn note left in the drawer.
    ctx.save();
    ctx.translate(dx + 40, dy + 30);
    ctx.rotate(-0.12);
    rect(ctx, -26, -16, 52, 32, '#e8dcc0');
    text(ctx, '…the hour', 0, -6, '11px Georgia, serif', '#4a3b2e');
    text(ctx, 'it stopped…', 0, 7, '11px Georgia, serif', '#4a3b2e');
    ctx.restore();
  } else {
    wood(ctx, dx, dy, dw, dh, '#573e24', 'rgba(0,0,0,0.3)');
    ctx.strokeStyle = '#2c1f14';
    ctx.lineWidth = 3;
    ctx.strokeRect(dx + 8, dy + 8, dw - 16, dh - 16);
    circle(ctx, dx + dw / 2, dy + 24, 9, '#c9a35c');
    circle(ctx, dx + dw / 2, dy + 22, 3.5, '#241a10');
    rect(ctx, dx + dw / 2 - 2, dy + 22, 4, 9, '#241a10');
    text(ctx, 'LOCK 1 · drawer', dx + dw / 2, dy + dh + 16, 'bold 13px Georgia, serif', '#e6c26a');
  }
  // Papers, an inkwell, spectacles, a pocket watch on the desktop.
  ctx.save();
  ctx.translate(452, 424);
  ctx.rotate(-0.06);
  rect(ctx, -44, -12, 88, 24, '#e2d4b4');
  ctx.strokeStyle = 'rgba(74,59,46,0.6)';
  for (let i = 0; i < 3; i++) line(ctx, -36, -5 + i * 6, 30 - i * 9, -5 + i * 6, 'rgba(74,59,46,0.6)', 1.5);
  ctx.restore();
  circle(ctx, 540, 424, 10, '#1c2733');
  circle(ctx, 540, 420, 6, '#0d1420');
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(588, 426, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(608, 426, 9, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 597, 426, 599, 426, '#c9a35c', 2);
  circle(ctx, 662, 424, 13, '#c9a35c');
  circle(ctx, 662, 424, 10, '#e8dcc0');
  line(ctx, 662, 424, 658, 418, '#241a10', 2);
  line(ctx, 662, 424, 668, 428, '#241a10', 2);
  // Lamp with a warm glow — the room's key light.
  const glow = ctx.createRadialGradient(420, 372, 10, 420, 372, 190);
  glow.addColorStop(0, 'rgba(255,196,110,0.42)');
  glow.addColorStop(1, 'rgba(255,196,110,0)');
  circle(ctx, 420, 372, 190, glow);
  poly(ctx, [[392, 392], [448, 392], [434, 348], [406, 348]], '#2e5e4a');
  rect(ctx, 416, 392, 8, 34, '#8a6a3c');
  ctx.beginPath();
  ctx.ellipse(420, 430, 26, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#8a6a3c';
  ctx.fill();
  circle(ctx, 420, 390, 7, '#ffd98a');
}

export function drawScrewdriver(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(0.35);
  rr(ctx, -34, -7, 34, 14, 6);
  ctx.fillStyle = '#a83a32';
  ctx.fill();
  rect(ctx, -34, -2, 34, 4, 'rgba(255,255,255,0.25)');
  rect(ctx, 0, -3, 38, 6, '#b9c2cc');
  poly(ctx, [[38, -3], [48, 0], [38, 3]], '#8d97a3');
  ctx.restore();
}

function drawVent(ctx, state) {
  // LOCK 2 — the screwed-shut vent panel.
  const x = 896, y = 252, w = 84, h = 84;
  rect(ctx, x - 6, y - 6, w + 12, h + 12, '#2c1f14');
  if (state.ventOpen) {
    rect(ctx, x, y, w, h, '#0d0a08');
    if (!state.gotCrank) drawCrank(ctx, x + w / 2, y + h / 2, 1.1, '#c9a35c');
    // The removed cover leans against the wall below.
    ctx.save();
    ctx.translate(x + 20, y + h + 46);
    ctx.rotate(0.18);
    rect(ctx, -34, -34, 68, 68, '#5a646e');
    for (let i = 0; i < 4; i++) rect(ctx, -26, -24 + i * 14, 52, 6, '#39424b');
    ctx.restore();
  } else {
    rect(ctx, x, y, w, h, '#5a646e');
    for (let i = 0; i < 5; i++) rect(ctx, x + 10, y + 12 + i * 14, w - 20, 7, '#39424b');
    for (const [sx, sy] of [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]]) {
      circle(ctx, sx, sy, 5, '#c9d2da');
      line(ctx, sx - 3.5, sy, sx + 3.5, sy, '#39424b', 2);
    }
  }
  text(ctx, 'LOCK 2 · vent', x + w / 2, y + h + 22, 'bold 13px Georgia, serif', '#e6c26a');
}

export function drawCrank(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, 14);
  ctx.lineTo(2, 14);
  ctx.lineTo(2, -12);
  ctx.lineTo(24, -12);
  ctx.stroke();
  rr(ctx, 18, -19, 22, 14, 6);
  ctx.fillStyle = '#7d4a2e';
  ctx.fill();
  circle(ctx, -22, 14, 7, color);
  ctx.restore();
}

function drawSafe(ctx, state) {
  // LOCK 3 — the floor safe: stiff dial first (crank), then the keypad.
  const x = 796, y = 424, w = 128, h = 122;
  rect(ctx, x + 6, y + h, w - 12, 10, 'rgba(0,0,0,0.4)');
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#3d454e');
  body.addColorStop(1, '#232a31');
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = '#12171c';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (state.safeOpen) {
    rr(ctx, x + 12, y + 12, w - 24, h - 24, 8);
    ctx.fillStyle = '#0d0f12';
    ctx.fill();
    if (!state.gotDoorKey) {
      circle(ctx, x + w / 2, y + h / 2, 30, 'rgba(242,212,146,0.22)');
      drawKey(ctx, x + w / 2, y + h / 2, 1.5, '#d7dde3');
    }
    // Door swung open to the left.
    poly(ctx, [[x + 4, y + 8], [x - 44, y + 26], [x - 44, y + h - 6], [x + 4, y + h - 8]], '#2c333b');
    circle(ctx, x - 26, y + h / 2, 13, '#454f59');
  } else {
    rr(ctx, x + 12, y + 12, w - 24, h - 24, 8);
    ctx.strokeStyle = '#12171c';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Dial (needs the crank) and keypad (needs the code).
    circle(ctx, x + 38, y + 46, 24, '#454f59');
    circle(ctx, x + 38, y + 46, 17, '#2c333b');
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      line(ctx, x + 38 + Math.sin(a) * 19, y + 46 - Math.cos(a) * 19, x + 38 + Math.sin(a) * 23, y + 46 - Math.cos(a) * 23, '#c9d2da', 2);
    }
    if (state.crankUsed) {
      drawCrank(ctx, x + 38, y + 46, 0.75, '#c9a35c');
    } else {
      circle(ctx, x + 38, y + 46, 6, '#12171c');
    }
    rr(ctx, x + 72, y + 24, 40, 58, 5);
    ctx.fillStyle = '#171d23';
    ctx.fill();
    rect(ctx, x + 77, y + 29, 30, 12, state.crankUsed ? '#9fe8b0' : '#31402f');
    text(ctx, state.crankUsed ? 'READY' : '· · ·', x + 92, y + 35.5, 'bold 8px monospace', '#10240f');
    ctx.fillStyle = '#8d97a3';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      ctx.arc(x + 82 + c * 10, y + 50 + r * 10, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, state.crankUsed ? 'enter the code' : 'dial is stiff', x + w / 2, y + h - 18, 'italic 13px Georgia, serif', '#c9d2da');
  }
  text(ctx, 'LOCK 3 · safe', x + w / 2, y + h + 24, 'bold 13px Georgia, serif', '#e6c26a');
}

function drawDoor(ctx, state) {
  const x = 1006, y = 164, w = 118, h = 382;
  rect(ctx, x - 12, y - 14, w + 24, h + 14, '#2c1f14');
  if (state.escaped) {
    const light = ctx.createLinearGradient(x, y, x, y + h);
    light.addColorStop(0, '#ffe9b8');
    light.addColorStop(1, '#f2b96a');
    rect(ctx, x, y, w, h, light);
    poly(ctx, [[x, y + h], [x + w, y + h], [x + w + 90, 700], [x - 130, 700]], 'rgba(255,220,150,0.30)');
    poly(ctx, [[x + w, y], [x + w + 58, y + 34], [x + w + 58, y + h - 20], [x + w, y + h]], '#4c3620');
    text(ctx, 'FREEDOM', x + w / 2, y + 60, 'bold 19px Georgia, serif', '#7d4a1e');
  } else {
    wood(ctx, x, y, w, h, '#54391f', 'rgba(0,0,0,0.3)');
    for (const py of [y + 26, y + 150, y + 274]) {
      ctx.strokeStyle = '#2c1f14';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 16, py, w - 32, 92);
      ctx.strokeStyle = 'rgba(230,194,106,0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 22, py + 6, w - 44, 80);
    }
    // Heavy iron lock plate + handle.
    rr(ctx, x + 8, y + 196, 34, 58, 6);
    ctx.fillStyle = '#2c333b';
    ctx.fill();
    circle(ctx, x + 25, y + 216, 8, '#c9a35c');
    circle(ctx, x + 25, y + 214, 3, '#12171c');
    rect(ctx, x + 23, y + 214, 4, 10, '#12171c');
    ctx.strokeStyle = '#c9a35c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + 25, y + 244, 11, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    text(ctx, 'THE DOOR', x + w / 2, y - 28, 'bold 15px Georgia, serif', '#e6c26a');
  }
}

export function drawRoom(ctx, state, t) {
  drawShell(ctx, t);
  drawWindow(ctx);
  drawPainting(ctx);
  drawClock(ctx, state);
  drawBookshelf(ctx);
  drawVent(ctx, state);
  drawDoor(ctx, state);
  drawPlant(ctx, state);
  drawDesk(ctx, state, t);
  drawSafe(ctx, state);
  // Vignette to pull the eye into the room.
  const v = ctx.createRadialGradient(640, 360, 380, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.45)');
  rect(ctx, 0, 0, W, H, v);
}
