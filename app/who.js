// Who is who: people of the old stories who are not on the call. When the guest names one, the model is told who that is, so nobody is mistaken for somebody else.
import { CAST, HEARD } from './cast.js';
const PEOPLE = [
  ['Ajax the Lesser', /\b(ajax|aias) the (less\w*|little|small\w*)|\b(lesser|little) (ajax|aias)/i, 'a fast Greek fighter at Troy, drowned on the way home. Not Ajax the Great'],
  ['Ajax the Great', /\b(ajax|aias)\b(?! the (less|little|small))/i, 'the biggest and strongest Greek at Troy after Achilles. He lost the contest for the armor of Achilles to Odysseus and killed himself'],
  ['Achilles', /\bachill?[ei]+s?\b/i, 'the best Greek fighter at Troy, killed there. After his death his armor was given to Odysseus, not to Ajax'],
  ['Patroclus', /\bpatro[ck]lus/i, 'the dearest friend of Achilles, killed at Troy by Hector'],
  ['Hector', /\bhe[ck]tor\b/i, 'prince and best fighter of Troy, killed by Achilles'],
  ['Paris of Troy', /\bparis\b(?=[^]*\b(troy|trojan|helen|menelaus|hector|achilles|apple)\b)|\b(troy|trojan|helen|menelaus|hector|achilles|apple)\b[^]*\bparis\b/i, 'prince of Troy, brother of Hector. He took Helen and started the war'],
  ['Priam', /\bpriam\b/i, 'old king of Troy, father of Hector and Paris'],
  ['Cassandra', /\b[ck]assandra\b/i, 'princess of Troy who told the truth and was never believed'],
  ['Andromache', /\bandromache\b/i, 'wife of Hector'],
  ['Helen', /\bhelen\b/i, 'wife of Menelaus, taken to Troy by Paris. A cousin of Penelope, and not Penelope'],
  ['Menelaus', /\bmenela[uo]s\b/i, 'king of Sparta, husband of Helen, brother of Agamemnon. Telemachus visited him to ask for news'],
  ['Agamemnon', /\bagamemnon\b/i, 'leader of the Greeks at Troy, murdered by his wife Clytemnestra when he came home'],
  ['Clytemnestra', /\b[ck]lyt[ea]i?mn?estra\b/i, 'wife of Agamemnon, who had him murdered. A cousin of Penelope, and not Penelope'],
  ['Orestes', /\borestes\b/i, 'son of Agamemnon, who avenged him. Telemachus is always told to be more like him'],
  ['Nestor', /\bnestor\b/i, 'very old king of Pylos who talks at great length. Telemachus visited him'],
  ['Diomedes', /\bdiomed(es)?\b/i, 'Greek fighter at Troy, a favorite of Athena and the partner of Odysseus on night raids'],
  ['Palamedes', /\bpalamedes\b/i, 'the clever Greek who exposed Odysseus when he pretended to be mad to stay out of the war'],
  ['Philoctetes', /\bphilo[ck]tetes\b/i, 'the archer whom Odysseus left behind on an island with a bad foot'],
  ['Laertes', /\blaertes\b/i, 'old father of Odysseus, grandfather of Telemachus'],
  ['Anticleia', /\banti[ck]l(ei|e|i)a\b/i, 'mother of Odysseus, who died while she waited for him'],
  ['Eumaeus', /\beuma(eu|io|u)s\b/i, 'the loyal swineherd of Odysseus'],
  ['Eurycleia', /\beury[ck]l(ei|e|i)a\b/i, 'the old nurse who knew Odysseus by his scar'],
  ['Argus the dog', /\bargus\b|\bargos\b(?=[^]*\bdog\b)|\bdog\b[^]*\bargos\b/i, 'the old dog of Odysseus, who knew him after twenty years and died'],
  ['Antinous', /\bantino(us|os)\b/i, 'the worst of the men who wanted to marry Penelope, shot first by Odysseus'],
  ['Eurymachus', /\beurymachus\b/i, 'one of the men who wanted to marry Penelope, a smooth liar, killed by Odysseus'],
  ['Nausicaa', /\bnausi[ck]a+\b/i, 'the young princess who found Odysseus washed up on her beach'],
  ['Alcinous', /\bal[ck]inous\b/i, 'king of the Phaeacians, father of Nausicaa. He sent Odysseus home'],
  ['Aeolus', /\b(aeolus|aiolos)\b/i, 'keeper of the winds, who gave Odysseus the winds in a bag'],
  ['Eurylochus', /\beurylochus\b/i, 'the officer of Odysseus who always argued with him, drowned with the crew'],
  ['Elpenor', /\belpenor\b/i, 'the sailor of Odysseus who fell off the roof of Circe drunk, and died'],
  ['Tiresias', /\bt(ei|i|e)resias\b/i, 'the dead blind prophet Odysseus met in the underworld. Not Homer'],
  ['Charybdis', /\b[ck]hary?bd[iy]s\b/i, 'the whirlpool across the strait from Scylla. Not Scylla'],
  ['Telegonus', /\btelegonus\b/i, 'son of Odysseus and Circe in later stories. Not Telemachus'],
  ['Zeus', /\bzeus\b/i, 'king of the gods, father of Athena'],
  ['Poseidon', /\bposeidon\b/i, 'god of the sea, father of Polyphemus and enemy of Odysseus'],
  ['Hera', /\bhera\b/i, 'queen of the gods, wife of Zeus. Not the mother of Athena'],
  ['Hermes', /\bhermes\b/i, 'messenger of the gods. He helped Odysseus against Circe and told Calypso to let him go'],
  ['Aphrodite', /\baphrodite\b/i, 'goddess of love, a rival of Athena'],
  ['Ares', /\bares\b/i, 'god of war, a half-brother of Athena, who despises him'],
  ['Helios', /\bhelios\b/i, 'the sun god, father of Circe. The crew of Odysseus ate his cattle'],
  ['Atlas', /\batlas\b/i, 'the giant who holds up the sky, father of Calypso'],
  ['Heracles', /\bhera[ck]les\b|\bhercules\b/i, 'the strongest of the heroes, a son of Zeus'],
];
const COMMON = new Set(['Helen', 'Hector', 'Cassandra', 'Nestor', 'Orestes', 'Diomedes', 'Hermes', 'Atlas']); // people are really called this
const found = text => PEOPLE.filter(p => p[1].test(text));
// The guest may have joined under one of these names, or said "I am Achilles"
function plays(s, now) {
  const n = found(s.guest)[0]; if (n && !COMMON.has(n[0])) return n;
  for (const text of [now, ...s.said.map(x => x.text)]) for (const m of text.matchAll(/\b(?:I am|I'm|I’m|my name is)\s+((?:\w+ ?){1,3})\b(?!['’])/gi)) { const p = PEOPLE.find(p => { const r = p[1].exec(m[1]); return r && r.index === 0; }); if (p) return p; }
}
// said: the guest's own words just now. asked: the question they answer, if there was one
export function whoIsWho(s, said, asked = '') {
  const text = `${asked} ${said}`, me = plays(s, said), away = found(text).filter(p => p !== me && !p[1].test(s.guest)), here = Object.keys(CAST).filter(id => HEARD[id].test(text)), t = [];
  if (me) t.push(`${s.guest} (the guest) is here as ${me[0]}: ${me[2]}. When ${s.guest} says "I" or "my", it is about ${me[0]}: "my armor" would be the armor of ${me[0]}.`);
  for (const [name, , fact] of away) t.push(`${name}: NOT on the call and not the guest. ${fact[0].toUpperCase() + fact.slice(1)}.`);
  if (t.length || here.length > 1) for (const id of here) t.push(`${CAST[id].name}: ${s.here.includes(id) ? 'on the call' : 'has hung up'}.`);
  return !t.length || t.length === 1 && !me && !away.length ? '' : `WHO IS WHO. These are different people. What is said about one is not about another:\n${t.map(x => '- ' + x).join('\n')}`;
}
