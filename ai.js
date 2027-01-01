// ---------- Talk to Dinur: her brain lives in your Cloudflare Worker ----------
const BRAIN = 'https://dinurs-brain.nuriee858.workers.dev/';
let talkHistory = [];
try { talkHistory = JSON.parse(load('talk')) || []; } catch { talkHistory = []; }
let waiting = false;

const pose = (name) => { $('#dinur').className = ''; void $('#dinur').offsetWidth; $('#dinur').className = name; };

const done = () => document.dispatchEvent(new Event('dinur-done'));
function speak(text, mood) {
  if (!$('#voice').checked || !('speechSynthesis' in window)) { pose(`mood-${mood}`); setTimeout(done, 1500); return; }
  if (speechSynthesis.speaking) speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  // An Indian English voice reads Roman Urdu a little more naturally
  voice.lang = /\b(hai|hain|nahi|kya|aap|tum|mein|acha|main)\b/i.test(text) ? 'en-IN' : 'en-US';
  voice.pitch = mood === 'sad' ? 1.15 : 1.35; // very high values crackle on some phones
  voice.rate = mood === 'sad' ? 0.95 : 1.05;
  const sameLanguage = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-') === voice.lang);
  const girl = sameLanguage.find((v) => /female|samantha|zira|veena|karen|moira|tessa/i.test(v.name));
  if (girl) voice.voice = girl;
  voice.onstart = () => pose('talking');
  let finished = false;
  const finish = () => { if (finished) return; finished = true; pose(`mood-${mood}`); done(); };
  voice.onend = voice.onerror = finish;
  setTimeout(finish, 3000 + text.length * 110); // some phones never say when speech ended
  pose(`mood-${mood}`);
  speechSynthesis.speak(voice);
}

async function talk() {
  const text = $('#say').value.trim();
  if (!text || waiting) return;
  waiting = true;
  $('#send').disabled = true;
  // Some phones only allow speech that starts from a tap
  if ($('#voice').checked && /iPhone|iPad/.test(navigator.userAgent)) speechSynthesis.speak(new SpeechSynthesisUtterance(''));
  $('#bubble').textContent = 'Hmm...';
  pose('thinking');
  const messages = [...talkHistory, { role: 'user', content: text }].slice(-9);
  try {
    const response = await fetch(BRAIN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages }) });
    const data = await response.json();
    if (!response.ok || !data.reply) throw new Error(data.error || 'No reply');
    talkHistory = [...messages, { role: 'assistant', content: data.reply }].slice(-8);
    save('talk', JSON.stringify(talkHistory));
    $('#say').value = '';
    $('#bubble').textContent = data.reply;
    speak(data.reply, data.mood);
  } catch {
    pose('mood-sad');
    $('#bubble').textContent = "I can't think right now. Check the internet, or try again later.";
    done();
  }
  waiting = false;
  $('#send').disabled = false;
}

$('#send').onclick = talk;
$('#say').onkeydown = (e) => { if (e.key === 'Enter') talk(); };
$('#dinur').onclick = () => { pose('mood-happy'); $('#say').focus(); };
$('#voice').checked = load('voice') !== 'off';
$('#voice').onchange = () => { save('voice', $('#voice').checked ? 'on' : 'off'); if (!$('#voice').checked) speechSynthesis?.cancel(); };
