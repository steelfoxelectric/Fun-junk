// Volt's radio call at the end of each chapter, and her short messages while you play Chapters 2 to 4. Fox answers in text only. Pictures: fox.jpg and volt.jpg (cropped from the owner's concept art). Voice: volt.mp3 (Chapter 1) and volt2.mp3, volt3.mp3 and volt4.mp3 (one per chapter), all lines in one file each (computer-made with the Supertonic 3 model, OpenRAIL-M license, voice F1, pitched up a little).
// With sound off, or if the voice can't load, the words still play out on screen at the same pace.
import {sfx,voice,voiceStop} from './sound.js';
const LINES={ // words, start and length in the voice file (seconds), how long the next line waits, who (Volt if left out), a sound to play first
  power:["You shut down the whole block. To open one door.",0.25,2.92,1.1],
  boom:["So much for the quiet way in.",3.42,1.59,1.1],
  a:["Easy, Fox. If I wanted you caught, you'd be caught. My name is Volt.",5.26,4.53,0.7],
  b:["I used to work for Fuzz Tech. I wrote the code inside those bears.",10.04,4.21,0.7],
  c:["It's bigger than money. They're the reason your whole street won't wake up.",14.5,4.03,0.7],
  d:["Not from out here. But the answer is in their war room, right through that door.",18.78,4.89,0.7],
  e:["I left you a rifle in there. Bring it back in one piece.",23.92,3.19,0.7],
  i1:["One chip, and he turns on whoever is closest. I'm not proud of it.",0.25,4.0,0.7],
  i2:["The plans are on the map table. That's what you came for.",4.5,2.76,0.7],
  pop:["Huh. That still works.",7.51,1.48,0.7],
  got:["That's it. Now get the hell out of there.",9.24,2.23,0.7],
  e1:["I'm looking at the plans. Eleven hundred homes so far. And that was just the test.",11.72,5.13,0.7],
  e2:["In three days, every home in the city gets a bear. They call it Operation Bedtime.",17.1,5.42,0.7],
  e3:["Yeah, they do that. Get to their tower, Fox. I'll explain on the way up.",22.77,4.69,0.7],
  s1:["This is their showroom. The control room is at the top, so you need that elevator.",0.25,4.91,0.7],
  s2:["When the lullaby plays, they sleep. When it stops, don't be standing there.",5.41,4.6,0.7],
  k1:["That's one lock. Two to go.",10.26,1.45,0.7],
  k3:["That's all of them. Call the elevator. It's loud, so be ready.",11.96,3.71,0.7],
  lift:["Almost there. Stay alive, Fox.",15.92,2.05,0.7],
  f1:["The bears are just speakers. It's the song that puts people under.",18.22,3.72,0.7],
  f2:["Once you're under, you stay under. You do whatever it tells you, until somebody shuts it off.",22.19,5.52,0.5],
  f3:["Because I wrote it.",27.96,0.91,1.4],
  f4:["I can shut it off. After that, you can hate me all you want.",29.12,3.72,0.7],
  o1:["That machine sends the song to every bear they've given out. In three days, that's every home in the city.",0.25,6.01,0.7],
  o2:["Up here it's at full strength, so it'll work on you too. When it's about to start, get in a booth. The guards can't go in there.",6.51,7.45,0.7],
  p1:["That's one. Keep going.",14.21,1.38,0.7],
  p2:["One left. Stay with me, Fox.",15.84,1.87,0.7],
  p3:["That's all three. It can't touch you now, but it's still playing through the bears. We have to break it.",17.96,6.04,0.7],
  b1:["Oh no. That's Number One, the first bear they ever built. My chips won't touch him.",24.25,4.93,0.7],
  b2:["Once he starts running, he can't stop. Keep that machine between you.",29.43,4.3,0.7],
  h1:["It's cracking. Make him do that again.",33.98,2.3,0.7],
  h2:["One more. Finish it.",36.53,1.55,0.7],
  g1:["Listen. It's off. It's finally off.",38.33,2.23,0.7],
  g2:["Go home, Fox. Get some sleep.",40.81,2.26,0.7],
  g3:["Wait. Somebody copied the song last night, from inside the building.",43.32,3.98,1.2],
  g4:["They signed it with my name.",47.55,1.27,1.2],
  w1:["Keep those earmuffs on. The song just came back, and it's coming from the street.",0.25,4.73,0.7],
  w2:["Everyone out here is asleep. If a bear looks at you, act like them.",5.23,4.25,0.7],
  w3:["That gate only opens for sleepwalkers. Or for whoever wired it.",9.73,4.25,0.7],
  w4:["The gate's off. Nice work, Fox.",14.23,2.02,0.7],
  w5:["He has your wiring maps in that truck, Fox. Every fuse box in the city.",16.5,4.85,0.9],
  w6:["He isn't running away. He's making deliveries.",21.6,2.79,0.7],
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
  xi:["I ran the power for that thing. I asked what needed so much. They said a night light.",-1,5,.9,'fox'],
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
