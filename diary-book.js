// ---------- Notebook layout and rock star cover ----------
(() => {
  const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });

  // Handwriting choices as a sliding row
  const select = $('#font');
  [['Indie Flower', 'Doodle'], ['Dancing Script', 'Flowy'], ['Shadows Into Light', 'Sketchy'], ['Sacramento', 'Signature'], ['Patrick Hand', 'School']]
    .forEach(([value, name]) => select.add(new Option(name, value)));
  const fonts = make('div', 'fonts');
  [...select.options].forEach((option) => {
    const chip = make('button', option.selected ? 'on' : '', option.text);
    chip.style.fontFamily = `'${option.value}', cursive`;
    chip.onclick = () => {
      select.value = option.value;
      select.onchange();
      [...fonts.children].forEach((c) => c.classList.toggle('on', c === chip));
    };
    fonts.append(chip);
  });
  const page = $('#page');
  const write = page.parentElement;
  [...write.children].filter((c) => c.textContent === "Choose today's page").forEach((c) => c.remove());
  write.prepend(fonts);

  // The notebook: month tabs, page, paper clip
  const book = make('div', 'book');
  const months = make('div', 'months');
  page.before(book);
  book.append(months, page);
  book.insertAdjacentHTML('beforeend', '<svg class="clip" viewBox="0 0 30 80" fill="none" stroke="#c9567c" stroke-width="4" stroke-linecap="round"><path d="M8 30v28a7 7 0 0 0 14 0V14a11 11 0 0 0-22 0v46a15 15 0 0 0 27 8" transform="translate(2)"/></svg>');
  book.after($('#papers'), $('.tools'));
  const label = make('p', '', "Choose today's page design");
  $('#papers').before(label);

  // Month tabs show the pages written in that month
  const colours = ['#e8769b', '#7f9fe0', '#a98be0', '#8fc07a', '#e8b84a', '#e8935a'];
  'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').forEach((name, month) => {
    const tab = make('button', '', name);
    tab.style.background = colours[month % 6];
    tab.onclick = async () => {
      const saved = (await store('readonly', (s) => s.getAll())).reverse();
      [...document.querySelectorAll('.dtabs button')].find((b) => b.textContent === 'My pages').click();
      const cards = [...$('#entries').children];
      cards.forEach((card, i) => { const d = new Date(saved[i].id); card.hidden = d.getMonth() !== month || d.getFullYear() !== new Date().getFullYear(); });
      const count = cards.filter((c) => !c.hidden).length;
      note.textContent = count ? `${name}: ${count} page${count > 1 ? 's' : ''}` : `No pages in ${name} yet.`;
      note.hidden = false;
      note.scrollIntoView({ behavior: 'smooth' });
    };
    months.append(tab);
  });
  const note = make('p', '');
  note.hidden = true;
  $('#entries').before(note);
  const week = $('.week');
  week.hidden = true;
  document.querySelectorAll('.dtabs button').forEach((b) => b.addEventListener('click', () => { note.hidden = true; week.hidden = b.textContent !== 'My pages'; }));

  // Rock star cover with Dinur
  const star = (x, y, size, fill) => `<svg viewBox="0 0 100 100" style="left:${x}%;top:${y}%;height:${size}px"><path fill="${fill}" stroke="#120708" stroke-width="5" d="M50 3l13 31 34 3-26 22 8 34-29-18-29 18 8-34L3 37l34-3z"/></svg>`;
  const cover = $('.cover');
  cover.classList.add('rock');
  cover.innerHTML = star(8, 30, 290, '#f1dfbd') + '<strong class="a">DINUR</strong><span>TAP TO OPEN</span>' +
    star(3, 18, 70, '#9d1b20') + star(76, 24, 55, '#9d1b20') +
    '<svg viewBox="0 0 50 90" style="left:8%;top:28%;height:100px;transform:rotate(-18deg)"><rect x="4" y="5" width="42" height="80" rx="9" fill="#c9cbd0" stroke="#222" stroke-width="3"/><text x="25" y="48" text-anchor="middle" font-size="16" font-family="Rye" fill="#c51f25">pop!</text></svg>' +
    '<img src="look-rebel.webp" alt="Dinur">' +
    '<svg viewBox="0 0 70 200" style="left:3%;bottom:20px;top:auto;height:220px;z-index:1"><path d="M30 5l14 6-4 24h-8z" fill="#9d1b20"/><rect x="31" y="30" width="9" height="100" fill="#2a1a1a"/><path d="M36 108l10 40 22 40-32-20-34 26 16-42L6 128z" fill="#c51f25" stroke="#fff" stroke-width="2"/><path d="M33 30v130M38 30v130" stroke="#ddd"/></svg>' +
    '<strong class="b">ROCKSTAR</strong>';
  document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', () => { document.body.classList.toggle('diary', b.dataset.room === 'diary'); note.hidden = true; week.hidden = true; }));
})();
