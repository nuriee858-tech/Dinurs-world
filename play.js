// ---------- Photo Booth ----------
// shots, columns, background, text colour, default caption, decorations [sticker, x, y, size] (x, y from 0 to 1)
const make3 = (shots, back, ink, text, deco = [], cols = 1) => ({ shots, back, ink, text, deco, cols });
const layouts = {
  classic: make3(4, '#f7f7f5', '#49364F', "Dinur's World"),
  noir: make3(4, '#111014', '#ffffff', "Dinur's World"),
  red: make3(3, '#7a0f20', '#fbe9ea', 'favourite person', [['heart', .9, .04, 120], ['redStar', .06, .5, 100], ['bow', .08, .94, 110], ['redStar', .93, .95, 80]]),
  ocean: make3(3, '#eef5fd', '#2f5f9e', 'blue daydream', [['bow', .9, .05, 120], ['star', .07, .94, 100], ['moon', .9, .67, 80]]),
  coquette: make3(3, '#ffe3ec', '#b93f61', 'pretty girls', [['bow', .5, .025, 140], ['bow', .06, .34, 100], ['bow', .94, .66, 100], ['heart', .9, .95, 70]]),
  lavender: make3(3, '#cdbdf0', '#49364F', 'sweet memories', [['butterfly', .9, .05, 120], ['heart', .07, .34, 80], ['butterfly', .08, .93, 100]]),
  pista: make3(3, '#c9dcae', '#49364F', 'happy day', [['flower', .07, .03, 110], ['flower', .93, .66, 100], ['duck', .9, .95, 110]]),
  night: make3(3, '#1d2c5e', '#f7d46b', 'under the stars', [['moon', .9, .05, 110], ['star', .08, .34, 70], ['star', .92, .66, 60], ['star', .1, .95, 90]]),
  film: make3(4, '#0b0a0c', '#f5b942', 'roll 01'),
  grid: make3(4, '#FFF5E9', '#49364F', 'besties', [['bow', .5, .05, 120], ['heart', .5, .5, 90]], 2),
  polaroid: make3(1, '#ffffff', '#49364F', 'today', [['star', .93, .08, 90]]),
  cherry: make3(4, '#5c0618', '#ffd7de', 'cherry on top', [['cherry', .5, .06, 140], ['cherry', .05, .93, 100], ['heart', .5, .5, 80]], 2)
};
const tint = (rm, gm, bm, add = 0, grain = 0) => (r, g, b) => { const n = (Math.random() - .5) * grain; return [r * rm + add + n, g * gm + add + n, b * bm + add + n]; };
// CSS preview, and the colour change used on the real photo
const filters = {
  none: ['none'],
  bw: ['grayscale(1)', (r, g, b) => { const v = .3 * r + .6 * g + .1 * b; return [v, v, v]; }],
  vintage: ['sepia(.7)', (r, g, b) => [r * .6 + g * .45 + 20, r * .3 + g * .65 + 15, r * .2 + g * .35 + b * .35 + 10]],
  pink: ['sepia(.3) hue-rotate(-35deg) brightness(1.1)', (r, g, b) => [r * 1.08 + 18, g * .95 + 5, b + 15]],
  cherry: ['sepia(.6) hue-rotate(-50deg) saturate(1.8)', (r, g, b) => [r * 1.15 + 15, g * .72, b * .75]],
  blue: ['sepia(.4) hue-rotate(170deg)', (r, g, b) => [r * .82, g * .97, b * 1.15 + 18]],
  noir: ['grayscale(1) contrast(1.5)', (r, g, b) => { const v = (.3 * r + .6 * g + .1 * b - 128) * 1.5 + 118; return [v, v, v]; }],
  film: ['sepia(.4) contrast(1.1)', tint(1.08, 1, .84, 6, 45)],
  digicam: ['contrast(1.25) saturate(1.3)', (r, g, b) => [(r - 128) * 1.2 + 140, (g - 128) * 1.2 + 138, (b - 128) * 1.2 + 146]],
  glow: ['brightness(1.15) contrast(.9)', tint(.92, .92, .92, 34)],
  faded: ['contrast(.75) saturate(.7)', tint(.78, .78, .78, 45)],
  warm: ['sepia(.35) saturate(1.3)', tint(1.12, 1.03, .85, 8)],
  cool: ['saturate(.9) hue-rotate(10deg)', tint(.9, 1, 1.14, 4)],
  lavender: ['sepia(.25) hue-rotate(220deg)', tint(.98, .9, 1.12, 16)],
  pista: ['sepia(.3) hue-rotate(40deg)', tint(.94, 1.08, .9, 10)]
};
let stream = null;
let photos = [];
let added = [];
let frameName = 'classic';
let dragging = null;
const strip = $('#stripcanvas');

function stopCamera() {
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = null;
  $('#stage').hidden = $('#shoot').hidden = true;
  $('#camera').hidden = false;
}
$('#camera').onclick = async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    $('#video').srcObject = stream;
    $('#stage').hidden = $('#shoot').hidden = false;
    $('#camera').hidden = true;
    $('#boothstatus').textContent = '';
  } catch { $('#boothstatus').textContent = 'Camera did not open. Allow camera permission and try again.'; }
};
$('#filter').onchange = () => { $('#video').style.filter = filters[$('#filter').value][0]; };

function grab() {
  const video = $('#video');
  const canvas = document.createElement('canvas');
  canvas.width = 520; canvas.height = 390;
  const c = canvas.getContext('2d');
  const scale = Math.max(520 / video.videoWidth, 390 / video.videoHeight);
  const w = video.videoWidth * scale, h = video.videoHeight * scale;
  c.translate(520, 0); c.scale(-1, 1); // mirror, like a selfie
  c.drawImage(video, (520 - w) / 2, (390 - h) / 2, w, h);
  const change = filters[$('#filter').value][1];
  if (change) {
    const data = c.getImageData(0, 0, 520, 390);
    const p = data.data;
    for (let i = 0; i < p.length; i += 4) [p[i], p[i + 1], p[i + 2]] = change(p[i], p[i + 1], p[i + 2]);
    c.putImageData(data, 0, 0);
  }
  return canvas;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
$('#shoot').onclick = async () => {
  $('#shoot').disabled = true;
  frameName = $('#layout').value;
  const taken = [];
  while (stream && taken.length < layouts[frameName].shots) {
    for (let n = 3; n > 0 && stream; n--) { $('#timer').textContent = n; await wait(1000); }
    if (stream && $('#video').videoWidth) { taken.push(grab()); $('#timer').textContent = '✦'; await wait(500); }
  }
  $('#timer').textContent = '';
  $('#shoot').disabled = false;
  if (taken.length < layouts[frameName].shots) return;
  photos = taken; added = [];
  stopCamera();
  $('#result').hidden = false;
  drawStrip();
  $('#result').scrollIntoView();
};

// ---------- The strip and its decorations ----------
const image = (src) => { const i = new Image(); i.onload = () => photos.length && drawStrip(); i.src = src; return i; };
const bunny = svg('<g fill="#fff" stroke="#e58aa6" stroke-width="2"><ellipse cx="30" cy="50" rx="14" ry="46" transform="rotate(-12 30 50)"/><ellipse cx="70" cy="50" rx="14" ry="46" transform="rotate(12 70 50)"/></g><g fill="#f4b6c8"><ellipse cx="30" cy="50" rx="6" ry="32" transform="rotate(-12 30 50)"/><ellipse cx="70" cy="50" rx="6" ry="32" transform="rotate(12 70 50)"/></g>');
const crown = svg('<path fill="#f7d46b" stroke="#c99a1e" stroke-width="3" d="M10 80L5 25l27 25 18-40 18 40 27-25-5 55z"/>');
const glasses = svg('<g fill="#f2afc566" stroke="#b93f61" stroke-width="5"><circle cx="27" cy="50" r="20"/><circle cx="73" cy="50" r="20"/><path fill="none" d="M47 46q3-6 6 0M7 46L1 38M93 46l6-8"/></g>');
const art4 = [bunny, ...stickerList, crown, glasses].map(image);
const [, bowPic, starPic, heartPic, flowerPic, butterflyPic, moonPic, cherryPic, duckPic] = art4;
const pics = { bow: bowPic, star: starPic, heart: heartPic, flower: flowerPic, butterfly: butterflyPic, moon: moonPic, cherry: cherryPic, duck: duckPic, redStar: image(svg(star(0, 0, 100, '#5c0a14'))) };

function drawStrip() {
  const c = strip.getContext('2d');
  const look = layouts[frameName];
  const side = frameName === 'film' ? 70 : 40;
  const rows = Math.ceil(photos.length / look.cols);
  const w = strip.width = side * 2 + look.cols * 520 + (look.cols - 1) * 30;
  const h = strip.height = 40 + rows * 420 + 100;
  c.fillStyle = look.back;
  c.fillRect(0, 0, w, h);
  if (frameName === 'ocean' || frameName === 'coquette') {
    c.fillStyle = frameName === 'ocean' ? 'rgba(110,160,220,.35)' : 'rgba(232,118,155,.2)';
    for (let x = 0; x < w; x += 40) c.fillRect(x, 0, 20, h);
    for (let y = 0; y < h; y += 40) c.fillRect(0, y, w, 20);
  }
  if (frameName === 'film') {
    c.fillStyle = '#eee';
    for (let y = 15; y < h; y += 55) { c.fillRect(18, y, 30, 22); c.fillRect(w - 48, y, 30, 22); }
  }
  photos.forEach((p, i) => c.drawImage(p, side + (i % look.cols) * 550, 40 + Math.floor(i / look.cols) * 420));
  c.textAlign = 'center';
  c.fillStyle = look.ink;
  c.font = '44px Pacifico, cursive';
  c.fillText($('#caption').value.trim() || look.text, w / 2, h - 55);
  if ($('#stamp').checked) { c.font = '26px Nunito, sans-serif'; c.fillText(new Date().toLocaleDateString(), w / 2, h - 18); }
  look.deco.forEach(([name, x, y, size]) => c.drawImage(pics[name], x * w - size / 2, y * h - size / 2, size, size));
  added.forEach((s) => c.drawImage(s.pic, s.x - 80, s.y - 80, 160, 160));
}
$('#caption').oninput = $('#stamp').onchange = () => photos.length && drawStrip();

art4.forEach((pic) => {
  const button = document.createElement('button');
  const img = document.createElement('img');
  img.src = pic.src; img.alt = 'Add sticker';
  button.append(img);
  button.onclick = () => { added.push({ pic, x: 300, y: 200 }); drawStrip(); };
  $('#booth-stickers').append(button);
});
const point = (e) => {
  const box = strip.getBoundingClientRect();
  return { x: (e.clientX - box.left) * strip.width / box.width, y: (e.clientY - box.top) * strip.height / box.height };
};
strip.onpointerdown = (e) => {
  const p = point(e);
  dragging = [...added].reverse().find((s) => Math.abs(s.x - p.x) < 80 && Math.abs(s.y - p.y) < 80);
  if (dragging) strip.setPointerCapture(e.pointerId);
};
strip.onpointermove = (e) => { if (dragging) { Object.assign(dragging, point(e)); drawStrip(); } };
strip.onpointerup = strip.onpointercancel = () => { dragging = null; };
// A finger on a sticker drags it; anywhere else scrolls the page
strip.addEventListener('touchstart', (e) => { const p = point(e.touches[0]); if (added.some((s) => Math.abs(s.x - p.x) < 80 && Math.abs(s.y - p.y) < 80)) e.preventDefault(); }, { passive: false });
$('#undo').onclick = () => { added.pop(); drawStrip(); };
$('#keep').onclick = () => strip.toBlob(async (blob) => {
  const file = new File([blob], `dinur-strip-${Date.now()}.png`, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; }
    catch (error) { if (error.name === 'AbortError') return; }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = file.name;
  link.click();
  $('#boothstatus').textContent = 'Saved to your downloads.';
});

// Camera turns off when you leave the Play Zone
document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', stopCamera));
document.addEventListener('visibilitychange', () => { if (document.hidden) stopCamera(); });
