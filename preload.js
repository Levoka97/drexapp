// preload.js
window.addEventListener('DOMContentLoaded', () => {
  const sendBtn = document.getElementById('sendBtn');
  const userInput = document.getElementById('userInput');

  if (sendBtn && userInput) {
    sendBtn.addEventListener('click', () => {
      const inputText = userInput.value.trim();
      if (inputText) window.postMessage({ type: 'send-message', text: inputText });
    });
  }
});
