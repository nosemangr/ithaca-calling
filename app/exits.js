// What people say as they hang up. Edit freely, one line each.
// The local model invents its own hang-up lines too; these are used the rest of the time.
// calm = leaves gracefully, rage = storms out, scream = shouts and is gone. Their temper decides which.
const list = t => t.trim().split('\n').map(l => l.trim()).filter(Boolean);
export const EXITS = {
  odysseus: {
    calm: list(`
Well. I know when to leave a party. Ask Troy.
I must go. There is a wind, and for once it is going my way.
Forgive me. I have a long journey ahead. It is always a long journey.
I will slip out quietly. You will find out in the morning.
Goodnight. If anyone asks, Nobody was here.
I have sailed away from better company than this. And from worse. Mostly this.
A wise captain knows when the ship is sinking. Farewell.`),
    rage: list(`
I'm out of here. I escaped a Cyclops. I can escape this.
Enough. I spent ten years trying to get home, and I would do it again to get away from you.
I can't do this. I have been to the land of the dead, and the conversation was better.
I am leaving, and I am telling this story my way.
That's it. Raise the sail. Leave them all behind. I'm good at that.
You want a villain? Find another one. I'm gone.
I blinded the last host who kept me too long. Goodbye.`),
    scream: list(`
Row! Row! Everybody row!
I am Odysseus, son of Laertes, and I am LEAVING!
Cut the rope! Cut the rope! Go!
Enough! Enough! I would rather drown!
Tie me to something! No, forget it! I'm going!`) },
  penelope: {
    calm: list(`
Excuse me. I have some weaving to undo.
It is late, and I have better silence at home.
I will leave you now. Do not wait up. I know what that costs.
Thank you for the evening. I will be unpicking it for years.
I think I have been polite long enough. Goodnight.
I am going to bed. The one that does not move. Unlike this conversation.
Good night to those who deserve it. The rest of you know who you are.`),
    rage: list(`
I waited twenty years for him. I will not wait twenty minutes for this.
I can't do this. I had a hundred and eight fools in my house, and I miss them.
I'm done. Somebody else can hold this family together.
No. I have been patient since before some of you had manners. I'm leaving.
That is quite enough. Find another woman to sit here and take it.
I'm out. And I am keeping the house.
Do not follow me. You would only take ten years to do it.`),
    scream: list(`
Out! Everybody out! No? Then I'm out!
Twenty years! Twenty! And now this! Goodbye!
I will burn the loom! I will burn the shroud! I'm leaving!
Not one more word! Not one!
Enough! I have scissors, and I am going before I use them!`) },
  telemachus: {
    calm: list(`
I think I should go. Does anyone mind? No? All right.
I have to be up early. I don't, but I would like to.
Sorry, everyone. Goodnight. I don't know why I said sorry.
I'm going to get some air. Possibly in Sparta.
Well. This was nice. Parts of it. The start.
I'm going to go and feed the dog. Oh. Right.
I'll leave you to it. I am used to leaving being somebody else's job.`),
    rage: list(`
No. I am done. I am going to my room. It is a very large room.
I can't do this. I grew up without a father, and now I see the appeal.
I'm out of here. And I'm taking the ship.
You never listen to me. Nobody listens to me. I'm hanging up.
Forget it. I will raise myself. I have practice.
That's it. I'm going to find another family. One with fewer spears.
Fine. Fight without me. You always did.`),
    scream: list(`
I hate this family!
You are not my real panel!
I am a MAN now, and I am LEAVING!
Stop it! Stop it! All of you! Goodbye!
Why does nobody ever knock! I'm going!`) },
  athena: {
    calm: list(`
I have wars to arrange. Do try to think while I am gone.
I am withdrawing. It is called strategy. Look it up.
You may continue without me. The quality will suffer.
I am needed elsewhere, by people who can be helped.
Farewell. I was the only one keeping score, so I will tell you now. I won.
My owl has fallen asleep. It is a bird of the night. Consider that.
I will take my wisdom with me. You were not using it.`),
    rage: list(`
I was born out of my father's head, and even that was less painful than this.
I'm out of here. I have seen rocks with better arguments.
I can't do this. There is no strategy for stupidity.
Enough. I am leaving before I start turning people into spiders.
I refuse to lose a war against people who cannot find their own sandals. Goodbye.
Men. I am done. I was done at the dawn of time.
Somebody hold my spear. No. Nobody here is qualified. I'm leaving.`),
    scream: list(`
Silence! I am a GODDESS! And I am LEAVING!
Fools! Fools! Every one of you! Fools!
Spiders! You will all be spiders!
Father! Bring the lightning! I'm coming home!
I will burn this call to the ground! Goodbye!`) },
  circe: {
    calm: list(`
I am bored, darlings. Be grateful. When I am interested, people grow tails.
I must go. Something on the stove is starting to talk.
Goodnight, my sweets. Do not drink anything I sent you.
I'm slipping away. The lions need feeding, and none of you volunteered.
It was charming. Then it was not. Goodbye.
I will leave you as I found you. This once.
I have an island to get back to. It is empty. I finally see why.`),
    rage: list(`
I'm out of here. I have pigs with better manners. I made them.
I can't do this. I have heard more sense from a trough.
Oh, I am finished with you. Check your feet in the morning. Count the toes.
That's it. One of you is a goat by sunrise. I will not say who.
I am leaving. If your nose feels wet, it has begun.
Enough. I kept that man for a year, and this has been longer.
Goodbye. I would curse you all, but look at you. Somebody got here first.`),
    scream: list(`
Pigs! All of you! Pigs!
Where is my wand! Where is my wand! Nobody move!
Oink! That is all you will ever say! Oink!
I will put a tail on every one of you! Goodbye!
Enough! Into the sty! All of you! Now!`) },
  calypso: {
    calm: list(`
I will go now. Somebody should leave somebody properly, for once.
Goodbye. I will be on the beach. I am always on the beach.
I offered eternity, and I got an evening. That is usual for me.
I am going. You may cry if you like. I will hear it from the island.
The tide is coming in. It, at least, comes back.
Farewell. Take some rope and an axe on your way out. Everybody does.
It is getting late. After seven years, one learns the signs.`),
    rage: list(`
Everybody leaves me. This time I am leaving first.
I can't do this. I have been abandoned by better people.
I'm out of here. See how you like it.
No. I gave my best years. I have endless years, and those were still the best. Goodbye.
Build your own raft next time. I'm finished.
I am hanging up. That is what it feels like. Remember it.
You will all miss me. Say it. No? Then I'm gone.`),
    scream: list(`
Seven YEARS! Seven! Years!
Go, then! Everybody go! No, wait! I'm going!
I was going to make you all IMMORTAL!
Nobody loves anybody! Goodbye!
I hope it rains on every single one of you! Forever!`) },
  polyphemus: {
    calm: list(`
I go. My sheep are better people than you.
I go now. It is milking time. Milk does not argue.
Goodbye. I will not eat anyone today. You are welcome.
I am tired. My eye is tired. It is behind a patch, and it is still tired.
I go home and close the door. The door is a big rock.
Thank you for having me. Nobody has me, usually.
I go and count my sheep. One of them will be nice to me.`),
    rage: list(`
I am out. Next time, come to my cave. Bring nothing. You are enough.
I can't do this. Too many words. Not enough food.
You are all bad guests. I know bad guests. I go.
I am telling my father. My father is the sea. Never take a bath.
Enough. I break the screen now.
I had one eye and no friends. Now I have one eye and no patience.
I go. If I stay, I get hungry. If I get hungry, you know.`),
    scream: list(`
Father! Father! They are doing it again!
Raaah! I eat the table! I eat the whole table!
Rocks! Where are my rocks!
Nobody! Nobody is hurting me! Nobody!
Out! Out of my cave! No! My cave! I go to my cave!`) },
  scylla: {
    calm: list(`
I have lost my appetite. Do you know how rare that is?
A ship is coming. Excuse me. Lunch.
I'm leaving. Six of me voted, and I agree.
Goodnight. Sail carefully. Or do not.
This has been a light snack. Goodbye.
I will see you all again. Briefly.
I am going under now. It is quieter, and the food struggles less.`),
    rage: list(`
I'm out of here. If I stay, there will be leftovers.
I can't do this. I normally eat people before they talk this much.
Enough. I am going, and I am taking six of you with me next time.
I have swallowed sailors, oars and an anchor. I cannot swallow this.
I'm done. You are all too bitter to eat.
Goodbye. Stay out of the water. Stay out of the bath.
You have managed to bore seven heads at once. I'm leaving.`),
    scream: list(`
Six! At! Once!
Everybody into the boat! Now! I am hungry!
I will eat the ship! I will eat the sea! Goodbye!
Shut up! All of you! And all of me!
Aaaah! Too many mouths! And they are not even mine!`) },
};
// Anybody can say these. {X} = somebody still on the call.
export const ANYONE = {
  mild: list(`
I don't think I belong here anymore.
There is nothing interesting here for me.
I think I have heard enough for one evening.
I should go. Nobody will notice until someone needs blaming.
This is not really my kind of gathering.
I thought there would be food.
I had other plans tonight. I should have kept them.
I'm going to go. No, don't get up. I see that nobody was.
I believe I'm finished here.
I came for the conversation. I'll keep looking.
Well. That was an evening.
I'm not angry. I'm just leaving.`),
  passive: list(`
No, no. You all carry on. You were doing so well without listening to me.
I'm sure it will be much nicer once I'm gone.
It's fine. I'm fine. Everything is fine. Goodbye.
Do enjoy yourselves. Somebody should.
I would stay, but I can see that {X} has so much more to say.
Lovely to see everyone. Most of everyone. Two of you.
Don't worry about me. Nobody has so far.
I won't take up any more of {X}'s time. There is so little in it.
How wonderful that {X} is always right. I'll leave you to enjoy that.
I'll go. Then you can say what you were going to say about me.
Please, go on without me. I insist. I really insist.
I would say it was a pleasure, but one of us should be honest.`),
  accuse: list(`
Stop lying, {X}. Just stop. I'm leaving.
I will not sit here and be lied to by {X}.
You cheat, {X}. You have always cheated. Goodbye.
{X}, you ruined this. I want that written down.
Liars. A whole wall of liars. I'm going.
I know what you did, {X}. And now I'm leaving you alone with it.
It's {X} or me. No? Nobody? Then it's {X}.
Not one true word since this began. I'm done.
You are a coward, {X}, and the camera is not helping.
I hope you are proud of yourself, {X}. You usually are.
Everything was fine until {X} opened that mouth.
Ask {X} why I'm leaving. Then don't believe the answer.`),
};
const HOW = {
  calm: 'gracefully, with dignity and a small knife in it', mild: 'mildly, as if this simply is not the place for them any more', passive: 'passive-aggressively, pretending to be perfectly fine',
  accuse: 'accusing somebody by name of lying, cheating or ruining everything', rage: 'by storming out, furious', scream: 'by screaming a few words, with exclamation marks, and slamming the door' };
const pick = a => a[Math.floor(Math.random() * a.length)];
// The angrier they are, the louder it gets
export function howToLeave(anger) { const r = Math.random() * 100 + anger; return r > 150 ? 'scream' : r > 100 ? pick(['rage', 'rage', 'accuse']) : r > 60 ? pick(['passive', 'accuse', 'rage']) : pick(['calm', 'calm', 'mild', 'passive']); }
// What the model is told, with two lines to show the tone
export const leaveNote = (id, style) => `${HOW[style]} (the tone, not the words: "${pick(EXITS[id].calm)}" "${pick(style in ANYONE ? ANYONE[style] : EXITS[id][style]).replaceAll('{X}', 'you')}")`;
export function hangUp(id, style, blame, used) {
  const all = [...(style in ANYONE ? ANYONE[style] : EXITS[id][style])].filter(x => blame || !x.includes('{X}')), fresh = all.filter(x => !used.includes(x)), text = pick(fresh.length ? fresh : all);
  const i = used.indexOf(text); if (i >= 0) used.splice(i, 1); used.push(text);
  return { who: id, text: text.replaceAll('{X}', blame), pose: { scream: 'signature', rage: 'point', accuse: 'point' }[style] || 'wonder' };
}

// Shown on the empty tile right after somebody hangs up
export const GONE = {
  odysseus: ['Gone sailing', 'Nobody left the call', 'Back in ten years', 'Blames the wind'],
  penelope: ['Gone to unpick this', 'Back to the loom', 'Do not wait up', 'Locked the bedroom'],
  telemachus: ['Gone to his room', 'Looking for a father', 'Slammed a very old door', 'Borrowed a ship'],
  athena: ['Gone to win elsewhere', 'Too wise for this', 'Withdrew, undefeated', 'Left with the owl'],
  circe: ['Gone to feed the pigs', 'Check your feet', 'Bored', 'Left something on the stove'],
  calypso: ['Left first, for once', 'Back on the beach', 'Crying, probably', 'Alone again'],
  polyphemus: ['Gone to the sheep', 'Telling his father', 'Rolled the rock shut', 'Gone for cheese'],
  scylla: ['Gone to lunch', 'Left six times', 'Back under water', 'Saw a ship'],
  homer: ['Gone to bed', 'The end', 'Retired. Again'],
};
