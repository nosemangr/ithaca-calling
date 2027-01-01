// Local speech: Parakeet turns your voice into text, ZONOS3-Mini gives everybody a voice.
import { createTranscriber } from '/lib/parakeet/index.js';
import { engine, localFetch } from '/lib/zonos/engine.js';
import { CAST, HOMER } from './cast.js';
const RATE = 44100;

// 16 kHz mono WAV, the format the transcriber reads directly
function wav(f) {
  const b = new DataView(new ArrayBuffer(44 + f.length * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  s(0, 'RIFF'); b.setUint32(4, 36 + f.length * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, 16000, true); b.setUint32(28, 32000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, f.length * 2, true);
  f.forEach((v, i) => b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  return new Blob([b], { type: 'audio/wav' });
}

// The voice model needs numbers written as words
const ones = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const tens = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
function words(n) {
  if (n < 20) return ones[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
  if (n < 1000) return ones[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + words(n % 100) : '');
  for (const [v, w] of [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']]) if (n >= v) return words(Math.floor(n / v)) + ' ' + w + (n % v ? ' ' + words(n % v) : '');
}
const irregular = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
const ordinal = n => words(n).replace(/\w+$/, w => irregular[w] || (w.endsWith('y') ? w.slice(0, -1) + 'ieth' : w + 'th'));
export function spoken(t) {
  const num = s => { const [a, d] = s.replace(/,/g, '').split('.'); return a.length > 12 ? [...a].map(c => ones[c]).join(' ') : words(+a) + (d ? ' point ' + [...d].map(c => ones[c]).join(' ') : ''); };
  return t.replace(/\b(\d{1,9})(st|nd|rd|th)\b/gi, (_, n) => ordinal(+n))
    .replace(/\$(\d(?:[\d,]*\d)?(?:\.\d+)?)/g, (_, n) => num(n) + (n === '1' ? ' dollar' : ' dollars'))
    .replace(/(\d(?:[\d,]*\d)?(?:\.\d+)?)%/g, (_, n) => num(n) + ' percent')
    .replace(/\b(1[1-9]|20)(\d\d)\b(?![,.]\d)/g, (m, a, b) => +a === 20 && +b < 10 ? words(+m) : words(+a) + (+b === 0 ? ' hundred' : +b < 10 ? ' oh ' + ones[+b] : ' ' + words(+b)))
    .replace(/\d(?:[\d,]*\d)?(?:\.\d+)?/g, num).replace(/&/g, ' and ');
}


let transcriber;
export async function load(progress, fatal) {
  // Nothing is kept in the browser: remove the copy that earlier versions saved
  if (window.caches) for (const k of await caches.keys()) await caches.delete(k);
  if (!navigator.gpu) throw Error('This browser has no WebGPU. Use a recent version of Chrome or another Chromium browser.');
  const part = { ears: [0, 405e6], voice: [0, 1e9] }, tell = (k, a, b) => { part[k] = [a, b]; progress(part.ears[0] + part.voice[0], part.ears[1] + part.voice[1]); };
  const url = p => new URL('/models/' + p + '/manifest.json', location).href;
  transcriber = createTranscriber({ modelUrls: { fp16: url('fp16'), fp32: url('fp32') }, onLoadProgress: p => { if (p.phase === 'weights' && p.totalBytes) tell('ears', p.loadedBytes, p.totalBytes); } });
  engine.onFatal(fatal);
  await Promise.all([transcriber.transcribe(wav(new Float32Array(16000))), engine.init(p => tell('voice', p.loaded, p.total), { base: new URL('/models/zonos/', location).href, cache: false })]);
}
export const transcribe = async (blob, ctx) => hear(await ctx.decodeAudioData(await blob.arrayBuffer()));
let hearing = Promise.resolve(); // one at a time
const hear = d => { const p = hearing.then(() => listenTo(d)); hearing = p.catch(() => {}); return p; };
async function listenTo(d) {
  const off = new OfflineAudioContext(1, Math.ceil(d.duration * 16000), 16000), s = off.createBufferSource();
  s.buffer = d; s.connect(off.destination); s.start();
  return (await transcriber.transcribe(wav((await off.startRendering()).getChannelData(0)))).text.trim();
}

// Clips are made one at a time. Panel lines go ahead of fillers that nobody has asked for yet.
const clips = new Map(), jobs = []; let working = false;
export function clip(who, text, urgent) {
  const key = who + '|' + text; let c = clips.get(key);
  if (!c) {
    let ok, no; const p = new Promise((a, b) => { ok = a; no = b; }); p.catch(() => clips.delete(key));
    c = { p, key, who, text, ok, no, urgent }; clips.set(key, c); jobs.push(c);
    if (clips.size > 60) { const old = [...clips.keys()].find(k => !jobs.some(j => j.key === k)); if (old) clips.delete(old); }
  }
  if (urgent) c.urgent = true;
  work(); return c.p;
}
export function forget() { for (const j of jobs.splice(0)) { clips.delete(j.key); j.no(Error('skipped')); } }
async function work() {
  if (working) return; working = true;
  while (jobs.length) { const i = Math.max(0, jobs.findIndex(j => j.urgent)), [j] = jobs.splice(i, 1); try { j.ok(await make(j.who, j.text)); } catch (e) { j.no(e); } }
  working = false;
}
// The voice model now and then speaks in somebody else's voice. Each clip's pitch (the middle one, in Hz) shows a woman's voice on a deep-voiced man,
// or a deep voice on anybody else, and the clip is made again. Telemachus's own voice is as high as a woman's, so for him only a deep voice is caught.
const DEEP = new Set(['homer', 'odysseus', 'polyphemus']);
function pitch(pcm, rate) {
  const k = Math.round(rate / 11025), r = rate / k, n = Math.floor(pcm.length / k), x = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += pcm[i * k + j]; x[i] = s / k; }
  const W = Math.round(r * .04), lo = Math.floor(r / 400), hi = Math.ceil(r / 65), found = []; let top = 0; for (const v of x) top = Math.max(top, Math.abs(v));
  for (let a = 0; a + W + hi < n; a += W) {
    let e = 0; for (let i = 0; i < W; i++) e += x[a + i] ** 2; if (Math.sqrt(e / W) < top * .08) continue;
    const c = []; let best = 0;
    for (let L = lo; L <= hi; L++) { let s = 0, f = 0; for (let i = 0; i < W; i++) { s += x[a + i] * x[a + i + L]; f += x[a + i + L] ** 2; } c[L] = s / Math.sqrt(e * f || 1); best = Math.max(best, c[L]); }
    if (best < .7) continue;
    for (let L = lo + 1; L < hi; L++) if (c[L] > best * .9 && c[L] >= c[L - 1] && c[L] >= c[L + 1]) { found.push(r / L); break; }
  }
  found.sort((a, b) => a - b); return found.length < 6 ? 0 : found[found.length >> 1];
}
const wrongBy = (who, hz) => !hz ? 0 : DEEP.has(who) ? Math.max(0, hz - 155) : Math.max(0, 130 - hz);
// The voice model can also stop before the last words. Every line is listened to first, and made again if its end is missing.
const wordsOf = t => t.toLowerCase().replace(/['’]/g, '').match(/[\p{L}\p{N}]+/gu) || [];
async function missing(text, buffer) {
  const want = wordsOf(spoken(text)), got = wordsOf(await hear(buffer).catch(() => text)), end = want.at(-1)?.slice(0, 3);
  return !want.length || got.slice(-3).some(w => w.startsWith(end)) || got.length >= want.length ? 0 : want.length - got.length;
}
async function make(who, text) {
  let best = null, off = Infinity;
  for (let n = 0; n < 3 && off; n++) {
    const c = await once(who, text), hz = wrongBy(who, c.hz), short = await missing(text, c.buffer), o = hz + short * 20; if (o < off) { best = c; off = o; }
    if (hz) console.warn(`${who} came out in the wrong voice (${Math.round(c.hz)} Hz): ${text}`); if (short) console.warn(`${who} stopped ${short} words early: ${text}`);
  }
  return best;
}
async function once(who, text) {
  const c = CAST[who] || HOMER;
  const r = await localFetch('/v2/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: spoken(text), language: c.lang || 'en_us', speaker_embedding_id: c.voice, stream: true }) });
  if (!r.ok) throw Error(c.name + "'s voice failed: " + (await r.text()).slice(0, 200));
  const bytes = await r.arrayBuffer(), pcm = new Float32Array(bytes, 0, bytes.byteLength >> 2);
  if (!pcm.length) throw Error(c.name + "'s voice made no sound.");
  // Loudness every 20 ms, for the mouth, and the same volume for everybody
  const step = RATE / 50, env = new Float32Array(Math.ceil(pcm.length / step)); let peak = 0, sum = 0, n = 0;
  for (let k = 0; k < env.length; k++) { let s = 0, m = 0; for (const v of pcm.subarray(k * step, (k + 1) * step)) { s += v * v; m++; peak = Math.max(peak, Math.abs(v)); } env[k] = Math.sqrt(s / m); if (env[k] > .01) { sum += env[k]; n++; } }
  const mean = sum / (n || 1) || 1, gain = Math.min(.1 / mean, .95 / (peak || 1));
  const buffer = new AudioBuffer({ length: pcm.length, sampleRate: RATE, numberOfChannels: 1 }); buffer.copyToChannel(pcm.map(v => v * gain), 0);
  return { buffer, env: env.map(v => v / mean), hz: pitch(pcm, RATE) };
}
