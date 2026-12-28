// The radio calls that open and close chapters, and Volt's short messages while you play. Everyone has a voice: one mp3 per chapter (volt.mp3, volt2.mp3 to volt5.mp3) holds every line of that chapter, and the numbers below say where each one starts. Pictures: fox.jpg and volt.jpg (cropped from the owner's concept art).
// With sound off, or if the voice can't load, the words still play out on screen at the same pace.
import {canSkip,noSkip} from './skip.js';
import {sfx,voice,voiceStop,voiceLoading} from './sound.js';
const LINES={ // words, start and length in the voice file (seconds), how long the next line waits, who (Volt if left out), a sound to play first
  // Chapter 1 (rewritten Dec 27). Not recorded yet, so -1: the words show by themselves. A long wait clears the box off the picture
  pa:["You blacked out an entire block to open one door.",-1,2.82,0.48],
  pb:["Nobody heard me.",-1,1.32,0.96,'fox'],
  la:["Was that the quiet way in?",-1,1.76,0.56],
  lb:["It started quiet.",-1,1.32,0.96,'fox'],
  q1:["You never said who you are.",-1,1.7,0.56,'fox'],
  q2:["Volt. I used to work here. They let me go.",-1,2.99,0.56],
  q3:["What for?",-1,0.88,0.48,'fox'],
  q4:["Raising my voice.",-1,1.41,0.8],
  q5:["Huh. Same.",-1,1.2,0.9,'fox'],
  q6:["I read your file. You\u2019re supposed to be retired.",-1,3.0,0.6],
  q7:["I moved somewhere quiet.",-1,1.6,0.6,'fox'],
  q8:["How is it?",-1,0.9,0.7],
  q9:["Too quiet.",-1,1.1,1.1,'fox'],
  r1:["Your street isn\u2019t sleeping. It\u2019s being kept asleep.",-1,3.17,0.56],
  r2:["I saw the antennas.",-1,1.4,0.6,'fox'],
  r3:["Look up.",-1,1.1,5.6],
  r4:["There\u2019s a hum under everything. You\u2019re not supposed to notice it.",-1,3.87,0.88],
  r5:["The tower sends it. The bears play it.",-1,2.99,1.5],
  r6:["One in every bedroom.",-1,1.7,0.9,'fox'],
  r6b:["Unless something\u2019s louder. That\u2019s why they hate loud.",-1,3.1,1],
  r7:["Shut off the tower and they wake up.",-1,2.46,0.64],
  r8:["How do you know all this?",-1,1.58,1.5,'fox'],
  r9:["\u2026Like I said. I used to work here.",-1,2.64,0.88],
  t1:["In and out, Fox. Nobody knows you were there.",-1,2.99,0.56],
  t2:["Absolutely.",-1,1.14,0.72,'fox'],
  t3:["They might know.",-1,1.5,0.8,'fox','crash'],
  // Chapter 2 (rewritten Dec 27). Not recorded yet
  v1:["You\u2019re in. Now find the off switch.",-1,2.4,0.6],
  v2:["You worked here. Where is it?",-1,1.9,0.6,'fox'],
  v3:["They move it. People kept looking for it.",-1,2.7,0.6],
  i1:["One chip scrambles his signal. He\u2019ll hug whoever\u2019s closest.",-1,3.6,0.6],
  i2:["Who builds that?",-1,1.2,0.9,'fox'],
  i3:["\u2026Somebody who used to work here.",-1,2.4,0.6],
  pop:["Huh. That still works.",-1,1.6,0.6],
  m1:["There. The control room. Top floor.",-1,2.4,0.6],
  m2:["This is my street.",-1,1.3,0.6,'fox'],
  m3:["It\u2019s the noise complaints. They started with the loud ones.",-1,3.4,0.6],
  m4:["She does have a great laugh.",-1,1.8,0.6,'fox'],
  m5:["They told me it was a quiet street.",-1,2.1,0.6,'fox'],
  m6:["It is now.",-1,1.1,0.6],
  got:["Leave quietly.",-1,1.2,0.6],
  got2:["I\u2019m on the list, Volt.",-1,1.6,0.6,'fox'],
  n1:["How many are on the list now?",-1,1.9,0.6,'fox'],
  n2:["Everybody.",-1,1.1,0.6],
  z1:["This isn\u2019t the top.",-1,1.4,0.7,'fox'],
  z2:["No. That\u2019s the gift shop.",-1,1.9,0.6],
  s1:["Welcome to the showroom. Control room's at the top. Grab that elevator.",0.20,4.39,0.7],
  s2:["Lullaby plays, they sleep. Music stops, don't be standing in the open.",4.79,5.46,0.7],
  k1:["One lock down. Two left.",10.45,2.21,0.7],
  k3:["That's all three. Call the elevator, and heads up, it's loud.",12.86,3.86,0.7],
  lift:["Almost there. Try not to get hugged.",16.92,2.53,0.7],
  f1:["The bears are just speakers. It's the song that puts people under.",19.65,3.69,0.7],
  f2:["Once you're under, you stay under. You do whatever it tells you until somebody kills the signal.",23.54,5.29,0.5],
  f3:["Because I wrote it.",29.03,1.14,1.4],
  f4:["I can shut it off. After that, you can hate me all you want.",30.37,3.44,0.7],
  o1:["That's the transmitter. Three days from now, it hits every house in the city.",0.20,4.62,0.7],
  o2:["Up here it's full strength, so it'll knock you out too. When it winds up, duck in a booth. The bears can't follow you in.",5.02,7.56,0.7],
  p1:["One down. Don't get comfortable.",12.78,2.46,0.7],
  p2:["One left. Stay awake, Fox.",15.44,2.71,0.7],
  p3:["All three switches off. It can't touch you now, but it's still broadcasting to the bears. Break the machine.",18.35,6.48,0.7],
  b1:["Okay, problem. That's Number One, their first prototype. My chips won't even scratch him.",25.03,6.29,0.7],
  b2:["Once he gets moving, he can't steer. Keep that machine between you.",31.52,4.47,0.7],
  h1:["It's cracking. Bait him into it again.",36.19,2.45,0.7],
  h2:["One more hit. Finish it.",38.83,2.19,0.7],
  g1:["Listen. It's off. It's finally off.",41.22,3.10,0.7],
  g2:["Go home, Fox. Get some sleep.",44.52,2.14,0.7],
  g3:["Wait, stop. Somebody copied the song last night, from inside the building.",46.86,4.63,1.2],
  g4:["And they signed it with my name.",51.69,1.45,1.2],
  w1:["Keep those earmuffs on. The song's back, and it's coming from the street.",0.20,4.14,0.7],
  w2:["Everyone out here's asleep. Bear looks at you, blend in and act like them.",4.54,4.70,0.7],
  w3:["That gate only opens for sleepwalkers. Or the guy who wired it.",9.44,3.95,0.7],
  w4:["Gate's dead. Always nice watching a pro work.",13.59,3.16,0.7],
  w5:["He's got your wiring maps in that truck, Fox. Every fuse box in the city.",16.95,4.17,0.9],
  w6:["He isn't running away. He's making deliveries.",21.32,2.65,0.7],
  ya:["That was my truck.",24.17,1.17,.7,'fox'],
  yb:["That was my bear.",25.54,1.10,1.2,'fox'],
  yc:["He used his turn signal.",26.84,1.47,.9,'fox'],
  // Fox and his customer
  xf:["All right. Explain.",34.01,1.50,.7,'fox'],
  xg:["And how would you know that?",35.71,1.16,1.3,'fox'],
  xp:["Hold on. My phone.",53.35,1.52,.6,'fox','ring'],
  ra:["Why am I outside?",30.11,1.18,.7,'ryker'],
  rb:["You were sleepwalking. Everybody is.",31.49,2.42,.8,'fox'],
  rc:["Are you the electrician? I called about the power.",34.11,2.60,.8,'ryker'],
  rd:["Put these on. Get in the back. Don't touch anything.",36.91,3.01,.8,'fox'],
  re:["Is this going to cost extra?",40.12,1.62,.9,'ryker'],
  rf:["Yes.",41.94,0.72,.5,'fox'],
  yr:["There was a guy in the back.",28.51,1.40,1.1,'fox'],
  cp:["Is this the electrician? The whole block's been out since midnight.",55.07,3.55,1,'cust'],
  cb:["Is this the electrician? Something exploded on my street.",58.82,3.33,1,'cust'],
  xh:["Could be anything. I'll come take a look.",62.35,2.08,1,'fox'],
  xi:["I ran the power for that thing. Asked what needed that much juice. They said a night light.",37.07,4.87,.9,'fox'],
  xw:["My name's on all the wiring.",64.63,1.59,1.2,'fox'],
  xv:["Volt. Was it you?",66.42,1.67,1.6,'fox'],
  // Chapter 6: Ryker in the truck. Not recorded yet
  ta:["It's your customer. I'm in the back of your truck.",-1,2.9,0.8,'ryker'],
  tb:["Who's driving?",-1,1.2,0.8,'fox'],
  tc:["A teddy bear. He's been in a fire.",-1,2.6,1,'ryker'],
  td:["That was me.",-1,1.1,0.9,'fox'],
  te:["He's delivering. Every bear he leaves puts another house under.",-1,3.8,0.7],
  tf:["I can be loud. I've had complaints.",-1,2.6,0.7,'ryker'],
  tg:["Good. If it's on the step, kick it. If it's already inside, wake the house. They'll do the rest.",-1,5.4,0.7],
  th:["Those guards listen for noise. From far off, they come and look. Right in the ear, they fall over.",-1,5.6,0.7],
  ti:["Why can't the driver hear me?",-1,1.8,0.8,'ryker'],
  tj:["I set fire to his ears.",-1,1.6,1,'fox'],
  tk:["Three guards on this one. Holler at one end, work the other.",-1,3.6,0.7],
  tl:["That's the depot. Every bear for this side of the city, and he's parked right above it.",-1,4.8,0.7],
  tm:["Is the handbrake on?",-1,1.3,0.8,'ryker'],
  tn:["It never worked. That's what the wedges are for.",-1,2.8,1,'fox'],
  to:["He didn't even slow down.",-1,1.6,0.9,'ryker'],
  tp:["We've stopped. There's a big gate.",-1,2.2,0.8,'ryker'],
  tq:["What do you see?",-1,1.2,0.8],
  tr:["My street. My whole street. They're building bears.",-1,3.6,1.2,'ryker'],
  ts:["That's the night shift.",-1,1.6,1],
  tt:["Stay in the truck.",-1,1.2,0.8,'fox'],
  tu:["I'm not in the truck.",-1,1.5,0.6,'ryker']
};
// a line that starts at -1 has no recording yet: the words show by themselves
const say=l=>l[1]<0?voiceStop():voice(l[1],l[2]);
const $=i=>document.getElementById(i);let onLine=null,q=[],cur=null,t=0,wait=0,done=null,shown=-1,age=0,rung=false,held=0;
const WHO={volt:['VOLT//9','volt.jpg'],fox:['FOX','fox.jpg'],cust:['CUSTOMER',''],ryker:['RYKER','ryker.jpg']};
function face(l){const w=l&&l[4]||'volt',r=$('radio'),i=r.querySelector('img');r.classList.toggle('fox',w==='fox');r.classList.toggle('cust',w==='cust');r.querySelector('b').textContent=WHO[w][0];if(WHO[w][1])i.src='./'+WHO[w][1];i.alt=WHO[w][0];}
new Image().src='./fox.jpg';
export const calling=()=>!!done;
// cue(key, sound): told as each line starts, and as the sound in front of one plays
export function call(keys,then,cue=null){onLine=cue;$('radio').classList.remove('gap');q=keys.map(k=>LINES[k]);cur=null;wait=.9;age=0;rung=false;held=0;done=then;$('rdW').textContent='';face(q[0]);$('radio').style.display='flex';canSkip(hangUp);document.body.classList.add('call');$('radio').classList.remove('talk');sfx('radio');}
export function endCall(){if(!done)return;const f=done;done=null;q=[];cur=null;voiceStop();sfx('radioOff');$('radio').style.display='none';noSkip(hangUp);document.body.classList.remove('call');f();}
export function updCall(dt){if(!done)return;age+=dt;
  if(!cur){if((wait-=dt)>0)return;if(!q.length){endCall();return;}
    if(q[0][5]&&!rung){rung=true;sfx(q[0][5]);if(onLine)onLine(nameOf(q[0]),true);wait=1.5;return;} // let the phone ring first
    if(voiceLoading()&&(held+=dt)<2.5)return; // the very first call can beat the download
    rung=false;cur=q.shift();t=0;shown=-1;$('radio').classList.remove('gap');face(cur);say(cur);if(onLine)onLine(nameOf(cur),false);$('radio').classList.add('talk');}
  t+=dt;const w=cur[0].split(' '),n=Math.min(w.length,Math.ceil(t/(cur[2]*.92)*w.length));if(n!==shown){shown=n;$('rdW').textContent=w.slice(0,n).join(' ');}
  if(t>=cur[2]){wait=q.length?cur[3]||.7:1.3;if(q.length&&wait>2)$('radio').classList.add('gap');cur=null;$('radio').classList.remove('talk');}}
// a short message in a small box; the game keeps running
let cq=[],cc=null,ct=0,cw=0;
export function chat(...keys){cq=keys.map(k=>LINES[k]);cc=null;cw=.25;voiceStop();}
export const chatNow=()=>cc?Object.keys(LINES).find(k=>LINES[k]===cc):cq.length?'-':'';
export function endChat(){cq=[];if(cc)voiceStop();cc=null;const m=$('mini');if(m)m.style.display='none';}
export function updChat(dt){const m=$('mini');if(!cc){if(!cq.length||(cw-=dt)>0)return;cc=cq.shift();ct=0;$('miniT').textContent=cc[0];$('miniT').dataset.who=WHO[cc[4]||'volt'][0];m.style.display='flex';const w=cc[4]||'volt',im=m.querySelector('img');m.classList.toggle('cust',w==='cust');if(WHO[w][1]){im.src='./'+WHO[w][1];im.alt=WHO[w][0];}if(w==='volt')sfx('beep');say(cc);}
  ct+=dt;if(ct>cc[2]+.7){cc=null;cw=.1;if(!cq.length)m.style.display='none';}}
const nameOf=l=>Object.keys(LINES).find(k=>LINES[k]===l);
const hangUp=()=>{if(age>.2)endCall();};
