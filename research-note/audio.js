// The full episode and the excerpts overlap. Keep a single audio stream active.
document.addEventListener('play', event => {
  if (event.target instanceof HTMLAudioElement) {
    for (const player of document.querySelectorAll('audio')) {
      if (player !== event.target) player.pause();
    }
  }
}, true);
document.addEventListener('toggle', event => {
  if (event.target.matches('details.clip') && !event.target.open) {
    event.target.querySelector('audio').pause();
  }
}, true);
