// How hard the game is. One choice for every chapter, remembered on this device, picked on the title screen or from pause.
// hp and ammo change at the next restart; the rest at once.
export const LEVELS=[
  {id:'drowsy',name:'Drowsy',note:'5 health. They are slow to notice you.',hp:5,ammo:1,see:.6,gap:1.4},
  {id:'awake',name:'Awake',note:'3 health. The way it was built.',hp:3,ammo:0,see:1,gap:1},
  {id:'wired',name:'Wired',note:'2 health. They notice you fast.',hp:2,ammo:-1,see:1.6,gap:.8}];
let i=1;try{const k=LEVELS.findIndex(l=>l.id===localStorage.getItem('foxHard'));if(k>=0)i=k;}catch(_){}
// see: how fast bears and turrets notice; gap: how long the safe moments last; ammo: grenades more or fewer than the chapter gives
export const D={...LEVELS[i]};
export function setHard(k){Object.assign(D,LEVELS[k]);try{localStorage.setItem('foxHard',D.id);}catch(_){}}
export const pips=(hp,max)=>Array.from({length:max},(_,n)=>'<div class="pip'+(n<hp?'':' off')+'"></div>').join('');
// the three to pick from, on the Difficulty page (menu.js)
let el=null;
export function hardRow(show){const at=document.getElementById('ovCh');if(!el){el=document.createElement('div');el.id='ovDf';el.setAttribute('role','radiogroup');el.setAttribute('aria-label','Difficulty');at.after(el);}
  el.style.display=show?'':'none';el.innerHTML='';for(const[k,l]of LEVELS.entries()){const b=document.createElement('button');b.innerHTML=l.name+'<span>'+l.note+'</span>';b.className=l.id===D.id?'on':'';b.setAttribute('role','radio');b.setAttribute('aria-checked',l.id===D.id);b.addEventListener('click',()=>{setHard(k);hardRow(show);el.children[k].focus();});el.append(b);}
  if(show==='pause'){const p=document.createElement('small');p.textContent='Health changes when you restart.';el.append(p);}}
