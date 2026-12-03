'use strict';
const languageNames = {
  en:'English', af:'Afrikaans', ar:'Arabic', bn:'Bengali', zh:'Chinese (Simplified)', 'zh-TW':'Chinese (Traditional)',
  cs:'Czech', da:'Danish', nl:'Dutch', fi:'Finnish', fr:'French', de:'German', el:'Greek', he:'Hebrew',
  hi:'Hindi', hu:'Hungarian', id:'Indonesian', ga:'Irish', it:'Italian', ja:'Japanese', ko:'Korean', ms:'Malay',
  no:'Norwegian', fa:'Persian', pl:'Polish', pt:'Portuguese', ro:'Romanian', ru:'Russian', st:'Sesotho',
  es:'Spanish', sw:'Swahili', sv:'Swedish', ta:'Tamil', th:'Thai', tr:'Turkish', uk:'Ukrainian',
  ur:'Urdu', vi:'Vietnamese', xh:'isiXhosa', zu:'isiZulu',
  sq:'Albanian', hy:'Armenian', az:'Azerbaijani', eu:'Basque', be:'Belarusian', bs:'Bosnian',
  bg:'Bulgarian', my:'Burmese', ca:'Catalan', ceb:'Cebuano', hr:'Croatian', eo:'Esperanto',
  et:'Estonian', tl:'Filipino', gl:'Galician', ka:'Georgian', gu:'Gujarati', ht:'Haitian Creole',
  haw:'Hawaiian', is:'Icelandic', jv:'Javanese', kn:'Kannada', kk:'Kazakh', km:'Khmer',
  ky:'Kyrgyz', lo:'Lao', la:'Latin', lv:'Latvian', lt:'Lithuanian', lb:'Luxembourgish',
  mk:'Macedonian', ml:'Malayalam', mt:'Maltese', mi:'Māori', mr:'Marathi', mn:'Mongolian',
  ne:'Nepali', ps:'Pashto', pa:'Punjabi', sm:'Samoan', gd:'Scottish Gaelic', sr:'Serbian',
  si:'Sinhala', sk:'Slovak', sl:'Slovenian', su:'Sundanese', tg:'Tajik', te:'Telugu',
  uz:'Uzbek', cy:'Welsh', yi:'Yiddish'
};
const sortedLanguages = Object.entries(languageNames).sort((a,b) => a[1].localeCompare(b[1], 'en'));
const language = document.getElementById('language');
for (const [code,name] of sortedLanguages) language.add(new Option(name,code));
let translationRun = 0;
let originalSections = [];
language.value = 'en';
function resetSections(parts, lang) {
  stopReading();
  sections = parts;
  spokenLanguage = lang;
  listVoices();
  get('section').options.length = 0;
  parts.forEach((part,i) => get('section').add(new Option((i+1)+' · '+part.trimStart().slice(0,52),i)));
  showSection(0);
}
function clearTranslation() {
  translationRun++;
  get('translate').disabled = false;
  get('external').hidden = true;
  get('copy-section').hidden = true;
  get('translation-status').textContent = '';
}
language.addEventListener('change', clearTranslation);
get('setup').addEventListener('submit', () => {
  clearTranslation();
  if (get('source').value.trim()) { originalSections = sections.slice(); spokenLanguage = get('source-language').value; listVoices(); }
});
get('translate').addEventListener('click', async () => {
  clearTranslation();
  const run = translationRun;
  const target = language.value;
  const source = get('source-language').value;
  if (source === target) { resetSections(originalSections.slice(),source); return; }
  let translator;
  try {
    const options = {sourceLanguage:source,targetLanguage:target};
    if (!window.Translator || await Translator.availability(options) === 'unavailable') throw Error();
    if (run !== translationRun) return;
    get('translate').disabled = true;
    get('translation-status').textContent = 'Preparing translation…';
    translator = await Translator.create(options);
    const translated = [];
    for (const part of originalSections) {
      if (run !== translationRun) return;
      get('translation-status').textContent = 'Translating section '+(translated.length+1)+' of '+originalSections.length+'…';
      // Small requests also accommodate long pasted sections.
      const lines = [];
      for (const line of part.split(/\n/)) {
        const pieces = sectionText(line,100);
        const result = [];
        for (const piece of pieces) {
          if (run !== translationRun) return;
          result.push(await translator.translate(piece));
        }
        lines.push(result.join(' '));
      }
      translated.push(lines.join('\n'));
    }
    if (run !== translationRun) return;
    resetSections(translated,target);
    get('translation-status').textContent = 'Showing '+languageNames[target]+'.';
  } catch {
    if (run !== translationRun) return;
    get('translation-status').textContent = 'On-device translation is unavailable for this pair. Open Google Translate and paste the text you want to translate.';
    const link = get('external');
    link.href = 'https://translate.google.com/?sl='+encodeURIComponent(source)+'&tl='+encodeURIComponent(target)+'&op=translate';
    link.hidden = false;
    get('copy-section').hidden = false;
  } finally {
    if (translator && translator.destroy) translator.destroy();
    if (run === translationRun) get('translate').disabled = false;
  }
});
get('copy-section').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(originalSections[current]); get('translation-status').textContent = 'Section copied. Paste it into Google Translate.'; }
  catch { get('translation-status').textContent = 'Select and copy the original text from the input box above.'; }
});
const sourceLanguage = get('source-language');
for (const [code,name] of sortedLanguages) sourceLanguage.add(new Option(name,code));
sourceLanguage.value = 'en';
sourceLanguage.addEventListener('change', () => {
  clearTranslation();
  if (originalSections.length) resetSections(originalSections.slice(),sourceLanguage.value);
});
get('original').addEventListener('click', () => { clearTranslation(); resetSections(originalSections.slice(),sourceLanguage.value); });
const chapterNumber = new URLSearchParams(location.search).get('chapter');
if (/^[1-8]$/.test(chapterNumber)) {
  const localText = location.protocol === 'file:' ? new URLSearchParams(location.hash.slice(1)).get('text') : null;
  const chapterText = localText ? Promise.resolve(localText) : fetch('text/chapter-0'+chapterNumber+'.txt').then(response => {
    if (!response.ok) throw Error();
    return response.text();
  });
  chapterText.then(script => {
    if (get('source').value) return;
    get('source').value = script;
    get('setup').requestSubmit();
  }).catch(() => { get('feedback').textContent='Paste the chapter text here to use device narration.'; });
}
