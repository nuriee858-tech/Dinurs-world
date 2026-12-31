// ---------- Ludo: you (pink) against Dinur (lavender) ----------
// The 52 squares around the board, as [column, row] on a 15 x 15 grid
const track = '1,6 2,6 3,6 4,6 5,6 6,5 6,4 6,3 6,2 6,1 6,0 7,0 8,0 8,1 8,2 8,3 8,4 8,5 9,6 10,6 11,6 12,6 13,6 14,6 14,7 14,8 13,8 12,8 11,8 10,8 9,8 8,9 8,10 8,11 8,12 8,13 8,14 7,14 6,14 6,13 6,12 6,11 6,10 6,9 5,8 4,8 3,8 2,8 1,8 0,8 0,7 0,6'.split(' ').map((p) => p.split(',').map(Number));
const safe = [0, 8, 13, 21, 26, 34, 39, 47];
const players = [
  { colour: '#e8769b', start: 39, lane: [13, 12, 11, 10, 9].map((r) => [7, r]), yard: [0, 9] },
  { colour: '#9a7fd6', start: 13, lane: [1, 2, 3, 4, 5].map((r) => [7, r]), yard: [9, 0] }
];
// A token's step: -1 = at home, 0 to 50 = on the track, 51 to 55 = last lane, 56 = finished
let game;
let busy = false;
const fresh = () => ({ steps: [[-1, -1, -1, -1], [-1, -1, -1, -1]], turn: 0, roll: 0, sixes: 0, over: false });
try { game = JSON.parse(load('ludo')) || fresh(); } catch { game = fresh(); }

const board = $('#ludoboard');
board.width = board.height = 600;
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
  const box = (x, y, w, h, colour) => { c.fillStyle = colour; c.fillRect(x * 40, y * 40, w * 40, h * 40); c.strokeStyle = '#49364F55'; c.strokeRect(x * 40, y * 40, w * 40, h * 40); };
  box(0, 0, 15, 15, '#FFF5E9');
  box(0, 0, 6, 6, '#B7CE9B'); box(9, 9, 6, 6, '#B7CE9B');
  players.forEach((player) => {
    const [x, y] = player.yard;
    box(x, y, 6, 6, player.colour); box(x + 0.7, y + 0.7, 4.6, 4.6, '#FFF5E9');
    player.lane.forEach(([lx, ly]) => box(lx, ly, 1, 1, player.colour));
  });
  track.forEach(([x, y], i) => {
    const owner = players.find((p) => p.start === i);
    box(x, y, 1, 1, owner ? owner.colour : safe.includes(i) ? '#F2AFC5' : '#fffdf9');
    if (safe.includes(i)) { c.fillStyle = '#49364F'; c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText('★', x * 40 + 20, y * 40 + 28); }
  });
  box(6, 6, 3, 3, '#B9A4E5');
  const canMove = game.turn === 0 && game.roll ? movable(0) : [];
  const seen = {};
  players.forEach((player, p) => game.steps[p].forEach((step, i) => {
    let [x, y] = spot(p, i);
    if (step >= 0 && step < 56) { const key = `${x},${y}`; const n = seen[key] = (seen[key] || 0) + 1; x += (n - 1) * 0.16; y -= (n - 1) * 0.12; }
    c.beginPath();
    c.arc(x * 40 + 20, y * 40 + 20, step === 56 ? 9 : 16, 0, Math.PI * 2);
    c.fillStyle = player.colour; c.fill();
    c.lineWidth = p === 0 && canMove.includes(i) ? 6 : 3;
    c.strokeStyle = p === 0 && canMove.includes(i) ? '#49364F' : '#fff'; c.stroke();
    c.lineWidth = 1;
  }));
}

// Which opponent tokens would be sent home by this move?
function victims(p, i) {
  const s = game.steps[p][i];
  const next = s < 0 ? 0 : s + game.roll;
  if (next > 50 || safe.includes(squareOf(p, next))) return [];
  return [0, 1, 2, 3].filter((j) => { const o = game.steps[1 - p][j]; return o >= 0 && o <= 50 && squareOf(1 - p, o) === squareOf(p, next); });
}

function refresh() {
  save('ludo', JSON.stringify(game));
  $('#dice').disabled = busy || game.over || game.turn !== 0 || game.roll > 0;
  $('#dice').textContent = game.roll ? `${game.turn ? 'Dinur' : 'You'} rolled ${game.roll}` : 'Roll';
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
  const hit = victims(p, i);
  const s = game.steps[p][i];
  game.steps[p][i] = s < 0 ? 0 : s + game.roll;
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

function rollDice() {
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
  const choices = rollDice();
  if (!choices.length) return;
  if (new Set(choices.map((i) => game.steps[0][i])).size === 1) { busy = true; setTimeout(() => move(0, choices[0]), 600); }
  else say(pick(['Tap the pink token you want to move.', 'Good roll! Which one will you move?']));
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
    const choices = rollDice();
    if (!choices.length) return;
    const score = (i) => { const s = game.steps[1][i]; return (victims(1, i).length ? -1000 : 0) + (s < 0 ? 200 : 0) + (s + game.roll === 56 ? 300 : 0) + s; };
    const best = [...choices].sort((a, b) => score(b) - score(a))[0];
    setTimeout(() => move(1, best), 900);
    say(pick(['My turn now.', 'Hmm, this one I think.', 'You are doing great.', 'I am having so much fun.']));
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
