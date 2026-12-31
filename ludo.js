// ---------- Ludo: you (pink) against Dinur (lavender) ----------
// The 52 squares around the board, as [column, row] on a 15 x 15 grid
const track = '1,6 2,6 3,6 4,6 5,6 6,5 6,4 6,3 6,2 6,1 6,0 7,0 8,0 8,1 8,2 8,3 8,4 8,5 9,6 10,6 11,6 12,6 13,6 14,6 14,7 14,8 13,8 12,8 11,8 10,8 9,8 8,9 8,10 8,11 8,12 8,13 8,14 7,14 6,14 6,13 6,12 6,11 6,10 6,9 5,8 4,8 3,8 2,8 1,8 0,8 0,7 0,6'.split(' ').map((p) => p.split(',').map(Number));
const safe = [0, 8, 13, 21, 26, 34, 39, 47];
const players = [
  { name: 'Diya', colour: '#e0346f', start: 39, lane: [13, 12, 11, 10, 9].map((r) => [7, r]), yard: [0, 9] },
  { name: 'Dinur', colour: '#6a3fc0', start: 13, lane: [1, 2, 3, 4, 5].map((r) => [7, r]), yard: [9, 0] }
];
// A token's step: -1 = at home, 0 to 50 = on the track, 51 to 55 = last lane, 56 = finished
let game;
let busy = false;
const fresh = () => ({ steps: [[-1, -1, -1, -1], [-1, -1, -1, -1]], turn: 0, roll: 0, sixes: 0, over: false });
try { game = JSON.parse(load('ludo')) || fresh(); } catch { game = fresh(); }

const board = $('#ludoboard');
board.width = board.height = 1200; // sharp on phone screens
const say = (text) => { $('#ludotalk').textContent = text; };
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const squareOf = (p, step) => (players[p].start + step) % 52;
const movable = (p) => [0, 1, 2, 3].filter((i) => {
  const s = game.steps[p][i];
  return s < 0 ? game.roll === 6 : s + game.roll <= 56;
});

function spot(p, i) {
  const s = game.steps[p][i];
  const [yx, yy] = players[p].yard;
  if (s < 0) return [yx + 1.5 + (i % 2) * 2, yy + 1.5 + Math.floor(i / 2) * 2];
  if (s === 56) return [6.6 + i * 0.27, p ? 6.4 : 7.6];
  const [x, y] = s > 50 ? players[p].lane[s - 51] : track[squareOf(p, s)];
  return [x, y];
}

function draw() {
  const c = board.getContext('2d');
  c.setTransform(2, 0, 0, 2, 0, 0);
  const box = (x, y, w, h, colour) => { c.fillStyle = colour; c.fillRect(x * 40, y * 40, w * 40, h * 40); c.strokeStyle = '#49364F99'; c.strokeRect(x * 40, y * 40, w * 40, h * 40); };
  box(0, 0, 15, 15, '#FFF5E9');
  box(0, 0, 6, 6, '#eef3e4'); box(9, 9, 6, 6, '#eef3e4');
  players.forEach((player) => {
    const [x, y] = player.yard;
    box(x, y, 6, 6, player.colour); box(x + 0.7, y + 0.7, 4.6, 4.6, '#FFF5E9');
    c.fillStyle = player.colour; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText(player.name.toUpperCase(), (x + 3) * 40, (y + 3) * 40 + 10);
    player.lane.forEach(([lx, ly]) => box(lx, ly, 1, 1, player.colour));
  });
  track.forEach(([x, y], i) => {
    const owner = players.find((p) => p.start === i);
    box(x, y, 1, 1, owner ? owner.colour : safe.includes(i) ? '#F2AFC5' : '#fffdf9');
    if (safe.includes(i)) { c.fillStyle = '#49364F'; c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText('★', x * 40 + 20, y * 40 + 28); }
  });
  [1, 2, 3, 4, 5, 9, 10, 11, 12, 13].forEach((x) => box(x, 7, 1, 1, '#eef3e4'));
  box(6, 6, 3, 3, '#B9A4E5');
  c.fillStyle = '#fff'; c.font = 'bold 24px sans-serif'; c.textAlign = 'center'; c.fillText('HOME', 300, 309);
  const canMove = game.turn === 0 && game.roll ? movable(0) : [];
  const seen = {};
  players.forEach((player, p) => game.steps[p].forEach((step, i) => {
    let [x, y] = spot(p, i);
    if (step >= 0 && step < 56) { const key = `${x},${y}`; const n = seen[key] = (seen[key] || 0) + 1; x += (n - 1) * 0.16; y -= (n - 1) * 0.12; }
    const glow = p === game.turn && game.roll && !busy && movable(p).includes(i);
    const small = step === 56 ? 0.55 : 1;
    c.save();
    c.translate(x * 40 + 20, y * 40 + 20);
    c.scale(small, small);
    if (glow) { c.beginPath(); c.arc(0, 0, 23, 0, Math.PI * 2); c.fillStyle = '#ffd23f'; c.fill(); }
    c.fillStyle = player.colour; c.strokeStyle = '#fff'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-14, 16); c.quadraticCurveTo(0, -18, 14, 16); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -8, 10, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillText(i + 1, 0, 12);
    c.restore();
  }));
}

// Which opponent tokens would be sent home by this move?
function victims(p, i) {
  const s = game.steps[p][i];
  const next = s < 0 ? 0 : s + game.roll;
  if (next > 50 || safe.includes(squareOf(p, next))) return [];
  return [0, 1, 2, 3].filter((j) => { const o = game.steps[1 - p][j]; return o >= 0 && o <= 50 && squareOf(1 - p, o) === squareOf(p, next); });
}

const dots = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
let face = 6;
function showDice(n) {
  face = n;
  $('#dice').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<i class="${dots[n].includes(k) ? 'on' : ''}"></i>`).join('');
}

function refresh() {
  save('ludo', JSON.stringify(game));
  $('#dice').disabled = busy || game.over || game.turn !== 0 || game.roll > 0;
  showDice(game.roll || face);
  $('#turn').textContent = game.over ? 'Game over' : game.turn ? "Dinur's turn (purple)" : "Diya's turn (pink)";
  $('#turn').style.background = players[game.turn].colour;
  $('#dicehint').textContent = game.roll ? `${players[game.turn].name} rolled ${game.roll}` : game.turn ? 'Wait for Dinur' : 'Tap the dice';
  draw();
}

function endTurn(again) {
  game.roll = 0;
  if (!again) { game.turn = 1 - game.turn; game.sixes = 0; }
  busy = false;
  refresh();
  if (game.turn === 1 && !game.over) dinurTurn();
}

function move(p, i) {
  busy = true;
  const hit = victims(p, i);
  const from = game.steps[p][i];
  const to = from < 0 ? 0 : from + game.roll;
  const walk = () => {
    if (game.steps[p][i] >= 0 && game.steps[p][i] < to) { game.steps[p][i]++; draw(); setTimeout(walk, 170); }
    else arrive(p, i, hit, to);
  };
  walk();
}

function arrive(p, i, hit, to) {
  game.steps[p][i] = to;
  hit.forEach((j) => { game.steps[1 - p][j] = -1; });
  if (hit.length) say(p ? 'Oh no, sorry! I had no other move.' : 'You got me! That was clever.');
  else if (game.steps[p][i] === 56) say(p ? 'One of mine is home!' : 'Yay, one of yours is home!');
  if (game.steps[p].every((v) => v === 56)) {
    game.over = true; busy = false; game.roll = 0; refresh();
    say(p ? 'I won this one, but you played so well. Again?' : 'You won! I am so proud of you.');
    return;
  }
  endTurn(game.roll === 6 || hit.length > 0 || game.steps[p][i] === 56);
}

function rollDice(after) {
  busy = true;
  let spins = 8;
  $('#dice').disabled = true;
  const spin = () => {
    if (spins--) { showDice(1 + Math.floor(Math.random() * 6)); setTimeout(spin, 70); return; }
    const choices = settle();
    if (choices.length) after(choices);
  };
  spin();
}

function settle() {
  busy = false;
  game.roll = 1 + Math.floor(Math.random() * 6); // fair dice for both
  game.sixes = game.roll === 6 ? game.sixes + 1 : 0;
  refresh();
  if (game.sixes === 3) { say('Three sixes in a row, so the turn passes.'); busy = true; setTimeout(() => endTurn(false), 900); return []; }
  const choices = movable(game.turn);
  if (!choices.length) { busy = true; say(game.turn ? 'No move for me. Your turn!' : 'No move this time, it is okay.'); setTimeout(() => endTurn(false), 1100); }
  return choices;
}

$('#dice').onclick = () => {
  if (busy || game.turn || game.roll || game.over) return;
  rollDice((choices) => {
    if (new Set(choices.map((i) => game.steps[0][i])).size === 1) { busy = true; setTimeout(() => move(0, choices[0]), 500); }
    else say('Tap a glowing pink token.');
  });
};

board.onclick = (e) => {
  if (busy || game.turn || !game.roll) return;
  const r = board.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * 15 - 0.5, y = (e.clientY - r.top) / r.height * 15 - 0.5;
  const near = movable(0).map((i) => { const [tx, ty] = spot(0, i); return [Math.hypot(tx - x, ty - y), i]; }).sort((a, b) => a[0] - b[0])[0];
  if (near && near[0] < 1.3) move(0, near[1]);
};

// Dinur is kind: she only sends you home when there is no other move
function dinurTurn() {
  busy = true; refresh();
  setTimeout(() => {
    if (game.turn !== 1 || game.over) return;
    rollDice((choices) => {
      busy = true;
      const score = (i) => { const v = game.steps[1][i]; return (victims(1, i).length ? -1000 : 0) + (v < 0 ? 200 : 0) + (v + game.roll === 56 ? 300 : 0) + v; };
      const best = [...choices].sort((x, y) => score(y) - score(x))[0];
      say(pick(['My turn now.', 'This one, I think.', 'You are doing great, Diya.', 'I am having so much fun.']));
      setTimeout(() => move(1, best), 900);
    });
  }, 900);
}

$('#newgame').onclick = () => {
  if (busy && !game.over) return;
  if (!game.over && !confirm('Start a new game?')) return;
  game = fresh(); say("New game! You go first."); refresh();
};
$('#ludoface').src = load('look') || 'dinur.png';
game.roll = 0;
refresh();
if (game.turn === 1 && !game.over) dinurTurn();
