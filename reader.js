'use strict';

// Build the broadcast console around the chapters already present in the published page.
function mountBroadcast() {
  const original = document.querySelector('main');
  const chapters = Array.from(original.querySelectorAll('section[data-track]'));
  const synopsis = original.querySelector('.synopsis').textContent;
  const durations = [727, 684, 548, 473, 468, 531, 382, 406];
  const frame = document.createElement('template');
  frame.innerHTML = `<a class="skip" href="#main">Skip to reader</a>
<header class="network"><div class="network-inner"><a class="brand" href="index.html" aria-label="VoxTek Entertainment home"><span class="brand-mark" aria-hidden="true"><i></i><b></b></span><span class="brand-name">VOX<span>TEK</span><small>ENTERTAINMENT</small></span></a><nav aria-label="VoxTek readers"><a href="index.html" aria-current="page">Advanced Reader</a><a href="simplified.html?v=voxtek-simple-2">Simplified Reader</a><a href="custom.html">Private Feed</a></nav><span class="station-id"><svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h3l2-6 3 12 3-15 3 15 2-6h4"></path></svg>Pentagram City</span></div></header>
<main class="shell" id="main">
<section class="feature" aria-labelledby="feature-title">
  <img class="city-art" src="art/pentagram-airwaves.webp" alt="" width="1580" height="674" fetchpriority="high">
  <div class="feature-copy"><p class="eyebrow feature-tag"><i></i> Featured broadcast</p>
  <h1 id="feature-title">Hell on <em>Vinyl</em></h1>
  <p class="feature-genre">A Hazbin Hotel audio serial <span> / </span> SstormDragon</p>
  <p class="synopsis"></p>
  <div class="feature-meta"><span class="rating">Mature</span><span>10 chapter entries</span><span>1h 10m</span></div></div></section><div class="marquee" aria-hidden="true"><span class="rail"></span><p class="vv-filigree" aria-hidden="true"><span class="vv-branch"><span class="vv-eye"><span class="vv-thread"> </span></span><span class="vv-eye"><span class="vv-thread"> </span></span><span class="vv-eye"><span class="vv-thread"> </span></span></span><span class="vv-hotel"><span class="vv-wing"> </span><span class="vv-tower"><span class="vv-window"> </span></span><span class="vv-wing"> </span></span><span class="vv-branch"><span class="vv-eye"><span class="vv-thread"> </span></span><span class="vv-eye"><span class="vv-thread"> </span></span><span class="vv-eye"><span class="vv-thread"> </span></span></span></p><span class="rune">ᛊᛊᛏᛟᚱᛗ</span><span class="rail"></span></div>
<div class="console-grid">
<section id="deck" class="deck" aria-labelledby="tuned-title">
  <div class="console-top"><span class="eyebrow channel-label"><svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-3a9 9 0 0118 0v3"></path><rect x="3" y="12" width="4" height="8" rx="1.5"></rect><rect x="17" y="12" width="4" height="8" rx="1.5"></rect></svg> TTV reader</span><span class="signal" id="signal">Standby</span></div>
  <div class="tuned"><div class="record" aria-hidden="true"><i></i></div><div><p class="eyebrow" id="track-number">Chapter 03</p><h2 id="tuned-title"></h2></div></div>
  <div class="voice-tools"><label>Narrator <select id="narrator"><option value="">Original recording</option></select></label><a id="language-link" href="custom.html">Languages &amp; device voices</a></div>
  <audio id="player" preload="metadata" controls>Audio playback requires an audio-capable browser.</audio>
  <div class="transport" id="transport" hidden>
    <div class="timeline"><label class="visually-hidden" for="seek">Playback position</label><input id="seek" type="range" value="0" min="0" max="1000" step="1" disabled><div class="time"><span id="elapsed">0:00</span><span id="length">0:00</span></div></div>
    <div class="transport-keys"><button class="icon-button step" id="prev" type="button" aria-label="Previous chapter" title="Previous chapter"><svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5v14m14-14L8 12l11 7z"></path></svg></button>
    <button class="primary" id="play" type="button" aria-label="Play chapter"><span class="when-paused"><svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 4 12 8-12 8z" fill="currentColor" stroke="none"></path></svg></span><span class="when-playing"><svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" stroke="none"></path></svg></span><span class="play-label">Play</span></button>
    <button class="icon-button step" id="next" type="button" aria-label="Next chapter" title="Next chapter"><svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5v14M5 5l11 7-11 7z"></path></svg></button>
    <label class="speed-label"><span class="visually-hidden">Playback speed</span><select id="speed" title="Playback speed"><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label></div>
  </div><p id="status" class="status" role="status"></p>
</section>
<aside class="guide"><details id="guide" open><summary><span><svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h11"></path></svg> Chapter guide</span><span class="guide-count">8 recordings <svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7 10 5 5 5-5"></path></svg></span></summary><ol class="track-list"><li><a class="track preface-track" href="#preface" style="text-decoration:none" aria-label="Chapter 1, Behind the Chaos"><span class="track-num">01</span><span class="track-title">Behind the Chaos</span><span class="duration">Live</span></a></li><li><a class="track prologue-track" href="#prologue" style="text-decoration:none" aria-label="Chapter 2, Who the Hell Wrote Me?"><span class="track-num">02</span><span class="track-title">Who the Hell Wrote Me?</span><span class="duration">Device voice</span></a></li></ol></details></aside>
<div class="script-panel" id="script"><div class="script-bar"><span class="eyebrow"><svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v15m0-15C9 3 6 3 2 4v14c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1z"></path></svg> Read along</span><a class="download" id="download" href="audio/chapter-01.mp3" download><svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"></path></svg> Chapter MP3</a></div>
</div></div><div class="marquee" aria-hidden="true"><span class="rail"></span><p class="vv-filigree" aria-hidden="true"><span class="vv-branch"><span class="vv-eye"><span class="vv-thread"> </span></span><span class="vv-eye"><span class="vv-thread"> </span></span><span class="vv-eye"><span class="vv-thread"> </span></span></span><span class="vv-hotel"><span class="vv-wing"> </span><span class="vv-tower"><span class="vv-window"> </span></span><span class="vv-wing"> </span></span><span class="vv-branch"><span class="vv-eye"><span class="vv-thread"> </span></span><span class="vv-eye"><span class="vv-thread"> </span></span><span class="vv-eye"><span class="vv-thread"> </span></span></span></p><span class="rune">ᛞᚱᚨᚷᛟᚾ</span><span class="rail"></span></div></main>
<div id="mini" class="mini" hidden><a href="#deck"><small id="mini-number">Chapter 03</small><span id="mini-title"></span></a><button type="button" id="mini-play" class="mini-play" aria-label="Play chapter"><span class="when-paused"><svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 4 12 8-12 8z" fill="currentColor" stroke="none"></path></svg></span><span class="when-playing"><svg class="icon" aria-hidden="true" viewbox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" stroke="none"></path></svg></span></button></div>
<footer class="signoff"><span>VoxTek Entertainment</span><em>“Trust us with your entertainment.”</em><small>Hell on Vinyl · A Hazbin Hotel fan work by SstormDragon</small></footer>`;
  const view = frame.content;
  view.querySelector('.synopsis').textContent = synopsis;
  const scriptPanel = view.querySelector('.script-panel');
  const list = view.querySelector('.track-list');
  chapters.forEach((page, i) => {
    const h2 = page.querySelector('h2');
    if (page.id === 'chapter-1') h2.textContent = 'A Fourth V — Who’s That Dragon?';
    page.classList.add('chapter');
    page.dataset.duration = String(durations[i] || 0);
    page.hidden = i !== 0;
    scriptPanel.appendChild(page);
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'track';
    button.dataset.index = String(i);
    const time = clock(durations[i]);
    button.setAttribute('aria-label', 'Chapter ' + (i + 3) + ', ' + h2.textContent + ', ' + time);
    for (const [name,value] of [['track-num',String(i + 3).padStart(2,'0')],['track-title',h2.textContent],['duration',time]]) {
      const span = document.createElement('span');
      span.className = name;
      span.textContent = value;
      button.appendChild(span);
    }
    item.appendChild(button);
    list.appendChild(item);
  });
  document.title = 'Hell on Vinyl | TTV reader · VoxTek Entertainment';
  document.querySelector('meta[name="theme-color"]').content = '#101319';
  document.body.insertBefore(view, original);
  original.remove();
}
mountBroadcast();

const byId = id => document.getElementById(id);
const pages = Array.from(document.querySelectorAll('.chapter[data-track]'));
const buttons = Array.from(document.querySelectorAll('button.track[data-index]'));
const audio = byId('player');
const speed = byId('speed');
const narrator = byId('narrator');
let preferredVoice = '';
try { preferredVoice = localStorage.getItem('ttv.narrator') || ''; } catch {}
const seek = byId('seek');
const storageKey = 'skyline-sparks.listen.v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
const introRows = [...document.querySelectorAll('a.preface-track, a.prologue-track')];
const introChapters = {
  preface: {number:'01', title:'Behind the Chaos', player:'listen-preface.html?chapter=prelog'},
  prologue: {number:'02', title:'Who the Hell Wrote Me?', player:'listen-prologue.html?chapter=prologue'}
};
let intro = null;
let active = 0;
let pendingTime = 0;
let ready = false;
let lastSecond = -1;
let deckAbove = false;
let started = false;
let changing = 0;

function clock(seconds) {
  const n = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
}

function length() {
  return ready && Number.isFinite(audio.duration) ? audio.duration : Number(pages[active].dataset.duration);
}

function save() {
  if (!ready || intro) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify({id:pages[active].id, time:audio.currentTime, speed:speed.value, narrator:narrator.value}));
  } catch {}
}

function drawTimeline() {
  const duration = length();
  const position = ready ? audio.currentTime : pendingTime;
  seek.max = String(duration || 1);
  seek.value = String(position);
  seek.style.setProperty('--progress', (duration ? Math.min(100, Math.max(0, position / duration * 100)) : 0) + '%');
  seek.setAttribute('aria-valuetext', clock(position) + ' of ' + clock(Math.round(duration)));
  byId('elapsed').textContent = clock(position);
  byId('length').textContent = clock(Math.round(duration));
}

function drawPlayback() {
  if (intro) { document.body.classList.remove('is-playing'); byId('mini').hidden = true; return; }
  const playing = !audio.paused && !audio.ended;
  const label = playing ? 'Pause' : 'Play';
  document.body.classList.toggle('is-playing', playing);
  byId('signal').textContent = playing ? 'On air' : (audio.ended ? 'Finished' : (started ? 'Paused' : 'Standby'));
  byId('play').querySelector('.play-label').textContent = label;
  for (const id of ['play', 'mini-play']) byId(id).setAttribute('aria-label', label + ' chapter');
  byId('mini').hidden = !(deckAbove && started);
}

function selectIntro(key) {
  if (!Object.hasOwn(introChapters, key) || intro === key) return;
  const chapter = introChapters[key];
  save();
  intro = key;
  changing++;
  ready = started = false;
  audio.pause();
  pages.forEach(page => { page.hidden = true; });
  buttons.forEach(button => button.removeAttribute('aria-current'));
  introRows.forEach(row => {
    if (row.hash === '#' + key) row.setAttribute('aria-current','true');
    else row.removeAttribute('aria-current');
  });
  byId('track-number').textContent = 'Chapter ' + chapter.number;
  byId('tuned-title').textContent = chapter.title;
  byId('transport').hidden = true;
  byId('script').hidden = true;
  byId('mini').hidden = true;
  byId('status').textContent = '';
  narrator.closest('label').hidden = true;
  byId('language-link').href = chapter.player;
  drawPlayback();
  byId('signal').textContent = 'Device voice';
}

function selectChapter(index, time = 0, writeHash = true) {
  if (index < 0 || index >= pages.length) return;
  save();
  intro = null;
  introRows.forEach(row => row.removeAttribute('aria-current'));
  byId('transport').hidden = false;
  byId('script').hidden = false;
  changing++;
  ready = false;
  started = false;
  pendingTime = Number.isFinite(time) ? Math.max(0, time) : 0;
  lastSecond = -1;
  active = index;
  audio.pause();
  const page = pages[index];
  pages.forEach((item, i) => { item.hidden = i !== index; });
  buttons.forEach((button, i) => {
    if (i === index) button.setAttribute('aria-current','true');
    else button.removeAttribute('aria-current');
  });
  const title = page.querySelector('h2').textContent;
  const number = 'Chapter ' + String(index + 3).padStart(2, '0');
  byId('track-number').textContent = byId('mini-number').textContent = number;
  byId('tuned-title').textContent = byId('mini-title').textContent = title;
  narrator.options.length = 1;
  for (const [id, profile] of Object.entries(window.broadcastVoices || {})) {
    if (!profile.chapters.includes(index+1)) continue;
    narrator.add(new Option(profile.label + ' · OpenAI', id));
    if (preferredVoice === id) narrator.value = id;
  }
  narrator.closest('label').hidden = narrator.options.length < 2;
  const recording = narrator.value ? 'audio/'+narrator.value+'/'+page.dataset.track.split('/').pop() : page.dataset.track;
  let languageLink = 'custom.html?chapter='+(index+1);
  if (location.protocol === 'file:') {
    const chapterText = Array.from(page.querySelectorAll('h2,p'), node => node.textContent).join('\n\n');
    languageLink += '#' + new URLSearchParams({text:chapterText});
  }
  byId('language-link').href = languageLink;
  byId('download').setAttribute('href', recording);
  byId('status').textContent = '';
  byId('prev').disabled = index === 0;
  byId('next').disabled = index === pages.length - 1;
  seek.disabled = true;
  audio.src = recording;
  audio.defaultPlaybackRate = audio.playbackRate = Number(speed.value);
  if (writeHash) {
    try { history.replaceState(null, '', '#' + page.id); } catch {}
  }
  drawTimeline();
  drawPlayback();
}

function playTrack() {
  const request = changing;
  const promise = audio.play();
  if (promise && promise.catch) promise.catch(error => {
    if (request !== changing || error.name === 'AbortError') return;
    byId('status').textContent = audio.error ? 'This recording could not load. Open Chapter MP3 to listen.' : 'Playback is paused. Press Play to try again.';
    drawPlayback();
  });
}

function togglePlay() {
  if (!audio.paused && !audio.ended) audio.pause();
  else playTrack();
}

function move(index) {
  const continuePlaying = !intro && !audio.paused && !audio.ended;
  selectChapter(index);
  if (continuePlaying) playTrack();
}

if (Array.from(speed.options).some(option => option.value === saved.speed)) speed.value = saved.speed;
buttons.forEach((button, index) => button.addEventListener('click', () => { if(intro || index !== active) move(index); }));
byId('language-link').addEventListener('click', event => {
  if (!intro) return;
  const station = document.getElementById('device-narration');
  if (station) { event.preventDefault(); station.scrollIntoView({block:'start'}); }
});
byId('prev').addEventListener('click', () => move(active - 1));
byId('next').addEventListener('click', () => move(active + 1));
byId('play').addEventListener('click', togglePlay);
byId('mini-play').addEventListener('click', togglePlay);
narrator.addEventListener('change', () => {
  preferredVoice = narrator.value;
  try { localStorage.setItem('ttv.narrator',preferredVoice); } catch {}
  move(active);
});
speed.addEventListener('change', () => { audio.defaultPlaybackRate = audio.playbackRate = Number(speed.value); save(); });
seek.addEventListener('input', () => {
  if (!ready) return;
  audio.currentTime = Number(seek.value);
  drawTimeline();
  save();
});
audio.addEventListener('loadedmetadata', () => {
  if (intro || !Number.isFinite(audio.duration)) return;
  audio.currentTime = Math.min(pendingTime, audio.duration);
  audio.playbackRate = Number(speed.value);
  ready = true;
  seek.disabled = false;
  drawTimeline();
  save();
});
audio.addEventListener('timeupdate', () => {
  if (!ready) return;
  drawTimeline();
  const second = Math.floor(audio.currentTime);
  if (second !== lastSecond) { lastSecond = second; save(); }
});
audio.addEventListener('playing', () => { if (intro) return; started = true; byId('status').textContent = ''; drawPlayback(); });
audio.addEventListener('play', drawPlayback);
audio.addEventListener('pause', () => { drawPlayback(); save(); });
audio.addEventListener('error', () => { if (intro) return; byId('status').textContent = 'This recording could not load. Open Chapter MP3 to listen.'; drawPlayback(); });
audio.addEventListener('ended', () => {
  if (intro) return;
  if (active + 1 === pages.length) { byId('status').textContent = 'End of Hell on Vinyl.'; drawPlayback(); return; }
  selectChapter(active + 1);
  playTrack();
});
window.addEventListener('pagehide', save);
window.addEventListener('hashchange', () => {
  const key = location.hash.slice(1);
  if (Object.hasOwn(introChapters, key)) { selectIntro(key); return; }
  const index = pages.findIndex(page => '#' + page.id === location.hash);
  if (index >= 0 && (intro || index !== active)) move(index);
  else if (intro && !location.hash) selectChapter(active, 0, false);
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    const entry = entries[0];
    deckAbove = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
    drawPlayback();
  });
  observer.observe(byId('transport'));
}
byId('guide').open = !window.matchMedia('(max-width:760px)').matches;
const linked = pages.findIndex(page => '#' + page.id === location.hash);
const previous = pages.findIndex(page => page.id === saved.id);
const initial = linked >= 0 ? linked : Math.max(0, previous);
const initialIntro = location.hash.slice(1);
if (Object.hasOwn(introChapters, initialIntro)) selectIntro(initialIntro);
else selectChapter(initial, initial === previous && (saved.narrator || '') === preferredVoice && Number.isFinite(saved.time) ? saved.time : 0, linked >= 0);
audio.controls = false;
