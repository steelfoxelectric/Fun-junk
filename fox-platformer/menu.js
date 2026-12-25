// The title and end-of-chapter buttons, the row of chapters, and going straight from one chapter into the next. Used by every chapter.
import {sfx,canPlay} from './sound.js';
import {hardRow} from './hard.js';
const $=i=>document.getElementById(i),NAMES=['Neon Alley','The Back Office','The Showroom','The Control Room','The Street'],page=n=>n===1?'./index.html':`./chapter${n}.html`;
export const beaten=n=>{try{return n===1?Object.keys(localStorage).some(k=>k.startsWith('foxBest_')&&!k.startsWith('foxBest_ch')):!!localStorage.getItem('foxBest_ch'+n);}catch(_){return false;}};
const open=n=>n===1||beaten(n-1)||beaten(n),sub=n=>`Chapter ${n} \u00B7 ${NAMES[n-1]}`,name=(b,t,s,main)=>{b.textContent=t;b.dataset.sub=s||'';b.classList.toggle('main',!!main);b.style.display='';};
let left=false,target=0;
function go(n){if(left)return;left=true;sfx('go');try{sessionStorage.foxGo='1';}catch(_){}document.body.classList.add('leave');setTimeout(()=>{location.href=page(n)+location.search;},380);}
addEventListener('pageshow',e=>{if(e.persisted){left=false;document.body.classList.remove('leave');}}); // came back with the browser's back button
function row(id){const r=$('ovCh');r.innerHTML='';if(![1,2,3,4,5].some(beaten)){r.style.display='none';return;}r.style.display='';
  for(let n=1;n<=5;n++){const b=document.createElement('button');b.textContent=n;b.disabled=!open(n);b.className=(n===id?'on ':'')+(beaten(n)?'did':'');b.setAttribute('aria-label',sub(n)+(b.disabled?', locked':''));b.addEventListener('click',()=>n===id?$('ovBtn').click():go(n));r.append(b);}}
// title: PLAY, or CONTINUE once there is somewhere further to go
export function titleMenu(id){let n=1;while(n<5&&beaten(n))n++;const on=id===1&&n>1&&!beaten(n);target=n;name($('ovBtn'),'PLAY',sub(id),!on);if(on){name($('ovNext'),'CONTINUE',sub(n),true);$('ovBtn').style.display='none';}else $('ovNext').style.display='none';row(id);hardRow('title');}
export function winMenu(id){hardRow(false);name($('ovBtn'),'PLAY AGAIN','',false);$('ovCh').style.display='none';if(id<5){target=id+1;name($('ovNext'),'NEXT',sub(id+1),true);ahead(id+1);}else{target=0;name($('ovNext'),'TITLE SCREEN','',false);$('ovBtn').classList.add('main');}}
export function pauseMenu(){hardRow('pause');$('ovNext').style.display=$('ovCh').style.display='none';name($('ovBtn'),'RESUME','',true);$('ovBtn2').style.display='';$('ovBtn2').style.display='block';}
export function againMenu(){hardRow(false);$('ovNext').style.display='none';name($('ovBtn'),'RESTART','',true);}
$('ovNext').addEventListener('click',()=>{if(target)go(target);else location.href='./index.html'+location.search;});
// fetch the next chapter's own files while Volt is still talking
function ahead(n){for(const f of[page(n),`./level${n}.js`,`./volt${n}.mp3`,'./assets/rifle.glb',...(n===3||n===4?['./assets/bear.glb']:[]),...(n===4?['./assets/one.glb']:[]),...(n===5?['rabbit','beagle','burnt','ryker','wagon'].map(m=>`./assets/${m}.glb`).concat('./ryker.jpg'):[])])fetch(f,{priority:'low'}).then(r=>r.arrayBuffer()).catch(()=>{});}
// arriving from another chapter: a short title card, then the game starts by itself. iPhones only allow sound after a tap, so there the card asks for one.
export async function arrive(ready){const h=document.documentElement;if(!h.classList.contains('go'))return;await Promise.race([ready(),new Promise(r=>setTimeout(r,3500))]);
  const start=()=>{removeEventListener('keydown',key,true);h.classList.remove('go','tap');$('ovBtn').click();},key=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();start();}};
  if(await canPlay()){setTimeout(start,700);return;}h.classList.add('tap');$('ov').addEventListener('click',start,{once:true});addEventListener('keydown',key,true);}
