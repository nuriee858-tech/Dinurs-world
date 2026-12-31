// Each look: ['name on button', 'picture file']. Add new looks here.
const looks = [
  ['Classic', 'dinur.png'], ['Star Day', 'look-star.webp'], ['Pink Plaid', 'look-plaid.webp'],
  ['Rebel Red', 'look-rebel.webp'], ['Sporty 23', 'look-sporty.webp'], ['Cherry Tie', 'look-cherry.webp'],
  ['Stripes', 'look-stripes.webp'], ['Black Beret', 'look-beret.webp'], ['Cosy Red', 'look-cosy.webp']
];
let trying = load('look') || 'dinur.png';

function tryOn(file) {
  trying = file;
  $('#mirror').src = file;
  $('#worn').textContent = '';
  [...$('#rack').children].forEach((b) => b.classList.toggle('on', b.dataset.file === file));
}
looks.forEach(([name, file]) => {
  const button = document.createElement('button');
  button.dataset.file = file;
  const img = document.createElement('img');
  img.src = file;
  img.alt = '';
  button.append(img, name);
  button.onclick = () => { tryOn(file); $('#mirror').scrollIntoView({ block: 'center' }); };
  $('#rack').append(button);
});
$('#wear').onclick = () => {
  $('#dinur img').src = trying;
  $('#worn').textContent = save('look', trying) ? 'Dinur is wearing it now' : 'Your browser blocked saving.';
};
$('#dinur img').src = trying;
tryOn(trying);
