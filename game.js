/* The game: the rug (home), sewing a picture, finding things in it, the mixed round, the shagai race, and the grown-ups' corner. */
{
  const $ = s => document.querySelector(s);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const move = (el, frames, o) => calm || !el?.animate ? null : el.animate(frames, o);

  const WORD = {}, PIC = {};
  for (const p of PICS) { PIC[p.id] = p; for (const [k, mn, tr, de, en, x, y, s, f] of p.w) WORD[k] = { k, mn, tr, de, en, x, y, s, f, p }; }
  for (const [k, mn, tr, de, en] of GLUE) WORD[k] = { k, mn, tr, de, en };
  const keys = p => p.w.map(w => w[0]);
  const vk = k => k + (WORD[k].p?.vo || ''), several = k => /\s/.test(WORD[k].mn); // the key of its recording; more than one word?
  const everyWord = [...GLUE.map(g => g[0]), ...PICS.flatMap(keys)], missing = () => everyWord.filter(k => !Voice.has(vk(k)));

  /* ---------- texts for grown-ups ---------- */
  const OWN = !self.claude?.use; // the game on its own website, not on claude.ai: recordings stay on the device
  const T = {
    en: {
      grown: 'For grown-ups', close: 'Close', back: 'Back to the rug', read: 'Read aloud', hear: 'Hear it again',
      noteT: 'The game has no voice yet', noteP: 'Read the word in the bubble aloud. Or record your voice once, and the game says the words itself.', noteB: 'Record my voice', noteN: n => `${n} words have no voice yet`, noteQ: 'Until you record them, read them aloud from the bubble.',
      dinner: 'Three words for dinner tonight', voice: 'The voice in the game', voice1: 'Record each word once; a word takes about five seconds. Everyone you share the game with hears this voice.',
      count: (a, b) => `${a} of ${b} recorded`, start: 'Start recording', rest: 'Record the rest', over: 'Record all again', memo: 'Use a voice memo',
      memoP: 'Start a voice memo on your phone, come back here and read this list in order, with a short pause after each line. Then choose the file. On an iPhone, first put it in Files: Share, then Save to Files.', memoF: 'Choose the voice memo',
      memoBad: (a, b) => `Found ${a} words, but the list has ${b}. Leave a longer pause after each line and try again.`, memoOk: n => `${n} words saved. Tap the blue buttons below to check them.`, memoErr: 'This file could not be read. A voice memo (.m4a), MP3 or WAV works.', memoWait: 'Cutting the memo into words …',
      noMic: 'No microphone here. The Claude phone app does not offer one: open the game in a browser, for example on a laptop, or use a voice memo.', again: 'Allow the microphone, then tap “Start recording” once more.',
      all: 'All words', phrases: 'Phrases', play: 'Play', rec: 'Record', redo: 'Record again', reset: 'Start again', resetQ: 'Start the game again?', resetP: 'All sewn pieces come off the pictures. Your recordings stay.', resetN: 'Keep playing', resetD: 'The rug is empty again', resetB: 'Bring the old rug back', resetU: 'You can bring back the last rug, with everything that was sewn on it.', noSave: 'This recording could not be saved.',
      say: 'Say it now', got: 'Got it', prev: 'Previous', skip: 'Skip', raceN: 'Shagai race', mixN: 'Mixed round', need: 'Sew four words first',
      voice1O: 'Record each word once; a word takes about five seconds. The recordings stay on this device and are sent to nobody.',
      noMicO: 'The microphone is not available. If you opened the link inside Messenger or Facebook, open it in Safari or Chrome. Or use a voice memo.',
      copy: 'A copy of your voice', copyP: 'Save the recordings as a file. Then nothing is lost, and you can load them on another tablet or send them to the family.', copyS: 'Save voice file', copyL: 'Load voice file',
      ios: 'On an iPhone or iPad, add the game to the Home Screen first (Share, then Add to Home Screen) and record there. Safari can delete recordings after a week without playing.',
      in: n => `${n} words loaded.`, notIn: 'This is not a voice file from this game.', dup: (a, b) => `${a} of the ${b} words in this file are already recorded here.`, dupAll: 'Replace them', dupNew: 'Only add the missing ones'
    },
    de: {
      grown: 'Für Erwachsene', close: 'Schliessen', back: 'Zurück zum Teppich', read: 'Vorlesen', hear: 'Nochmals hören',
      noteT: 'Das Spiel hat noch keine Stimme', noteP: 'Lies das Wort in der Blase vor. Oder nimm deine Stimme einmal auf, dann spricht das Spiel selbst.', noteB: 'Stimme aufnehmen', noteN: n => `${n} Wörter haben noch keine Stimme`, noteQ: 'Bis du sie aufnimmst, lies sie aus der Blase vor.',
      dinner: 'Drei Wörter fürs Abendessen', voice: 'Die Stimme im Spiel', voice1: 'Jedes Wort einmal aufnehmen, das dauert etwa fünf Sekunden pro Wort. Alle, mit denen du das Spiel teilst, hören diese Stimme.',
      count: (a, b) => `${a} von ${b} aufgenommen`, start: 'Aufnahme starten', rest: 'Rest aufnehmen', over: 'Alles neu aufnehmen', memo: 'Sprachmemo verwenden',
      memoP: 'Starte auf dem Handy eine Sprachmemo, komm hierher zurück und lies die Liste der Reihe nach vor, mit einer kurzen Pause nach jeder Zeile. Wähle danach die Datei. Auf dem iPhone zuerst in Dateien ablegen: Teilen, dann In Dateien sichern.', memoF: 'Sprachmemo wählen',
      memoBad: (a, b) => `${a} Wörter gefunden, die Liste hat aber ${b}. Mach nach jeder Zeile eine längere Pause und versuch es nochmals.`, memoOk: n => `${n} Wörter gespeichert. Mit den blauen Knöpfen unten kannst du sie prüfen.`, memoErr: 'Diese Datei liess sich nicht lesen. Es gehen Sprachmemos (.m4a), MP3 und WAV.', memoWait: 'Die Memo wird in Wörter geschnitten …',
      noMic: 'Hier gibt es kein Mikrofon. Die Claude-App auf dem Handy bietet keines an: Öffne das Spiel im Browser, zum Beispiel am Laptop, oder verwende eine Sprachmemo.', again: 'Erlaube das Mikrofon und tippe dann nochmals auf «Aufnahme starten».',
      all: 'Alle Wörter', phrases: 'Sätze', play: 'Abspielen', rec: 'Aufnehmen', redo: 'Neu aufnehmen', reset: 'Neu beginnen', resetQ: 'Das Spiel neu beginnen?', resetP: 'Alle angenähten Teile kommen von den Bildern weg. Deine Aufnahmen bleiben.', resetN: 'Weiterspielen', resetD: 'Der Teppich ist wieder leer', resetB: 'Alten Teppich zurückholen', resetU: 'Du kannst den letzten Teppich zurückholen, mit allem, was angenäht war.', noSave: 'Diese Aufnahme liess sich nicht speichern.',
      say: 'Jetzt sprechen', got: 'Gespeichert', prev: 'Zurück', skip: 'Überspringen', raceN: 'Schagai-Rennen', mixN: 'Gemischte Runde', need: 'Zuerst vier Wörter annähen',
      voice1O: 'Jedes Wort einmal aufnehmen, das dauert etwa fünf Sekunden pro Wort. Die Aufnahmen bleiben auf diesem Gerät und werden an niemanden geschickt.',
      noMicO: 'Das Mikrofon ist nicht verfügbar. Falls du den Link in Messenger oder Facebook geöffnet hast, öffne ihn in Safari oder Chrome. Oder verwende eine Sprachmemo.',
      copy: 'Eine Kopie deiner Stimme', copyP: 'Sichere die Aufnahmen als Datei. So geht nichts verloren, und du kannst sie auf einem anderen Tablet laden oder der Familie schicken.', copyS: 'Stimmdatei sichern', copyL: 'Stimmdatei laden',
      ios: 'Auf iPhone oder iPad das Spiel zuerst zum Home-Bildschirm hinzufügen (Teilen, dann Zum Home-Bildschirm) und dort aufnehmen. Safari kann Aufnahmen löschen, wenn eine Woche lang nicht gespielt wird.',
      in: n => `${n} Wörter geladen.`, notIn: 'Das ist keine Stimmdatei aus diesem Spiel.', dup: (a, b) => `${a} der ${b} Wörter in dieser Datei sind hier schon aufgenommen.`, dupAll: 'Ersetzen', dupNew: 'Nur fehlende ergänzen'
    },
    mn: {
      grown: 'Аав ээжид', close: 'Хаах', back: 'Ширдэг рүү буцах', read: 'Чангаар уншаарай', hear: 'Дахин сонсох',
      noteT: 'Тоглоом одоогоор дуугүй байна', noteP: 'Бөмбөлөг доторх үгийг чангаар уншиж өгөөрэй. Эсвэл хоолойгоо нэг удаа бичвэл тоглоом үгсийг өөрөө хэлнэ.', noteB: 'Хоолойгоо бичих', noteN: n => `${n} үг таны хоолойг хүлээж байна`, noteQ: 'Бичих хүртлээ бөмбөлөг доторх үгийг чангаар уншиж өгөөрэй.',
      dinner: 'Өнөө орой хэрэглэх гурван үг', voice: 'Тоглоомын хоолой', voice1: 'Үг бүрийг нэг удаа бичнэ, нэг үгэнд таван секунд орчим орно. Тоглоомыг хуваалцсан хүн бүр энэ хоолойг сонсоно.',
      count: (a, b) => `Бичсэн: ${a} / ${b}`, start: 'Бичиж эхлэх', rest: 'Дутууг нь бичих', over: 'Бүгдийг дахин бичих', memo: 'Дуу бичлэгийн файл ашиглах',
      memoP: 'Утасныхаа дуу бичигчийг асаагаад энд буцаж ирээрэй. Доорх жагсаалтыг дарааллаар нь, мөр бүрийн дараа түр завсарлан уншаад файлаа сонгоорой. iPhone дээр бол бичлэгээ эхлээд Files апп-д хадгална.', memoF: 'Дуу бичлэгээ сонгох',
      memoBad: (a, b) => `${a} үг олдсон боловч жагсаалтад ${b} үг байна. Мөр бүрийн дараа арай удаан завсарлаад дахин оролдоорой.`, memoOk: n => `${n} үг хадгалагдлаа. Доорх цэнхэр товчоор сонсож шалгаарай.`, memoErr: 'Энэ файлыг уншиж чадсангүй. Утасны дуу бичлэг (.m4a), MP3 эсвэл WAV файл тохирно.', memoWait: 'Бичлэгийг үг үгээр нь салгаж байна …',
      noMic: 'Энд микрофон ашиглах боломжгүй. Claude апп утсан дээр микрофон өгдөггүй тул тоглоомоо хөтөч дээр, жишээ нь зөөврийн компьютер дээр нээгээрэй. Эсвэл дуу бичлэгийн файл ашиглаарай.', again: 'Микрофоныг зөвшөөрөөд «Бичиж эхлэх» товчийг дахин дараарай.',
      all: 'Бүх үг', phrases: 'Хэллэгүүд', play: 'Тоглуулах', rec: 'Бичих', redo: 'Дахин бичих', reset: 'Шинээр эхлэх', resetQ: 'Тоглоомыг шинээр эхлэх үү?', resetP: 'Оёсон бүх зураг задарна. Бичсэн хоолой хэвээр үлдэнэ.', resetN: 'Үргэлжлүүлэн тоглох', resetD: 'Ширдэг дахин хоосон боллоо', resetB: 'Өмнөх ширдгээ буцаах', resetU: 'Өмнөх ширдгээ оёсон бүх зурагтай нь буцааж болно.', noSave: 'Бичлэгийг хадгалж чадсангүй.',
      say: 'Одоо хэлээрэй', got: 'Хадгаллаа', prev: 'Өмнөх', skip: 'Алгасах', raceN: 'Шагайн уралдаан', mixN: 'Холимог тойрог', need: 'Эхлээд дөрвөн үг оёорой',
      voice1O: 'Үг бүрийг нэг удаа бичнэ, нэг үгэнд таван секунд орчим орно. Бичлэг зөвхөн энэ төхөөрөмж дээр хадгалагдана, өөр хэнд ч очихгүй.',
      noMicO: 'Микрофон ашиглах боломжгүй байна. Холбоосыг Messenger эсвэл Facebook дотор нээсэн бол Safari эсвэл Chrome дээр нээгээрэй. Эсвэл дуу бичлэгийн файл ашиглаарай.',
      copy: 'Хоолойгоо хадгалж авах', copyP: 'Бичлэгээ файл болгож хадгалаарай. Ингэвэл алдагдахгүй, өөр таблет дээр ашиглаж, гэр бүлийнхэндээ илгээж болно.', copyS: 'Файл болгож хадгалах', copyL: 'Хоолойн файл оруулах',
      ios: 'iPhone, iPad дээр бол тоглоомоо эхлээд үндсэн дэлгэцэд нэмээд (Share, дараа нь Add to Home Screen) тэндээсээ бичээрэй. Долоо хоног тоглоогүй байхад Safari бичлэгийг устгаж болзошгүй.',
      in: n => `${n} үг орлоо.`, notIn: 'Энэ нь тоглоомын хоолойн файл биш байна.', dup: (a, b) => `Файлд байгаа ${b} үгийн ${a} нь энд аль хэдийн бичигдсэн байна.`, dupAll: 'Солих', dupNew: 'Зөвхөн дутууг нь нэмэх'
    }
  };
  let L = 'en';
  const near = /^de/i.test(navigator.language) ? 'de' : 'en';
  try { L = localStorage.getItem('shirdeg-lang') || (OWN ? 'mn' : near); } catch { /* keep English */ }
  if (!T[L]) L = near;
  const t = k => T[L][OWN && T[L][k + 'O'] ? k + 'O' : k], gloss = w => w[L === 'mn' ? near : L]; // gloss = what a word means, in German or English

  /* ---------- progress: n = sewn on, r / x = right and wrong at the first try, t = last seen ---------- */
  let S = { e: 0, w: {} };
  try { const o = JSON.parse(localStorage.getItem('shirdeg')); if (o?.w) S = o; } catch { /* start fresh */ }
  const rec = k => S.w[k] || { n: 0, r: 0, x: 0, t: 0 };
  const store = { doc: null, sure: false, timer: 0, busy: false, dirty: false };
  function save() {
    try { localStorage.setItem('shirdeg', JSON.stringify(S)); } catch { /* private window */ }
    store.dirty = true; clearTimeout(store.timer); store.timer = setTimeout(push, 1500);
  }
  async function push() {
    if (!store.doc || !store.sure || store.busy) return;
    store.busy = true;
    while (store.dirty) { store.dirty = false; try { await store.doc.set(JSON.parse(JSON.stringify(S))); } catch { break; } }
    store.busy = false;
  }
  function merge(o) {
    if (!o?.w) return;
    if ((o.e || 0) > S.e) S = JSON.parse(JSON.stringify(o));
    else if ((o.e || 0) === S.e) for (const [k, b] of Object.entries(o.w)) {
      const a = S.w[k];
      S.w[k] = !a || b.r + b.x > a.r + a.x ? { ...b, n: b.n || a?.n || 0 } : { ...a, n: a.n || b.n || 0 };
    }
    try { localStorage.setItem('shirdeg', JSON.stringify(S)); } catch { /* fine */ }
  }
  async function connect() {
    const db = await self.claude?.use?.('db').catch(() => null), user = await self.claude?.use?.('user').catch(() => null);
    const id = db && await user?.id().catch(() => null);
    if (!id) return;
    store.doc = db.doc(`data/users/${id}/progress`);
    store.doc.onSnapshot(s => {
      if (s.metadata.hasPendingWrites) return;
      merge(s.data());
      if (!s.metadata.fromCache) { store.sure = true; if (store.dirty) push(); }
      if (!$('#home').hidden) rug();
    }, () => { });
  }
  /* Starting again takes the pieces off but keeps them in S.old, so that a rug lost by a stray tap can come back. */
  const sewn = w => Object.values(w || {}).filter(r => r.n).length;
  function unpick() { S = { e: Date.now(), w: {}, old: sewn(S.w) ? S.w : S.old || {} }; save(); }
  function bringBack() {
    const w = { ...S.old };
    for (const [k, b] of Object.entries(S.w)) { const a = w[k]; w[k] = !a || b.r + b.x > a.r + a.x ? { ...b, n: b.n || a?.n || 0 } : { ...a, n: a.n || b.n || 0 }; }
    S = { e: Date.now(), w }; save();
  }
  const score = (k, ok) => { const r = { ...rec(k) }; r[ok ? 'r' : 'x']++; r.t = Date.now(); S.w[k] = r; save(); };

  /* ---------- drawing ---------- */
  const svg = (g, box = '0 0 200 200', cls = '') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true">${g}</svg>`;
  const tile = (g, c) => svg(R(-10, -10, 220, 220, 36, c) + at(g, 100, 100, .86), '-14 -14 228 228');
  const spots = w => Array.isArray(w.f) ? w.f : [[w.x, w.y, w.s, w.f || 0, 0]];
  const placed = w => spots(w).map(q => at(A[w.k], q[0], q[1], q[2], q[3] || 0, q[4] || 0)).join('') +
    spots(w).map(q => { const r = Math.max(86, q[2] * 188); return `<rect class="hit" x="${q[0] - r / 2}" y="${q[1] - r / 2}" width="${r}" height="${r}" fill="transparent"/>`; }).join('');
  const scene = p => BG[p.id]() + p.w.map(w => WORD[w[0]]).sort((a, b) => a.y - b.y).map(w => `<g class="it${rec(w.k).n ? '' : ' ghost'}" data-k="${w.k}">${placed(w)}</g>`).join('');
  const line = d => `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
  const ICON = {
    ear: line('<path d="M8,19 h8 l11,-10 v30 l-11,-10 h-8 Z" fill="currentColor" stroke-width="4"/><path d="M34,17 c4,4 4,10 0,14 M40,11 c7,7 7,19 0,26"/>'),
    read: line('<path d="M5,25 C13,14 19,13 24,17 C29,13 35,14 43,25 C35,37 13,37 5,25 Z M8,25 C18,29 30,29 40,25"/>'),
    x: line('<path d="M10,10 L38,38 M38,10 L10,38" stroke="#fff"/>'),
    mic: line('<rect x="17" y="5" width="14" height="24" rx="7" fill="#fff" stroke="#fff" stroke-width="2"/><path d="M9,23 c0,20 30,20 30,0 M24,39 v6" stroke="#fff" stroke-width="5"/>'),
    play: line('<path d="M15,8 L39,24 L15,40 Z" fill="#fff" stroke="#fff"/>')
  };
  const orn = ground => { // a hammer-pattern border, as one picture for border-image
    const u = '<path d="M0,15H14V5H5V10H10M14,15H20"/>', c = '<path d="M20,15H15V20M5,5H11V11H5Z"/>';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><rect width="60" height="60" fill="${ground}"/><g fill="none" stroke="#f6c445" stroke-width="2.200" stroke-linecap="square">` +
      [0, 90, 180, 270].map(a => `<g transform="rotate(${a} 30 30)"><g transform="translate(20 0)">${u}</g>${c}</g>`).join('') + '</g></svg>';
  };
  for (const [v, ground] of [['--orn', '#b22d27'], ['--orn2', '#1d4f8f'], ['--orn3', '#5a2c78']]) document.documentElement.style.setProperty(v, `url("data:image/svg+xml,${encodeURIComponent(orn(ground))}")`);
  (() => { // woolly fibres laid over everything
    const c = document.createElement('canvas'), z = 260, g = c.getContext('2d'); c.width = c.height = z;
    if (!g) return;
    g.lineWidth = 1.5; g.lineCap = 'round';
    for (let i = 0; i < 2300; i++) {
      const x = Math.random() * z, y = Math.random() * z, a = Math.random() * 6.28, r = 5 + Math.random() * 11;
      g.strokeStyle = i % 2 ? 'rgba(255,255,255,.055)' : 'rgba(40,20,50,.036)';
      for (const dx of [-z, 0, z]) for (const dy of [-z, 0, z]) {
        const X = x + dx, Y = y + dy; if (X < -30 || Y < -30 || X > z + 30 || Y > z + 30) continue;
        g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * r, Y + Math.sin(a) * r, X + Math.cos(a + .9) * r * 1.5, Y + Math.sin(a + .9) * r * 1.5); g.stroke();
      }
    }
    document.documentElement.style.setProperty('--felt', `url(${c.toDataURL()})`);
  })();

  /* ---------- what the marmot says ---------- */
  const name = w => ({ m: vk(w.k), say: [vk(w.k)], txt: [[w.p?.cmd ? cap(w.mn) : w.mn, 1]], tr: w.tr });
  const ask = w => w.p.cmd ? name(w) : w.p.k ? { m: vk(w.k), say: [vk(w.k), 'deel', 'haana'], txt: [[cap(w.mn), 1], [' дээл хаана байна?']], tr: `${w.tr} deel khaana baina?` }
    : { m: vk(w.k), say: [vk(w.k), 'haana'], txt: [[cap(w.mn), 1], [' хаана байна?']], tr: `${w.tr} khaana baina?` };
  const that = w => w.p.cmd ? name(w) : w.p.k ? { m: vk(w.k), say: ['ene', vk(w.k), 'deel'], txt: [['Энэ бол '], [w.mn, 1], [' дээл.']], tr: `ene bol ${w.tr} deel` }
    : { m: vk(w.k), say: ['ene', vk(w.k)], txt: [['Энэ бол '], [w.mn, 1], ['.']], tr: `ene bol ${w.tr}` };
  let last = null, told = 0;
  function squeeze(el) { // a long word gets smaller letters instead of running out of its box
    el.style.fontSize = ''; const z = parseFloat(getComputedStyle(el).fontSize);
    for (let f = .94; el.scrollWidth > el.clientWidth + 1 && f > .45; f -= .06) el.style.fontSize = z * f + 'px';
  }
  function show(ph) {
    last = ph;
    const box = $('#txt'), voiced = Voice.able(ph.m); box.textContent = '';
    for (const [s, strong] of ph.txt) { const n = document.createElement(strong ? 'b' : 'span'); n.textContent = s; box.append(n); }
    box.classList.toggle('long', ph.txt.some(q => q[1] && q[0].length > 13));
    $('#tr').textContent = ph.tr; $('#cue').textContent = t('read');
    $('#bub').classList.toggle('read', !voiced); $('#bub').setAttribute('aria-label', `${ph.txt.map(q => q[0]).join('')} (${voiced ? t('hear') : t('read')})`);
    if ($('#bub').dataset.i !== String(voiced)) { $('#bub').dataset.i = voiced; $('#bub').querySelector('svg')?.remove(); $('#bub').insertAdjacentHTML('beforeend', voiced ? ICON.ear : ICON.read); }
    squeeze(box);
  }
  async function tell(ph) {
    const my = ++told, mar = $('#mar'); show(ph); mar.classList.remove('happy'); mar.classList.add('talk');
    const ok = await Voice.say(ph);
    if (my === told) mar.classList.remove('talk');
    return ok && my === told;
  }
  const glad = () => { const m = $('#mar'); m.classList.remove('happy'); void m.offsetWidth; m.classList.add('happy'); };
  $('#mar').innerHTML = svg(`<g class="m0">${marmot()}</g><g class="m1">${marmot({ talk: 1 })}</g><g class="m2">${marmot({ happy: 1 })}</g>`, '20 0 160 206');
  $('#bub').onclick = () => { if (last) tell(last); };

  /* ---------- one activity at a time ---------- */
  const STOP = Symbol('left');
  let run = 0, cur = null, onTap = null, big = 230, homeY = 0; // homeY = where on the home screen the child was
  function begin() {
    const r = ++run; told++; onTap = null; Voice.hush();
    return async pr => { const v = await pr; if (r !== run) throw STOP; return v; };
  }
  const start = job => job().catch(e => { if (e !== STOP) throw e; });
  const tap = ok => new Promise(r => { onTap = h => { if (ok(h)) { onTap = null; r(h); } }; });
  const inTable = h => !!h.el.closest('#table'), inPic = h => !!h.el.closest('#pic');
  $('#play').addEventListener('click', ev => {
    const el = ev.target.closest('[data-k],[data-go]');
    if (el && onTap) onTap({ el, k: el.dataset.k, go: el.dataset.go, i: +el.dataset.i });
  });
  function view(mode, tb) {
    const P = $('#play'); if (!$('#home').hidden) homeY = scrollY; $('#home').hidden = true; P.hidden = false; P.className = mode; P.style.setProperty('--tb', tb); scrollTo(0, 0); layout();
  }
  function layout() {
    const P = $('#play'); if (P.hidden) return;
    const W = P.clientWidth, H = P.clientHeight, wide = W > H * 1.15, seek = P.classList.contains('seek');
    P.classList.toggle('wide', wide);
    const pw = wide ? Math.min(W * .618 - 34, (H - 56 - 34) * 4 / 3) : Math.min(W - 22, (H - 56 - 118 - (seek ? 90 : Math.max(150, Math.min(330, H * .27)))) * 4 / 3);
    P.style.setProperty('--pw', Math.max(120, pw) + 'px'); P.style.setProperty('--sh', (wide ? H * .62 : H - 56 - pw * .75 - 26) + 'px');
    fit();
  }
  function fit() {
    const el = $('#table'), n = el.querySelectorAll('.tile').length; if (!n) return;
    const W = el.clientWidth - 12, H = el.clientHeight - 18, g = 14; let best = 0, cols = 1;
    for (let c = 1; c <= n; c++) { if (n % c) continue; const r = n / c, s = Math.min((W - g * (c - 1)) / c, (H - g * (r - 1)) / r); if (s > best) { best = s; cols = c; } }
    el.style.setProperty('--t', Math.max(56, Math.min(best, big)) + 'px'); el.style.gridTemplateColumns = `repeat(${cols},var(--t))`;
  }
  $('#play').addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('.it')) { ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  const watch = new ResizeObserver(layout); watch.observe($('#play'));
  const wt = new ResizeObserver(fit); wt.observe($('#table'));
  const pop = els => els.forEach((el, i) => move(el, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 340, delay: i * 90, easing: 'ease-out', fill: 'backwards' }));
  function lay(ks, size = 230) {
    big = size;
    $('#table').innerHTML = ks.map(k => `<button class="tile" data-k="${k}" aria-label="${gloss(WORD[k])}">${tile(A[k], WORD[k].p.tl)}</button>`).join('');
    fit(); pop($('#table').querySelectorAll('.tile')); Voice.sfx.pop(ks.length);
  }
  const beads = n => { $('#beads').innerHTML = '<i></i>'.repeat(n); };
  const bead = () => $('#beads i:not(.on)')?.classList.add('on');
  const onTable = k => $(`#table [data-k="${k}"]`), onPic = k => $(`#pic [data-k="${k}"]`);
  const shake = el => move(el, [0, -9, 8, -6, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380 });
  const dance = el => move(el, [{ transform: 'none' }, { transform: 'translateY(-26px) rotate(-7deg) scale(1.06)' }, { transform: 'none' }, { transform: 'translateY(-14px) rotate(6deg)' }, { transform: 'none' }], { duration: 720, easing: 'ease-in-out' });
  const praise = () => { glad(); Voice.sfx.good(); const id = ++told; show(phrase(rnd(['zov', 'zov', 'mash']))); wait(260).then(() => id === told && Voice.say(last)); };
  const phrase = k => name(WORD[k]);
  function idle(again, hint) { // a child who has drifted off hears the question again, then gets a hint
    const r = run; let n = 0;
    const id = setInterval(() => { if (r !== run) return clearInterval(id); if (++n === 1 || n === 3) again(); if (n >= 2) hint(); }, 8500);
    return () => clearInterval(id);
  }
  /* Ask for one word until it is found. Answers true if the first tap was right. */
  async function hunt(k, where, spot, go) {
    const w = WORD[k]; let miss = 0;
    const mark = () => spot(k)?.classList.add('hint');
    tell(ask(w));
    const stop = idle(() => { if (Voice.able(vk(k))) tell(ask(w)); }, mark);
    for (; ;) {
      const h = await go(tap(q => where(q) && q.k));
      if (h.k === k) break;
      miss++; Voice.sfx.bad(); shake(h.el);
      tell(that(WORD[h.k])).then(async ok => { if (!ok) return; const id = told; await wait(260); if (id !== told) return; tell(ask(w)); if (miss > 1) mark(); });
    }
    stop(); spot(k)?.classList.remove('hint'); score(k, !miss); praise();
    return !miss;
  }

  /* ---------- sewing ---------- */
  async function fly(k) {
    const from = onTable(k), a = from.getBoundingClientRect(), pic = $('#pic svg').getBoundingClientRect(), u = pic.width / 800, w = WORD[k], q = spots(w)[0];
    const c = document.createElement('div'); c.className = 'fly'; c.innerHTML = svg(A[k]);
    const s = a.width / 228 * .86 * 200, end = q[2] * 200 * u / s, x = a.left + a.width / 2, y = a.top + a.height / 2, dx = pic.left + w.x * u - x, dy = pic.top + w.y * u - y;
    Object.assign(c.style, { width: s + 'px', height: s + 'px', left: x - s / 2 + 'px', top: y - s / 2 + 'px' });
    document.body.append(c); from.style.visibility = 'hidden';
    const an = move(c, [{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .55 - 30}px) scale(${(1 + end) / 1.7}) rotate(-10deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${end})` }], { duration: 640, easing: 'ease-in-out', fill: 'forwards' });
    try { await an?.finished; } catch { /* left early */ }
    c.remove();
  }
  async function sew(k) {
    const g = onPic(k); if (!g) return;
    g.classList.remove('ghost');
    const parts = [...g.querySelectorAll('.w')]; if (calm || !parts.length) return;
    parts.forEach(q => { q.style.stroke = 'transparent'; });
    const box = $('#pic svg'), r = box.getBoundingClientRect(), nd = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    nd.innerHTML = l('M0,0 L52,-52', '#e8eef5', 8) + l('M44,-50 C70,-86 104,-30 128,-70', '#d63d2e', 5); box.append(nd);
    const many = Math.ceil(parts.length / 14);
    for (let i = 0; i < parts.length; i += many) {
      for (const q of parts.slice(i, i + many)) q.style.stroke = '';
      const b = parts[i].getBoundingClientRect();
      nd.setAttribute('transform', `translate(${(b.left + b.width * (i % 2 ? .2 : .8) - r.left) / r.width * 800} ${(b.top + b.height * .6 - r.top) / r.width * 800})`);
      Voice.sfx.stitch(i / many); await wait(72);
    }
    nd.remove(); dance(g);
  }
  async function meet(k, go) {
    lay([k], 300); $('#table .tile').classList.add('hint'); tell(name(WORD[k]));
    await go(tap(h => inTable(h) && h.k)); onTable(k).classList.remove('hint'); Voice.sfx.tap(); dance(onTable(k));
    await go(Promise.all([tell(name(WORD[k])), wait(700)]));
  }
  function choices(k, group, p) {
    const sewn = keys(p).filter(q => rec(q).n), n = sewn.length < 3 ? 3 : 4;
    let pool = shuffle([...new Set([...group, ...sewn])].filter(q => q !== k));
    if (pool.length < 2) pool = [...pool, ...shuffle(keys(p).filter(q => q !== k && !pool.includes(q)))];
    return [k, ...pool.slice(0, n - 1)];
  }
  const paint = p => { $('#pic').innerHTML = svg(scene(p), '0 0 800 600', 'scene ' + (p.gap || '')); };
  async function play(p) {
    const go = begin(); cur = p; view('', p.tb); paint(p); $('#table').innerHTML = '';
    let left = keys(p).filter(k => !rec(k).n);
    if (left.length) {
      beads(left.length * 2 + Math.min(6, p.w.length));
      while (left.length) {
        const g = left.splice(0, left.length === 4 ? 4 : 3);
        for (const k of g) { await meet(k, go); bead(); }
        for (const k of shuffle(g)) {
          lay(shuffle(choices(k, g, p))); await hunt(k, inTable, onTable, go);
          S.w[k] = { ...rec(k), n: 1 }; save();
          await go(fly(k)); await go(sew(k)); bead(); await go(wait(620));
        }
      }
      await seek(p, go);
    }
    await rest(p, go);
  }
  async function seek(p, go) {
    view('seek', p.tb); $('#table').innerHTML = '';
    for (const g of document.querySelectorAll('#pic .it')) { g.setAttribute('tabindex', 0); g.setAttribute('role', 'button'); g.setAttribute('aria-label', gloss(WORD[g.dataset.k])); }
    for (const k of shuffle(keys(p)).slice(0, 6)) { await hunt(k, inPic, onPic, go); dance(onPic(k)); bead(); await go(wait(1250)); }
    party(); await go(wait(2700));
  }
  const goBtn = (id, art, text, two) => `<button class="go${two ? ' two' : ''}" data-go="${id}">${art}<span>${text}</span></button>`;
  const ends = h => { $('#play').classList.add('ends'); $('#table').innerHTML = h; pop($('#table').querySelectorAll('.go')); };
  const again = () => goBtn('again', svg(marmot({ happy: 1 }), '20 0 160 206'), 'Дахиад!');
  async function rest(p, go) { // the picture is whole: tap anything to hear it, or play on
    const i = PICS.indexOf(p), nx = [...PICS.slice(i + 1), ...PICS.slice(0, i)].find(q => keys(q).some(k => !rec(k).n));
    view('ends', p.tb); beads(0); show(phrase('mash'));
    ends(again() + (nx ? goBtn('next', svg(BG[nx.id](), '0 0 800 600', 'mini'), nx.t, 1) : goBtn('home', svg(A.ger), 'Ширдэг', 1)));
    for (; ;) {
      const h = await go(tap(() => true));
      if (h.go === 'again') { beads(6); await seek(p, go); return rest(p, go); }
      if (h.go === 'next') return start(() => play(nx));
      if (h.go === 'home') return home();
      if (h.k) { dance(h.el); tell(name(WORD[h.k])); }
    }
  }

  /* ---------- a mixed round from everything sewn so far ---------- */
  const known = () => Object.keys(WORD).filter(k => WORD[k].p && rec(k).n);
  async function mix() {
    const go = begin(), all = known(), now = Date.now(); cur = null; view('mix', '#22335f');
    const due = all.map(k => { const r = rec(k); return [k, (1 + r.x * 2) / (1 + r.r) + Math.min(2, (now - r.t) / 864e5) + Math.random() * .6]; }).sort((a, b) => b[1] - a[1]).slice(0, 8).map(q => q[0]);
    beads(due.length);
    for (const k of shuffle(due)) {
      const apart = all.filter(q => q !== k && !TWINS.some(g => g.includes(k) && g.includes(q))), pool = apart.length > 2 ? apart : all.filter(q => q !== k);
      const same = shuffle(pool.filter(q => WORD[q].p === WORD[k].p)).slice(0, 1), rest = shuffle(pool.filter(q => !same.includes(q)));
      lay(shuffle([k, ...same, ...rest].slice(0, 4)), 280); await hunt(k, inTable, onTable, go); onTable(k).classList.add('done'); dance(onTable(k)); bead(); await go(wait(1300));
    }
    party(); await go(wait(2700));
    ends(again() + goBtn('home', svg(A.ger), 'Ширдэг', 1));
    const h = await go(tap(q => q.go)); return h.go === 'again' ? start(mix) : home();
  }

  /* ---------- shagai race: roll four bones, tap the animal you hear, one step for each ---------- */
  const KINDS = ['mori', 'temee', 'honi', 'yamaa'], COUNT = ['neg', 'hoyor', 'gurav', 'dorov'], GOAL = 9, LANE = [452, 292];
  const stepX = i => 82 + i * 59;
  const rider = [() => at(A.egch, 84, 34, .54) + A.mori, () => at(marmot(), 78, 24, .46) + flip(A.temee)];
  const board = () => sky() + cloud(170, 70, .9) + cloud(520, 52, .7) + far() + W('M-10,300 C140,232 300,262 430,286 C560,312 680,240 810,270 L810,610 L-10,610 Z', 'var(--hill)') + W('M-10,440 C200,408 520,452 810,420 L810,610 L-10,610 Z', 'var(--grass)') +
    LANE.map(y => [...Array(GOAL)].map((_, i) => e(stepX(i), y + 82, 21, 8, '#fff3cf')).join('')).join('') + at(A.ovoo_, 714, 372, 1.62) + tuft(330, 590) + tuft(600, 596) +
    [1, 0].map(i => `<g class="tok" id="tok${i}" style="transform:translate(${stepX(0)}px,${LANE[i]}px)"><g class="it">${at(rider[i](), 0, 0, .8)}</g></g>`).join('');
  async function race() {
    const go = begin(); cur = null; view('race', '#7a3416'); beads(0); $('#pic').innerHTML = svg(board(), '0 0 800 600', 'scene');
    const pos = [0, 0];
    for (let who = 0; Math.max(...pos) < GOAL; who ^= 1) await throwBones(who, pos, go);
    dance($('#tok' + (pos[0] >= GOAL ? 0 : 1) + ' .it'));
    if (pos[0] >= GOAL) { party(); await go(wait(2700)); } else { glad(); Voice.sfx.party(); await go(wait(1800)); }
    ends(again() + goBtn('home', svg(A.ger), 'Ширдэг', 1)); tell(phrase('dahiad'));
    const h = await go(tap(q => q.go)); return h.go === 'again' ? start(race) : home();
  }
  async function throwBones(who, pos, go) {
    const tb = $('#table'), me = $(`#tok${who} .it`); big = 210;
    tb.innerHTML = `<button class="tile raw${who ? '' : ' hint'}" data-k="pouch" aria-label="${t('raceN')}">${svg(A.pouch)}</button>`; fit(); dance(me);
    if (who) await go(wait(900)); else { tell(phrase('shagai')); await go(tap(h => h.k === 'pouch')); }
    Voice.sfx.roll(); shake(tb.firstChild); await go(wait(480));
    const roll = [0, 0, 0, 0].map(() => rnd(KINDS)), n = k => roll.filter(q => q === k).length, there = [...new Set(roll)];
    const call = who || Math.random() < .3 ? rnd(there) : there.sort((a, b) => n(b) - n(a))[0], total = n(call), w = WORD[call], done = new Set();
    tb.innerHTML = roll.map((k, i) => `<button class="tile raw" data-k="${k}" data-i="${i}" aria-label="${gloss(WORD[k])}">${svg(bone(k), '18 12 164 176')}</button>`).join(''); fit();
    [...tb.children].forEach((el, i) => move(el, [{ transform: `translate(${(1.5 - i) * 60}px,-140px) rotate(${i % 2 ? 300 : -260}deg) scale(.4)`, opacity: 0 }, { transform: `translateY(10px) rotate(${i % 2 ? -12 : 10}deg)`, opacity: 1, offset: .75 }, { transform: 'none' }], { duration: 620, delay: i * 60, easing: 'ease-out', fill: 'backwards' }));
    await go(wait(800));
    const asked = tell(ask(w)); if (who) await go(Promise.all([asked, wait(900)]));
    const stop = who ? () => { } : idle(() => { if (Voice.able(vk(call))) tell(ask(w)); }, () => [...tb.children].forEach((el, i) => el.classList.toggle('hint', roll[i] === call && !done.has(i))));
    let miss = 0;
    while (done.size < total) {
      let i;
      if (who) i = roll.findIndex((k, j) => k === call && !done.has(j));
      else {
        const h = await go(tap(q => inTable(q) && !done.has(q.i))); i = h.i;
        if (roll[i] !== call) { miss++; Voice.sfx.bad(); shake(h.el); tell(that(WORD[roll[i]])).then(async ok => { if (!ok) return; const id = told; await wait(260); if (id === told) tell(ask(w)); }); continue; }
      }
      done.add(i); tb.children[i].classList.remove('hint'); tb.children[i].classList.add('done');
      pos[who]++; Voice.sfx.hop(done.size); tell(name(WORD[COUNT[done.size - 1]])).then(async ok => { if (!ok || who || done.size >= total) return; const id = told; await wait(500); if (id === told) tell(ask(w)); });
      $('#tok' + who).style.transform = `translate(${stepX(Math.min(pos[who], GOAL))}px,${LANE[who]}px)`; move(me, [{ transform: 'none' }, { transform: 'translateY(-34px) rotate(-6deg)' }, { transform: 'none' }], { duration: 360 });
      if (pos[who] >= GOAL) break;
      await go(wait(who ? 950 : 240));
    }
    stop(); if (!who) score(call, !miss);
    await go(wait(850));
  }

  function party() {
    glad(); Voice.sfx.party(); const id = ++told; show(phrase('bayar')); wait(700).then(() => id === told && Voice.say(last));
    if (calm) return;
    const f = $('#fx'), col = ['#d63d2e', '#f6c445', '#2c7bbf', '#ffffff', '#e2568a', '#46a14c'];
    f.innerHTML = [...Array(34)].map((_, i) => `<i style="left:${Math.random() * 100}%;background:${col[i % 6]};border-radius:${['50%', '3px', '50% 0'][i % 3]};animation-delay:${Math.random() * .7}s;--dx:${Math.random() * 120 - 60}px;--r:${Math.random() * 900 - 450}deg"></i>`).join('');
    setTimeout(() => { f.textContent = ''; }, 3300);
  }

  /* ---------- home: the rugs. The one still being sewn lies on top; the full ones move below it ---------- */
  const RUGS = [1, 2, 3], onRug = r => PICS.filter(p => (p.r || 1) === r);
  let pile = '';
  function stack() {
    const full = r => onRug(r).every(p => keys(p).every(k => rec(k).n)), todo = RUGS.filter(r => !full(r)), now = todo.length ? [...todo, ...RUGS.filter(full)] : RUGS;
    if (now.join() === pile) return false;
    pile = now.join();
    now.forEach((r, i) => { const s = $('#sign' + r), el = $('#rug' + r); if (i) $('#home').append(s, el); else $('#top').after(s, el); s.hidden = r === 1 && !i; s.classList.toggle('first', !i); el.classList.toggle('first', !i && r === 1); });
    return true;
  }
  function rug() {
    const nx = PICS.find(p => keys(p).some(k => !rec(k).n)), moved = stack();
    for (const r of RUGS) $('#rug' + r).innerHTML = onRug(r).map(p => {
      const n = keys(p).filter(k => rec(k).n).length;
      return `<button class="cell${p === nx ? ' next' : ''}${n === p.w.length ? ' full' : ''}" data-p="${p.id}" aria-label="${p.t}, ${gloss(p)}, ${n}/${p.w.length}">${svg(scene(p), '0 0 800 600', 'mini ' + (p.gap || ''))}<b>${p.t}</b></button>`;
    }).join('');
    const few = known().length < 4;
    $('#raceB').innerHTML = svg(A.pouch) + '<span>Шагай</span>'; $('#raceB').setAttribute('aria-label', t('raceN'));
    $('#mixB').innerHTML = svg(marmot({ happy: 1 }), '20 0 160 206') + '<span>Тоглоё!</span>'; $('#mixB').disabled = few; $('#mixB').setAttribute('aria-label', few ? `${t('mixN')}: ${t('need')}` : t('mixN'));
    $('#grown').textContent = t('grown'); $('#grown').lang = $('#resetB').lang = L;
    $('#resetB').innerHTML = `${line('<path d="M12,16 A16,16 0 1,1 8,27 M11,5 L11,17 L23,17"/>')}<span>${t('reset')}</span>`; $('#resetB').disabled = !sewn(S.w) && !sewn(S.old);
    remind();
    $('#back').setAttribute('aria-label', t('back'));
    return moved;
  }
  function remind() { // which words still wait for a voice
    const note = $('#note'), n = missing().length, some = n < everyWord.length; note.hidden = !n || (Voice.any() && !some); note.lang = L;
    note.innerHTML = `<p><strong>${some ? t('noteN')(n) : t('noteT')}</strong>${some ? t('noteQ') : t('noteP')}</p><button class="btn" id="noteB">${some ? t('rest') : t('noteB')}</button>`;
  }
  function home() { begin(); cur = null; $('#play').hidden = true; $('#home').hidden = false; $('#fx').textContent = ''; if (rug()) homeY = 0; scrollTo(0, homeY); }
  function land() { // hills as wide as the screen: the strip of steppe is mirrored until it fills it
    const el = $('#land'), W0 = el.clientWidth, H0 = el.clientHeight; if (!W0) return;
    const vw = Math.max(620, 300 * W0 / H0), slim = vw < 760;
    const ridge = (step, ys) => { let d = 'M-60,340'; const n = Math.ceil(vw / step) + 3, y = i => ys[i % ys.length]; for (let i = 0; i < n; i++) { const x = i * step - 60; d += i ? ` Q${x},${y(i)} ${x + step / 2},${(y(i) + y(i + 1)) / 2}` : ` L${x},${y(0)}`; } return d + ` L${n * step},340 Z`; };
    el.setAttribute('viewBox', `0 0 ${vw} 300`);
    el.innerHTML = `<rect x="-10" y="-10" width="${vw + 20}" height="320" fill="var(--sky)"/>` + [.5, .8, .3].map((q, i) => cloud(vw * q, [40, 70, 26][i], [.7, .6, .45][i])).join('') +
      W(ridge(118, [170, 40, 190, 78, 168, 20, 184, 96]), 'var(--far)') + W(ridge(190, [214, 142, 226, 160, 210, 132]), 'var(--hill)') + at(A.ger, vw * (slim ? .612 : .6), slim ? 164 : 172, slim ? .42 : .56) + W(ridge(240, [276, 250, 282, 262]), 'var(--grass)');
  }
  const wl = new ResizeObserver(land); wl.observe($('#top'));
  $('#hi').innerHTML = svg(marmot(), '20 0 160 196'); $('#back').innerHTML = svg(A.ger, '0 -6 200 196');
  $('#top').addEventListener('click', () => { if (Voice.has('uu')) Voice.say(phrase('uu')); else Voice.sfx.pop(2); move($('#hi'), [{ transform: 'none' }, { transform: 'translateY(-14px)' }, { transform: 'none' }], { duration: 380 }); });
  $('#home').addEventListener('click', ev => { const c = ev.target.closest('[data-p]'); if (c) { Voice.sfx.tap(); start(() => play(PIC[c.dataset.p])); } });
  $('#raceB').onclick = () => start(race); $('#mixB').onclick = () => start(mix); $('#back').onclick = home;
  function askReset(done) { // done = the pieces have just come off
    const d = $('#reset'), full = sewn(S.w), old = sewn(S.old); d.lang = L;
    d.innerHTML = `${svg(marmot(done ? { happy: 1 } : {}), '20 0 160 206')}<h2 tabindex="-1" autofocus>${t(done ? 'resetD' : 'resetQ')}</h2><p>${t(done || !full ? 'resetU' : 'resetP')}</p>
      <div class="row"><button class="btn alt" data-r="no">${t('resetN')}</button>${full && !done ? `<button class="btn" data-r="yes">${t('reset')}</button>` : ''}${old ? `<button class="btn gold" data-r="old">${t('resetB')}</button>` : ''}</div>`;
    if (!d.open) d.showModal();
  }
  $('#reset').addEventListener('click', ev => {
    const r = ev.target.closest('[data-r]')?.dataset.r; if (!r) return;
    if (r === 'yes') { unpick(); rug(); Voice.sfx.pop(1); return askReset(true); }
    if (r === 'old') { bringBack(); Voice.sfx.good(); }
    $('#reset').close();
  });
  $('#reset').addEventListener('close', () => { rug(); if ($('#panel').open) panel(); });
  $('#resetB').onclick = () => askReset();
  $('#grown').onclick = () => panel(); $('#note').addEventListener('click', ev => { if (ev.target.id === 'noteB') { panel(); $('#vsec').scrollIntoView(); } });
  for (const n of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(n, Voice.wake, { capture: true, passive: true });

  /* ---------- grown-ups' corner ---------- */
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const full = k => WORD[k].p?.cmd ? cap(WORD[k].mn) : WORD[k].mn;
  const PHRASE = new Set(everyWord.filter(several).map(vk));
  let msg = '', memoOpen = false, cmsg = '', dup = null; // dup = a loaded voice file that waits for an answer
  const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), alone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  async function saveVoice() { // the share sheet where there is one, otherwise a download
    const f = Voice.toFile();
    if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ files: [f] }); return; } catch (err) { if (err?.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  async function takeIn(words) { try { cmsg = t('in')(await Voice.add(words)); } catch { cmsg = t('noSave'); } dup = null; panel(); }
  function three() {
    const seen = known().sort((a, b) => (rec(b).x - rec(b).r * .5) - (rec(a).x - rec(a).r * .5) || rec(b).t - rec(a).t);
    return [...new Set([...seen.filter(k => rec(k).x), ...seen, ...PICS.flatMap(keys)])].slice(0, 3);
  }
  const level = k => { const r = rec(k); return !r.n ? 0 : r.r >= 4 && r.r >= r.x * 2 ? 3 : r.r >= 2 ? 2 : 1; };
  function panel() {
    const d = $('#panel'), y = d.scrollTop, have = everyWord.length - missing().length; d.lang = L;
    const row = k => { const w = WORD[k]; return `<li>${svg(A[k] || (k === 'shagai' ? A.pouch : k === 'deel' ? A.ulaan : marmot()))}<span><b lang="mn">${esc(full(k))}</b> <i>${esc(w.tr)}</i><small>${esc(gloss(w))}</small></span>${w.p ? `<span class="st" aria-hidden="true">${[1, 2, 3].map(i => `<u class="${level(k) >= i ? 'on' : ''}"></u>`).join('')}</span>` : '<span></span>'}<span class="btns">${Voice.has(vk(k)) ? `<button class="has" data-hear="${k}" aria-label="${t('play')}: ${esc(w.mn)}">${ICON.play}</button>` : ''}<button data-rec="${k}" aria-label="${Voice.has(vk(k)) ? t('redo') : t('rec')}: ${esc(w.mn)}">${ICON.mic}</button></span></li>`; };
    d.innerHTML = `<header><h2 tabindex="-1" autofocus>${t('grown')}</h2><div class="seg">${[['mn', 'МН'], ['de', 'DE'], ['en', 'EN']].map(q => `<button data-l="${q[0]}" aria-pressed="${L === q[0]}">${q[1]}</button>`).join('')}</div><button class="x" data-close aria-label="${t('close')}">${ICON.x}</button></header>
      <section><h3>${t('dinner')}</h3><ul class="three">${three().map(k => `<li>${svg(A[k])}<b lang="mn">${full(k)}</b>${WORD[k].tr}<br>${gloss(WORD[k])}</li>`).join('')}</ul></section>
      <section id="vsec"><h3>${t('voice')}</h3><p>${t('voice1')}</p><div class="meter"><i style="width:${have / everyWord.length * 100}%"></i></div><p>${t('count')(have, everyWord.length)}</p>
      <div class="row"><button class="btn" data-recall>${!have ? t('start') : have < everyWord.length ? t('rest') : t('over')}</button><button class="btn alt" data-memo aria-expanded="${memoOpen}">${t('memo')}</button></div>
      <p id="vmsg" role="status">${msg}</p>
      ${memoOpen ? `<div id="memoBox"><p>${t('memoP')}</p><ol lang="mn">${(missing().length ? missing() : everyWord).map(k => `<li>${full(k)}</li>`).join('')}</ol><label>${t('memoF')}<br><input type="file" id="memoF" accept="audio/*,.m4a,.mp3,.wav,.aac"></label></div>` : ''}</section>
      ${OWN ? `<section id="copy"><h3>${t('copy')}</h3><p>${t('copyP')}</p>${apple && !alone ? `<p>${t('ios')}</p>` : ''}<div class="row"><button class="btn" data-save ${have ? '' : 'disabled'}>${t('copyS')}</button><label class="btn alt" for="copyF">${t('copyL')}<input type="file" id="copyF" accept=".txt,text/plain,application/json"></label></div><p id="cmsg" role="status">${cmsg}</p>${dup ? `<div class="row"><button class="btn" data-in="all">${t('dupAll')}</button><button class="btn alt" data-in="new">${t('dupNew')}</button></div>` : ''}</section>` : ''}
      <section><h3>${t('all')}</h3><h4>${t('phrases')}</h4><ul class="wl">${GLUE.map(g => row(g[0])).join('')}</ul>${PICS.map(p => `<h4><span lang="mn">${p.t}</span><small>${gloss(p)}</small></h4><ul class="wl">${keys(p).map(row).join('')}</ul>`).join('')}</section>
      <section id="last"><claude-share></claude-share><button class="btn" data-reset ${sewn(S.w) || sewn(S.old) ? '' : 'disabled'}>${t('reset')}</button></section>`;
    if (!d.open) { begin(); d.showModal(); d.scrollTop = 0; } else d.scrollTop = y;
    d.querySelectorAll('.three b').forEach(squeeze);
  }
  $('#panel').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const s = b.dataset;
    if ('close' in s) $('#panel').close();
    else if (s.l) { L = s.l; try { localStorage.setItem('shirdeg-lang', L); } catch { /* fine */ } msg = ''; panel(); }
    else if (s.hear) Voice.say(phrase(s.hear));
    else if (s.rec) record([s.rec]);
    else if ('recall' in s) record(missing().length ? missing() : everyWord);
    else if ('save' in s) saveVoice();
    else if (s.in) takeIn(s.in === 'all' ? dup : Object.fromEntries(Object.entries(dup).filter(q => !Voice.has(q[0]))));
    else if ('memo' in s) { memoOpen = !memoOpen; msg = ''; panel(); }
    else if ('reset' in s) askReset();
  });
  $('#panel').addEventListener('close', () => { msg = cmsg = ''; memoOpen = false; dup = null; Voice.hush(); if ($('#play').hidden) rug(); });
  $('#panel').addEventListener('change', async ev => {
    const f = ev.target.files?.[0]; if (!f) return;
    if (ev.target.id === 'copyF') {
      const words = await Voice.fromFile(f); if (!words || !Object.keys(words).length) { cmsg = t('notIn'); dup = null; return panel(); }
      const same = Object.keys(words).filter(Voice.has).length; if (!same) return takeIn(words);
      dup = words; cmsg = t('dup')(same, Object.keys(words).length); return panel();
    }
    if (ev.target.id !== 'memoF') return;
    const list = missing().length ? missing() : everyWord, say = m => { msg = m; panel(); $('#vmsg').scrollIntoView({ block: 'center' }); };
    say(t('memoWait')); await wait(60);
    let r; try { const { pcm, sr } = await Voice.readFile(f); r = { ...Voice.split(pcm, sr, list.length), sr }; } catch { return say(t('memoErr')); }
    if (!r.parts) return say(t('memoBad')(r.n, list.length));
    let ok = 0;
    try { for (let i = 0; i < list.length; i++) { const c = Voice.clean(r.parts[i], r.sr, !several(list[i])); if (c) { await Voice.keep(vk(list[i]), c); ok++; } } } catch { return say(t('noSave')); }
    memoOpen = false; say(t('memoOk')(ok));
  });

  /* ---------- recorder: shows a word, hears it, plays it back, moves on ---------- */
  let mike = null;
  async function record(list) {
    try { sessionStorage.setItem('shirdeg-rec', '1'); } catch { /* fine */ }
    const ring = $('#ring');
    try { mike = await Voice.mic(v => ring.style.setProperty('--lv', 1 + Math.min(.7, v * 5))); }
    catch { msg = t('noMic'); memoOpen = true; panel(); $('#vmsg').scrollIntoView({ block: 'center' }); setTimeout(() => { try { sessionStorage.removeItem('shirdeg-rec'); } catch { /* fine */ } }, 4000); return; }
    try { sessionStorage.removeItem('shirdeg-rec'); } catch { /* fine */ }
    msg = ''; const d = $('#rec'); d.lang = L; ring.innerHTML = line('<rect x="17" y="5" width="14" height="24" rx="7" fill="#a32a5e" stroke="#a32a5e" stroke-width="2"/><path d="M9,23 c0,20 30,20 30,0 M24,39 v6" stroke="#a32a5e" stroke-width="5"/>');
    $('#rx').innerHTML = ICON.x; $('#rx').setAttribute('aria-label', t('close')); $('#rag').textContent = t('prev'); $('#rsk').textContent = t('skip'); d.showModal();
    for (let i = 0; i < list.length;) {
      const k = list[i], w = WORD[k];
      $('#rno').textContent = `${i + 1} / ${list.length}`; $('#rst').textContent = t('say'); ring.className = ''; $('#rag').disabled = !i;
      $('#rmid').innerHTML = `${svg(A[k] || (k === 'deel' ? A.ulaan : k === 'shagai' ? A.pouch : marmot({ talk: 1 })))}<b lang="mn">${esc(full(k))}</b><span>${esc(w.tr)} · ${esc(gloss(w))}</span>`; squeeze($('#rmid b'));
      const got = await mike.listen(several(k) ? .85 : .55); // people pause inside a sentence
      if (got === 'stop') break;
      if (got === 'skip') { i++; continue; }
      if (got === 'prev') { i = Math.max(0, i - 1); continue; }
      const c = Voice.clean(got.pcm, got.sr, !several(k)); if (!c) continue;
      ring.className = 'ok'; $('#rst').textContent = t('got');
      try { await Voice.keep(vk(k), c); if (OWN && !i) navigator.storage?.persist?.().catch(() => { }); } catch { msg = t('noSave'); break; }
      await Voice.say(phrase(k)); await wait(260);
      if (!mike) break;
      i++;
    }
    mike?.close(); mike = null; if (d.open) d.close(); if ($('#panel').open) panel();
  }
  $('#rx').onclick = () => { const m = mike; mike = null; m?.stop('stop'); m?.close(); $('#rec').close(); panel(); };
  $('#rec').addEventListener('cancel', () => { const m = mike; mike = null; m?.stop('stop'); m?.close(); });
  $('#rag').onclick = () => mike?.stop('prev'); $('#rsk').onclick = () => mike?.stop('skip');

  /* ---------- go ---------- */
  Voice.onChange(() => { if (!$('#home').hidden) remind(); if (last && !$('#play').hidden) show(last); });
  home(); Voice.connect(k => PHRASE.has(k)); connect();
  self.claude?.hot?.snapshot?.(() => ({ id: cur?.id || '' }));
  self.claude?.hot?.ready?.(d => { if (PIC[d?.id] && !cur) start(() => play(PIC[d.id])); });
  try { if (sessionStorage.getItem('shirdeg-rec')) { sessionStorage.removeItem('shirdeg-rec'); msg = t('again'); panel(); $('#vsec').scrollIntoView(); } } catch { /* fine */ }
}
