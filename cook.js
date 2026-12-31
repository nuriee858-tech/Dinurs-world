// Each recipe: name, dish shape, then [ingredient, colour] in the right order
const recipes = [
  ['Pancakes', 'plate', ['Flour', '#f3dfb4'], ['Egg', '#f7d46b'], ['Milk', '#fbf2d8'], ['Strawberry', '#d6455f'], ['Honey', '#e59b2f']],
  ['Ramen', 'bowl', ['Broth', '#d98c3f'], ['Noodles', '#f4d77a'], ['Egg', '#fff4cf'], ['Greens', '#77a356'], ['Chilli', '#c73a2b']],
  ['Bubble tea', 'cup', ['Pearls', '#3a2420'], ['Tea', '#b97a4b'], ['Milk', '#ead2b8'], ['Ice', '#d8eefa'], ['Cream', '#fff5e9']],
  ['Cupcake', 'plate', ['Flour', '#f3dfb4'], ['Cocoa', '#6b4030'], ['Egg', '#f7d46b'], ['Pink icing', '#f2afc5'], ['Cherry', '#b0102c']]
];
let recipe = recipes[0];
let step = 0;
let stirs = 0;

function drawDish() {
  const [, shape, ...items] = recipe;
  const layers = items.slice(0, step).map(([, colour], i) => {
    if (shape === 'cup') return `<rect x="62" y="${170 - i * 30}" width="76" height="30" fill="${colour}"/>`;
    return `<ellipse cx="100" cy="${135 - i * 17}" rx="${66 - i * 9}" ry="${20 - i * 2}" fill="${colour}" stroke="#49364F44"/>`;
  }).join('');
  const holder = {
    plate: ['<ellipse cx="100" cy="150" rx="92" ry="30" fill="#fff" stroke="#B9A4E5" stroke-width="5"/>', ''],
    bowl: ['', '<path d="M22 140h156q-10 55-78 55t-78-55z" fill="#B9A4E5" stroke="#49364F" stroke-width="3"/>'],
    cup: ['', '<path d="M55 45h90l-10 155H65z" fill="#ffffff33" stroke="#49364F" stroke-width="4"/><path d="M118 8L104 90" stroke="#e8769b" stroke-width="9"/>']
  }[shape];
  $('#dish').innerHTML = `<svg viewBox="0 0 200 205">${holder[0]}${layers}${holder[1]}</svg>`;
}

function start(chosen) {
  recipe = chosen;
  step = stirs = 0;
  const items = recipe.slice(2);
  [...$('#menu').children].forEach((b) => b.classList.toggle('on', b.textContent === recipe[0]));
  $('#stir').hidden = true;
  $('#chef').textContent = `First add: ${items[0][0]}`;
  $('#shelf').replaceChildren(...[...items].sort(() => Math.random() - 0.5).map(([name]) => {
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = () => {
      if (name !== items[step][0]) { $('#chef').textContent = `Not yet. Next is ${items[step][0]}.`; return; }
      step++;
      button.hidden = true;
      drawDish();
      $('#chef').textContent = step < items.length ? `Yum. Now add: ${items[step][0]}` : 'All in! Tap Cook 5 times.';
      $('#stir').hidden = step < items.length;
      $('#stir').textContent = 'Cook';
    };
    return button;
  }));
  drawDish();
}

$('#stir').onclick = () => {
  stirs++;
  $('#dish').classList.add('busy');
  setTimeout(() => $('#dish').classList.remove('busy'), 500);
  if (stirs < 5) { $('#stir').textContent = `Cook (${5 - stirs} more)`; return; }
  $('#stir').hidden = true;
  const made = Number(load('dishes') || 0) + 1;
  save('dishes', String(made));
  $('#chef').textContent = `Dinur: "${recipe[0]}! This is so good, thank you." Dishes cooked: ${made}. Pick another one.`;
};

recipes.forEach((r) => {
  const button = document.createElement('button');
  button.textContent = r[0];
  button.onclick = () => start(r);
  $('#menu').append(button);
});
start(recipes[0]);
