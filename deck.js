'use strict';
const slides = Array.from(document.querySelectorAll('.slide'));
const dialog = document.querySelector('#reader');
const dialogContent = document.querySelector('#dialog-content');
const progress = document.querySelector('.progress');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const full = document.querySelector('#full');
const votes = [];
let active = 0;
let trigger = null;
const storageKey = 'family-atlas-thailand-adventure-votes-v2';
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(saved)) votes.push(...saved.slice(-1000).filter(n => Number.isInteger(n) && n >= 0 && n < 3));
} catch {}
const pages = slides.map((slide, index) => {
  const item = document.createElement('a');
  item.href = '#' + slide.id;
  item.setAttribute('aria-label', 'Slide ' + (index + 1) + ', ' + slide.dataset.name);
  item.title = slide.dataset.name;
  progress.append(item);
  return item;
});
function updateSlide(focus = true) {
  const index = slides.findIndex(slide => '#' + slide.id === location.hash);
  active = index >= 0 ? index : 0;
  slides.forEach((slide, i) => {
    slide.hidden = active !== i;
    slide.classList.toggle('arrive', active === i);
    if (i === active) pages[i].setAttribute('aria-current', 'step');
    else pages[i].removeAttribute('aria-current');
  });
  const slide = slides[active];
  slide.scrollTop = 0;
  if (focus) {
    document.getElementById(slide.getAttribute('aria-labelledby'))?.focus({preventScroll:true});
    playLocationSound(slide);
  }
  document.querySelector('#page-now').textContent = String(active + 1).padStart(2, '0');
  document.querySelector('#chapter-name').textContent = slide.dataset.name;
  previous.disabled = active === 0;
  next.disabled = active === slides.length - 1;
  document.title = slide.dataset.name + ' · Thailand in Motion';
}
function moveTo(i) { if (i >= 0 && i < slides.length) location.hash = slides[i].id; }
function showDialog(content, button) {
  trigger = button;
  dialogContent.replaceChildren(content);
  dialogContent.querySelector('h2').id = 'dialog-title';
  dialog.showModal();
  document.querySelector('#dismiss').focus();
}
function openChapters() {
  const box = document.createElement('div');
  const title = document.createElement('h2');
  title.textContent = 'Chapters';
  const list = document.createElement('nav');
  list.className = 'chapter-links';
  slides.forEach((slide,i) => {
    const a = document.createElement('a');
    a.href = '#' + slide.id;
    a.textContent = slide.dataset.name;
    const number = document.createElement('span');
    number.textContent = String(i + 1).padStart(2,'0');
    a.append(number);
    if(i === active) a.setAttribute('aria-current','step');
    a.addEventListener('click',() => {trigger = null; dialog.close(); if(active === i) document.getElementById(slide.getAttribute('aria-labelledby'))?.focus();});
    list.append(a);
  });
  box.append(title,list);
  showDialog(box,document.querySelector('#chapters-button'));
}
function paintVotes() {
  const counts = [0,0,0];
  votes.forEach(index => counts[index]++);
  document.querySelectorAll('.choice').forEach((choice,index) => {
    const value = counts[index];
    choice.querySelector('.count').textContent = value;
    choice.setAttribute('aria-label','Vote for ' + choice.querySelector('strong').textContent + ', ' + value + (value === 1 ? ' vote' : ' votes'));
  });
  const max = Math.max(...counts);
  let status = 'No votes yet';
  if(votes.length) {
    const leaders = counts.map((count,i) => count === max ? i : -1).filter(i => i >= 0);
    const names = ['Canal longtail','Valley bike ride','Canyon paddle'];
    status = votes.length + (votes.length === 1 ? ' vote' : ' votes') + ' · ' + (leaders.length > 1 ? 'Tied for first' : names[leaders[0]] + ' leads');
  }
  document.querySelector('#vote-status').textContent = status;
  document.querySelector('#undo').disabled = !votes.length;
}
function saveVotes() { try {localStorage.setItem(storageKey,JSON.stringify(votes));} catch {} paintVotes(); }
document.querySelectorAll('[data-vote]').forEach(button => button.addEventListener('click',() => {votes.push(Number(button.dataset.vote));saveVotes();}));
document.querySelector('#undo').addEventListener('click',() => {votes.pop();saveVotes();});
document.querySelectorAll('[data-detail]').forEach(button => button.addEventListener('click',() => showDialog(document.getElementById(button.dataset.detail).content.cloneNode(true),button)));
document.querySelector('#dismiss').addEventListener('click',() => dialog.close());
dialog.addEventListener('click',event => {if(event.target !== dialog) return;const b = dialog.getBoundingClientRect();if(event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.close();});
dialog.addEventListener('close',() => {if(trigger?.isConnected) trigger.focus();});
document.querySelector('#chapters-button').addEventListener('click',openChapters);
previous.addEventListener('click',() => moveTo(active-1));
next.addEventListener('click',() => moveTo(active+1));
if(!document.fullscreenEnabled) full.hidden = true;
full.addEventListener('click', async () => {try {if(document.fullscreenElement) await document.exitFullscreen();else await document.documentElement.requestFullscreen();} catch {full.hidden = true;}});
document.addEventListener('fullscreenchange',() => {full.title = document.fullscreenElement ? 'Exit full screen' : 'Enter full screen';full.setAttribute('aria-label',full.title);});
window.addEventListener('hashchange',() => updateSlide());
document.addEventListener('keydown',event => {
  if(dialog.open || film.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const command = {ArrowRight:active+1, PageDown:active+1, ArrowLeft:active-1, PageUp:active-1, Home:0, End:slides.length-1};
  if(event.key in command) {event.preventDefault();moveTo(command[event.key]);}
  else if(event.key === ' ' && !event.target.closest('a,button,input,textarea,select')) {event.preventDefault();moveTo(active+1);}
});
let touch = null;
const stage = document.querySelector('#stage');
stage.addEventListener('touchstart',e => {touch = e.touches.length === 1 && !e.target.closest('a,button') ? [e.touches[0].clientX,e.touches[0].clientY] : null;},{passive:true});
stage.addEventListener('touchcancel',() => {touch = null;},{passive:true});
stage.addEventListener('touchend',e => {
  if(!touch || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX-touch[0], dy = e.changedTouches[0].clientY-touch[1];
  if(Math.abs(dx)>65 && Math.abs(dx)>Math.abs(dy)*1.7) moveTo(active+(dx<0?1:-1));
  touch=null;
},{passive:true});
const soundButton = document.querySelector('#sound');
const film = document.querySelector('#film');
const filmPlayer = document.querySelector('#film-player');
const music = new Audio('./assets/score.mp3');
music.preload = 'none';
music.loop = true;
music.volume = .34;
const effect = new Audio();
effect.preload = 'none';
effect.volume = .65;
let soundOn = false;

function playLocationSound(slide) {
  effect.pause();
  const cue = slide.dataset.sound;
  if (!cue || !soundOn || film.open || document.hidden || slide.classList.contains('view-stay')) return;
  effect.src = './assets/' + cue + '.mp3';
  effect.play().catch(() => {});
}
function syncSound() {
  soundButton.setAttribute('aria-pressed', String(soundOn));
  soundButton.querySelector('span').textContent = soundOn ? 'Sound on' : 'Sound off';
  soundButton.title = soundOn ? 'Mute music and location sounds' : 'Turn on music and location sounds';
  if (soundOn && !film.open && !document.hidden) {
    music.play().catch(() => {});
  } else {
    music.pause();
    effect.pause();
  }
}
soundButton.addEventListener('click', () => {
  soundOn = !soundOn;
  syncSound();
  playLocationSound(slides[active]);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && film.open) filmPlayer.pause();
  syncSound();
});
document.querySelectorAll('.scene-switch button').forEach(button => button.addEventListener('click', () => {
  const slide = button.closest('.expedition');
  const stay = button.dataset.view === 'in';
  if (slide.classList.contains('view-stay') === stay) return;
  slide.classList.toggle('view-stay', stay);
  slide.querySelector('.chapter-out').hidden = stay;
  slide.querySelector('.chapter-in').hidden = !stay;
  slide.querySelector('.field-photo').hidden = stay;
  slide.querySelector('.hotel-art').hidden = !stay;
  slide.setAttribute('aria-labelledby', slide.id + (stay ? '-stay' : '-title'));
  slide.querySelectorAll('[data-view]').forEach(control => control.setAttribute('aria-pressed', String(control === button)));
  playLocationSound(slide);
}));
const trailerButton = document.querySelector('#play-film');
trailerButton.addEventListener('click', () => {
  film.showModal();
  syncSound();
  filmPlayer.currentTime = 0;
  filmPlayer.volume = .75;
  filmPlayer.play().catch(() => {});
});
document.querySelector('#close-film').addEventListener('click', () => film.close());
document.querySelector('#film-route').addEventListener('click', () => film.close());
film.addEventListener('close', () => {
  filmPlayer.pause();
  syncSound();
});
paintVotes();
updateSlide(false);
