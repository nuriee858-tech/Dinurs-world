// ---------- Voice call: you speak, Dinur answers, then she listens again ----------
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const callButton = document.createElement('button');
callButton.className = 'main-button';
callButton.style.marginTop = '12px';
callButton.textContent = 'Call Dinur';
const callStatus = document.createElement('p');
callStatus.setAttribute('aria-live', 'polite');
$('.chat').after(callButton, callStatus);

let onCall = false;
let ear = null;
let quiet = 0;

function endCall(message = '') {
  onCall = false;
  if (ear) ear.abort();
  ear = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  callButton.textContent = 'Call Dinur';
  callStatus.textContent = message;
}

function listen() {
  if (!onCall) return;
  let heard = '';
  let problem = '';
  ear = new Recognition();
  ear.lang = 'en-IN'; // understands English and some Roman Urdu
  ear.onresult = (e) => { heard = e.results[0][0].transcript; };
  ear.onerror = (e) => { problem = e.error; };
  ear.onend = () => {
    if (!onCall) return;
    if (problem === 'not-allowed' || problem === 'service-not-allowed') return endCall('Please allow the microphone, then call again.');
    if (problem === 'network') return endCall('The call needs internet.');
    if (!heard) {
      if (++quiet >= 4) return endCall('Call ended because it was quiet.');
      return setTimeout(listen, 400);
    }
    quiet = 0;
    callStatus.textContent = `You said: ${heard}`;
    $('#say').value = heard;
    talk();
  };
  callStatus.textContent = 'Listening... speak now';
  try { ear.start(); } catch { endCall('The microphone is busy. Try again.'); }
}

callButton.onclick = () => {
  if (onCall) return endCall('Call ended.');
  if (!Recognition) { callStatus.textContent = 'This browser cannot do voice calls. Open the app in Chrome.'; return; }
  onCall = true;
  quiet = 0;
  $('#voice').checked = true;
  callButton.textContent = 'End call';
  listen();
};
document.addEventListener('dinur-done', () => setTimeout(listen, 500));
document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', () => { if (onCall) endCall(); }));
document.addEventListener('visibilitychange', () => { if (document.hidden && onCall) endCall(); });
