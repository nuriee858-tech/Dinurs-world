// Small helper: find one thing on the page
const $ = (selector) => document.querySelector(selector);

// Saving on this phone (safe even if the browser blocks storage)
function load(key) { try { return localStorage.getItem(key) || ''; } catch { return ''; } }
function save(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; } }

// ---------- Greeting ----------
function greet() {
  const hour = new Date().getHours();
  const part = hour < 5 ? 'Still awake' : hour < 12 ? 'Good morning'
             : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = load('name');
  $('#greeting').textContent = name ? `${part}, ${name}` : part;
  $('#subline').textContent = name ? 'Your little world is ready.'
                                   : 'Tell me your name in Settings.';
}

// ---------- Dinur ----------
const lines = [
  'I saved you the softest spot.',
  'Have you had some water today?',
  'Tell me one good thing, even a tiny one.',
  'It is nice to see you.',
  'Go gently. You do not have to do it all at once.'
];
let next = 0;
$('#dinur').onclick = () => {
  $('#bubble').textContent = lines[next++ % lines.length];
  $('#dinur').classList.remove('happy');
  void $('#dinur').offsetWidth; // restarts the hop
  $('#dinur').classList.add('happy');
};

// ---------- Moving between rooms ----------
document.querySelectorAll('nav button').forEach((button) => {
  button.onclick = () => {
    document.querySelectorAll('section').forEach((s) => s.hidden = s.id !== button.dataset.room);
    document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('active', b === button));
    $('#saved').textContent = '';
  };
});

// ---------- Settings ----------
function setDark(on) {
  document.documentElement.classList.toggle('dark', on);
  $('#dark').checked = on;
}
$('#dark').onchange = (e) => { setDark(e.target.checked); save('dark', e.target.checked ? 'yes' : 'no'); };
$('#name').value = load('name');
$('#save').onclick = () => {
  const ok = save('name', $('#name').value.trim());
  $('#saved').textContent = ok ? 'Name saved' : 'Your browser blocked saving.';
  greet();
};

setDark(load('dark') === 'yes');
greet();

// ---------- Installable app ----------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
