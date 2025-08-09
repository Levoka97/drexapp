const avatar = document.getElementById('drexAvatar');

function setMood(mood) {
  // Clear previous mood classes
  avatar.className = '';

  switch (mood) {
    case 'glow-red':
      avatar.classList.add('glow-red');
      break;
    case 'glow-green':
      avatar.classList.add('glow-green');
      break;
    case 'glow-black':
      avatar.classList.add('glow-black');
      break;
    case 'idle':
      avatar.classList.add('idle');
      break;
    case 'dragon-mode':
      avatar.classList.add('dragon-mode');
      break;
    case 'fire-breath':
      avatar.classList.add('fire-breath');
      // Remove fire-breath after animation duration (1.5s)
      setTimeout(() => avatar.classList.remove('fire-breath'), 1500);
      break;
    case 'stop':
      // Clear all effects
      avatar.className = '';
      break;
    default:
      // No mood change
      break;
  }
}

// Export function to be used in commands.js
module.exports = { setMood };
