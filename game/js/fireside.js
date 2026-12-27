/* What people say to each other round the fire at night. Everyone has a story of their own, told a piece at a time as the winter goes on; a question they answer differently in the first days,
   the middle and the last; something to say about whatever has happened; and a way of being with each of the others in their house.
   How to read the book: @who, then =n a piece of their story, ?e ?m ?l the question early, midwinter and late, !what a remark on something that happened.
   A line starting - is theirs. A line starting + is whoever is sitting with them; a word in {braces} is answered in that person's own manner. */
const Fireside = (() => {
  const BOOK = String.raw`
@h0 The count
=1
+ You've counted those sacks twice.
- My father counted once. Then he went to market with the wrong number in his head.
+ {ask}
- We were out by one sack. It was the February one.
=2
- I was fifteen. They went for grain and the pass shut behind them.
+ On your own? For how long?
- Ninety-four days. Thirteen hens, two goats, me.
- I said the numbers out loud at night. It was company.
=3
+ What happened to the hens?
- What do you think happened to the hens?
+ {sad}
- Twelve of them. In order. I kept a list, so nobody could say I hadn't been fair.
- The thirteenth I called Tuesday. I never ate Tuesday.
=4
- Day ninety-four there was a boot on the step. My mother's, with my mother in it.
+ And your father?
- One boot-print. I counted it twice.
+ {quiet}
=5
- I sold the farm in the end. I counted the money on the table in front of the man.
+ Was it right?
- To the penny. It was exactly right and it wasn't enough.
+ {sad}
- That's when I found out there's two kinds of enough.
=6
- Funny thing. I walked past the stores tonight.
+ And?
- And I came and sat down. Didn't count them.
+ {laugh}
- Didn't count you lot either. I just knew you were all here.
?e
+ How many are we tonight?
- I counted at the door. Ask me again after supper.
+ Nobody's going anywhere.
- That's what my father said.
?m
+ How many are we tonight, Maren?
- Everyone who ought to be. And one draught.
+ You counted the draught?
- It eats as much as you do.
?l
+ How many are we tonight?
- All of us.
+ That's not a number.
- It's the only one I wanted.
!dead I keep reaching for one more bowl than we need.
!won That's fewer of them. It doesn't feel like a sum, though, does it.
!taken One short. I don't sleep on an odd number.
!back That's better. The numbers were wrong and now they're right.
!captive One more to feed. I'm not saying it's wrong. I'm saying it's one more.
!exec I counted the steps out there and back. I don't want to know why.
!wolves I make it five. They'll make it six of us. We should bring the goats in, if we had goats.
!bear It ate a whole deer. I could do three weeks on a deer.
!storm The roof has forty-one beams. I've had time to check.
!hungry I've done the sum every way there is. Somebody eats less. I'll start.
!plenty Don't get used to it. That's not gloom, that's arithmetic.
!build Eleven days, that took. I'd have said twelve.
!place We've searched places nobody's counted. I like that less than you'd think.
!war Fine. Then I want every arrow brought back, and I'll be checking.
!truce Three days of peace is three days of wood. Everybody up early.
!half Ten down, ten to go. I've never liked an even number so much.
!last I've started counting backwards. It goes quicker.
!sad You've left half that. Eat it. I'll know.

@h1 Eleven
=1
+ Is it true about the duels?
- Eleven. I won eleven.
+ {doubt}
- I'd sleep better if it were a lie. Seven of them I'd do again.
=2
- The second one. A boy called Aldous, with a sword his grandfather had borrowed.
+ {go}
- He held it like a broom. I thought it was a trick. I am very fast when I think it's a trick.
+ {quiet}
=3
- The fifth was my friend. We quarrelled over a horse.
+ Over a horse?
- She wasn't even a good horse. He limps in the wet now. So does she, I heard.
=4
- The ninth had already lowered his blade.
+ {sad}
- Everybody clapped. I bowed. I remember that I bowed.
=5
- The eleventh. I beat a man in front of his whole town.
+ That sounds like a good day.
- He'd called me a bully. I beat him very thoroughly, and on the walk home I saw his point.
=6
- There was a twelfth, you know.
+ You said eleven.
- I won eleven. The twelfth I stood there, and I looked at her, and I put the sword down and left town.
+ {ask}
- Three winters ago. I walked until I got here. It's the only one I'm proud of, and I can't tell anyone, because it sounds like losing.
?e
+ Teach me to fight?
- No. You'd enjoy it.
+ That's bad?
- For about eleven years it's wonderful.
?m
+ Would you teach me now?
- I'll teach you where to put your feet. If you have to be there at all, be hard to knock down.
+ And the sword?
- Mostly it's something to hold while you decide not to.
?l
+ Show me that thing with your wrist.
- This? This only works if the other one is angrier than you.
+ Are you never angry?
- Constantly. I just stopped lending it to my hands.
!dead I should have been standing where they were standing. I'm quite good at standing there.
!won Nobody clap. Please. I mean it.
!taken I shall go and ask for them back. I'm told I ask very well.
!back There you are. I was about to do something theatrical.
!captive Somebody find them a blanket. One doesn't gloat. One is tempted, but one doesn't.
!exec I've killed people who could fight back. I'd got used to thinking that was the bad kind.
!wolves They circle first, did you see? Excellent manners. Then it all goes downhill.
!bear I have fenced a baron with less presence than that bear.
!storm I'd challenge it, but it hasn't put its name to anything.
!hungry I fasted before every duel. I called it discipline. It was nerves.
!plenty Seconds. Good heavens. We're practically gentry.
!build I held the ladder. It was the most dangerous thing I've done all week.
!place Old places make me stand up straight. I couldn't tell you who for.
!war So they want one more. I had hoped to stop at eleven.
!truce Peace. I never know what to do with my hands.
!half Halfway. In a duel this is where people start making mistakes. Watch your footing, everyone.
!last I'd like it noted that I've been charming for almost the entire winter.
!sad Chin up. No, further. There. Now you look like you meant it.

@h2 The bridge
=1
+ You always go first over the river stones.
- Yes.
+ Why?
- I'm a mason. If it won't hold me, it won't hold you.
=2
- I built a bridge once. At a place called Sallow Ford. My brother cut the stone and I set it.
+ {ask}
- Three arches. You put the middle stone in last. Until then it's only leaning.
=3
- Lime needs a month. I told them a month.
+ And they didn't wait.
- There was a fair coming. They had already hung the flags.
+ {go}
- They asked me twice. The second time, I looked at the flags, and I didn't say anything.
=4
- It stood for the whole morning. People danced on it.
+ {quiet}
- You hear one stone first. It's not loud. It's like somebody setting down a cup.
=5
- My brother was underneath, showing the children the numbers we'd carved.
+ {sad}
- He got them out. All four.
- I still have the keystone. It's in my pack. I know it's heavy. You needn't say it.
=6^
- I put the stone down today.
+ The stone? Your stone?
- By the gate, where the ground's soft. It makes a good step. You'll have trodden on it.
+ {quiet}
- That's all right. It's what they're for.
?e
+ Is this hall safe, do you think?
- Ask me in a month.
+ We'll be snowed in by then.
- Then you'll know.
?m
+ So. Is it safe?
- The north corner has moved the width of a thumbnail.
+ That's bad.
- No. That's settling. Things that never move are the ones to worry about.
?l
+ Would you build another one? A bridge?
- I've been thinking about the river here.
+ And?
- A small one. One arch. I would wait the whole month.
!dead I'll cut the stone. Not tonight. In the morning, when I can see the grain.
!won They leaned on us and we held. That's all it was.
!taken There's a gap where they sat. You all keep leaning into it. I've noticed.
!back Sit. No, there. That's your place. It's been cold.
!captive Nobody chooses the wall they get put in.
!exec I heard it. One stone.
!wolves They'll test the gate. Let them. I hung that gate.
!bear It leaned on the wall last night. I found the hair. The wall didn't mind.
!storm That noise is only the beams talking. Worry when they stop.
!hungry An arch can stand a long time with very little in it.
!plenty Good. Put some by. Nobody ever regretted a thick wall.
!build It's straight. I checked it when you'd all gone in.
!place Whoever laid that stone took their time. I'd have liked them.
!war Then we do the gate again. Properly. I'll want everybody's backs.
!truce It's a scaffold. It isn't the building. But you can't build without one.
!half The middle stone's in. Now it can carry something.
!last I'll miss the frost. It's hard on mortar, but it's honest.
!sad You don't have to hold it up by yourself. That's what the rest of us are for.

@h3 The last letter
=1
+ What have you got in that pouch? You never take it off.
- The post! Well, a post. One letter. It's been a slow year.
+ Who's it for?
- That is an excellent question and I've been over four passes trying to answer it.
=2
- It says 'The house with the green door, above the water'. So I went.
+ {go}
- There's a lake there now. The door's still green. You can see it, on a still day, about thirty feet down.
=3
- So then I tried the next valley, where they'd all moved. They'd moved again!
+ {laugh}
- I got to the third village and they said, 'Oh, him? He went to find where his letters were getting to.'
+ {doubt}
- I swear on my boots. Both of them. I'm luckier than some.
=4
+ You could just open it.
- I could not. That's the one rule. There's only one, and it's that one.
+ Aren't you curious?
- I've been sleeping on it for two years. I know which corner is which with my eyes shut. Of course I'm curious!
=5
- I nearly opened it last night. I had my thumb under the flap.
+ {ask}
- It's so thin. It's one page. What if it only says 'come home', and I'm two years late with it?
+ {sad}
=6
- I opened it.
+ Isolt!
- I know! It's to me. It's from old Peder, who had the round before me. It says, 'If you've got this far, you've looked everywhere. Good girl. Now stop.'
+ {quiet}
- Thirty feet of lake, and he knew. He just wanted me to see the passes. The rotten old goat.
?e
+ Which way's quickest over the top?
- Up! Then across the pretty part, then down very fast by accident.
+ Is it dangerous?
- Only the pretty part.
?m
+ Could you get a message out, in this?
- In this? Give me two pairs of socks and somebody to be rude to when I get back.
+ To where, though?
- Oh, that's the thing. I keep thinking of places and then remembering I've already come here.
?l
+ Where will you go first when the pass opens?
- To the top, to look. Then I think I'll come back for supper.
+ That's all?
- Four passes, two years, and I never once had somewhere to come back for supper to.
!dead I'll carry the news to their people. I'll walk slowly. You get longer to find the words.
!won I ran the whole way round them. I didn't hit anyone. I think I annoyed several.
!taken I know that path. I could do it in the dark. I could do it tonight. Somebody tell me not to.
!back You came back! I had a whole speech for your mother and now it's wasted!
!captive I'll ask if they want a letter sent. Everybody wants a letter sent.
!exec I don't have a joke. I looked.
!wolves If you run they chase you. If you skip they get confused. I've tested this.
!bear I met a bear on the Tarn pass once. We both screamed. I've dined out on it for years.
!storm I love this! From in here! From in here I love it!
!hungry I once crossed Saddleback on half an onion. I can do anything on a whole one.
!plenty Can I put cheese in my hat? I'm not asking for a reason. I just know I'll be glad later.
!build Look at it! It wasn't there and now it is! I've run past a lot of things, but I never stay for this bit.
!place There was a path to it under the snow. Somebody went there every day once. Isn't that the best thing you've ever heard?
!war Then I'm the fastest thing we've got, and I'd like proper boots, please.
!truce Let me take the word over. I do a very good truce. I bow and everything.
!half Halfway up is where you look back. Go on. Look how far down the start is!
!last You can smell it. Mud! Under all that! Somebody else smell it, I'm not making it up!
!sad Come on. Twice round the yard. It works, it's stupid and it works.

@h4 The quiet ones
=1
+ Do you have to argue with everyone you treat?
- Certainly. A man who's arguing is a man who's breathing.
+ {laugh}
- And he forgets to look at what I'm doing with my hands.
=2
- I trained in a big white hospital. Four hundred beds. You could hear a spoon drop.
+ It sounds peaceful.
- It was the most frightening noise I've ever heard.
=3
- There was a soldier. Very polite. Everything I suggested he said, 'Whatever you think best, doctor.'
+ {go}
- I thought, what an easy patient. I wrote that down. 'Easy patient.'
+ {quiet}
- He'd known for a week he was dying. He didn't like to interrupt.
=4
- So I took to insulting people. In a kindly way. My professor wrote me a letter about it.
+ What did it say?
- That I lacked dignity. I had it framed. I hung it over the beds, and my lot used to throw things at it.
=5
- They closed my ward. Too noisy. I had the best numbers in the building.
+ That's not fair.
- That's what they all said! At the top of their voices! Down the whole corridor, on crutches!
+ {laugh}
- I've never been so proud of anything in my life.
=6
- I had a bit of a fever last week. I kept it to myself.
+ You did what?
- 'Whatever you think best,' I thought. Lay there very politely. And then somebody came and shouted at me about soup.
+ {quiet}
- Nobody's ever done it back before. It's extremely effective. Thank you.
?e
+ This hand's going white at the ends. Is that bad?
- That depends. Are you going to do as I say?
+ Probably not.
- Then you'll be fine. Put it under your arm. Whose idea was it to go out without mittens?
?m
+ You've stopped arguing with Tobiah.
- He's stopped answering! He says 'hm'. I've got nothing to work with.
+ Maybe he's well.
- Don't be ridiculous. Nobody's well. We're just having it in turns.
?l
+ Will we all make it, do you think?
- I've looked at every one of you. Nine toes that worry me, one cough, and a great deal of lip.
+ And that's good?
- It's the best ward I ever had.
!dead I shouted at them to stay. I want you to know that. I shouted the whole time.
!won Sit down, all of you, in a line, and let me see where you've been stupid.
!taken Whoever has them had better know about that knee. I should have written it down for them.
!back Tongue out. Good. Now tell me it's none of my business. Wonderful. You're fine.
!captive That wrist wants looking at. I don't care whose wrist it is.
!exec I've spent twenty years putting that back. Don't ask me to sit near anybody tonight.
!wolves I've stitched wolf before. It's tidier than dog. That's the only nice thing I'll say.
!bear If it gets you, lie still and swear at it. The lying still is for the bear. The swearing's for me, so I can find you.
!storm Fingers, toes, noses. Come on, hold them up. I'm not joking.
!hungry Thin soup's still soup. Drink it hot, drink it slowly, and complain. Complaining's warming.
!plenty Eat the fat. Yes, all of it. I've waited years to tell people that.
!build Three hammered thumbs. I consider that a triumph.
!place There was an old infirmary, wasn't there. You could feel it. Rooms remember being looked after.
!war Then I want boiled cloth, clean water, and everybody's word they'll yell if they're hurt.
!truce I've never lost a patient to a truce.
!half Halfway! Anybody who isn't sick of the sight of me isn't trying.
!last You know what I'll miss? You're all dreadful patients. Every one of you.
!sad You've gone quiet. I don't like quiet. Say something rude about my singing.

@h5 The old fire
=1^
+ Is it true this fire's never been out?
- Two hundred winters. My mother kept it, and hers. It was lit before the walls went up.
+ {doubt}
- Mind that log. It's sulking.
=2^
- When I was nine I was let sit up with it. Just me. Till the third bell.
+ {ask}
- I had a stool, and a poker taller than I was. I've never felt so important.
=3^
- I fell asleep.
+ {quiet}
- When I woke it was black. I put my hand in. It was only just warm, like a loaf.
=4^
- My mother came down. She looked at it, and at me. She didn't say a word.
+ {go}
- She took a tinderbox out from behind the stone. And she lit it. And she said, 'It has never been out. Say it.'
+ And you said it.
- I've been saying it for thirty years.
=5^
- She told me at the end. Her mother showed her the same tinderbox. It was her mother's mother's.
+ So how many times has it...
- Four that I know of. Keep your voice down.
+ {laugh}
=6^
- I've been thinking what I'd tell a child of nine.
+ That it's never been out?
- That it's been out four times, and somebody always got up. That's the bit that's two hundred years old.
+ {quiet}
- The tinderbox is behind the third stone. Now you know. That's how it goes on.
?e
+ Aren't you coming to bed?
- Somebody should sit with it.
+ It's a fire, Sunniva. It isn't ill.
- You say that because you've never seen it go.
?m
+ You look tired.
- I'm all right. I like it when you're all asleep. You all breathe at different speeds, did you know?
+ Let me take a turn.
- ... You'd wake me? If it dropped?
+ I'd wake you.
?l
+ I banked it up. Go to bed.
- You put the birch on last?
+ I put the birch on last.
- Then I'm going to bed. Do you know, I don't think I've said that before.
!dead I've put a log on for them. It's what we do. You can sit here as long as it burns.
!won Come in, come in, shut the door. You can be brave again tomorrow. Come and be warm.
!taken I'm leaving the lamp in that window. I know they can't see it. I'm leaving it anyway.
!back Oh, there you are. There you are. Your bowl's where you left it.
!captive They'll sit where the fire reaches them. I won't hear another word about it.
!exec It wouldn't draw tonight, did you see? It smoked all evening. I don't blame it.
!wolves They hate the smell of us. Birch and soup. Put another on.
!bear It came for the smell of supper. I can't find it in me to be angry.
!storm Every hearth in the valley's pulling like that tonight. Theirs too. I think of that.
!hungry There's always something you can put in water. My mother made soup out of a drum once.
!plenty Leave the lid off. Let everyone smell it as they come in. That's half of it.
!build It needs a fire in it now. It's only a box till it's had a fire in it.
!place I lit a taper there before we left. It seemed rude not to.
!war Then we'll keep it higher. If they're coming, they can see somebody's home.
!truce Ask them in. I mean it. It's very hard to go on hating a person who's warmed their feet at yours.
!half The woodpile's lower than the days are. No, that's good! That's the way round you want it.
!last I found a catkin in the kindling. I haven't burned it. I just thought you'd like to know.
!sad Move up. There. You needn't talk. It's enough to look at it.

@b0 Forty-one
=1
- See that? On the hearthstone. That's map lichen. It grows a thumb's width in a thousand years.
+ You like it.
- I admire it. I know forty of them to talk to.
=2
- My wife knew forty-one.
+ {ask}
- She saw one, once, as a girl. Blue as a vein, she said, on the north side of something holy. She drew it for me.
=3
- We looked every summer. Church walls. Old standing stones. I've knelt on the north side of every holy thing in six counties.
+ {laugh}
- People thought I was very devout.
=4
- She got ill the winter before last. I said, 'I'll find it, and I'll bring it to you.'
+ {quiet}
- She said, 'Don't you dare pick it.'
=5
- I brought her drawing. It's getting rubbed at the fold. Look, she's written 'not this blue' next to it.
+ {sad}
- She was never satisfied with a blue. I tried nineteen inks.
=6^
- I found it.
+ {go}
- Not on anything holy. On the north side of our own woodshed. I've been walking past it since the first snow, carrying an axe.
+ Did you pick it?
- I took my hat off. I expect I looked a sight. Forty-one.
?e
+ Can you eat that?
- You can. You could eat your belt, too. It's a question of when.
+ Is it when?
- Not nearly. Have a turnip.
?m
+ Teach me one.
- That one's old man's beard. If it grows long, the air's good. Hold it up. See? You're breathing the same as it is.
+ It tickles.
- That's how you know you've been introduced.
?l
+ I found a new one today. It's sort of orange.
- Sunburst. Where?
+ South side, by the well.
- I've never seen it by the well. ... That's yours, then. You found it. That's how she started me.
!dead Moss first, then the small ferns. In ten years you'd never know the ground had been opened. I find that a comfort. You needn't.
!won I hid behind a very good birch. I'm not ashamed. It was a paper birch.
!taken They'll be cold. Do you think they know to put dry moss in their boots? I never told them.
!back You're home! Sit down, I've been keeping something for you. It's a mushroom. Don't make that face.
!captive They'd never seen snow buntings up close. We stood there a while. I'm not sure which of us was guarding which.
!exec I went out and looked at the lichen until I could look at people.
!wolves There's five, and one's limping. She's let the limping one eat first. I thought you'd want to know that about them.
!bear He's only up because something woke him. I know just how he feels.
!storm It's scouring the north faces clean. I hate to think what we're losing.
!hungry There's bark, there's moss, there's the inside of a pine. I shan't pretend it's nice. But nobody starves in a wood with me.
!plenty Will you look at that table. All that was in the ground, or on a twig, or walking about. Marvellous.
!build I moved the moss off the timbers first. It's on the shed now. It's settling in.
!place Did you see the walls? Six hundred years at the least. I could tell from what's living on them.
!war I don't know how to do a war. I know how to find you all something to eat in the middle of one.
!truce The woods don't know whose side they're on, you know. It's restful in there.
!half It's lighter by a cock's stride every day now. The lichens noticed before we did.
!last The snow's gone grey round the trunks. That's the trees breathing out. Come and put your hand there.
!sad Come for a walk tomorrow. We won't go anywhere. I'll show you something very small.

@b1 The foreman
=1
+ They say you broke the crag road.
- Me and forty others. I broke more of it.
+ They say you broke the foreman, too.
- He fell.
=2
- He fell. It's a long way down. I don't know why people keep asking.
+ {doubt}
- It was icy.
+ It was June.
- It was an icy June.
=3
- He docked us for daylight. You know what that is? Winter days are short, so he paid us short.
+ {go}
- There were two boys, brothers. Ten and twelve. He put them under the hanging face, because they fitted.
=4
- I told him it was going to come. You can hear it. It ticks.
+ {quiet}
- He said, 'Then they'll want to be quick.'
+ {sad}
=5
- They weren't quick enough.
- I hit him one time. He stepped back. There wasn't any road there yet.
+ {quiet}
- So. He fell. I wasn't lying.
=6
- He had a wife. I send her what I can. Every spring.
+ Does she know who it's from?
- Six years I didn't sign it. Last year she wrote back. One line.
+ {ask}
- 'I know what he was. Mend your roof with it.'
- I don't have a roof. I've been thinking about it, though. What a person would do with a roof.
?e
+ You were snoring again.
- I don't snore.
+ The shutters were moving.
- That's the wind. I had words with it.
?m
+ You were snoring again.
- Nessa says it's in tune now.
+ With what?
- With her. I didn't ask for that. She just joined in.
?l
+ You didn't snore last night.
- No.
+ I couldn't sleep. I kept waiting for it.
- ... I'll see what I can do.
!dead I dug it deep. The ground was like iron. I didn't stop till it was right.
!won That's that. Anyone eating that crust?
!taken Give me a hammer and tell me which wall.
!back Hm. You owe me a day's digging. Good. Glad you're back to do it.
!captive I've been locked in worse by better. I told them where the warm wall is.
!exec I don't care what they did. You don't tie a man first.
!wolves I threw a rock. It threw me a look. We understand each other.
!bear Big lad. I moved over. He moved over. Nobody has to know who moved first.
!storm I've had worse in the face for a shilling a day.
!hungry I can go four days. After that I'm no company. I'm not much company now.
!plenty Pass that. No, the whole thing. I'll pass it on when I'm done with it.
!build Good and heavy. If it falls down, I want it to be somebody's fault.
!place Good stone, that. Somebody split that by hand with wet wedges. Took them a year. You don't see it now.
!war Good. I was getting tired of being polite.
!truce I'll keep to it. If one of them ticks, though, I'll hear it.
!half Halfway through a rock's the hard bit. It's stopped being afraid of you and it hasn't cracked yet.
!last My hands don't split in spring. That's all I want. One month with no blood in the bread.
!sad You want to break something? I've got a whole pile. It helps. Bring your own hammer.

@b2 The last verse
=1
- 'Oh, the drums went down to the water's side, and the colours went after them...'
+ And then what?
- And then there's another bit! With a horse! I always lose it just there.
+ {laugh}
=2
- Ask me for any marching song. Any at all. I know the first three verses of a hundred and six.
+ {ask}
- Never the ends. It's a sort of curse. I'm like a book somebody's sat on.
=3
- My father taught me. He was a drummer. He'd be home two days, and he'd teach me one verse a night.
+ {go}
- He'd say, 'That's for now. You'll have the rest next leave.'
+ {quiet}
=4
- You've worked it out, haven't you. Everyone does. They go all soft round the eyes.
+ I'm sorry.
- Don't be! I've got a hundred and six songs nobody's finished. Do you know how rich that is?
=5
- An old man in a market sang me the end of one, last year. The real end.
+ And?
- They all drown.
+ {laugh}
- I like mine better. In mine they've only got as far as the river, and it's a nice evening.
=6
- I've been working on something. Don't laugh. It's an end. It's my own.
+ Go on, then.
- 'And the drums came home by the long way round, with the snow on every one, and there was a light on the high, high ground, and a door, and the marching's done.'
+ {quiet}
- It scans, doesn't it? I think he'd have liked the door.
?e
+ Do you ever stop humming?
- When I'm asleep. Or so I'm told. By people who don't sound sure.
+ It's the same tune every time.
- It's the same bit of the same tune every time. I'm trying to get up some speed for the next part.
?m
+ What rhymes with Halvard?
- Nothing! I've tried for weeks! It's like throwing eggs at a wall.
+ 'Pulled hard.'
- ... Oh, that's going in. He's going to hate it.
?l
+ Sing us the one about all of us.
- It isn't done! I've got everybody up the crag and through the gate, and there's a goat I can't account for.
+ How does it end?
- Ask me in the spring. For once I actually want to find out.
!dead I left a gap in the song where they came in. I'm not filling it. You just have to hear it.
!won We were terribly brave and nobody saw but me, so I'm afraid it's going to have extra dragons in it.
!taken I sang out of the window till my voice went. I thought, if the wind's right.
!back You're here! I'd just written you a very sad verse! I'm so glad it's wasted!
!captive They knew the fourth verse of 'The Miller's Grey'. The fourth! They're staying as long as they like.
!exec There isn't a tune for it. I'm not going to look for one.
!wolves That one on the left's a fifth below the others. It's really very good. I'm terrified.
!bear I sang at it. It sat down! It sat down and listened! Then Halvard joined in and it left.
!storm It's in six-eight tonight. Listen. Boom-da-da, boom-da-da. You could dance to it, if you had to.
!hungry I'm doing 'The Seven Dinners' quietly to myself. I've got as far as the pie. I'm staying there.
!plenty I'm so full I could only manage a hymn.
!build I did a hammering song! You sped up, did you notice? You all sped up on the chorus!
!place It echoes in there. I sang one note and it came back as a chord. I don't know who the other two were.
!war Then I'll carry the colours. I'll be the one everybody can see. That's rather the point of me.
!truce Oh, good. I've got a hundred and six war songs and I'm so tired of every one.
!half We've done the slow movement. It picks up now. It always picks up.
!last Listen! Dripping! It's on the beat! The whole roof's on the beat!
!sad Hum something. It doesn't matter what. I'll come in underneath.

@b3 Four minutes
=1
+ Is it true you fell through the ice?
- When I was seven. I was under for four minutes.
+ {ask}
- There's a king down there. He's a pike. He was very civil.
=2
+ Tell me about the lake again.
- It's warm down there. You wouldn't think it. There's a light, and it's coming from below.
+ Last time you said there was a pike.
- He was holding the light. Do keep up.
=3
- People tap on it, you know. When you're underneath. They tap, to find you. It sounds like rain.
+ That one's true, isn't it.
- Oh, they're all true. I just change what they're about.
=4
- I went out on it because I was told not to.
+ {go}
- That's a lie. I went out because somebody else had gone out first. I went to fetch her.
+ {quiet}
=5
- Ingrid. We were the same age. I was eleven minutes older and I never let her forget it.
+ {sad}
- It wasn't dark. She had hold of my hand. Then she put her other hand flat on my foot, and she pushed.
=6
- They pulled one out. They asked which one I was. I had to think.
+ {quiet}
- I've not been cold since. I like to think I've got hers as well. Two people's warmth, and only the one coat.
+ Is that a true one?
- That's the one I've been walking round. Thank you for waiting.
?e
+ Aren't you cold like that?
- No. Are you? How odd for you.
+ It's freezing in here.
- Is it? I thought that was just the company.
?m
+ What do you do out there all day on the ice?
- I listen. It says things. Mostly it says 'crack'.
+ And that doesn't frighten you?
- It's the only thing I know that always warns you first. I wish people did.
?l
+ Come and sit in. There's room.
- I don't need the fire.
+ I know you don't.
- ... Oh. I see. All right. Budge up, then.
!dead It's quicker than you'd think, and it isn't cold. I'd tell you if it was. I'd tell you that one straight.
!won Did you see their faces when I came up out of the drift? Worth every hour of it.
!taken I'll go and stand outside their window at midnight. I shan't do anything. I'll just stand there.
!back You look dreadful. Sit by me. No, I'm not being nice. You're blocking the light.
!captive I told them the crag's haunted. I didn't say by whom. I just looked down at my feet.
!exec I didn't close my eyes. I've found if you close them, it goes on.
!wolves They won't cross black ice. Clever things. If you're ever chased, ask yourself what a wolf would do.
!bear I left it a fish. Everybody deserves a neighbour.
!storm This is lovely. Open the shutter. No? You're all such hothouse flowers.
!hungry There's fish under all that, asleep. I know roughly where they live. I'll go and knock.
!plenty Somebody's eaten my share. It was me. I'm just enjoying the scandal.
!build It creaks at night on the left. I haven't told anyone. I'm waiting for someone to say 'ghost'.
!place I've been there before, I think. Or she has. We used to share dreams.
!war How exciting. Do let me choose the ground. I'd like it wet.
!truce I'll be good. I'll be so good that they'll worry.
!half The lake's as thick as it'll ever be. From tonight it only gets thinner. I thought somebody ought to say it.
!last It's singing, the ice. It does that before it goes. Come down tomorrow. I'll hold your hand. I'm good at it.
!sad Do you want a true one or a kind one? ... Sit down. I'll do you both.

@b4 Knots
=1
+ What's the string for?
- It's a cord. There's a knot for every secret I've been told.
+ {doubt}
- Forty-seven. You put one in it yourself, on the second night. You'd had wine.
=2
+ Would you ever tell one?
- No.
+ Not even a small one?
- They're all the same size of knot.
=3
- When you set a bone, people talk. It's the pain. It has to go out by some door.
+ {ask}
- I've been told where money is buried. I've been told who a child's father is. I say, 'Hold still.'
=4
- There's one near the end that's mine.
+ {go}
- I read ice. I was the one they asked. I used to put a flag out: red for no, white for yes.
+ {quiet}
=5
- There was a winter when I put the white flag out. I said, 'It will hold till noon.'
+ {quiet}
- It was ten minutes past.
=6
- I have never told her. She tells it as a joke, with a pike in it. I sit there and I hold my cord.
+ You should tell her.
- I did. Last night.
+ {ask}
- She said, 'I know. I saw the flag.' She undid the knot herself. Her hands were very warm.
?e
+ Can I tell you something?
- Is it a bone, or a secret?
+ A secret.
- Then give me your hand and look over there. It's easier if you're looking over there.
?m
+ How many knots now?
- Fifty-two. It's been a busy winter.
+ Doesn't it get heavy?
- It's a piece of string. It only gets shorter.
?l
+ Your string's got longer.
- Yes. I've been undoing the ones that don't matter now.
+ Were there many?
- Nearly all of them. That surprised me.
!dead They told me something, in the autumn. I'll take it off the string tonight. It belongs to them again.
!won Six bones, two of them ours. Stop laughing and hold the lamp.
!taken They know things about all of us. They won't tell. I looked at them when they went, and I knew.
!back You needn't say what happened. Nobody will ask you. I've seen to that.
!captive They talk in their sleep. I sit where I can wake them before it gets to the names.
!exec I've tied a knot for what I saw their face do. I'll carry that one. It isn't yours.
!wolves They've crossed the river. Then it will bear a man, on the north side, until about ten.
!bear It has an old break in the near foreleg. It healed badly. I would be in a temper, too.
!storm The joints know before the shutters do. Everybody over thirty sat down at noon.
!hungry I know who has been taking bread. I also know who they've been giving it to. Leave it.
!plenty Eat slowly. The body doesn't trust good news straight away.
!build I set two fingers and a pride.
!place Something was hidden there on purpose. You can tell. The dust is too even.
!war Then listen. The lake road holds until noon. Not after. Write it down. Not after.
!truce I know a reason they'll keep it. No. I can't.
!half Seventeen inches at the weir. That's as deep as it goes. It's all downhill to the water now.
!last There's a dark ring round every stone on the lake. Nobody goes out on it now. Nobody. Look at me. Nobody.
!sad You've been carrying that since Tuesday. Hold out your hand. Look over there.

@b5 Few words
=1
+ You don't say much.
- No.
+ Is there a reason?
- Yes.
=2
- I used to talk.
+ {doubt}
- I was known for it. They'd send for me before a battle. I could make a wet field sound like glory.
=3
- There was a hill. Forty men. I spoke for a quarter of an hour. I was very good that day.
+ {go}
- They cheered. They went up it singing.
+ {quiet}
=4
- Nine came down.
+ {sad}
- One of them thanked me. For the speech.
=5
- So I pay for them now. Words. I ask what each one costs, and who's going to be sent the bill.
+ That's a hard way to live.
- It's a cheap one. That's rather the point.
=6^
- I should like to say something.
+ {quiet}
- When we came up the crag I thought I'd been given six people to lose. I've learned how each of you walks on the stairs. I know who's coming before the door opens, and I'm glad, every time. That's all. That was a great many words.
+ Forty or so.
- Yes. I thought I'd get some of them back.
?e
+ Are we going to be all right?
- I don't know.
+ You could just say yes.
- I could. That's how it starts.
?m
+ Will you say something to them? They're low.
- What would you like me to say?
+ Something true.
- ... Then give me till supper. Those take longer.
?l
+ Are we going to be all right?
- Yes.
+ You said you'd never just say that.
- I'm not just saying it. I checked.
!dead I knew their step on the stair. That is all I'm able to say tonight.
!won Good. Eat.
!taken We will go and get them. I don't say that sort of thing.
!back I heard you on the stairs.
!captive They'll be fed first. It's cheaper than being hated.
!exec I gave the word. It was one word. It cost more than the hill.
!wolves Bar the lower door. That's all. There's nothing to say to wolves.
!bear It has the right of way.
!storm Hm. Loud.
!hungry I shall eat last. Don't argue. It isn't a speech.
!plenty More.
!build It's good work. I don't say so to be kind.
!place Someone kept their word there a long time ago. One can tell. Things were put away.
!war I'm not going to make a speech. Know where your boots are.
!truce I've given my word on it. You know what that costs me. Keep it for me.
!half You've done well. All of you. I'd been saving that.
!last I have thought of something to say when the gate opens. I'm not going to tell you. You'd make me say it early.
!sad ... I'm here. That's two words. They're good ones.

@p0 Telling the bees
=1^
+ Were you talking to the hives again?
- You've got to tell them things. Births, deaths, who's fallen out. It's only manners.
+ {doubt}
- If you don't, they take offence. And there's forty thousand of them.
=2
- My gran taught me. You knock three times with the door key. Then you say it plainly. They can't abide a fib.
+ What do they say?
- They hum. But there's humming and there's humming.
=3
- I had eleven hives once, on a south slope, all clover. And Mattias. He built the stands. He was frightened to death of them.
+ {laugh}
- He'd do it at night, by lantern, in my gran's veil. Never let on. I thought I was just lucky in my carpentry.
=4
- Then he was ill. And then he wasn't.
+ {sad}
- I couldn't do it. I stood there with the key in my hand. I went in and shut the door. I didn't tell them.
=5
- They knew, of course. In three days they were gone. Eleven hives. Not a one left.
+ {quiet}
- I'd told them everything for twenty years, and I'd kept back the one thing.
- So I followed them. What else was I going to do? I followed them right up here.
=6^
- I went out just now. I knocked three times. I'd borrowed the key off Marguerite.
+ {ask}
- I told them about him. Six years late. I told them he was frightened of them, and he built the stands anyhow.
- And then I told them all your names. So you're on the books now. You belong to forty thousand people. Mind how you go.
?e^
+ Are they alive in there? In this?
- Put your ear to it. Go on. They won't mind.
+ ... Oh.
- They're all holding each other. They take turns on the outside. That's all winter is, for them.
?m^
+ What did you tell them today?
- I said we were short of wood and Ilse had cheated at cards.
+ How did they take it?
- They'd guessed about the cards.
?l^
+ When will they fly?
- First day it's warm enough to sit out without your hat. They come out and go straight round the corner to the privy. All of them. They've been holding on since the autumn.
+ That's not very poetic.
- It's the most poetic thing I've ever seen. You wait.
!dead I've told the bees. I did it properly. I said the whole name.
!won I didn't tell them who hit who. I said you'd all come home. They only want the one bit of news, really.
!taken I've told them it's not for good. I hope I've not told them a fib.
!back I must go and tell the ladies! No, sit, sit, eat. I'll run out in my socks.
!captive I asked if they'd a message for home. You can put anything on a bee. It just takes a while.
!exec I couldn't tell them. I stood there again with the key. Somebody will have to come with me.
!wolves They won't bother the hives. It's the bear I'd want a word with.
!bear He's had one of the skeps. I put my hand in after, and they were all still holding on. I had a bit of a cry. I'm all right.
!storm I went round and tied their roofs down. I said, 'It's only weather, ladies.' I was mostly saying it to me.
!hungry There's honey. No. There's some honey. It's theirs, is the thing. I'll ask them.
!plenty That's real clover, that. You can taste the day it was. South wind. A Thursday.
!build Mattias would have found something wrong with the joints. Then he'd have come back in the night and put it right.
!place There was wild comb in the wall, did you see? Old as old. They've been there all along, minding everyone's business.
!war I'll have to tell them that. They'll go quiet. I hate it when they go quiet.
!truce I told them that one straight off! I didn't even stop to knock!
!half The queen's started laying. In the dark, in the cold, with nothing to go on. She just thinks it's time.
!last There was one on the step this morning. Just the one. She had a look round. She's gone back in to tell the others.
!sad You could tell the bees. No, I'm serious. They're very good. They never give you advice.

@p1 The other boot
=1
+ Where did you lose the boot?
- I won the other fellow's. Then I lost mine. It was a complicated evening.
+ {doubt}
- There was a goose involved.
=2
+ It was a dog, you told Bastian.
- It was a dog that had been trained by a goose.
+ Ilse.
- It was a very sad childhood for the dog.
=3
+ So. The boot.
- I left it with a ferryman. He wanted two pennies. I had one penny and very good leather.
+ {laugh}
- He's probably still got it. He's probably still looking for a man with one foot.
=4
- All right. I'll tell you a bit of it. I left the lowlands in the rain, at night, in a hurry.
+ {ask}
- There was a house. It had a very good lock on it. On the outside.
+ {quiet}
=5
- He used to count the boots by the door. Every morning, before he turned the key. Two boots, she's in.
+ {sad}
- So I left him one, where he'd see the toe of it. It bought me till noon.
=6
- I walked thirty miles in a boot and a sack. I've never told it straight. It's better with a goose.
+ It's good straight.
- ... Look at these. Bastian made them. Left them on my bed. Never said a word. Two of them.
+ {quiet}
- I haven't put them by the door. I sleep with them on. But I did take one off last night, just to see.
?e
+ Did you get anything today?
- I got very close to a deer. It got very far from me.
+ So, no.
- We parted on good terms.
?m
+ You never sit with your back to the door.
- Don't I?
+ I'll sit there, if you want. I'll watch it.
- ... Go on, then. If a goose comes in, shout.
?l
+ You've got your back to the door.
- Have I?
+ All evening.
- Well. Somebody's sitting there, aren't they. I'd forgotten it was a door.
!dead I went over the ground. They stood where they were needed. I read it in the snow, and I can tell you nobody ran.
!won One arrow. I'd like it back, if anyone sees it. It's got a bit of my hair on it for luck.
!taken Show me the lock. I don't care what's guarding it. I want to see what sort of a lock it is.
!back I left the side gate off the latch every night. Don't tell Bastian. He thinks it's the wind.
!captive I took the bar off the outside of that door. I don't care. Put a guard on it if you like. Not a bar.
!exec I was looking at their boots.
!wolves There's a grey bitch with half an ear. She's brought them three nights running to the same place. She's teaching the young ones where we are.
!bear I could have had him. Then he'd have had me. It seemed a lot of trouble for one rug.
!storm Nobody's following anybody in this. I sleep like a baby in a blizzard.
!hungry I'll get something. I'm not saying what. If it's got a collar on, ask no questions.
!plenty That's my deer. I know that shoulder. It nearly got away from me twice, and I respect it, and pass the salt.
!build Where's the back way out? ... No, it's fine. I like it. I just like to know where the back way out is.
!place There's tracks go in there and none come out. Then I found the other door. I do love another door.
!war Then I'm going up a tree. Send somebody up with supper.
!truce It's a door that isn't locked. I'll take it.
!half Two hides, nine hares and somebody's glove. I've had worse half-winters. I've had much worse whole ones.
!last The hares are going brown at the edges. They look so embarrassed. It'll be mud by the weekend.
!sad You want to know what works? Go somewhere you can see a long way. Sit there till you're bored. Bored's nearly well.

@p2 Down
=1^
+ You built all this, and you don't like being up here?
- I didn't say I don't like it.
+ You've got hold of the rail.
- I have always got hold of the rail.
=2^
- You don't look down. You look at the knot. You tie the knot, and then you look at the next knot.
+ {ask}
- I've built a whole village that way. I've never seen it from above. I'm told it's pretty.
=3
- We were building a granary. I was up top. Simeon was up top with me.
+ {go}
- He used to walk about like it was the ground. He'd eat his lunch with his feet over the edge.
+ {quiet}
=4
- It was a good rope. I'd tied it myself. I'd have bet my life on it.
+ And?
- That's the thing about a bet like that. You don't always get to choose whose.
+ {sad}
=5
- I've been over that knot. I've tied it nine thousand times since. It's a good knot.
+ Then it wasn't the knot.
- No. It was a wet morning. He slipped, and he'd undone it to reach the salt.
- He'd undone it to reach the salt. I've known that for eleven years, and I still check yours twice.
=6^
- I looked down tonight.
+ {quiet}
- From the top. I got hold of the rail and I looked. You'd all got your lamps lit. You were all going about.
+ What was it like?
- It looked like the sky does. I'd only ever seen that from underneath. ... I'll be down in a minute. I just want another look.
?e
+ Is that rope all right?
- I'd put my weight on it.
+ But would you?
- ... I'll put a second one on.
?m^
+ Come out on the bridge. It's a lovely night.
- I can see it's lovely from here.
+ Just to the first post.
- ... To the first post. And then I'm going to say it was lovely, and come in.
?l^
+ You walked all the way across. I saw you.
- I'd left my hammer on the other side.
+ Your hammer's in your belt.
- Then I've got two hammers.
!dead I tested every rope this morning. It wasn't a rope. I tested them all anyway.
!won Everybody's down who should be down. Everybody's up who should be up. That will do me.
!taken I've put a line down the back of the wall, where the shadow is. In case they get out. In case they need something to get hold of.
!back Mind the step. No, there's nothing wrong with it. I just wanted to say 'mind the step' to you.
!captive I built the pen. I made it so that if you leaned on the third board it would give. I haven't mentioned it to anyone. I'm mentioning it to you.
!exec I tied that. They asked me for a good knot. I don't want to be asked again.
!wolves That's one thing about being up a tree.
!bear They climb, you know. I'd rather not have learned that this week.
!storm It's meant to sway. If it didn't sway, it would snap. I tell myself that. I'm telling you as well.
!hungry I'll have half. I weigh more than I should for that east platform in any case.
!plenty That's a good solid supper. You could stand on that.
!build I've jumped on every board of it. I waited till you'd all gone in, because of the noise I make.
!place There was a stair there going nowhere. Forty feet of it, still sound. I'd like to shake that man's hand.
!war Then the ladders come up at night. All of them. I'll do it. I'll be the last one on.
!truce It's a rope. We've got one end and they've got the other. Nobody jerk it.
!half You get to a place on a ladder where up's the same as down. You just keep on. One hand. One hand.
!last The rope's gone soft. It's the damp. I never thought I'd be pleased about soft rope.
!sad I've got hold of you. I don't mean that as a manner of speaking. Give me your hand.

@p3 Two maps
=1
- Look at this! I drew this valley when I was twelve. From memory. And this one, when I was thirty. From memory!
+ They're different.
- They're completely different! Isn't it wonderful?
=2
+ Which one's right?
- Both. I've walked them. That hill's on this one and it's not on that one, and I've had lunch on it.
+ {doubt}
- I had a very good pear.
=3
- There's a village on the first one. Look. I drew the chimneys. I drew the washing.
+ I've never seen a village there.
- No. Nor have I, since.
+ {quiet}
=4
- My mother told me about it. I thought I'd been there. I could have sworn I'd been there.
+ {ask}
- She'd told it so well I'd remembered it. Forty houses, and I'd put every one of them in the right place, and I was born the year after the slide.
=5
- So one's a map of where I've been and one's a map of what she missed. I can't tell you which is better. I've been lost with both.
+ {sad}
- Oh, don't be! How many people have been given a whole village?
=6
- I've started a third. I want everybody's hands on it. Come on. Where did you drop your knife that time?
+ There, about.
- 'There, about.' Lovely. Halfway up's where Ilse didn't get the deer. That's where Bastian looked down.
+ You've not put north on it.
- I put the fire on it first, look. Everything else is just how far you are from that.
?e
+ Where are we, exactly?
- Here! Exactly here! Well, within about a mile. Give or take a hill.
+ That's not very exact.
- You'd be amazed how often it does.
?m
+ That bit's blank.
- That's my favourite bit. I go to sleep thinking about that bit.
+ What if there's nothing there?
- Then I shall write 'nothing' on it, in my best hand, and I'll have been the first person to know.
?l
+ There's no blank left.
- I know. It's dreadful. I keep looking at it.
+ You could rub some out.
- ... I could go over the pass and look at the other side. But I'd want to come back and tell somebody. That's a new problem. I've never had that problem before.
!dead I've put a small mark where it was. I won't say what it means on the key. We'll know.
!won I've marked it. 'Here we didn't run.' It's a very little hill. It looked bigger.
!taken I know four ways in. One of them's a bit imaginary, but three of them are very good.
!back You came by the ridge! You did, you've got ridge on your boots! What's it like up there?
!captive I showed them the map. They put their finger on a place and didn't say anything. I've drawn it in better since.
!exec I haven't marked that. I'm not going to. It can just be yard.
!wolves They've got a map, too. They go along marking all the corners. It's exactly what I do, only wetter.
!bear There was a cave there! I had it down as 'dark bush'. I've never been so pleased to be wrong and running.
!storm Tomorrow it'll all be a different shape! I shall have to start again! Oh, I can't wait!
!hungry I had 'berries' written here, here and here. I'm sorry. I think some of those were just hopeful.
!plenty I've drawn the table. It's the only thing in the valley that's exactly to scale.
!build Now I've got to redraw the whole middle! Look! Look what you've done!
!place It was on my mother's map. It wasn't on mine. I put my hand on the wall, and I said, 'All right. You win that one.'
!war I hate drawing those lines. The ground doesn't have them. I've looked and looked.
!truce I can rub that line out! I've been so good and not rubbed it out!
!half We're in the fold. Right in the crease of the map. Everything's the same distance from here.
!last The river's back! There's a whole river under there, moving about, just as if it had never been away!
!sad You're not lost. You're just not somewhere you've got a name for yet. We could name it. I've got a pencil.

@p4 Not a prayer
=1
+ Was that a prayer?
- No.
+ You had your eyes shut.
- I was resting them.
=2
+ You lit a candle.
- It was dark.
+ It was noon, Teodor.
- It was dark where I was standing.
=3
- I had a parish. A slate roof and three bells. I was considered to have a good voice for it.
+ Why did you leave?
- One winter it was the coughing sickness. Thirty-one, in nine days.
+ {quiet}
=4
- There are words you say. They're good words. By the fourth day I could do it without listening.
+ {go}
- I said the same ones over a thief and a baby. And nobody noticed. And I hadn't, either.
+ {sad}
=5
- So I folded the thing up and I put the key under the mat. I thought, if I've nothing to say, I can at least hold the lamp for somebody who can sew.
+ And that's when you took up mending.
- I learned it on a coat. Then a dog. I've a good steady hand. It turned out it had never been my voice at all.
=6
- They asked me to say something today. I said I don't do that.
+ I know. I heard you say it.
- I just said their name. And then I said what they were like with their boots off. And what they always burned at breakfast. I went on for some time.
+ {quiet}
- It wasn't a prayer. I want to be quite clear. ... But I was listening.
?e
+ Do you think there's anything up there?
- Weather.
+ I meant...
- I know what you meant. Hold the end of this bandage.
?m
+ Do you ever miss it?
- The bells. You pull on a rope, and three valleys know what time it is.
+ Nothing else?
- The quiet after. Just before anyone coughs. I miss that very much.
?l
+ Is there anything up there, do you think?
- I've stopped asking.
+ Why?
- I kept noticing who was down here asking me.
!dead I'll sit up with them. You needn't come. ... You can come. Bring the lamp.
!won There's a hush after. It's the same one. I didn't expect that.
!taken I say their name last thing. Out loud. It isn't anything. It's so I don't forget how it goes.
!back I'd lit a candle in the... It was dark. I wanted to see. Never mind why I'd lit it. You're back.
!captive I asked them their whole name. Nobody had. It took them a moment to remember it was theirs.
!exec Somebody should have said something. I was standing there. I had a good voice for it once.
!wolves 'The young lions roar after their prey.' That isn't me being devout. It's just very well put.
!bear I took my hat off to it. Old habits. It was plainly in charge of something.
!storm People used to come in, on nights like this. They said it was the roof. It's a good reason. I never questioned it.
!hungry I've known a loaf go round thirty people. No, there wasn't a miracle. They just each took a very small piece and looked at the next one.
!plenty I'm not going to say grace. I'm going to look at it for a moment before I start. You can look at it with me, if you like.
!build I've been asked if I'd bless it. I've checked the hinges.
!place It was a chapel, once, wasn't it. I didn't say anything. I just walked on the side of my feet.
!war I used to pray for both sides. It doesn't make you popular. I roll bandages for both, now. That doesn't either.
!truce Say it again. 'Peace.' It's a good word. One says it so often in my old trade that it wears quite flat.
!half It would be the candle feast about now. I happen to have some candles. It's a coincidence. Take one.
!last I found the key. The church key. It was in the lining of my coat. I'd have sworn I left it under the mat.
!sad I shan't tell you it's for a reason. I'll just stay here a while. That was always the better part of the job.

@p5 The price
=1
- I once bought a ship with a goat.
+ {doubt}
- It was a very good goat, and it was a very bad ship. We were both robbed. I've never enjoyed a morning so much.
=2
- The trick is, you laugh first. Then they don't know what they've said that's funny. They start taking things off the price to find out.
+ {laugh}
- There! You see? You'd have given me the hat.
=3
- I had a brother in the business. Kofi. He did the sums and I did the talking. Best pair on the whole coast.
+ {ask}
- He'd stand behind me and tap his foot. Once for go on. Twice for get out of there, Marguerite.
=4
- There was a deal. A big one. He tapped twice.
+ {go}
- I heard him. I laughed, and I shook the man's hand.
+ {quiet}
=5
- It cost the ship. It cost the house. And then they said they'd take the debt in years, and there were two of us to choose from.
+ {sad}
- He'd gone and signed before I woke up. He'd done the sums, you see. He always did the sums.
- Nine years. He's got two to go. I'm up here because there's supposed to be old silver in these hills.
=6
- I gave something away today.
+ {doubt}
- For nothing! A good fur! She was cold, and I just handed it over. I didn't even laugh first.
+ How did it feel?
- Terrible! Wonderful! I've been cross about it all evening. Kofi would've been stamping both feet.
- ... I found the silver, by the way. It's enough. I counted it like he does. I'll have him out by midsummer.
?e
+ How do you get everyone to like you?
- I don't. I get them to want something. It looks exactly the same from the front.
+ What do you want?
- Ha! Very good. You're learning. Two furs.
?m
+ What's my hat worth?
- To you? Everything. It's snowing. To me? I've got a hat.
+ So, nothing.
- So keep it on your head, sweetheart. That's the whole of business. I've just saved you ten years.
?l
+ What would you take for all this? The whole place.
- The platforms, the bees, the lot?
+ Name a price.
- ... Ha. No. Listen to me. No! I didn't even think about it. I'm finished. I'm ruined. I've got something I wouldn't sell.
!dead They never once let me win at dice. I'd have paid good money to lose to them again tonight.
!won Well, that was very expensive. Whose idea was that? ... It was mine. Don't you dare let me have another one.
!taken Everyone's got a price. I'm going to find out theirs, and I'm going to pay it, and I'm not even going to argue.
!back Ha! There you are! Do you know what I nearly paid for you? You're the best bargain I never had to make!
!captive They'll be worth more to us happy. ... Oh, all right, I just don't like to see it. Take them some soup.
!exec I can always see the other side of a deal. There's no other side to that. I looked.
!wolves You can't bargain with them. They've only got the one thing they want. I've known bankers like it.
!bear I offered it a ham. It took the ham. I'd call that a very successful meeting.
!storm Six weeks ago I'd have sold you this storm. 'Bracing', I'd have called it.
!hungry I'm going over there to get us some food. Don't ask what it'll cost. If I come back without my earrings, say nothing.
!plenty Look at it! Nobody say anything. If the neighbours find out, the price goes up.
!build It's worth twice what it cost us. That's not a boast. I could get twice. Don't tempt me.
!place Somebody left all that and never came back for it. You think about that. All that lovely stuff, and something was worth more.
!war War's just bargaining for people who can't add. I'm going to have to be very charming, very fast.
!truce I laughed first. It worked! It always works! I was terrified!
!half We're even. Half out, half in. From tonight on it's all profit.
!last I'm going to have to say goodbye to you all, and I'm not going to be able to laugh first. I've been trying.
!sad What would it take? No, go on. Name it. I'm good for it. ... Oh, sweetheart. That one's free.

@h0+h1
- You've polished that sword twice today.
+ You've counted the onions twice today.
- There's a reason for the onions.
*
- I need somebody to carry sacks.
+ I am a swordsman.
- You're a pair of arms with a scarf on. Two sacks.
+ ... Three. If you'll say I did it with style.
*
- You did carry them with style.
+ Thank you, Maren.
- I counted. It was about a third style.
@h0+h2
- That shelf's not level.
+ No.
- Are you going to fix it?
+ It isn't the shelf. It's the hill.
*
- How many stones in the wall?
+ I've never counted.
- Two thousand and nine.
+ ... Two thousand and ten. There's one inside, for luck.
@h0+h3
- Stop bouncing.
+ I'm not bouncing! I'm warming up!
- You've lost a button. That's four since we came.
+ You're counting my buttons?
- Somebody has to.
*
- Here. Four buttons.
+ Maren! You sewed them on?
- They were untidy.
@h0+h4
- I'm not ill.
+ I didn't say you were. I said 'cough'.
- I coughed because you said it.
+ And beautifully. Lungs like a bull. Any other complaints?
- One. You.
@h0+h5
- We use too much wood.
+ It's a cold house without it.
- I didn't say stop. I said we use too much. I'll cut more.
*
- Go up. I'll sit with the fire.
+ You'd count the logs.
- I'd count the logs and I'd sit with the fire.
@h1+h2
- What do you make of my footwork?
+ You lean.
- I lean? Eleven men found no fault in it.
+ They were looking at the sword. I was looking at the floor.
*
- I've stopped leaning.
+ I saw.
- And?
+ You'd stand up in a wind.
@h1+h3
- How far have you run today?
+ To the well and back! Nine times! For fun!
- I find that very tiring to be near.
*
- Race me, then. To the gate.
+ In those boots?
- One has standards.
+ I'll give you to the count of five. Ten. ... Corwen, I'll go backwards.
@h1+h4
- It is a scratch.
+ It's a scratch with a bone in it.
- I have had worse from a rose bush.
+ Keep going. You're a wonderful patient. Tell me about the rose bush.
@h1+h5
- You never ask what I did before.
+ You never ask who I sat with last night when I couldn't sleep.
- Who?
+ You. You'd come down for water, and you stayed two hours.
- ... It was a very long drink of water.
@h2+h3
- You're quiet today.
+ I'm being quiet to see what it's like! It's awful! How do you do it?
- I listen to the wall.
+ What does it say?
- It says you've stopped.
*
- I have thought about that bridge you asked for.
+ You're building it?
- A small one. So that you'd have something to run across.
@h2+h4
- Hm.
+ Don't you 'hm' me. Does it hurt when you lift that arm?
- Hm.
+ I'll take that as a yes and a rude word.
@h2+h5
- The chimney's sound.
+ You say that every night.
- I check it every night.
+ I know. I like it when you say it.
@h3+h4
- I've got a blister! Look! It's shaped like a duck!
+ It's shaped like somebody who doesn't dry her socks.
- A duck, though.
+ ... It is quite like a duck.
@h3+h5
- Did you ever want to just go? Over the top and off?
+ Once. I got as far as the gate.
- What happened?
+ I'd left a pan on.
- That's either very sad or very nice.
+ I've never decided.
@h4+h5
- You're not sleeping.
+ I'm sitting.
- You're my patient, then. Good. Argue.
+ I'm too tired to argue, Pell.
- ... Then budge up. I'll argue both halves. You just sit there.

@b0+b1
- You mustn't lean on that stone. There's a very rare one on it.
+ It's a stain.
- It's four hundred years old.
+ ... It's a stain with manners. I've moved.
*
- You've stopped scraping your boots on the step.
+ There's a green one on it.
- There is, isn't there.
+ I go round.
@b0+b2
- What's that you're humming?
+ 'The Lichen-Gatherer's Lament'.
- Is there one?
+ There is now. It's very slow. Nothing happens for a thousand years.
@b0+b3
- Did you eat the red berries I set aside?
+ Were they the ones you said would kill me?
- Yes.
+ Then no. But it was lovely watching you wonder.
@b0+b4
- She used to say you can't own a thing you've found.
+ No. You only know where it is.
- That's rather your line of work as well, isn't it.
+ Yes. It is.
@b0+b5
- I thought you'd like this. It's reindeer moss.
+ Thank you.
- It does nothing at all. It's only soft.
+ ... I'll keep it.
@b1+b2
- You put me in a song.
+ You weren't meant to hear it!
- 'Halvard, Halvard, pulled the cart hard.'
+ Do you hate it?
- There's no ending.
+ You can't blame me for that!
*
- I thought of an ending. For the cart one.
+ You did?
- He gets there.
+ ... Halvard. That's perfect.
@b1+b3
- Somebody put a fish in my bed.
+ How strange.
- It was wearing my hat.
+ Then it was probably looking for you.
*
- I put the fish in your bed.
+ I know. I ate it.
- You were supposed to scream.
+ It was a very good fish.
@b1+b4
- I didn't tell anyone what I said when you did my shoulder.
+ No. Nor did I.
- I was shouting, though.
+ You were shouting a name. I tied it on. It's safe.
@b1+b5
- You want a wall broken, you ask me. You don't look at the wall and sigh.
+ Hm.
- That's the sigh.
+ ... Halvard. Please break that wall.
- There. Was that so dear?
@b2+b3
- Sing the one about the lake.
+ I don't know one about a lake.
- Good. Don't learn it.
*
- I wrote you one about a pike. A king. With a lantern.
+ ... Did you?
- It's got a happy ending. I made sure.
+ Sing it quietly. Just so I can hear it.
@b2+b4
- Do you know any songs, Yeva?
+ I know what forty people sing when they think they're dying.
- ... What do they sing?
+ Nursery rhymes. Every one of them.
@b2+b5
- Give us a speech, Captain!
+ No.
- A short one!
+ That was it.
@b3+b4
- You always look at the lake before you look at me.
+ Do I?
- Every morning. Lake, then me. As if you were checking I'd got out.
+ ... Pass me that splint, would you.
*
- You looked at me first today.
+ Did I?
- You did. The lake must be terribly hurt.
@b3+b5
- I bet I can make you laugh.
+ No.
- I'll say one word.
+ You may try.
- Pike.
+ ... Hm.
- That was one! That was a laugh! Everyone heard it!
@b4+b5
- You've told me nothing, you know. In all these weeks. Everybody tells me something.
+ I know.
- I don't mind it. I only wanted to say that I'd noticed.
+ ... I don't like the dark. There.
- Thank you. I'll sit on that side.

@p0+p1
- The ladies say you cheat at cards.
+ The ladies have forty thousand witnesses and I've got a sleeve. It's hardly fair.
*
- I've saved you the bit of comb with the wax in.
+ Why?
- You chew it when you're thinking. You've been thinking all day.
+ ... Do they tell you that as well?
- No. That one's just me.
@p0+p2
- Would you look at the hive stands? They've started to lean.
+ I did them this morning.
- I didn't see you!
+ No. I waited till they were asleep.
- ... You're frightened of them.
+ I'm only mentioning that I did them.
@p0+p3
- Bees do a dance, you know. To say where things are.
+ They draw MAPS? With their BOTTOMS?
- I thought I'd told you that.
+ You had not told me that! I've been doing it with a pencil like a fool!
@p0+p4
- I tell the bees and you tell the ceiling. We're much of a muchness.
+ I don't tell the ceiling anything.
- No. But you do look up as if it owed you a letter.
@p0+p5
- They won't be sold, Marguerite.
+ I only asked what they'd fetch.
- They heard you.
+ ... Tell them it was a joke.
- You tell them. They'll know if it's me fibbing.
@p1+p2
- You've put a second lock on that shed.
+ It's a wet shed. The door blows.
- Is it on the inside?
+ ... I'll move it to the inside.
*
- Somebody left something on my bed.
+ Did they.
- They fit.
+ I went by the one you had. I turned it round.
- ... It's a good knot, on the laces.
+ It's the one I always do.
@p1+p3
- You went right past me today.
+ I did not! Where?
- By the split birch. I could have touched your hat.
+ I'll put you on the map! 'Ilse, probably.'
@p1+p4
- Hear a confession, Father?
+ I'm not a father. I'm not hearing it.
- It's got a goose in it.
+ ... Go on.
@p1+p5
- I know a trick when I see one.
+ And I know a runaway when I see one. Shall we both say nothing?
- I'd like that in writing.
+ Ha! So would I, sweetheart. So would I.
@p2+p3
- You've drawn the platform too high.
+ I drew it how it feels!
- ... Then it's not high enough.
*
- Is it on the new map? The bridge?
+ In ink!
- And where I was standing?
+ I've put a little hat.
@p2+p4
- Would you come and look at a knot?
+ I'm no judge of knots.
- No. I'd just like somebody to look at it with me.
@p2+p5
- What did you charge them for that timber?
+ Nothing! I swapped it.
- For what?
+ You. For two days. You're building them a shed.
- ... I'd have liked to be asked.
+ I know, my love. That's why I came to tell you with a pie.
@p3+p4
- What did it look like? Your church?
+ It had a slate roof. It leaked over the third pew.
- And round it?
+ ... A yew. A wall with a gap in it, where the children got in. I'd forgotten the gap.
- I'm putting in the gap.
@p3+p5
- What's the furthest place you've ever been?
+ Ha! A little port with orange walls. They sell parrots by the pound.
- I'd give anything to see it!
+ Never say that to me. Never say 'anything'. ... I'll draw it for you. No charge.
@p4+p5
- You laugh in your sleep.
+ Do I? What at?
- I couldn't say. But you stop, and you say 'twice'. You always say 'twice'.
+ ... Do I.
- I only mention it. I'm generally up.
`;

  /* How they get on once they've had some weeks of each other: later exchanges between the same two people. */
  const LATER = String.raw`
@h0+h1
- That's the fourth time you've let me win at draughts.
+ I would never.
- Corwen. I count everything.
+ ... Then you'll know it's five.
@h0+h2
- You've cut a notch in the doorpost for every day.
+ Yes.
- I've kept a tally as well. We're one apart.
+ I put one in for the day before we came. Somebody should.
@h0+h3
- You're early.
+ I'm never early! I'm exactly when I said!
- I had you down for sundown.
+ You had me DOWN? In the BOOK? Maren! I'm in the book!
@h0+h4
- You gave me the big helping.
+ Doctor's orders.
- It was two spoons over.
+ It was three. You're slipping. That's how I know you needed it.
@h0+h5
- What did your mother put in this, that I'm not tasting?
+ Nutmeg. We haven't got any.
- How much?
+ You'd have hated her. She never measured a thing in her life.
@h1+h2
- You might have told me there was ice on that step.
+ I put sand on it.
- When?
+ Before you got up. You like to come down them quickly. It looks well.
@h1+h3
- I ran today. Voluntarily.
+ You did not!
- From the woodpile to the door. There was a wolf.
+ That still counts! Oh, I'm so proud! What was your time?
@h1+h4
- What do I owe you for the stitches?
+ The rest of the story about the rose bush.
- There isn't any more. I fell in it.
+ And who pushed you?
- ... Her name was Rosamund. You really are insufferable.
@h1+h5
- I've brought you some water. Since you're always up.
+ Corwen. That's kind.
- It's mostly ice. I'm afraid I stopped on the stairs to admire the view.
+ Sit down. Have half. We'll wait for it.
@h2+h3
- I've put a rail on the river stones.
+ For me? I never fall!
- No.
+ ... I fell once. You saw that?
- It's a low rail.
@h2+h4
- Thank you. For the arm.
+ He SPEAKS! Does it still hurt?
- No.
+ Would you tell me if it did?
- ... Yes. I would, now.
@h2+h5
- You should have a better chair.
+ I've got a stool.
- I made a chair.
+ When?
- It's under the sacking. I was waiting for you to sit down.
@h3+h4
- If I ran really far, and my heart went really fast, is that love or is it illness?
+ Have you eaten?
- No.
+ Then it's breakfast. Come back if it's still doing it after breakfast.
@h3+h5
- If I went over the top, the very first day, would you keep my bowl out?
+ I'd keep it warm.
- What if I was ages?
+ Then I'd have kept it warm for ages. What else do you think I do?
@h4+h5
- You slept! I looked in, and you were snoring!
+ I've never snored.
- Like a saw. It was beautiful. I stood there and listened to it.
+ ... Did the fire keep in?
- I sat with it myself. I argued with it. It's fine.
@b0+b1
- I told the one on the step about you.
+ You talk to it.
- I said, 'That's Halvard. He goes round.'
+ ... What'd it say?
- Nothing yet. Give it a century.
@b0+b2
- I asked my wife what she'd like sung. When it came to it.
+ What did she say?
- 'Nothing with a chorus.'
+ Oh, I'd have liked her so much.
@b0+b3
+ I've brought you something. It was growing on the underside of the ice.
- Oh, my dear. Do you know what this is?
+ Slime?
- It's number nineteen! You've made an old man very happy!
+ How awful. I was only going to put it in your boot.
@b0+b4
- Did I say anything? When you did my wrist?
+ You told me about a blue.
- Ah. You'll think me foolish.
+ I've been looking for it as well. On my rounds. I didn't like to say.
@b0+b5
- I saw that you'd put it by your bed. The moss.
+ Yes.
- You needn't have.
+ ... It's the softest thing anyone's given me since the hill.
@b1+b2
- You missed out the second verse tonight.
+ I thought you weren't listening!
- I'm not.
+ Halvard. You were tapping your foot.
- It was cold.
@b1+b3
- There's no fish in my bed.
+ No.
- It's been four days.
+ Do you miss it?
- I'm just saying. I looked.
@b1+b4
- That name I shouted. It was one of the boys.
+ I know.
- You said you'd tied it on.
+ Yes. Would you like it back?
- ... No. You keep it. It's quieter over there.
@b1+b5
- Next time you've got something hard to say, give it to me. I'll say it.
+ You would say it too loud.
- They'd hear it, though.
+ ... Yes. All right. Stand next to me, then.
@b2+b3
- What did you really hear down there? Under the ice?
+ Singing.
- Is that true?
+ It is, actually. I've never told anyone. It was something in three.
- ... Hum it to me.
@b2+b4
- Those nursery rhymes that people sing. Would you teach me one?
+ You must know them all.
- I do. But I only just thought. They're the ones that everybody gets to the end of.
+ ... Yes. They always do.
@b2+b5
- I've put your speech in the song.
+ I didn't make one.
- I know! It's one bar of silence! Everybody loves it!
+ ... Hm. Make it two.
@b3+b4
- You've brought the flag in. The red one.
+ There's no need for it. Everyone knows not to go.
- No. But you've brought it in.
+ ... It was getting faded.
- I'd have let you keep it out there, you know. As long as you wanted.
@b3+b5
- Abel. If I were to say something true, would you fall off your chair?
+ I might.
- I like it here.
+ ... Hm.
- Do hold on to something next time.
@b4+b5
- I've left the lamp on your side.
+ I saw.
- I told them that it was for me. That I don't see well.
+ That is the first lie I've ever heard you tell.
- It's a small knot. I don't mind it.
@p0+p1
- You've left the side gate on the latch again.
+ It'll have been the wind.
- The ladies say not.
+ The ladies can keep it to themselves.
- They will. They only told me because they like you.
@p0+p2
- You did the stands in daylight.
+ I was passing.
- They were all out on the front, looking at you.
+ I know. I counted eleven. I didn't run until the door.
@p0+p3
- You've put the hives on the map!
+ Every one! With their names!
- They haven't got names.
+ Well, they have NOW, Jory.
@p0+p4
- I said a few words to the bees, for yours. The thirty-one.
+ ... You told the bees.
- Somebody ought to have. I'd do it by name, if you'd give me the names.
+ I know them all. I could give you them now. If you've the time.
@p0+p5
- Somebody's left a jar of my own honey on my bed with a price on it.
+ How much?
- 'One smile.'
+ That's daylight robbery. I'd have beaten them down.
- I paid it. Don't tell them. I paid it twice.
@p1+p2
- You sat with your back to that drop all evening.
+ You were watching it.
- So I was.
+ That's all it wants. Somebody to watch it.
@p1+p3
- You've got me down in six places on that map.
+ You're very hard to pin down!
- I was only up that one for two minutes.
+ I know! I waved!
- ... You saw me?
@p1+p4
- You never asked me how it ended. The goose.
+ I thought you'd tell me when it had.
- ... I let it out. The night I went. I opened its pen before I opened mine.
+ Then I'd say that you and the goose are square.
@p1+p5
- What would you have got for me? When you first saw me?
+ A pair of boots and a good dinner. You looked half starved.
- And now?
+ Don't be silly, sweetheart. They'd have to throw in the whole hill, and I'd still be robbed.
@p2+p3
- I've been up to the top again.
+ And? And? What's it like?
- There's another valley.
+ BASTIAN! You can't just SAY that! There's another WHAT?
@p2+p4
- I tied one wrong on purpose. To see if I'd know.
+ And did you?
- Straight off. From across the yard. In the dark.
+ Then I think you can stop checking.
- ... I'll just do this last one.
@p2+p5
- When your brother gets out. Where's he going to live?
+ I hadn't got as far as that.
- I've drawn something. It's two floors. No higher.
+ ... How much?
- You could come and talk to me about it with a pie.
@p3+p4
- I've drawn the wall, and the gap, and the yew. What was behind the yew?
+ Nothing. A field. ... A woman used to graze a donkey.
- What was the donkey called?
+ You can't need that for a map.
- I can't draw him if I don't know who he IS!
@p3+p5
- You drew it for me! The port! You've even done the parrots!
+ I've had it in my pocket since I was twenty. I only copied it.
- But it's upside down. The sea's at the top.
+ That's how it looks when you're leaving, sweetheart.
@p4+p5
- You didn't say 'twice' last night.
+ What did I say?
- 'Once.' You said 'once', and then you laughed.
+ ... Once is 'go on', Teodor. Once is 'go on'.
`;

  /* What each of them asks you, once, by the fire. &? the question, &1 an answer | what it does | what happens then, and under it what they say about it to somebody else some nights later. */
  // Six who came out of the Choosing without belonging to any house, told in the same way
  const STRAY = String.raw`
@o0 Three days on the floe
=1
+ What happened to your hand?
- What hand?
+ The one with three fingers on it.
- Oh. That hand. Ice.
=2
- The floe came off the shelf in the night. Me on it, and the net. And a seal.
+ {ask}
- We kept to our own ends.
=3
- Second day the fingers went black. I'd a gutting knife.
+ {sad}
- It's only gutting. You start at the thin end.
=4
+ And the seal?
- Looked at me the whole time. Not unkindly.
- I gave it the fingers. It had been very patient.
+ {quiet}
=5
- Third night we bumped up against the harbour wall. The seal got off first.
+ What did they say, in the village?
- 'Where's the net?'
+ {laugh}
- I went back for the net.
=6
- There's a thing I left out. I could have eaten that seal.
+ Why didn't you?
- It could have had me, and it didn't. You don't forget who sat on the ice with you.
- I've been looking round this fire. That's all. I've just been looking round.
?e
+ Aren't you cold?
- No.
+ You're blue.
- I'm from the north. That's the colour.
?m
+ Aren't you cold?
- A bit.
+ Do you want the blanket?
- I said a bit. I didn't say I was dying.
?l
+ You've got the blanket on.
- It was there.
+ It suits you.
- Say that again and I'll put you through the wall. ... Thanks.
!dead There's a way you coil the rope when a boat comes back light. I did it tonight without thinking.
!won I don't remember the middle of it. I remember the noise stopping.
!taken Give me a rope, a knife and a dark night. I'm not joking. I don't joke.
!back You took your time. Sit. You smell like their soup.
!captive I gave them my gloves. I've only the eight to keep warm.
!exec I've gutted ten thousand fish. That wasn't like that. I thought it might be.
!wolves Let them sing. Seals are worse. Seals sing flat.
!bear We looked at each other. It thought better of it. So did I.
!storm Call that wind? You can still see your own feet.
!hungry I ate a boot, one February. Left one. You want to leave the eyelets.
!plenty I don't trust it. I'm eating it, mind. I just don't trust it.
!build It's straight, it's up, and nobody lost a finger. I'd have noticed.
!place Old places all smell the same. Wet stone and somebody's bad idea.
!war Good. I was getting stiff.
!truce Fine. I'll sharpen things slowly, then.
!half Half. The second half's the one that drowns you.
!last I can smell the sea. It's forty miles off. I can smell it.
!sad You look like a dropped plate. Shove over. No, I'm not talking. I'm just sitting.
!chose {x} hit like a mast coming down. I've still got the ear ringing. I hope it never stops.
!after Eight fingers, and a whole room of people who keep their hands in their pockets when I walk in. Suits me.

@o1 The pie on the sill
=1
+ Is that my ring?
- Is it? So it is. Here. I was only seeing if I still could.
+ {laugh}
- I've got your other one as well.
=2
- I took purses till I was twenty. Then I opened one, and there was a letter in it.
+ What did it say?
- Enough to buy a house with. Paper weighs nothing. I never carried coin again.
=3
- There was a widow on Tallow Street who left her window on the latch. Every month, the same night.
+ {ask}
- With a candle lit, and a purse on the sill. And a plate.
=4
- A plate with a slice of pie on it. I thought it was a trap. I watched that pie for an hour.
+ {go}
- It was just pie.
=5
- The fourth month there was a chair as well. So I sat in it. Down she came in her nightcap, and said, 'You're the only one who visits.'
+ {quiet}
- I never took the purse again. I took the pie.
=6
- When she died there was something for me in the will. She'd never had my name. It said, 'To whoever comes in by the window.'
+ What was it?
- The key to the front door.
+ {sad}
- I've still got it. It's the only thing I own that I didn't steal.
?e
+ What have you got in your pocket?
- Which pocket?
+ That one. In your coat.
- This isn't my coat.
?m
+ What's in your pocket tonight?
- Your spoon.
+ Can I have it back?
- I've polished it. It was a disgrace.
?l
+ Go on, then. What's in your pocket?
- Nothing.
+ Nothing?
- I know. I keep checking. I think I must be ill.
!dead I went through the pockets. Not to take anything. I wanted to know what was in them. A bit of string, and a good button.
!won They never saw me. That's not a boast. I'd rather like one of them to have looked round.
!taken I know eleven ways into a locked house. Give me till Thursday.
!back There you are! I've had your blanket. I'd got quite attached to it. No, take it.
!captive They keep their hand on their left pocket. I haven't said anything. I'm trying to be good.
!exec I've always made a point of leaving before the end. I see now why that was.
!wolves One of them came right up to the wall and looked at me. Professional courtesy, I expect.
!bear I have robbed a magistrate in his bath. I would not go near that animal for money.
!storm Lovely night for it. No footprints by morning. Oh, don't look like that, I'm only saying.
!hungry There's always food in a house. It's just been put somewhere clever. Give me ten minutes.
!plenty I put something BACK in the store today. I didn't know my own hand.
!build It's got two windows and a loose slate. I'm only pointing it out. I've been asked to be useful.
!place They'd hidden it behind the third stone. It's always the third stone.
!war I don't fight wars. I go round behind them, and see what's been left out.
!truce Peace! Everyone relaxes. Everyone puts things down. Oh, I do miss work.
!half I've never stayed in one place this long. I've started having a favourite cup.
!last When it opens I could be three valleys off by dark. I've got as far as thinking it, and then I think about supper.
!sad You've lost something. I'd know that face anywhere, I've caused it often enough. Come here. We'll find it.
!chose {x} said 'please.' Just the once, very quietly. I've stolen a great many things. I can't seem to put that one down.
!after I always knew the way out of a house. I've started standing in it.

@o2 Button
=1
+ Did you really turn the mill?
- Only the one winter. The ox was poorly.
+ {ask}
- His name was Button.
=2
- Eleven years he'd been on that wheel. Same circle. He'd worn a path you could lie down in.
+ And you just took over?
- Well, there's folk want bread. Somebody has to go round.
=3
- You'd be surprised how much you can think about. I thought about soup, mostly.
+ {laugh}
- There's a place on the north side where you see the hill through the door. Once every turn. I used to look forward to that.
=4
- He got better in the spring. The miller said, 'Good. You can put him back in.'
+ And did you?
- I'd been round for five months with his harness on. I knew what it weighed.
=5
- I told the miller he was dead.
+ {laugh}
- I'd got him in the orchard, behind the hedge. He lowed all through dinner. I said it was me.
=6
- He had four summers in that orchard. He still walked in circles. But he'd stop any time he liked, and eat an apple.
+ {quiet}
- I've put one by for him every autumn since. It's a silly thing. It's in my coat. Do you want half?
?e
+ Are you all right on that stool?
- I'm not really on it. I'm sort of near it.
+ It'll hold.
- That's what they said about the last one.
?m
+ Are you all right on that stool?
- Somebody's put a new plank in it.
+ You looked worried.
- Was that you? That's very ... hang on. I've got something in my eye.
?l
+ You're sitting down properly.
- I've stopped listening for it to crack.
+ {laugh}
- I think it's got used to me.
!dead I carried them up. I didn't want anyone else to have the weight.
!won I said sorry to every one of them. I don't think they heard. It was quite loud.
!taken Did they have a coat on? When they went? I keep trying to remember if they had a coat on.
!back I'm not going to squeeze. I'm just going to stand here with my arms out, and you can decide.
!captive They flinch when I stand up. So I've been doing everything sitting down.
!exec I went and stood in the snow a while. I'm all right. Is there any soup?
!wolves They're only hungry. It makes anyone sound like that.
!bear Now that is a big lad. I felt quite small. It was nice.
!storm I've got my back against the door. You all go to sleep. I'm comfy.
!hungry I've had plenty. No, I have. Look, I'm enormous. You have it.
!plenty There's pudding. I'm not crying. It's just there's pudding.
!build I held it up while they did the pegs. That's my favourite sort of job. You just stand there and people are pleased.
!place I bumped my head on something six hundred years old. I said sorry to it.
!war I'd sooner not. But if it's them or the little ones ... if it's them or you lot, then I know which.
!truce Oh, good. Oh, that is good. I'll put my hammer somewhere I'll forget it.
!half I've grown a bit, I think. The door's lower.
!last There'll be lambs. Did you know that? There'll be lambs, over the hill, right now, not knowing anything.
!sad Here. Lean on that. No, on my arm. It's what it's for.
!chose {x} only came up to here on me. I tried to be quick. I've got big hands. I tried to be quick.
!after They gave me the big chair. I sat in it hard, and it broke. I didn't say anything to it.

@o3 Mostly the dogs
=1
- There were three of them. Biscuit, Bishop, and Mrs Pym.
+ Mrs Pym was a dog?
- Mrs Pym was in CHARGE.
=2
- I learnt to walk holding on to Bishop. I learnt to talk from Gran. That's why I swear.
+ {laugh}
- I learnt to bite from Biscuit. Nobody ever asked where I'd learnt that.
=3
- One winter a wolf got into the yard. Everybody ran. Mrs Pym went out and sat down in front of it.
+ {ask}
- So I went out and sat down too. That's what you do, when she sits.
=4
- We all looked at each other for AGES. Then it yawned! It was just tired! It slept in the log store till Tuesday!
+ {doubt}
- Gran put a plate out.
=5
- They don't last very long, dogs. It's the only thing wrong with them.
+ {sad}
- Mrs Pym went last. She did the round of the whole house first, every room. Then she lay down across the door.
=6
- I still sit on the floor, have you noticed? Gran used to say, 'There's a chair, child.'
+ Why do you, then?
- Because that's where everybody WAS.
- You can sit down here too, if you want. Mind the draught, though. That's Biscuit's side.
?e
+ There's a bed up there, you know.
- What if I fall out of it?
+ It's two feet off the ground!
- That's two feet more than here!
?m
+ What are you sniffing at?
- Snow. Tomorrow, after dinner. Also, somebody's been at the honey.
+ ... It wasn't me.
- It was a BIT you.
?l
+ What are you sniffing at now?
- Nothing. It just smells like here.
+ What does here smell like?
- You lot. Smoke. That terrible soup. I'd know it with my eyes shut.
!dead I went and sat by the door. Somebody ought to. In case.
!won I bit one! I'm not proud! I'm a bit proud!
!taken I can still smell them on the blanket. Nobody wash that blanket.
!back I KNEW it was you! I knew from the top of the hill! You've got a walk!
!captive I shared my bread and they shared theirs. That's it, now. That's how it works. We're stuck with them.
!exec Dogs don't do that. They get cross, and then it's over, and somebody gets licked.
!wolves There's a young one that sings a bit late. He's showing off. The old one's telling him so.
!bear She's all right! She's just had a horrible morning! Give her a minute!
!storm Everybody in a heap. No, I'm serious. That's how you do a storm. A HEAP.
!hungry My tummy sounds like Bishop dreaming.
!plenty I'm so full I could lie down in a sunbeam. Has anyone seen a sunbeam?
!build I've slept in it already! I found the warm corner! It's behind the post!
!place Something lived in there for years. A fox, I think, and then the fox's children. It was still sort of cosy.
!war All right. But we stay together. Nobody goes off on their own. That's how they get you.
!truce Does that mean I can go and say hello? They've got a dog. I've SEEN it.
!half It's halfway! We should do a lap! I'm doing a lap!
!last The ground's waking up. Put your nose down there. No, right down. There!
!sad I'm just going to put my chin on your knee. You don't have to do anything.
!chose I smelt that {x} was frightened. I've never told anyone. I was frightened too, so it was hard to say whose it was.
!after Mrs Pym never bit anyone until she had to. After that nobody had to be told twice. I get that, now.

@o4 The good lock
=1
- A horseshoe is a simple thing. A curve, and a promise.
+ And the keys?
- Who told you about the keys?
=2
- I made the lock for every rich house in that town. Good ones. I was extremely proud of them.
+ {ask}
- So I'd go round at night, and see if they were as good as I thought.
=3
+ And were they?
- Not one. You cannot imagine the disappointment.
- I never took a thing. I left a note, once. It said, 'Oil this.'
=4
- So I made one that I couldn't open. Eleven levers. It took three years. I sold it to a man I didn't like.
+ {go}
- He locked his wife in with it.
+ {quiet}
=5
- She knocked on the wall of the forge. I stood at that door with every tool I had, and the lock beat me. My own lock.
+ What did you do?
- I took out the wall.
+ {laugh}
- It was his wall. I enjoyed it very much.
=6
- I've not made a lock since. People ask. I say I've lost the knack.
+ Have you?
- Of course I haven't. I made the latch on that door. Have you looked at it?
+ There isn't a lock on it.
- No. It's the best one I ever made.
?e
+ That's my knife you're sharpening.
- It's an insult with a handle.
+ I've had it for years.
- Yes. It told me.
?m
+ You've done my knife again.
- I did everyone's. I couldn't sleep.
+ Why not?
- I could hear them being blunt.
?l
+ There's a mark on my knife, under the handle. A little hammer.
- Is there?
+ It's yours, isn't it?
- I only sign things that are going somewhere I approve of. Pass me that whetstone.
!dead I made the nails for it. If a thing has to be done it can at least be done with good nails.
!won That blade held its edge through the lot. I don't say it to be cheerful. I say it because it's true.
!taken Iron collars. I looked at one once. Shoddy work. I could have it off in the time it takes to sneeze.
!back Hold still. Let me see that collar. Ha! There. I'll make you a buckle out of it.
!captive I've filed the inside of that collar smooth. Nobody asked me to. It was offending me.
!exec I put an edge on that axe last week. I should like to have been told what for.
!wolves Good hinges on that gate. I did them myself. Let them howl.
!bear You want to know what I thought? I thought, what a hinge that jaw is.
!storm Listen. Nothing's rattling. Do you know how rare that is? That's me, that is.
!hungry I can make a hook out of anything. Find me a fish that deserves it.
!plenty A full store and a dry forge. I could be a very bearable man, given another week of this.
!build Go and lean on it. Go on. Lean on it properly. You see?
!place They knew their business, whoever they were. That iron's four hundred years old and it still wanted to be useful.
!war Then bring me every blade in the house. I won't have us embarrassed.
!truce Excellent. Now I can do the gate properly.
!half Halfway, and not one thing I've made has broken. I keep a list. It's a very short list.
!last The iron's stopped biting my fingers in the morning. It's warmer. Iron always tells you first.
!sad You're ringing false. I can hear it from here. Sit. We'll find the crack.
!chose I found the flaw in {x} inside a minute. There's always one. I'd give a good deal not to have looked.
!after A lock is a question. I used to tease the answer out, ever so gently. One can also simply kick the door.

@o5 One stroke
=1
- Forty times I rang it. One stroke for every year they'd had.
+ {quiet}
- You get to know the rope. It has a wet end and a dry end.
=2
- The longest was ninety-six. It took from noon until they lit the lamps.
+ Didn't your arms ache?
- By the sixties, people had started coming up the tower to take a turn.
=3
- They cross the road from a bell-ringer. It isn't unkindness. It's arithmetic.
+ {ask}
- They think that if I don't see them, I can't count them.
=4
- A woman came to the tower door. She said, 'Would you ring one for somebody who's only gone away?'
+ {go}
- So I rang twenty-six, for a man who'd gone to sea. And on the Sunday he walked into church.
=5
- He was very angry. He'd heard himself the whole way up the hill, and he'd counted. 'You gave me one too many,' he said.
+ {laugh}
- I told him it was on account.
=6
- The night before I left I went up and rang it once more. Just the one stroke.
+ Who was it for?
- Nobody. I wanted to hear it when nobody had died.
+ What did it sound like?
- It sounded like a bell.
?e
+ What's that you're humming?
- I wasn't aware that I was.
+ It's a funeral one.
- They're the only ones I know.
?m
+ You're humming again.
- Does it trouble you?
+ It goes up at the end now.
- Does it? How irregular.
?l
+ That's a dance. You're humming a dance!
- I'm humming it slowly.
+ {laugh}
- Kindly don't tell anyone.
!dead I haven't a bell. So I'll say it, once for each year, very quietly. You needn't stay. It's a good number. It ought to have been higher.
!won They were somebody's. I'd only like that said, once, by somebody. There. It's said.
!taken I don't ring for people who've only gone away. I've learnt that.
!back Ah. Good. I hadn't started counting.
!captive They asked me if I was the one who'd ring for them. I said I hoped to be very bad at it.
!exec I've stood at forty of those. I have never before been standing on that side of one.
!wolves They hold the note until the next one has it. We used to try for that. We never managed it.
!bear It doesn't know what it is, you know. It only knows it's awake. I envied it, rather.
!storm I used to ring in weather like this, so that people could walk towards it. Bang on something. You never know.
!hungry Hunger's a slow bell. One learns to listen for the gaps.
!plenty I sat down to that table and nobody moved their chair. I thought you should know that I noticed.
!build Knock on it. No, there. You hear? That's a good low note. That'll stand.
!place Somebody had scratched a row of lines on the wall in there. It stopped at sixty-one. I put in one more, so it wouldn't end on theirs.
!war Then learn each other's ages. I mean it kindly. I'd need to know.
!truce How very quiet it is. I'd forgotten there was a kind that doesn't mean anything.
!half Ten strokes. And ten to come. I've never before counted something I was hoping would finish.
!last They'll be able to hear bells, over the hill, when the wind goes round. I should like to stand and hear one I'm not holding.
!sad You have the look of the third row. That's where they sit, the ones who can't say it. I'll sit here. I'm used to the third row.
!chose I know how old {x} was. I asked, before. One ought to know. I've said the number every night since.
!after I've rung for forty people. It's a different note when you've sent them yourself. Lower. I find it suits me.
`;
  // What each of them says, once, about whoever they walked out over. {x} is that person's name.
  const CHOSE = String.raw`
@h0
!chose It was eleven breaths. {x}'s, not mine. I wish I'd not been able to count, just for that.
!after I used to count the bowls. I count the knives as well, now. I like it that they come out even.
@h1
!chose I have fought eleven duels, with rules. {x} and I had a floor and a locked door. I don't count that one. I find it counts me.
!after You'd bow, before. You'd both bow. It's quicker without. I didn't expect to like how much quicker.
@h2
!chose I built bridges so that people could cross. {x} was on the other side of that room. I keep looking for how it might have been done.
!after Stone tells you where it will give. People do too, it turns out. I'd have been happy never to learn that. I think I would.
@h3
!chose I ran the whole of that room and there wasn't any more of it. {x} wasn't slow. The room was just very small.
!after I ran into that room. I don't think it was me who ran out. She's faster. I'm trying to get used to her.
@h4
!chose I know where everything is, you see. I knew exactly where to put it so that {x} wouldn't feel much. I've never hated knowing something before.
!after I know where to cut so that it holds, and I know where to cut so that it doesn't. It used to be two different kinds of knowing.
@h5
!chose I closed {x}'s eyes. The door had opened by then, and I made it wait.
!after My mother said the fire takes whatever it's given, and never says thank you. I understand the fire better than I did.
@b0
!chose There was a moss on that floor I'd never seen. It was under the other one. I didn't take any.
!after There's one lichen that only grows on bone. I always thought that was sad. Now I think it's got a point.
@b1
!chose They fell. ... No. I'll not say that one. Not that one.
!after They looked at me different when I came up. Good. I looked at them different an' all.
@b2
!chose I sang to them, after. I got right to the end of the verse. It's the only time I've ever remembered it.
!after I've written a new verse. Nobody's asked to hear it. They can all hear me humming it.
@b3
!chose It was warm, that's what I noticed. All over my hands. They were so much warmer than I am.
!after The lake took the cold off me. That room took something else. I've been through all my pockets, and I can't work out what.
@b4
!chose I set their arm straight before I left. It was broken. It didn't matter any more. I set it anyway.
!after Somebody asked if I was all right, and I said, 'Which of us?' It just came out.
@b5
!chose They asked me for one word. I couldn't think of it. I've thought of it since.
!after I used to ask what a thing would cost. I know what it costs. I find that I can afford it.
@p0
!chose I told the bees about {x}. There aren't any bees here. I told them all the same.
!after A new queen kills the others before they're out of the comb. Every hive there's ever been. I never used to tell people that part.
@p1
!chose I've shot a hundred things from forty yards. {x} was as close as you are. You can hear them, at that distance.
!after My arm doesn't shake any more. It always shook, a bit. I'd got fond of it.
@p2
!chose I didn't look down. I never look down. I had to step over {x} to get to the door, and I looked down.
!after I held on to the rail going up there today. Habit. Then I let go of it. Nothing happened.
@p3
!chose I've drawn that room. I didn't mean to. I put {x} on it as if it was a landmark.
!after There's a blank bit on the map where that room is. I keep putting the pen to it. I keep not minding.
@p4
!chose I said the words over {x}. All of them, in the right order. I don't believe a single one, and I said them twice.
!after I asked to be forgiven. It was very quiet. So I've stopped asking, and I've slept like a child.
@p5
!chose Everything has a price, I always say so. Nobody told me what {x}'s was until I'd paid it.
!after People move up on the bench for me now. I always used to have to make them laugh first.`;
  const ASKS = String.raw`
@h0
&? Maren doesn't look up from stacking the bowls. “If it comes to it,” she says. “Who eats last?”
&1 I do | t9 a2 g1 | “Right.” She scratches a mark into the edge of the table with her thumbnail. “I'll be counting, mind.”
- I asked who'd eat last. 'I do,' I was told. I've counted the bowls every night since.
+ And?
- And it's true, every night. So now I put one potato too many in the pot, and I say nothing.
&2 Whoever did least that day | t4 a-1 | “That's a rule. I can work with a rule.” She thinks about it. “Some nights that'll be me, you know.”
- I asked who'd eat last. 'Whoever did least,' I was told. So I kept a list.
+ Who was it?
- Somebody different every night. It's almost as if we take turns at being tired.
&3 Nobody. We all eat the same | t6 a3 | “That pot doesn't go even. It never has.” She looks into it for some time. “I'll make it go even.”
- 'We all eat the same,' I was told. Do you know how hard that is, with that ladle?
+ Nobody would notice a spoonful, Maren.
- I'd notice. I've bent it. It's a fair ladle now.
@h1
&? Corwen has the sword across his knees, and for once he isn't polishing it. “If a man lays his sword down in front of me,” he says, “what would you have me do?”
&1 Put yours down too | t9 g1 | “Just like that?” He tries it. It makes a very small noise on the flagstones. “Well,” says Corwen. “Nobody died.”
- I was told that if a man puts his sword down, I'm to put down mine.
+ And could you?
- I've been practising. Every night, beside the bed. It's quite the hardest thing I know how to do.
&2 Take him prisoner | t4 | “Alive, and annoyed about it.” He nods slowly. “I've never once tried that. One feels rather foolish.”
- If he drops his sword, I'm to take him alive. Those are my orders. I find I sleep on them very well.
+ You've had worse orders?
- I'd had none. That was the trouble.
&3 Finish it | t-3 s1 | He looks at you for some time. “Yes,” he says. “I was always very good at that.” He goes up early.
- I asked what I should do if a man lays down his sword. I was told to finish it.
+ {quiet}
- I had rather hoped for a different answer. I keep wondering why I needed to ask.
@h2
&? Tobiah lays a hand flat on the wall, the way other people would on a horse. “It wants another week,” he says. “You'll want it sooner. What do I tell you?”
&1 Tell me no. Twice, if you have to | t10 g1 | “No,” says Tobiah. He seems to be listening to how it sounds. “No. Yes. I can do that.”
- I've been told that I may say no.
+ Who to?
- Anyone. ... I've said it four times. The roof's still on.
&2 Tell me what might break | t8 | He tells you. It takes an hour, two spoons and a loaf. You'll never look at a doorway the same way again.
- I was asked what might break. So I showed it. With a loaf.
+ Did it help?
- We ate the bridge. But I was listened to.
&3 Tell me it's fine. We need it | t-5 s1 | He takes his hand off the wall. “It's fine,” he says. He goes on looking at the place where the hand was.
- I said it was fine. I was asked to, and I said it.
+ And is it?
- I go down at night and lean on it. It's only a habit. Go to sleep.
@h3
&? Isolt is holding a letter up to the fire, bending it very slightly to see if it'll show her anything. “Say you had one of these,” she says, “and it wasn't yours. Would you open it?”
&1 Never | t6 g1 | “That's what I say!” says Isolt. She holds it up to the light again, just to be sure. “That's exactly what I always say.”
- 'Never,' I was told! Straight out! Not so much as a blink!
+ You wanted a yes.
- I wanted a yes so much.
&2 Only if nobody's left to read it | t8 | She goes quite still, which isn't like her. “But how would you know?” she says. “How would you ever know there's nobody left?”
- 'Only if nobody's left to read it,' I was told. So now I have to find out if anybody's left!
+ That could take years.
- I know! It's the nicest thing anybody's ever given me to do!
&3 In a heartbeat | t7 | “You would NOT!” She's delighted. She sits on the letter for the rest of the evening, in case you meant it.
- Don't leave my bag with you know who. They'd have that letter open in a heartbeat. They told me so!
+ They were joking.
- I know they were. I've still sewn it into my coat.
@h4
&? Pell has rolled the same bandage three times. “If one of you is past mending,” he says, “and asks me straight out. Do I say so?”
&1 Always | t7 | “Good,” says Pell. “You'd be amazed how many people say no.” He shakes out the bandage and starts again, more slowly.
- If it's bad, I'm to say that it's bad. That's settled. I asked.
+ And if you don't know?
- Then I'm to say that as well. They leave that one out of the books.
&2 Ask them how much they want to know | t10 g1 | Pell stops rolling. “Do you know,” he says, “in twenty years nobody has ever put it that way round?”
- I was told to ask people how much they want to know. I tried it yesterday, on a sprained thumb.
+ What did they say?
- 'Everything.' I was there for two hours. I've never been so happy.
&3 Let them hope | t3 | “Hm,” says Pell. “I've seen hope do wonders. I've seen it stop a man writing to his sister, too.” He puts the bandage away.
- 'Let them hope,' I was told. I've been turning it over ever since.
+ You don't like it?
- I like it very much. That's what worries me. I'm supposed to argue.
@h5
&? Sunniva has moved up to make room, as if you'd asked. “Suppose it did go out,” she says, not loudly. “One night, while we slept. Would you want me to say?”
&1 Yes. And then light it again | t10 g1 | She lets go a breath that she seems to have been keeping for some time. “And then light it again,” she says. “Yes. That's all it is, isn't it?”
- I asked, if the fire went out, ought I to say so? And I was told, 'Yes. And then light it again.'
+ Well, what else would you do?
- You'd be surprised what else people do.
&2 Wake me. We'll sit up together | t9 a1 | “You'd be no use,” she says. “You'd be asleep in ten minutes.” But she sets a second stool by the hearth, and she doesn't take it away again.
- That second stool isn't for sitting on. Well, it is. It's spoken for.
+ Who by?
- By somebody who said they'd come down if I called. I like to look at it.
&3 No. Let them think it never has | t5 | She looks into the fire for so long that you think she hasn't heard. “That's what my mother said,” she tells you at last. “Word for word.”
- I was told not to say, if it ever went out. To let you all go on thinking it never has.
+ You've just said.
- So I have. I think I only wanted to see if I could.
@b0
&? Edrik has something small and green in his palm, and he's keeping the firelight off it. “It's only growing in the one place,” he says. “We could eat it. It'd do us a supper. What do you think?”
&1 Leave it be | t9 g1 | “Oh, thank goodness,” says Edrik. He's gone an hour, and comes back with no gloves on and snow to the elbows. He's put it back facing the way it was.
- We could have eaten it, and we didn't. I went to see it today. It's put out a new edge.
+ How big?
- About an eyelash. I was beside myself.
&2 Eat it. We're hungry | t-2 food7 | He nods. He makes the soup himself, and it's good soup. He doesn't have any.
- It was a perfectly good supper, that little green one. Nobody did anything wrong.
+ But?
- But I know where it isn't, now. I go past where it isn't.
&3 Take half | t7 food4 | “Half,” says Edrik. He turns it over in his hand. “She used to say the wood will always give you half. It's the people who take half who get asked back.”
- We took half of it. There's soup in us, and there's still some on the rock.
+ That's only sense.
- That's just what I said! It's only sense! And I've hardly ever seen it done.
@b1
&? Halvard sits down, and the bench notices. “If I hit someone,” he says. “One of ours. And I had a reason. What happens?”
&1 I ask you the reason | t10 | “First?” says Halvard. “Before anything?” You tell him yes. He gets through a whole bowl of stew before he says, “Huh.”
- If I hit somebody, I get asked why. First. I checked.
+ Have you hit somebody?
- No. Funny thing. I've gone right off it.
&2 You haul water for a week | t6 | “A week,” he says. He works something out on his fingers. “All right. There's one or two it'd be worth it for.”
- It's a week of water if I hit somebody.
+ That's cheap.
- I know. I've been carrying some early. In case.
&3 You're out of the gate | t-6 a1 | “That's what he'd have said,” says Halvard. He doesn't say who. He takes his bowl outside and eats it there, with his back against the wall.
- Out of the gate, if I hit somebody. Fine. It's clear. I like clear.
+ You don't look as if you like it.
- That's just my face.
@b2
&? Nessa has been through her entire store of songs and is down to humming. “If somebody made one up,” she says, “about this. About all of us. How should it finish?”
&1 With the gate opening | t7 a1 | “With the gate opening,” says Nessa, trying it out against the roof. “Da, da, da-da DUM-da. Oh, that sits beautifully. That's practically a hinge already.”
- It ends with the gate opening! That's official! I asked for an ending and I got one!
+ Does anybody die in it?
- I haven't been told. I've left some room, just in case, and I hate it.
&2 With supper | t8 a2 | She laughs so hard that she has to put down the pot. Then she stops. “No,” she says. “No, actually. That's it. They go in, and there's supper.”
- Guess how our song ends. Go on. Supper!
+ That isn't an ending.
- That's what I said! And then I thought, it's the only ending I've ever really wanted.
&3 Don't finish it | t9 | “You can't just...” Nessa begins. Then she's quiet for two whole breaths, and squeezes your hand, hard, and goes back to humming.
- I was told not to finish it. Our song. Just to leave it going.
+ You do that with all of them.
- Yes. But nobody ever told me it was allowed.
@b3
&? “Do you like the true ones,” says Linnea, whom nobody had asked for either, “or the good ones?”
&1 The true ones | t8 | “How brave,” she says. She looks at you over the rim of her cup. “I'll have to see if I've got any.”
- Somebody told me they'd rather have the true ones.
+ The true what?
- I know. I was horrified, too. I've been going through my pockets ever since.
&2 The good ones | t5 | “Then there was a pike,” says Linnea at once, “and he was wearing a little hat.” It goes on until midnight. It's extremely good. There's a moment, close to the end, when she nearly stops.
- I was asked for a good one, so I told a good one. There was a hat in it.
+ You look as if you've lost something.
- No, no. I only set it down for a moment. I know just where it is.
&3 Whichever you want to tell | t10 g1 | “Oh, that's not fair,” says Linnea. She's smiling. It takes the smile a little while to go, and when it does she doesn't put another one on.
- 'Whichever you want to tell.' Have you ever heard anything so underhanded?
+ It sounds kind.
- That's what I said. Underhanded.
@b4
&? Yeva has a cord in her lap with a great many knots in it. “Somebody here has told me a thing that you'd want to know,” she says. “I won't say who. Shall I say what?”
&1 No. It's theirs | t10 g1 | She ties nothing, and unties nothing. She moves a little nearer to the fire, and so to you. “Good,” she says.
- I offered a secret, and it was refused.
+ Why would you offer one?
- To find out. I've done it in four houses. That's the first time I've had to put it back.
&2 Is anyone in danger? | t8 | “That is the right question,” says Yeva. She considers it honestly, with her eyes shut. “No. Only in love.” And that's all you get.
- I was only asked one thing. 'Is anyone in danger?' Not who. Not what.
+ And is anyone?
- Always. But not from that.
&3 Tell me | t-7 s1 | “No,” says Yeva. She winds up the cord and puts it away. “But now I know that you'd ask.”
- I was asked for a secret, the other night.
+ Did you tell?
- No. I tied a knot for the asking. It's a small one. I'd rather not have had it.
@b5
&? Abel has been getting ready to speak since supper. “If I have to send them somewhere,” he says, “and I think they won't all come back. Do I tell them so?”
&1 Yes. They'd want to choose | t9 g1 | “They might choose not to go.” You agree that they might. Something in his shoulders comes down about an inch. “Yes,” says Abel. “All right. Yes.”
- I've settled something. If I send you anywhere bad, I'll say that it's bad.
+ And if we won't go?
- Then I'll have learned something for the price of one sentence.
&2 Say nothing. Go with them | t9 | “Ah,” says Abel. He very nearly laughs. “That saves a great deal of talking.” In the morning he's seen oiling his boots, and nobody likes to ask why.
- I asked what I ought to say, before a thing like that. I was told, 'Nothing. Go with them.'
+ And will you?
- I've had my boots resoled.
&3 Tell them they'll win | t-2 a1 | “I can do that,” says Abel. “I can do that better than anyone you've ever met.” He doesn't say another word all night.
- I've been asked to make a speech, if it comes to it. A good one.
+ I'd like to hear it.
- Yes. They all did.
@p0
&? Jory has come in with frost on his eyebrows. “The bees have asked me something,” he says, “and I said I'd ask you. Are we going to be staying?”
&1 Yes | t9 a1 | “I'll tell them,” says Jory. He's halfway through the door before he thinks to put his boots on.
- We're staying. I've told the ladies that it's definite.
+ Can you tell a bee it's definite?
- They turned the whole cluster round. They're all facing in, now.
&2 Until the thaw, at least | t6 | “That's honest,” says Jory. “They'll grumble, but they do like a thing to be honest.” He sits for a bit. “So do I. Grumble, I mean.”
- 'Until the thaw, at least.' That's what I had to tell them. They went a bit high.
+ High?
- The hum. It goes up when they're thinking about luggage.
&3 What do they think? | t10 g1 | Jory opens his mouth, and shuts it, and sits down on the floor. “Nobody's ever asked them back,” he says.
- I was told to ask the bees what they think. So I did. I was out there an hour.
+ And what do they think?
- That it's cold, and there's too many of us, and they wouldn't be anywhere else. I said, 'Well, that's all of us, then.'
@p1
&? “That gate,” says Ilse. She's mending a strap, and she isn't looking at the gate. “Of a night. Is it to keep them out, or us in?”
&1 Them out. You can open it whenever you like | t10 | “Whenever I like,” says Ilse. Around midnight you hear the bar lift. A minute goes by. Then you hear it put back, from the inside.
- I opened the gate last night. Just to see if it would.
+ Where did you go?
- Nowhere. I stood there. It was freezing. I've never enjoyed anything so much.
&2 I'll show you the other way out | t9 | She's up before you've finished saying it. It's behind the woodpile. She goes through it and comes back four times, and says it was only to check the hinge.
- There's another way out. I've been shown it. I'm not to say where, except that I'm going to tell you.
+ Why me?
- You sleep like a stone. Somebody'd have to come back for you, and I'd like that to be me.
&3 It's for your own safety | t-8 s1 | “Yes,” says Ilse, very pleasantly. “That's what it's always for.” She goes on with the strap. In the morning the padlock is at the bottom of the well.
- Somebody's dropped the padlock down the well. Isn't that a shame?
+ Ilse.
- It was for its own safety.
@p2
&? Bastian has a length of rope, and he's looking for somewhere else to put his eyes. “You've seen me up there,” he says. “You know I can't look down. Do you want somebody else to do it?”
&1 No. I want you | t10 | He ties a knot, and unties it, and ties it again. “All right,” he says. It's the same knot both times. “All right, then.”
- I offered to give up the high work. I was told no.
+ Were you hoping for a yes?
- I'd thought I was. I went up after, and I'd got to the third ladder before I noticed that my hands weren't wet.
&2 Do you want somebody else to do it? | t8 g1 | Nobody says anything for a time. “No,” says Bastian. He sounds surprised. “No, I don't believe I do.”
- I was asked if I wanted to stop. Climbing. Nobody ever asked me that before.
+ What did you say?
- I said no. I've been trying to work out who it was that said it.
&3 We could build lower | t5 | “Lower,” he says. He starts to draw with a finger on the bench, quite fast. “You could, you know. You could bring the whole east side down four feet, and nobody'd ever...” He's still drawing when the fire burns down.
- I was told we could build lower. I've drawn it all out. It would work.
+ So you'll do it?
- No. You'd lose the view. ... I'm told.
@p3
&? Odalys has a clean sheet held down with three cups and an elbow. “I've got to put us on here,” she says. “And I don't know what to write! What are we called?”
&1 Home | t9 a2 g1 | She writes it before you can change your mind. It's the smallest word on the map. It's also the only one she goes over twice.
- It says 'Home' on the map. I was told to write that. I've never written that on one before!
+ What do you usually put?
- 'You are here.' It isn't the same at all, is it?
&2 Leave it blank for now | t7 | “Blank!” says Odalys, with a hand on her heart. “In the very middle! Oh, that's bold. Everybody will want to know what's in it.”
- I've left us blank. On purpose. With a very nice border.
+ Why?
- Because we're not finished yet! You don't ink a thing that's still moving about!
&3 Leave us off. Someone might find it | t4 | “Oh,” she says. “I hadn't thought of that. I only ever think of it being found by somebody nice.” She folds the sheet up small and puts it in her boot.
- I'm not allowed to put us on the map, in case somebody finds it. So I've drawn a swamp.
+ We're a swamp?
- You're a very convincing swamp. I've given you a heron.
@p4
&? Teodor is at the end of the bench, beside a candle which he'd tell you was for reading. “They've asked me for words,” he says, “if we should lose someone. I don't do that now. Ought I to pretend?”
&1 Say what's true, then sit down | t9 g1 | “That's short,” says Teodor. You tell him short is good. He thinks about it until the candle's out. “It is, isn't it?” he says in the dark.
- I've been told that I can say what's true and then sit down.
+ That's not much of a service.
- No. I stood up in front of people for eleven years, and I don't believe it once crossed my mind.
&2 Yes, if it helps them | t3 | “It does help them,” says Teodor. “It always did. That was never the difficulty.” He pinches out the candle with his fingers.
- I've been asked for the old words, if we should need them. I've been saying them over, to see if they still go.
+ Do they?
- Like a gate. Straight open. I just don't know whose field it is.
&3 Let somebody else do it | t5 | “Thank you,” he says at once. And a good deal later, when you'd thought he was asleep: “Who, though?”
- I've been let off the words. Somebody else can do them.
+ Who?
- I've listened to you all. Not one of you can finish a sentence. I'm going to have to do it, aren't I?
@p5
&? “Say I could get one of us out,” says Marguerite, laughing, so you know that it's serious. “Just one, tonight. A good sled, clean papers. What would you want for your seat?”
&1 I wouldn't sell it | t8 | “Everybody says that.” She waits. She's very good at waiting. After a while she stops laughing and looks at you properly. “Ha,” says Marguerite. “Well, now.”
- I've found something up here that isn't for sale. I tried every price I know.
+ What was it?
- A seat on a sled that doesn't exist. I've never been so pleased not to do business.
&2 Give it to whoever needs it most | t9 a1 g1 | “For nothing?” says Marguerite. “You haven't even asked who that is.” She's put her own shawl round the nearest person before she notices she's done it.
- I offered somebody the last seat out of here, and they gave it away. Didn't even haggle!
+ That's what you'd do.
- It is not! Don't you dare go telling people that!
&3 What are you offering? | t7 s1 | “There you are!” she cries, and slaps the table. She beats you down to two furs and a song. It's only later, in bed, that you remember there isn't any sled.
- Somebody very nearly sold me their seat out of here. Two furs and a song.
+ There isn't a seat.
- No. But they didn't ask that until they'd sold it. Never mind. I'll teach them.
@o0
&? Brannagh is warming the bad hand in the good one. “Say the ice breaks,” she says. “You can haul one of us out and the rope won't take two. Do you tell the other one, or just let them find out?”
&1 I tell them, and I look at them while I do | t9 g1 | “Huh,” says Brannagh. She looks at the hand for some time. “Nobody ever has. It'd be something, though.”
- I asked if I'd be told, if the rope wouldn't take two. 'I'd look at you while I said it.' That's what I got.
+ That's horrible.
- It isn't. I've been left on ice by people who waved.
&2 I'd try the rope with two | t7 a2 | “It won't hold.” She shrugs. “I know. It's what I'd do as well. We'd both be very wet.”
- I was told the rope would take two. It won't.
+ So why are you smiling?
- I'm not. It's the cold.
&3 Whoever's more use comes up | t3 s1 | “Good,” she says at once. Then she looks at her three fingers, and seems to be adding something up.
- 'Whoever's more use.' That was the answer.
+ And what did you say?
- Nothing. I've been getting up earlier.
@o1
&? Sabine turns a coin over and over along her knuckles until it isn't there. “If something went missing from the stores,” she says, “and it was me. Purely as an example. What would happen?”
&1 I'd ask what you needed it for | t9 g1 | The coin comes back. She looks at it as if it had said something. “Well, that's no good,” says Sabine. “How is one supposed to steal from that?”
- I asked what would happen if I stole from the stores. 'I'd ask what you needed it for.' I ask you!
+ So did you take anything?
- I couldn't. It's like picking the pocket of somebody who's already holding it out.
&2 I'd count your fingers for you | t4 a1 | “Ten,” she says, delighted. “All my own. I'd hate to spoil the set.” The coin goes into the common jar.
- I've been threatened by experts, you know. This one said, 'I'd count your fingers for you.' It was almost affectionate.
+ Were you frightened?
- I put a coin in the jar. I've never been so frightened in my life.
&3 It already has, hasn't it | t6 s1 | A long silence. Then a ring, two buttons, a thimble and half a candle appear on the hearth. “I was going to say something,” says Sabine.
- I'd barely opened my mouth, and I was told, 'It already has, hasn't it?'
+ What had you taken?
- That isn't the point. The point is, somebody was looking. Nobody's ever looked before.
@o2
&? Goran has been trying to say something since supper. “If I hurt somebody by accident,” he says to his hands. “One of ours. Would you tell me? Or would everyone just go quiet?”
&1 I'd tell you, and we'd put it right | t9 a1 | He lets out a breath that moves the fire. “That'd be good,” says Goran. “It's the going quiet I can't do with.”
- I was promised something. If I hurt anybody by accident, I'll be told. Straight out.
+ Would you want to be?
- You don't know what it's like, being the last to find out you're frightening.
&2 You won't. I've watched you with a bowl | t8 a1 | He looks at the bowl. It's a very small bowl. “I do hold it with two fingers,” he admits.
- 'I've watched you with a bowl.' That's what was said. I didn't know anyone was watching.
+ What do you do with a bowl?
- Hold it like an egg. I thought everybody did.
&3 I'd put you somewhere you couldn't | t-5 s1 | “Oh,” says Goran. “No, that's fair. That's sensible.” He moves his stool a little further from the others.
- I sit here now. It's all right. I can still hear everyone.
+ Come over to this side, you great lump.
- I was told ... are you sure? I'll be careful. I'll be ever so careful.
@o3
&? Wren is on the floor with her back against your chair. “If one of us went bad,” she says. “Like a dog does. Properly bad. Would you send them off? Or would you keep them in and just be careful?”
&1 Keep them in, and be careful | t9 a2 g1 | She doesn't say anything for a while. The back of her head leans against your knee. “Gran did that,” she says. “She had a big scar from it. She used to show people.”
- We keep people in! Even the bad ones! I asked!
+ And what if they bite?
- Then you've got a scar and a dog! It's still two things!
&2 Send them off, with food | t4 | “With food,” says Wren. She thinks about it. “All right. That's sad. But all right. With a blanket?”
- If one of us goes bad they get sent off. But with food. And a blanket. I added the blanket.
+ Did anyone agree to a blanket?
- Nobody said no to the blanket.
&3 End it quickly. That's kinder | t-3 s1 | “People always say that,” says Wren. She gets up, and goes and lies down across the door.
- I asked, and I was told, 'Quickly. It's kinder.'
+ Maybe it is.
- Mrs Pym bit a man once, you know. She was RIGHT. He was awful. If they'd been quick we'd never have found out.
@o4
&? Ansel sets a small iron box on the hearth. It has no keyhole. “There's a thing in here that would frighten the others,” he says. “I made it. It works. Do I tell them, or do I melt it down?”
&1 Tell them. Let them choose | t7 a2 | “You trust them with it.” He turns the box over. “You know, I hadn't thought of that. I'd only thought of two people. You and me.”
- I showed them all the box. They were sick of it in five minutes. They wanted to know if I could make a better ladle.
+ And can you?
- It is the finest ladle in the north. I resent it deeply.
&2 Melt it down | t6 g1 | He nods, and doesn't move. Then he puts the whole box in the fire, and holds his hand up against the glare. “Eleven weeks,” says Ansel. “Pretty thing, isn't it, when it goes?”
- I melted something down, on orders. The best thing I'd made in years.
+ Do you miss it?
- It's four door hinges now. They don't squeak. I go and open the doors, sometimes.
&3 Give it to me, and say nothing | t5 s2 | He pushes it across the stones with one finger. “I hoped you wouldn't say that,” says Ansel, “and I made it to fit your hand.”
- I made something once, and gave it to somebody to keep.
+ What does it do?
- Nothing, yet. That's what I listen for, at night. Nothing. So far so good.
@o5
&? Ezra has stopped humming. “I should like to know,” he says, “for the usual reasons. If I'm called on to do it. How would you want yours rung?”
&1 One stroke for each of us who came home | t9 a2 g1 | “For who came home,” says Ezra slowly. “In all my years.” He takes out a stub of pencil, finds he has nothing to write on, and writes it on his cuff.
- I asked how the bell was to be rung, if it came to that. 'One stroke for each of us who came home.'
+ That's not how you do it, is it?
- No. It's how I shall be doing it from now on.
&2 I'd sooner you didn't have to | t6 a1 | “Everybody would,” says Ezra. There's something about his mouth that in another man would be a smile. “I'll see what I can arrange.”
- 'I'd sooner you didn't have to.' I've had forty people's instructions. That's the only one I've ever hoped to follow.
+ And will you?
- I've been practising not ringing it. I find I've a gift.
&3 Loudly, so they hear it in the other houses | t4 s1 | “Vanity,” says Ezra, writing it down. “It's the commonest one there is. I had a miller who wanted cannon.”
- I'm to ring it loudly, if it comes to it. So the others hear.
+ That's a bit grand.
- They nearly always ask for that. And then nobody's ever there to see that I did it.
`;

  /* How each kind of person listens. Two or three ways of saying each thing. */
  const EAR = {
    blunt: { go: ['Go on.', 'And?', 'Get to it, then.'], sad: ['That\u2019s rough.', 'Hell.', 'That\u2019s a bad one.'], quiet: ['\u2026', 'Hm.', 'Nothing to say to that.'], ask: ['How d\u2019you mean?', 'What happened?', 'Say more.'], doubt: ['Rubbish.', 'Pull the other one.', 'Give over.'], laugh: ['Ha!', 'That\u2019s stupid. I like it.', 'Ha. Good.'], ev: ['True enough.', 'No arguing with that.', 'Aye. Well.'] },
    warm: { go: ['Go on. I\u2019m listening.', 'And what happened then, love?', 'Take your time.'], sad: ['Oh, I\u2019m sorry.', 'Oh, my dear.', 'You poor thing. Come here.'], quiet: ['\u2026 Shall I put another log on?', '\u2026', 'I\u2019m glad you told me.'], ask: ['Oh? Tell me.', 'What happened, love?', 'I never knew that. Go on.'], doubt: ['You\u2019re having me on!', 'Never!', 'Get away with you!'], laugh: ['Oh, that\u2019s lovely!', 'Stop it, I\u2019ve got soup in my mouth!', 'Ha! Bless you.'], ev: ['I know. I know.', 'Come and sit closer.', 'We\u2019ll manage. We do.'] },
    grave: { go: ['Go on.', 'Yes?', 'I have all night.'], sad: ['I\u2019m sorry.', 'That stays with you.', 'Yes. That\u2019s a weight.'], quiet: ['\u2026', '\u2026 Thank you for telling me.', 'I won\u2019t say anything. But I heard it.'], ask: ['How do you mean?', 'Tell me.', 'What happened?'], doubt: ['Is that so.', 'I find that hard to credit.', 'Hm.'], laugh: ['Heh.', 'That is \u2026 very nearly funny.', 'I may smile. Give me a moment.'], ev: ['Yes.', 'That\u2019s so.', 'I\u2019d been thinking it, too.'] },
    bright: { go: ['And then? And then?', 'Don\u2019t stop there!', 'Go on, go on!'], sad: ['Oh no. Oh, no.', 'That\u2019s awful. I hate that.', 'Oh. I don\u2019t know what to say, and I always know what to say.'], quiet: ['\u2026 Can I hug you? I\u2019m going to hug you.', '\u2026', '\u2026 I\u2019m just going to sit here a minute.'], ask: ['What? Tell me!', 'Wait, what happened?', 'Ooh, go on!'], doubt: ['No! Really?', 'That can\u2019t be true! Is it true?', 'You\u2019re making that up!'], laugh: ['Ha! Do it again!', 'I\u2019m telling everybody that!', 'That\u2019s the best thing I\u2019ve heard all week!'], ev: ['Don\u2019t! You\u2019ll set me off!', 'That\u2019s exactly what I thought!', 'Well, when you put it like that!'] },
    proud: { go: ['Do continue.', 'I\u2019m listening.', 'And then?'], sad: ['My condolences. I mean that.', 'That can\u2019t have been easy.', 'I should have asked you sooner.'], quiet: ['\u2026', 'You have my respect.', '\u2026 I\u2019ll sit here, if it\u2019s all the same to you.'], ask: ['Oh? Do tell.', 'How do you mean?', 'I confess I\u2019m curious.'], doubt: ['I very much doubt that.', 'Surely not.', 'You expect me to believe that?'], laugh: ['Ha! Very good.', 'I shall be stealing that.', 'Don\u2019t. One has a position to keep up.'], ev: ['Quite.', 'I couldn\u2019t have put it better. Annoyingly.', 'One carries on.'] },
    sly: { go: ['Don\u2019t stop now, it\u2019s getting good.', 'And?', 'I can tell there\u2019s more.'], sad: ['\u2026 That\u2019s not one I can be clever about.', 'Oh. I see.', 'I\u2019m sorry. I do mean it. I don\u2019t always.'], quiet: ['\u2026', 'I won\u2019t tell a soul. For once.', '\u2026 Here. Have mine. I wasn\u2019t drinking it.'], ask: ['Now, that sounds like a story.', 'Oh, do tell.', 'And what\u2019s the bit you\u2019re leaving out?'], doubt: ['You\u2019re nearly as good at that as I am.', 'I\u2019d believe half of it. Which half is it?', 'Of course. Naturally.'], laugh: ['Oh, I like you.', 'Ha! I wish I\u2019d thought of it.', 'That\u2019s going to come back to haunt you.'], ev: ['You\u2019re not wrong. Don\u2019t let it go to your head.', 'I was going to say that.', 'Mm. Don\u2019t tell the others I agree.'] }
  };

  /* ---- Reading the books ---- */
  const nice = s => s.replace(/(^|[\s(\u2026\u201c])'/g, '$1\u2018').replace(/'/g, '\u2019').replace(/\.\.\./g, '\u2026');
  const WHO = {}, PAIR = {}; { let cur = null, part = null, pair = null; for (const raw of (BOOK + LATER + STRAY + CHOSE + ASKS).split('\n')) { const s = raw.trim(); if (!s) continue; const c = s[0], rest = nice(s.slice(1).trim()), own = () => { part = []; if (s.endsWith('^')) part.own = 1; return part; };
    if (c === '@') { const [, id, id2, title] = s.match(/^@(\w\d)(?:\+(\w\d))?\s*(.*)$/); if (id2) { cur = null; pair = PAIR[id + id2] || (PAIR[id + id2] = []); pair.push(part = []); } else { pair = part = null; cur = WHO[id] || (WHO[id] = { title: nice(title), tale: [], ask: {}, on: {}, q: null }); } }
    else if (c === '=') cur.tale.push(own()); else if (c === '?') cur.ask[s[1]] = own(); else if (c === '!') { const [, k, t] = s.match(/^!(\w+)\s+(.*)$/); cur.on[k] = nice(t); }
    else if (s.startsWith('&?')) cur.q = { text: nice(s.slice(2).trim()), o: [] }; else if (c === '&') { const [label, fx, reply] = s.slice(2).split('|').map(x => x.trim()); cur.q.o.push({ label: nice(label), fx, reply: nice(reply), later: part = [] }); }
    else if (c === '*') pair.push(part = []); else if (c === '-' || c === '+') part.push([c === '-' ? 0 : 1, rest]); } }

  /* ---- Who's talking ---- a: whoever began it, b: whoever they're talking to, ids: everyone with a line in it, who: which of them says each line, end: when each line is over, tone: how it's said. */
  const any = l => l[Math.random() * l.length | 0], NAMES = {}; let NRX = null;
  const K = u => Sim.pid(u), temperOf = u => { const p = u && Sim.persona(u); return p && EAR[p[7]] ? p[7] : 'warm'; }, away = u => u.house !== u.born;
  // The one each of the blue house tells things to. What the listener says back is recorded in that voice, so it's them if they're there
  const CONF = { b0: ['b4', 'b2'], b1: ['b2', 'b0'], b2: ['b1', 'b3'], b3: ['b4', 'b2'], b4: ['b3', 'b0'], b5: ['b0', 'b4'] }, mate = (me, i) => CONF[me] ? CONF[me][i % 2] : null;
  const api = { secs: null }, spokenFor = (u, t) => api.secs ? api.secs(u, t) : 0; // how long the recording of a line is, when there is one (say.js)
  const long = t => Math.max(2.4, Math.min(11, 1.6 + t.length * .056)); // seconds on screen, so there's time to read it
  // Everyone a line mentions has to be here and alive, or it would sound very odd
  function here(S, lines, own) { if (!NRX) { for (const h in Sim.HOUSES) Sim.HOUSES[h].people.forEach((p, i) => { NAMES[p[0].split(' ')[0]] = h[0] + i; }); Sim.STRAYS.forEach((p, i) => { NAMES[p[0].split(' ')[0]] = 'o' + i; }); NRX = new RegExp('\\b(' + Object.keys(NAMES).join('|') + ')\\b', 'g'); } for (const [, t] of lines) for (const m of t.matchAll(NRX)) { const id = NAMES[m[1]]; if (id !== own && !S.units.some(u => K(u) === id && u.house === S.me)) return false; } return true; }
  // others: anyone else round the fire, who may put a word in where a line is left to the listener
  function make(S, a, b, part, x = {}, others = []) { const ids = [a.id, b.id], cast = [a, b], used = [], tone = [], who = [], lines = part.map(([w, t], i) => { const m = t.match(/^\{(\w+)\}$/); if (!m) { who.push(w); tone.push(''); return t; } let n = w; if (w && others.length && i < part.length - 1 && Math.random() < .45) { const c = any(others); n = ids.indexOf(c.id); if (n < 0) { n = ids.push(c.id) - 1; cast.push(c); } } const l = EAR[temperOf(cast[n])][m[1]], q = l.filter(s => !used.includes(s)), s = any(q.length ? q : l); used.push(s); who.push(n); tone.push(m[1]); return s; });
    let t = 0; return { a: a.id, b: b.id, ids, lines, who, tone, end: lines.map((s, i) => { const v = spokenFor(cast[who[i]], s); return t = Math.round((t + (v ? v + .42 : long(s))) * 100) / 100; }), t: 0, ...x }; }
  // Which line is being said, or -1 when they've finished
  const at = k => { if (!k.end) { const i = Math.floor(k.t / 3.6); return i < k.lines.length ? i : -1; } for (let i = 0; i < k.end.length; i++) if (k.t < k.end[i]) return i; return -1; };
  const speaker = k => { const i = at(k); return i < 0 ? null : k.ids ? k.ids[k.who[i]] : i % 2 ? k.b : k.a; }, line = k => { const i = at(k); return i < 0 ? '' : k.lines[i]; }, over = k => k.t > (k.end ? k.end[k.end.length - 1] : 3.6 * k.lines.length) + .8, mood = k => { const i = at(k); return i < 0 || !k.tone ? '' : k.tone[i]; };

  /* F: this player's evenings so far, kept in the saved game. tale: how many pieces of each story have been told. night: when the last one was. said: what has been used, and on which day. q: what each has asked you, and what you said. */
  const book = S => { const F = S.saga.fire || (S.saga.fire = { tale: {}, night: {}, said: {}, ev: {}, was: {}, tonight: 0, n: 0, last: '' }); if (!F.q) F.q = {}; return F; };
  const answer = (S, id, i) => { const q = book(S).q; q[id] = { n: S.e.n, c: i }; };

  /* Things worth remarking on. Looked at now and then; each is remembered with the moment it happened. */
  function notice(S) { const F = book(S), W = F.was, me = S.me, H = S.house[me], n = {}, T = S.tally || {}; n.dead = (S.dead || []).filter(d => (d.house === me || d.born === me) && !d.hung).length; n.ours = S.units.filter(u => u.born === me && u.house === me).length; n.captive = T.bound || 0; n.taken = S.units.filter(u => u.born === me && u.house !== me && u.st === 'captive').length; n.exec = T.killed || 0; n.build = Object.values(H.works).filter(v => v >= 1).length; n.place = Object.keys(S.places).length; n.war = Object.keys(S.war).filter(k => k.includes(me)).length; n.won = S.units.reduce((s, u) => s + (u.house === me ? u.ko || 0 : 0), 0);
    const hit = k => { F.ev[k] = Math.round(S.t); }; if (W.build != null) { if (n.dead > W.dead) hit('dead'); if (n.taken > W.taken) hit('taken'); if (n.ours > W.ours && W.taken > n.taken) hit('back'); if (n.captive > W.captive) hit('captive'); if (n.exec > W.exec) hit('exec'); if (n.build > W.build) hit('build'); if (n.place > W.place) hit('place'); if (n.won > W.won) hit('won'); if (n.war > W.war) hit('war'); if (n.war < W.war) hit('truce'); } F.was = n;
    if (S.wx.kind === 'blizzard') hit('storm'); if (S.wild && S.e.night && S.wild.heard) hit('wolves'); if (S.wild && S.wild.A.some(a => a.k === 'bear' && !a.in && Sim.visible(S, a))) hit('bear'); if (H.food < 26) hit('hungry'); else if (H.food > 128) hit('plenty'); const N = S.nights; if (S.e.n === Math.ceil(N / 2)) hit('half'); if (S.e.n >= N - 1) hit('last'); }
  const AGE = { dead: 1.6, won: 1, taken: 1.4, back: 1, captive: 1, exec: 1, wolves: .6, bear: .8, storm: .5, hungry: .3, plenty: .3, build: .8, place: .8, war: 1, truce: 1, half: .5, last: 1.2 }, GRAVE = { dead: 5, exec: 4, taken: 3, back: 3, war: 2, truce: 2, won: 2, last: 2 }, PLAIN = ['wolves', 'bear', 'storm', 'half', 'last'];
  const need = (i, N) => 1 + Math.floor(i * Math.max(0, N - 3) / 5.7); // which night each piece of a story may be told from

  /* Pick something for the people within earshot to say. fire: they're sitting round it at night, which is when stories get told and questions get asked. */
  function choose(S, near, fire) { const F = book(S), day = S.e.n, N = S.nights, CY = Sim.CYCLE, sworn = u => u.st === 'sworn', told = k => F.said[k], fresh = (k, d) => told(k) == null || day - told(k) >= d, bag = { ev: [], tale: [], ask: [], pair: [], back: [], low: [] }; if (F.n !== day) { F.n = day; F.tonight = 0; }
    const pals = a => near.filter(b => b !== a && Sim.D(a, b) < (fire ? 7.5 : 5.5)), add = (k, w, f) => bag[k].push([w, f]), cap = N < 12 ? 5 : 3;
    for (const a of near) { const me = K(a), w = WHO[me], bs = pals(a); if (!w || !bs.length) continue; const partner = i => { const m = i != null && mate(me, i), c = m && bs.find(b => K(b) === m && sworn(b)); if (c) return c; const l = bs.filter(b => b.id !== F.last), s = l.filter(sworn); return any(s.length ? s : l.length ? l : bs); }, rest = b => bs.filter(c => c !== b), ease = sworn(a) || a.trust > 40, again = F.last === a.id ? .2 : 1, gone = away(a);
      // what has just happened
      if (!(gone && (me === 'p0' || me === 'p2'))) for (const k in F.ev) if (w.on[k] && S.t - F.ev[k] < CY * (AGE[k] || .8) && fresh(me + k, GRAVE[k] ? 5 : 12) && (ease || PLAIN.includes(k)) && here(S, [[0, w.on[k]]], me)) add('ev', (GRAVE[k] || 1) * (S.t - F.ev[k] < CY * .4 ? 1.6 : 1) * again, () => { const b = partner(), kb = K(b), wb = WHO[kb], P = [[0, w.on[k]]]; F.said[me + k] = day; if (wb && wb.on[k] && fresh(kb + k, 12) && Math.random() < .5 && (sworn(b) || b.trust > 40) && here(S, [[0, wb.on[k]]], kb)) { F.said[kb + k] = day; P.push([1, wb.on[k]]); } else P.push([1, '{ev}']); return make(S, a, b, P, { k: 'ev' }); });
      { const sad = bs.find(b => sworn(b) && b.trust < 34); if (sad && sworn(a) && fresh(me + 'sad', 6)) add('low', again, () => { F.said[me + 'sad'] = day; return make(S, a, sad, [[0, w.on.sad], [1, '{quiet}']], { k: 'ev' }); }); }
      // the one they walked out over
      { const c = (S.choice || []).find(c => c.w === me); if (fire && c && c.l && w.on.chose && sworn(a) && !told(me + 'chose')) add('ev', 3.2, () => { F.said[me + 'chose'] = day; return make(S, a, partner(), [[0, w.on.chose.replace(/\{x\}/g, c.l)], [1, '{quiet}']], { k: 'ev' }); });
        if (fire && c && a.sav && w.on.after && sworn(a) && told(me + 'chose') && day - F.said[me + 'chose'] > 1.5 && !told(me + 'after')) add('ev', 2.4, () => { F.said[me + 'after'] = day; return make(S, a, partner(), [[0, w.on.after], [1, '{quiet}']], { k: 'ev' }); }); }
      if (fire && ease) {
        // a piece of their story: one a night from each of them, and only so many in an evening. A piece that can't be told any more is passed over.
        let i = F.tale[me] || 0; const can = p => !(p.own && gone) && here(S, p, me); while (i < w.tale.length && !can(w.tale[i]) && day > need(i, N) + 1) F.tale[me] = ++i;
        if (i < w.tale.length && day >= need(i, N) && F.night[me] !== day && F.tonight < cap && can(w.tale[i])) add('tale', again * (1 + day - need(i, N)), () => { const b = partner(i); F.tale[me] = i + 1; F.night[me] = day; F.tonight++; return make(S, a, b, w.tale[i], { k: 'tale', id: me, i }, rest(b)); });
        const z = (day - 1) / Math.max(1, N - 1), st = z < .34 ? 'e' : z < .7 ? 'm' : 'l'; if (w.ask[st] && !told(me + st) && can(w.ask[st])) add('ask', again, () => { F.said[me + st] = day; return make(S, a, partner('eml'.indexOf(st)), w.ask[st], { k: 'ask' }); });
        // what they made of the answer you gave them
        const q = F.q[me]; if (q && q.c != null && !q.b && day >= q.n + Math.min(3, Math.ceil(N / 7)) && w.q.o[q.c]) add('back', again, () => { q.b = day; return make(S, a, partner(q.c), w.q.o[q.c].later, { k: 'back' }); }); }
      // the way these two are with each other
      for (const b of bs) { const key = me + K(b), l = PAIR[key]; if (!l || !sworn(a) || !sworn(b)) continue; const i = F.said[key + 'n'] || 0; if (i >= l.length || i && (day - (told(key) || 0) < 3 || day < 1 + N * .55 * i / l.length) || !here(S, l[i], me)) continue; add('pair', 1, () => { F.said[key] = day; F.said[key + 'n'] = i + 1; return make(S, a, b, l[i], { k: 'pair' }); }); } }
    const roll = l => { let z = Math.random() * l.reduce((s, p) => s + p[0], 0); for (const p of l) if ((z -= p[0]) <= 0) return p; return l[l.length - 1]; }, heavy = Math.max(0, ...bag.ev.map(p => p[0]));
    const W = { ev: fire ? 1.4 + heavy * .7 : 3, tale: [6, 3.4, 2, 1.4, 1][F.tonight] || 0, ask: 1.9, pair: fire ? 1.6 : 3, back: 4, low: 2.4 }, kinds = Object.keys(bag).filter(k => bag[k].length && W[k] > 0).map(k => [W[k], bag[k]]); if (!kinds.length) return null; const k = roll(roll(kinds)[1])[1](); F.last = k.a; return k; }

  // Now and then somebody has a question for you. One each, once their story has begun, and not two nights running.
  function wonder(S, near) { const F = book(S), day = S.e.n, N = S.nights, gap = N > 14 ? 2 : 1; if (day < 2 || day - (F.asked || -9) < gap) return null; const l = near.filter(u => u.st === 'sworn' && !away(u) && WHO[K(u)] && WHO[K(u)].q && !F.q[K(u)] && F.tale[K(u)] >= 1 && F.tale[K(u)] < 6); if (!l.length) return null; const a = any(l); F.asked = day; F.q[K(a)] = { n: day }; return a; }
  const spoken = t => [...t.matchAll(/\u201c([^\u201d]+)\u201d/g)].map(m => m[1]).reduce((a, b) => a.endsWith(',') && b[0] !== b[0].toLowerCase() ? a.slice(0, -1) + '. ' + b : a + ' ' + b);

  // Everything told so far, person by person, for reading back
  function told(S) { const F = S.saga.fire; if (!F) return []; const out = []; for (const id in WHO) { const w = WHO[id], n = Math.min(w.tale.length, F.tale[id] || 0), q = F.q && F.q[id]; if (!n && !(q && q.c != null)) continue; out.push({ id, title: w.title, n, of: w.tale.length, parts: w.tale.slice(0, n).map(p => p.filter(([, t]) => t[0] !== '{')), q: q && q.c != null && w.q.o[q.c] ? { ask: spoken(w.q.text), said: w.q.o[q.c].label, reply: w.q.o[q.c].reply, later: q.b ? w.q.o[q.c].later.filter(([, t]) => t[0] !== '{') : null } : null }); } return out; }

  const COUNT = () => { let n = 0; for (const k in WHO) { const w = WHO[k]; for (const p of w.tale) n += p.length; for (const q in w.ask) n += w.ask[q].length; n += Object.keys(w.on).length; if (w.q) { n++; for (const o of w.q.o) n += 2 + o.later.length; } } for (const k in PAIR) for (const p of PAIR[k]) n += p.length; for (const k in EAR) for (const q in EAR[k]) n += EAR[k][q].length; return n; };
  return { api, mate, WHO, PAIR, EAR, COUNT, choose, wonder, answer, notice, make, at, speaker, line, mood, over, book, need, told, spoken };
})();
if (typeof module !== 'undefined') module.exports = Fireside;
