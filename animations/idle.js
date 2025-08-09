const avatar = document.getElementById('drexAvatar');

function blink() {
  avatar.style.opacity = '0';
  setTimeout(() => {
    avatar.style.opacity = '1';
  }, 150);
}

// Random blink every 4-8 seconds
function startIdleAnimation() {
  setInterval(() => {
    blink();
  }, 4000 + Math.random() * 4000);
}

startIdleAnimation();
