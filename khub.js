// ---------- K-pop home: group icons, lightsticks and tabs ----------
// Icons and lightsticks are original drawings in each fan theme's colours
const shapes = {
  heart: 'M50 92C-20 45 20-5 50 28 80-5 120 45 50 92z',
  orb: 'M50 5a45 45 0 1 1-.1 0z',
  star: 'M50 3l13 31 34 3-26 22 8 34-29-18-29 18 8-34L3 37l34-3z',
  gem: 'M50 3l42 30-42 64L8 33z',
  flower: 'M50 5q22 3 18 28 28-4 27 18t-27 18q4 28-18 28T32 69Q4 73 5 51t27-18Q28 8 50 5z'
};
const groups = [
  { name: 'Jennie', fact: ['Solo debut','2018'], tag: 'J', colour: '#c01840', shape: 'heart', text: 'Solo artist and BLACKPINK member. Born 16 January 1996.', songs: ['SOLO', 'Mantra', 'like JENNIE', 'ExtraL', 'You & Me'] },
  { name: 'BLACKPINK', fact: ['Fans','BLINK'], tag: 'BP', colour: '#e8689a', shape: 'gem', text: 'Debuted in 2016. Fans are called BLINK.', songs: ['DDU-DU DDU-DU', 'How You Like That', 'Pink Venom', 'Shut Down'] },
  { name: 'BTS', fact: ['Fans','ARMY'], tag: 'BTS', colour: '#7b4fd0', shape: 'orb', text: 'Debuted in 2013. Fans are called ARMY.', songs: ['Spring Day', 'DNA', 'Dynamite', 'Butter'] },
  { name: 'KATSEYE', fact: ['Fans','EYEKONS'], tag: 'KE', colour: '#3f8fb8', shape: 'star', text: 'Global girl group that debuted in 2024. Fans are called EYEKONS.', songs: ['Debut', 'Touch', 'Gnarly', 'Gabriela'] },
  { name: 'TWICE', fact: ['Fans','ONCE'], tag: 'TW', colour: '#f07f5f', shape: 'flower', text: 'Debuted in 2015. Fans are called ONCE.', songs: ['TT', 'What is Love?', 'Fancy', 'Feel Special'] },
  { name: 'BABYMONSTER', fact: ['Fans','MONSTIEZ'], tag: 'BM', colour: '#8e1230', shape: 'star', text: 'Girl group from YG. Fans are called MONSTIEZ.', songs: ['SHEESH', 'BATTER UP', 'DRIP', 'FOREVER'] }
];
const cardOf = (id) => $(id).closest('.card');
const tabs = {
  'My picks': [],
  Photocards: [cardOf('#cards')],
  'Bias board': [cardOf('#bias')],
  Countdown: [cardOf('#count'), cardOf('#daily')],
  'All artists': [cardOf('#list')]
};
let picked = groups[0];
let tab = 'My picks';

const khubBox = document.createElement('div');
khubBox.innerHTML = '<div class="ktabs" id="ktabs"></div><div id="picks"><div class="icons" id="icons"></div><div class="card" id="group"></div></div>';
$('#kpop h1').after(khubBox);
cardOf('#songs').hidden = true;

function lightstick(group) {
  $('#lightname').textContent = group.name;
  $('#stick').style.setProperty('--glow', group.colour);
  $('#stick i').innerHTML = `<svg viewBox="0 0 100 100"><path d="${shapes[group.shape]}" fill="${group.colour}" stroke="#fff" stroke-width="3"/><circle cx="38" cy="36" r="7" fill="#fff" opacity=".8"/></svg>`;
  $('#light').hidden = false;
}

function show() {
  [...$('#ktabs').children].forEach((b) => b.classList.toggle('on', b.textContent === tab));
  [...$('#icons').children].forEach((b, i) => b.classList.toggle('on', groups[i] === picked));
  $('#picks').hidden = tab !== 'My picks';
  Object.entries(tabs).forEach(([name, cards]) => cards.forEach((c) => { c.hidden = name !== tab; }));
  $('.jennie').hidden = true; // her photo now shows in the magazine page
  drawMagazine();
}

// Your own photos, three spaces for each group
const photoOf = (slot) => load(`pic-${picked.name}-${slot}`) || (picked.name === 'Jennie' && slot === 0 ? load('jennie') : '');
let songNo = 0;
function el(tag, className, text) {
  const item = document.createElement(tag);
  item.className = className || '';
  item.textContent = text || '';
  return item;
}
function slot(number, className) {
  const label = el('label', `slot ${className}`);
  const src = photoOf(number);
  if (src) { const img = el('img'); img.src = src; img.alt = `${picked.name} photo`; label.append(img); }
  else label.append(el('span', '', '+ Add photo'));
  const input = el('input');
  input.type = 'file'; input.accept = 'image/*'; input.hidden = true;
  input.onchange = async () => {
    try {
      const data = await shrink(input.files[0], 600, 'image/jpeg');
      if (!save(`pic-${picked.name}-${number}`, data)) throw new Error('full');
      drawMagazine();
    } catch { label.append(el('small', '', 'Could not save')); }
  };
  label.append(input);
  return label;
}
function button(className, text, action) {
  const b = el('button', className, text);
  b.onclick = action;
  return b;
}
function drawMagazine() {
  const liked = favourites.includes(picked.name);
  const hero = el('div', 'hero');
  const big = el('div', 'big');
  big.append(el('span', '', picked.name), el('span', '', picked.name));
  if (picked.name.length > 7) big.classList.add('long');
  const pill = el('div', 'pill');
  const heart = button('heart', liked ? '♥' : '♡', () => {
    favourites = liked ? favourites.filter((n) => n !== picked.name) : [...favourites, picked.name];
    save('favs', JSON.stringify(favourites));
    showArtists();
    drawMagazine();
  });
  heart.setAttribute('aria-label', 'Favourite');
  pill.append(heart, el('p', '', picked.text));
  hero.append(big, pill, el('i', 'script', 'bias'));
  hero.insertAdjacentHTML('beforeend', '<svg class="doodle flower" viewBox="0 0 100 100"><path d="M50 40c-15-40 30-35 10-3 40-15 35 30 3 13 15 40-30 35-13 8-40 15-35-33 0-18z"/><circle cx="50" cy="50" r="6"/></svg><svg class="doodle swirl" viewBox="0 0 100 100"><path d="M10 15c80-20 90 10 10 18s70-14 60 8-70 8-35 25 25 8-5 30"/></svg>');

  const feature = el('div', 'feature');
  const row = el('div', 'row');
  row.append(button('red', 'Lightstick', () => lightstick(picked)),
    button('outline', 'Next group', () => { picked = groups[(groups.indexOf(picked) + 1) % groups.length]; songNo = 0; show(); }));
  feature.append(slot(0, 'main'), el('p', 'hint', 'Tap a picture space to add your own photo'), row);

  const duo = el('div', 'duo');
  duo.append(slot(1, ''), slot(2, 'tilt'));
  const list = el('div', 'songlist');
  list.append(el('h2', '', 'Songs'), ...picked.songs.map((s, i) => button(i === songNo ? 'on' : '', s, () => { songNo = i; drawMagazine(); })));

  const facts = el('div', 'facts');
  [['Debut', debut[picked.name]], picked.fact, ['Light', picked.shape]].forEach(([title, value]) => {
    const box = el('div');
    box.append(el('small', '', title), el('strong', '', value));
    facts.append(box);
  });

  const player = el('div', 'player');
  const song = picked.songs[songNo];
  const go = youtube(`${picked.name} ${song} official`, '▶');
  go.setAttribute('aria-label', `Open ${song} on YouTube`);
  const now = el('div');
  now.append(el('strong', '', song), el('small', '', 'Opens on YouTube'));
  const step = (n) => { songNo = (songNo + n + picked.songs.length) % picked.songs.length; drawMagazine(); };
  player.append(button('', '‹', () => step(-1)), now, button('', '›', () => step(1)), go);

  $('#group').replaceChildren(hero, feature, duo, list, facts, player);
}
const debut = { Jennie: 2016, BLACKPINK: 2016, BTS: 2013, KATSEYE: 2024, TWICE: 2015, BABYMONSTER: 2023 };

Object.keys(tabs).forEach((name) => {
  const button = document.createElement('button');
  button.textContent = name;
  button.onclick = () => { tab = name; show(); };
  $('#ktabs').append(button);
});
groups.forEach((group) => {
  const button = document.createElement('button');
  const icon = document.createElement('b');
  icon.textContent = group.tag;
  icon.style.background = `radial-gradient(circle at 30% 25%, #fff8, transparent 40%), ${group.colour}`;
  button.append(icon, group.name);
  button.onclick = () => { picked = group; songNo = 0; show(); };
  $('#icons').append(button);
});
$('#group').className = 'mag';
$('#lightopen').onclick = () => lightstick(picked);
show();
