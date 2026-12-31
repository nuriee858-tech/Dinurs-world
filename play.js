// ---------- Photo Booth ----------
const layouts = { classic: { shots: 4, back: '#f7f7f5' }, red: { shots: 3, back: '#7a0f20' }, ocean: { shots: 3, back: '#eef5fd' } };
// CSS preview, and the colour change used on the real photo
const filters = {
  none: ['none'],
  bw: ['grayscale(1)', (r, g, b) => { const v = .3 * r + .6 * g + .1 * b; return [v, v, v]; }],
  vintage: ['sepia(.7)', (r, g, b) => [r * .6 + g * .45 + 20, r * .3 + g * .65 + 15, r * .2 + g * .35 + b * .35 + 10]],
  pink: ['sepia(.3) hue-rotate(-35deg) brightness(1.1)', (r, g, b) => [r * 1.08 + 18, g * .95 + 5, b + 15]],
  cherry: ['sepia(.6) hue-rotate(-50deg) saturate(1.8)', (r, g, b) => [r * 1.15 + 15, g * .72, b * .75]],
  blue: ['sepia(.4) hue-rotate(170deg)', (r, g, b) => [r * .82, g * .97, b * 1.15 + 18]]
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
const art4 = [bunny, ...stickerList.slice(0, 5)].map(image);
const [bow, starPic, heart] = [art4[1], art4[2], art4[3]];
const redStar = image(svg(star(0, 0, 100, '#5c0a14')));

function drawStrip() {
  const c = strip.getContext('2d');
  strip.width = 600;
  strip.height = 40 + photos.length * 420 + 100;
  c.fillStyle = layouts[frameName].back;
  c.fillRect(0, 0, 600, strip.height);
  if (frameName === 'ocean') {
    c.fillStyle = 'rgba(110,160,220,.35)';
    for (let x = 0; x < 600; x += 40) c.fillRect(x, 0, 20, strip.height);
    for (let y = 0; y < strip.height; y += 40) c.fillRect(0, y, 600, 20);
  }
  photos.forEach((p, i) => c.drawImage(p, 40, 40 + i * 420));
  const h = strip.height;
  c.textAlign = 'center';
  c.font = '44px Pacifico, cursive';
  c.fillStyle = frameName === 'red' ? '#fbe9ea' : frameName === 'ocean' ? '#2f5f9e' : '#49364F';
  c.fillText(frameName === 'red' ? 'favourite person' : frameName === 'ocean' ? 'blue daydream' : "Dinur's World", 300, h - 40);
  if (frameName === 'red') {
    c.drawImage(heart, 480, 5, 110, 110); c.drawImage(heart, 420, 0, 70, 70);
    c.drawImage(redStar, 0, h / 2 - 50, 100, 100); c.drawImage(bow, 0, h - 110, 110, 110); c.drawImage(redStar, 510, h - 100, 80, 80);
  }
  if (frameName === 'ocean') {
    c.drawImage(bow, 470, 5, 120, 120); c.drawImage(starPic, 5, h - 120, 100, 100); c.drawImage(starPic, 500, h - 90, 70, 70);
  }
  added.forEach((s) => c.drawImage(s.pic, s.x - 80, s.y - 80, 160, 160));
}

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
  return { x: (e.clientX - box.left) * 600 / box.width, y: (e.clientY - box.top) * strip.height / box.height };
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
