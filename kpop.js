// Name and debut year. To add more, copy the pattern: ['Name', year],
const artists = [
  ['BLACKPINK',2016],['BTS',2013],['TWICE',2015],['EXO',2012],['SEVENTEEN',2015],['Stray Kids',2018],['NewJeans',2022],['aespa',2020],['IVE',2021],['LE SSERAFIM',2022],
  ['Red Velvet',2014],['Girls\' Generation',2007],['BIGBANG',2006],['2NE1',2009],['SHINee',2008],['Super Junior',2005],['TVXQ',2003],['Wonder Girls',2007],['2PM',2008],['f(x)',2009],
  ['SISTAR',2010],['Apink',2011],['GOT7',2014],['MAMAMOO',2014],['MONSTA X',2015],['NCT',2016],['i-dle',2018],['ATEEZ',2018],['ITZY',2019],['TXT',2019],
  ['ENHYPEN',2020],['TREASURE',2020],['NMIXX',2022],['Kep1er',2022],['BOYNEXTDOOR',2023],['ZEROBASEONE',2023],['RIIZE',2023],['BABYMONSTER',2023],['ILLIT',2024],['TWS',2024],['MEOVV',2024],
  ['BoA',2000],['PSY',2001],['Rain',2002],['IU',2008],['HyunA',2010],['Sunmi',2013],['Taeyeon',2015],['Chungha',2017],['Jennie',2018],['Rosé',2021],['Lisa',2021],['Jisoo',2023],['Jung Kook',2023]
];

const readList = (key) => { try { return JSON.parse(load(key) || '[]'); } catch { return []; } };
let favourites = readList('favs');
let mine = readList('myArtists');
let onlyFavourites = false;

function showArtists() {
  const wanted = $('#search').value.trim().toLowerCase();
  const all = [...artists, ...mine.map((name) => [name, ''])]
    .filter(([name]) => name.toLowerCase().includes(wanted) && (!onlyFavourites || favourites.includes(name)))
    .sort((a, b) => a[0].localeCompare(b[0]));
  $('#list').replaceChildren(...all.map(([name, year]) => {
    const row = document.createElement('div');
    row.className = 'artist';
    const label = document.createElement('span');
    label.textContent = year ? `${name} · ${year}` : `${name} · added by you`;
    const heart = document.createElement('button');
    const on = favourites.includes(name);
    heart.textContent = on ? '♥' : '♡';
    heart.className = on ? 'on' : '';
    heart.setAttribute('aria-label', `Favourite ${name}`);
    heart.onclick = () => {
      favourites = on ? favourites.filter((n) => n !== name) : [...favourites, name];
      save('favs', JSON.stringify(favourites));
      showArtists();
    };
    const songs = youtube(`${name} official MV`, 'Songs');
    row.append(label, songs, heart);
    return row;
  }));
  if (!all.length) $('#list').textContent = 'Nothing found.';
}

$('#search').oninput = showArtists;
$('#onlyfav').onclick = () => {
  onlyFavourites = !onlyFavourites;
  $('#onlyfav').textContent = onlyFavourites ? 'Show everyone' : 'Show favourites';
  showArtists();
};
$('#addname').onclick = () => {
  const name = $('#newname').value.trim();
  const exists = [...artists.map((a) => a[0]), ...mine].some((n) => n.toLowerCase() === name.toLowerCase());
  if (!name || exists) { $('#kstatus').textContent = name ? 'Already in the list.' : 'Type a name first.'; return; }
  mine.push(name);
  $('#kstatus').textContent = save('myArtists', JSON.stringify(mine)) ? 'Added' : 'Your browser blocked saving.';
  $('#newname').value = '';
  showArtists();
};

// My Jennie photo, saved only on this phone
function showPhoto(src) { $('#jphoto').src = src; $('#jphoto').hidden = !src; }
$('#jfile').onchange = async () => {
  try {
    const data = await shrink($('#jfile').files[0], 800, 'image/jpeg');
    showPhoto(data);
    if (!save('jennie', data)) $('#kstatus').textContent = 'Photo could not be saved.';
  } catch { $('#kstatus').textContent = 'Could not open that picture.'; }
};

// Switch the colours when this room opens or closes
document.querySelectorAll('nav button').forEach((button) => {
  button.addEventListener('click', () => document.body.classList.toggle('kpop', button.dataset.room === 'kpop'));
});
showPhoto(load('jennie'));
showArtists();

// ---------- Songs: each one opens a YouTube search ----------
function youtube(search, text) {
  const link = document.createElement('a');
  link.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(search)}`;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = text;
  return link;
}
// Add songs here: ['Artist', 'Song'],
[['Jennie','SOLO'],['Jennie','Mantra'],['Jennie','like JENNIE'],['Jennie','ExtraL'],['BLACKPINK','DDU-DU DDU-DU'],['BLACKPINK','How You Like That'],['BLACKPINK','Pink Venom'],['BLACKPINK','Shut Down'],['BTS','Dynamite'],['TWICE','What is Love?'],['NewJeans','Ditto'],['aespa','Supernova']]
  .forEach(([artist, song]) => $('#songs').append(youtube(`${artist} ${song} official`, `▶ ${song} · ${artist}`)));
showArtists(); // redraw the list so it gets the song links

// ---------- Photocards, saved only on this phone ----------
const cardBox = new Promise((resolve, reject) => {
  const open = indexedDB.open('dinur-cards', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('cards', { keyPath: 'id' });
  open.onsuccess = () => resolve(open.result);
  open.onerror = () => reject(open.error);
});
async function cardStore(mode, action) {
  const db = await cardBox;
  return new Promise((resolve, reject) => {
    const job = db.transaction('cards', mode);
    const request = action(job.objectStore('cards'));
    job.oncomplete = () => resolve(request.result);
    job.onerror = job.onabort = () => reject(job.error);
  });
}
async function showCards() {
  const cards = await cardStore('readonly', (s) => s.getAll());
  $('#cards').replaceChildren(...cards.map((card) => {
    const item = document.createElement('div');
    item.className = 'photocard';
    const img = document.createElement('img');
    img.src = card.photo;
    img.alt = card.name || 'Photocard';
    const back = document.createElement('div');
    back.className = 'back';
    const title = document.createElement('strong');
    title.textContent = card.name || 'My card';
    const remove = document.createElement('button');
    remove.textContent = 'Delete';
    remove.onclick = async () => {
      if (!confirm('Delete this photocard?')) return;
      await cardStore('readwrite', (s) => s.delete(card.id));
      showCards();
    };
    back.append(title, remove);
    item.append(img, back);
    item.onclick = () => item.classList.toggle('flipped');
    return item;
  }));
}
$('#cardfile').onchange = async () => {
  try {
    const photo = await shrink($('#cardfile').files[0], 800, 'image/jpeg');
    await cardStore('readwrite', (s) => s.put({ id: Date.now(), name: $('#cardname').value.trim(), photo }));
    $('#cardname').value = $('#cardfile').value = '';
    $('#cardstatus').textContent = 'Card added. Tap it to flip.';
    await showCards();
  } catch { $('#cardstatus').textContent = 'Could not save that picture.'; }
};
showCards().catch(() => { $('#cardstatus').textContent = 'Your browser blocked saving.'; });
