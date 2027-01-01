// Pour the Wine: fights built from five piles of cards. The cards decide what happens, the local model writes the words. Edit freely.
// g = the guilty one, v = the victim. Without a v, anybody still on the call can be the victim, written {V}.
import { leaveNote, howToLeave } from './exits.js';
import { CAST } from './cast.js';
import { means, addressed } from './director.js';
import { whoIsWho } from './who.js';
const list = t => t.trim().split('\n').map(l => l.trim()).filter(Boolean);
const pick = a => a[Math.floor(Math.random() * a.length)];
const N = id => id === 'homer' ? 'Homer' : CAST[id].name;

// Some are from the old myths, some are invented
export const SECRETS = list(`
odysseus>penelope: Odysseus has a son with Circe, called Telegonus, and never mentioned him at home.
odysseus>telemachus: Odysseus pretended to be mad to get out of the war, until somebody put baby Telemachus in front of his plough.
odysseus>calypso: Odysseus built the raft in four days, after telling Calypso for seven years that he did not know how.
odysseus>polyphemus: Odysseus sold the story of the cave to three different poets, and was paid in cheese each time.
odysseus>scylla: Odysseus told everybody that he fought Scylla, when he had his eyes shut.
odysseus: Odysseus has been using the name {V} at inns, and left every bill unpaid.
odysseus: Odysseus wrote a speech for {V}'s funeral, and it is mostly about Odysseus.
odysseus: Odysseus promised the same island to {V} and to two other people.
penelope>odysseus: Penelope knew the beggar was Odysseus from the first evening, and let him sleep on the floor anyway.
penelope>odysseus: Penelope smiled at the suitors on purpose to get presents out of them, and kept every one.
penelope>telemachus: Penelope wrote Telemachus's first brave speech herself and let him think it was his.
penelope>circe: Penelope has been writing polite letters to Circe for years, asking for recipes, and testing them on the suitors.
penelope: Penelope keeps a list of everybody's lies, with dates, and {V} has three pages.
penelope: Penelope unpicked a gift that {V} made her and used the thread for a dog blanket.
telemachus>odysseus: Telemachus left the storeroom door open during the great fight, and let his father blame a servant.
telemachus>penelope: Telemachus told one suitor about the unpicked shroud, because the man was nice to him once.
telemachus>circe: Telemachus has been writing love letters to Circe, and signing them with his father's name.
telemachus>athena: Telemachus knew that the wise old man was Athena in disguise, because she argued with the soup.
telemachus: Telemachus practices being {V} in front of a mirror, with the voice.
telemachus: Telemachus sold tickets to a show about {V}, and played the part himself.
athena>odysseus: Athena sent one of the storms that kept Odysseus from home, and then took the credit for rescuing him.
athena>telemachus: Athena told Telemachus to sail for news of his father when she knew exactly where his father was.
athena>calypso: Athena opened Calypso's letters to Olympus, and corrected the spelling.
athena>polyphemus: Athena taught Odysseus the trick with the sheep, and has denied it ever since.
athena: Athena lost a bet about {V}, and paid it with something that belonged to {V}.
athena: Athena gave {V} advice she knew was wrong, to see what would happen.
circe>scylla: Circe poisoned the pool where Scylla bathed, out of jealousy, and that is how Scylla became a monster.
circe>odysseus: Circe never took the spell off properly, and Odysseus still digs for acorns in his sleep.
circe>calypso: Circe sent Odysseus on his way with directions that led straight to Calypso, to be rid of them both.
circe>penelope: Circe kept one of Odysseus's shirts and has been wearing it on this call.
circe: Circe has been putting a little something in {V}'s cup for weeks, and writing down the results.
circe: Circe turned a friend of {V}'s into a hen, and has been giving {V} the eggs.
calypso>odysseus: Calypso hid Odysseus's oars for the first two years, and helped him look for them.
calypso>penelope: Calypso answered Penelope's letters to Odysseus herself, in his handwriting.
calypso>circe: Calypso told the whole sea that Circe's love potions are mostly soup.
calypso>athena: Calypso wrote to Zeus to ask for a different goddess of wisdom.
calypso: Calypso made a life-size {V} out of driftwood, and it has better manners.
calypso: Calypso told everybody that {V} is in love with her, and described the poem.
polyphemus>odysseus: Polyphemus let Odysseus escape on purpose, because he was the only visitor who ever stayed for dinner.
polyphemus>athena: Polyphemus named his stupidest sheep Athena, and it won a prize.
polyphemus>telemachus: Polyphemus ate the present Telemachus sent him, and the messenger's sandals.
polyphemus>scylla: Polyphemus threw the rock that hit Scylla, and told her it was a ship.
polyphemus: Polyphemus has been selling a cheese called {V}, and explaining the smell.
polyphemus: Polyphemus was asked to guard something for {V}, and he ate it.
scylla>odysseus: Scylla says that Odysseus waved at her before she struck, as if he were ordering.
scylla>circe: Scylla has known for years who poisoned the pool, and has been waiting for the right dinner.
scylla>calypso: Scylla ate the ship that was bringing Calypso a new husband.
scylla>polyphemus: Scylla took four of Polyphemus's sheep, and helped him count the rest.
scylla: Scylla keeps six opinions about {V}, one for each head, and somebody has written them down.
scylla: Scylla let a messenger for {V} get through, and then ate the reply.`)
  .map(x => { const [, g, v, text] = /^(\w+)(?:>(\w+))?: (.*)$/.exec(x); return { g, v, text }; });

export const REVEALS = ['guilty', 'victim', 'gossip'];
const TELLS = { guilty: g => `${g} lets it slip by accident, and makes it worse by explaining.`, victim: (g, v) => `${v} has found out, and makes ${g} say it in front of everybody.`, gossip: (g, v, x) => `${x} has known for ages and tells it, with great pleasure.` };
export const TWISTS = [
  'the victim did something just as bad on the same day', 'somebody else on the call helped, and was paid', 'there is a witness, and it is an animal', 'the guilty one is proud of it and would like to be thanked',
  'the victim knew all along and has been charging for the silence', 'it was supposed to happen to somebody else on the call', 'there was a bet on it', 'Homer knew, and left it out of the poem',
  'it has happened twice', 'the apology was written years ago, sent to the wrong person, and accepted'];
export const DOOR = [
  'a goat with a letter tied to its neck', 'a very large bill, addressed to everybody', 'a second person claiming to be somebody on this call', 'a crate that is breathing', 'a wedding invitation with one name scratched out',
  'flowers, with a card meant for somebody else on the call', 'a jar of wine with a warning label', 'a neighbor who has heard everything through the wall and has a question', 'a small statue of one of them, unflattering and accurate', 'the lost luggage of Odysseus, opened'];
export const STRAWS = [
  'somebody laughs at the wrong moment', 'somebody gets their name wrong', 'an old promise is read out, word for word', 'somebody takes the other side', 'somebody offers them money to be quiet', 'nobody asks how they feel about it',
  'somebody says they are just like somebody else on the call', 'somebody finishes their sentence, wrongly', 'somebody brings up the one thing they asked never to hear again', 'the delivery turns out to be for them'];

// ---------- Homer pours, puts the cup down, and counts who is left ----------
export const HOMER_WINE = {
  start: list(`
Pour the wine. I want it written down that I was against this.
Very well. Cups up, guards down. Somebody here has a secret.
Wine, then. I hid the sharp things. Most of the sharp things.
Fill the cups. The truth is at the bottom, and nobody here can swim.
You want the wine? I have seen what this family does with water.
Somebody pour. I will read out the scandals, and you can all pretend to be shocked.
Good evening, and welcome to the part I left out of the poem.
Open the jar. And open a door, because people will be needing it.
Here comes the wine. Here come the lies. Here comes the furniture.
I have a stack of cards here, and every one of them ruins somebody.`),
  stop: list(`
Cups down. Everybody. That one too, I can hear it.
That is enough wine. Go back to hating each other quietly.
The jar is closed. The wounds are open. Ask your questions.
Order. I said order. Good. Nobody is bleeding who was not bleeding before.
The wine is finished. What was said stays said, I am afraid.
Very well, we stop. I was winning a bet, but we stop.
Everybody breathe. Our guest would like to talk like civilized people. Pretend.
We will put the cork back in. It never goes back in.`),
  alone: list(`
And then there was one.
Listen to that. Silence. So that is what it sounds like.
Everybody has gone. Almost everybody. There is always one.
One left standing. I would not call it winning.
That is the last of them. No. Somebody is still breathing.
The room is empty, except for the trouble.`),
};
// The last one standing, taking in your answer
export const TAKING_IN = list(`
Wait. Let me hear that again in my head.
Say nothing else. I am enjoying this, or I am not. One moment.
So. That is your answer. Give me a moment with it.
I want to remember exactly how you said that.
Hold on. I had prepared a face for this.
I see. I see. I am seeing it from every side.
Nobody has ever said that to me with the camera on.
Let me put my cup down first.`);

// Takes a card that was not used lately. `used` is kept in the saves folder, one list for each pile.
export function draw(pile, key, used) {
  used[key] ??= []; const name = c => c.text || c; let left = pile.filter(c => !used[key].includes(name(c)));
  if (!left.length) left = [...pile].sort((a, b) => used[key].indexOf(name(a)) - used[key].indexOf(name(b))).slice(0, Math.ceil(pile.length / 3));
  const c = pick(left), i = used[key].indexOf(name(c)); if (i >= 0) used[key].splice(i, 1); used[key].push(name(c)); return c;
}

// One fight, for the people in `here`. `remark` is what the guest threw in, if anything.
export function fight(s, here, used, remark) {
  const card = draw(SECRETS.filter(c => here.includes(c.g) && (!c.v || here.includes(c.v))), 'secrets', used), g = card.g;
  const others = here.filter(i => i !== g), quiet = a => [...a].sort((x, y) => s.people[x].spoke - s.people[y].spoke + Math.random() * 3 - 1.5);
  const v = card.v || quiet(others)[0], secret = card.text.replaceAll('{V}', N(v)), more = quiet(others.filter(i => i !== v)), x = more[0] || 'homer';
  const reveal = draw(REVEALS, 'reveals', used), twist = draw(TWISTS, 'twists', used), door = draw(DOOR, 'door', used), straw = draw(STRAWS, 'straws', used), cast = [g, v, ...more.slice(0, 2)];
  // At least one of them storms out of every fight, and one always stays
  const n = here.length >= 7 || here.length >= 4 && Math.random() < .5 ? 2 : 1, score = i => s.people[i].liking - s.people[i].anger / 80 + Math.random() * 1.6 - (i === g || i === v ? .5 : 0);
  const leaving = cast.map(i => [score(i), i]).sort((a, b) => a[0] - b[0]).slice(0, n).map(a => a[1]), styles = {}, own = {};
  for (const i of leaving) { styles[i] = howToLeave(s.people[i].anger + 45); own[i] = Math.random() < .5; }
  const lines = Math.min(7, 10 - leaving.reduce((a, i) => a + (own[i] ? 2 : 1), 0)), gone = Object.keys(CAST).filter(i => !here.includes(i));
  const t = [`THE WINE HAS BEEN POURED. This is now a shouting match, like the worst family program on television. Nobody waits for a question. The guest, ${s.guest}, is the audience.`,
    `ON THE CALL: ${here.map(N).join(', ')}, Homer.${gone.length ? ` GONE, cannot speak: ${gone.map(N).join(', ')}.` : ''}`,
    remark ? `${s.guest.toUpperCase()} SHOUTS INTO THE FIGHT: "${remark}"\n${means(s.guest, addressed(s, remark).ids)}\nThe first line answers that, and it makes things worse.` : '',
    remark ? whoIsWho(s, remark) : '',
    `TONIGHT'S SECRET: ${secret} In this show it is true, even if the book does not say so.`,
    `HOW IT COMES OUT: ${TELLS[reveal](N(g), N(v), N(x))}`,
    `THE TWIST: ${twist}.`,
    `WRITE: ${lines} lines, using ${cast.map(N).join(', ')}. The secret comes out in the first two lines. Then they go for each other. One line in the middle is Homer's: he announces what has just arrived at the door, ${door}, and it makes the fight worse. The twist comes after that. Short, loud and fast, under 20 words each. At least three lines interrupt, and the angriest have exclamation marks. Name real things they did.`,
    `LEAVING THE CALL: ${leaving.map(N).join(' and ')}. These are EXTRA lines, on top of the ones above. The last straw: ${straw}.\n${leaving.map(i => own[i] ? `${N(i)} gets two lines in a row, and nothing after them: why this is the last straw; then a hang-up line of under 12 words, ${leaveNote(i, styles[i])}. Invent it.` : `${N(i)} gets one last line: why this is the last straw. No goodbye in it.`).join('\n')}`,
    s.spilled.length ? `ALREADY OUT TONIGHT, and not forgiven. Throw one of these back at somebody:\n${s.spilled.slice(-3).map(x => '- ' + x).join('\n')}` : '',
    s.said.length && !remark ? `${s.guest} said this earlier, and somebody may use it as a weapon: "${pick(s.said).text.slice(0, 200)}"` : '',
    remark ? 'Then judge honestly who likes or dislikes the guest for that remark, and who was insulted.' : 'Leave likes and dislikes empty. In offended, put who was insulted.'];
  return { text: t.filter(Boolean).join('\n'), query: `${N(g)} ${N(v)} ${secret}`, secret, leaving, styles, own, cast };
}

// The last one standing sweet-talks the guest, badly, and asks the question
export const courting = (s, w, e) => `THE LAST ONE STANDING. Everybody has stormed out except ${N(w)}. Homer is about to leave too.
WRITE exactly 5 lines, in this order:
1. Homer: one tired line, hands the guest over to ${N(w)} and says goodbye.
2. ${N(w)}, alone with ${s.guest}, suddenly very sweet: a compliment that goes wrong halfway.
3. ${N(w)}: what is so special about ${s.guest}, ${e.quote ? `because of these words: "${e.quote}"` : `who has not said one word all evening. ${N(w)} finds that irresistible`}.
4. ${N(w)}: what the two of them could do together: ${e.plan}. Make it specific, tempting and slightly worrying.
5. ${N(w)}: asks ${s.guest} directly to be friends. It must end with that question.
${N(w)} wants this badly and is bad at it. Rule 2 is lifted for ${N(w)}: compliments are allowed, flattery with the seams showing. Keep the character.
WHAT CAME OUT TONIGHT\n${s.spilled.slice(-4).map(x => '- ' + x).join('\n')}
Leave likes, dislikes and offended empty.`;

export const verdict = (s, w, e, text) => `${N(w).toUpperCase()} ASKED ${s.guest.toUpperCase()} TO BE FRIENDS. Only the two of them are left.
${s.guest.toUpperCase()} ANSWERS: "${text}"
${means(s.guest, [w])}
Decide if that is a yes or a no. Anything that is not clearly a no is a yes.
WRITE exactly 3 lines, all by ${N(w)}.
IF YES: 1. Triumph, badly hidden, answering those exact words. 2. When they start on the plan: ${e.plan}. 3. A warning that ${N(e.enemy)} ${e.warning}, and a short parting line. Put ${w} in likes.
IF NO: 1. Stunned, answering those exact words. 2. Takes back every compliment, one by one, loudly. 3. What ${s.guest} will miss, or regret. No goodbye in it: that is added afterwards. Put ${w} in dislikes.
Leave offended empty.`;
export const isNo = t => /^\W*(no|nope|never|not (a chance|really|now|interested)|i('d| would) rather|absolutely not|go away|i (do not|don't|can't|cannot|won't|will not)|sorry)\b/i.test(t);
