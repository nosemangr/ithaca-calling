// What is said while the local model is thinking. Edit freely: one exchange per line, speakers separated by " | ".
// TARGET = the panelist the guest spoke to. {T} = that panelist's name, {G} = the guest's name.
// An exchange is only used when everybody in it is still on the call.
const list = t => t.trim().split('\n').map(l => l.trim()).filter(Boolean);
export const FILLERS = {
  // The very first words after the guest stops talking. Always Homer, always short.
  quick: list(`
homer: Hm. A question.
homer: Well. Somebody had to ask.
homer: There it is.
homer: Oh, this will go well.
homer: I heard that. We all heard that.
homer: Good. Something new to fight about.
homer: And there goes the evening.
homer: Careful, everyone. Think first. For once.
homer: One at a time, please.
homer: I felt the room change. I am blind, not numb.
homer: Interesting. Dangerous, but interesting.
homer: Right. Who is going to regret this first?
homer: I would have waited until after the wine to ask that.
homer: You could have asked about the weather.
homer: Now that is a question with a splinter in it.
homer: I have waited three thousand years for somebody to ask that. I could have waited longer.
homer: Somebody just sat up. I heard the chair.
homer: Good question. Terrible audience.
homer: That one has teeth.
homer: Ah. Straight for the sore spot.
homer: I left that out of the book for a reason.
homer: You do like to poke things, don't you?
homer: Let the record show that I did not ask that.
homer: Quiet, please. History is about to be rewritten.
homer: I can already hear the excuses warming up.
homer: There is a short answer. You will not be getting it.
homer: A simple question. Watch what they do to it.
homer: Three of them just breathed in at the same time.
homer: Well, that woke them up.
homer: I would have put that more gently. I would have been wrong.
homer: Lovely. We were nearly getting along.
homer: That has been asked before. There was a fire afterwards.
homer: Hold on to something.
homer: And here I thought this would be a quiet round.
homer: I know the answer. Nobody ever asks me.
homer: Fair question. I doubt the reply will be.
homer: That sound was somebody putting down a cup. Hard.
homer: You have a gift. It is not a safe one.
homer: Somewhere, a muse just covered her ears.
homer: That should keep them busy. And loud.
homer: Oh, that is going to leave a mark.
homer: Curious. Even the sheep went silent.`),
  quickAnswer: list(`
homer: That is an answer. It has words in it.
homer: Well. We asked.
homer: Bold. Let us see what it costs you.
homer: You said that aloud. In front of them.
homer: An honest answer. They will hate it.
homer: Give them a moment. They are sharpening something.
homer: I would have lied. But go on.
homer: Hm. The jury is putting down its food.
homer: Noted. I would write it down, but, you know.
homer: Somebody is about to be unpleasant about that.
homer: Hm. I have heard that answer before. From a man we never found.
homer: Short, clear and probably fatal.
homer: I would have thought about it a little longer.
homer: That is one way to say it. There were safer ways.
homer: You answered. Most people just run.
homer: I heard somebody write that down. I heard somebody else sharpen the pen.
homer: Brave. Or tired. They sound the same.
homer: That answer has a hole in it, and they have already found it.
homer: Well, nobody can say you were vague.
homer: Somebody laughed. It was not a kind laugh.
homer: I will be kind and pretend the line was bad.
homer: Good. Now stand perfectly still.
homer: You realize they will remember that forever. Some of them literally.
homer: An answer like that should come with a helmet.
homer: I liked it. I am in the minority.
homer: You had such a promising start this evening.
homer: Now they know something about you. That was the trap.
homer: Oh dear. You meant it.
homer: There was a better answer, but yours had courage.
homer: That landed somewhere. I heard it break.`),
  quickCut: list(`
homer: And the guest has stopped them. I never manage that.
homer: Quiet. The guest is speaking. The guest is braver than I am.
homer: Everyone, stop. No, stop. Thank you.
homer: Interrupted by a mortal. How that must sting.
homer: Finally, somebody else is rude.
homer: A mortal has cut off a god. Mark the date.
homer: Oh, thank you. I had stopped listening too.
homer: Somebody was in the middle of a sentence. It was not going anywhere.
homer: The guest has the floor. The rest of you have the ceiling.
homer: Hush. We are being told off.
homer: Rude. Effective, but rude.
homer: I have wanted to do that all night.
homer: You stopped them mid-insult. They will only save it for later.
homer: One voice. Good. I had forgotten what that sounds like.
homer: Everybody hold your insult exactly where it is.
homer: That is the sound of eight people losing their place.
homer: Go on, then. You have their attention. I am so sorry.
homer: Interruptions are how all my best chapters ended.
homer: They were not finished. Now they are.`),
  // One panelist was addressed
  one: list(`
homer: {T}, I believe that one was aimed at you.
homer: {T}. The question. It has your name on it.
homer: Take a breath, {T}. Then the truth, if you have any left.
homer: I notice {T} has gone quiet. In my experience, that is the sound of a lie being built.
homer: {T}, you may answer. The rest of you may pretend to listen.
homer: Nobody help {T}. I want to hear this alone.
TARGET: Me? You are asking me? | homer: It had your name in it, {T}.
TARGET: Is that a question or an accusation? | homer: On this call, there is no difference.
TARGET: Before I answer, who told you to ask that? | homer: Nobody told {G} anything. That is what guests are for.
TARGET: Say it slower. I want to be sure I am insulted. | homer: You are, {T}. Go on.
TARGET: Which time do you mean? | homer: The time you are hoping nobody mentions.
TARGET: Do you want the short answer or the true one? | homer: The true one. We can always shorten it.
TARGET: Must I answer that in front of these people? | homer: These people already know, {T}.
odysseus: Which version have you heard? I like to know what I am correcting. | homer: The true one, Odysseus. The one you did not tell.
penelope: Let me be sure I understood. You are asking me that, with him listening? | homer: Everybody is listening, Penelope. That is the format.
telemachus: Wait, is that for me, or for my father? | homer: It is for you, Telemachus. Enjoy it.
athena: Define your terms, {G}. | homer: She does this. She is buying time.
circe: Do you want the answer, darling, or do you want to stay human? | homer: The guest would like both, Circe.
calypso: Is that a real question, or are you just being kind to me? | homer: It is a real question, Calypso. Nobody here is kind.
polyphemus: Question has many words. Which one is important? | homer: The last one, Polyphemus. Start there.
scylla: Is that before or after I ate? | homer: Assume before, Scylla. We are all safer after.
homer: {T}, everybody is looking at you. I assume.
homer: {T}, start with the part you usually leave out.
homer: Think of it as a confession, {T}. With an audience, and no forgiveness.
homer: Somebody poke {T}. Gently. Use a long stick.
homer: {T} is clearing the throat. That is never a good sign.
homer: {T}, a yes or a no would do. I know. I know it won't.
homer: Do not look at the others, {T}. They will not save you. They never have.
homer: {T}, whatever you are about to deny, we have it in writing. I wrote it.`),
  // Two or more were addressed
  several: list(`
homer: That was for more than one of you. Decide who goes first. Without weapons.
homer: Several names, one question. This is how the last war started.
homer: You have asked them together. Now each will answer what the other one did.
homer: Look at that. {G} has put them in the same sentence. Nobody has survived that.
TARGET: Why am I in the same question as that one? | homer: Because the guest is reckless, {T}.
TARGET: Which of us are you really asking? | homer: Both. That is what makes it cruel.
TARGET: I will go first. | homer: Of course you will, {T}.
homer: One of you will answer, and the other will correct. I have done this before.
homer: I will allow both answers. I will believe neither.
TARGET: Do we each get the same amount of time? | homer: No, {T}. You get until somebody interrupts.`),
  // Everybody was addressed
  all: list(`
homer: That is for everyone. Gods help us.
homer: The whole panel. You could have picked one, {G}. One would have been safer.
homer: All of you, then. Try to form a line.
homer: An open question. I used to ask those. Look how that ended.
homer: Somebody start. Not all of you. Somebody.
homer: I hear breathing. Large breathing. Somebody has an opinion.
polyphemus: Is that for me? | homer: Everybody, Polyphemus. | polyphemus: So, me.
telemachus: Should we raise our hands? | penelope: No, dear. Nobody here has ever waited for a turn.
athena: Is this for all of us, or only for those who think? | homer: All of you, Athena. | athena: Then it will take longer.
circe: Do we answer by age? | calypso: You first, then.
scylla: Do I answer once, or once for each head? | homer: Once, Scylla. Please.
odysseus: I will answer for everyone. | penelope: You will answer for yourself. It is overdue.
calypso: Are we meant to be honest? | circe: They always say that, darling. Once.
telemachus: Could we go around in a circle? | scylla: I like circles. Nobody gets away.
odysseus: Shall we vote on who speaks first? | athena: I have already won.
polyphemus: What was the question? | homer: Somebody tell him. Somebody far away.
penelope: Are we answering the question, or avoiding it together? | homer: Avoiding it is winning.
homer: Raise a hand if you want to answer. I cannot see them, so this is pointless.
homer: Whoever speaks first will be wrong first. Off you go.
homer: You have thrown one bone to eight dogs, {G}.
homer: Let us hear from somebody who has not been shouting. Oh. Nobody.
homer: All together, then. Like a choir. A choir that hates itself.
homer: I will take answers in order of guilt. We may be here a while.`),
  // The guest answered a panelist's question. TARGET is whoever asked
  answer: list(`
TARGET: Wait. Is that your whole answer? | homer: It is the one we are getting, {T}.
TARGET: Do you mean that, or are you trying to be liked? | homer: Neither works here.
TARGET: Let me think about how much I dislike that. | homer: Take your time, {T}. We have all night, sadly.
TARGET: Say that again, but as if I were in the room. | homer: Do not, {G}. It is a trap.
homer: {T} asked, and {T} got an answer. Now nobody is happy.
homer: I have heard kings answer worse. They are dead, of course.
homer: They are deciding what they think of you. It is usually bad.
homer: Do not fidget, {G}. They can smell it. One of them literally.
telemachus: Is there a correct answer? | athena: There was. It has left the room.
circe: Do we score this out of ten, or out of four legs? | homer: Out of ten, Circe.
penelope: Was that an answer, or a walk around one? | odysseus: The walk is the answer.
scylla: Can I have the guest if the answer is bad? | homer: No, Scylla. | scylla: Half?
polyphemus: Good answer or bad answer? I need to know what face to make. | homer: Whatever face you have, Polyphemus.
calypso: Was that sad? It sounded sad. | circe: Everything sounds sad to you, dear.
athena: May I mark the errors? | homer: Later, Athena. All at once.
homer: {T} has gone still. That is what snakes do.
homer: They are passing it around the table, {G}. Like a dish nobody trusts.
homer: Eight judges and no law. That is a fair hearing around here.
homer: If they start agreeing with you, {G}, run.
homer: Your answer has been received. It is now being taken apart.
homer: {T} was hoping for something worse, or something better. It is hard to tell.`),
  // Something from outside the ancient world
  modern: list(`
homer: Ah. The modern world. I hear they kept my name on the cover.
homer: We do keep up, you know. There is very little else to do for eternity.
telemachus: Oh, I know about this one. | athena: Everybody knows, Telemachus. Sit down.
polyphemus: Is this about the new thing? I do not like the new thing. | homer: You have not heard which thing. | polyphemus: I do not like it.
penelope: Are we allowed to have opinions on that? | homer: Nobody has ever stopped you.
circe: Oh, that. Somebody hold my cup. | homer: Here it comes.
odysseus: How am I described in it? | penelope: Not everything is about you. | odysseus: But if it were?
scylla: Does anyone get eaten in it? | homer: Let us find out, Scylla.
calypso: Did they mention me? | circe: Briefly, darling.
athena: Who gave mortals permission to make that? | homer: Nobody asks, Athena. That is their whole method.`),
  // The guest said something aggressive
  quickHostile: list(`
homer: Oh. The guest bites.
homer: And there I was, calling you the polite one.
homer: That was not a question. That was a thrown chair.
homer: Good. We have run out of manners. I was tired of carrying them.
homer: I have opened wars with softer words.
homer: You do know that some of these people eat people?
homer: Well, well. Somebody came armed.
homer: That would have started a feud in any decent village.
homer: I felt that from here, and it was not even for me.
homer: Bold words from somebody with only one life.
homer: Everybody saw that. I did not, but I am told it was ugly.
homer: You kiss your household gods with that mouth?
homer: Insults already. You will fit in horribly well.
homer: That is the most honest thing anybody has said tonight.
homer: A little louder. I think the underworld missed it.
homer: You brought a knife to a call full of swords. I admire it.
homer: Somebody has been holding that in.
homer: The last guest who spoke like that is now a landmark.
homer: Ah, contempt. We are finally speaking the same language.
homer: Ouch. I will leave that in the story.
homer: Did you hear that crack? That was the mood.
homer: You have made eight enemies in one sentence. It took Odysseus years.
homer: I should object. I am not going to.
homer: That was cruel, and it had good rhythm.
homer: Careful. They have been insulted by professionals.
homer: Now you are doing it too.
homer: Strong words. Wait until you hear theirs.
homer: And the gloves are off. Nobody here ever wore gloves.`),
  // While they work out how to answer an insult
  hostile: list(`
homer: Give them a moment. They are deciding who gets to go first, and with what.
homer: The silence you hear is eight people choosing the same weapon.
homer: I would apologize now, {G}. No? Good. That would have been dull.
homer: Nobody has spoken to them like that since the last man who spoke to them like that.
homer: They are smiling, {G}. I am told that is worse.
homer: I once saw a man insult a goddess. Then I saw a very surprised deer.
homer: Let me fill the time by describing your chances. There. Done.
homer: If the ground shakes, that is Poseidon. If it is only the table, that is Polyphemus.
homer: I am writing this down as self-defense. I have not decided whose.
homer: You will notice nobody has left. They want to be here for this.
athena: Did that mortal just insult me? | homer: All of you, I think. It was very efficient.
athena: May I? | homer: In a moment, Athena. Let the others stretch.
circe: Oh, I like this one. What a lovely pig you will make. | homer: Not yet, Circe.
circe: Somebody has an appetite for consequences. | scylla: I also have an appetite.
penelope: How refreshing. Most guests wait until they have eaten. | homer: This one is on a schedule.
penelope: I have heard worse. From better. | homer: Save it for your turn, Penelope.
odysseus: I have been insulted by kings. That was nearly as good. | homer: Do not teach the guest, Odysseus.
odysseus: Was that meant for me? | penelope: If you have to ask, it was.
telemachus: You can't say that! Can they say that? | homer: They just did, Telemachus.
telemachus: Should I defend us? | athena: Please don't.
calypso: That was unkind. I felt almost alive. | circe: Do say it again, she is glowing.
calypso: Why is everyone always so cruel to me? | homer: That was for all of you, Calypso. | calypso: It felt personal.
polyphemus: Was that rude? | homer: Yes, Polyphemus. | polyphemus: Good. Now I can be rude.
polyphemus: I have bitten people for less. | homer: You have bitten people for nothing.
scylla: I was going to skip dinner. | homer: Stay skipping it, Scylla.
scylla: That one has flavor. | homer: That one is a guest. | scylla: Yes. That is what I said.
TARGET: Say that to my face. | homer: They did, {T}. That is how this works.
TARGET: I will remember that. | homer: You will all remember that. It is what you do.`),
  // Opening and in-between lines. Homer greets a new guest
  hello: list(`
homer: Ah. {G}. You found us. Sit wherever you like. The good seats have been eaten.
homer: Welcome, {G}. I am Homer. That picture of me does not move. Neither do I, if I can help it.
homer: {G} has joined the call. Everybody be kind. I say that every time.
homer: Good evening, {G}. I am Homer. I wrote these people down. I did not say I liked them.
homer: {G}, come in. I am Homer, your host. Nobody here is your friend yet, and most will not be.
homer: Hello, {G}. I am Homer. I am blind, so you all look equally guilty to me.
homer: {G}. Good. A fresh one. I am Homer, and these are the consequences of my work.
homer: Welcome, {G}. Mute yourself if you wish to live. No? Then I am Homer, and good luck.
homer: You must be {G}. I am Homer. They have been talking about you, and none of it was about your strengths.
homer: Come in, {G}. I am Homer. Wipe your feet. This is a family matter, and it has been tracked everywhere.
homer: {G}, is it? I am Homer. I would describe the panel to you, but I did that once and it took twenty-four books.
homer: Ah, footsteps. That will be {G}. I am Homer. Keep your voice low and your expectations lower.
homer: Welcome, {G}. I am Homer. Eight of them, one of you, and me. I would not count on me.
homer: {G} is here. I am Homer. Somebody offer a chair. No, Circe, a real one.
homer: Good evening. I am Homer, and this is {G}, who had other plans tonight and ignored them.
homer: There you are, {G}. I am Homer. It was peaceful a moment ago. I remember it fondly.
homer: {G}, welcome. I am Homer. They promised me they would behave. They also promised to be home by dinner.
homer: Everybody, this is {G}. {G}, this is everybody. I am Homer, and I accept no responsibility.
homer: I hear a new voice not speaking. {G}, I presume. I am Homer. Silence is wise here. It will not last.
homer: Welcome, {G}. I am Homer. If anybody hands you a cup, a rope or a compliment, put it down.
homer: Sit, {G}. I am Homer. I have hosted wars with better manners than this.`),
  // Homer greets somebody who has played before. {F} = last time's friend, {E} = last time's enemy
  back: list(`
homer: {G}. You came back. {F} said you would. {E} said it like a threat.
homer: Welcome back, {G}. {F} has been talking about you. So has {E}, with a knife.
homer: {G} again. I told them nobody does this twice. {F} won the bet.
homer: I know those footsteps. {G}. Last time you left with {F}. Most people leave with a limp.
homer: {G} returns. {E} asked me not to let you in. I said I could not see you coming.
homer: Well. {G}. Either you enjoyed yourself last time, or nobody else will have you.
homer: {G}, back so soon. {F} is pretending not to be pleased. {E} is not pretending anything.
homer: Somebody warn {E}. {G} has found the door again.
homer: Welcome back, {G}. Everybody here remembers you. I am sorry about that.
homer: {G}. I had just finished telling the story of your last visit. You do not come out of it well.
homer: Ah, {G}. {F} kept your seat. {E} sharpened it.
homer: A second helping of {G}. {E} has lost all appetite, which is new around here.
homer: {G} is back. Twenty years is the custom in this house, but very well.
homer: Good evening, {G}. We have all grown since last time. No. That is not true. Nobody has.
homer: Once is curiosity, {G}. Twice is a character flaw. Come in.
homer: {G}. Your friendship with {F} lasted longer than I expected. I expected an afternoon.
homer: Look who it is. I cannot, of course. But I heard {E} sigh, so it must be {G}.
homer: {G}, welcome home. I use the word home loosely. So did everybody in my book.
homer: They said {G} would never return. They say that about everybody. It is a sore subject here.
homer: You again, {G}. {F} and {E} have argued about you since you left. Neither was on your side.
homer: {G} has returned, of their own free will. Write that down. They will ask later.
homer: Quiet, everybody. {G} is back, and {E} owes me an apology and a goat.`),
  // Homer opens round one
  offer: list(`
homer: So, {G}. Do you have a question for the panel, or shall they question you?
homer: Now, {G}. Will you ask, or be asked? Both have ended badly before.
homer: {G}, you may question the panel, or the panel may question you. Choose the pain you prefer.
homer: We begin, {G}. Ask them something, or let one of them ask you.
homer: Here are the rules, {G}. You ask, or they ask. There are no other rules. There should be.
homer: {G}, will you throw the first stone, or stand where the stones land?
homer: Tell me, {G}. Do you have a question, or would you rather be one?
homer: The floor is yours, {G}. It is stained, but it is yours. Ask, or be asked?
homer: {G}, one of two things happens now. You ask them something, or they ask you. I would run.
homer: They are almost quiet, {G}. Quickly. A question from you, or a question for you?
homer: Who bleeds first, {G}? Ask the panel something, or let the panel ask you.
homer: Shall we begin? {G}, you may point at somebody, or wait to be pointed at.
homer: {G}, choose. Interrogate, or be interrogated. Nobody here will make it pleasant.
homer: Start us off, {G}. Put a question to them, or let them put one to you.
homer: Somebody must speak first, {G}. You with a question, or one of them with a worse one.`),
  // Homer moves on to the next round
  next: list(`
homer: Next. Your question, {G}, or theirs?
homer: We continue, against my advice. Will you ask, or be asked?
homer: {G}, please. Say something before they notice the silence.
homer: Another round. You ask, or they ask. I will be here, regretting it.
homer: Who suffers next, {G}? You, or them?
homer: Well. That happened. Ask them something, or let them ask you.
homer: Before anybody throws anything. {G}, ask, or be asked?
homer: Moving on, before somebody moves in. Your question, or theirs?
homer: I believe that is what they call a discussion. {G}, will you ask, or answer?
homer: Wonderful. Nobody learned anything. Again, {G}. You, or them?
homer: {G}, you are still here. Good for you. Ask, or be asked?
homer: Let us change the subject. Any subject. {G}, do you have one, or shall they pick?
homer: I have stepped over the bodies, and we may go on. Your question, or theirs?
homer: {G}, the panel is bleeding nicely. Do you ask, or do they?
homer: That was round something. I stopped counting. Ask, or be asked?
homer: Sweep that up, somebody. {G}, do you have another, or is it their turn?
homer: I sense that nobody is finished. Too bad. {G}, you, or them?
homer: The gods are watching this, {G}, and eating. Will you ask, or answer?
homer: {G}, pick up the torch or stand near the fire. Ask, or be asked?
homer: Right. New wound. {G}, do you ask, or do they?
homer: I would call for a break, but too many things are broken. {G}, yours, or theirs?
homer: If we stop now, they will start singing. {G}, quickly. Ask, or be asked?`),
  // Homer announces the last round
  last: list(`
homer: One round left, {G}. Make it count. Ask, or be asked?
homer: This is the last one, {G}. Then I am allowed to go home. Ask, or be asked?
homer: The final round. Few of us are left, and fewer deserve to be. {G}, you, or them?
homer: Last chance, {G}. Win somebody over, or finish them off. Ask, or be asked?
homer: {G}, one more, and then somebody has to like you. Your question, or theirs?`),
  // Only two panelists are left
  two: list(`
homer: And then there were two. Say your goodbyes.
homer: Two of them left. Now somebody must admit to liking you.
homer: That is enough. One goes, one stays.
homer: Two left standing. In my experience, that is one too many.
homer: We have reached the end, and it has reached back.
homer: Last words, please. Try to make them shorter than the first ones.`),
  // Fits anything
  any: list(`
homer: In my day, a silence like this meant somebody had left with the silver.
homer: I told this whole story from memory, you know. Nobody interrupted. They were raised differently.
homer: People ask me who my favorite is. I tell them the dog.
homer: I spent years on these people. I could have written about boats.
homer: Twenty-four books, and not one of them has learned to answer quickly.
homer: While they think, a word about hospitality. No? No. Nobody here would know the word.
homer: I once described a sunrise so well that people wept. This is what I do now.
homer: Do not mind the pause. They are choosing between the truth and a boat.
homer: A good host fills a silence. A great host enjoys it.
homer: I would look at the clock, but we both know how that goes.
homer: They say wisdom takes time. So does whatever this is.
homer: You can hear them thinking. It sounds like a cart on gravel.
homer: The gods could end this with one lightning bolt. I ask every night.
homer: I have sat through sieges that moved faster.
homer: If anybody at home is listening, this is why families eat separately.
homer: The trouble with heroes is that they never say, I do not know. They just breathe loudly.
polyphemus: Is it broken? In my cave, nothing freezes. Only guests.
penelope: Take your time, all of you. I am famous for waiting.
scylla: If this goes on, I will have to start eating. | homer: Eat your own food, Scylla. | scylla: Define own.
circe: While we wait, has anyone here ever been a pig? | odysseus: Not me. | circe: I was not asking about the spell.
telemachus: Should somebody say something? I can say something. | homer: You just did. Well done.
athena: Mortals. You ask one simple question, and they age.
calypso: This silence reminds me of my island. Seven years of it. | odysseus: It was a nice island. | calypso: Do not.
odysseus: Is this silence a trap? I would have made it a trap.
odysseus: I can fill the time with a story. | penelope: No. | telemachus: No. | homer: No.
penelope: Whose dog is that? | odysseus: There is no dog. | penelope: No. Not any more.
polyphemus: Somebody is chewing. | scylla: Yes.
telemachus: Father, your picture is crooked. | odysseus: It is not the picture.
athena: Straighten your back, Telemachus. | telemachus: You cannot even see my back. | athena: I can hear it.
circe: Is that what you are wearing, Calypso? | calypso: It is what he liked. | circe: He liked soup, dear.
polyphemus: I brought cheese. | odysseus: Is there any left? | polyphemus: You ask me that. You.
scylla: How many are we now? | homer: Why do you ask, Scylla? | scylla: Portions.
calypso: Does anyone else find the lighting unkind? | circe: It is not the lighting.
penelope: Somebody has not turned off their loom. | homer: That is yours, Penelope.
athena: I could have won a war by now. | polyphemus: I could have had lunch. | scylla: I am having lunch.
telemachus: Is it always like this? | homer: No. Sometimes it is bad.
odysseus: For the record, I am not late. | penelope: That will be the first time.
circe: I give it a minute before somebody cries. | calypso: Why does everybody look at me?
polyphemus: One, two, three. | homer: What are you counting? | polyphemus: Sheep. Do not interrupt. One, two, three.
scylla: Charybdis sends her regards. | homer: Is she on the call? | scylla: She swallowed the invitation.
homer: I had a boat once. It never argued with me.
homer: They asked me to host because I cannot see your faces. It was a kindness.
homer: Somebody at this table owes me a fee. Three thousand years, with interest.
homer: I am often asked if I really existed. On nights like this, I hope not.
homer: The wine-dark sea. I came up with that. It took a whole afternoon and some wine.
homer: Do you know what rhymes with Polyphemus? Nothing. I checked. For years.
homer: Seven cities claim I was born there. None of them ever sent soup.
homer: There is a draft in here. I believe it is Athena thinking.
homer: I could sing something. No. The last time, somebody built a horse.
homer: A pause is good for drama. This one is becoming architecture.
homer: I used to end chapters with a sunrise when I had no ideas. It worked every time.
homer: Let me tell you about sheep. No, I have nothing. I hoped it would come to me.
homer: I had to cut a character once. He was slow to answer too.
homer: Everybody loves the monsters. Nobody asks who fed them.
homer: Is anybody eating grapes? It sounds like somebody is losing an argument with grapes.
homer: If you listen closely, you can hear Telemachus wanting to speak.
homer: I have memorized twelve thousand lines, and I still forget why I agreed to this.
homer: My advice to young poets is to write about gardens. Gardens stay where you put them.
homer: I met a man who claimed he read all of it. He could not name the dog.
homer: There was a storm in the first draft. There were eleven storms in the first draft.
homer: I would offer refreshments, but look at the guest list.
homer: Somebody's oar is in my light. That was a joke. I have no light.
homer: You think this is slow? He took nine days to describe a raft.
homer: The secret of a long story is to keep moving the island.
homer: I put a feast in whenever I was hungry. That is why there are so many feasts.
homer: We are experiencing a thought. Please remain seated.
homer: My mother wanted me to be a potter. Pots do not interrupt.
homer: They used to throw coins when I performed. Later, they threw other things.
homer: I am not asleep. I look like this when I am awake too.
homer: The chorus was supposed to help with this. The chorus has another job now.
homer: I once paused so long at a wedding that they had a child.
homer: Do help yourself to the silence. There is plenty.
homer: I hear the sea. It is either the sea, or Calypso sighing.
homer: Someday they will teach this to children. I apologize to the children.`),
  // Only when the call has turned nasty
  angry: list(`
homer: Nobody speak. You are all just reloading.
homer: I would ask for calm, but I have met you.
homer: Somebody has thrown something. I heard it land.
homer: This began so well. That is a lie. It did not.
homer: I have described the sack of a city with less shouting.
athena: Did you just roll your eyes at me? | homer: Several people did, Athena.
polyphemus: I am calm. | homer: You are holding a boulder. | polyphemus: A calm boulder.
penelope: Let him finish. I want it on the record. | odysseus: What record? | penelope: Mine.
circe: Go on, keep shouting. I have an empty pigsty. | homer: Nobody is turning anybody into anything.
telemachus: Can everyone stop fighting? | athena: No. | telemachus: All right.
calypso: Everybody is shouting, and still nobody has said sorry. | odysseus: For which part? | calypso: Exactly.
scylla: Keep arguing. It makes the meat tender.
homer: Everyone put down whatever you are holding. I can hear you holding it.
homer: I have lost control of the evening. I say that as if I once had it.
homer: Good. Good. Let it all out. Not that much.
homer: Two of you are shouting the same thing at each other. You agree. Stop.
homer: I am going to count to three. Then I am going to count to four.
homer: There is spit on the camera. I do not wish to know whose.
homer: A muse once told me to sing of rage. I should have asked for a second option.
homer: If you must throw something, throw it at the person in the next frame.
homer: I am too old for this. I was too old for this in the Bronze Age.
homer: Somebody is growling. I would like it to be the dog.
homer: We had one rule. I have forgotten it, and so have you.
homer: At least Troy had a gate we could close.
homer: I could stop this. I want that understood. I simply will not.
homer: All this from people who have had three thousand years to calm down.
homer: I hear furniture. Why do I hear furniture?
homer: Breathe in. Breathe out. Not fire, please.
homer: This is why nobody invites you anywhere.
homer: Someone just swore on the river Styx. That one counts, you know.
homer: I am turning my hearing down, like my sight.
homer: You are frightening the sheep, and they are used to Polyphemus.`),
  // The model is taking very long
  long: list(`
homer: Still nothing. I have buried people who answered faster.
homer: Shall I recite the list of ships? No? It is only three hundred lines.
homer: I am told great thoughts take time. I am waiting to be told what this is.
homer: Let us all sit quietly and consider our mistakes. We will be here till spring.
homer: At this point, the silence is the best guest we have had.
homer: I believe somebody is consulting an oracle. They are always slow, and always vague.
homer: I have started a second poem while waiting. It is about waiting.
homer: Has anybody checked that they are breathing? Mortals, I mean.
homer: Glaciers. That is the word I was looking for. Glaciers.
homer: In the time this is taking, Penelope has woven a sail.
homer: I believe we have been put on hold by the Fates.
homer: I spy, with my little eye. No. Never mind.
homer: We will now have a moment of silence for this moment of silence.
homer: I am going to assume the answer is no, and that it was somebody's fault.
homer: Even the tortoise has finished, and he was not in my book.
homer: If this is suspense, I would like less of it.
homer: I have aged. I did not think I still could.
homer: The sun has set. I assume. Somebody tell me if the sun has set.
homer: Let us call this an intermission. There is no wine, and nobody may leave.`),
};
export const count = Object.values(FILLERS).reduce((n, l) => n + l.length, 0);

const parse = (x, target, guest) => x.split(' | ').map(p => { const i = p.indexOf(': '), who = p.slice(0, i); return { who: who === 'TARGET' ? target?.id : who, text: p.slice(i + 2).replaceAll('{T}', target?.name || '').replaceAll('{G}', guest) }; });
// Picks the next exchange that fits. `used` remembers earlier calls, `call` this one. Nothing is ever said twice in one call.
export function filler(kinds, { here, target, guest, used, call = new Set() }) {
  const fits = x => !call.has(x) && (target || !/TARGET|\{T\}/.test(x)) && parse(x, target, guest).every(l => l.who === 'homer' || here.includes(l.who)) && !(target && kinds[0] === 'one' && /^(?!homer|TARGET)\w+:/.test(x) && FILLERS.one.includes(x) && !x.startsWith(target.id + ':'));
  for (const fresh of [true, false]) for (const k of kinds) {
    let pool = FILLERS[k].filter(x => fits(x) && (!fresh || !used.includes(x)));
    if (!fresh) pool = pool.sort((a, b) => used.indexOf(a) - used.indexOf(b)).slice(0, Math.ceil(pool.length / 3));
    if (pool.length) { const x = pool[Math.floor(Math.random() * pool.length)], i = used.indexOf(x); if (i >= 0) used.splice(i, 1); used.push(x); call.add(x); return parse(x, target, guest); }
  }
  return [];
}
// Is the guest being nasty?
const SHARP = /\b(shut (up|it)|fuck\w*|shit\w*|damn\w*|bitch\w*|bastards?|assholes?|crap|morons?|get lost|go away|go to hell|how dare|sick of|i hate|i despise|nobody (likes|cares|asked)|what('s| is) wrong with|your fault|(all|both) of you (are )?(liars|fools|idiots|cowards|pathetic))\b/i;
const AT_YOU = /\byou(rself|rselves)?\b(('re| are| were| look| sound|, )?[^.?!]{0,30})\b(stupid|idiots?|liars?|lying|cowards?|cowardly|ugly|pathetic|fools?|foolish|disgust\w*|useless|worthless|boring|monsters?|murderers?|losers?|dumb|ridiculous|disgrace\w*|ashamed|terrible|awful|horrible|the worst|evil|selfish|arrogant|cheat(er|ers|ed|ing)?|crybab\w*|whin\w*|garbage|trash|suck|weak|failures?)\b/i;
const BARE = /^\W*(stupid|idiots?|liars?|cowards?|pathetic|fools?|losers?|murderers?|monsters?)\b/i;
export const HOSTILE = { test: t => SHARP.test(t) || BARE.test(t) || AT_YOU.test(t) && !/\b(which|who|what('s| is)? the worst)\b/i.test(t) };
