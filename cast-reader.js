'use strict';

(() => {
  const chapter = document.getElementById('chapter-1');
  const recording = document.getElementById('player');
  const panel = document.createElement('section');
  panel.className = 'cast-reader';
  panel.setAttribute('aria-label', 'Chapter 3 cast narration');
  panel.innerHTML = `
    <button type="button" class="primary" disabled>Play chapter with cast</button>
    <div class="cast-settings" role="group" aria-label="Cast voices"><p class="cast-voices-heading">Cast voices</p><div class="cast-voices"></div><label class="cast-engine"><input type="checkbox" id="cast-server-only" disabled> Server-only cast audio</label><small id="cast-engine-note">Uses your ResponsiveVoice server allowance when enabled. Other players are unchanged.</small></div>
    <p class="status" role="status">Loading ResponsiveVoice…</p>`;
  document.getElementById('deck').append(panel);
  const button = panel.querySelector('button');
  const status = panel.querySelector('[role="status"]');
  const serverOnly = panel.querySelector('#cast-server-only');
  const engineNote = panel.querySelector('#cast-engine-note');
  const engineKey = 'voxtek.cast.serverOnly';
  let serverEnabledForRun = false;
  const defaults = {
    Narrator: 'Australian Male',
    Velvette: 'UK English Female',
    Vox: 'US English Male',
    Valentino: 'Latin Male',
    Vine: 'Dutch Female',
  };
  const selects = new Map();
  const lines = [];
  for (const paragraph of chapter.querySelectorAll('p')) {
    let previous;
    for (const node of paragraph.childNodes) {
      const speaker = node.dataset?.speaker || 'Narrator';
      if (previous?.speaker === speaker) {
        previous.text += node.textContent;
      } else {
        previous = { speaker, text: node.textContent };
        lines.push(previous);
      }
    }
  }
  const queue = lines.filter(line => line.text.trim());
  let playing = false;
  let generation = 0;
  let watchdog;

  function stop(message = '') {
    if (!playing) return;
    playing = false;
    generation++;
    clearTimeout(watchdog);
    button.textContent = 'Play chapter with cast';
    status.textContent = message;
    try { window.responsiveVoice.cancel(); }
    finally {
      if (serverEnabledForRun) {
        serverEnabledForRun = false;
        window.responsiveVoice.setForceFallback(false);
      }
      serverOnly.disabled = typeof window.responsiveVoice.setForceFallback !== 'function';
    }
  }

  function read(index, session) {
    if (session !== generation) return;
    if (index === queue.length) {
      stop('End of Chapter 3.');
      return;
    }
    const { speaker, text } = queue[index];
    status.textContent = speaker;
    const failed = () => {
      if (session === generation) stop('Voice playback failed. Try another cast voice or use the chapter recording.');
    };
    watchdog = setTimeout(failed, 25000);
    try {
      window.responsiveVoice.speak(text.trim(), selects.get(speaker).value, {
        rate: Number(document.getElementById('speed').value),
        onstart() { if (session === generation) clearTimeout(watchdog); },
        onend() {
          if (session !== generation) return;
          clearTimeout(watchdog);
          setTimeout(() => read(index + 1, session), 0);
        },
        onerror: failed,
      });
    } catch { failed(); }
  }

  button.addEventListener('click', () => {
    if (playing) {
      stop('Cast narration stopped.');
      return;
    }
    if (serverOnly.checked && !serverOnly.disabled) {
      try {
        window.responsiveVoice.setForceFallback(true);
        serverEnabledForRun = true;
      } catch {
        status.textContent = 'Could not enable server-only cast audio.';
        return;
      }
    }
    serverOnly.disabled = true;
    recording.pause();
    document.querySelector('.device-frame')?.contentWindow?.postMessage({kind:'vt-stop'}, location.origin);
    playing = true;
    button.textContent = 'Stop cast narration';
    read(0, ++generation);
  });
  recording.addEventListener('play', () => stop());
  window.addEventListener('message', event => {
    if (event.origin === location.origin && event.source === document.querySelector('.device-frame')?.contentWindow && event.data?.kind === 'vt-playing') stop();
  });
  window.addEventListener('pagehide', () => stop());
  function syncChapter() {
    panel.hidden = chapter.hidden || location.protocol === 'file:';
    if (panel.hidden) stop();
  }
  new MutationObserver(syncChapter).observe(chapter, {attributes:true, attributeFilter:['hidden']});
  syncChapter();

  function unavailable() {
    status.textContent = 'ResponsiveVoice is unavailable. You can still play the chapter recording.';
  }
  document.addEventListener('responsivevoice-unavailable', unavailable, {once:true});
  document.addEventListener('responsivevoice-ready', () => {
    const names = window.responsiveVoice.getVoices().map(voice => voice.name).filter(Boolean);
    if (!names.length) { unavailable(); return; }
    for (const [speaker, preferred] of Object.entries(defaults)) {
      const label = document.createElement('label');
      label.append(speaker);
      const select = document.createElement('select');
      for (const name of names) select.add(new Option(name, name));
      const key = 'voxtek.cast.' + speaker;
      let saved;
      try { saved = localStorage.getItem(key); } catch {}
      const choice = [saved, preferred, 'UK English Female'].find(name => names.includes(name));
      select.value = choice || names[0];
      select.addEventListener('change', () => {
        try { localStorage.setItem(key, select.value); } catch {}
      });
      label.append(select);
      panel.querySelector('.cast-voices').append(label);
      selects.set(speaker, select);
    }
    if (typeof window.responsiveVoice.setForceFallback === 'function') {
      serverOnly.disabled = false;
      try { serverOnly.checked = localStorage.getItem(engineKey) === 'true'; } catch {}
      serverOnly.addEventListener('change', () => {
        try { localStorage.setItem(engineKey, String(serverOnly.checked)); } catch {}
      });
    } else {
      engineNote.textContent = 'Server-only mode is unavailable in this browser session.';
    }
    status.textContent = '';
    button.disabled = false;
  }, {once:true});
})();
