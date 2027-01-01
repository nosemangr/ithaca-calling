// The director: moods, tempers, who speaks, who leaves and how it ends. The model only writes the lines.
import { howToLeave, leaveNote } from './exits.js';
import { fresh } from './memory.js';
import { whoIsWho } from './who.js';
import { CAST, GRUDGES, MOODS, STAGES, HEARD, COMEBACKS } from './cast.js';
export const ROUNDS = 7, IDS = Object.keys(CAST);
const EXITS = { 4: 2, 5: 2, 6: 2 }; // how many leave in each round
const pick = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(Math.random() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const N = id => id === 'homer' ? 'Homer' : CAST[id].name, all = ids => ids.map(N).join(' and ');
const FAMILY = ['odysseus', 'penelope', 'telemachus'];

// Who a ready-made line is spoken to, when that is certain: whoever it names, or the one who spoke before it. `target` was spoken to by the guest.
export function aim(lines, guest, target, toGuest) {
  const names = [...IDS, 'homer'].map(id => [id, N(id)]).concat(guest ? [['guest', guest.replace(/[^\p{L}\p{N} ]/gu, '.')]] : []);
  return lines.map((l, i) => { if (l.to) return l;
    const n = names.find(([id, n]) => id !== l.who && new RegExp(`(^|[.?!,] )${n}[,.?!]`).test(l.text)), you = /\byou(r|rs|rself)?\b/i.test(l.text);
    return { ...l, to: toGuest ? 'guest' : n ? n[0] : you && i ? lines[i - 1].who : you && target && (l.who === 'homer' || l.who === target) ? 'guest' : '' }; });
}
export const spoken = (l, guest) => l.gone ? `(${N(l.gone)} hung up)` : `${l.who === 'guest' ? guest : N(l.who)}${l.to ? ` to ${l.to === 'guest' ? `${guest} (the guest)` : l.to === 'everyone' ? 'everybody' : N(l.to)}` : ''}${l.about ? ` [about ${l.about}]` : ''}: "${l.text}"${l.cut ? ' (cut off by the guest)' : ''}`;
// The last things everybody really heard, so the model knows who said what to whom
export const recent = (log, guest) => log.length ? `THE LAST THINGS HEARD ON THE CALL, oldest first\n${log.slice(-8).map(l => spoken(l, guest)).join('\n')}\n\n` : '';

export function newGame(guest, history = []) {
  const s = { guest, round: 0, heat: 0, here: [...IDS], gone: [], said: [], people: {}, grudges: shuffle(GRUDGES).slice(0, 2), blowup: '', used: [], spilled: [], history };
  for (const id of IDS) s.people[id] = { mood: Math.floor(Math.random() * 7) - 3, trait: pick(Object.keys(CAST[id].traits)), anger: 0, liking: Math.random() - .5, broke: false, breaking: false, spoke: 0 };
  // Always at least one in a good mood and one in a bad one
  const [a, b] = shuffle(IDS); if (!IDS.some(i => s.people[i].mood >= 2)) s.people[a].mood = 2 + Math.floor(Math.random() * 2); if (!IDS.some(i => s.people[i].mood <= -2)) s.people[b].mood = -2 - Math.floor(Math.random() * 2);
  s.notes = Object.fromEntries(IDS.map(id => [id, { sample: fresh('samples', CAST[id].samples), subject: fresh('subjects', CAST[id].subjects) }])); s.asked = []; // what each of them has on their mind tonight
  for (const id of IDS) s.people[id].anger = Math.max(0, -s.people[id].mood) * 8;
  s.before = history.filter(h => h.name.toLowerCase() === guest.toLowerCase()).at(-1);
  return s;
}
export const stage = s => Math.max(0, Math.min(3, Math.floor((s.round - 1) / 2 + s.heat / 6)));
const moodOf = (s, id) => MOODS[Math.max(0, Math.min(6, s.people[id].mood + 3))];
const today = (s, id) => `${N(id)}: ${moodOf(s, id)} mood; ${CAST[id].traits[s.people[id].trait]}.`;
export const named = text => Object.keys(HEARD).filter(k => HEARD[k].test(text)).sort((a, b) => text.search(HEARD[a]) - text.search(HEARD[b]));
// Names the guest speaks TO, not names the guest only mentions: "Circe, are you jealous of Penelope?" is for Circe
function spokenTo(text) {
  const t = text.trim().replace(/^(hey|hi|so|ok|okay|well|and|now|tell me|hello|dear)[, ]+/i, ''), words = t.split(/\s+/), lead = [];
  for (const w of words) { if (named(w).length) lead.push(...named(w)); else if (!/^(and|or|&|,)$/i.test(w)) break; }
  const end = /,\s*([^,]{3,40})[?.!]*$/.exec(t), tail = end && end[1].split(/\s+/).length <= 4 ? named(end[1]) : [];
  const front = t.includes(',') && t.split(',')[0].split(/\s+/).length <= 5 ? named(t.split(',')[0]) : [];
  const to = [...t.matchAll(/\b(?:question (?:is )?for|this is for|asking|ask|over to)\s+((?:\w+[, ]+){0,4}\w+)/gi)].flatMap(m => named(m[1]));
  return [...new Set([...lead, ...front, ...tail, ...to])];
}

// Whoever was addressed, then the angry, the quarrelling and the quiet
function speakers(s, text, first) {
  const must = [...new Set([first, ...spokenTo(text), ...named(text)])].filter(id => s.here.includes(id)), n = Math.min(s.here.length, stage(s) > 1 ? 4 : 3);
  const w = id => Math.random() * 2 + s.people[id].anger / 60 - s.people[id].spoke * .7 + (s.grudges.some(g => g.who.includes(id) && g.who.some(x => must.includes(x))) ? 1.2 : 0);
  return [...must, ...s.here.filter(id => !must.includes(id)).map(id => [w(id), id]).sort((a, b) => b[0] - a[0]).map(x => x[1])].slice(0, Math.max(n, must.length));
}
// Whose "you" and "I": said beside the guest's own words every time
export function means(guest, to, other = []) {
  const I = `"I", "me" and "my" mean ${guest}, and "we" includes ${guest}`;
  if (to.length === 1) return `(${guest} is talking to ${N(to[0])}. In these words "you" and "your" mean ${N(to[0])}${other.length ? `, unless the words are plainly for ${all(other)}` : ''}; ${I}.)`;
  return `(${guest} is talking to ${to.length ? all(to) : 'everybody'}. In these words "you" and "your" mean ${to.length ? 'them' : 'the whole panel, or whoever spoke last if the words plainly answer that person'}; ${I}.)`;
}

// The first rude line is ready-made; the model writes the comeback. `seen` remembers earlier calls: who opened, the lines, the subjects and the comebacks.
export function openingTurn(s, rules, seen) {
  const who = shuffle(IDS.filter(id => !seen.who.includes(id))).sort((a, b) => s.people[a].mood - s.people[b].mood).slice(0, 2), [x, y] = who;
  const fresh = (all, k) => { let left = all.filter(t => !seen[k].includes(t)); if (!left.length) { seen[k] = seen[k].filter(t => !all.includes(t)); left = all; } const t = pick(left); seen[k].push(t); return t; };
  const first = { who: x, to: 'guest', text: fresh(CAST[x].rude, 'lines'), pose: 'point' }, about = fresh(COMEBACKS, 'about'); seen.who = [...seen.who, ...who].slice(-4);
  return { who, first, text: `${rules}\n\nSITUATION: ${s.guest} has just joined the call, and Homer has said hello.${s.before ? ` ${s.guest} has been here before and left as the friend of ${N(s.before.friend)}; ${N(s.before.enemy)} wanted ${s.guest} dead.` : ''}\nTHE CALL HAS HEARD: ${N(x)} to ${s.guest} (the guest): "${first.text}"\nThat was said to ${s.guest} and is about ${s.guest}, not about anybody on the panel.\nWRITE: 2 lines. ${N(y)} turns on ${N(x)} for saying that to ${s.guest}, and talks to ${N(x)}. Subject: ${about}. Then ${N(x)} answers ${N(y)} back.\nTOO WORN OUT FOR AN OPENING, leave it out: ${who.map(i => `for ${N(i)}, ${CAST[i].worn}`).join('; ')}.${seen.words.length ? `\nEARLIER CALLS HAD THESE. Do not repeat or resemble them: ${seen.words.slice(-6).map(t => `"${t}"`).join(' ')}` : ''}\nTODAY\n${who.map(i => today(s, i)).join('\n')}\nleave likes, dislikes and offended empty.` };
}
// kind: 'question' (the guest asks) or 'answer' (the guest was asked)
export function roundTurn(s, kind, said, asker, asked, interrupted, facts = '') {
  const st = stage(s), leaving = [], n = Math.max(0, Math.min(EXITS[s.round] || 0, s.here.length - 2)); // the wine may have sent some home already
  leaving.push(...[...s.here].map(id => [s.people[id].liking - s.people[id].anger / 80 + Math.random() * .8, id]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]));
  // Half of the hang-ups are invented by the model, half come from exits.js
  const styles = {}, own = {}; for (const id of leaving) { styles[id] = howToLeave(s.people[id].anger); own[id] = Math.random() < .5; }
  // An old quarrel comes up in rounds 3 and 5
  const quarrel = s.round === 3 || s.round === 5 ? s.grudges.find(g => !s.used.includes(g) && g.who.every(x => s.here.includes(x))) : null;
  if (quarrel) s.used.push(quarrel);
  const breaking = s.here.filter(id => s.people[id].breaking).slice(0, 1);
  const order = speakers(s, said, asker), need = [...new Set([order[0], ...named(said).filter(x => s.here.includes(x)), ...breaking, ...(quarrel?.who || []), ...leaving])];
  const cast = [...new Set([...need, ...order])].slice(0, Math.max(need.length, 4)), lines = Math.max(4, Math.min(6, cast.length + (leaving.length ? 0 : 1)));
  const to = addressed(s, said).ids;
  const t = [`ROUND ${s.round} of ${ROUNDS}. ATMOSPHERE: ${STAGES[st][0]}. ${STAGES[st][1]}`,
    `ON THE CALL: ${s.here.map(N).join(', ')}, Homer.${s.gone.length ? ` GONE, cannot speak: ${s.gone.map(N).join(', ')}.` : ''}`,
    interrupted ? `${s.guest} cut the panel off in the middle of a sentence to say this.` : '',
    kind === 'question' ? `${s.guest.toUpperCase()} ASKS ${to.length ? all(to).toUpperCase() : 'EVERYBODY'}: "${said}"` : `${N(asker)} ASKED ${s.guest.toUpperCase()}: "${asked}"\n${s.guest.toUpperCase()} REPLIES TO ${N(asker).toUpperCase()}: "${said}"`,
    kind === 'question' ? means(s.guest, to) : `${means(s.guest, [asker], to.filter(i => i !== asker))}\nThat reply may be an answer, a complaint, a refusal or a question back. Take it as what it is. If it complains about being asked, ${N(asker)} is the one who asked, and defends it.\n${facts}`,
    whoIsWho(s, said, asked || ''),
    `WRITE: ${lines} lines, using ${cast.map(N).join(', ')}. ${N(order[0])} goes first and really ${kind === 'question' ? 'answers the question' : 'reacts to what was said'}, with an opinion. Then they turn on each other.`,
    /\bhomer\b/i.test(said) ? 'Homer was addressed too: he gets one dry line.' : '',
    s.spilled.length ? `EARLIER THE WINE LET THIS OUT, and it still hurts. Somebody may bring it up: ${s.spilled.slice(-2).join(' ')}` : '',
    quarrel ? `THE QUARREL COMES UP: ${quarrel.text}` : '',
    ...breaking.map(id => `${N(id).toUpperCase()} REACHES BREAKING POINT: ${N(id)} ${fresh('breaks', CAST[id].breaks)}.`),
    leaving.length ? `LEAVING THE CALL: ${all(leaving)}. These are EXTRA lines, on top of the ones above.\n${leaving.map(id => own[id] ? `${N(id)} gets two lines in a row, and nothing after them: why this is the last straw, blaming somebody's words on this call; then a hang-up line of under 12 words, ${leaveNote(id, styles[id])}. Invent it.` : `${N(id)} gets one last line: why this is the last straw, blaming somebody's words on this call. No goodbye in it.`).join('\n')}` : '',
    `TODAY\n${cast.map(i => today(s, i)).join('\n')}`,
    'Then judge honestly who likes or dislikes the guest for these words, and who was insulted.'];
  for (const id of breaking) { s.people[id].breaking = false; s.people[id].broke = true; s.people[id].anger = CAST[id].calms; s.blowup = `${N(id)} finally lost ${id === 'odysseus' || id === 'telemachus' || id === 'polyphemus' ? 'his' : 'her'} temper`; }
  return { text: t.filter(Boolean).join('\n'), query: [asker ? N(asker) : '', kind === 'answer' ? asked : '', said].join(' '), leaving, styles, own, order, cast };
}
// What the round did to everybody
export function settle(s, r) {
  for (const id of r.likes) if (s.here.includes(id) && !r.dislikes.includes(id)) s.people[id].liking += 2;
  for (const id of r.dislikes) if (s.here.includes(id) && !r.likes.includes(id)) { s.people[id].liking -= 2; s.people[id].anger += 12 / CAST[id].patience; }
  for (const l of r.lines) if (s.people[l.who]) s.people[l.who].spoke++;
  for (const id of r.offended) if (s.here.includes(id)) {
    const p = s.people[id]; p.anger += 90 / CAST[id].patience; p.mood = Math.max(-3, p.mood - 1); s.heat++;
    if (FAMILY.includes(id)) for (const f of FAMILY) if (f !== id) s.people[f].anger += 10; // moods spread
  }
  for (const id of s.here) if (s.people[id].anger >= 100) s.people[id].breaking = true;
}
export function leave(s, id) { s.here = s.here.filter(x => x !== id); if (!s.gone.includes(id)) s.gone.push(id); }

// The ending. No two are ever the same on this computer.
export function ending(s) {
  const by = [...s.here].sort((a, b) => s.people[b].liking - s.people[a].liking);
  const spent = id => s.history.filter(h => h.friend === id).length >= CAST[id].plans.length * (IDS.length - 1);
  if (spent(by[0]) && !spent(by[1])) by.reverse(); // every ending with this friend has been seen
  const [friend, loser] = by, { enemy, plan, quote, warning } = fate(s, friend);
  const blowup = s.blowup || s.grudges[0].short;
  return { friend, loser, enemy, plan, quote, warning, blowup,
    text: `THE END OF THE CALL. Only ${all([friend, loser])} are left, with Homer.
WRITE exactly 5 lines, in this order:
1. ${N(loser)}: one last savage line about why. No goodbye in it: that is added afterwards.
2. Homer: one tired line, says goodbye and leaves.
3. ${N(friend)}, alone with ${s.guest}: admits, grudgingly, to liking ${s.guest}, because of these words: "${quote}"
4. ${N(friend)}: says what the two of them will do together: ${plan}. Make it specific and funny.
5. ${N(friend)}: warns that ${N(enemy)} ${warning}. Then one short parting line.
EVERYTHING ${s.guest.toUpperCase()} SAID: ${s.said.map(x => `"${x.text}"`).join(' ').slice(0, 1500)}
TODAY\n${today(s, friend)}\n${today(s, loser)}\nleave likes, dislikes and offended empty.` };
}
// What you will do together, who wanted you dead, and the words that won them over
export function fate(s, friend) {
  const foes = IDS.filter(i => i !== friend).sort((a, b) => (s.people[a].liking - s.people[a].anger / 100) - (s.people[b].liking - s.people[b].anger / 100));
  const seen = new Set(s.history.map(h => [h.friend, h.enemy, h.plan].join('|')));
  let enemy, plan; const recent = s.history.filter(h => h.friend === friend).map(h => h.plan);
  for (const e of foes) { const free = CAST[friend].plans.filter(p => !seen.has([friend, e, p].join('|'))); if (free.length) { enemy = e; const fresh = free.filter(p => !recent.includes(p)); plan = pick(fresh.length ? fresh : free); break; } }
  enemy ??= foes[0]; plan ??= pick(CAST[friend].plans);
  const liked = s.said.filter(x => x.likes.includes(friend)), quote = (liked.length ? liked : s.said).map(x => x.text).sort((a, b) => Math.abs(a.length - 70) - Math.abs(b.length - 70))[0] || '';
  return { enemy, plan, quote, warning: fresh('warnings', CAST[enemy].warns) };
}
// Who the guest spoke to: 'one', 'several' or 'all'
export function addressed(s, text) {
  const ids = spokenTo(text).filter(id => s.here.includes(id));
  if (/\b(all of you|you all|everyone|everybody|anyone|anybody|each of you|the panel|you people|you guys)\b/i.test(text)) return { kind: 'all', ids };
  return ids.length > 1 ? { kind: 'several', ids } : ids.length ? { kind: 'one', ids } : { kind: 'all', ids };
}
