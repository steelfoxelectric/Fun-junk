// Volt's radio call at the end of each chapter, and her short messages while you play Chapters 2 to 4. Fox answers in text only. Pictures: fox.jpg and volt.jpg (cropped from the owner's concept art). Voice: volt.mp3 (Chapter 1) and volt2.mp3, volt3.mp3 and volt4.mp3 (one per chapter), all lines in one file each (computer-made with the Supertonic 3 model, OpenRAIL-M license, voice F1, pitched up a little).
// With sound off, or if the voice can't load, the words still play out on screen at the same pace.
import {sfx,voice,voiceStop} from './sound.js';
const LINES={ // words, start and length in the voice file (seconds), how long the next line waits, who (Volt if left out), a sound to play first
  power:["You killed power to the whole block. Just to open one door.",0.25,3.28,1.1],
  boom:["So much for the quiet way in.",3.78,1.59,1.1],
  a:["Easy, Fox. If I wanted you caught, you'd be caught. Name's Volt.",5.62,4.15,0.7],
  b:["I used to work for Fuzz Tech. Wrote the code inside those bears.",10.02,3.89,0.7],
  c:["It's bigger than a paycheck. They're why your whole street won't wake up.",14.16,3.51,0.7],
  d:["Not from out here. Their war room's right through that door. Start there.",17.92,4.66,0.7],
  e:["Left you a rifle inside. Try not to scratch it.",22.83,3.12,0.7],
  i1:["One chip and he turns on whoever's closest. Not my proudest patch.",0.25,4.19,0.7],
  i2:["Plans are on the map table. Grab 'em.",4.69,2.21,0.7],
  pop:["Huh. That still works.",7.15,1.48,0.7],
  got:["Got 'em. Now get the hell out of there.",8.88,2.14,0.7],
  e1:["I'm reading the plans now. Eleven hundred homes, and that was just the beta test.",11.27,4.77,0.7],
  e2:["Three days from now, every house in the city gets a bear. They're calling it Operation Bedtime.",16.29,5.86,0.7],
  e3:["Yeah, they do that. Get to Fuzz Tech Tower, Fox. I'll fill you in on the way up.",22.4,5.3,0.7],
  s1:["Welcome to the showroom. Control room's at the top. Grab that elevator.",0.25,4.82,0.7],
  s2:["Lullaby plays, they sleep. Music stops, don't be standing in the open.",5.32,4.15,0.7],
  k1:["One lock down. Two left.",9.72,1.6,0.7],
  k3:["That's all three. Call the elevator, and heads up, it's loud.",11.57,3.38,0.7],
  lift:["Almost there. Try not to get hugged.",15.2,2.12,0.7],
  f1:["The bears are just speakers. It's the song that puts people under.",17.57,3.72,0.7],
  f2:["Once you're under, you stay under. You do whatever it tells you until somebody kills the signal.",21.54,5.63,0.5],
  f3:["Because I wrote it.",27.42,0.91,1.4],
  f4:["I can shut it off. After that, you can hate me all you want.",28.58,3.72,0.7],
  o1:["That's the transmitter. Three days from now, it hits every house in the city.",0.25,4.65,0.7],
  o2:["Up here it's full strength, so it'll knock you out too. When it winds up, duck in a booth. The bears can't follow you in.",5.15,7.36,0.7],
  p1:["One down. Don't get comfortable.",12.76,1.85,0.7],
  p2:["One left. Stay awake, Fox.",14.86,1.93,0.7],
  p3:["All three switches off. It can't touch you now, but it's still broadcasting to the bears. Break the machine.",17.04,5.98,0.7],
  b1:["Okay, problem. That's Number One, their first prototype. My chips won't even scratch him.",23.27,5.69,0.7],
  b2:["Once he gets moving, he can't steer. Keep that machine between you.",29.21,4.26,0.7],
  h1:["It's cracking. Bait him into it again.",33.72,2.43,0.7],
  h2:["One more hit. Finish it.",36.4,1.6,0.7],
  g1:["Listen. It's off. It's finally off.",38.25,2.23,0.7],
  g2:["Go home, Fox. Get some sleep.",40.73,2.26,0.7],
  g3:["Wait, stop. Somebody copied the song last night, from inside the building.",43.24,4.76,1.2],
  g4:["And they signed it with my name.",48.25,1.59,1.2],
  w1:["Keep those earmuffs on. The song's back, and it's coming from the street.",0.25,4.42,0.7],
  w2:["Everyone out here's asleep. Bear looks at you, blend in and act like them.",4.92,4.73,0.7],
  w3:["That gate only opens for sleepwalkers. Or the guy who wired it.",9.9,3.9,0.7],
  w4:["Gate's dead. Always nice watching a pro work.",14.05,2.88,0.7],
  w5:["He's got your wiring maps in that truck, Fox. Every fuse box in the city.",17.18,4.67,0.9],
  w6:["He isn't running away. He's making deliveries.",22.1,2.79,0.7],
  ya:["That was my truck.",-1,1.5,.7,'fox'],
  yb:["That was my bear.",-1,1.5,1.2,'fox'],
  yc:["He used his turn signal.",-1,1.9,.9,'fox'],
  // Fox and his customer speak in text only: no voice, so no start time
  n1:["I'm an electrician. I wired that tower. Six months of nights.",-1,3.9,.9,'fox'],
  n2:["They sent me a bear instead of a check. I left it in the truck.",-1,4.1,1,'fox'],
  n3:["Now my whole street won't wake up, and I still haven't been paid.",-1,4.2,.9,'fox'],
  xb:["Do they owe you money too?",-1,1.7,.6,'fox'],
  xc:["Can you shut it off?",-1,1.5,.6,'fox'],
  xe:["Mine started humming, so I threw it in the river. It walked back to the truck.",-1,4.8,.9,'fox'],
  xf:["All right. Explain.",-1,1.3,.7,'fox'],
  xg:["And how would you know that?",-1,1.7,1.3,'fox'],
  xp:["Hold on. My phone.",-1,1.6,.6,'fox','ring'],
  cp:["Is this the electrician? The whole block's been out since midnight.",-1,4,1,'cust'],
  cb:["Is this the electrician? Something exploded on my street.",-1,3.6,1,'cust'],
  xh:["Could be anything. I'll come take a look.",-1,2.7,1,'fox'],
  xi:["I ran the power for that thing. Asked what needed that much juice. They said a night light.",-1,5.2,.9,'fox'],
  xw:["My name's on all the wiring.",-1,1.9,1.2,'fox'],
  xv:["Volt. Was it you?",-1,1.8,1.6,'fox']
};
const $=i=>document.getElementById(i);let q=[],cur=null,t=0,wait=0,done=null,shown=-1,age=0;
const WHO={volt:['VOLT//9','volt.jpg'],fox:['FOX','fox.jpg'],cust:['CUSTOMER','']};
function face(l){const w=l&&l[4]||'volt',r=$('radio'),i=r.querySelector('img');r.classList.toggle('fox',w==='fox');r.classList.toggle('cust',w==='cust');r.querySelector('b').textContent=WHO[w][0];if(WHO[w][1])i.src='./'+WHO[w][1];i.alt=WHO[w][0];}
new Image().src='./fox.jpg';
export const calling=()=>!!done;
export function call(keys,then){q=keys.map(k=>LINES[k]);cur=null;wait=.9;age=0;done=then;$('rdW').textContent='';face(q[0]);$('radio').style.display='flex';document.body.classList.add('call');$('radio').classList.remove('talk');sfx('radio');}
export function endCall(){if(!done)return;const f=done;done=null;q=[];cur=null;voiceStop();sfx('radioOff');$('radio').style.display='none';document.body.classList.remove('call');f();}
export function updCall(dt){if(!done)return;age+=dt;
  if(!cur){if((wait-=dt)>0)return;if(!q.length){endCall();return;}cur=q.shift();t=0;shown=-1;face(cur);if(cur[5])sfx(cur[5]);if(cur[1]>=0)voice(cur[1],cur[2]);$('radio').classList.add('talk');}
  t+=dt;const w=cur[0].split(' '),n=Math.min(w.length,Math.ceil(t/(cur[2]*.92)*w.length));if(n!==shown){shown=n;$('rdW').textContent=w.slice(0,n).join(' ');}
  if(t>=cur[2]){wait=q.length?cur[3]||.7:1.3;cur=null;$('radio').classList.remove('talk');}}
// a short message in a small box; the game keeps running
let cq=[],cc=null,ct=0,cw=0;
export function chat(...keys){cq=keys.map(k=>LINES[k]);cc=null;cw=.25;voiceStop();}
export function endChat(){cq=[];if(cc)voiceStop();cc=null;const m=$('mini');if(m)m.style.display='none';}
export function updChat(dt){const m=$('mini');if(!cc){if(!cq.length||(cw-=dt)>0)return;cc=cq.shift();ct=0;$('miniT').textContent=cc[0];m.style.display='flex';sfx('beep');voice(cc[1],cc[2]);}
  ct+=dt;if(ct>cc[2]+.7){cc=null;cw=.1;if(!cq.length)m.style.display='none';}}
$('radio').addEventListener('click',()=>{if(age>.8)endCall();});
