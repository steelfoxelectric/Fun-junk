// The one SKIP button. A scene or a call hands over what skipping it does, and takes it back when it is over. A tap anywhere else does nothing. Enter works too.
const L=[],b=document.createElement('button');b.id='skip';b.type='button';b.innerHTML='SKIP <i></i>';b.tabIndex=-1;document.body.append(b);
const show=()=>{b.style.display=L.length?'flex':'none';},go=()=>{const f=L.at(-1);if(f)f();};
b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();b.blur();go();});
addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.repeat&&L.length&&getComputedStyle(b).display!=='none'){e.preventDefault();go();}});
export function canSkip(f){if(!L.includes(f))L.push(f);show();}
export function noSkip(f){const i=L.indexOf(f);if(i>=0)L.splice(i,1);show();}
