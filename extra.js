// ---------- Daily song: changes every day ----------
const dailyList = [['Jennie','SOLO'],['Jennie','Mantra'],['Jennie','like JENNIE'],['BLACKPINK','Pink Venom'],['BLACKPINK','Shut Down'],['BTS','Spring Day'],['TWICE','Feel Special'],['NewJeans','Super Shy'],['aespa','Next Level'],['IVE','LOVE DIVE'],['LE SSERAFIM','ANTIFRAGILE'],['Red Velvet','Psycho'],['SEVENTEEN','Very Nice'],['Stray Kids',"God's Menu"],['ITZY','WANNABE'],['EXO','Love Shot']];
const now = new Date();
const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
const [singer, tune] = dailyList[dayNumber % dailyList.length];
$('#daily').append(youtube(`${singer} ${tune} official`, `▶ ${tune} · ${singer}`));

// ---------- Countdown ----------
function showCount() {
  const name = load('cname');
  const date = load('cdate');
  if (!date) return;
  const [y, m, d] = date.split('-').map(Number);
  const today = new Date();
  const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
  $('#count').textContent = days > 0 ? `${days} day${days === 1 ? '' : 's'} until ${name}` : days === 0 ? `${name} is today!` : `${name} has passed. Add a new one.`;
  $('#cname').value = name;
  $('#cdate').value = date;
}
$('#csave').onclick = () => {
  if (!$('#cname').value.trim() || !$('#cdate').value) { $('#count').textContent = 'Add a name and a date.'; return; }
  save('cname', $('#cname').value.trim());
  save('cdate', $('#cdate').value);
  showCount();
};

// ---------- Bias board ----------
const fields = ['bias', 'bsong', 'bera'];
function showBoard() {
  fields.forEach((id) => { $(`#${id}`).value = load(id); });
  if (!load('bias')) return;
  const title = document.createElement('strong');
  title.textContent = load('bias');
  const lines = [['Song', 'bsong'], ['Era', 'bera']].filter(([, id]) => load(id)).map(([label, id]) => {
    const line = document.createElement('div');
    line.textContent = `${label}: ${load(id)}`;
    return line;
  });
  $('#board').replaceChildren(title, ...lines);
  $('#board').hidden = false;
}
$('#bsave').onclick = () => {
  if (!$('#bias').value.trim()) { $('#bias').focus(); return; }
  fields.forEach((id) => save(id, $(`#${id}`).value.trim()));
  showBoard();
};

// ---------- Lightstick ----------
$('#lightopen').onclick = () => {
  $('#lightname').textContent = load('bias') || 'Jennie';
  $('#light').hidden = false;
};
$('#light').onpointermove = (e) => {
  const tilt = (e.clientX / window.innerWidth - 0.5) * 70;
  $('#stick').style.transform = `rotate(${tilt}deg)`;
};
$('#lightclose').onclick = () => { $('#light').hidden = true; };

showCount();
showBoard();
