const axios = require('axios');

const chat = document.getElementById('chat');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const avatar = document.getElementById('drexAvatar'); // your <img> in index.html

function appendMessage(text, sender) {
  const msgDiv = document.createElement('div');
  msgDiv.className = 'message ' + sender;
  msgDiv.textContent = text;
  chat.appendChild(msgDiv);
  chat.scrollTop = chat.scrollHeight;
}

async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  appendMessage(text, 'user');
  userInput.value = '';

  try {
    const response = await axios.post('http://localhost:5005/webhooks/rest/webhook', {
      sender: 'user',
      message: text
    });

    if (response.data.length === 0) {
      handleDrexReply("Drex nem értette, próbáld újra.");
    } else {
      for (const msg of response.data) {
        handleDrexReply(msg.text);
        if (msg.customData && msg.customData.animation_command) {
          triggerAnimation(msg.customData.animation_command);
        } else {
          triggerAnimation(msg.text);
        }
      }
    }
  } catch (err) {
    handleDrexReply("Hiba a szerverrel való kommunikációban.");
  }
}

function handleDrexReply(text) {
  appendMessage(text, 'drex');
  speakText(text);
}

function speakText(text) {
  if ('speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'hu-HU';
    window.speechSynthesis.cancel(); // avoid overlap
    window.speechSynthesis.speak(utter);
  }
}

// Animation triggers based on commands or keywords
function triggerAnimation(command) {
  command = command.toLowerCase();

  switch(command) {
    case 'glow_red':
    case 'red':
      setGlow('red');
      break;
    case 'glow_green':
    case 'green':
      setGlow('green');
      break;
    case 'glow_black':
    case 'black':
      setGlow('black');
      break;
    case 'idle':
      setIdle();
      break;
    case 'activate_dragon':
      activateDragonMode();
      break;
    case 'breathe_fire':
      breathFire();
      break;
    case 'stop':
      clearAnimations();
      break;
    default:
      // fallback: keyword detection
      if (command.includes('piros') || command.includes('glow red')) setGlow('red');
      else if (command.includes('zöld') || command.includes('glow green')) setGlow('green');
      else if (command.includes('fekete') || command.includes('glow black')) setGlow('black');
      else if (command.includes('pihenj') || command.includes('idle') || command.includes('takarék')) setIdle();
      else if (command.includes('harci mód') || command.includes('dragon mode')) activateDragonMode();
      else if (command.includes('lángot') || command.includes('breath fire')) breathFire();
      break;
  }
}

// Animation helper functions
function setGlow(color) {
  avatar.className = '';
  avatar.classList.add(`glow-${color}`);
}

function setIdle() {
  avatar.className = '';
  avatar.classList.add('idle');
}

function activateDragonMode() {
  avatar.className = '';
  avatar.classList.add('dragon-mode');
}

function breathFire() {
  avatar.classList.add('fire-breath');
  setTimeout(() => avatar.classList.remove('fire-breath'), 1500);
}

function clearAnimations() {
  avatar.className = '';
}

// Event listeners
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') sendMessage();
});
