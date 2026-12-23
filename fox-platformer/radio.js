// Volt's radio call at the end of Chapter 1. Picture: volt.jpg (cropped from the owner's concept art). Voice: volt.mp3, all lines in one file (computer-made with Kyutai's Pocket TTS, CC-BY-4.0, https://github.com/kyutai-labs/pocket-tts, shaped on a voice from the Supertonic 3 model, OpenRAIL-M license).
// With sound off, or if the voice can't load, the words still play out on screen at the same pace.
import {sfx,voice,voiceStop} from './sound.js';
const LINES={ // words, start and length in volt.mp3 (seconds)
  power:["Really? You shut down the whole block, just to open a door?",0.25,2.933],
  boom:["So that was your quiet entrance? The whole city heard you.",3.433,3.217],
  a:["Relax, Flint. I'm on your side. My name is Volt. You've been walking past it all night.",6.9,5.248],
  b:["Those bears? I wrote their code. And somebody just woke up the rest of them.",12.399,4.08],
  c:["Take the next left. I'll get the lights. And hey, bring more pineapples.",16.728,4.441]
};
const $=i=>document.getElementById(i);let q=[],cur=null,t=0,wait=0,done=null,shown=-1,age=0;
export const calling=()=>!!done;
export function call(keys,then){q=keys.map(k=>LINES[k]);cur=null;wait=.9;age=0;done=then;$('rdW').textContent='';$('radio').style.display='flex';document.body.classList.add('call');$('radio').classList.remove('talk');sfx('radio');}
export function endCall(){if(!done)return;const f=done;done=null;q=[];cur=null;voiceStop();sfx('radioOff');$('radio').style.display='none';document.body.classList.remove('call');f();}
export function updCall(dt){if(!done)return;age+=dt;
  if(!cur){if((wait-=dt)>0)return;if(!q.length){endCall();return;}cur=q.shift();t=0;shown=-1;voice(cur[1],cur[2]);$('radio').classList.add('talk');}
  t+=dt;const w=cur[0].split(' '),n=Math.min(w.length,Math.ceil(t/(cur[2]*.92)*w.length));if(n!==shown){shown=n;$('rdW').textContent=w.slice(0,n).join(' ');}
  if(t>=cur[2]){cur=null;wait=q.length?.45:1.3;$('radio').classList.remove('talk');}}
$('radio').addEventListener('click',()=>{if(age>.8)endCall();});
