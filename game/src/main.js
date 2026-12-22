// main.js — The Clockmaker's Study, a complete point-and-click escape room.
// One room, three locks: a locked desk drawer, a screwed-shut vent, and a safe whose
// stiff dial needs a crank before its keypad accepts the code hidden in plain sight —
// the stopped wall clock reads 7:25. Find the iron key, open the door, escape.
// Mouse: click objects, click an inventory item to select it, then click where to use it
// (using the right item is also automatic). Keys: H hint, R restart, digits on the keypad.

import { W, H, drawRoom, drawKey, drawScrewdriver, drawCrank } from './room.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const ITEMS = {
  brassKey: { name: 'Brass key', blurb: 'Small, warm, smells of soil.' },
  screwdriver: { name: 'Screwdriver', blurb: 'Flat head. Fits vent screws.' },
  crank: { name: 'Crank handle', blurb: 'Square socket. Winds stiff dials.' },
  doorKey: { name: 'Iron door key', blurb: 'Heavy. The way out.' },
};
const SAFE_CODE = '725'; // the hour the clock stopped: 7:25

function freshState() {
  return {
    started: false, escaped: false, moves: 0, seconds: 0,
    inventory: [], selected: null,
    gotBrassKey: false, drawerOpen: false, gotScrewdriver: false,
    ventOpen: false, gotCrank: false, crankUsed: false,
    safeOpen: false, gotDoorKey: false, clockSeen: false,
    keypadOpen: false, keypadEntry: '', keypadShake: 0,
    message: 'The door clicked shut behind you. Three locks stand between you and the street.',
    hintStep: 0,
  };
}
let state = freshState();
let hover = null;
let startedAt = null;

// Screenshot presets (?shot=play|keypad|win) pose the real game mid-story for the
// entry's screenshots; normal play never passes a shot parameter.
const shot = new URLSearchParams(location.search).get('shot');
function applyShot() {
  if (!shot) return;
  state.started = true;
  state.seconds = shot === 'start' ? 0 : 187;
  state.moves = shot === 'start' ? 0 : 9;
  if (shot === 'play' || shot === 'keypad' || shot === 'win') {
    Object.assign(state, {
      gotBrassKey: true, drawerOpen: true, gotScrewdriver: true, clockSeen: true,
      inventory: ['brassKey', 'screwdriver'],
      message: 'The drawer held a screwdriver and a torn note: “…the hour it stopped…”',
    });
  }
  if (shot === 'keypad' || shot === 'win') {
    Object.assign(state, {
      ventOpen: true, gotCrank: true, crankUsed: true,
      inventory: ['brassKey', 'screwdriver', 'crank'],
      message: 'The crank winds the safe dial free. Now the keypad wants three digits.',
    });
  }
  if (shot === 'keypad') { state.keypadOpen = true; state.keypadEntry = '72'; }
  if (shot === 'win') {
    Object.assign(state, {
      safeOpen: true, gotDoorKey: true, escaped: true,
      inventory: ['brassKey', 'screwdriver', 'crank', 'doorKey'], seconds: 342, moves: 21,
      message: 'The iron key turns. Cold night air — you are out.',
    });
  }
}
applyShot();

// ---- tiny WebAudio foley: clicks, clunks, chimes (no audio files) ----
let audio = null;
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audio.currentTime + when;
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  } catch { /* sound is decoration; never break play */ }
}
const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.06),
  pickup: () => { tone(880, 0.1, 'triangle'); tone(1320, 0.14, 'triangle', 0.1, 0.07); },
  unlock: () => { tone(220, 0.12, 'square', 0.07); tone(440, 0.16, 'triangle', 0.12, 0.1); },
  denied: () => tone(160, 0.18, 'sawtooth', 0.06),
  keypad: () => tone(1046, 0.07, 'square', 0.05),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.13, i * 0.14)),
};

function say(msg) {
  state.message = msg;
  statusEl.textContent = msg;
}
function give(item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  sfx.pickup();
}
function has(item) { return state.inventory.includes(item); }

// ---- hotspots: every clickable thing in the room, with its label ----
const HOTSPOTS = [
  { id: 'plant', label: 'Potted plant', x: 214, y: 348, w: 140, h: 204 },
  { id: 'books', label: 'Bookshelf', x: 196, y: 150, w: 138, h: 300 },
  { id: 'painting', label: 'Painting', x: 368, y: 128, w: 156, h: 220 },
  { id: 'clock', label: 'Stopped clock', x: 558, y: 108, w: 134, h: 226 },
  { id: 'window', label: 'Window', x: 712, y: 94, w: 176, h: 262 },
  { id: 'desk', label: 'Desk & drawer (Lock 1)', x: 372, y: 340, w: 354, h: 200 },
  { id: 'vent', label: 'Vent panel (Lock 2)', x: 888, y: 244, w: 100, h: 118 },
  { id: 'safe', label: 'Floor safe (Lock 3)', x: 750, y: 416, w: 186, h: 152 },
  { id: 'door', label: 'The door', x: 994, y: 140, w: 150, h: 412 },
];

function useOn(id) {
  const s = state;
  s.moves++;
  switch (id) {
    case 'plant':
      if (!s.gotBrassKey) {
        s.gotBrassKey = true; give('brassKey');
        say('Under the plant pot: a small brass key, hidden where anyone could see it.');
      } else say('Just soil and roots now. The plant has given up its secret.');
      break;
    case 'books':
      say('Gear manuals and horology journals. One blank-spined book is pulled halfway out — a red herring, probably.');
      break;
    case 'painting':
      say('“The Hour It Stopped.” Even the painted clock tower shows the same frozen time as the real clock.');
      break;
    case 'clock':
      s.clockSeen = true;
      say('The wall clock stopped at 7:25 and never ticked again. 7… 2… 5. Worth remembering.');
      break;
    case 'window':
      say('Barred, and three floors up. The moon is no help tonight.');
      break;
    case 'desk':
      if (!s.drawerOpen) {
        if (has('brassKey')) {
          s.drawerOpen = true; sfx.unlock();
          say('The brass key turns. Lock 1 open — inside: a screwdriver and a torn note.');
        } else { sfx.denied(); say('Lock 1: the desk drawer is locked. A small brass key would fit.'); }
      } else if (!s.gotScrewdriver) {
        s.gotScrewdriver = true; give('screwdriver');
        say('Taken: screwdriver. The note reads “…the hour it stopped…” and tears off.');
      } else say('The open drawer holds only dust and the torn note.');
      break;
    case 'vent':
      if (!s.ventOpen) {
        if (has('screwdriver')) {
          s.ventOpen = true; sfx.unlock();
          say('Four screws out. Lock 2 open — something glints inside the vent.');
        } else { sfx.denied(); say('Lock 2: the vent cover is screwed shut with flat-head screws.'); }
      } else if (!s.gotCrank) {
        s.gotCrank = true; give('crank');
        say('Taken: a crank handle with a square socket, stashed in the vent.');
      } else say('The empty vent breathes cold air from somewhere deep in the house.');
      break;
    case 'safe':
      if (s.safeOpen) {
        if (!s.gotDoorKey) {
          s.gotDoorKey = true; give('doorKey');
          say('Taken: the heavy iron door key. The door is right there.');
        } else say('The safe is empty now, its secret spent.');
      } else if (!s.crankUsed) {
        if (has('crank')) {
          s.crankUsed = true; sfx.unlock();
          say('The crank fits the safe dial. Three stiff turns — the keypad wakes: READY.');
        } else { sfx.denied(); say('Lock 3: the safe dial is seized solid, and the keypad is dark. It needs winding first.'); }
      } else {
        s.keypadOpen = true; s.keypadEntry = ''; sfx.click();
        say('Three digits. The clockmaker left the code in plain sight…');
      }
      break;
    case 'door':
      if (s.escaped) break;
      if (has('doorKey')) {
        s.escaped = true; sfx.win();
        say('The iron key turns with a deep clunk. Cold night air — you are out!');
      } else { sfx.denied(); say('The door is locked with a heavy iron lock. No keyhole tricks — find its key.'); }
      break;
  }
  s.selected = null;
}

const HINTS = [
  'Search the room: something small glints near the plant pot.',
  'A brass key opens the desk drawer (Lock 1).',
  'The screwdriver opens the vent (Lock 2).',
  'Wind the safe dial with the crank from the vent.',
  'The keypad code is the time the clock stopped: 7:25 → 725.',
  'Take the iron key from the safe and unlock the door.',
];
function hint() {
  const s = state;
  const step = !s.gotBrassKey ? 0 : !s.drawerOpen ? 1 : !s.ventOpen ? 2
    : !s.crankUsed ? 3 : !s.safeOpen ? 4 : 5;
  say(`Hint: ${HINTS[step]}`);
  sfx.click();
}

function keypadPress(key) {
  const s = state;
  if (key === 'C') { s.keypadEntry = ''; sfx.click(); return; }
  if (key === '⌫') { s.keypadEntry = s.keypadEntry.slice(0, -1); sfx.click(); return; }
  if (s.keypadEntry.length >= 3) return;
  s.keypadEntry += key;
  sfx.keypad();
  if (s.keypadEntry.length === 3) {
    if (s.keypadEntry === SAFE_CODE) {
      s.safeOpen = true; s.keypadOpen = false; s.moves++; sfx.unlock();
      say('7-2-5. The safe sighs open — Lock 3 beaten. An iron key lies inside.');
    } else {
      s.keypadShake = 14; sfx.denied();
      say(`“${s.keypadEntry}” — a flat buzz. Wrong code. What time did the clock stop?`);
      s.keypadEntry = '';
    }
  }
}

// ---- HUD: objectives, message line, inventory ----
function panel(x, y, w, h, fill = 'rgba(16,11,7,0.82)') {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,163,92,0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
function hudText(s, x, y, font, fill, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function fmtTime(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

const BUTTONS = [
  { id: 'hint', label: '💡 Hint (H)', x: 1046, y: 14, w: 104, h: 36 },
  { id: 'restart', label: '↺ Restart', x: 1160, y: 14, w: 104, h: 36 },
];

function drawHud() {
  const s = state;
  // Title + objectives, top-left.
  panel(14, 12, 372, 118);
  hudText("THE CLOCKMAKER'S STUDY", 30, 34, 'bold 20px Georgia, serif', '#f0d9a0');
  const locks = [
    ['Lock 1 · desk drawer', s.drawerOpen],
    ['Lock 2 · vent panel', s.ventOpen],
    ['Lock 3 · safe keypad', s.safeOpen],
    ['Escape through the door', s.escaped],
  ];
  locks.forEach(([label, done], i) => {
    const y = 62 + i * 17;
    hudText(done ? '✓' : '○', 32, y, 'bold 14px Georgia, serif', done ? '#9fe8b0' : '#c9a35c');
    hudText(label, 52, y, '14px Georgia, serif', done ? '#9fe8b0' : '#e8dcc0');
  });
  // Timer + moves, top-right, with hint / restart buttons.
  panel(880, 12, 154, 36);
  hudText(`⏱ ${fmtTime(s.seconds)} · ${s.moves} moves`, 957, 31, 'bold 15px Georgia, serif', '#e8dcc0', 'center');
  for (const b of BUTTONS) {
    panel(b.x, b.y, b.w, b.h, hover === b.id ? 'rgba(90,64,32,0.92)' : 'rgba(16,11,7,0.82)');
    hudText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 'bold 14px Georgia, serif', '#f0d9a0', 'center');
  }
  // Message line above the inventory.
  panel(190, 592, 900, 40);
  hudText(s.message, 640, 613, 'italic 16.5px Georgia, serif', '#f4ecd2', 'center');
  // Inventory bar: four slots, always visible so finds read at a glance.
  panel(330, 640, 620, 68);
  hudText('INVENTORY', 352, 656, 'bold 11px Georgia, serif', '#c9a35c');
  const slots = ['brassKey', 'screwdriver', 'crank', 'doorKey'];
  slots.forEach((item, i) => {
    const x = 452 + i * 124, y = 648, w = 112, h = 52;
    const owned = has(item);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 9);
    ctx.fillStyle = s.selected === item ? 'rgba(201,163,92,0.4)' : 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = s.selected === item ? '#e6c26a' : 'rgba(201,163,92,0.4)';
    ctx.lineWidth = s.selected === item ? 2.5 : 1.2;
    ctx.stroke();
    if (owned) {
      if (item === 'brassKey') drawKey(ctx, x + w / 2, y + 17, 0.8, '#e6c26a');
      if (item === 'screwdriver') drawScrewdriver(ctx, x + w / 2, y + 17, 0.68);
      if (item === 'crank') drawCrank(ctx, x + w / 2, y + 17, 0.75, '#c9a35c');
      if (item === 'doorKey') drawKey(ctx, x + w / 2, y + 17, 0.9, '#d7dde3');
      hudText(s.selected === item ? `${ITEMS[item].name} ✓` : ITEMS[item].name,
        x + w / 2, y + 40, 'bold 12.5px Georgia, serif', '#f4ecd2', 'center');
    } else {
      hudText('· empty ·', x + w / 2, y + h / 2, 'italic 12px Georgia, serif', 'rgba(232,220,192,0.35)', 'center');
    }
  });
  // Hover: outline the hotspot and name it.
  const spot = HOTSPOTS.find((h) => h.id === hover);
  if (spot && s.started && !s.keypadOpen && !s.escaped) {
    ctx.strokeStyle = 'rgba(240,217,160,0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.roundRect(spot.x, spot.y, spot.w, spot.h, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    const label = s.selected ? `Use ${ITEMS[s.selected].name} on ${spot.label}` : spot.label;
    ctx.font = 'bold 15px Georgia, serif';
    const tw = ctx.measureText(label).width + 26;
    panel(Math.min(Math.max(spot.x + spot.w / 2 - tw / 2, 8), W - tw - 8), Math.max(spot.y - 42, 8), tw, 32);
    hudText(label, Math.min(Math.max(spot.x + spot.w / 2, tw / 2 + 8), W - tw / 2 - 8),
      Math.max(spot.y - 25, 25), 'bold 15px Georgia, serif', '#f0d9a0', 'center');
  }
}

function drawTitle() {
  ctx.fillStyle = 'rgba(8,5,3,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(340, 150, 600, 400, 'rgba(22,15,9,0.94)');
  hudText("THE CLOCKMAKER'S", 640, 222, 'bold 46px Georgia, serif', '#f0d9a0', 'center');
  hudText('STUDY', 640, 272, 'bold 46px Georgia, serif', '#f0d9a0', 'center');
  hudText('One room. Three locks. A clue hidden in plain sight.', 640, 322, 'italic 18px Georgia, serif', '#e8dcc0', 'center');
  hudText('Click objects to search them. Click an inventory item,', 640, 368, '16px Georgia, serif', '#c9b98f', 'center');
  hudText('then click where to use it. H for a hint, R to restart.', 640, 392, '16px Georgia, serif', '#c9b98f', 'center');
  panel(490, 440, 300, 58, hover === 'begin' ? 'rgba(122,84,36,0.95)' : 'rgba(90,64,32,0.92)');
  hudText('▶  BEGIN THE ESCAPE', 640, 470, 'bold 20px Georgia, serif', '#ffe9b8', 'center');
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
function keypadRects() {
  const shake = state.keypadShake > 0 ? Math.sin(state.keypadShake * 2.2) * 5 : 0;
  const x = 490 + shake, y = 128;
  return KEYPAD_KEYS.map((key, i) => ({
    key, x: x + 36 + (i % 3) * 82, y: y + 168 + Math.floor(i / 3) * 72, w: 70, h: 60,
  }));
}
function drawKeypad() {
  ctx.fillStyle = 'rgba(8,5,3,0.62)';
  ctx.fillRect(0, 0, W, H);
  const shake = state.keypadShake > 0 ? Math.sin(state.keypadShake * 2.2) * 5 : 0;
  panel(490 + shake, 128, 300, 472, 'rgba(24,30,37,0.97)');
  hudText('SAFE KEYPAD', 640 + shake, 166, 'bold 24px Georgia, serif', '#d7dde3', 'center');
  hudText('three digits — the hour it stopped', 640 + shake, 194, 'italic 14px Georgia, serif', '#8d97a3', 'center');
  panel(526 + shake, 214, 228, 56, 'rgba(10,18,10,0.95)');
  const shown = state.keypadEntry.padEnd(3, '·').split('').join(' ');
  hudText(shown, 640 + shake, 243, 'bold 34px monospace', '#9fe8b0', 'center');
  for (const r of keypadRects()) {
    panel(r.x, r.y, r.w, r.h, hover === `key:${r.key}` ? 'rgba(90,100,110,0.95)' : 'rgba(52,60,69,0.95)');
    hudText(r.key, r.x + r.w / 2, r.y + r.h / 2 + 1, 'bold 24px Georgia, serif', '#f4ecd2', 'center');
  }
  hudText('click outside or press Esc to step back', 640 + shake, 588, 'italic 13px Georgia, serif', '#8d97a3', 'center');
}

function drawWin() {
  panel(390, 196, 500, 300, 'rgba(22,15,9,0.94)');
  hudText('🎉 YOU ESCAPED!', 640, 262, 'bold 42px Georgia, serif', '#f0d9a0', 'center');
  hudText(`Out in ${fmtTime(state.seconds)} with ${state.moves} moves.`, 640, 318, '19px Georgia, serif', '#e8dcc0', 'center');
  hudText('The clockmaker’s secret was in plain sight all along: 7:25.', 640, 350, 'italic 16px Georgia, serif', '#c9b98f', 'center');
  panel(500, 392, 280, 54, hover === 'again' ? 'rgba(122,84,36,0.95)' : 'rgba(90,64,32,0.92)');
  hudText('↺  PLAY AGAIN', 640, 420, 'bold 19px Georgia, serif', '#ffe9b8', 'center');
}

// ---- input ----
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2;
  const oy = (r.height - H * scale) / 2;
  return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale };
}
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const BEGIN = { x: 490, y: 440, w: 300, h: 58 };
const AGAIN = { x: 500, y: 392, w: 280, h: 54 };

function pickAt(p) {
  if (!state.started) return inside(p, BEGIN) ? 'begin' : null;
  if (state.escaped) return inside(p, AGAIN) ? 'again' : null;
  if (state.keypadOpen) {
    const r = keypadRects().find((k) => inside(p, k));
    return r ? `key:${r.key}` : 'keypad-outside';
  }
  for (const b of BUTTONS) if (inside(p, b)) return b.id;
  const slots = ['brassKey', 'screwdriver', 'crank', 'doorKey'];
  for (let i = 0; i < 4; i++) {
    if (inside(p, { x: 452 + i * 124, y: 648, w: 112, h: 52 }) && has(slots[i])) return `item:${slots[i]}`;
  }
  // Smallest hotspot wins where areas overlap (vent/safe sit inside bigger zones).
  const hits = HOTSPOTS.filter((h) => inside(p, h)).sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0]?.id ?? null;
}

canvas.addEventListener('pointermove', (e) => { hover = pickAt(toGame(e)); });
canvas.addEventListener('pointerdown', (e) => {
  const id = pickAt(toGame(e));
  if (!id) return;
  if (id === 'begin') {
    state.started = true; startedAt = performance.now(); sfx.click();
    say('The door clicked shut behind you. Three locks stand between you and the street.');
  } else if (id === 'again' || id === 'restart') {
    state = freshState(); state.started = true; startedAt = performance.now(); sfx.click();
    say('Back in the study. The clock still reads 7:25…');
  } else if (id === 'hint') hint();
  else if (id === 'keypad-outside') { state.keypadOpen = false; sfx.click(); }
  else if (id.startsWith('key:')) keypadPress(id.slice(4));
  else if (id.startsWith('item:')) {
    const item = id.slice(5);
    state.selected = state.selected === item ? null : item;
    sfx.click();
    if (state.selected) say(`${ITEMS[item].name} — ${ITEMS[item].blurb} Now click where to use it.`);
  } else useOn(id);
});

window.addEventListener('keydown', (e) => {
  if (state.keypadOpen) {
    if (/^[0-9]$/.test(e.key)) keypadPress(e.key);
    else if (e.key === 'Backspace') keypadPress('⌫');
    else if (e.key === 'Escape') state.keypadOpen = false;
    return;
  }
  if (e.key === 'h' || e.key === 'H') hint();
  if (e.key === 'r' || e.key === 'R') {
    state = freshState(); state.started = true; startedAt = performance.now();
  }
  if ((e.key === 'Enter' || e.key === ' ') && !state.started) {
    state.started = true; startedAt = performance.now();
  }
});

// ---- render loop: letterboxed 1280×720, gentle lamp/dust animation ----
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let lastTick = performance.now();
function frame(now) {
  const t = now / 1000;
  if (state.started && !state.escaped && !shot) {
    state.seconds = Math.floor((now - (startedAt ?? now)) / 1000);
  }
  if (state.keypadShake > 0 && now - lastTick > 30) { state.keypadShake--; lastTick = now; }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d0a08';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  drawRoom(ctx, state, t);
  drawHud();
  if (!state.started) drawTitle();
  if (state.keypadOpen) drawKeypad();
  if (state.escaped) drawWin();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
