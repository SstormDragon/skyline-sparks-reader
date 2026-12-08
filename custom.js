'use strict';

// Save offsets into the original text so punctuation and line breaks survive sectioning.
function sectionText(text, limit) {
  if (!text.trim()) return [];
  const ends = [];
  if (typeof Intl.Segmenter === 'function') {
    for (const item of new Intl.Segmenter(undefined, {granularity:'word'}).segment(text)) {
      if (item.isWordLike) ends.push(item.index);
    }
  } else {
    for (const word of text.matchAll(/\S+/gu)) ends.push(word.index);
  }
  if (!ends.length) return [text];
  ends.push(text.length);
  const parts = [];
  let first = 0;
  while (first < ends.length - 1) {
    let next = Math.min(first + limit, ends.length - 1);
    if (next < ends.length - 1) {
      const minimum = first + Math.ceil(limit / 2);
      let sentence = 0;
      for (let i = next; i >= minimum; i--) {
        const before = text.slice(ends[i-1], ends[i]);
        if (/\n[\t \r]*\n/u.test(before)) { next = i; sentence = 0; break; }
        if (!sentence && /[.!?。！？…][”’"'»)\]]*\s*$/u.test(before)) sentence = i;
      }
      if (sentence) next = sentence;
    }
    parts.push(text.slice(first === 0 ? 0 : ends[first], ends[next]));
    first = next;
  }
  return parts;
}

function speechChunks(text) {
  // Keep utterances short for mobile speech engines, including text without spaces.
  const chunks = [];
  for (const part of sectionText(text, 22)) {
    const chars = Array.from(part);
    let i = 0;
    while (i < chars.length) {
      let end = Math.min(i + 180, chars.length);
      if (end < chars.length) {
        let boundary = end;
        while (boundary > i + 90 && !/\s/u.test(chars[boundary - 1])) boundary--;
        if (boundary > i + 90) end = boundary;
      }
      const chunk = chars.slice(i, end).join('').trim();
      if (chunk) chunks.push(chunk);
      i = end;
    }
  }
  return chunks;
}

const get = id => document.getElementById(id);
const synth = window.speechSynthesis;
const available = Boolean(synth && window.SpeechSynthesisUtterance);
let sections = [], chunks = [], current = 0, position = 0, generation = 0;
let playing = false, utterance = null, spokenOffset = 0;
let startTimer = 0, voiceStartTimer = 0, lastCancel = -Infinity;
let requestedVoice = '';
const queueSettlingMs = 120;
const voiceStartLimitMs = 3800;
function stopReading() {
  generation++;
  playing = false;
  clearTimeout(startTimer);
  clearTimeout(voiceStartTimer);
  startTimer = voiceStartTimer = 0;
  if (available && utterance) {
    utterance.onstart = utterance.onend = utterance.onerror = null;
    utterance = null;
    lastCancel = performance.now();
    synth.cancel();
  }
  get('play').textContent = (position || spokenOffset) ? 'Resume' : 'Listen';
}
function showSection(index) {
  current = index;
  position = 0;
  spokenOffset = 0;
  chunks = speechChunks(sections[current]);
  get('section').value = String(index);
  get('heading').textContent = 'Section ' + (index + 1);
  get('passage').textContent = sections[index].trim();
  get('speech-status').textContent = available ? '' : 'Speech playback is unavailable in this browser.';
  get('play').disabled = !available;
  get('play').textContent = playing ? 'Pause' : 'Listen';
}
function speakNext(wantedVoice = '', retried = false) {
  if (!playing) return;
  if (position >= chunks.length) {
    if (current + 1 < sections.length) showSection(current + 1);
    else {
      position = 0;
      spokenOffset = 0;
      stopReading();
      get('speech-status').textContent = 'End of text.';
      return;
    }
  }
  const voice = synth.getVoices().find(v => v.voiceURI === wantedVoice);
  if (wantedVoice && !voice) {
    stopReading();
    get('speech-status').textContent = 'That voice is no longer available. Choose another voice, then press Resume.';
    return;
  }
  const token = generation;
  const part = chunks[position];
  const startOffset = Number.isInteger(spokenOffset) && spokenOffset > 0 && spokenOffset < part.length && part.slice(spokenOffset).trim() ? spokenOffset : 0;
  const segment = new SpeechSynthesisUtterance(part.slice(startOffset));
  utterance = segment;
  const voiceName = voice?.name || 'the device default voice';
  const currentAttempt = () => token === generation && utterance === segment;
  function failed(message, retryable) {
    if (!currentAttempt()) return;
    clearTimeout(voiceStartTimer);
    voiceStartTimer = 0;
    if (!retryable || retried) {
      stopReading();
      get('play').textContent = 'Resume';
      get('speech-status').textContent = message;
      return;
    }
    segment.onstart = segment.onend = segment.onerror = null;
    utterance = null;
    lastCancel = performance.now();
    synth.cancel();
    get('speech-status').textContent = 'Retrying ' + voiceName + '…';
    startTimer = setTimeout(() => {
      if (token === generation && playing) speakNext(wantedVoice, true);
    }, queueSettlingMs);
  }
  if (voice) {
    segment.voice = voice;
    segment.lang = voice.lang;
  } else if (spokenLanguage) segment.lang = spokenLanguage;
  segment.rate = Number(get('rate').value);
  segment.pitch = Number(get('pitch')?.value || 1);
  segment.onstart = () => {
    if (token !== generation || utterance !== segment) return;
    clearTimeout(voiceStartTimer);
    voiceStartTimer = 0;
    get('speech-status').textContent = 'Reading with ' + voiceName + '.';
  };
  segment.onboundary = event => {
    if (!currentAttempt() || !Number.isInteger(event.charIndex) || event.charIndex < 0) return;
    const offset = startOffset + event.charIndex;
    if (offset >= spokenOffset && offset < part.length) spokenOffset = offset;
  };
  segment.onend = () => {
    if (token !== generation || utterance !== segment) return;
    clearTimeout(voiceStartTimer);
    voiceStartTimer = 0;
    utterance = null;
    position++;
    spokenOffset = 0;
    speakNext(wantedVoice);
  };
  segment.onerror = event => {
    failed('Your browser could not play ' + voiceName + '. Choose another voice and press Resume.', ['interrupted','canceled'].includes(event.error));
  };
  voiceStartTimer = setTimeout(() => {
    failed(voiceName + ' did not start on this device. Choose another voice and press Resume to keep your place.', true);
  }, voiceStartLimitMs);
  try {
    if (synth.paused) synth.resume();
    synth.speak(segment);
  } catch {
    failed('Your browser could not start ' + voiceName + '. Choose another voice and press Resume.', false);
  }
}
let spokenLanguage = 'en';
const noveltyVoice = /\b(?:bad news|good news|badnews|goodnews|albert|bahh?|bells|boing|bubbles|cellos|deranged|hysterical|jester|junior|kathy|organ|pipe organ|princess|raspberries|trinoids|whisper|wobble|zarvox|superstar|eddy novelty)\b/i;
function listVoices() {
  const select = get('voice'), selected = requestedVoice || select.value;
  select.options.length = 0;
  select.add(new Option('Device default', ''));
  if (!available) return;
  const base = spokenLanguage.toLowerCase().split('-')[0];
  const seen = new Set();
  for (const voice of synth.getVoices()) {
    const lang = voice.lang.replace(/_/g,'-').toLowerCase();
    const key = lang + '/' + voice.name.toLowerCase();
    if (lang.split('-')[0] !== base || noveltyVoice.test(voice.name) || seen.has(key)) continue;
    seen.add(key);
    select.add(new Option(voice.name + ' · ' + voice.lang, voice.voiceURI));
  }
  if ([...select.options].some(option => option.value === selected)) select.value = selected;
}
if (available) { listVoices(); synth.addEventListener('voiceschanged', listVoices); }
get('setup').addEventListener('submit', event => {
  event.preventDefault();
  const result = sectionText(get('source').value, Number(get('size').value));
  if (!result.length) { get('feedback').textContent = 'Paste some text first.'; return; }
  stopReading();
  sections = result;
  const select = get('section');
  select.options.length = 0;
  sections.forEach((part, i) => select.add(new Option((i+1) + ' · ' + part.trimStart().slice(0,52).replace(/\s+/g,' '), i)));
  get('result').hidden = false;
  get('feedback').textContent = sections.length + (sections.length === 1 ? ' section ready.' : ' sections ready.');
  showSection(0);
  select.focus();
});
get('voice').addEventListener('change', () => {
  requestedVoice = get('voice').value;
  const wasPlaying = playing;
  stopReading();
  const name = get('voice').selectedOptions[0]?.textContent || 'Device default';
  if (wasPlaying) beginReading(requestedVoice, 'Switching to ' + name + '…');
  else get('speech-status').textContent = 'Selected ' + name + '. Press ' + get('play').textContent + ' to listen.';
});
get('section').addEventListener('change', () => { stopReading(); showSection(Number(get('section').value)); });
function beginReading(choice, message = 'Starting selected voice…') {
  playing = true;
  get('play').textContent = 'Pause';
  get('speech-status').textContent = message;
  const token = generation;
  const delay = queueSettlingMs - (performance.now() - lastCancel);
  if (delay > 0) {
    startTimer = setTimeout(() => {
      if (playing && token === generation) speakNext(choice);
    },delay);
  } else {
    speakNext(choice);
  }
}
get('play').addEventListener('click', () => {
  if (playing) { stopReading(); get('play').textContent = 'Resume'; return; }
  beginReading(get('voice').value);
});
window.addEventListener('pagehide', stopReading);
