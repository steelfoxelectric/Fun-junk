// The title and end-of-chapter buttons, the Chapters, Difficulty and Sound pages, and going straight from one chapter into the next. Used by every chapter.
import {wagonFile} from './cast.js';
import {sfx,canPlay} from './sound.js';
import {hardRow} from './hard.js';
const $=i=>document.getElementById(i),NAMES=['Neon Alley','The Back Office','The Showroom','The Control Room','The Street','The Truck'],page=n=>n===1?'./index.html':n==='volt'?'./floor57.html':n==='fall'?'./fall.html':n==='night'?'./night.html':`./chapter${n}.html`; // 'volt': the floor under the roof, where you play Volt (floor57.js). 'fall': the part between 4 and 5 where you play Volt (fall.js). 'night': Quiet Night, before Chapter 1 (night.js)
export const beaten=n=>{try{return n==='night'?!!localStorage.getItem('foxNight'):n===1?Object.keys(localStorage).some(k=>k.startsWith('foxBest_')&&!k.startsWith('foxBest_ch')):!!localStorage.getItem('foxBest_ch'+n);}catch(_){return false;}};
const open=n=>n===1||n==='night'||(n==='volt'||n==='fall')&&(beaten(4)||beaten(n))||beaten(n-1)||beaten(n),sub=n=>n==='volt'?'The 57th Floor':n==='fall'?'The Long Way Down':n==='night'?'Quiet Night':`Chapter ${n} \u00B7 ${NAMES[n-1]}`,name=(b,t,s,main)=>{b.textContent=t;b.dataset.sub=s||'';b.classList.toggle('main',!!main);b.style.display='';};
let left=false,target=0,jump=0; // jump: where the quiet button goes when it does not start this page
function go(n){if(left)return;left=true;sfx('go');try{sessionStorage.foxGo='1';}catch(_){}document.body.classList.add('leave');setTimeout(()=>{location.href=page(n)+location.search;},380);}
addEventListener('pageshow',e=>{if(e.persisted){left=false;document.body.classList.remove('leave');}}); // came back with the browser's back button
// the title screen is a poster: one thing to do, and three quiet words under it that each open a page of their own
const ov=$('ov'),foot=document.createElement('div'),pg=document.createElement('div'),TABS=['Chapters','Difficulty','Sound'];foot.id='ovFt';pg.id='ovP';pg.hidden=true;pg.tabIndex=-1;pg.setAttribute('role','dialog');pg.innerHTML='<div id="ovPh"><h2></h2><button>Close</button></div>';let from=null;
for(const t of TABS){const b=document.createElement('button');b.textContent=t;b.addEventListener('click',()=>{from=b;pg.className=t;pg.querySelector('h2').textContent=t;pg.setAttribute('aria-label',t);pg.hidden=false;pg.scrollTop=0;pg.focus({preventScroll:true});});foot.append(b);}
$('ovCh').style.display='';pg.append($('ovCh'),$('ovSet'));ov.insertBefore(foot,$('ovHome'));ov.append(pg);
const shut=()=>{if(pg.hidden)return;pg.hidden=true;if(from)from.focus({preventScroll:true});};pg.querySelector('button').addEventListener('click',shut);
// the outline round the picked button is for keyboards, never after a tap
const kb=on=>()=>document.documentElement.classList.toggle('kb',on);addEventListener('keydown',kb(true),true);addEventListener('pointerdown',kb(false),true);
// while a page is open the keys belong to it: Space must not start the game behind it
addEventListener('keydown',e=>{if(pg.hidden||ov.style.display!=='flex')return;e.stopImmediatePropagation();if(e.key==='Escape')shut();else if(e.key===' '&&e.target.tagName!=='BUTTON')e.preventDefault();},true);
function feet(...show){shut();foot.style.display=show.length?'':'none';[...foot.children].forEach((b,i)=>{b.style.display=show.includes(TABS[i])?'':'none';});hardRow(show.includes('Chapters')?'title':'pause');}
function list(id){const r=$('ovCh');r.innerHTML='';for(const n of['night',1,2,3,4,'volt','fall',5,6]){const b=document.createElement('button'),shutOut=!open(n);b.innerHTML=(n==='volt'||n==='fall'||n==='night'?sub(n):NAMES[n-1])+'<span>'+(shutOut?'Locked':n==='night'?'Prologue':n==='volt'||n==='fall'?'Volt':n)+'</span>';b.disabled=shutOut;b.className=(n===id?'on ':'')+(beaten(n)?'did':'');b.addEventListener('click',()=>{if(n===id){shut();jump=0;$('ovBtn').click();}else if(id==='night'&&n===1)onward();else go(n);});r.append(b);}}
// title: Play, or Continue once there is somewhere further to go
export function titleMenu(id){let n=1;while(n<6&&beaten(n))n++;const on=id===1&&n>1&&!beaten(n);if(n===5&&!beaten('fall')&&on)n=beaten('volt')?'fall':'volt';target=id==='night'?1:n;const nm=n=>sub(n).split(' \u00B7 ').pop();name($('ovBtn'),id===1&&n===1&&beaten('night')?'Continue':'Play',id==='night'?'':nm(id),!on);if(on){name($('ovNext'),'Continue',nm(n),true);$('ovBtn').style.display='none';}else $('ovNext').style.display='none';
  // played before the opening was made: Play is the opening, and wherever they had got to is one tap below it. It used to send them straight past it
  jump=0;if(id===1&&!beaten('night')&&!location.search&&!document.documentElement.classList.contains('go')){target='night';jump=n;name($('ovNext'),'Play','Quiet Night',true);name($('ovBtn'),'Continue',nm(n),false);if(n===1&&!beaten(1))$('ovBtn').style.display='none';}
  list(id);feet(...TABS);}
$('ov').addEventListener('click',e=>{if(!jump||e.target!==$('ovBtn'))return;const n=jump;jump=0;if(n!==1){e.stopImmediatePropagation();go(n);}},true);
export function winMenu(id){feet();name($('ovBtn'),'Play again','',false);const to=id===4?'volt':id==='volt'?'fall':id==='fall'?5:id+1;if(to<=6||to==='volt'||to==='fall'){target=to;name($('ovNext'),'Next',sub(to),true);ahead(to);}else{target=0;name($('ovNext'),'Title screen','',false);$('ovBtn').classList.add('main');}}
export function pauseMenu(){feet('Difficulty','Sound');$('ovNext').style.display='none';name($('ovBtn'),'Resume','',true);$('ovBtn2').style.display='';$('ovBtn2').style.display='block';}
export function againMenu(){feet();$('ovNext').style.display='none';name($('ovBtn'),'Restart','',true);}
// Quiet Night has no score at the end: it runs straight into Chapter 1. Skipping it counts as having seen it
export function onward(){try{localStorage.setItem('foxNight','1');}catch(_){}go(1);}
$('ovNext').addEventListener('click',()=>{if(target===1&&document.documentElement.dataset.level==='night')onward();else if(target)go(target);else location.href='./index.html'+location.search;});
// fetch the next chapter's own files while Volt is still talking
function ahead(n){if(n==='volt'||n==='fall'){for(const f of[page(n),...(n==='volt'?['./floor57.js','./set57.js']:['./fall.js','./roof.js','./assets/fox.glb']),'./glow.js','./assets/volt.glb','./assets/guard.glb'])fetch(f,{priority:'low'}).then(r=>r.arrayBuffer()).catch(()=>{});return;}
  for(const f of[page(n),`./level${n}.js`,...(n===6?[]:['./assets/rifle.glb']),...(n===3||n===4?['./assets/bear.glb']:[]),...(n===4?['./assets/one.glb']:[]),...(n===6?['rabbit','beagle','ryker',wagonFile(),'guard'].map(m=>`./assets/${m}.glb`):[]),...(n===5?['rabbit','beagle','ryker',wagonFile()].map(m=>`./assets/${m}.glb`).concat('./ryker.jpg'):[])])fetch(f,{priority:'low'}).then(r=>r.arrayBuffer()).catch(()=>{});}
// arriving from another chapter: a short title card, then the game starts by itself. iPhones only allow sound after a tap, so there the card asks for one.
export async function arrive(ready){const h=document.documentElement;if(!h.classList.contains('go'))return;await Promise.race([ready(),new Promise(r=>setTimeout(r,3500))]);
  const start=()=>{removeEventListener('keydown',key,true);h.classList.remove('go','tap');$('ovBtn').click();},key=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();start();}};
  if(await canPlay()){setTimeout(start,700);return;}h.classList.add('tap');$('ov').addEventListener('click',start,{once:true});addEventListener('keydown',key,true);}
