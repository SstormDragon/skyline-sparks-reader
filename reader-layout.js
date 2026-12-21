'use strict';

(() => {
  const query = new URLSearchParams(location.search);
  const get = id => document.getElementById(id);
  const embedded = query.get('view') === 'controls' && window.parent !== window;
  const feed = Boolean(get('source-language') && get('translate') && get('passage'));
  const origin = location.origin;
  const fileView = location.protocol === 'file:';
  const target = fileView ? '*' : origin;
  const allowedOrigin = event => fileView ? event.origin === 'null' : event.origin === origin;

  function installFeed() {
    const status = get('translation-status');
    const activePassage = get('passage');
    const full = document.createElement('div');
    full.className = 'complete-passage';
    full.setAttribute('aria-label','Full read-along');
    activePassage.after(full);
    activePassage.hidden = true;
    get('heading').hidden = true;
    const panel = full.closest('.script-panel');
    const label = panel.querySelector('.eyebrow');
    label.append(' · Full text');
    let last = null, rendered = [];
    function updateReading() {
      if (last !== sections) {
        const fragment = document.createDocumentFragment();
        rendered = sections.map((part,i) => {
          const block = document.createElement('div');
          block.className = 'reading-section';
          block.setAttribute('aria-label','Section '+(i+1));
          for (const text of part.trim().split(/\n\s*\n/u)) {
            if (!text) continue;
            const p = document.createElement('p'); p.textContent = text; block.append(p);
          }
          fragment.append(block);
          return block;
        });
        full.replaceChildren(fragment);
        last = sections;
      }
      for (const [i, block] of rendered.entries()) {
        if (i === current) block.setAttribute('aria-current','true');
        else block.removeAttribute('aria-current');
      }
      const translated = /^Showing\s/.test(status.textContent);
      document.body.classList.toggle('device-translated',translated);
      if (embedded) {
        parent.postMessage({kind:'vt-translation',translated},target);
        reportHeight();
      }
    }
    for (const id of ['source-language','language','rate','pitch']) {
      const el = get(id);
      if (!el) continue;
      const key = 'voxtek.device.'+id;
      try {
        const saved = localStorage.getItem(key);
        if (!((query.has('chapter')) && id === 'source-language') && saved && [...el.options].some(option=>option.value===saved)) el.value=saved;
      } catch {}
      el.addEventListener('change',()=>{try{localStorage.setItem(key,el.value);}catch{}});
    }

    function reportHeight() {
      if (embedded) parent.postMessage({kind:'vt-height',height:Math.ceil(get('main').getBoundingClientRect().bottom + window.scrollY)},target);
    }
    const observer = new MutationObserver(updateReading);
    for (const node of [activePassage,status]) observer.observe(node,{childList:true,subtree:true,characterData:true});
    if (embedded) {
      document.body.classList.add('embedded-device');
      if (query.get('nav') === 'chapters' && !fileView) {
        const oldLabel = get('section')?.closest('label');
        let pages = [];
        try { pages = [...parent.document.querySelectorAll('#script .chapter[data-track]')]; } catch {}
        if (oldLabel && pages.length) {
          const label = document.createElement('label');
          label.append('Chapter');
          const chooser = document.createElement('select');
          chooser.id = 'device-chapter';
          chooser.setAttribute('aria-label','Device narration chapter');
          chooser.add(new Option('Preface · Behind the Chaos', 'prelog'));
          chooser.add(new Option('Prologue · Who the Hell Wrote Me?', 'prologue'));
          pages.forEach((page,index) => {
            const name = index === 0 ? 'A Fourth V' : page.querySelector('h2').textContent;
            chooser.add(new Option((index + 1) + ' · ' + name, String(index + 1)));
          });
          chooser.value = query.get('chapter') || '1';
          chooser.addEventListener('change', () => {
            parent.postMessage({kind:'vt-device-chapter',chapter:chooser.value},target);
          });
          oldLabel.before(label);
          label.append(chooser);
          oldLabel.style.display = 'none';
        }
      }
      window.addEventListener('message', event => {
        if (event.source !== parent || !allowedOrigin(event)) return;
        if (event.data?.kind === 'vt-stop') stopReading();
      });
      get('play').addEventListener('click',()=>{if(playing)parent.postMessage({kind:'vt-playing'},target);});
      new ResizeObserver(reportHeight).observe(get('main'));
    }
    updateReading();
  }

  function installBroadcast() {
    const guide = document.querySelector('.console-grid .guide');
    const recording = get('transport');
    const transcript = get('script');
    const chapterLink = get('language-link');
    if (!(guide && recording && transcript && chapterLink)) return;
    document.body.classList.add('broadcast-wide');
    guide.after(recording);
    recording.classList.add('recording-controls');
    recording.setAttribute('aria-label','Chapter playback controls');
    const section = document.createElement('section');
    section.className = 'device-station';
    section.setAttribute('aria-label','Languages and device narration');
    const title = document.createElement('div');
    title.className = 'console-top';
    const eyebrow = document.createElement('span');
    eyebrow.className = 'eyebrow';
    eyebrow.textContent = 'Languages & device narration';
    title.append(eyebrow);
    const frame = document.createElement('iframe');
    frame.title = 'Original language, translation and device voice';
    frame.className = 'device-frame';
    section.append(title,frame);
    transcript.before(section);
    let previous = '';
    function loadDevice() {
      const url = new URL(chapterLink.href);
      url.searchParams.set('view','controls');
      url.searchParams.set('nav','chapters');
      url.searchParams.set('device-audio','2');
      if (url.href === previous) return;
      previous = url.href;
      transcript.classList.remove('device-translation-visible');
      frame.src = previous;
    }
    new MutationObserver(loadDevice).observe(chapterLink,{attributes:true,attributeFilter:['href']});
    window.addEventListener('message',event=>{
      if (event.source !== frame.contentWindow || !allowedOrigin(event)) return;
      if (event.data?.kind==='vt-device-chapter') {
        if (event.data.chapter === 'prelog') {
          location.assign(new URL('listen-preface.html', location.href).href);
          return;
        }
        if (event.data.chapter === 'prologue') {
          location.assign(new URL('listen-prologue.html', location.href).href);
          return;
        }
        const number = Number(event.data.chapter);
        const buttons = [...guide.querySelectorAll('button.track[data-index]')];
        if (Number.isInteger(number) && number >= 1 && buttons[number - 1]) {
          get('player').pause();
          buttons[number - 1].click();
        }
        return;
      }
      if (event.data?.kind==='vt-height') {
        const height=Number(event.data.height);
        if(Number.isFinite(height)) frame.style.height=Math.max(200,Math.min(1000000,Math.ceil(height)+4))+'px';
      }
      if (event.data?.kind==='vt-playing') get('player').pause();
      if (event.data?.kind==='vt-translation') transcript.classList.toggle('device-translation-visible',event.data.translated===true);
    });
    get('player').addEventListener('play',()=>frame.contentWindow?.postMessage({kind:'vt-stop'},target));
    loadDevice();
  }

  if (feed) installFeed();
  else installBroadcast();

  // The private feed uses on-device narration for text visitors paste.
  if (!fileView && !embedded && (!feed || location.pathname.endsWith('/listen-prologue.html'))) {
    const sdk = document.createElement('script');
    sdk.src = 'https://cdn.responsivevoice.org/sdk/latest/responsivevoice.js';
    sdk.addEventListener('load', () => {
      window.responsiveVoice.init({ apiKey: 'XaTXljc2' }).then(() => {
        document.dispatchEvent(new Event('responsivevoice-ready'));
      }).catch(error => {
        document.dispatchEvent(new Event('responsivevoice-unavailable'));
        console.warn('ResponsiveVoice could not initialize.', error);
      });
    }, { once: true });
    sdk.addEventListener('error', () => document.dispatchEvent(new Event('responsivevoice-unavailable')), { once: true });
    document.body.append(sdk);

    const credit = document.createElement('a');
    credit.href = 'https://responsivevoice.org/';
    credit.textContent = 'Speech by ResponsiveVoice';
    document.querySelector('.signoff')?.append(credit);
  }
})();
