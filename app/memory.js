// What has been used, asked and said, in this call and in earlier ones. Kept in app\saves\memory.json, not in the browser.
const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const mem = await fetch('/api/memory').then(r => r.ok ? r.json() : {}).catch(() => ({})), dirty = new Set(); let timer = 0;
function later() { clearTimeout(timer); timer = setTimeout(async () => {
  const keys = [...dirty]; dirty.clear(); if (!keys.length) return;
  try { if (!(await post('/api/memory', Object.fromEntries(keys.map(k => [k, mem[k]])))).ok) throw 0; } catch { keys.forEach(k => dirty.add(k)); }
}, 400); }
export const keep = (k, v) => { mem[k] = v; dirty.add(k); later(); };
// The browser used to remember these. They move into the folder once.
for (const k of ['fillers', 'questions', 'exits', 'openings', 'wine']) try {
  const old = localStorage['ithaca-' + k]; if (!old) continue; if (!mem[k]) keep(k, JSON.parse(old)); localStorage.removeItem('ithaca-' + k);
} catch {}
export const recall = k => mem[k] ?? [];

// One that was never used, or else the one used longest ago
const turn = (pile, used) => { const left = pile.filter(x => !used.includes(x)); return left.length ? left[Math.floor(Math.random() * left.length)] : [...pile].sort((a, b) => used.lastIndexOf(a) - used.lastIndexOf(b))[0]; };
const mark = (key, x, max = 400) => keep(key, [...recall(key).filter(y => y !== x), x].slice(-max));
export function fresh(key, pile) { const x = turn(pile, recall(key)); mark(key, x); return x; }

// ---------- Questions for the guest ----------
// Questions that are almost the same. Only one from each group is asked in a call.
const TWINS = [/guests are eating|eating your cheese|full of someone else|smell of fish|stayed for a year|came in without knocking|stranger in your hall|light a fire|full of bullies/i, /comes (back|home)|finally meet your hero/i, /never sends word|to be left|leaving you|let them go/i, /\blies?\b|\blied|the truth|believe a word/i, /hands you|gives you a drink|one cup|offered? you a life/i, /your friends|half your/i, /your best friend|make a friend/i, /asks your name|screams your name|shout your name|you shout/i];
const groups = q => TWINS.flatMap((t, i) => t.test(q) ? [i] : []);
// Whoever has been quiet longest asks. `tonight` holds what was asked on this call.
export function nextQuestion(here, asks, tonight) {
  const askers = recall('askers'), times = id => tonight.filter(x => x.who === id).length;
  const who = [...here].sort(() => Math.random() - .5).sort((a, b) => times(a) - times(b) || askers.lastIndexOf(a) - askers.lastIndexOf(b))[0];
  const gone = new Set(tonight.flatMap(x => groups(x.text))), now = asks[who].filter(q => !tonight.some(x => x.text === q)), apart = now.filter(q => !groups(q).some(g => gone.has(g)));
  // A new question comes before one that was asked already, even if it is near something from tonight
  const used = recall('questions'), pile = [apart.filter(q => !used.includes(q)), now.filter(q => !used.includes(q)), apart, now, asks[who]].find(p => p.length);
  const text = turn(pile, used); mark('askers', who); mark('questions', text); return { who, text };
}
// What the model is told about it, so that "you asked me that already" can be answered truthfully
export function askedBefore(guest, who, text, tonight, name, seen) {
  const same = x => x.guest.toLowerCase() === guest.toLowerCase(), past = recall('asked').filter(same), before = tonight.slice(0, -1), again = before.some(x => x.text === text) || past.some(x => x.who === who && x.text === text);
  const list = [...before.map(x => `On this call, ${name(x.who)} asked ${guest}: "${x.text}"`), ...past.filter(x => !before.some(y => y.who === x.who && y.text === x.text)).slice(-3).map(x => `On an earlier call, ${name(x.who)} asked ${guest}: "${x.text}"`)].slice(0, 7);
  keep('asked', [...recall('asked'), { who, guest, text }].slice(-60));
  return `${again ? `FACT: ${name(who)} has asked ${guest} this same question before. If ${guest} says so, that is true.` : seen ? `FACT: ${name(who)} may have asked this on an earlier call. If ${guest} says so, take it as true.` : `FACT: this is the first time that ${name(who)} asks ${guest} this.`}${list.length ? `\nWHO ASKED ${guest.toUpperCase()} WHAT BEFORE\n${list.join('\n')}` : ''}`;
}

// ---------- What everybody has said ----------
const SMALL = new Set('the and for that with this you your are was were but not have has had from they them his him her she who what why how did does would could should will can about when where which there their then than one all any just like said been being because into out our its did don does isn won didn'.split(' '));
const bare = t => t.toLowerCase().replace(/[’']/g, '').match(/[\p{L}\d]+/gu) || [];
const core = t => new Set(bare(t).filter(w => w.length > 2 && !SMALL.has(w)).map(w => w.length > 4 ? w.replace(/(ing|ed|es|s|ly)$/, '') : w));
const runs = t => { const w = bare(t); return w.slice(5).map((_, i) => w.slice(i, i + 6).join(' ')); };
// A near copy shares six words in a row, or most of its real words
export function like(a, b) {
  const x = core(a), y = core(b), both = [...x].filter(w => y.has(w)).length, small = Math.min(x.size, y.size), r = new Set(runs(a));
  return bare(a).join(' ') === bare(b).join(' ') || runs(b).some(s => r.has(s)) || small >= 4 && both / small >= (small === 4 ? 1 : .7) && both / Math.max(x.size, y.size) >= .45;
}
export const remember = l => { const said = recall('said'), all = Array.isArray(said) ? {} : said; keep('said', { ...all, [l.who]: [...(all[l.who] || []), l.text].slice(-40) }); };
const saidBy = id => recall('said')[id] || [];
// Takes out lines their speaker has said before. What is left is never empty.
export function notAgain(lines) {
  const kept = [], dropped = [];
  for (const l of lines) ([...saidBy(l.who), ...kept.filter(k => k.who === l.who).map(k => k.text)].some(t => like(t, l.text)) ? dropped : kept).push(l);
  if (dropped.length) console.info('Said before, left out:', dropped.map(l => l.who + ': ' + l.text));
  return { lines: kept.length ? kept : lines.slice(0, 1), dropped: kept.length ? dropped : dropped.slice(1) };
}
// A short reminder for the model: the last few lines of whoever is about to speak, and two older ones
export function alreadySaid(ids, log, name) {
  const now = new Set(log.slice(-8).map(l => l.text)), rows = ids.slice(0, 6).map(id => { const all = saidBy(id).filter(t => !now.has(t)), old = all.slice(0, -3).sort(() => Math.random() - .5).slice(0, 2); return [id, [...old, ...all.slice(-3)]]; }).filter(r => r[1].length);
  return rows.length ? `\n\nALREADY SAID, now or on earlier calls. Never repeat these words, jokes or ideas; find something new:\n${rows.map(([id, a]) => `${name(id)}: ${a.map(t => `"${t.length > 110 ? t.slice(0, 107).replace(/\s\S*$/, '') + ' and so on' : t}"`).join(' ')}`).join('\n')}` : '';
}
