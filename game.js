'use strict';
{
// ---------- constants ----------
const COLS = 18, ROWS = 32, RT = 15, RB = 17, MID = 16, BR = [3.5, 14.5];
const BAND_T = RT - 0.25, BAND_B = RB + 0.25;
const MATCH = 180, DOUBLE = 60, OT = 60, RATE = 1 / 2.8, MAXM = 10;
const TC = ['#3d8bff', '#ff4d5e'], TD = ['#1f4fae', '#a8202f'];
const OUT = '#1a110b', SKIN = '#f1c28e';

const CARDS = {
  squire: { name: 'Squire', cost: 3, type: 'unit', count: 1, color: '#4f6f96',
    s: { hp: 720, dmg: 85, hit: 1.1, range: 0.6, speed: 1.0, sight: 5.5, targets: 'ground', r: 0.5, mass: 4 } },
  bowmen: { name: 'Bowmen', cost: 3, type: 'unit', count: 2, color: '#4f8a4a',
    s: { hp: 260, dmg: 48, hit: 1.0, range: 5, speed: 1.0, sight: 5.5, targets: 'all', r: 0.42, mass: 2, proj: 'arrow' } },
  brute: { name: 'Stone Brute', cost: 5, type: 'unit', count: 1, color: '#74787f',
    s: { hp: 2300, dmg: 140, hit: 1.5, range: 0.6, speed: 0.7, sight: 7, targets: 'buildings', r: 0.78, mass: 14 } },
  imps: { name: 'Imp Pack', cost: 2, type: 'unit', count: 4, color: '#a8452f',
    s: { hp: 95, dmg: 42, hit: 1.0, range: 0.5, speed: 1.7, sight: 5.5, targets: 'ground', r: 0.34, mass: 1 } },
  mage: { name: 'Ember Mage', cost: 4, type: 'unit', count: 1, color: '#8a4b6e',
    s: { hp: 420, dmg: 125, hit: 1.4, range: 5, speed: 1.0, sight: 5.5, targets: 'all', r: 0.5, mass: 3, proj: 'fire', splash: 1.3 } },
  drake: { name: 'Sky Drake', cost: 4, type: 'unit', count: 1, color: '#2f8f8a',
    s: { hp: 650, dmg: 95, hit: 1.4, range: 2.8, speed: 1.25, sight: 5.5, targets: 'all', r: 0.6, mass: 5, air: true, proj: 'fire', splash: 1.0 } },
  spear: { name: 'Spear Tower', cost: 4, type: 'building', color: '#9a6a3a',
    s: { hp: 950, dmg: 90, hit: 0.9, range: 6, sight: 6, targets: 'ground', r: 0.9, proj: 'spear', life: 30 } },
  frost: { name: 'Frost Bolt', cost: 3, type: 'spell', color: '#3f8fc0',
    sp: { radius: 2.6, dmg: 230, towerMul: 0.35, slow: 0.5, slowDur: 3.5 } },
};
const DECK = Object.keys(CARDS);
const DIFFS = {
  easy:   { manaMul: 0.8,  react: 1.2,  push: 10,  win: 20, lose: 10 },
  normal: { manaMul: 1.0,  react: 0.75, push: 8.5, win: 30, lose: 20 },
  hard:   { manaMul: 1.15, react: 0.45, push: 7,   win: 40, lose: 25 },
};

// ---------- helpers ----------
const $ = s => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const gap = (a, b) => dist(a, b) - a.r - b.r;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// ---------- sprites (original vector art) ----------
function circ(c, x, y, r, fill, stroke, lw) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
}
function line(c, x1, y1, x2, y2, col, w) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }

function sprite(c, key, tm, x, y, s, swing = 0) {
  const col = TC[tm], dk = TD[tm], lw = Math.max(1, s * 0.1);
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
  switch (key) {
    case 'squire': {
      circ(c, 0, s * 0.2, s * 0.75, col, OUT, lw);
      c.beginPath(); c.moveTo(-s, -s * 0.1); c.lineTo(-s * 0.35, -s * 0.1); c.lineTo(-s * 0.35, s * 0.4);
      c.quadraticCurveTo(-s * 0.67, s * 0.9, -s, s * 0.4); c.closePath();
      c.fillStyle = '#d5d9e0'; c.fill(); c.lineWidth = lw; c.strokeStyle = OUT; c.stroke();
      line(c, -s * 0.67, 0, -s * 0.67, s * 0.5, dk, lw * 1.4);
      const a = -0.9 + swing * 1.4;
      c.save(); c.translate(s * 0.55, s * 0.25); c.rotate(a);
      line(c, 0, 0, 0, -s * 1.15, OUT, s * 0.24); line(c, 0, 0, 0, -s * 1.1, '#eef1f5', s * 0.14);
      line(c, -s * 0.22, -s * 0.12, s * 0.22, -s * 0.12, '#c99a2e', s * 0.12); c.restore();
      circ(c, 0, -s * 0.45, s * 0.43, '#b9c0ca', OUT, lw);
      c.fillStyle = OUT; c.fillRect(-s * 0.3, -s * 0.5, s * 0.6, s * 0.1);
      line(c, 0, -s * 0.88, 0, -s * 1.05, dk, s * 0.18);
      break;
    }
    case 'bowmen': {
      circ(c, 0, s * 0.2, s * 0.72, '#3f7a3a', OUT, lw);
      circ(c, 0, s * 0.25, s * 0.4, col);
      circ(c, 0, -s * 0.42, s * 0.42, SKIN, OUT, lw);
      c.beginPath(); c.arc(0, -s * 0.5, s * 0.48, Math.PI * 1.05, Math.PI * 1.95); c.lineTo(0, -s * 1.15); c.closePath();
      c.fillStyle = '#2f5e2b'; c.fill(); c.stroke();
      circ(c, -s * 0.14, -s * 0.4, s * 0.06, OUT); circ(c, s * 0.14, -s * 0.4, s * 0.06, OUT);
      c.beginPath(); c.arc(s * 0.55, s * 0.1, s * 0.65, -1.2, 1.2); c.strokeStyle = '#7a4a20'; c.lineWidth = s * 0.16; c.stroke();
      line(c, s * 0.55 + Math.cos(-1.2) * s * 0.65, s * 0.1 + Math.sin(-1.2) * s * 0.65,
        s * 0.55 + Math.cos(1.2) * s * 0.65, s * 0.1 + Math.sin(1.2) * s * 0.65, '#efe6d2', s * 0.05);
      break;
    }
    case 'brute': {
      c.beginPath();
      const pts = [[-0.95, 0.3], [-0.8, -0.45], [-0.3, -0.85], [0.35, -0.8], [0.9, -0.35], [0.95, 0.4], [0.5, 0.85], [-0.45, 0.85]];
      pts.forEach(([px, py], i) => i ? c.lineTo(px * s, py * s) : c.moveTo(px * s, py * s)); c.closePath();
      c.fillStyle = '#8d9299'; c.fill(); c.lineWidth = lw * 1.2; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.moveTo(-s * 0.6, -s * 0.5); c.lineTo(-s * 0.2, -s * 0.2); c.lineTo(-s * 0.35, s * 0.2);
      c.moveTo(s * 0.5, s * 0.3); c.lineTo(s * 0.2, s * 0.55); c.strokeStyle = '#5c6066'; c.lineWidth = lw; c.stroke();
      c.fillStyle = '#ffd24a'; c.fillRect(-s * 0.42, -s * 0.35, s * 0.24, s * 0.12); c.fillRect(s * 0.14, -s * 0.35, s * 0.24, s * 0.12);
      c.fillStyle = col; c.fillRect(-s * 0.5, s * 0.15, s, s * 0.2);
      circ(c, -s * 0.95 - swing * s * 0.3, s * 0.35, s * 0.32, '#7b8087', OUT, lw);
      circ(c, s * 0.95 + swing * s * 0.3, s * 0.35, s * 0.32, '#7b8087', OUT, lw);
      break;
    }
    case 'imps': {
      c.beginPath(); c.moveTo(-s * 0.55, -s * 0.5); c.lineTo(-s * 0.75, -s * 1.05); c.lineTo(-s * 0.2, -s * 0.72);
      c.moveTo(s * 0.55, -s * 0.5); c.lineTo(s * 0.75, -s * 1.05); c.lineTo(s * 0.2, -s * 0.72);
      c.fillStyle = '#f3e3c0'; c.fill(); c.lineWidth = lw; c.strokeStyle = OUT; c.stroke();
      circ(c, 0, 0, s * 0.82, '#d0563a', OUT, lw);
      circ(c, 0, s * 0.45, s * 0.42, col);
      circ(c, -s * 0.28, -s * 0.15, s * 0.2, '#fff', OUT, lw * 0.6); circ(c, s * 0.28, -s * 0.15, s * 0.2, '#fff', OUT, lw * 0.6);
      circ(c, -s * 0.25, -s * 0.12, s * 0.09, OUT); circ(c, s * 0.25, -s * 0.12, s * 0.09, OUT);
      c.beginPath(); c.arc(0, s * 0.12, s * 0.25, 0.2, Math.PI - 0.2); c.strokeStyle = OUT; c.stroke();
      line(c, s * 0.7, s * 0.4, s * 1.05, -s * 0.2 + swing * s * 0.5, '#d8dbe0', s * 0.15);
      break;
    }
    case 'mage': {
      c.beginPath(); c.moveTo(-s * 0.8, s * 0.9); c.lineTo(0, -s * 0.4); c.lineTo(s * 0.8, s * 0.9); c.closePath();
      c.fillStyle = '#6b2f55'; c.fill(); c.lineWidth = lw; c.strokeStyle = OUT; c.stroke();
      c.fillStyle = col; c.fillRect(-s * 0.55, s * 0.55, s * 1.1, s * 0.18);
      circ(c, 0, -s * 0.35, s * 0.36, SKIN, OUT, lw);
      c.beginPath(); c.moveTo(-s * 0.6, -s * 0.5); c.lineTo(s * 0.6, -s * 0.5); c.lineTo(s * 0.15, -s * 1.35); c.closePath();
      c.fillStyle = '#4a1f3c'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-s * 0.2, -s * 0.2); c.quadraticCurveTo(0, s * 0.35, s * 0.2, -s * 0.2); c.fillStyle = '#eee'; c.fill();
      line(c, s * 0.8, s * 0.9, s * 0.8, -s * 0.5, '#7a4a20', s * 0.12);
      circ(c, s * 0.8, -s * 0.62, s * (0.24 + swing * 0.12), '#ff9a2e', OUT, lw * 0.7);
      circ(c, s * 0.76, -s * 0.66, s * 0.09, '#fff3b0');
      break;
    }
    case 'drake': {
      const w = Math.sin(swing * 6) * 0.25;
      c.beginPath(); c.moveTo(-s * 0.3, -s * 0.1); c.lineTo(-s * 1.25, -s * (0.7 + w)); c.lineTo(-s * 0.9, s * 0.15); c.closePath();
      c.moveTo(s * 0.3, -s * 0.1); c.lineTo(s * 1.25, -s * (0.7 + w)); c.lineTo(s * 0.9, s * 0.15); c.closePath();
      c.fillStyle = '#5fc7b6'; c.fill(); c.lineWidth = lw; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.moveTo(0, s * 0.5); c.quadraticCurveTo(s * 0.2, s * 1.1, -s * 0.15, s * 1.15); c.strokeStyle = '#2a8c7e'; c.lineWidth = s * 0.18; c.stroke();
      c.beginPath(); c.ellipse(0, s * 0.15, s * 0.5, s * 0.6, 0, 0, Math.PI * 2); c.fillStyle = '#2fa595'; c.fill(); c.lineWidth = lw; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.ellipse(0, s * 0.3, s * 0.26, s * 0.32, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill();
      circ(c, 0, -s * 0.5, s * 0.36, '#2fa595', OUT, lw);
      c.beginPath(); c.moveTo(-s * 0.2, -s * 0.8); c.lineTo(-s * 0.3, -s * 1.1); c.moveTo(s * 0.2, -s * 0.8); c.lineTo(s * 0.3, -s * 1.1); c.strokeStyle = '#f3e3c0'; c.lineWidth = s * 0.1; c.stroke();
      circ(c, -s * 0.13, -s * 0.52, s * 0.07, '#ffe36b'); circ(c, s * 0.13, -s * 0.52, s * 0.07, '#ffe36b');
      break;
    }
    case 'spear': {
      c.fillStyle = '#7a5230'; c.strokeStyle = OUT; c.lineWidth = lw;
      c.beginPath(); c.moveTo(-s * 0.75, s * 0.9); c.lineTo(-s * 0.5, -s * 0.3); c.lineTo(s * 0.5, -s * 0.3); c.lineTo(s * 0.75, s * 0.9); c.closePath(); c.fill(); c.stroke();
      line(c, -s * 0.62, s * 0.3, s * 0.62, s * 0.3, '#4e331c', lw);
      c.fillStyle = col; c.fillRect(-s * 0.7, -s * 0.55, s * 1.4, s * 0.3); c.strokeRect(-s * 0.7, -s * 0.55, s * 1.4, s * 0.3);
      c.save(); c.translate(0, -s * 0.6); c.rotate(-0.5 + swing);
      line(c, 0, s * 0.2, 0, -s * 0.95, '#c9a26a', s * 0.12);
      c.beginPath(); c.moveTo(-s * 0.14, -s * 0.85); c.lineTo(0, -s * 1.2); c.lineTo(s * 0.14, -s * 0.85); c.closePath(); c.fillStyle = '#dfe4ea'; c.fill(); c.stroke();
      c.restore();
      break;
    }
    case 'frost': {
      circ(c, 0, 0, s * 0.9, '#bfe9ff', OUT, lw);
      for (let i = 0; i < 6; i++) {
        c.save(); c.rotate(i * Math.PI / 3);
        line(c, 0, 0, 0, -s * 0.75, '#2a7fb8', s * 0.13);
        line(c, 0, -s * 0.45, -s * 0.2, -s * 0.62, '#2a7fb8', s * 0.09);
        line(c, 0, -s * 0.45, s * 0.2, -s * 0.62, '#2a7fb8', s * 0.09);
        c.restore();
      }
      break;
    }
  }
  c.restore();
}

function cardIcon(key, size = 64) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  sprite(cv.getContext('2d'), key, 0, size / 2, size * 0.54, size * 0.32);
  return cv;
}

// ---------- DOM ----------
const canvas = $('#arena'), ctx = canvas.getContext('2d');
const bg = document.createElement('canvas'), bgx = bg.getContext('2d');
const handEl = $('#hand'), nextEl = $('#next');
let cardEls = [];
let T = 24, G = null, nextId = 1, muted = store.get('ll_muted', false), trophies = store.get('ll_trophies', 0);

// ---------- audio ----------
let actx = null;
function sfx(type) {
  if (muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const now = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    const P = { deploy: [320, 640, 0.12, 'triangle', 0.15], spell: [900, 200, 0.35, 'sawtooth', 0.08],
      tower: [160, 40, 0.6, 'square', 0.18], win: [440, 880, 0.6, 'triangle', 0.18], lose: [330, 110, 0.7, 'triangle', 0.18],
      deny: [180, 150, 0.12, 'square', 0.08] }[type];
    o.type = P[3]; o.frequency.setValueAtTime(P[0], now); o.frequency.exponentialRampToValueAtTime(P[1], now + P[2]);
    g.gain.setValueAtTime(P[4], now); g.gain.exponentialRampToValueAtTime(0.001, now + P[2]);
    o.connect(g).connect(actx.destination); o.start(now); o.stop(now + P[2] + 0.02);
  } catch {}
}

// ---------- entities ----------
function addTower(team, x, y, king) {
  G.ents.push({ id: nextId++, team, kind: 'tower', king, x, y, r: king ? 1.8 : 1.35,
    hp: king ? 2600 : 1500, maxHp: king ? 2600 : 1500, dmg: king ? 60 : 50, hit: king ? 1.0 : 0.8,
    range: king ? 7 : 7.5, sight: king ? 7 : 7.5, targets: 'all', proj: king ? 'ball' : 'arrow',
    active: !king, cd: 0, retarget: 0, target: null, air: false, flash: 0, slowT: 0, aim: team ? Math.PI / 2 : -Math.PI / 2 });
}
function makeEnt(team, key, x, y) {
  const c = CARDS[key], s = c.s;
  return { id: nextId++, team, key, kind: c.type, x, y, r: s.r, hp: s.hp, maxHp: s.hp, dmg: s.dmg, hit: s.hit,
    range: s.range, speed: s.speed || 0, sight: s.sight, targets: s.targets, air: !!s.air, proj: s.proj || null,
    splash: s.splash || 0, mass: c.type === 'unit' ? s.mass : 1e9, life: s.life || 0, deploy: 1, cd: 0, retarget: 0,
    target: null, attacking: false, slowT: 0, slow: 0, flash: 0, anim: 0, ph: Math.random() * 6 };
}
const towerDead = (team, left) => { const t = G.ents.find(e => e.kind === 'tower' && e.team === team && !e.king && (e.x < 9) === left); return !t || t.dead; };

function canDeploy(team, card, x, y) {
  if (x < 0.5 || x > COLS - 0.5 || y < 0.5 || y > ROWS - 0.5) return false;
  if (card.type === 'spell') return true;
  if (y > BAND_T - 0.2 && y < BAND_B + 0.2) return false;
  for (const t of G.ents) if (t.kind !== 'unit' && !t.dead && Math.hypot(t.x - x, t.y - y) < t.r + (card.type === 'building' ? 0.9 : 0.2)) return false;
  const left = x < 9, foe = 1 - team;
  if (team === 0) return y >= BAND_B + 0.2 || (y >= 11 && towerDead(foe, left));
  return y <= BAND_T - 0.2 || (y <= 21 && towerDead(foe, left));
}

function playCard(team, idx, x, y) {
  const key = G.hands[team][idx], c = CARDS[key];
  if (G.mana[team] < c.cost || !canDeploy(team, c, x, y)) return false;
  G.mana[team] -= c.cost;
  G.hands[team][idx] = G.queues[team].shift(); G.queues[team].push(key);
  if (c.type === 'spell') { G.spells.push({ team, x, y, t: 0, delay: 0.55, done: false, ...c.sp }); sfx('spell'); }
  else {
    const n = c.count || 1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.6, off = n > 1 ? 0.55 : 0;
      const e = makeEnt(team, key, clamp(x + Math.cos(a) * off, 0.5, COLS - 0.5), y + Math.sin(a) * off);
      constrain(e); G.ents.push(e);
    }
    if (team === 0) sfx('deploy');
  }
  if (team === 0) renderHand();
  return true;
}

function canHit(mode, e) {
  if (e.dead || (e.kind === 'unit' && e.deploy > 0)) return false;
  if (mode === 'buildings') return e.kind !== 'unit';
  if (mode === 'ground' && e.air) return false;
  return true;
}
function findTarget(u) {
  let best = null, bd = Infinity;
  for (const e of G.ents) {
    if (e.team === u.team || !canHit(u.targets, e)) continue;
    const d = gap(u, e);
    if (d <= u.sight && d < bd) { bd = d; best = e; }
  }
  if (best || u.kind !== 'unit') return best;
  const towers = G.ents.filter(e => e.team !== u.team && e.kind === 'tower' && !e.dead);
  return towers.find(e => !e.king && (e.x < 9) === (u.x < 9)) || towers.find(e => e.king) || towers[0] || null;
}

function damage(e, dmg) {
  if (e.dead) return;
  e.hp -= dmg; e.flash = 0.12;
  if (e.kind === 'tower') G.texts.push({ x: e.x + rnd(-0.5, 0.5), y: e.y - e.r - 0.4, txt: Math.round(dmg), life: 0.8 });
  if (e.kind === 'tower' && e.king && !e.active) activateKing(e.team);
  if (e.hp <= 0) kill(e);
}
function activateKing(team) {
  const k = G.ents.find(e => e.kind === 'tower' && e.king && e.team === team);
  if (k && !k.active) { k.active = true; if (team === 1) banner('Enemy keep awakens!'); }
}
function kill(e) {
  e.dead = true; e.hp = 0;
  burst(e.x, e.y, e.kind === 'tower' ? '#c9b8a0' : '#ffffff', e.kind === 'tower' ? 40 : 10, e.kind === 'tower' ? 4 : 2);
  if (e.kind !== 'tower') return;
  const scorer = 1 - e.team;
  G.shake = 0.5; sfx('tower');
  if (e.king) { G.crowns[scorer] = 3; return endGame(scorer); }
  G.crowns[scorer]++; activateKing(e.team);
  banner(scorer === 0 ? 'Tower down!' : 'You lost a tower!');
  if (G.overtime) endGame(scorer);
}

function hitAt(team, t, dmg, splash, targets, x, y) {
  if (splash) {
    for (const e of G.ents) if (e.team !== team && canHit(targets, e) && Math.hypot(e.x - x, e.y - y) <= splash + e.r) damage(e, dmg);
    burst(x, y, '#ff9a2e', 12, 3);
  } else if (t && !t.dead) { damage(t, dmg); burst(t.x, t.y, '#fff2c0', 4, 1.5); }
}
function attack(a, t) {
  if (a.proj) G.projs.push({ x: a.x, y: a.y - (a.kind === 'tower' ? 0.8 : 0), t, tx: t.x, ty: t.y, team: a.team, dmg: a.dmg,
    splash: a.splash, targets: a.targets, type: a.proj, speed: a.proj === 'fire' ? 9 : a.proj === 'ball' ? 11 : 14 });
  else hitAt(a.team, t, a.dmg, 0, a.targets, t.x, t.y);
}

// ---------- movement ----------
function waypoint(u, tx, ty) {
  if (u.air) return [tx, ty];
  const inBand = u.y > BAND_T + 0.05 && u.y < BAND_B - 0.05, uTop = u.y < MID, tTop = ty < MID;
  if (!inBand && uTop === tTop) return [tx, ty];
  if (inBand) { const bx = Math.abs(u.x - BR[0]) < Math.abs(u.x - BR[1]) ? BR[0] : BR[1]; return [bx, tTop ? BAND_T - 0.15 : BAND_B + 0.15]; }
  const bx = Math.abs(u.x - BR[0]) + Math.abs(tx - BR[0]) <= Math.abs(u.x - BR[1]) + Math.abs(tx - BR[1]) ? BR[0] : BR[1];
  if (Math.abs(u.x - bx) > 0.35) return [bx, uTop ? BAND_T - 0.1 : BAND_B + 0.1];
  return [bx, tTop ? BAND_T - 0.15 : BAND_B + 0.15];
}
function move(u, t, dt) {
  const [wx, wy] = waypoint(u, t.x, t.y);
  const dx = wx - u.x, dy = wy - u.y, L = Math.hypot(dx, dy) || 1, step = Math.min(u.speed * dt, L);
  u.x += dx / L * step; u.y += dy / L * step;
}
function constrain(u) {
  u.x = clamp(u.x, u.r * 0.6, COLS - u.r * 0.6); u.y = clamp(u.y, u.r * 0.6, ROWS - u.r * 0.6);
  if (u.air || u.kind !== 'unit') return;
  if (u.y > BAND_T && u.y < BAND_B) {
    const bx = Math.abs(u.x - BR[0]) < Math.abs(u.x - BR[1]) ? BR[0] : BR[1];
    if (Math.abs(u.x - bx) < 1.25) u.x = clamp(u.x, bx - 0.8, bx + 0.8);
    else u.y = u.y < MID ? BAND_T : BAND_B;
  }
}
function separate() {
  const L = G.ents.filter(e => !e.dead);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j];
    if (a.air !== b.air) continue;
    const as = a.kind !== 'unit', bs = b.kind !== 'unit';
    if (as && bs) continue;
    let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    const min = (a.r + b.r) * 0.92;
    if (d >= min) continue;
    if (d < 1e-4) { dx = rnd(-1, 1); dy = rnd(-1, 1); d = Math.hypot(dx, dy); }
    const push = (min - d) * 0.6, nx = dx / d, ny = dy / d;
    const wa = as ? 0 : bs ? 1 : b.mass / (a.mass + b.mass), wb = as ? 1 : bs ? 0 : a.mass / (a.mass + b.mass);
    a.x -= nx * push * wa; a.y -= ny * push * wa; b.x += nx * push * wb; b.y += ny * push * wb;
  }
  for (const e of L) if (e.kind === 'unit') constrain(e);
}

function updateEnt(e, dt) {
  if (e.dead) return;
  e.flash = Math.max(0, e.flash - dt); e.anim = Math.max(0, e.anim - dt);
  if (e.kind === 'building') { e.hp -= e.maxHp / e.life * dt; if (e.hp <= 0) return kill(e); }
  if (e.deploy > 0) { e.deploy -= dt; return; }
  if (e.kind === 'tower' && !e.active) return;
  let sm = 1; if (e.slowT > 0) { e.slowT -= dt; sm = 1 - e.slow; }
  e.cd -= dt * sm; e.retarget -= dt;
  if (!e.target || e.target.dead || !canHit(e.targets, e.target) || (e.retarget <= 0 && !e.attacking)) {
    e.target = findTarget(e); e.retarget = 0.35;
  }
  const t = e.target;
  if (!t) { e.attacking = false; return; }
  if (e.kind !== 'unit') e.aim = Math.atan2(t.y - e.y, t.x - e.x);
  const d = gap(e, t);
  if (d <= e.range + 0.05) {
    if (!e.attacking) { e.attacking = true; e.cd = Math.max(e.cd, e.hit * 0.35); }
    if (e.cd <= 0) { attack(e, t); e.cd = e.hit; e.anim = 0.25; }
  } else {
    e.attacking = false;
    if (e.kind === 'unit') { move(e, t, dt * sm); e.ph += dt * 8 * sm; }
    else e.target = null;
  }
}

// ---------- effects ----------
function burst(x, y, color, n, spd) {
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(0.3, 1) * spd;
    G.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.3, 0.7), max: 0.7, color, size: rnd(0.08, 0.2) }); }
}
let bannerTimer = 0;
function banner(txt) {
  const b = $('#banner'); b.textContent = txt; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
}
function hint(txt) {
  const h = $('#hint'); h.textContent = txt; h.classList.add('show');
  clearTimeout(bannerTimer); bannerTimer = setTimeout(() => h.classList.remove('show'), 1100);
}

// ---------- AI ----------
function aiPlace(idx, x, y) {
  const c = CARDS[G.hands[1][idx]];
  for (let k = 0; k < 8; k++) {
    const px = clamp(x + (k ? rnd(-1.5, 1.5) : 0), 1, COLS - 1), py = clamp(y - k * 0.7, 1, 31);
    if (canDeploy(1, c, px, py)) return playCard(1, idx, px, py);
  }
  return false;
}
function aiUpdate(dt) {
  const ai = G.ai; ai.think -= dt; if (ai.think > 0) return;
  ai.think = G.diff.react * rnd(0.7, 1.3);
  const mana = G.mana[1];
  const opts = G.hands[1].map((k, i) => ({ k, i, c: CARDS[k] })).filter(o => o.c.cost <= mana);
  const live = G.ents.filter(e => !e.dead);
  const threats = live.filter(e => e.team === 0 && e.kind === 'unit' && e.y < 19.5);

  if (threats.length) {
    const lead = threats.reduce((a, b) => a.y < b.y ? a : b);
    const group = threats.filter(e => dist(e, lead) < 3);
    const gHp = group.reduce((s, e) => s + e.hp, 0);
    const defHp = live.filter(e => e.team === 1 && e.kind !== 'tower' && dist(e, lead) < 6).reduce((s, e) => s + e.hp, 0);
    if (defHp > gHp * 0.8) return;
    const spell = opts.find(o => o.c.type === 'spell');
    if (spell && (group.length >= 3 || (group.length >= 2 && gHp < 520))) {
      const cx = group.reduce((s, e) => s + e.x, 0) / group.length, cy = group.reduce((s, e) => s + e.y, 0) / group.length;
      return void playCard(1, spell.i, cx, cy - 0.5);
    }
    let cands = opts.filter(o => o.c.type !== 'spell');
    if (lead.air) cands = cands.filter(o => o.c.s.targets === 'all');
    if (!cands.length) return;
    const score = o => {
      let s = rnd(0, 2) - o.c.cost * 0.3;
      if (lead.maxHp > 1000 && ['imps', 'spear', 'squire'].includes(o.k)) s += 3;
      if (group.length >= 3 && ['mage', 'drake'].includes(o.k)) s += 3;
      if (lead.air && o.c.s.targets === 'all') s += 2;
      if (o.k === 'brute') s -= 3;
      return s;
    };
    const pick = cands.reduce((a, b) => score(a) > score(b) ? a : b);
    let px = lead.x, py;
    if (pick.c.type === 'building') { px = lead.x < 9 ? 6.5 : 11.5; py = 9.5; }
    else if (pick.c.s.range > 2) py = Math.min(lead.y - 5, 12);
    else py = Math.min(lead.y - 1.8, BAND_T - 0.4);
    return void aiPlace(pick.i, px, clamp(py, 1.5, 21));
  }

  // finish a weak tower with a spell
  const spell = opts.find(o => o.c.type === 'spell');
  if (spell) {
    const weak = live.find(e => e.kind === 'tower' && e.team === 0 && e.hp <= spell.c.sp.dmg * spell.c.sp.towerMul);
    if (weak) return void playCard(1, spell.i, weak.x, weak.y);
  }
  // support an ongoing push
  const pushers = live.filter(e => e.team === 1 && e.kind === 'unit' && e.y > 11);
  const units = opts.filter(o => o.c.type === 'unit');
  if (pushers.length && mana >= 4 && Math.random() < 0.45 && units.length) {
    const lead = pushers.reduce((a, b) => a.y > b.y ? a : b);
    const o = units.find(u => u.k !== 'brute') || units[0];
    return void aiPlace(o.i, lead.x, Math.min(lead.y - 2, BAND_T - 0.5));
  }
  // start a new push
  if (mana >= G.diff.push || mana >= 9.6) {
    const pt = live.filter(e => e.kind === 'tower' && e.team === 0 && !e.king);
    const tgt = pt.length ? pt.reduce((a, b) => a.hp < b.hp ? a : b) : null;
    const lx = tgt ? tgt.x : BR[Math.random() < 0.5 ? 0 : 1];
    const c2 = opts.filter(o => o.c.type === 'unit');
    if (!c2.length) return;
    const o = c2.find(u => u.k === 'brute') || c2[Math.random() * c2.length | 0];
    const py = o.k === 'brute' ? 10 : o.c.s.range > 2 ? 9 : 12.5;
    aiPlace(o.i, lx, py);
  }
}

// ---------- game flow ----------
function newGame(diffKey) {
  nextId = 1;
  G = { diffKey, diff: DIFFS[diffKey], ents: [], projs: [], fx: [], texts: [], spells: [],
    time: MATCH, overtime: false, doubled: false, mana: [5, 5], crowns: [0, 0],
    hands: [[], []], queues: [[], []], running: true, paused: false, over: false,
    shake: 0, ai: { think: 2 }, selected: -1, pointer: null, dragging: false, dragMoved: false, t: 0 };
  for (let tm = 0; tm < 2; tm++) { const d = shuffle(DECK); G.hands[tm] = d.slice(0, 4); G.queues[tm] = d.slice(4); }
  addTower(0, 9, 29, true); addTower(0, 3.5, 25.5, false); addTower(0, 14.5, 25.5, false);
  addTower(1, 9, 3, true); addTower(1, 3.5, 6.5, false); addTower(1, 14.5, 6.5, false);
  ['#menu', '#result', '#pauseOv'].forEach(s => $(s).classList.add('hidden'));
  renderHand(); resize(); banner('Fight!');
}
function lowestTower(team) {
  const ts = G.ents.filter(e => e.kind === 'tower' && e.team === team && !e.dead);
  return ts.length ? Math.min(...ts.map(t => t.hp / t.maxHp)) : 0;
}
function endGame(winner) {
  if (G.over) return;
  G.over = true; G.running = false; G.selected = -1;
  const d = G.diff, delta = winner === 0 ? d.win : winner === 1 ? -d.lose : 0;
  trophies = Math.max(0, trophies + delta); store.set('ll_trophies', trophies);
  sfx(winner === 0 ? 'win' : 'lose');
  setTimeout(() => {
    $('#resTitle').textContent = winner === 0 ? 'Victory!' : winner === 1 ? 'Defeat' : 'Draw';
    const row = n => '<span class="crown-row">' + [0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('') + '</span>';
    $('#resCrowns').innerHTML = `<div class="side p">You${row(G.crowns[0])}</div><div class="side e">Rival${row(G.crowns[1])}</div>`;
    $('#resTrophy').textContent = (delta >= 0 ? '+' : '') + delta + ' trophies · ' + trophies + ' total';
    $('#result').classList.remove('hidden');
  }, 1300);
}

function update(dt) {
  G.t += dt; G.time -= dt;
  if (!G.overtime && !G.doubled && G.time <= DOUBLE) { G.doubled = true; banner('Double mana!'); }
  if (G.time <= 0) {
    if (!G.overtime) {
      if (G.crowns[0] !== G.crowns[1]) return endGame(G.crowns[0] > G.crowns[1] ? 0 : 1);
      G.overtime = true; G.time = OT; banner('Overtime! Next tower wins');
    } else {
      const a = lowestTower(0), b = lowestTower(1);
      return endGame(Math.abs(a - b) < 1e-3 ? -1 : a > b ? 0 : 1);
    }
  }
  const rate = RATE * (G.doubled || G.overtime ? 2 : 1);
  G.mana[0] = Math.min(MAXM, G.mana[0] + rate * dt);
  G.mana[1] = Math.min(MAXM, G.mana[1] + rate * dt * G.diff.manaMul);
  aiUpdate(dt);
  for (const e of G.ents) { updateEnt(e, dt); if (G.over) break; }
  separate();

  for (const p of G.projs) {
    if (p.t && !p.t.dead) { p.tx = p.t.x; p.ty = p.t.y; }
    const dx = p.tx - p.x, dy = p.ty - p.y, L = Math.hypot(dx, dy), st = p.speed * dt;
    if (L <= st) { p.done = true; hitAt(p.team, p.t, p.dmg, p.splash, p.targets, p.tx, p.ty); }
    else { p.x += dx / L * st; p.y += dy / L * st; p.a = Math.atan2(dy, dx); }
  }
  for (const s of G.spells) {
    s.t += dt;
    if (!s.done && s.t >= s.delay) {
      s.done = true; G.shake = Math.max(G.shake, 0.15);
      for (const e of G.ents) if (e.team !== s.team && !e.dead && Math.hypot(e.x - s.x, e.y - s.y) <= s.radius + e.r) {
        damage(e, e.kind === 'tower' ? s.dmg * s.towerMul : s.dmg);
        if (e.kind !== 'tower') { e.slowT = s.slowDur; e.slow = s.slow; }
      }
      burst(s.x, s.y, '#bfe9ff', 26, 4);
    }
  }
  for (const f of G.fx) { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.92; f.vy *= 0.92; f.life -= dt; }
  for (const t of G.texts) { t.y -= dt * 1.2; t.life -= dt; }
  G.projs = G.projs.filter(p => !p.done);
  G.spells = G.spells.filter(s => s.t < s.delay + 0.6);
  G.fx = G.fx.filter(f => f.life > 0);
  G.texts = G.texts.filter(t => t.life > 0);
  G.ents = G.ents.filter(e => !e.dead || e.kind === 'tower');
  G.shake = Math.max(0, G.shake - dt);
}

// ---------- rendering ----------
function resize() {
  const wrap = $('#arenaWrap'), W = wrap.clientWidth - 16, H = wrap.clientHeight - 16;
  const cssW = Math.max(120, Math.floor(Math.min(W, H * COLS / ROWS)));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.style.width = cssW + 'px'; canvas.style.height = Math.floor(cssW * ROWS / COLS) + 'px';
  canvas.width = bg.width = Math.round(cssW * dpr); canvas.height = bg.height = Math.round(cssW * ROWS / COLS * dpr);
  T = canvas.width / COLS;
  drawBackground();
}
function drawBackground() {
  const c = bgx;
  for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
    c.fillStyle = (r + q) % 2 ? '#6fb94e' : '#66b046'; c.fillRect(q * T, r * T, T + 1, T + 1);
  }
  c.fillStyle = '#d4b77d55';
  for (const bx of BR) { c.fillRect((bx - 0.7) * T, 6 * T, 1.4 * T, 20 * T); }
  c.fillRect(3.5 * T, 28.3 * T, 11 * T, 1.4 * T); c.fillRect(3.5 * T, 2.3 * T, 11 * T, 1.4 * T);
  // river
  const g = c.createLinearGradient(0, RT * T, 0, RB * T);
  g.addColorStop(0, '#2b7fc4'); g.addColorStop(0.5, '#3fa4e6'); g.addColorStop(1, '#2b7fc4');
  c.fillStyle = '#4e8a36'; c.fillRect(0, (RT - 0.15) * T, COLS * T, (RB - RT + 0.3) * T);
  c.fillStyle = g; c.fillRect(0, RT * T, COLS * T, (RB - RT) * T);
  // bridges
  for (const bx of BR) {
    c.fillStyle = '#5a3a1f'; c.fillRect((bx - 1.15) * T, (RT - 0.4) * T, 2.3 * T, (RB - RT + 0.8) * T);
    c.fillStyle = '#a5743f'; c.fillRect((bx - 1) * T, (RT - 0.4) * T, 2 * T, (RB - RT + 0.8) * T);
    c.strokeStyle = '#6e4823'; c.lineWidth = Math.max(1, T * 0.06);
    for (let y = RT - 0.2; y < RB + 0.4; y += 0.45) { c.beginPath(); c.moveTo((bx - 1) * T, y * T); c.lineTo((bx + 1) * T, y * T); c.stroke(); }
  }
  // flowers / stones for texture (deterministic)
  let seed = 7; const rr = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 70; i++) {
    const x = rr() * COLS, y = rr() * ROWS; if (y > RT - 0.6 && y < RB + 0.6) continue;
    c.fillStyle = ['#8fd16a', '#f5e9a8', '#5a9c3c'][i % 3];
    c.beginPath(); c.arc(x * T, y * T, T * (0.06 + rr() * 0.06), 0, 7); c.fill();
  }
}

const PX = v => v * T;
function hpBar(x, y, w, h, frac, tm) {
  ctx.fillStyle = OUT; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#3a2a20'; ctx.fillRect(x - w / 2, y, w, h);
  ctx.fillStyle = TC[tm]; ctx.fillRect(x - w / 2, y, w * clamp(frac, 0, 1), h);
}
function drawTower(t) {
  const x = PX(t.x), y = PX(t.y), s = PX(t.r);
  if (t.dead) {
    ctx.fillStyle = '#00000033'; ctx.beginPath(); ctx.ellipse(x, y + s * 0.3, s * 0.95, s * 0.6, 0, 0, 7); ctx.fill();
    [[-0.4, 0.1, 0.35], [0.3, 0.2, 0.3], [0, -0.25, 0.32], [0.45, -0.3, 0.2], [-0.5, -0.35, 0.2]].forEach(([a, b, r]) => circ(ctx, x + a * s, y + b * s, r * s, '#8a8f96', OUT, T * 0.05));
    return;
  }
  ctx.fillStyle = '#0000004d'; ctx.fillRect(x - s * 0.95, y - s * 0.75, s * 2, s * 2);
  ctx.fillStyle = '#9aa1aa'; ctx.strokeStyle = OUT; ctx.lineWidth = T * 0.08;
  ctx.fillRect(x - s, y - s, s * 2, s * 2); ctx.strokeRect(x - s, y - s, s * 2, s * 2);
  ctx.fillStyle = '#b8bec6';
  const n = 4, bw = (s * 2) / (n * 2 - 1);
  for (let i = 0; i < n; i++) for (const [bx, by] of [[x - s + i * 2 * bw, y - s - bw * 0.6], [x - s + i * 2 * bw, y + s - bw * 0.4]]) {
    ctx.fillRect(bx, by, bw, bw); ctx.strokeRect(bx, by, bw, bw);
  }
  circ(ctx, x, y, s * 0.68, TC[t.team], OUT, T * 0.08);
  circ(ctx, x, y, s * 0.48, TD[t.team]);
  if (t.king) {
    ctx.fillStyle = '#f2b632'; ctx.beginPath();
    const k = s * 0.42; ctx.moveTo(x - k, y + k * 0.5); ctx.lineTo(x - k, y - k * 0.4); ctx.lineTo(x - k * 0.5, y); ctx.lineTo(x, y - k * 0.7);
    ctx.lineTo(x + k * 0.5, y); ctx.lineTo(x + k, y - k * 0.4); ctx.lineTo(x + k, y + k * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!t.active) { ctx.fillStyle = '#fff'; ctx.font = `${Math.round(T * 0.7)}px "Lilita One",sans-serif`; ctx.textAlign = 'center'; ctx.fillText('z', x + s * 0.8, y - s * 0.9); }
  } else {
    ctx.save(); ctx.translate(x, y); ctx.rotate(t.aim);
    ctx.fillStyle = '#3a3f47'; ctx.fillRect(0, -s * 0.13, s * 0.75, s * 0.26); ctx.strokeRect(0, -s * 0.13, s * 0.75, s * 0.26);
    ctx.restore(); circ(ctx, x, y, s * 0.25, '#3a3f47', OUT, T * 0.06);
  }
  if (t.flash > 0) { ctx.globalAlpha = 0.5; circ(ctx, x, y, s * 0.7, '#fff'); ctx.globalAlpha = 1; }
  const by = t.team === 1 ? y + s + T * 0.35 : y - s - T * 0.75;
  hpBar(x, by, s * 2, T * 0.34, t.hp / t.maxHp, t.team);
  ctx.font = `${Math.round(T * 0.42)}px "Lilita One",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = T * 0.1; ctx.strokeStyle = OUT; ctx.strokeText(Math.ceil(t.hp), x, by + T * 0.17);
  ctx.fillStyle = '#fff'; ctx.fillText(Math.ceil(t.hp), x, by + T * 0.17);
}
function drawEnt(e) {
  const lift = e.air ? PX(0.75 + Math.sin(G.t * 3 + e.ph) * 0.08) : 0;
  const x = PX(e.x), y = PX(e.y), s = PX(e.r);
  ctx.fillStyle = '#00000040'; ctx.beginPath(); ctx.ellipse(x, y + s * 0.6, s * (e.air ? 0.7 : 0.9), s * 0.35, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = TC[e.team]; ctx.lineWidth = T * 0.09; ctx.beginPath(); ctx.ellipse(x, y + s * 0.6, s * 0.95, s * 0.4, 0, 0, 7); ctx.stroke();
  if (e.deploy > 0) ctx.globalAlpha = 0.55;
  const bob = e.kind === 'unit' && !e.air && !e.attacking ? Math.abs(Math.sin(e.ph)) * s * 0.12 : 0;
  const swing = e.key === 'drake' ? G.t + e.ph : e.anim > 0 ? Math.sin((1 - e.anim / 0.25) * Math.PI) : 0;
  sprite(ctx, e.key, e.team, x, y - lift - bob, s, swing);
  ctx.globalAlpha = 1;
  if (e.flash > 0) { ctx.globalAlpha = 0.45; circ(ctx, x, y - lift, s * 0.9, '#fff'); ctx.globalAlpha = 1; }
  if (e.slowT > 0) { ctx.globalAlpha = 0.5; circ(ctx, x, y - lift, s * 1.05, null, '#9fe6ff', T * 0.1); ctx.globalAlpha = 1; }
  if (e.deploy > 0) {
    ctx.beginPath(); ctx.arc(x, y - lift, s * 1.15, -Math.PI / 2, -Math.PI / 2 + (1 - e.deploy) * Math.PI * 2);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = T * 0.1; ctx.stroke();
  } else if (e.hp < e.maxHp || e.kind === 'building') hpBar(x, y - lift - s * 1.35, Math.max(s * 1.8, T * 0.8), T * 0.16, e.hp / e.maxHp, e.team);
}
function drawProj(p) {
  const x = PX(p.x), y = PX(p.y);
  if (p.type === 'arrow' || p.type === 'spear') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(p.a || 0);
    const l = T * (p.type === 'spear' ? 0.8 : 0.55);
    line(ctx, -l, 0, 0, 0, '#5a3a1f', T * 0.08); line(ctx, -T * 0.12, 0, 0, 0, '#e6e9ee', T * 0.14); ctx.restore();
  } else if (p.type === 'fire') {
    circ(ctx, x, y, T * 0.28, '#ff9a2e'); circ(ctx, x, y, T * 0.14, '#fff3b0');
  } else circ(ctx, x, y, T * 0.2, '#2b2f36', OUT, T * 0.04);
}
function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!G) { ctx.drawImage(bg, 0, 0); return; }
  const sh = G.shake > 0 ? G.shake * T * 0.5 : 0;
  ctx.setTransform(1, 0, 0, 1, rnd(-sh, sh), rnd(-sh, sh));
  ctx.drawImage(bg, 0, 0);
  // water shimmer
  ctx.strokeStyle = '#ffffff40'; ctx.lineWidth = T * 0.06;
  for (let i = 0; i < 9; i++) {
    const xx = ((i * 2.3 + G.t * 0.6) % COLS) * T, yy = (RT + 0.5 + (i % 3) * 0.45) * T;
    if (BR.some(b => Math.abs(xx / T - b) < 1.3)) continue;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + T * 0.3, yy - T * 0.15, xx + T * 0.6, yy); ctx.stroke();
  }
  const sel = G.selected >= 0 ? CARDS[G.hands[0][G.selected]] : null;
  if (sel && sel.type !== 'spell') {
    ctx.fillStyle = '#d0202a33';
    for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) if (!canDeploy(0, { type: 'unit' }, q + 0.5, r + 0.5)) ctx.fillRect(q * T, r * T, T, T);
  }
  const ground = G.ents.filter(e => !e.air).sort((a, b) => a.y - b.y);
  for (const e of ground) e.kind === 'tower' ? drawTower(e) : drawEnt(e);
  for (const e of G.ents) if (e.air) drawEnt(e);
  for (const p of G.projs) drawProj(p);
  for (const s of G.spells) {
    const x = PX(s.x), y = PX(s.y), R = PX(s.radius);
    if (!s.done) { const k = s.t / s.delay; circ(ctx, x, y - (1 - k) * T * 6, T * 0.45, '#bfe9ff', '#2a7fb8', T * 0.08);
      ctx.globalAlpha = 0.25; circ(ctx, x, y, R, '#bfe9ff'); ctx.globalAlpha = 1; }
    else { const k = (s.t - s.delay) / 0.6; ctx.globalAlpha = 1 - k; circ(ctx, x, y, R * (0.6 + k * 0.4), '#d9f4ff88', '#ffffff', T * 0.1); ctx.globalAlpha = 1; }
  }
  for (const f of G.fx) { ctx.globalAlpha = clamp(f.life / f.max, 0, 1); circ(ctx, PX(f.x), PX(f.y), PX(f.size), f.color); }
  ctx.globalAlpha = 1;
  ctx.font = `${Math.round(T * 0.5)}px "Lilita One",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const t of G.texts) { ctx.globalAlpha = clamp(t.life / 0.5, 0, 1); ctx.lineWidth = T * 0.1; ctx.strokeStyle = OUT;
    ctx.strokeText(t.txt, PX(t.x), PX(t.y)); ctx.fillStyle = '#fff'; ctx.fillText(t.txt, PX(t.x), PX(t.y)); }
  ctx.globalAlpha = 1;
  // ghost
  if (sel && G.pointer) {
    const { x, y } = G.pointer, ok = canDeploy(0, sel, x, y);
    ctx.globalAlpha = 0.65;
    if (sel.type === 'spell') circ(ctx, PX(x), PX(y), PX(sel.sp.radius), ok ? '#bfe9ff44' : '#ff000033', '#fff', T * 0.08);
    else {
      if (sel.s.range > 1) circ(ctx, PX(x), PX(y), PX(sel.s.range + sel.s.r), null, '#ffffff99', T * 0.05);
      sprite(ctx, G.hands[0][G.selected], 0, PX(x), PX(y), PX(sel.s.r));
      if (!ok) circ(ctx, PX(x), PX(y), PX(sel.s.r + 0.2), '#ff000055');
    }
    ctx.globalAlpha = 1;
  }
}

// ---------- HUD ----------
function crowns(el, n) { el.innerHTML = [0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); }
function renderHand() {
  handEl.innerHTML = '';
  G.hands[0].forEach((k, i) => {
    const c = CARDS[k], d = document.createElement('div');
    d.className = 'card'; d.dataset.idx = i; d.style.setProperty('--c1', c.color);
    d.innerHTML = `<div class="cost">${c.cost}</div>`;
    d.appendChild(cardIcon(k));
    const nm = document.createElement('div'); nm.className = 'name'; nm.textContent = c.name; d.appendChild(nm);
    const f = document.createElement('div'); f.className = 'fill'; d.appendChild(f);
    handEl.appendChild(d);
  });
  cardEls = [...handEl.children];
  const nk = G.queues[0][0];
  nextEl.innerHTML = `Next<div class="mini"><span>${CARDS[nk].cost}</span></div>`;
  nextEl.querySelector('.mini').appendChild(cardIcon(nk, 48));
}
let lastHud = '';
function updateHUD() {
  if (!G) return;
  const m = G.mana[0];
  $('#manaFill').style.width = (m / MAXM * 100) + '%';
  $('#manaNum').textContent = Math.floor(m);
  cardEls.forEach((el, i) => {
    const c = CARDS[G.hands[0][i]];
    el.classList.toggle('poor', m < c.cost); el.classList.toggle('sel', i === G.selected);
    el.style.setProperty('--p', Math.min(1, m / c.cost));
  });
  const t = Math.max(0, Math.ceil(G.time)), key = t + '|' + G.crowns + G.overtime + G.doubled;
  if (key !== lastHud) {
    lastHud = key;
    $('#timer').textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
    $('#clockLabel').textContent = G.overtime ? 'Overtime' : G.doubled ? 'Double mana' : 'Time left';
    $('#clock').classList.toggle('hot', G.overtime || G.doubled);
    crowns($('#crownE'), G.crowns[1]); crowns($('#crownP'), G.crowns[0]);
  }
}

// ---------- input ----------
function toArena(ev) {
  const r = canvas.getBoundingClientRect();
  if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return null;
  return { x: (ev.clientX - r.left) / r.width * COLS, y: (ev.clientY - r.top) / r.height * ROWS };
}
function tryDeploy() {
  if (!G || !G.running || G.selected < 0 || !G.pointer) return;
  const c = CARDS[G.hands[0][G.selected]];
  if (G.mana[0] < c.cost) { hint('Not enough mana'); sfx('deny'); return; }
  if (!canDeploy(0, c, G.pointer.x, G.pointer.y)) { hint('Can\'t deploy there'); sfx('deny'); return; }
  playCard(0, G.selected, G.pointer.x, G.pointer.y); G.selected = -1;
}
let downAt = null;
handEl.addEventListener('pointerdown', ev => {
  const el = ev.target.closest('.card'); if (!el || !G || !G.running) return;
  ev.preventDefault();
  const i = +el.dataset.idx;
  G.wasSelected = G.selected === i; G.selected = i; G.dragging = true; G.dragMoved = false; downAt = [ev.clientX, ev.clientY];
});
window.addEventListener('pointermove', ev => {
  if (!G) return;
  if (G.dragging && downAt && Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 12) G.dragMoved = true;
  G.pointer = G.selected >= 0 ? toArena(ev) : null;
});
window.addEventListener('pointerup', ev => {
  if (!G || !G.dragging) return;
  G.dragging = false;
  if (G.dragMoved) { G.pointer = toArena(ev); if (G.pointer) tryDeploy(); }
  else if (G.wasSelected) G.selected = -1;
});
canvas.addEventListener('pointerdown', ev => {
  if (!G || G.selected < 0 || G.dragging) return;
  G.pointer = toArena(ev); tryDeploy();
});
window.addEventListener('keydown', ev => {
  if (!G || G.over) return;
  if (ev.key >= '1' && ev.key <= '4') G.selected = G.selected === +ev.key - 1 ? -1 : +ev.key - 1;
  else if (ev.key === 'Escape') G.selected = -1;
  else if (ev.key === 'p' || ev.key === 'P') togglePause();
  else if (ev.key === ' ' && G.selected >= 0 && G.pointer) tryDeploy();
});
function togglePause() {
  if (!G || G.over) return;
  G.paused = !G.paused; G.running = !G.paused;
  $('#pauseOv').classList.toggle('hidden', !G.paused);
}
function showMenu() {
  if (G) { G.running = false; G.over = true; }
  ['#result', '#pauseOv'].forEach(s => $(s).classList.add('hidden'));
  $('#trophyNum').textContent = trophies; $('#menu').classList.remove('hidden');
}
document.querySelectorAll('[data-diff]').forEach(b => b.addEventListener('click', () => { lastDiff = b.dataset.diff; newGame(lastDiff); }));
let lastDiff = 'normal';
$('#btnAgain').onclick = () => newGame(lastDiff);
$('#btnMenu').onclick = showMenu;
$('#btnPause').onclick = togglePause;
$('#btnResume').onclick = togglePause;
$('#btnQuit').onclick = showMenu;
const muteBtn = $('#btnMute');
muteBtn.classList.toggle('off', muted);
muteBtn.onclick = () => { muted = !muted; store.set('ll_muted', muted); muteBtn.classList.toggle('off', muted); };
window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.running) togglePause(); });

// ---------- menu ----------
function buildMenu() {
  $('#trophyNum').textContent = trophies;
  const dv = $('#deckView'); dv.innerHTML = '';
  DECK.forEach(k => {
    const c = CARDS[k], d = document.createElement('div');
    d.className = 'card'; d.style.setProperty('--c1', c.color); d.innerHTML = `<div class="cost">${c.cost}</div>`;
    d.appendChild(cardIcon(k));
    const nm = document.createElement('div'); nm.className = 'name'; nm.textContent = c.name; d.appendChild(nm);
    dv.appendChild(d);
  });
  const mc = $('#menuArt'), m = mc.getContext('2d'), W = mc.width, H = mc.height;
  for (let y = 0; y < H; y += 21) for (let x = 0; x < W; x += 21) { m.fillStyle = ((x + y) / 21) % 2 ? '#6fb94e' : '#66b046'; m.fillRect(x, y, 21, 21); }
  m.fillStyle = '#3fa4e6'; m.fillRect(196, 0, 28, H);
  m.fillStyle = '#a5743f'; m.fillRect(186, 60, 48, 50);
  sprite(m, 'brute', 0, 120, 92, 34); sprite(m, 'squire', 0, 64, 120, 22); sprite(m, 'bowmen', 0, 50, 60, 18);
  sprite(m, 'mage', 1, 360, 80, 24); sprite(m, 'imps', 1, 290, 120, 14); sprite(m, 'imps', 1, 312, 140, 14);
  sprite(m, 'drake', 1, 300, 50, 26, 0.4);
}

// ---------- loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (G && G.running) update(dt);
  render(); updateHUD();
  requestAnimationFrame(frame);
}
buildMenu(); resize(); showMenu();
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { resize(); });
requestAnimationFrame(frame);

// expose for debugging
window.LaneLords = { get state() { return G; }, newGame };
}
