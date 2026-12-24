// Volt's radio call at the end of each chapter, and her short messages while you play Chapters 2 to 4. Fox answers in text only. Pictures: fox.jpg and volt.jpg (cropped from the owner's concept art). Voice: volt.mp3 (Chapter 1) and volt2.mp3, volt3.mp3 and volt4.mp3 (one per chapter), all lines in one file each (computer-made with the Supertonic 3 model, OpenRAIL-M license, voice F1, pitched up a little).
// With sound off, or if the voice can't load, the words still play out on screen at the same pace.
import {sfx,voice,voiceStop} from './sound.js';
const LINES={ // words, start and length in the voice file (seconds), how long the next line waits, who (Volt if left out), a sound to play first
  power:["You shut down the whole block. To open one door.",0.25,2.92,1.1],
  boom:["So much for the quiet way in.",3.42,1.59,1.1],
  a:["Easy, Fox. If I wanted you caught, you'd be caught. My name is Volt.",5.26,4.53,0.7],
  b:["I used to work for Fuzz Tech. I wrote the code inside those bears.",10.04,4.21,0.7],
  c:["I know what's wrong with him. And he's not the only one. They're testing it on your whole neighborhood.",14.5,5.79,0.7],
  d:["Not from out here. But the answer is in their war room, right through that door.",20.54,4.89,0.7],
  e:["I left you a rifle in there. Bring it back in one piece.",25.68,3.19,0.7],
  i1:["One chip, and he turns on whoever is closest. I'm not proud of it.",0.25,4.0,0.7],
  i2:["The plans are on the map table. That's what you came for.",4.5,2.76,0.7],
  pop:["Huh. That still works.",7.51,1.48,0.7],
  got:["That's it. Now get the hell out of there.",9.24,2.23,0.7],
  e1:["I'm looking at the plans. Eleven hundred homes so far. And that was just the test.",11.72,5.13,0.7],
  e2:["In three days, every home in the city gets a bear. They call it Operation Bedtime.",17.1,5.42,0.7],
  e3:["No. He wouldn't. Get to their tower, Fox. I'll explain on the way up.",22.77,4.36,0.7],
  s1:["This is their showroom. The control room is at the top, so you need that elevator.",0.25,4.91,0.7],
  s2:["When the lullaby plays, they sleep. When it stops, don't be standing there.",5.41,4.6,0.7],
  k1:["That's one lock. Two to go.",10.26,1.45,0.7],
  k3:["That's all of them. Call the elevator. It's loud, so be ready.",11.96,3.71,0.7],
  lift:["Almost there. Stay alive, Fox.",15.92,2.05,0.7],
  f1:["It was never the bears. It's the song.",18.22,2.13,0.7],
  f2:["It gets inside your head. After a while you do whatever it tells you. Awake or not.",20.6,5.31,0.5],
  f3:["Because I wrote it.",26.16,0.91,1.4],
  f4:["I can shut it off. After that, you can hate me all you want.",27.32,3.72,0.7],
  o1:["There it is. That machine is what's keeping your brother asleep.",0.25,3.42,0.7],
  o2:["It'll work on you too. When your eyes get heavy, get inside a booth.",3.92,4.1,0.7],
  p1:["That's one. Keep going.",8.27,1.38,0.7],
  p2:["One left. Stay with me, Fox.",9.9,1.87,0.7],
  p3:["That's all three. It should be dying. Why the hell isn't it dying?",12.02,3.92,0.7],
  b1:["Oh no. That's Number One, the first bear they ever built. My chips won't touch him.",16.19,4.93,0.7],
  b2:["Once he starts running, he can't stop. Keep that machine between you.",21.37,4.3,0.7],
  h1:["It's cracking. Make him do that again.",25.92,2.3,0.7],
  h2:["One more. Finish it.",28.47,1.55,0.7],
  g1:["Listen. It's off. It's finally off.",30.27,2.23,0.7],
  g2:["Go home, Fox. Go see him.",32.75,1.73,0.7],
  g3:["Wait. Somebody copied the song last night, from inside the building.",34.73,3.98,1.2],
  g4:["They signed it with my name.",38.96,1.27,1.2],
  // Fox and his brother speak in text only: no voice, so no start time
  n1:["My little brother Kit has been asleep for eleven days.",-1,3.4,.9,'fox'],
  n2:["Last night he sat up and said, \"We hold you close.\" His eyes were shut.",-1,4.6,1,'fox'],
  n3:["That's printed on the bear he got in the mail. So I'm going to go talk to the people who made it.",-1,5.4,.9,'fox'],
  xb:["Then you know what's wrong with my brother.",-1,2.4,.6,'fox'],
  xc:["Can you wake him up?",-1,1.5,.6,'fox'],
  xe:["I burned his bear. He still won't wake up.",-1,2.6,.8,'fox'],
  xf:["All right. Explain.",-1,1.3,.7,'fox'],
  xg:["And how would you know that?",-1,1.7,1.3,'fox'],
  xp:["Hold on. My phone.",-1,1.6,.6,'fox','ring'],
  kit:["Fox? Why am I on the floor? I'm starving.",-1,3,.9,'kit'],
  xh:["Stay right there. I'm coming home.",-1,2.4,.9,'fox'],
  xv:["Volt. Was it you?",-1,1.8,1.6,'fox']
};
const $=i=>document.getElementById(i);let q=[],cur=null,t=0,wait=0,done=null,shown=-1,age=0;
const WHO={volt:['VOLT//9','volt.jpg'],fox:['FOX','fox.jpg'],kit:['KIT','']};
function face(l){const w=l&&l[4]||'volt',r=$('radio'),i=r.querySelector('img');r.classList.toggle('fox',w==='fox');r.classList.toggle('kit',w==='kit');r.querySelector('b').textContent=WHO[w][0];if(WHO[w][1])i.src='./'+WHO[w][1];i.alt=WHO[w][0];}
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
