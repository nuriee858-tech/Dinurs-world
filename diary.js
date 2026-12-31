// ---------- Drawings (all made with simple shapes) ----------
const svg = (body, box = '0 0 100 100') => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`)}`;
const star = (x, y, size, colour) => `<path transform="translate(${x} ${y}) scale(${size / 100})" fill="${colour}" d="M50 3l13 31 34 3-26 22 8 34-29-18-29 18 8-34L3 37l34-3z"/>`;
const petals = (x, y, size, colour) => `<g transform="translate(${x} ${y}) scale(${size / 100})" fill="${colour}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-27" rx="18" ry="29" transform="rotate(${a})"/>`).join('')}<circle r="12" fill="#f7d46b"/></g>`;
const duck = '<ellipse cx="62" cy="68" rx="34" ry="22" fill="#f9dc6b"/><circle cx="34" cy="55" r="25" fill="#fbe27a"/><path d="M26 62q10-6 20 0-10 10-20 0z" fill="#f29a45"/><path d="M20 50q5 4 10 0M40 50q5 4 10 0" stroke="#49364F" stroke-width="3" fill="none"/>';
const art = (body) => `url("${svg(body, '0 0 340 480')}")`;

// Each page: [name, background]
const papers = {
  lily: ['Pink lily', `${art(`<g opacity=".4">${petals(10, 250, 260, '#f08ca8')}</g>`)} center / 100% 100%, #fffdfb`],
  stars: ['Red stars', `${art([[8,8,42],[290,8,42],[8,430,42],[290,430,42],[56,14,16],[268,450,16]].map((p) => star(...p, '#5c0a14')).join(''))} center / 100% 100%, #faf7ea`],
  night: ['Starry night', `${art(`<path fill="#243b73" fill-rule="evenodd" d="M0 0h340v480H0zM22 45v390h296V45z"/><g fill="none" stroke="#8fb0e0" stroke-width="3"><path d="M20 22q40-25 70 0t70 0 70 0M15 460q60-30 120 0t180-5"/></g><circle cx="300" cy="24" r="17" fill="#f7d46b"/><circle cx="308" cy="18" r="15" fill="#243b73"/>${star(40,10,18,'#f7d46b')}${star(190,450,20,'#f7d46b')}`)} center / 100% 100%, #fffcf5`],
  duck: ['Sleepy duck', `${art(`<rect x="8" y="8" width="324" height="464" rx="22" fill="none" stroke="#fdebb0" stroke-width="16"/><g transform="translate(232 388)">${duck}</g>`)} center / 100% 100%, #fffef7`],
  roses: ['Rose garden', `${art(petals(38, 34, 52, '#ee9ab5') + petals(72, 20, 30, '#f6bccd') + petals(304, 448, 56, '#ee9ab5') + petals(268, 462, 30, '#f6bccd'))} center / 100% 100%, repeating-linear-gradient(90deg, rgba(242,175,197,.25) 0 20px, transparent 20px 40px), repeating-linear-gradient(rgba(242,175,197,.25) 0 20px, transparent 20px 40px), #fff7f8`],
  cloud: ['Cloud dreams', `${art(`<rect width="340" height="480" fill="none" stroke="#b9cbe0" stroke-width="30" stroke-linecap="round" stroke-dasharray="1 24"/>${star(18,18,28,'#f4dc6a')}${star(292,434,30,'#f4dc6a')}`)} center / 100% 100%, #f7f8f0`]
};

const stickerList = [
  svg('<path fill="#ee8fae" d="M50 45C20 5 0 30 10 55s30 5 40 0c10 5 30 25 40 0S80 5 50 45z"/><path fill="#d96f93" d="M45 55L30 92l14-8 6-28 6 28 14 8-15-37z"/>'),
  svg(star(0, 0, 100, '#f7d46b')),
  svg('<path fill="#d6455f" d="M50 90C-20 45 20-5 50 28 80-5 120 45 50 90z"/>'),
  svg(petals(50, 50, 90, '#6f86c9')),
  svg('<path fill="#B9A4E5" d="M48 50C20 0-5 25 12 48-5 70 25 100 48 55zM52 50C80 0 105 25 88 48c17 22-13 52-36 7z"/><path stroke="#49364F" stroke-width="4" d="M50 30v45"/>'),
  svg('<path fill="#2f4a85" d="M65 8a45 45 0 1 0 28 68A38 38 0 0 1 65 8z"/>'),
  svg('<path stroke="#5f8a45" stroke-width="5" fill="none" d="M30 65Q45 20 72 12Q62 40 70 62"/><circle cx="30" cy="72" r="18" fill="#a80f28"/><circle cx="70" cy="70" r="18" fill="#c4163a"/>'),
  svg(duck)
];

// ---------- Saving on this phone ----------
const database = new Promise((resolve, reject) => {
  const open = indexedDB.open('dinur-diary', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('entries', { keyPath: 'id' });
  open.onsuccess = () => resolve(open.result);
  open.onerror = () => reject(open.error);
});
async function store(mode, action) {
  const db = await database;
  return new Promise((resolve, reject) => {
    const job = db.transaction('entries', mode);
    const request = action(job.objectStore('entries'));
    job.oncomplete = () => resolve(request.result);
    job.onerror = job.onabort = () => reject(job.error);
  });
}
async function shrink(file, max, type) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = picture.width * scale;
  canvas.height = picture.height * scale;
  canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL(type, 0.8);
}
function make(tag, text, className) {
  const item = document.createElement(tag);
  item.textContent = text || '';
  if (className) item.className = className;
  return item;
}

// ---------- Today's page ----------
let paper = 'lily';
let placed = [];
let chosen = null;

function stickerImage(data) {
  const img = make('img', '', 'sticker');
  img.src = data.src;
  img.alt = 'Sticker';
  img.draggable = false;
  img.style.left = `${data.x}%`;
  img.style.top = `${data.y}px`;
  return img;
}

function addSticker(src) {
  const data = { src, x: 50, y: 240 };
  const img = stickerImage(data);
  placed.push(data);
  img.onpointerdown = (e) => {
    img.setPointerCapture(e.pointerId);
    document.querySelectorAll('.sticker').forEach((s) => s.classList.remove('on'));
    img.classList.add('on');
    chosen = { img, data };
    $('#unstick').hidden = false;
  };
  img.onpointermove = (e) => {
    if (!img.hasPointerCapture(e.pointerId)) return;
    const box = $('#page').getBoundingClientRect();
    data.x = Math.max(0, Math.min(100, (e.clientX - box.left) / box.width * 100));
    data.y = Math.max(0, Math.min(box.height, e.clientY - box.top));
    img.style.left = `${data.x}%`;
    img.style.top = `${data.y}px`;
  };
  $('#page').append(img);
}

$('#unstick').onclick = () => {
  placed = placed.filter((d) => d !== chosen.data);
  chosen.img.remove();
  $('#unstick').hidden = true;
};

function choosePaper(key) {
  paper = key;
  $('#page').style.background = papers[key][1];
  [...$('#papers').children].forEach((b) => b.classList.toggle('on', b.dataset.key === key));
}
Object.entries(papers).forEach(([key, [name, background]]) => {
  const button = make('button', name);
  button.dataset.key = key;
  button.style.background = background;
  if (key === 'night') button.style.color = '#fff';
  button.onclick = () => choosePaper(key);
  $('#papers').append(button);
});
stickerList.forEach((src) => {
  const button = make('button');
  const img = make('img');
  img.src = src;
  img.alt = 'Add sticker';
  button.append(img);
  button.onclick = () => addSticker(src);
  $('#stickers').append(button);
});

const setFont = () => { $('#text').style.fontFamily = `'${$('#font').value}', cursive`; };
$('#font').onchange = setFont;
$('#own').onchange = async () => {
  try { addSticker(await shrink($('#own').files[0], 300, 'image/png')); }
  catch { $('#status').textContent = 'Could not open that picture.'; }
  $('#own').value = '';
};
$('#photo').onchange = () => { $('#photoname').textContent = $('#photo').files[0] ? 'Photo added' : ''; };
$('#today').textContent = new Date().toLocaleDateString();
choosePaper(paper);
setFont();

// ---------- Saved pages ----------
async function showEntries() {
  const entries = await store('readonly', (s) => s.getAll());
  $('#entries').replaceChildren(...entries.reverse().map((entry) => {
    const card = make('article', '', 'card entry');
    const page = make('div', '', 'page');
    page.style.background = (papers[entry.paper] || papers.lily)[1];
    const words = make('div', entry.text, 'words');
    words.style.fontFamily = `'${entry.font || 'Nunito'}', cursive`;
    page.append(make('div', new Date(entry.id).toLocaleDateString(), 'date'), words, ...(entry.stickers || []).map(stickerImage));
    card.append(make('p', entry.mood), page);
    if (entry.photo) {
      const img = make('img', '', 'polaroid');
      img.src = entry.photo;
      img.alt = 'Diary photo';
      card.append(img);
    }
    const remove = make('button', 'Delete', 'plain');
    remove.onclick = async () => {
      if (!confirm('Delete this page forever?')) return;
      await store('readwrite', (s) => s.delete(entry.id));
      showEntries();
    };
    card.append(remove);
    return card;
  }));
}

$('#add').onclick = async () => {
  const text = $('#text').value.trim();
  const file = $('#photo').files[0];
  if (!text && !file && !placed.length) { $('#status').textContent = 'Add something to your page first.'; return; }
  $('#add').disabled = true;
  try {
    const entry = { id: Date.now(), mood: $('#mood').value, text, paper, font: $('#font').value, stickers: placed,
      photo: file ? await shrink(file, 900, 'image/jpeg') : '' };
    await store('readwrite', (s) => s.put(entry));
    $('#text').value = $('#photo').value = $('#photoname').textContent = '';
    document.querySelectorAll('#page .sticker').forEach((s) => s.remove());
    placed = [];
    $('#unstick').hidden = true;
    $('#status').textContent = 'Page saved';
    await showEntries();
  } catch {
    $('#status').textContent = 'Could not save. Try a smaller picture.';
  }
  $('#add').disabled = false;
};
showEntries().catch(() => { $('#status').textContent = 'Your browser blocked saving.'; });
