// Diary entries are saved on this phone, inside the browser's database
const database = new Promise((resolve, reject) => {
  const open = indexedDB.open('dinur-diary', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('entries', { keyPath: 'id' });
  open.onsuccess = () => resolve(open.result);
  open.onerror = () => reject(open.error);
});

// Runs one database action and waits until it is really finished
async function store(mode, action) {
  const db = await database;
  return new Promise((resolve, reject) => {
    const job = db.transaction('entries', mode);
    const request = action(job.objectStore('entries'));
    job.oncomplete = () => resolve(request.result);
    job.onerror = job.onabort = () => reject(job.error);
  });
}

// Makes a photo smaller so it does not fill the phone
async function shrink(file) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = picture.width * scale;
  canvas.height = picture.height * scale;
  canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

function make(tag, text) {
  const item = document.createElement(tag);
  item.textContent = text || '';
  return item;
}

async function showEntries() {
  const entries = await store('readonly', (s) => s.getAll());
  $('#entries').replaceChildren(...entries.reverse().map((entry) => {
    const card = make('article');
    card.className = 'card entry';
    card.append(make('strong', `${entry.mood} · ${new Date(entry.id).toLocaleString()}`), make('p', entry.text));
    if (entry.photo) {
      const img = make('img');
      img.src = entry.photo;
      img.alt = 'Diary picture';
      card.append(img);
    }
    const remove = make('button', 'Delete');
    remove.onclick = async () => {
      if (!confirm('Delete this entry forever?')) return;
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
  if (!text && !file) { $('#status').textContent = 'Write something or add a picture first.'; return; }
  $('#add').disabled = true;
  try {
    const entry = { id: Date.now(), mood: $('#mood').value, text, photo: file ? await shrink(file) : '' };
    await store('readwrite', (s) => s.put(entry));
    $('#text').value = '';
    $('#photo').value = '';
    $('#status').textContent = 'Entry saved';
    await showEntries();
  } catch {
    $('#status').textContent = 'Could not save. Try a different picture.';
  }
  $('#add').disabled = false;
};

showEntries().catch(() => { $('#status').textContent = 'Your browser blocked saving.'; });
