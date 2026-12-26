// How hard the game is. One choice for every chapter, remembered on this device, picked on the title screen or from pause.
// hp and ammo change at the next restart; the rest at once.
export const LEVELS=[
  {id:'drowsy',name:'DROWSY',note:'5 health. They are slow to notice you.',hp:5,ammo:1,see:.6,gap:1.4},
  {id:'awake',name:'AWAKE',note:'3 health. The way it was built.',hp:3,ammo:0,see:1,gap:1},
  {id:'wired',name:'WIRED',note:'2 health. They notice you fast.',hp:2,ammo:-1,see:1.6,gap:.8}];
let i=1;try{const k=LEVELS.findIndex(l=>l.id===localStorage.getItem('foxHard'));if(k>=0)i=k;}catch(_){}
// see: how fast bears and turrets notice; gap: how long the safe moments last; ammo: grenades more or fewer than the chapter gives
export const D={...LEVELS[i]};
export function setHard(k){Object.assign(D,LEVELS[k]);try{localStorage.setItem('foxHard',D.id);}catch(_){}}
export const pips=(hp,max)=>Array.from({length:max},(_,n)=>'<div class="pip'+(n<hp?'':' off')+'"></div>').join('');
// the row of three on the title and pause screens
let el=null;
export function hardRow(show){const at=document.getElementById('ovCh');if(!el){el=document.createElement('div');el.id='ovDf';el.setAttribute('role','radiogroup');el.setAttribute('aria-label','Difficulty');at.after(el);}
  el.style.display=show?'':'none';el.innerHTML='';for(const[k,l]of LEVELS.entries()){const b=document.createElement('button');b.textContent=l.name;b.className=l.id===D.id?'on':'';b.setAttribute('role','radio');b.setAttribute('aria-checked',l.id===D.id);b.addEventListener('click',()=>{setHard(k);hardRow(true);});el.append(b);}
  const p=document.createElement('small');p.textContent=D.note+(show==='pause'?' Health changes when you restart.':'');el.append(p);}
