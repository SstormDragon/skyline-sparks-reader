'use strict';
const pages = [...document.querySelectorAll('section[data-track]')];
const chapters = document.querySelector('#chapters');
const speed = document.querySelector('#speed');
const player = document.querySelector('#player');
const download = document.querySelector('#download');
const statusLine = document.querySelector('#status');
const storageKey = 'skyline-sparks.listen.v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
let active = 0;
let ready = false;
let pendingTime = 0;
let lastSecond = -1;
for (const [index, page] of pages.entries()) {
  chapters.add(new Option((index + 1) + '. ' + page.querySelector('h2').textContent, index));
}
if ([...speed.options].some(option => option.value === saved.speed)) speed.value = saved.speed;
function save() {
  if (!ready) return;
  try { localStorage.setItem(storageKey, JSON.stringify({id:pages[active].id, time:player.currentTime, speed:speed.value})); } catch {}
}
function selectChapter(index, time = 0) {
  ready = false;
  pendingTime = time;
  lastSecond = -1;
  active = index;
  pages.forEach((page, i) => { page.hidden = i !== index; });
  const page = pages[index];
  chapters.value = String(index);
  download.href = page.dataset.track;
  statusLine.textContent = '';
  player.src = page.dataset.track;
  player.defaultPlaybackRate = Number(speed.value);
  player.playbackRate = Number(speed.value);
  try { history.replaceState(null, '', '#' + page.id); } catch {}
}
chapters.addEventListener('change', () => selectChapter(Number(chapters.value)));
player.addEventListener('loadedmetadata', () => {
  player.currentTime = Math.max(0, Math.min(pendingTime, player.duration || 0));
  player.playbackRate = Number(speed.value);
  ready = true;
  save();
});
speed.addEventListener('change', () => { player.defaultPlaybackRate = player.playbackRate = Number(speed.value); save(); });
player.addEventListener('timeupdate', () => {
  const second = Math.floor(player.currentTime);
  if (second !== lastSecond) { lastSecond = second; save(); }
});
player.addEventListener('pause', save);
window.addEventListener('pagehide', save);
player.addEventListener('error', () => { statusLine.textContent = 'This track could not load. Try the chapter MP3 link.'; });
player.addEventListener('ended', () => {
  if (active + 1 === pages.length) { statusLine.textContent = 'End of Skyline Sparks.'; return; }
  selectChapter(active + 1);
  player.play().catch(() => { statusLine.textContent = 'Press play to start the next chapter.'; });
});
const linked = pages.findIndex(page => location.hash === '#' + page.id);
const previous = pages.findIndex(page => page.id === saved.id);
const initial = linked >= 0 ? linked : Math.max(0, previous);
selectChapter(initial, initial === previous && Number.isFinite(saved.time) ? saved.time : 0);
