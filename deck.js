const screen = document.querySelector('#cover');
const preview = document.querySelector('#preview');
const feature = document.querySelector('#feature');
const watch = document.querySelector('#watch');
const motion = document.querySelector('#motion');
const note = document.querySelector('#playback-note');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let showingFeature = false;
function syncPreviewButton() {
  const paused = preview.paused;
  motion.setAttribute('aria-label', paused ? 'Play background footage' : 'Pause background footage');
  motion.firstElementChild.textContent = paused ? '▷' : 'Ⅱ';
}
function startPreview() {
  if (reduced.matches || showingFeature) return;
  preview.src = './assets/lagoon-loop.mp4';
  preview.play().then(() => { motion.hidden = false; }).catch(() => {});
}
preview.addEventListener('play', syncPreviewButton);
preview.addEventListener('pause', syncPreviewButton);
motion.addEventListener('click', () => {
  if (preview.paused) preview.play().catch(() => {}); else preview.pause();
});
watch.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showingFeature = true;
  preview.pause();
  feature.hidden = false;
  screen.classList.add('playing');
  feature.muted = false;
  feature.focus({preventScroll:true});
  feature.play().catch(() => {
    note.replaceChildren();
    const link = document.createElement('a');
    link.href = watch.href;
    link.textContent = 'Open the MP4 directly';
    note.append('Use the player controls to start, or ', link, '.');
  });
});
feature.addEventListener('playing', () => { note.replaceChildren(); });
function showCredits() {
  if (location.hash === '#credits') document.querySelector('#credit-details').open = true;
}
window.addEventListener('hashchange', showCredits);
document.querySelector('a[href="#credits"]').addEventListener('click', () => { document.querySelector('#credit-details').open = true; });
reduced.addEventListener('change', () => {
  if (reduced.matches) { preview.pause(); motion.hidden = true; } else startPreview();
});
showCredits();
startPreview();
