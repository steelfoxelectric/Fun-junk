// Volt's radio call at the end of each chapter, and her short messages while you play Chapters 2 to 4. Picture: volt.jpg (cropped from the owner's concept art). Voice: volt.mp3 (Chapter 1) and volt2.mp3, volt3.mp3 and volt4.mp3 (one per chapter), all lines in one file each (computer-made with the Supertonic 3 model, OpenRAIL-M license, voice F1, pitched up a little).
// With sound off, or if the voice can't load, the words still play out on screen at the same pace.
import {sfx,voice,voiceStop} from './sound.js';
const LINES={ // words, start and length in volt.mp3 (seconds), and how long she waits before the next line if it isn't the usual .7
  power:["Really? You shut down the whole block, just to open a door?",0.25,3.084,1.3],
  boom:["So that was your quiet entrance? The whole city heard you.",3.584,2.877,1.3],
  a:["Relax, Flint. I'm on your side. My name is Volt.",6.711,3.087],
  b:["I used to work for Fuzz Tech Industries. I wrote the code inside those bears.",10.048,4.743],
  c:["Then I found out what they were really building. I spoke up, so they got rid of me.",15.04,4.465],
  d:["Now I'm going to take them down. And you just kicked in their back door.",19.755,3.608],
  e:["Their war room is right through there. I left you my rifle. Don't scratch it.",23.613,4.03],
  i1:["That's my chip rifle. One chip, and he'll hug the nearest bear to pieces.",0.25,3.888],
  i2:["The plans are on that big map table. Get them, and get out.",4.388,3.064],
  pop:["See? Best code I ever wrote.",7.702,1.726],
  got:["Got the plans! Now run, the whole squad knows you're here.",9.678,3.37],
  e1:["I'm reading the plans now. Flint, this isn't a recall.",13.298,3.024],
  e2:["They want one of these bears in every home in the city. They call it Operation Bedtime.",16.572,4.967],
  e3:["We have three days to stop it. Get some sleep. And maybe check under the bed.",21.79,4.868],
  s1:["This is Fuzz Tech Tower. The control room is at the top. Find a way upstairs.",0.25,5.434],
  s2:["Hear that lullaby? It puts the bears to sleep. When it stops, hide.",5.934,4.457],
  k1:["That's one lock. Two more, and the elevator is yours.",10.642,2.764],
  k3:["All three! Now call the elevator. Fair warning, it isn't quiet.",13.656,4.832],
  lift:["It's coming! Keep moving, Flint!",18.738,2.1],
  f1:["You're in. Next stop, the top floor.",21.089,2.058,1.1],
  f2:["Flint, there's something I didn't tell you. The bears aren't the weapon. The lullaby is.",23.397,5.171,1.1],
  f3:["It works on people, too. One song, and the whole city does what it's told.",28.818,4.101],
  f4:["I know, because I wrote it. So I'm the only one who can shut it off.",33.169,3.821],
  o1:["This is it, Flint, the control room. That giant music box is playing my lullaby.",0.25,5.497],
  o2:["It works on you too. If you get sleepy, get inside a quiet booth.",5.997,3.83],
  p1:["Nice. That's one switch off. I'll light up the next one.",10.078,3.274],
  p2:["One more. You're doing great. Don't yawn.",13.601,2.168],
  p3:["That's all three! It should be shutting down. Why isn't it shutting down?",16.02,4.787],
  b1:["Oh no. That's Number One, the first bear they ever made. My chips won't work on him.",21.056,4.863],
  b2:["He hugs whatever he runs into. So get behind the music box!",26.169,3.786],
  h1:["It's cracking! Make him do that again!",30.205,2.447],
  h2:["One more hit, Flint!",32.902,1.071],
  g1:["Listen. It's quiet. The whole city is waking up.",34.223,2.824],
  g2:["I've had that song stuck in my head for three years. Thank you, Flint.",37.297,4.07,1.2],
  g3:["Wait. Somebody made a copy of it last night, from inside this building.",41.617,4.324,1.2],
  g4:["And Flint? They signed it with my name.",46.192,2.263]
};
const $=i=>document.getElementById(i);let q=[],cur=null,t=0,wait=0,done=null,shown=-1,age=0;
export const calling=()=>!!done;
export function call(keys,then){q=keys.map(k=>LINES[k]);cur=null;wait=.9;age=0;done=then;$('rdW').textContent='';$('radio').style.display='flex';document.body.classList.add('call');$('radio').classList.remove('talk');sfx('radio');}
export function endCall(){if(!done)return;const f=done;done=null;q=[];cur=null;voiceStop();sfx('radioOff');$('radio').style.display='none';document.body.classList.remove('call');f();}
export function updCall(dt){if(!done)return;age+=dt;
  if(!cur){if((wait-=dt)>0)return;if(!q.length){endCall();return;}cur=q.shift();t=0;shown=-1;voice(cur[1],cur[2]);$('radio').classList.add('talk');}
  t+=dt;const w=cur[0].split(' '),n=Math.min(w.length,Math.ceil(t/(cur[2]*.92)*w.length));if(n!==shown){shown=n;$('rdW').textContent=w.slice(0,n).join(' ');}
  if(t>=cur[2]){wait=q.length?cur[3]||.7:1.3;cur=null;$('radio').classList.remove('talk');}}
// a short message in a small box; the game keeps running
let cq=[],cc=null,ct=0,cw=0;
export function chat(...keys){cq=keys.map(k=>LINES[k]);cc=null;cw=.25;voiceStop();}
export function endChat(){cq=[];if(cc)voiceStop();cc=null;const m=$('mini');if(m)m.style.display='none';}
export function updChat(dt){const m=$('mini');if(!cc){if(!cq.length||(cw-=dt)>0)return;cc=cq.shift();ct=0;$('miniT').textContent=cc[0];m.style.display='flex';sfx('beep');voice(cc[1],cc[2]);}
  ct+=dt;if(ct>cc[2]+.7){cc=null;cw=.1;if(!cq.length)m.style.display='none';}}
$('radio').addEventListener('click',()=>{if(age>.8)endCall();});
