// The call: tiles, movement, sound, turns and the ending.
import { CAST, HOMER, RULES, BYES, FRIENDS } from './cast.js';
import { ROUNDS, IDS, newGame, openingTurn, roundTurn, settle, leave, ending, fate, addressed, stage, aim, spoken, recent } from './director.js';
import { filler as readyMade, HOSTILE } from './fillers.js';
import { hangUp, howToLeave, GONE } from './exits.js';
import { draw, fight, courting, verdict, isNo, HOMER_WINE, TAKING_IN } from './wine.js';
import { recall, keep as save, fresh, nextQuestion, askedBefore, remember, notAgain, alreadySaid } from './memory.js';
import { load, clip, forget, transcribe } from './speech.js';
const $ = i => document.getElementById(i), sleep = ms => new Promise(f => setTimeout(f, ms));
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const nameOf = id => id === 'homer' ? 'Homer' : CAST[id].name;
const POSES = ['neutral', 'blink', 'talk', 'side', 'wonder', 'point', 'signature'];
const MODERN = /\b(film|movie|cinema|nolan|hollywood|actor|series|netflix|tv|television|internet|phone|online|social media|computer|robots?|a\.?i\.?|football|soccer|hockey|president|prime minister|politic\w*|election|news|modern|nowadays|today'?s|20\d\d|car|plane|music|celebrit\w*|canada|quebec|america\w*)\b/i;
const START = 'Start the show. Call wait_for_turn from ithaca-calling. When a turn arrives, write the lines and call send_lines. Its result is the next turn, so answer that one the same way. Keep going without ending your turn, and write nothing in the chat. If a wait ends or times out without a turn, that is normal: the guest is away. Call wait_for_turn again, and never ask for help. Use only these two tools, and never search the web.';
// Camera and window choices stay in this browser. Everything about the calls is kept in the saves folder by memory.js.
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage['ithaca-' + k] || '[]'); localStorage['ithaca-' + k] = JSON.stringify(v); } catch { return []; } };
const api = async (url, body) => { const r = await fetch(url, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw Error('The Ithaca Calling server gave an error.'); return r.json(); };
const usedFillers = [...recall('fillers')], usedExits = [...recall('exits')];

// ---------- Tiles ----------
let tiles = {}; const pictures = {};
const preload = Promise.all([...IDS.flatMap(id => [...POSES, 'bg'].map(p => [id, p])), ['homer', 'neutral']].map(([id, p]) => { const i = new Image(); i.alt = ''; i.src = `/image/${id}${p === 'neutral' ? '' : '_' + p}.png`; (pictures[id] ??= {})[p] = i; return i.decode().catch(() => { throw Error('A picture is missing: ' + i.src.split('/').pop()); }); }));
// Round picture buttons; the word shows when you point at them
const ICONS = {
  pause: '<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/>', play: '<path d="M8 4.800v14.400L19.500 12z"/>',
  cam: '<path d="M4.500 6.500h9A1.500 1.500 0 0 1 15 8v8a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 3 16V8a1.500 1.500 0 0 1 1.500-1.500zM16.500 10.500 21 7.500v9l-4.500-3z"/>' };
function icon(id, name, label) { const b = $(id); b.innerHTML = name === 'leave' ? PHONE : `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`; b.dataset.tip = label; b.setAttribute('aria-label', label); }
function makeTile(id, name, cameraOff) {
  const el = document.createElement('div'), label = document.createElement('span'); el.className = 'tile'; el.dataset.id = id; label.className = 'name'; label.textContent = name;
  const t = tiles[id] = { el, imgs: {}, pose: '' };
  if (cameraOff) { const d = document.createElement('div'), b = document.createElement('b'); d.className = 'off'; b.textContent = name[0].toUpperCase(); d.append(b, 'Camera off'); el.append(d); t.off = d; }
  else { for (const p of POSES) { const i = pictures[id][p]; if (!i) continue; i.classList.remove('show'); t.imgs[p] = i; el.append(i); } pose(t, 'neutral'); if (id === 'homer') el.classList.add('still'); else listen(t); }
  el.append(label); $('grid').append(el); return t;
}
function pose(t, p) { if (t.pose === p || !t.imgs[p]) return; t.imgs[t.pose]?.classList.remove('show'); t.imgs[p].classList.add('show'); t.pose = p; }
function layout() {
  const g = $('grid'), n = g.children.length, gap = innerWidth <= 700 ? 6 : 12, W = g.clientWidth - 16, H = g.clientHeight - 10; if (!n || W < 50) return;
  let best = [0, 1]; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), h = Math.min((H - gap * (r - 1)) / r, (W - gap * (c - 1)) / c * 16 / 9, 420); if (h > best[0] + 1) best = [h, c]; }
  g.style.setProperty('--h', Math.floor(best[0]) + 'px'); g.style.setProperty('--c', best[1]);
  $('count').textContent = Object.keys(tiles).length + ' people'; fit();
}
new ResizeObserver(layout).observe($('grid'));
// Whoever leaves keeps an empty tile: their background, a hang-up sign, then only the name, so nothing jumps around
const PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5c-3.6 0-7 .9-9.500 2.700-.8.600-1 1.500-.7 2.400l.7 1.900c.3.800 1.100 1.200 1.900 1l3-.8c.7-.2 1.100-.8 1.100-1.500v-1.900c1.100-.3 2.300-.4 3.500-.4s2.400.1 3.500.4v1.900c0 .7.400 1.300 1.100 1.500l3 .8c.8.200 1.600-.2 1.900-1l.7-1.900c.3-.9.100-1.800-.7-2.400C19 9.400 15.600 8.500 12 8.500z"/></svg>';
async function goodbye(id, style = 'calm') {
  const t = tiles[id]; if (!t) return; delete tiles[id]; t.closed = true; t.speaking = false; t.el.classList.remove('on', 'still');
  const loud = style === 'rage' || style === 'scream', soft = style === 'calm' || style === 'mild', bg = pictures[id].bg, sign = document.createElement('div');
  sign.className = 'sign'; sign.innerHTML = PHONE; const note = document.createElement('span'); note.textContent = pick(GONE[id]); sign.append(note);
  if (bg) { bg.classList.add('show', 'bg'); t.el.prepend(bg); }
  if (loud) { t.el.classList.add('shake'); await sleep(420); t.el.classList.remove('shake'); }
  if (!t.el.isConnected) return;
  noise(loud ? 'slam' : 'click', soft ? .5 : 1);
  t.el.classList.add('gone', soft ? 'fade' : 'cut'); t.el.append(sign); layout(); await sleep(soft ? 700 : 60);
  for (const i of [...t.el.querySelectorAll('img')]) if (i !== bg) i.remove();
  setTimeout(() => t.el.classList.add('done'), 2300); await sleep(500);
}
// The sound of a call ending, made here so no sound files are needed
function noise(kind, vol) {
  const now = ctx.currentTime + .01, slam = kind === 'slam', len = slam ? .5 : .05, b = new AudioBuffer({ length: len * 44100, sampleRate: 44100 }), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (slam ? 2600 : 260));
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = b; f.type = 'lowpass'; f.frequency.value = slam ? 700 : 3500; g.gain.value = (slam ? .7 : .25) * vol; n.connect(f).connect(g).connect(ctx.destination); n.start(now);
  const tone = (from, to, at, dur, v) => { const o = ctx.createOscillator(), h = ctx.createGain(); o.frequency.setValueAtTime(from, now + at); o.frequency.exponentialRampToValueAtTime(to, now + at + dur); h.gain.setValueAtTime(v * vol, now + at); h.gain.exponentialRampToValueAtTime(.001, now + at + dur); o.connect(h).connect(ctx.destination); o.start(now + at); o.stop(now + at + dur); };
  if (slam) tone(120, 38, 0, .35, .7); else { tone(480, 470, .05, .14, .1); tone(360, 350, .2, .2, .1); }
}
function knock() { const now = ctx.currentTime + .02; for (const at of [0, .2, .4]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(190, now + at); o.frequency.exponentialRampToValueAtTime(70, now + at + .09); g.gain.setValueAtTime(.55, now + at); g.gain.exponentialRampToValueAtTime(.001, now + at + .13); o.connect(g).connect(ctx.destination); o.start(now + at); o.stop(now + at + .15); } }
// Listening: blinks, with a glance now and then
async function listen(t) {
  await sleep(rnd(300, 4000));
  while (!t.closed) {
    if (!t.speaking && !held) {
      const r = Math.random(), hold = async (p, ms) => { if (!t.speaking) { pose(t, p); await sleep(ms); } };
      if (r < .3) { await hold(pick(['side', 'side', 'wonder']), rnd(700, 1700)); await hold('neutral', rnd(80, 250)); }
      await hold('blink', rnd(110, 170)); await hold('neutral', 90); if (r > .85) await hold('blink', 120);
      if (!t.speaking) pose(t, 'neutral');
    }
    await sleep(rnd(1800, 5200));
  }
}
// Speaking: the mouth follows the loudness, and the pose the model asked for comes up part of the way in
function perform(t, c, start, speed, want) {
  let mode = 'talk', until = 0, quiet = 0, flap = 0; t.speaking = true; t.el.classList.add('on');
  const len = c.buffer.duration / speed, wantAt = want && want !== 'talk' ? rnd(.15, .5) * len : 1e9, wantFor = Math.min(1.6, len * .4);
  const tick = () => {
    if (!t.speaking) return;
    const at = ctx.currentTime - start, now = performance.now(), v = c.env[Math.floor(at * speed * 50)] || 0;
    t.el.style.setProperty('--v', Math.min(1, v * .6)); // Homer's picture is still, so it glows with his voice
    if (v > .25) quiet = now;
    if (at >= wantAt && at < wantAt + wantFor) { pose(t, want); mode = ''; until = 0; }
    else if (now - quiet > 260) { if (mode !== 'pause') { mode = 'pause'; pose(t, pick(['neutral', 'wonder'])); } until = 0; }
    else {
      if (now > until) { mode = pick(['talk', 'talk', 'talk', 'side', 'side', 'point'].filter(p => p !== mode)); until = now + (mode === 'talk' ? rnd(800, 1700) : rnd(500, 1100)); }
      if (mode !== 'talk') pose(t, mode); else if (now > flap) { pose(t, v > .5 ? 'talk' : 'neutral'); flap = now + 90; }
    }
    requestAnimationFrame(tick);
  };
  tick();
  return () => { t.speaking = false; t.el.classList.remove('on'); pose(t, 'neutral'); };
}

// ---------- Sound ----------
let held = null; const free = async () => { while (held) await held; }; // held is set while the call is on hold
let pouring = false; // true while the wine is out
let ctx, run = 0, hush = null; // run changes when something new takes over; old work then stops itself
// Long lines get smaller letters; the caption itself never grows
function fit() { const c = $('cap'); c.style.fontSize = ''; for (let n = parseFloat(getComputedStyle(c).fontSize); c.scrollHeight > c.clientHeight && n > 11;) c.style.fontSize = --n + 'px'; }
const caption = (who, text) => { const c = $('cap'); c.replaceChildren(); if (who) { const b = document.createElement('b'); b.textContent = who + ': '; c.append(b); } c.append(text); fit(); };
const take = () => { hush?.(); hush = null; forget(); return ++run; };
const voice = (l, urgent) => clip(l.who, l.text, urgent);
// Says one line, always to its last word. Only you can cut somebody off.
async function say(l, id) {
  let c; try { c = await voice(l, true); } catch (e) { if (id !== run) return; console.error(e); caption(nameOf(l.who), l.text); await sleep(2500); return; }
  await free(); const t = tiles[l.who]; if (id !== run || !t) return;
  const s = ctx.createBufferSource(), speed = CAST[l.who]?.speed || 1, start = ctx.currentTime + .04;
  s.buffer = c.buffer; s.playbackRate.value = speed; s.connect(ctx.destination);
  const rest = perform(t, c, start, speed, l.pose); caption(nameOf(l.who), l.text); let over = false;
  await new Promise(done => {
    const end = () => { if (!over) { over = true; rest(); } done(); };
    s.onended = end; hush = () => { try { s.stop(); } catch {} end(); }; s.start(start);
  });
}
async function speak(lines, id, after) {
  for (let i = 0; i < lines.length && id === run; i++) {
    const jumps = lines[i + 1]?.interrupts && !lines[i].last; // the next one jumps in without a pause, but only once this one has finished
    if (lines[i + 1]) voice(lines[i + 1]).catch(() => {});
    if (lines[i + 2]) voice(lines[i + 2]).catch(() => {});
    if (jumps) await voice(lines[i + 1]).catch(() => {}); // it must be ready
    if (id !== run) return;
    const entry = note({ who: lines[i].who, to: lines[i].to, about: lines[i].about, text: lines[i].text });
    await say(lines[i], id); if (id !== run) { entry.cut = true; return; } if (lines[i].made) remember(lines[i]);
    if (lines[i].last) await sleep(350 + 1000 * (ctx.outputLatency || 0)); if (id !== run) return; // the speakers run a little behind
    await after?.(lines[i], i); await free(); if (id !== run) return;
    if (!jumps && i + 1 < lines.length) await sleep(rnd(120, 420));
  }
}

// ---------- Hold ----------
// The line being spoken finishes, then nothing else starts until Resume. The model stays in its open wait, or finishes writing and its lines are kept.
let hadCamera = false;
function hold(on) {
  if (on === !!held) return; document.body.classList.toggle('held', on); $('held').hidden = !on; $('panel').inert = on; $('cam').disabled = on; camList(); icon('hold', on ? 'play' : 'pause', on ? 'Resume' : 'Hold'); $('hold').classList.toggle('main', on);
  if (on) { let open; held = new Promise(f => { open = f; }); held.open = open; undo?.(); hadCamera = !!camera; if (camera) camOff(); watch(held); }
  else { const g = held; held = null; g.open(); if (hadCamera && tiles.you) camOn(); hadCamera = false; }
}
// Says so if the model stops waiting while the call is on hold, and until it is back
async function watch(mine) {
  let since = 0, lost = false; const call = game;
  while (game === call && tiles.you && (held === mine || lost && !held)) {
    const s = await api('/api/state').catch(() => null); if (game !== call || !tiles.you) return;
    if (!s) { notice('The Ithaca Calling window was closed. This call cannot carry on.'); return; }
    if (s.listening || s.working) { since = 0; if (lost) { lost = false; notice(''); } }
    else if (!since) since = Date.now();
    else if (!lost && Date.now() - since > 20000) { lost = true; lostNotice(); }
    await sleep(2000);
  }
}
const lostNotice = () => notice('The local model has stopped listening. Send it the start message again, in the same chat or a new one.', 'Copy the message', () => navigator.clipboard.writeText(START));
$('hold').onclick = () => { $('hold').blur(); hold(!held); }; // blur, so Space still means talk

// The light beside the camera. Green: the model is waiting for a turn, or writing one. Orange: it has gone, or has written for over 90 seconds without an answer.
async function light() {
  let quiet = 0, writing = 0;
  for (;; await sleep(1000)) {
    if ($('grid').hidden) { quiet = writing = 0; continue; }
    const s = await api('/api/state').catch(() => null), now = Date.now();
    if (s?.listening) quiet = writing = 0; else if (s?.working) { quiet = 0; writing ||= now; } else quiet ||= now;
    const lost = quiet && now - quiet > 3000 || writing && now - writing > 90000, state = lost ? 'lost' : writing ? 'busy' : 'on';
    if ($('led').className !== state) { $('led').className = state; $('led').dataset.tip = lost ? 'Establishing connection' : writing ? 'Local model connected, writing' : 'Local model connected'; $('ledtext').textContent = lost ? 'Establishing connection' : ''; }
  }
}
light();

// ---------- You ----------
let undo = null; // drops a recording and goes back to where you were
let camera = null, rec = null, answer = null, mode = '';
const LABEL = { choose: 'I have a question', answer: 'Answer', recording: 'Done talking', writing: 'Writing it down', panel: 'Interrupt', wait: 'They are thinking', busy: 'One moment' };
function show(m) {
  mode = m; const b = $('talk'); b.textContent = LABEL[m]; b.className = m === 'recording' ? 'btn rec' : 'btn main'; b.disabled = ['writing', 'wait', 'busy'].includes(m);
  $('askme').hidden = $('wine').hidden = m !== 'choose' || pouring; $('stop').hidden = !pouring || !['panel', 'choose'].includes(m); $('type').hidden = !['choose', 'answer', 'panel'].includes(m); $('chips').replaceChildren();
  if (m === 'answer') chips(offers);
}
let offers = []; // ready-made answers, for the last one standing
const chips = texts => { for (const text of texts) { const b = document.createElement('button'); b.className = 'chip'; b.textContent = text; b.onclick = () => give({ text }); $('chips').append(b); } };
const notice = (text, label, act) => { const n = $('notice'); n.hidden = !text; n.replaceChildren(text || ''); if (label) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.onclick = act; n.append(b); } };
const guest = m => new Promise(f => { answer = f; show(m); });
const give = v => { const f = answer; if (!f) return; answer = null; f(v); };
let speakId = 0;
async function record() {
  const back = mode, id = ++speakId; let stream; notice('');
  if (back === 'panel') cut(); else hush?.();
  show('busy');
  const again = m => { undo = null; notice(m); show(back === 'panel' ? 'choose' : back); };
  undo = () => { speakId++; if (rec?.state === 'recording') rec.stop(); rec = null; again(''); caption('', ''); };
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  catch (e) { if (id === speakId) again(e.name === 'NotAllowedError' ? 'The microphone is blocked. Allow it with the icon in the address bar, or type.' : e.name === 'NotFoundError' ? 'No microphone was found. You can type instead.' : 'The microphone could not start. You can type instead.'); return; }
  if (id !== speakId) return stream.getTracks().forEach(t => t.stop());
  const mr = rec = new MediaRecorder(stream), chunks = [], an = ctx.createAnalyser(), src = ctx.createMediaStreamSource(stream), buf = new Float32Array(an.fftSize), t0 = performance.now(); src.connect(an); let loud = 0;
  const timer = setInterval(() => { an.getFloatTimeDomainData(buf); if (Math.sqrt(buf.reduce((a, v) => a + v * v, 0) / buf.length) > .015) loud = performance.now(); tiles.you?.el.classList.toggle('on', performance.now() - loud < 400); if (performance.now() - t0 > 60000) stopTalking(); }, 60);
  mr.ondataavailable = e => chunks.push(e.data);
  mr.onstop = async () => {
    clearInterval(timer); src.disconnect(); stream.getTracks().forEach(t => t.stop()); tiles.you?.el.classList.remove('on'); if (id !== speakId) return;
    let text = ''; try { text = await transcribe(new Blob(chunks, { type: mr.mimeType }), ctx); } catch (e) { console.error(e); }
    if (id !== speakId) return;
    if (text) give({ text }); else again('No words were heard. Try again, or type.');
  };
  mr.start(); show('recording'); caption('', 'Everybody is listening to you.');
}
function stopTalking() { undo = null; if (rec?.state === 'recording') { show('writing'); rec.stop(); } rec = null; }
let cut = () => {}; // set while the panel can be interrupted
$('talk').onclick = () => mode === 'recording' ? stopTalking() : record();
$('askme').onclick = () => give({ askme: true });
$('wine').onclick = () => { $('wine').blur(); notice(''); give({ wine: true }); };
$('stop').onclick = () => { $('stop').blur(); notice(''); cut(); give({ stop: true }); };
$('type').onsubmit = e => { e.preventDefault(); const text = $('text').value.trim(); if (!text) return; $('text').value = ''; notice(''); if (mode === 'panel') cut(); give({ text }); };
addEventListener('keydown', e => { if (e.code === 'Space' && !held && !e.repeat && !$('panel').hidden && !/INPUT|BUTTON|SELECT/.test(document.activeElement.tagName) && !$('talk').disabled) { e.preventDefault(); $('talk').click(); } });
// Your camera: a switch, and a list of the cameras in this computer. Your choice is remembered.
let chosen = store('camera')[0] || '', camJob = 0;
const VIRTUAL = /virtual|obs\b|snap camera|manycam|droidcam|ndi/i; // these often send a black picture when their own program is closed
const camSay = text => { if (tiles.you) { const n = tiles.you.camNote ??= document.createElement('div'); n.className = 'camnote'; n.textContent = text; n.hidden = !text; if (!n.isConnected) tiles.you.el.append(n); } };
// Some cameras, HDMI capture sticks above all, send black in one picture size and work in another. Each is tried, and the one that works is remembered.
const SIZES = [[1280, 720], [1920, 1080], [640, 480], null]; let [sizeAt = 0, direct = false] = store('camsize');
const openCam = id => { const z = SIZES[sizeAt % SIZES.length], v = { ...(z ? { width: { ideal: z[0] }, height: { ideal: z[1] }, frameRate: { ideal: 30 } } : {}), ...(id ? { deviceId: { exact: id } } : {}) }; return navigator.mediaDevices.getUserMedia({ video: Object.keys(v).length ? v : true }); };
const cameras = async () => (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'videoinput');
async function camOn(tries = 1, same = '') {
  const job = ++camJob; let s = null, why = ''; const want = same || chosen; camStop(); camSay(''); $('cam').setAttribute('aria-checked', 'true');
  const late = () => { if (job === camJob && tiles.you) return false; s?.getTracks().forEach(t => t.stop()); return true; };
  try {
    try { s = await openCam(want); } catch (e) { if (!want || !/NotFound|Overconstrained/.test(e.name)) throw e; s = await openCam(''); } // the remembered camera is unplugged
    if (late()) return;
    // Nobody chose this one: take a real camera before a virtual one
    if (!want && VIRTUAL.test(s.getVideoTracks()[0].label)) for (const d of (await cameras()).filter(d => d.label && !VIRTUAL.test(d.label))) { s.getTracks().forEach(t => t.stop()); try { s = await openCam(d.deviceId); break; } catch { s = null; } if (late()) return; }
    s ??= await openCam('');
  } catch (e) { s = null; console.error('Camera:', e.name, e.message); if (/NotReadable|Abort/.test(e.name) && tries < SIZES.length && !late()) { sizeAt++; await sleep(400); return job === camJob && tiles.you ? camOn(tries + 1, want) : undefined; } why = { NotAllowedError: 'The camera is blocked. Allow it with the icon in the address bar.', NotFoundError: 'No camera was found.', NotReadableError: 'The browser could not start this camera. Close any other program that uses it, such as Windows Camera, and switch it on again.' }[e.name] || `This camera could not start (${e.name}).`; }
  if (late()) return; camera = s;
  if (!s) { camIcon(); camSay(why); return; }
  const v = document.createElement('video'); v.muted = v.autoplay = v.playsInline = true; v.srcObject = s; tiles.you.el.prepend(v); tiles.you.off.hidden = true; tiles.you.video = v; v.play().catch(() => {});
  s.getVideoTracks()[0].onended = () => { if (camera === s) { camOff(); camSay('The camera was disconnected.'); } };
  camIcon();
  // No picture: read the camera without the graphics card, then try the other sizes, then say what was received
  const look = document.createElement('canvas'), x = look.getContext('2d', { willReadFrequently: true }), track = s.getVideoTracks()[0], info = track.getSettings(), label = track.label.replace(/ \([0-9a-f]{4}:[0-9a-f]{4}\)$/i, ''); look.width = look.height = 24;
  const here = () => camera === s && job === camJob, bright = from => { x.clearRect(0, 0, 24, 24); x.drawImage(from, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let top = 0, drawn = 0; for (let i = 0; i < d.length; i++) i % 4 < 3 ? top = Math.max(top, d[i]) : drawn = Math.max(drawn, d[i]); return [top, drawn]; };
  let dark = 0, saw = false, frames = 0, plain = null, seen = [0, 0]; v.requestVideoFrameCallback?.(function count() { frames++; if (here()) v.requestVideoFrameCallback(count); });
  if (tries > 1) camSay('No picture yet. Trying another picture size.');
  const startPlain = () => { plain = plainView(track, here); };
  if (direct) startPlain();
  while (here()) {
    await sleep(700); if (!here()) return; if (v.paused) v.play().catch(() => {});
    const byVideo = v.videoWidth ? seen = bright(v) : [0, 0], byPlain = plain?.canvas.width > 24 ? bright(plain.canvas) : [0, 0], good = byVideo[0] >= 14 ? v : byPlain[0] >= 14 ? plain.canvas : null;
    if (good) { dark = 0; camSay(''); if (tiles.you.video !== good) { tiles.you.video.replaceWith(good); tiles.you.video = good; } if (!saw) { saw = true; direct = good !== v; sizeAt %= SIZES.length; store('camsize', [sizeAt, direct]); } continue; }
    dark++; if (dark === 3 && !plain) startPlain(); if (dark < 6) continue;
    if (!saw && tries < SIZES.length && !VIRTUAL.test(label)) { sizeAt++; return camOn(tries + 1, info.deviceId || want); }
    camSay(`${label}: no picture. Details: ${v.videoWidth}×${v.videoHeight}, ${frames} frames, ${v.paused ? 'paused' : 'playing'}${track.muted ? ', muted' : ''}, ${seen[1] ? 'black' : 'not drawn'}; direct: ${plain?.note || 'nothing'}.`);
  }
}
// Shows the camera on a canvas, turning the raw picture into colours here instead of on the graphics card
function plainView(track, here) {
  const canvas = document.createElement('canvas'), p = { canvas, note: '' }; canvas.width = canvas.height = 1;
  (async () => {
    if (!window.MediaStreamTrackProcessor) { p.note = 'not available'; return; }
    const reader = new MediaStreamTrackProcessor({ track, maxBufferSize: 1 }).readable.getReader(); let n = 0, buf = new Uint8Array(0), img, c;
    try {
      while (here()) {
        const { value: f, done } = await reader.read(); if (done) break;
        try {
          const kind = f.format;
          if (!kind) { const w = Math.min(640, f.displayWidth), h = Math.round(f.displayHeight * w / f.displayWidth); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; c = null; } c ??= canvas.getContext('2d', { willReadFrequently: true }); c.drawImage(f, 0, 0, w, h); p.note = `closed picture ${f.displayWidth}×${f.displayHeight}, ${++n} frames`; continue; } // the raw picture is hidden, so the browser has to draw it
          const size = f.allocationSize(); if (buf.length < size) buf = new Uint8Array(size);
          const at = await f.copyTo(buf), W = f.visibleRect.width, H = f.visibleRect.height, w = Math.min(640, W), h = Math.round(H * w / W);
          if (!img || img.width !== w || img.height !== h) { canvas.width = w; canvas.height = h; c = canvas.getContext('2d', { willReadFrequently: true }); img = c.createImageData(w, h); }
          const o = img.data, rgb = /^(RGB|BGR)/.test(kind), swap = kind[0] === 'B', nv = kind === 'NV12', half = kind === 'I422' ? 0 : 1; if (!rgb && !nv && !/^I42[02]/.test(kind)) throw Error(kind);
          for (let y = 0, k = 0; y < h; y++) { const sy = (y * H / h) | 0; for (let q = 0; q < w; q++, k += 4) { const sx = (q * W / w) | 0;
            if (rgb) { const a = at[0].offset + sy * at[0].stride + sx * 4; o[k] = buf[a + (swap ? 2 : 0)]; o[k + 1] = buf[a + 1]; o[k + 2] = buf[a + (swap ? 0 : 2)]; }
            else { const Y = 1.164 * (buf[at[0].offset + sy * at[0].stride + sx] - 16), cy = sy >> half, cx = sx >> 1, U = (nv ? buf[at[1].offset + cy * at[1].stride + cx * 2] : buf[at[1].offset + cy * at[1].stride + cx]) - 128, V = (nv ? buf[at[1].offset + cy * at[1].stride + cx * 2 + 1] : buf[at[2].offset + cy * at[2].stride + cx]) - 128; o[k] = Y + 1.596 * V; o[k + 1] = Y - .392 * U - .813 * V; o[k + 2] = Y + 2.017 * U; }
            o[k + 3] = 255; } }
          c.putImageData(img, 0, 0); p.note = `${kind} ${W}×${H}, ${++n} frames`;
        } catch (e) { p.note = `failed, ${e.name} ${e.message}`.slice(0, 90); } finally { f.close(); }
      }
    } catch (e) { p.note = `failed, ${e.name}`; } finally { reader.cancel().catch(() => {}); }
  })();
  return p;
}
function camStop() { camera?.getTracks().forEach(t => { t.onended = null; t.stop(); }); camera = null; if (tiles.you) { tiles.you.video?.remove(); tiles.you.video = null; tiles.you.off.hidden = false; } }
function camOff() { camJob++; camStop(); camSay(''); camIcon(); }
function camIcon() { const b = $('cam'), on = !!camera; b.setAttribute('aria-checked', on); b.dataset.tip = on ? 'Camera on' : 'Camera off'; camList(); }
async function camList() {
  const all = await cameras(), pickList = $('cams'), now = camera?.getVideoTracks()[0].getSettings().deviceId || chosen;
  pickList.replaceChildren(...(all.length ? all : [{ deviceId: '', label: 'No camera found' }]).map((d, i) => { const o = document.createElement('option'); o.value = d.deviceId; o.textContent = d.label.replace(/ \([0-9a-f]{4}:[0-9a-f]{4}\)$/i, '') || 'Camera ' + (i + 1); return o; }));
  if (all.some(d => d.deviceId === now)) pickList.value = now; pickList.disabled = !all.length || !!held; pickList.title = pickList.selectedOptions[0]?.textContent || '';
}
$('cam').innerHTML = `<i><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.cam}</svg></i>`; camIcon(); icon('hold', 'pause', 'Hold'); icon('leave', 'leave', 'Leave');
$('cam').onclick = () => { $('cam').blur(); $('cam').getAttribute('aria-checked') === 'true' ? camOff() : camOn(); };
$('cams').onchange = () => { chosen = $('cams').value; store('camera', [chosen]); sizeAt = 0; direct = false; $('cams').blur(); camOff(); }; // choosing never switches the camera on: only the switch does
navigator.mediaDevices?.addEventListener('devicechange', camList);

// ---------- The model writes while the call keeps talking ----------
let game = null;
const note = l => { if (game && l) game.log.push(l); return l; }; // what was really heard, with who it was said to
const filler = (kinds, opt) => aim(readyMade(kinds, opt), opt.guest, opt.target?.id, ['hello', 'back', 'offer', 'next', 'last'].includes(kinds[0]));
async function ask(text, query, id, rules, coming = [], cast = []) { // coming: lines that will be heard before this answer is. cast: who will speak
  text += alreadySaid(cast, [...game.log, ...coming], nameOf);
  text = recent([...game.log, ...coming], game.guest) + text;
  const { id: turn } = await api('/api/turn', { text, query, rules }); let t0 = Date.now(), warned = false;
  for (;;) {
    const r = await api('/api/reply', { id: turn }); if (id !== run) return null; if (r.reply) { notice(''); for (const l of r.reply.lines) l.made = true; return r.reply; }
    if (!r.pending) await sleep(400);
    const s = await api('/api/state'); if (id !== run) return null;
    if (held) { t0 = Date.now(); continue; }
    if (!s.listening && !s.working && Date.now() - t0 > 8000) { warned = true; lostNotice(); }
    else if (warned) { warned = false; notice(''); }
    else if (Date.now() - t0 > 150000) notice('The local model is taking very long. Look at its chat to see if it needs something.');
  }
}
// Finds the fillers for this moment. The first exchange is chosen before the model starts, so it knows what was said.
function plan(kind, text, target, interrupted) {
  const s = game, opt = { here: s.here, guest: s.guest, used: usedFillers, call: s.call }, to = addressed(s, text), who = kind === 'answer' ? target : to.ids[0], T = who ? { id: who, name: nameOf(who) } : null;
  const nasty = HOSTILE.test(text), main = nasty ? 'hostile' : kind === 'answer' ? 'answer' : MODERN.test(text) ? 'modern' : to.kind, hot = stage(s) >= 2;
  const get = kinds => { const f = filler(kinds, { ...opt, target: T }); save('fillers', usedFillers.slice(-420)); return f; };
  const k = nasty ? 'quickHostile' : interrupted ? 'quickCut' : kind === 'answer' ? 'quickAnswer' : 'quick', quick = stash[k] || get([k]); delete stash[k]; quick.forEach(l => s.call.add(l.who + ': ' + l.text));
  s.homer.push(...quick);
  return { quick, first: get([main, 'any']), more: n => get(n > 4 && n % 3 === 2 ? ['long', 'any'] : hot && n % 2 ? ['angry', 'any'] : n === 1 && to.kind !== 'all' && Math.random() < .4 ? [main, 'any'] : ['any']) };
}
async function whileThinking(reply, p, id) {
  let ready = false; reply.then(r => { ready = true; if (r?.lines[0] && id === run) clip(r.lines[0].who, r.lines[0].text, true).catch(() => {}); }).catch(() => { ready = true; });
  const pause = async ms => { for (const end = Date.now() + ms; Date.now() < end && !ready && id === run;) await sleep(60); };
  if (p.quick) await speak(p.quick, id);
  await pause(rnd(500, 1000)); await free();
  for (let n = 0; !ready && id === run; n++) {
    const x = n || !p.first ? p.more(n) : p.first; for (const l of x) clip(l.who, l.text).catch(() => {});
    await speak(x, id); if (id !== run) return; // an exchange is always finished, never chopped
    await pause(n < 1 ? rnd(900, 1800) : rnd(1800, 3800)); await free();
  }
}
const heard = p => `\n\nWHILE YOU WRITE, THE CALL ALREADY HEARS THIS. Continue from it and do not repeat it:\n${[...p.quick, ...p.first].map(l => spoken(l, game.guest)).join('\n')}${game.homer.length ? `\nIf you write a line for Homer, do not repeat these: ${game.homer.slice(-10).map(l => `"${l.text}"`).join(' ')}` : ''}`;
async function left(id, style) {
  leave(game, id); note({ gone: id }); await goodbye(id, style);
  if (run) $('said').textContent = `${nameOf(id)} has left the call.${id === 'scylla' ? ' Six times.' : ''}`;
}

// Adds each leaver's hang-up line right after the last thing they say
function withExits(lines, leaving, { styles, own }, first) {
  const out = [...lines];
  for (const w of leaving) { const i = out.findLastIndex(l => l.who === w), others = game.here.filter(x => !leaving.includes(x));
    if (own[w] && i > 0 && out[i - 1].who === w) continue; // the model wrote its own
    const x = hangUp(w, styles[w], nameOf(pick(others)), usedExits); if (i < 0) first ? out.unshift(x) : out.push(x); else { out.splice(i + 1, 0, x); if (out[i + 2]) out[i + 2] = { ...out[i + 2], interrupts: false }; } }
  save('exits', usedExits.slice(-110)); return out;
}
// Marks the last line of everybody who is about to hang up: it is always heard to its end
const goodbyes = (lines, who) => lines.map((l, i) => who.includes(l.who) && lines.findLastIndex(x => x.who === l.who) === i ? { ...l, last: true } : l);

// ---------- The show ----------
const homer = kind => filler([kind], { here: [], guest: game.guest, used: usedFillers, call: game.call })[0]; // one line of Homer's from fillers.js
const CHIPS = ['Who here is the biggest liar?', 'How do you all feel about the latest Odyssey film?', 'What is the worst thing you ever did to a guest?', 'Whose fault was all of this?', 'Which one of you would I survive a week with?', 'What do you regret?', 'Who should have been left at home?', 'Who had the worst twenty years?'];
const DUO = { odysseus: 'Odysseus, was the long way home really an accident?', penelope: 'Penelope, when did you first know it was really him?', telemachus: 'Telemachus, are you angry with your father?', athena: 'Athena, why do you forgive only Odysseus?', circe: 'Circe, why pigs?', calypso: 'Calypso, would you take him back?', polyphemus: 'Polyphemus, what do you miss most?', scylla: 'Scylla, why exactly six?' };
function suggest(id) {
  setTimeout(() => {
    if (id !== run || mode !== 'choose') return; const film = CHIPS[1], rest = CHIPS.filter(c => c !== film && !game.said.some(s => s.text === c));
    const list = [DUO[pick(game.here)], pick(rest), game.said.some(s => MODERN.test(s.text)) ? pick(rest.slice(1)) : film];
    chips(new Set(list));
  }, 9000);
}
// The very first words of each kind are made in advance, so there is never a gap after you speak
const stash = {};
function ready() { for (const k of ['quick', 'quickAnswer', 'quickCut', 'quickHostile']) if (!stash[k]) stash[k] = filler([k], { here: IDS, guest: '', used: usedFillers, call: game?.call }); for (const l of Object.values(stash).flat()) clip(l.who, l.text).catch(() => {}); }

async function play(name, history) {
  const s = game = newGame(name, history); s.call = new Set(Object.values(stash).flat().map(l => l.who + ': ' + l.text)); s.homer = []; s.log = []; let id = take(), nextIn = null;
  $('said').textContent = ''; show('busy'); caption('', 'Joining'); notice('');
  const rules = RULES(name, s.grudges, s.notes), seen = { who: [], lines: [], about: [], words: [], ...recall('openings')[0] }, o = openingTurn(s, rules, seen), reply = ask(o.text, '', id, rules, [], o.who);
  const hello = homer(s.before ? 'back' : 'hello'); if (s.before) hello.text = hello.text.replaceAll('{F}', nameOf(s.before.friend)).replaceAll('{E}', nameOf(s.before.enemy));
  save('fillers', usedFillers.slice(-420));
  save('openings', [seen]); clip(o.first.who, o.first.text).catch(() => {}); await speak([hello, o.first], id);
  const first = await Promise.race([reply, sleep(6000)]); if (id !== run) return;
  const back = first && notAgain(first.lines.filter(l => tiles[l.who])).lines.slice(0, 2) || [{ who: o.who[1], to: 'guest', text: pick(CAST[o.who[1]].rude.filter(t => !seen.lines.includes(t))) || CAST[o.who[1]].rude[0] }];
  if (first) seen.words = [...seen.words, ...back.map(l => l.text)].slice(-6); else seen.lines.push(back[0].text); save('openings', [seen]);
  await speak(back, id); if (id !== run) return;

  let after = ''; // what Homer says after the wine, in place of calling the next round
  for (s.round = 1; s.round <= ROUNDS; s.round++) {
    let said = nextIn, interrupted = !!nextIn, asker = null, question = '', facts = ''; nextIn = null;
    if (!said) {
      show('busy'); const line = after ? { who: 'homer', to: 'everyone', text: after } : homer(s.round === 1 ? 'offer' : s.round === ROUNDS ? 'last' : 'next');
      after = ''; const wait = guest('choose'); suggest(id); speak([line], id).then(ready); // you may answer before Homer finishes
      said = await wait; hush?.();
      id = take();
    }
    if (said.wine) { const r = await pour(s); if (r !== 'stopped') return; id = take(); after = draw(HOMER_WINE.stop, 'stop', wineUsed); save('wine', [wineUsed]); s.round--; continue; }
    if (said.askme) {
      const old = new Set(recall('questions')); ({ who: asker, text: question } = nextQuestion(s.here, Object.fromEntries(IDS.map(i => [i, CAST[i].ask])), s.asked)); s.asked.push({ who: asker, text: question }); facts = askedBefore(s.guest, asker, question, s.asked, nameOf, old.has(question));
      show('busy'); const wait = guest('answer'); $('said').textContent = `${nameOf(asker)} asks: ${question}`; speak([{ who: asker, to: 'guest', text: question, pose: 'point' }], id);
      said = await wait; hush?.(); id = take();
    }
    const kind = asker ? 'answer' : 'question', text = said.text.slice(0, 600), t = roundTurn(s, kind, text, asker, question, interrupted, facts), p = plan(kind, text, asker, interrupted);
    $('said').textContent = `You: ${text}`; caption('', ''); show('wait');
    const pending = ask(t.text + heard(p), t.query, id, undefined, [], t.cast); note({ who: 'guest', to: asker || (x => x.length === 1 ? x[0] : 'everyone')(addressed(s, text).ids), text }); await whileThinking(pending, p, id);
    const r = await pending; if (!r || id !== run) return;
    s.said.push({ text, likes: r.likes }); settle(s, r);
    // Everyone who is leaving says why, then hangs up, and says nothing after it
    const lines = goodbyes(withExits(notAgain(r.lines.filter(l => tiles[l.who])).lines, t.leaving, t), t.leaving);
    const lastOf = w => lines.findLastIndex(l => l.who === w), going = [...t.leaving];
    let stopped = null;
    if (s.round < ROUNDS) { cut = () => { cut = () => {}; stopped = guest('busy'); id = take(); caption('', ''); }; show('panel'); } else show('busy');
    const mine = id; await speak(lines, mine, async (l, i) => { if (going.includes(l.who) && lastOf(l.who) === i) { going.splice(going.indexOf(l.who), 1); await left(l.who, t.styles[l.who]); } });
    if (stopped) { for (const w of going) left(w); nextIn = await stopped; id = take(); }
    else { cut = () => {}; if (mine !== run) return; for (const w of going) await left(w); }
    if (nextIn?.askme) nextIn = null;
  }
  // The end
  const e = ending(s), p = { quick: [homer('two')], first: filler(['any'], { here: s.here, guest: name, used: usedFillers, call: s.call }), more: () => filler(['any'], { here: s.here, guest: name, used: usedFillers, call: s.call }) };
  show('wait'); const pending = ask(e.text, '', id, undefined, [], [e.loser, e.friend]); await whileThinking(pending, p, id); const r = await pending; if (!r || id !== run) return;
  let { lines, dropped } = notAgain(r.lines.filter(l => ['homer', e.friend, e.loser].includes(l.who))); const lost = !lines.some(l => l.who === e.friend);
  if (lost) lines.push({ who: e.friend, to: 'guest', text: `Fine. I like you. We will ${e.plan}.` }); if (lost || dropped.some(l => l.who === e.friend)) warn(lines, e.friend, e); homerLeaves(lines, e.friend);
  const bye = howToLeave(s.people[e.loser].anger + 20); lines = withExits(lines, [e.loser], { styles: { [e.loser]: bye }, own: {} }, true); lines = goodbyes(lines, ['homer', e.friend, e.loser]); const lastOf = w => lines.findLastIndex(l => l.who === w); show('busy');
  await speak(lines, id, async (l, i) => { if (l.who !== e.friend && lastOf(l.who) === i) { if (l.who === 'homer') await goodbye('homer'); else await left(l.who, bye); } }); if (id !== run) return;
  await api('/api/save', { name, friend: e.friend, enemy: e.enemy, plan: e.plan }).catch(() => {});
  await sleep(700); await free(); if (id === run) finish(e, name);
}

// When the model left these out, or said what it has said before
function warn(lines, who, e) { if (!lines.some(l => l.who === who && l.text.includes(nameOf(e.enemy)))) lines.push({ who, to: 'guest', text: `${nameOf(e.enemy)} ${e.warning}.` }); }
function homerLeaves(lines, before) { if (lines.some(l => l.who === 'homer')) return; const i = lines.findIndex(l => l.who === before); lines.splice(i < 0 ? lines.length : i, 0, { who: 'homer', to: 'everyone', text: fresh('byes', BYES) }); }

// ---------- Pour the Wine ----------
// Fight after fight, each written while the one before it plays, until one of them is left or you stop it.
const wineUsed = recall('wine')[0] || {};
async function pour(s) {
  let id = take(), next = null, text = '', mine, halt, stopped; const keep = () => save('wine', [wineUsed]), homerSays = k => { const l = { who: 'homer', to: 'everyone', text: draw(HOMER_WINE[k], k, wineUsed) }; keep(); return l; };
  const wine = on => { pouring = on; document.body.classList.toggle('wine', on); };
  const more = () => filler(Math.random() < .6 ? ['angry', 'any'] : ['any'], { here: s.here, guest: s.guest, used: usedFillers, call: s.call });
  const end = () => { const e = fate(s, s.here[0]), line = homerSays('alone'), w = s.here[0]; return { e, w, line, pending: ask(courting(s, w, e) + heard({ quick: [line], first: [] }), '', id, undefined, [], [w]) }; };
  wine(true); let quick = [homerSays('start')]; $('said').textContent = 'Pour the Wine'; caption('', ''); notice('');
  while (s.here.length > 1) {
    mine = id; stopped = null; halt = new Promise(f => { cut = () => { cut = () => {}; stopped = guest('busy'); id = take(); caption('', ''); f(null); }; }); show('panel');
    const p = text ? plan('question', text, null, true) : { quick, first: next ? null : more(), more }; quick = [];
    if (text) $('said').textContent = `You: ${text}`;
    if (!next) { const f = fight(s, s.here, wineUsed, text); keep(); next = { f, pending: ask(f.text + heard(p), `${text} ${f.query}`, id, undefined, [], f.cast) }; if (text) note({ who: 'guest', to: 'everyone', text }); }
    const { f, pending } = next; next = null; pending.catch(() => {});
    await Promise.race([whileThinking(pending, p, mine), halt]); const r = stopped ? null : await Promise.race([pending, halt]);
    if (!stopped) {
      if (!r || mine !== run) return 'gone';
      if (text) s.said.push({ text, likes: r.likes }); text = ''; settle(s, r); s.heat++; s.spilled.push(f.secret); s.blowup = f.secret;
      const lines = goodbyes(withExits(notAgain(r.lines.filter(l => tiles[l.who])).lines, f.leaving, f), f.leaving), lastOf = w => lines.findLastIndex(l => l.who === w), going = [...f.leaving], stay = s.here.filter(x => !f.leaving.includes(x));
      const door = lines.findIndex((l, i) => i > 0 && l.who === 'homer'); let at = 0; // the line being said
      // The next fight is written now, so it is ready when this one ends
      if (stay.length > 1) { const n = fight(s, stay, wineUsed, ''); keep(); next = { f: n, pending: ask(n.text, n.query, id, undefined, lines, n.cast) }; next.pending.then(x => { const l = x?.lines[0]; if (l && mine === run) clip(l.who, l.text).catch(() => {}); }).catch(() => {}); }
      if (door === 1) { knock(); await sleep(650); }
      await speak(lines, mine, async (l, i) => { at = i + 1; if (going.includes(l.who) && lastOf(l.who) === i) { going.splice(going.indexOf(l.who), 1); await left(l.who, f.styles[l.who]); } if (i + 1 === door && mine === run) { knock(); await sleep(650); } });
      // If you cut in, only somebody who was already hanging up is gone
      if (stopped) { for (const w of going) if (lastOf(w) === at) left(w); } else { if (mine !== run) return 'gone'; for (const w of going) await left(w); }
    }
    if (stopped) { next = null; const said = await stopped; id = take(); if (said.stop && s.here.length > 1) { cut = () => {}; wine(false); $('said').textContent = ''; return 'stopped'; } text = said.stop ? '' : said.text.slice(0, 600); }
  }
  // One left: the sweet talk, your answer, and how it ends
  cut = () => {}; wine(false); show('busy'); mine = id; const { e, w, line, pending } = end(), only = () => filler(['any'], { here: s.here, guest: s.guest, used: usedFillers, call: s.call }); pending.catch(() => {});
  await whileThinking(pending, { quick: [line], first: null, more: only }, id); const r = await pending; if (!r || mine !== run) return 'gone';
  let { lines } = notAgain(r.lines.filter(l => l.who === 'homer' || l.who === w)); if (!lines.some(l => l.who === w)) lines.push({ who: w, text: `I like you. I do not say that often. We could ${e.plan}. Would you be my friend?` });
  else if (!lines.at(-1).text.includes('?')) lines.push({ who: w, to: 'guest', text: fresh('friends', FRIENDS) });
  homerLeaves(lines, w);
  lines = goodbyes(lines, ['homer']); await speak(lines, id, async (l, i) => { if (l.who === 'homer' && lines.findLastIndex(x => x.who === 'homer') === i) await goodbye('homer'); }); if (mine !== run) return 'gone';
  $('said').textContent = `${nameOf(w)} wants to be your friend.`; offers = ['All right. We are friends.', 'No. I would rather drink alone.']; const wait = guest('answer'), said = (await wait).text.slice(0, 600); offers = [];
  hush?.(); id = mine = take(); s.said.push({ text: said, likes: [w] }); $('said').textContent = `You: ${said}`; caption('', ''); show('wait');
  const think = { who: w, to: 'guest', text: draw(TAKING_IN, 'taking', wineUsed) }; keep();
  const answer = ask(verdict(s, w, e, said) + `\n\nWHILE YOU WRITE, ${nameOf(w)} ALREADY SAYS: "${think.text}" Continue from it.`, '', id, undefined, [], [w]); note({ who: 'guest', to: w, text: said }); answer.catch(() => {});
  await whileThinking(answer, { quick: [think], first: null, more: () => [] }, id); const v = await answer; if (!v || mine !== run) return 'gone';
  const no = v.dislikes.includes(w) !== v.likes.includes(w) ? v.dislikes.includes(w) : isNo(said); const said3 = notAgain(v.lines.filter(l => l.who === w)); let last = said3.lines; if (!no && last.length && said3.dropped.length) warn(last, w, e); show('busy');
  if (!last.length) last = [{ who: w, text: no ? 'No? After all that? I take it back. All of it.' : `Good. Then it is settled. We will ${e.plan}.` }];
  if (no) { last.push({ ...hangUp(w, pick(['rage', 'scream', 'accuse', 'passive']), s.guest, usedExits), last: true }); save('exits', usedExits.slice(-110)); } else last = goodbyes(last, [w]);
  await speak(last, id); if (mine !== run) return 'gone';
  if (no) await left(w, 'rage'); else await api('/api/save', { name: s.guest, friend: w, enemy: e.enemy, plan: e.plan }).catch(() => {});
  await sleep(700); await free(); if (mine === run) finish({ ...e, friend: w, no, wine: s.spilled.at(-1) }, s.guest); return 'end';
}

// ---------- The ending card ----------
let last = null;
const cap = t => t[0].toUpperCase() + t.slice(1), dot = t => /[.?!]$/.test(t) ? t : t + '.';
function finish(e, name) {
  const f = nameOf(e.friend), quote = e.quote.length > 170 ? e.quote.slice(0, 168).replace(/\s\S*$/, '') + '…' : e.quote;
  const rows = e.no ? [['You turned down', f], ['Plans you will never make', dot(cap(e.plan))], ['What the wine let out', dot(e.wine)]] : [['Your plans together', dot(cap(e.plan))], ['Your enemy', `${nameOf(e.enemy)} ${dot(e.warning)}`], [e.wine ? 'What the wine let out' : 'What broke up the call', dot(cap(e.wine || e.blowup))], ['What won them over', quote ? `“${quote}”` : 'You never said a word']];
  last = { e, name, rows, title: e.no ? 'Nobody stayed on the call' : `${f} stayed on the call` };
  $('etitle').textContent = last.title; $('eimg').src = `/image/${e.friend}_signature.png`; $('eimg').alt = f;
  $('card').querySelector('dl').replaceChildren(...[['Your friend', e.no ? 'Nobody' : f, 'big'], ...last.rows].map(([k, v, c]) => { const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; if (c) b.className = c; d.append(a, b); return d; }));
  view('end'); stopAll();
}
$('save').onclick = async () => {
  const c = document.createElement('canvas'), W = c.width = 1200, H = c.height = 675, x = c.getContext('2d'), { e, name, rows } = last, i = pictures[e.friend].signature;
  x.fillStyle = '#241d19'; x.fillRect(0, 0, W, H); x.drawImage(i, 0, 0, H * 9 / 16, H); const L = 430, serif = '"Palatino Linotype", Palatino, Georgia, serif';
  const wrap = (t, y, font, color, lh) => { x.font = font; x.fillStyle = color; let line = ''; for (const w of t.split(' ')) { if (x.measureText(line + w).width > W - L - 50) { x.fillText(line, L, y); y += lh; line = ''; } line += w + ' '; } x.fillText(line, L, y); return y + lh; };
  let y = wrap(`Ithaca Calling: ${name}`, 62, '22px "Segoe UI", sans-serif', '#b5a598', 30); y = wrap(e.no ? 'Nobody stayed' : `${nameOf(e.friend)} stayed`, y + 26, `600 52px ${serif}`, '#ffb454', 58);
  for (const [k, v] of rows) { y = wrap(k, y + 8, '18px "Segoe UI", sans-serif', '#b5a598', 27); y = wrap(v, y, '23px "Segoe UI", sans-serif', '#f3e9df', 31); }
  const a = document.createElement('a'); a.download = `Ithaca Calling - ${e.no ? 'Nobody' : nameOf(e.friend)}.png`; a.href = c.toDataURL('image/png'); a.click();
};

// ---------- Lobby ----------
function view(v) { $('lobby').hidden = v !== 'lobby'; $('end').hidden = v !== 'end'; for (const e of [document.querySelector('header'), $('grid'), $('cap'), $('panel')]) e.hidden = v !== 'call'; if (v === 'call') layout(); if (v === 'lobby') poll(); }
function stopAll() { take(); undo = null; pouring = false; offers = []; cut = () => {}; document.body.classList.remove('wine'); hadCamera = false; hold(false); notice(''); speakId++; rec?.state === 'recording' && rec.stop(); rec = null; answer = null; camOff(); for (const t of Object.values(tiles)) { t.closed = true; t.speaking = false; } tiles = {}; $('grid').replaceChildren(); api('/api/reset', {}).catch(() => {}); }
let voices = false, history = [], polling = false, listening = false;
const row = (i, text, c) => { $(i).className = c || ''; $(i).querySelector('span').textContent = text; };
const gate = () => { $('join').disabled = !(voices && listening && $('name').value.trim()); };
$('name').value = (() => { try { return localStorage['ithaca-name'] || ''; } catch { return ''; } })(); $('name').oninput = gate; $('c4').textContent = START;
$('first').open = store('first')[0] === true; $('first').ontoggle = () => store('first', [$('first').open]); // folded, or as you left it
async function poll() {
  if (polling) return; polling = true;
  while (!$('lobby').hidden) {
    try {
      const s = await api('/api/state'); history = s.history; listening = s.listening || s.working; $('c2').textContent = s.setup.command; $('c3').textContent = s.setup.arg; $('c5').textContent = s.setup.folder; $('setup').hidden = listening;
      if (!s.book) row('r2', 'The book is missing from the Knowledge folder.', 'bad'); else row('r2', listening ? 'The local model is ready' : 'Waiting for the local model', listening ? 'ok' : '');
    } catch { listening = false; row('r2', 'The Ithaca Calling window was closed. Run the bat file again.', 'bad'); }
    gate(); await sleep(1500);
  }
  polling = false;
}
$('enter').onsubmit = async e => {
  e.preventDefault(); if ($('join').disabled) return; const name = $('name').value.replace(/[^\p{L}\p{N} .'-]/gu, '').trim() || 'Stranger'; try { localStorage['ithaca-name'] = name; } catch {}
  $('join').disabled = true; ctx ??= new AudioContext(); await ctx.resume();
  for (const id of ['odysseus', 'penelope', 'telemachus', 'athena', 'homer', 'circe', 'calypso', 'polyphemus', 'scylla']) makeTile(id, nameOf(id));
  makeTile('you', name, true); view('call'); camOff(); // the camera stays off until you switch it on
 
  play(name, history).catch(err => { console.error(err); notice(err.message === 'Failed to fetch' ? 'The Ithaca Calling window was closed. Run the bat file again.' : err.message); show('busy'); });
};
$('leave').onclick = () => { stopAll(); view('lobby'); };
$('again').onclick = () => { view('lobby'); $('name').focus(); };
addEventListener('pagehide', () => navigator.sendBeacon('/api/reset', '{}'));
for (const b of document.querySelectorAll('[data-copy]')) b.onclick = async () => { await navigator.clipboard.writeText($(b.dataset.copy).textContent); b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1500); };

api('/api/reset', {}).catch(() => {}); poll();
try {
  await Promise.all([preload, load((a, b) => { $('fill').style.width = 100 * a / b + '%'; row('r1', a >= b ? 'Preparing the graphics card' : `Loading the voices: ${Math.round(a / 1e6)} of ${Math.round(b / 1e6)} MB`); }, m => { voices = false; stopAll(); view('lobby'); row('r1', 'The voices stopped: ' + m + ' Refresh the page.', 'bad'); })]);
  voices = true; $('track').hidden = true; row('r1', 'The voices are ready', 'ok'); gate(); ready();
} catch (e) { console.error(e); row('r1', 'Loading failed: ' + (e.message || e) + ' Refresh the page to try again.', 'bad'); }
