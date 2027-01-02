// ---------- Diary layout: cover, week strip, tabs and planner ----------
(() => {
  const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
  const room = $('#diary');
  const write = make('div', '');
  const planner = make('div', '');
  const entries = $('#entries');
  write.append(...[...room.children].filter((c) => c.tagName !== 'H1' && c !== entries));

  const tabs = make('div', 'dtabs');
  const week = make('div', 'week');
  const empty = make('p', '', 'No pages for this day yet.');
  let day = '';
  const views = { Today: write, 'My pages': entries, Planner: planner };
  let view = 'Today';

  function filter() {
    const cards = [...entries.children];
    const dates = cards.map((c) => c.querySelector('.date').textContent);
    cards.forEach((c, i) => { c.hidden = Boolean(day) && dates[i] !== day; });
    empty.hidden = view !== 'My pages' || cards.some((c) => !c.hidden);
    [...week.children].forEach((b) => { b.classList.toggle('has', dates.includes(b.dataset.date)); b.classList.toggle('on', b.dataset.date === day); });
  }
  function open(name) {
    view = name;
    Object.entries(views).forEach(([key, element]) => { element.hidden = key !== name; });
    [...tabs.children].forEach((b) => b.classList.toggle('on', b.textContent === name));
    filter();
  }
  Object.keys(views).forEach((name) => {
    const button = make('button', '', name);
    button.onclick = () => { day = ''; open(name); };
    tabs.append(button);
  });
  for (let back = 6; back >= 0; back--) {
    const date = new Date();
    date.setDate(date.getDate() - back);
    const button = make('button', '', date.toLocaleDateString('en', { weekday: 'short' }));
    button.append(make('b', '', date.getDate()));
    button.dataset.date = date.toLocaleDateString();
    button.onclick = () => { day = button.dataset.date; open('My pages'); };
    week.append(button);
  }

  // Planner: everything saves by itself
  const field = (key, placeholder, tag = 'input') => {
    const input = make(tag, '');
    input.placeholder = placeholder;
    input.setAttribute('aria-label', placeholder);
    input.value = load(key);
    input.oninput = () => save(key, input.value);
    return input;
  };
  const goals = make('div', 'plan');
  goals.append(make('h2', '', 'My goals'), ...[1, 2, 3, 4, 5].map((n) => field(`goal${n}`, `Goal ${n}`)));
  const daily = make('div', 'plan');
  const boxes = make('div', 'boxes');
  ['Urgent', 'Not urgent', 'Reminder', 'Note'].forEach((title) => {
    const label = make('label', '', title);
    const area = field(`plan-${title}`, title, 'textarea');
    area.rows = 4;
    label.append(area);
    boxes.append(label);
  });
  daily.append(make('h2', '', 'Daily planner'), boxes);
  planner.append(daily, goals);

  // The closed journal you see first
  const cover = make('button', 'cover');
  const bow = '<svg viewBox="0 0 100 60"><path d="M50 30C20-10 0 10 8 30s22 30 42 0c20 30 34 20 42 0S80-10 50 30z"/></svg>';
  cover.innerHTML = bow.repeat(6) + '<strong>My Journal</strong><span>Tap to open</span>';
  [[10, 8], [70, 12], [40, 25], [15, 72], [72, 68], [45, 85]].forEach(([x, y], i) => {
    Object.assign(cover.querySelectorAll('svg')[i].style, { left: `${x}%`, top: `${y}%` });
  });
  const inside = make('div', '');
  inside.hidden = true;
  inside.append(tabs, week, write, entries, empty, planner);
  cover.onclick = () => { cover.hidden = true; inside.hidden = false; };
  room.append(cover, inside);
  new MutationObserver(filter).observe(entries, { childList: true });
  // The journal closes again when you leave the room, to keep it private
  document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', () => { cover.hidden = false; inside.hidden = true; day = ''; open('Today'); }));
  open('Today');
})();
