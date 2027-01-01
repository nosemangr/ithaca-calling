// Serves the page, pictures and speech models, searches the book, and passes turns to the local model.
// Only this PC can reach it. No packages needed.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { Readable } = require('stream');
const PORT = require('./port.cjs').port(), APP = __dirname;
const IMAGES = path.join(APP, 'image'), KNOWLEDGE = path.join(APP, 'Knowledge'), SAVES = path.join(APP, 'saves', 'endings.json'), MEMORY = path.join(APP, 'saves', 'memory.json');
const STORE = path.join(APP, 'models');
const MAX_WAIT = 25 * 60;
const SOURCES = {
  zonos: 'https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/8843977b1f3340c2bd8d7082692809ad5189e33c/web/',
  fp16: 'https://parakeet-wgsl-models.narcotic.sh/v1/fp16/11a359db3d050fd82b002c745b24a5280f3ff13a76834b548df671c95c786c65/',
  fp32: 'https://parakeet-wgsl-models.narcotic.sh/v1/fp32/28dee836aefc2bfb01236fda6d10e1df7447724d2489040168549999ea267b1b/',
};
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png' };

// ---------- Files and speech models (each model file is downloaded once) ----------
const busy = new Map();
function sendFile(res, file) {
  const s = fs.createReadStream(file);
  s.on('open', () => res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Content-Length': fs.statSync(file).size, 'Cache-Control': 'no-store' }));
  s.on('error', () => { if (!res.headersSent) res.writeHead(404); res.end(); });
  s.pipe(res);
}
async function download(url, file, res) {
  const r = await fetch(url);
  if (!r.ok) { const e = Error('Download failed (' + r.status + '): ' + url); e.status = r.status; throw e; }
  const size = r.headers.get('content-encoding') ? 0 : +r.headers.get('content-length');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const part = file + '.part', out = await fs.promises.open(part, 'w');
  let got = 0;
  try {
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', ...(size ? { 'Content-Length': size } : {}) });
    for await (const c of Readable.fromWeb(r.body)) { await out.write(c); got += c.length; if (!res.destroyed) res.write(c); }
  } finally { await out.close(); }
  if (size && got !== size) throw Error('Download was cut short: ' + url);
  fs.renameSync(part, file);
  res.end();
}
async function model(res, name, rel) {
  const file = path.join(STORE, name, rel);
  if (busy.has(file)) await busy.get(file).catch(() => {});
  if (fs.existsSync(file)) return sendFile(res, file);
  const job = download(SOURCES[name] + rel.split('/').map(encodeURIComponent).join('/'), file, res);
  busy.set(file, job);
  try { await job; }
  catch (e) { console.error(e.message); if (res.headersSent) res.destroy(); else { res.writeHead(e.status || 502); res.end(e.message); } }
  finally { busy.delete(file); }
}

// ---------- The book: finds the two passages that fit best ----------
const read = f => { try { return fs.readFileSync(path.join(KNOWLEDGE, f), 'utf8'); } catch { console.error('Missing: Knowledge\\' + f); return ''; } };
const FILM = read('Notes - The Odyssey film (2026).md').split('## Sources')[0].trim();
const STOP = new Set('the and for that with this you your are was were but not have has had from they them his her him she who what why how did does would could should will can about when where which there their then than one all any just like really think feel tell say said know been being because into out our its it is of to in on at by be do me my we us he an as or if so no a i am up get got make made ever never yourself something anything someone people guest latest thing things'.split(' '));
const stem = w => w.length > 4 ? w.replace(/(ings?|ed|es|s|ly)$/, '') : w;
const words = t => (t.toLowerCase().match(/[a-z]{2,}/g) || []).filter(w => !STOP.has(w)).map(stem);
const ALSO = [[/suitors?/i, 'wooers'], [/polyph|cyclop/i, 'Cyclops Polyphemus cave'], [/\bdog\b/i, 'hound Argus'], [/weav|loom|shroud/i, 'web loom shroud Laertes'], [/\bpigs?\b/i, 'swine'], [/cheese|sheep/i, 'cheeses flocks rams cave'],
  [/immortal|raft|seven years/i, 'Calypso raft immortal'], [/siren/i, 'Sirens wax'], [/underworld|dead/i, 'Hades shades Teiresias'], [/\bbed\b/i, 'bedstead olive'], [/six men|strait/i, 'Scylla six comrades'], [/nobody/i, 'Noman Cyclops'], [/\bbow\b|contest/i, 'bow axes'], [/war\b|troy|horse/i, 'Troy wooden horse']];
const passages = [];
{
  let book = '';
  for (const line of read('Odyssey - A. T. Murray (1919).md').split(/\r?\n/)) {
    const h = /^## (Book \d+)/.exec(line); if (h) { book = h[1]; continue; }
    if (!book || !line.trim() || line[0] === '#') continue;
    let cur = '';
    for (const s of line.match(/[^.?!;]+[.?!;]+["”’']*\s*|[^.?!;]+$/g) || []) { cur += s; if (cur.split(' ').length > 90) { passages.push({ book, text: cur }); cur = ''; } }
    if (cur.split(' ').length > 25) passages.push({ book, text: cur });
  }
}
const df = new Map(); let avg = 1;
for (const p of passages) { p.tf = new Map(); const w = words(p.text); p.len = w.length; avg += p.len; for (const x of w) p.tf.set(x, (p.tf.get(x) || 0) + 1); for (const x of p.tf.keys()) df.set(x, (df.get(x) || 0) + 1); }
avg /= passages.length || 1;
function search(q, n = 2) {
  const terms = new Map(words(q).map(w => [w, 1])); for (const [r, add] of ALSO) if (r.test(q)) for (const w of words(add)) if (!terms.has(w)) terms.set(w, .6);
  const score = p => { let s = 0; for (const [w, k] of terms) { const f = p.tf.get(w); if (f) s += k * Math.log(1 + (passages.length - df.get(w) + .5) / (df.get(w) + .5)) * f * 2.2 / (f + 1.2 * (.25 + .75 * p.len / avg)); } return s; };
  return passages.map(p => ({ p, s: score(p) })).filter(x => x.s > 5).sort((a, b) => b.s - a.s).slice(0, n).map(x => `(${x.p.book}) ${x.p.text.replace(/\[\d+\]\s*/g, '').trim()}`);
}

// ---------- Turns: the page asks, the model answers ----------
const WHO = ['odysseus', 'penelope', 'telemachus', 'athena', 'circe', 'calypso', 'polyphemus', 'scylla', 'homer'];
let rules = '', turn = null, nextTurn = 1, waiter = null, listener = null, lastSeen = 0, writing = false, bridge = false, again = null;
const send = (res, code, obj) => { if (res.destroyed || res.writableEnded) return; res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
function deliver() {
  if (!waiter || !turn || turn.reply) return;
  const w = waiter; waiter = null; clearTimeout(w.timer); lastSeen = Date.now(); writing = true;
  send(w.res, 200, { kind: 'turn', text: `TURN ${turn.id}\n${w.fresh && turn.text.indexOf(rules) ? rules + '\n\nThe call is already under way.\n' : ''}${turn.text}\n\nWrite the lines and call send_lines with turn ${turn.id}. Write nothing in the chat.` });
}
function toPage() { if (listener && turn?.reply && listener.id === turn.id) { const l = listener; listener = null; clearTimeout(l.timer); send(l.res, 200, { reply: turn.reply }); } }
const clean = t => String(t || '').replace(/\*[^*]*\*|\([^)]*\)|\[[^\]]*\]|https?:\S+/g, ' ').replace(/^\s*[A-Za-z]+:\s+(?=[A-Z])/, '').replace(/[*_#"“”]|\p{Extended_Pictographic}/gu, '').replace(/\s*[—–]\s*/g, ', ').replace(/\s+/g, ' ').trim().slice(0, 420);
const list = v => [...new Set((Array.isArray(v) ? v : []).map(x => String(x).toLowerCase()).filter(x => WHO.includes(x) && x !== 'homer'))];
const history = () => { try { return JSON.parse(fs.readFileSync(SAVES, 'utf8')); } catch { return []; } };
const memory = () => { try { return JSON.parse(fs.readFileSync(MEMORY, 'utf8')) || {}; } catch { return {}; } };

const routes = {
  '/api/hello': (b, res) => { bridge = true; send(res, 200, { ok: true }); },
  // from the page
  '/api/reset': (b, res) => { turn = null; if (listener) { clearTimeout(listener.timer); send(listener.res, 200, {}); listener = null; } send(res, 200, { ok: true }); },
  '/api/turn': (b, res) => {
    let text = String(b.text || '');
    const q = String(b.query || '');
    if (/\b(film|movie|cinema|nolan|hollywood|matt damon|zendaya|hathaway|tom holland|theron|oscars?)\b/i.test(q) && FILM) text += '\n\nNOTES (put these into your own words, one point per person)\n' + FILM;
    else if (q) { const f = search(q); if (f.length) text += '\n\nFROM THE BOOK (for facts only; ignore it if it does not fit)\n' + f.join('\n'); }
    if (b.rules) rules = String(b.rules);
    turn = { id: nextTurn++, text, reply: null }; deliver(); send(res, 200, { id: turn.id });
  },
  '/api/reply': (b, res) => {
    if (!turn || turn.id !== b.id) return send(res, 200, {});
    if (listener) { clearTimeout(listener.timer); send(listener.res, 200, {}); }
    const me = listener = { id: b.id, res, timer: setTimeout(() => { if (listener === me) { listener = null; send(res, 200, { pending: true }); } }, 5000) };
    toPage();
  },
  '/api/save': (b, res) => { const h = history(); h.push({ at: new Date().toISOString(), name: String(b.name).slice(0, 40), friend: b.friend, enemy: b.enemy, plan: b.plan }); fs.mkdirSync(path.dirname(SAVES), { recursive: true }); fs.writeFileSync(SAVES, JSON.stringify(h, null, 1)); send(res, 200, { ok: true }); },
  // What has been used, asked and said. Only the parts that changed are sent.
  '/api/memory': (b, res) => { fs.mkdirSync(path.dirname(MEMORY), { recursive: true }); fs.writeFileSync(MEMORY + '.new', JSON.stringify({ ...memory(), ...b }, null, 1)); fs.renameSync(MEMORY + '.new', MEMORY); send(res, 200, { ok: true }); },
  // from the model
  '/api/wait': (b, res) => {
    // Waiting again straight after an empty wait is the same chat, which already has the rules
    const fresh = again && Date.now() - again.at < 60000 ? again.fresh : !!b.fresh, from = Date.now(); again = null;
    if (waiter) { clearTimeout(waiter.timer); send(waiter.res, 200, { kind: 'replaced' }); }
    bridge = true; lastSeen = Date.now(); writing = false;
    const me = waiter = { res, fresh, timer: setTimeout(() => { if (waiter === me) { waiter = null; again = { at: Date.now(), fresh }; send(res, 200, { kind: 'nothing' }); } }, MAX_WAIT * 1000) };
    res.on('close', () => { if (waiter === me) { clearTimeout(me.timer); waiter = null; console.log(`${new Date().toLocaleTimeString()}  Portable Computer ended a wait after ${((Date.now() - from) / 60000).toFixed(1)} minutes.`); } });
    deliver();
  },
  '/api/lines': (b, res) => {
    lastSeen = Date.now(); writing = false;
    if (!turn || turn.reply || Number(b.turn) !== turn.id) return send(res, 200, { ok: false, error: `Turn ${b.turn} is over, so those lines were not used.` });
    const lines = (Array.isArray(b.lines) ? b.lines : []).map(l => ({ who: String(l.who || '').toLowerCase(), to: [...WHO, 'guest', 'everyone'].find(x => x === String(l.to || '').toLowerCase() && x !== String(l.who || '').toLowerCase()) || '', about: typeof l.about === 'string' ? clean(l.about).slice(0, 140) : '', text: clean(l.text), pose: l.pose, interrupts: !!l.interrupts })).filter(l => WHO.includes(l.who) && l.text).slice(0, 10);
    if (!lines.length) return send(res, 200, { ok: false, error: 'There were no usable lines. Try this turn again.' });
    turn.reply = { lines, likes: list(b.likes), dislikes: list(b.dislikes), offended: list(b.offended) };
    toPage(); send(res, 200, { ok: true });
  },
};

http.createServer((req, res) => {
  const hosts = [`127.0.0.1:${PORT}`, `localhost:${PORT}`];
  // Refuse requests that other websites try to send to this PC.
  if (!hosts.includes(req.headers.host) || (req.headers.origin && !hosts.includes(req.headers.origin.replace('http://', '')))) return send(res, 403, { error: 'Not allowed.' });
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { p = ''; }
  if (req.method === 'POST' && routes[p]) {
    let raw = ''; req.setEncoding('utf8');
    req.on('data', d => { raw += d; if (raw.length > 1000000) req.destroy(); });
    req.on('end', () => { let b; try { b = JSON.parse(raw || '{}'); } catch { return send(res, 400, { error: 'Bad JSON.' }); } try { routes[p](b, res); } catch (e) { console.error(e); send(res, 500, { error: e.message }); } });
    return;
  }
  if (req.method !== 'GET' || !/^\/[\w\-. \/]*$/.test(p) || p.includes('..')) { res.writeHead(400); return res.end(); }
  if (p === '/') return sendFile(res, path.join(APP, 'index.html'));
  if (p === '/api/state') return send(res, 200, { listening: !!waiter, bridge, working: writing && Date.now() - lastSeen < 180000, history: history(), book: passages.length, film: !!FILM, setup: { command: process.execPath, arg: path.join(APP, 'bridge.cjs'), folder: path.dirname(APP) } });
  if (p === '/api/memory') return send(res, 200, memory());
  const m = /^\/models\/(zonos|fp16|fp32)\/(.+)$/.exec(p);
  if (m) return void model(res, m[1], m[2]);
  if (/^\/image\/\w+\.png$/.test(p)) return sendFile(res, path.join(IMAGES, p.slice(7)));
  if (p.startsWith('/lib/') || /^\/\w+\.js$/.test(p)) return sendFile(res, path.join(APP, p));
  res.writeHead(404); res.end();
}).on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Ithaca Calling may already be running. If another program is using it, put a different number in port.txt.` : e.message); process.exit(1); })
  .listen(PORT, '127.0.0.1', () => console.log(`Ithaca Calling: http://127.0.0.1:${PORT}/\nBook passages ready: ${passages.length}\nClose this window to stop.`));
