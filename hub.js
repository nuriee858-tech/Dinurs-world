// ---------- Play Zone home: banner, game tiles and game info ----------
const games = [
  { name: 'Ludo', icon: '⚅', text: 'You against Dinur, with four tokens each.', play: 'Play', card: $('.ludo'),
    about: ['Roll a 6 to bring a token out, then take all four around the board to the middle.', 'A 6, a capture or reaching home gives you another turn. You need the exact number to finish.', 'Stars are safe squares. Keep a token there when Dinur is close behind.'] },
  { name: 'Photo Booth', icon: '◉', text: 'Take a cute photo strip with filters and stickers.', play: 'Open', card: $('#camera').closest('.card'),
    about: ['Pick a layout and filter, open the camera, then tap Take photos.', 'After the photos, tap a sticker and drag it on your strip. Then save it.', 'Face a window so the light is soft on your face.'] },
  { name: 'Kitchen', icon: '♨', text: 'Cook something sweet and serve it to Dinur.', play: 'Cook', card: $('#cook'),
    about: ['Pick a dish, add the ingredients in the order shown, then tap to cook.', 'A wrong ingredient does not go in. There is no timer, so take your time.', 'Read the next ingredient under the dish if you get lost.'] },
  { name: 'Roblox', icon: '▣', text: 'Jump out to Roblox to play with friends.', play: 'Open Roblox', card: null,
    about: ['Tap Open Roblox. It opens outside this app and may ask you to sign in.', 'Roblox has its own rules and games. Dinur stays here waiting for you.', 'Never share your password with anyone.'] }
];
let current = 0;
let question = 0;
const hub = document.createElement('div');
hub.innerHTML = `<div class="banner"><div><h2 id="gname"></h2><p id="gtext"></p><button id="gplay"></button></div><img id="gface" alt="Dinur"></div>
  <div class="arrows"><button id="prev" aria-label="Previous game">‹</button><span id="dots"></span><button id="next" aria-label="Next game">›</button></div>
  <div class="tiles" id="tiles"></div>
  <div class="about"><button>How to play</button><button>Rules</button><button>Tip</button></div>
  <p id="answer"></p>`;
$('#play h1').after(hub);

function showGame(index) {
  current = (index + games.length) % games.length;
  const game = games[current];
  $('#gname').textContent = game.name;
  $('#gtext').textContent = game.text;
  $('#gplay').textContent = game.play;
  $('#gface').src = load('look') || 'dinur.png';
  $('#dots').textContent = games.map((g, i) => (i === current ? '●' : '○')).join('');
  [...$('#tiles').children].forEach((t, i) => t.classList.toggle('on', i === current));
  games.forEach((g) => { if (g.card) g.card.hidden = true; });
  stopCamera();
  ask(0);
}
function ask(index) {
  question = index;
  $('#answer').textContent = games[current].about[question];
  document.querySelectorAll('.about button').forEach((b, i) => b.classList.toggle('on', i === question));
}
games.forEach((game, i) => {
  const tile = document.createElement('button');
  const icon = document.createElement('b');
  icon.textContent = game.icon;
  tile.append(icon, game.name);
  tile.onclick = () => showGame(i);
  $('#tiles').append(tile);
});
document.querySelectorAll('.about button').forEach((b, i) => { b.onclick = () => ask(i); });
$('#prev').onclick = () => showGame(current - 1);
$('#next').onclick = () => showGame(current + 1);
$('#gplay').onclick = () => {
  const { card } = games[current];
  if (!card) { window.open('https://www.roblox.com/home', '_blank', 'noopener'); return; }
  card.hidden = false;
  $('#ludoface').src = load('look') || 'dinur.png';
  card.scrollIntoView({ behavior: 'smooth' });
};
document.querySelector('nav [data-room="play"]').addEventListener('click', () => showGame(current));
showGame(0);
