/* Sound: small effects, recorded words, the recorder, and where recordings are kept.
   A recording is mono, 22 050 samples a second, one companded byte per sample, stored as base64
   in the shared collection "voice" with the word's key as its id: {a, r, at}. */
const Voice = (() => {
  const RATE = 22050, clips = {}, subs = new Set();
  let ac = null, out = null, synth = null, turn = 0, src = null, db = null;
  const nap = ms => new Promise(r => setTimeout(r, ms));
  const session = t => { try { navigator.audioSession.type = t; } catch { /* only Safari has it */ } };

  /* ---------- effects ---------- */
  function wake() {
    if (!ac) {
      const C = self.AudioContext || self.webkitAudioContext;
      if (!C) return;
      session('playback'); // heard even when the phone is on silent
      ac = new C(); out = ac.createGain(); out.connect(ac.destination);
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  }
  function tone(f, at = 0, len = .4, vol = .14, type = 'triangle') {
    if (!ac) return;
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
  }
  function knock(at = 0, f = 1800, vol = .2, len = .035) {
    if (!ac) return;
    const n = Math.ceil(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 1.4; g.gain.value = vol;
    s.connect(q).connect(g).connect(out); s.start(ac.currentTime + at);
  }
  const N = [293.7, 349.2, 392, 440, 523.3, 587.3, 698.5, 784, 880, 1046.5]; // the five-note scale of Mongolian songs
  const sfx = {
    tap: () => tone(N[5], 0, .22, .08),
    pop: i => tone(N[3 + i % 5], 0, .3, .09),
    good: () => [4, 5, 7].forEach((n, i) => tone(N[n], i * .085, .5, .13)),
    bad: () => { tone(220, 0, .22, .1, 'sine'); tone(196, .13, .3, .1, 'sine'); },
    stitch: i => { knock(0, 2600, .22, .025); if (i % 3 === 0) tone(N[i / 3 % 5 + 4 | 0], 0, .16, .035); },
    roll: () => { for (let i = 0; i < 9; i++) knock(i * .07 + Math.random() * .04, 900 + Math.random() * 900, .5, .05); },
    hop: i => { tone(N[2 + i % 7], 0, .25, .12); knock(.16, 500, .35, .05); },
    party: () => [0, 2, 3, 4, 3, 4, 5, 7, 5, 7, 8, 9].forEach((n, i) => { tone(N[n], i * .13, .55, .12); if (i % 4 === 0) tone(N[n] / 2, i * .13, .8, .09); })
  };

  /* ---------- saying things ---------- */
  const findVoice = () => { synth = (self.speechSynthesis?.getVoices() || []).find(v => /^mn/i.test(v.lang)) || null; };
  try { findVoice(); self.speechSynthesis?.addEventListener?.('voiceschanged', () => { findVoice(); tellAll(); }); } catch { /* none here */ }
  const tellAll = () => subs.forEach(f => f());
  const has = k => !!clips[k], able = k => has(k) || !!synth;
  function hush() {
    turn++;
    try { src?.stop(); } catch { /* already over */ }
    src = null;
    if (synth) try { speechSynthesis.cancel(); } catch { /* fine */ }
  }
  function clip(k) {
    return new Promise(done => {
      const c = clips[k];
      if (!ac || !c) return done();
      if (!c.buf) { c.buf = ac.createBuffer(1, c.pcm.length, RATE); c.buf.getChannelData(0).set(c.pcm); }
      const s = ac.createBufferSource();
      s.buffer = c.buf; s.connect(out); s.onended = done; src = s; s.start();
      setTimeout(done, c.pcm.length / RATE * 1000 + 500);
    });
  }
  function utter(text) {
    return new Promise(done => {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = synth; u.lang = synth.lang; u.rate = .85; u.onend = u.onerror = done;
      speechSynthesis.speak(u); setTimeout(done, 6000);
    });
  }
  /* ph = {m: main key, say: [keys], txt: [[text, strong?]]}. Answers true if nothing cut it short. */
  async function say(ph) {
    hush();
    const my = turn;
    if (has(ph.m)) {
      for (const k of ph.say) { if (has(k)) await clip(k); if (my !== turn) return false; }
    } else if (synth) await utter(ph.txt.map(t => t[0]).join(''));
    else await nap(1000);
    return my === turn;
  }

  /* ---------- turning sound into tidy clips ---------- */
  const LN = Math.log(256);
  function pack(pcm) {
    const u = new Uint8Array(pcm.length);
    for (let i = 0; i < u.length; i++) {
      const y = Math.log(1 + 255 * Math.min(1, Math.abs(pcm[i]))) / LN;
      u[i] = Math.round((pcm[i] < 0 ? -y : y) * 127) + 128;
    }
    let s = '';
    for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
    return btoa(s);
  }
  function unpack(text) {
    const b = atob(text), f = new Float32Array(b.length);
    for (let i = 0; i < f.length; i++) {
      const y = (b.charCodeAt(i) - 128) / 127, a = (Math.exp(Math.abs(y) * LN) - 1) / 255;
      f[i] = y < 0 ? -a : a;
    }
    return f;
  }
  function loud(pcm, sr) { // loudness for each 10 ms
    const h = Math.floor(sr / 100), v = new Float32Array(Math.floor(pcm.length / h));
    for (let i = 0; i < v.length; i++) { let s = 0; for (let j = i * h; j < i * h + h; j++) s += pcm[j] * pcm[j]; v[i] = Math.sqrt(s / h); }
    return [v, h];
  }
  /* For a single word: drop a click or a cough that stands apart from it (0.2 s of quiet or more) and is clearly softer. */
  function core(pcm, sr) {
    const [v, h] = loud(pcm, sr), on = v.reduce((a, b) => Math.max(a, b), 0) * .05, parts = [];
    v.forEach((x, i) => {
      if (x <= on) return;
      const q = parts[parts.length - 1];
      if (q && i - q.b < 20) { q.b = i; q.top = Math.max(q.top, x); q.sum += x; } else parts.push({ a: i, b: i, top: x, sum: x });
    });
    if (parts.length < 2) return pcm;
    const m = parts.reduce((a, b) => b.sum > a.sum ? b : a), n = parts.indexOf(m), before = parts[n - 1], after = parts[n + 1];
    let a = 0, b = pcm.length;
    if (before && before.top < m.top * .5) a = Math.max(before.b + 2, m.a - 8) * h;
    if (after && after.top < m.top * .5) b = Math.min(after.a - 2, m.b + 18) * h;
    const o = pcm.slice(a, b), f = Math.round(sr * .012);
    for (let i = 0; i < f; i++) { if (a) o[i] *= i / f; if (b < pcm.length) o[o.length - 1 - i] *= i / f; }
    return o;
  }
  function clean(pcm, sr, one) { // cut silence, even out the volume, resample; null if it was only a click
    if (one) pcm = core(pcm, sr);
    const [v, h] = loud(pcm, sr);
    const top = v.reduce((a, b) => Math.max(a, b), 0);
    if (top < .003) return null;
    const lim = Math.max(top * .07, .0025);
    let a = 0, b = v.length - 1;
    while (a < b && v[a] < lim) a++;
    while (b > a && v[b] < lim) b--;
    if (b - a < 8) return null;
    const cut = pcm.subarray(Math.max(0, a - 6) * h, Math.min(pcm.length, (b + 12) * h)), q = sr / RATE;
    const o = new Float32Array(Math.floor((cut.length - 1) / q));
    let max = 0, sum = 0;
    for (let i = 0; i < o.length; i++) {
      const s = i * q, k = Math.floor(s);
      if (q <= 1) o[i] = cut[k] + (cut[k + 1] - cut[k]) * (s - k);
      else { let t = 0, c = 0; for (let j = k; j < s + q && j < cut.length; j++) { t += cut[j]; c++; } o[i] = t / c; }
      max = Math.max(max, Math.abs(o[i])); sum += o[i] * o[i];
    }
    const g = Math.min(.95 / max, .2 / Math.sqrt(sum / o.length)), f = RATE * .008;
    for (let i = 0; i < o.length; i++) o[i] *= g * Math.min(1, i / f, (o.length - 1 - i) / f);
    return o;
  }
  /* One long recording into words. Tries pauses of different length until the count is right. */
  function split(pcm, sr, want) {
    const [v, h] = loud(pcm, sr), n = v.length, s = v.map((_, i) => { let t = 0, c = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { t += v[j]; c++; } return t / c; });
    const o = Float32Array.from(s).sort(), lo = o[Math.floor(n * .15)], hi = o[Math.floor(n * .97)];
    let near = [];
    for (const gap of [40, 30, 50, 24, 65, 18, 85]) for (const f of [.12, .08, .18, .26, .05]) {
      const lim = lo + (hi - lo) * f, r = [];
      let a = -1, q = 0;
      for (let i = 0; i <= n; i++) {
        if (i < n && s[i] > lim) { if (a < 0) a = i; q = 0; }
        else if (a >= 0 && (++q >= gap || i === n)) { if (i - q - a >= 9) r.push([a, i - q]); a = -1; q = 0; }
      }
      if (r.length === want) return { n: want, parts: r.map(([a, b]) => pcm.slice(Math.max(0, a - 10) * h, Math.min(n, b + 16) * h)) };
      if (Math.abs(r.length - want) < Math.abs(near.length - want)) near = r;
    }
    return { n: near.length, parts: null };
  }
  async function readFile(file) {
    wake();
    const b = await ac.decodeAudioData(await file.arrayBuffer()), m = new Float32Array(b.length);
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < m.length; i++) m[i] += d[i] / b.numberOfChannels; }
    return { pcm: m, sr: b.sampleRate };
  }

  /* ---------- the microphone: starts and stops by itself around each word ---------- */
  async function mic(onLevel) {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('no microphone');
    session('play-and-record');
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); }
    catch (err) { session('playback'); throw err; }
    const C = self.AudioContext || self.webkitAudioContext, mc = new C();
    await mc.resume().catch(() => { });
    const SIZE = 2048, node = mc.createScriptProcessor(SIZE, 1, 1), from = mc.createMediaStreamSource(stream), sr = mc.sampleRate, dt = SIZE / sr;
    let ring = [], cap = null, noise = .006, hot = 0, quiet = 0, top = 0, give = null, still = .55;
    node.onaudioprocess = ev => {
      const f = new Float32Array(ev.inputBuffer.getChannelData(0));
      let s = 0; for (const x of f) s += x * x;
      const v = Math.sqrt(s / f.length);
      onLevel?.(v);
      if (!give) return;
      if (!cap) {
        ring.push(f); if (ring.length * dt > .36) ring.shift();
        if (v > Math.max(.011, noise * 3.2)) { if (++hot >= 2) { cap = ring; ring = []; quiet = 0; top = v; } }
        else { hot = 0; noise = noise * .93 + v * .07; }
      } else {
        cap.push(f); top = Math.max(top, v);
        quiet = v < Math.max(.007, noise * 2, top * .07) ? quiet + dt : 0;
        if (quiet > still || cap.length * dt > (still > .6 ? 7 : 5)) {
          const all = new Float32Array(cap.length * SIZE); cap.forEach((c, i) => all.set(c, i * SIZE));
          const done = give; give = null; done({ pcm: all, sr });
        }
      }
    };
    from.connect(node); node.connect(mc.destination);
    return {
      node, from,
      listen: (pause = .55) => new Promise(r => { ring = []; cap = null; hot = 0; still = pause; give = r; }), // pause = seconds of quiet that end it
      stop: v => { const d = give; give = null; d?.(v); },
      close: () => { give = null; stream.getTracks().forEach(t => t.stop()); node.disconnect(); mc.close().catch(() => { }); session('playback'); wake(); }
    };
  }

  /* ---------- keeping recordings ----------
     On claude.ai they go to the artifact's database. Anywhere else (the game on its own website), or where this person
     may not write there, they stay in this browser, in IndexedDB. */
  const device = (() => {
    let open = null;
    const base = () => open = open || new Promise((ok, no) => {
      const r = indexedDB.open('shirdeg', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('voice'); r.onsuccess = () => ok(r.result); r.onerror = () => { open = null; no(r.error); };
    });
    const run = async (mode, job) => { const d = await base(); return new Promise((ok, no) => { const t = d.transaction('voice', mode), q = job(t.objectStore('voice')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); };
    return {
      put: (k, v) => run('readwrite', s => s.put(v, k)),
      all: async () => { const [ks, vs] = [await run('readonly', s => s.getAllKeys()), await run('readonly', s => s.getAll())]; return ks.map((k, i) => [k, vs[i]]); }
    };
  })();
  let phrase = () => false; // which keys hold several words
  const load = (k, a) => { try { const f = unpack(a); clips[k] = { pcm: phrase(k) ? f : core(f, RATE), a }; return true; } catch { return false; } };
  async function store(k, a) {
    if (db) try { return await db.doc('voice/' + k).set({ a, r: RATE, at: Date.now() }); } catch (err) { if (err?.code !== 'invalid_argument') throw err; }
    await device.put(k, a);
  }
  async function keep(k, pcm) {
    const a = pack(pcm);
    clips[k] = { pcm, a }; tellAll();
    return store(k, a);
  }
  async function connect(f) {
    if (f) phrase = f;
    try { for (const [k, a] of await device.all()) load(k, a); } catch { /* private window: recordings last until it closes */ }
    tellAll();
    db = await self.claude?.use?.('db').catch(() => null) || null;
    db?.collection('voice').onSnapshot(snap => {
      for (const c of snap.docChanges()) {
        const a = c.doc.data()?.a;
        if (c.type === 'removed') delete clips[c.doc.id]; else if (typeof a === 'string') load(c.doc.id, a);
      }
      tellAll();
    }, () => { });
  }
  /* All recordings as one text file, to keep a copy or to send to another device or person. */
  const toFile = () => new File([JSON.stringify({ app: 'shirdeg', v: 1, r: RATE, words: Object.fromEntries(Object.entries(clips).filter(c => c[1].a).map(([k, c]) => [k, c.a])) })], 'shirdeg-voice.txt', { type: 'text/plain' });
  async function fromFile(file) { // {key: recording}, or null if it is some other file
    try {
      const o = JSON.parse(await file.text());
      if (o?.app !== 'shirdeg' || o.r !== RATE) return null;
      return Object.fromEntries(Object.entries(o.words).filter(([k, a]) => /^[a-z-]{1,40}$/.test(k) && typeof a === 'string' && /^[A-Za-z0-9+/=]+$/.test(a) && a.length < 250000));
    } catch { return null; }
  }
  async function add(words) { let n = 0; for (const [k, a] of Object.entries(words)) if (load(k, a)) { await store(k, a); n++; } tellAll(); return n; }

  return { wake, sfx, has, able, hush, say, clean, split, readFile, mic, keep, connect, toFile, fromFile, add, pack, unpack, onChange: f => subs.add(f), any: () => !!synth || Object.keys(clips).length > 0, clips };
})();
