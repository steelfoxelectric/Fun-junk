// CYBERFOX Chapter 2: the back office. The room, the bears' rounds and the posters. How it plays is in squad.js.
// [x, z, which way he looks when he stops, for how long]
const N=Math.PI,E=Math.PI/2,S_=0,W=-Math.PI/2;
import {notice} from './signs.js';
import {Kit,PAINT,METAL,DARK} from './props.js';
import {memoryHole} from './orwell.js';
export const ID=2,TITLE='The Back Office',BLURB='Chapter 2. Find the off switch.',GOAL='Found the off switch',CALL=[];
// what the map table shows him: the switch, then the first page of the delivery list, one thing at a time. The list is a sheet of paper on the screen (style.css)
let sheet=null;const D_='Delivered',ROWS=[['RYKER','Drums','Tonight'],['MRS. PELL','Laughs',D_],['NO. 9','Baby',D_],['EVERYONE','Doorbells',D_],['MAILMAN','Keeps coming back',D_],['NO. 12','Vacuum',D_],['FOX','See attached',D_]];
// whoever signed it was in a hurry. It is a smudge, and it should stay one: nobody says a word about it
const INK='<svg viewBox="0 0 150 74" aria-hidden="true"><g fill="#1b2f5c"><path d="M26 52c-7-9 3-17 12-19 11-3 24-3 31 5 14-3 40-7 72-15-20 11-44 17-60 23 12 0 26-2 44-3-22 8-42 11-60 12-14 3-32 6-39-3z" opacity=".9"/><path d="M35 23c1-8 10-11 15-6 14-2 34-6 60-11-18 9-38 13-56 18-6 6-18 7-19-1z" opacity=".62"/><ellipse cx="17" cy="33" rx="5.5" ry="7.5" transform="rotate(-34 17 33)" opacity=".7"/><circle cx="12" cy="58" r="2"/><circle cx="104" cy="58" r="1.6"/><circle cx="82" cy="65" r="1.2"/></g></svg>';
function list(k){if(!sheet){sheet=document.createElement('div');sheet.id='list';sheet.innerHTML='<h3>HOLLER STREET</h3><p>Noise complaints. Deliver these first.</p>'+ROWS.map(([a,b,c],i)=>`<div style="--i:${i}"><b>${a}</b><span>${b}</span><i>${c}</i></div>`).join('')+'<footer><span>All of the above reported by</span>'+INK+'</footer><em></em>';document.body.append(sheet);}sheet.className=k;}
// chat() starts its lines over, so each shot is as long as what is said in it
export const FOUND=(chat,sfx)=>{const p=[8.6,3.5,4.3],l=[4,2.1,0],q=[4,2.6,3.4],m=[4,1.1,0];return[{p,l,s:3.2,do(){show=1;sfx('fuse',.6);chat('m1');}},{p:q,l:m,s:5.9,do(){show=2;list('on');sfx('pick',.6);chat('m2','m3');}},{p:q,l:m,s:7.2,do(){list('on rows');}},{p:q,l:m,s:6.6,do(){chat('m4','m5','m6');}},{p:q,l:m,s:4,do(){list('on rows sign');sfx('pick',.5);chat('m7');}},{p:q,l:m,s:.1,do(){list('');}}];};
let show=0;
export const WINGS=!/[?&]office\b/.test(location.search); // the corridor in and the packing floor out: wings.js
export const FLOOR=WINGS?{cx:-6,w:171,d:25}:undefined;
export const START=WINGS?{x:-87,z:0}:{x:-15.2,z:0},CASE=WINGS?{x:-31.4,z:1.3}:{x:-11.2,z:1.7},SPARE=[-.2,2.7,10.3],TABLE={x:4,z:0,w:4.4,d:2.6},PANEL={x:15.4,z:-11.7,y:1.6};
export const BARRELS=[[-.6,-4.6],[8.4,7.6],[15.9,-3],[-13.4,8.2]];
export const SQUAD=[
  {boss:true,round:[[4,-2.6,S_,3.2],[7.7,-.2,W,3.6],[9.3,-5,N,2.2],[7.7,.4,W,3],[4,2.6,N,3.2]]},
  {round:[[-7.6,.2,S_,1.6],[-7.6,-10.3],[-2.2,-10.4,E,1.6],[-1.9,-1.4]]},
  {round:[[-7.6,7.4,W,2],[-1.4,7.4],[-1.4,1.2,E,1.4],[-7.6,1.4]]},
  {round:[[14.6,-.4,E,1.2],[14.6,9.8,W,2],[8.6,9.9],[8.9,2.2,W,1.2]]},
  ...(WINGS?[{round:[[-22.6,-1.35,W,6]]},{round:[[-22.6,1.35,W,6]]}]:[])]; // the two on the door
export const POOLS=[[4,0,9,'40,190,255',.75],[-12,1.5,4,'40,190,255',.8],[-16,-6,8,'90,130,230',.3],[-7,1,8,'120,150,230',.26],[4,-9,8,'60,190,255',.4],[4,7,7,'255,170,90',.32],[15.4,-10,5,'255,190,70',.55],[15,2,8,'255,70,80',.3],[19,0,5,'60,255,140',.4],[-7,9,8,'255,170,60',.25],...(WINGS?[...[-85.5,-80,-74.5,-69,-63.5,-58,-51.5,-45.4,-40,-34.6,-29.2,-23.8].map(x=>[x,0,4.4,'150,200,255',.45]),[-31.4,1,3.5,'40,190,255',.7],[-73.4,0,3.4,'255,60,50',.35],[-59.3,0,8,'255,60,50',.25],[30,0,8,'255,180,90',.4],[40,0,7,'255,180,90',.5],[56,0,8,'255,170,90',.4],[70,0,8,'255,180,90',.45],[76,0,6,'60,255,140',.4],[24,0,5,'255,80,60',.35]]:[])];
export const HOLOS=[['corp',0x0090ff,6.4,2.4,-8.4,3.9,-11.75,0,.9],['corp',0x0090ff,7.2,2.7,5,4,11.75,Math.PI,.8],['bear',0xffa030,3.6,2.7,14.4,3.6,11.75,Math.PI,.7],['corp',0x0090ff,5,1.9,19.6,3.4,6.6,-Math.PI/2,.8]];
export const CLEAR=[[-1,-18.4,-12.8],[-1,-11.8,-5],[-1,-3,-.1],[-1,-.6,8.6],[1,1.2,8.8],[1,12.4,16.4]]; // no wall posts in front of these pictures
export const LIGHTS=[[0x3fa8ff,4,4.2,-1],[0xff6a50,15,3.8,3]];
export function build({THREE,scene,mat,neonMat,mesh,bx,cyl,solid,board,T,face,sign,wireBear,BOXG,metal,crateM,crateTop,cyanN,camera,solids}){
  const rackM=mat(0x22252d),tableM=mat(0x2b2f38);
  const pinkN=neonMat(0xff2fa8,1.6),amberN=neonMat(0xffb020,1.6),redN=neonMat(0xff3040,1.8,2);
  bx(40,.1,.1,cyanN,0,5.4,-11.93);bx(40,.1,.1,cyanN,0,5.4,11.93);bx(.1,.1,24,amberN,-20.15,5.4,0);bx(.12,.12,24,redN,19.7,5.2,0);
  // server racks: tall, so they block his view. Little status lights blink on both long sides
  const leds=[[],[],[]];let lk=5;const lr=()=>{lk=(lk*16807)%2147483647;return lk/2147483647;};
  // cabinets: a frame round every bay, vents low down, a handle, and a run of cable up to the roof
  const rk=new Kit();memoryHole(scene,rk,-19.86,-6.4);
  function dress(rk,cx,cz,w,d,n){const c=0x3a424e;for(const s of[-1,1]){const X=cx+s*(w/2+.015);for(let i=0;i<=n;i++)rk.box(METAL,.05,2.9,.06,c,X,1.5,cz-d/2+i*d/n);for(const y of[.32,2.86])rk.box(METAL,.05,.06,d,c,X,y,cz);for(let i=0;i<n;i++){const z=cz-d/2+(i+.5)*d/n;for(let j=0;j<3;j++)rk.box(DARK,.03,.025,d/n*.7,0x0a0c10,X,.12+j*.06,z);rk.box(METAL,.05,.34,.035,0x9aa6b2,X+s*.02,1.6,z+d/n*.38);}}
    for(const s of[-1,1])for(let j=0;j<7;j++)rk.box(DARK,w*.7,.035,.03,0x0a0c10,cx,.7+j*.11,cz+s*(d/2+.01));rk.box(METAL,.5,.12,d*.82,0x59636f,cx,3.16,cz);
    for(const[a,q,r]of[[-.13,0x2f5f86,.05],[0,0x23262e,.065],[.13,0x8a5a24,.05]])rk.add(PAINT,new THREE.CylinderGeometry(r,r,3.2,8),q,cx+a,4.75,cz);}
  // tall enough to come between Fox and the camera. The camera takes no notice of one, and whichever is in the way turns to glass
  const racks=[],ghostM=()=>{const m=new THREE.MeshBasicMaterial({color:0x2c3e5c,transparent:true,opacity:0,depthWrite:false});m.fog=true;return m;};
  function rack(cx,cz,w,d){solid(cx,cz,w,d,3,rackM,false);solids[solids.length-1].thin=true;const g=new THREE.Group(),rk=new Kit();scene.add(g);bx(w,3,d,rackM,cx,1.5,cz,g);bx(w+.08,.1,d+.08,metal,cx,3.05,cz,g);const from=leds.map(l=>l.length);
    const n=Math.max(1,Math.round(d/.9));dress(rk,cx,cz,w,d,n);rk.build(g);for(const s of[-1,1])for(let i=0;i<n;i++)for(let j=0;j<9;j++){const z=cz-d/2+(i+.5)*d/n;if(lr()<.62)leds[lr()*3|0].push([cx+s*(w/2+.02),.52+j*.27,z-.2+lr()*.05,.04,.035,.08+lr()*.16]);if(lr()<.5)leds[lr()*3|0].push([cx+s*(w/2+.02),.52+j*.27,z+.12+lr()*.1,.04,.035,.035]);}
    const ghost=new THREE.Group(),m=ghostM(),e=new THREE.LineBasicMaterial({color:0x9cc4f0,transparent:true,opacity:0,depthWrite:false}),bg=new THREE.BoxGeometry(w,3.1,d),a=new THREE.Mesh(bg,m),b=new THREE.LineSegments(new THREE.EdgesGeometry(bg),e);for(const q of[a,b]){q.layers.set(1);ghost.add(q);}ghost.position.set(cx,1.55,cz);ghost.visible=false;scene.add(ghost);
    racks.push({x:cx,z:cz,w:w/2+.12,d:d/2+.12,g,ghost,m,e,a:0,from,to:leds.map(l=>l.length)});}
  const zero=new THREE.Matrix4().makeScale(0,0,0),lamps_=[];
  function clearView(f){const c=camera.position;for(const q of racks){let hit=false;for(let i=0;i<=11&&!hit;i++){const u=i/12;hit=Math.abs(f.x+(c.x-f.x)*u-q.x)<q.w&&Math.abs(f.z+(c.z-f.z)*u-q.z)<q.d&&f.y+1+(c.y-f.y-1)*u<3.3;}
    const was=q.a>.5;q.a+=((hit?1:0)-q.a)*.2;if(!hit&&q.a<.01)q.a=0;const on=q.a>.5;q.ghost.visible=q.a>0;const k=on?1-(q.a-.5)*2:q.a*2;q.m.opacity=on?.13+.5*k:.63*k;q.e.opacity=on?.5:.5*k;
    if(on!==was){q.g.visible=!on;lamps_.forEach(({q:o,L},j)=>{for(let i=q.from[j];i<q.to[j];i++)o.setMatrixAt(i,on?zero:L[i]);o.instanceMatrix.needsUpdate=true;});}}}
  [[-11,-5.5,1.4,7],[-11,5,1.4,4.4],[-4.6,-6.4,1.4,6],[-4.6,4.3,1.4,2.8],[11.6,-5.6,1.4,6],[11.6,5.6,1.4,6]].forEach(a=>rack(...a));
  leds.forEach((L,k)=>{const q=new THREE.InstancedMesh(BOXG,neonMat([0x30ff80,0x19e0ff,0xffb020][k],2,3+k*2),L.length);lamps_.push({q,L:L.map(([x,y,z,w,h,d],i)=>{const M=new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z);q.setMatrixAt(i,M);return M;})});q.frustumCulled=false;scene.add(q);});
  function crate(cx,cz,w,d,h){solid(cx,cz,w,d,h,crateM);bx(w+.06,.06,d+.06,crateTop,cx,h,cz);}
  crate(0,-8.2,2,2,1);crate(16.6,8,1.8,1.8,1);crate(-15.6,-9.6,1.8,1.8,1);crate(-15.2,9.7,1.8,1.8,1);
  // gallery along the south wall: climb the crate, look over the whole room
  solid(-6.6,10.3,15,1.6,2,mat(0x2b2f38));bx(15,.08,.1,amberN,-6.6,2.04,9.46);bx(15,.05,.05,metal,-6.6,2.9,9.5);for(let i=0;i<6;i++)bx(.05,.9,.05,metal,-14+i*2.96,2.45,9.5);
  // the map table (the plans are in here) and the long briefing table

  solid(TABLE.x,TABLE.z,TABLE.w,TABLE.d,.95,tableM);bx(4.6,.1,2.8,metal,4,.96,0);bx(4.1,.03,2.3,neonMat(0x0a4258,.6),4,1.02,0);
  for(const s of[-1,1]){bx(4.5,.05,.05,cyanN,4,1,s*1.4);bx(.05,.05,2.8,cyanN,4+s*2.28,1,0);}
  solid(4,6.4,6,1.5,.9,tableM);bx(6.2,.08,1.7,metal,4,.92,6.4);
  {const paper=mat(0xd6d2c4),st=mat(0x39404c);for(let i=0;i<5;i++){bx(.42,.02,.56,paper,1.8+i*1.1,.97,6.2+(i%2)*.4).rotation.y=(i-2)*.2;for(const s of[-1,1]){cyl(.26,.1,.26,st,1.8+i*1.1,.5,6.4+s*1.35);cyl(.05,.5,.05,st,1.8+i*1.1,.25,6.4+s*1.35);}}}
  // the long table is where it gets put right: a lamp, a machine and a pile of yesterdays at every chair
  for(const X of[2.35,4.55,6.1]){rk.box(PAINT,.5,.13,.36,0x2f3a34,X,1.03,6.5);rk.box(PAINT,.44,.12,.2,0x2f3a34,X,1.12,6.6);rk.add(DARK,new THREE.CylinderGeometry(.035,.035,.6,12),0x101214,X,1.22,6.66,0,0,E);for(let j=0;j<3;j++)rk.box(PAINT,.38,.02,.05,0xb8b09a,X,1.105-j*.012,6.44-j*.055);rk.box(PAINT,.3,.24,.012,0xe4dfd0,X,1.32,6.68);}
  for(const X of[1.35,5.35]){rk.add(METAL,new THREE.CylinderGeometry(.1,.12,.03,18),0x8a7040,X,.98,6.75);rk.add(METAL,new THREE.CylinderGeometry(.012,.012,.42,8),0x8a7040,X,1.18,6.75);rk.add(PAINT,new THREE.CylinderGeometry(.07,.17,.13,18),0x2f6a4c,X,1.4,6.72);rk.box(PAINT,.32,.1,.42,0xd6d0be,X+.42,1.02,6.75);}
  rk.add(PAINT,new THREE.SphereGeometry(.075,16,12),0xc8e040,6.3,.077,4.62);
  rk.build(scene);
  // the city, in light, with a pin in every home
  const holo=new THREE.Group();holo.position.set(4,1.05,0);scene.add(holo);
  const holoM=new THREE.MeshBasicMaterial({color:0x1fb4e8,transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false}),pinM=new THREE.MeshBasicMaterial({color:0xff3a58,toneMapped:false});
  {const n=11*6,q=new THREE.InstancedMesh(BOXG,holoM,n),p=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.045),pinM,n),M=new THREE.Matrix4();let k=0;for(let i=0;i<11;i++)for(let j=0;j<6;j++){const h=.12+lr()*lr()*1.1*(1.2-Math.hypot(i-5,(j-2.5)*1.6)/7),x=(i-5)*.36,z=(j-2.5)*.36;M.makeScale(.26,h,.26).setPosition(x,h/2,z);q.setMatrixAt(k,M);M.makeScale(1,1.4,1).setPosition(x,h+.09,z);p.setMatrixAt(k++,M);}holo.add(q,p);q.frustumCulled=p.frustumCulled=false;}
  // the tower they are standing in, and the floor he wants
  const tower=new THREE.Group(),topM=new THREE.MeshBasicMaterial({color:0xffc040,toneMapped:false}),tag=(()=>{const c=document.createElement('canvas');c.width=512;c.height=150;const x=c.getContext('2d');x.fillStyle='rgba(4,12,22,.85)';x.fillRect(0,0,512,150);x.strokeStyle='#ffc040';x.lineWidth=5;x.strokeRect(4,4,504,142);T(x,'CONTROL ROOM',256,66,'bold 56px sans-serif','#ffc040');T(x,'Off switch: top floor',256,118,'34px sans-serif','#dff4ff');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false}));s.scale.set(1.7,.5,1);return s;})();
  {const box=(w,h,y,m)=>{const b=new THREE.Mesh(BOXG,m);b.scale.set(w,h,w);b.position.y=y;tower.add(b);return b;};const wm=new THREE.MeshBasicMaterial({color:0x35c8ff,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false});box(.5,1.7,.85,wm);for(let i=0;i<8;i++)box(.53,.025,.1+i*.2,wm);box(.54,.17,1.62,topM);box(.03,.45,1.95,wm);tag.position.set(0,2.32,0);tower.add(tag);tower.position.set(4,1.05,0);scene.add(tower);}
  board(9,3.2,4,3.9,-11.9,0,(x,w,h)=>{x.fillStyle='#061019';x.fillRect(0,0,w,h);x.strokeStyle='#12506b';for(let i=0;i<w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();}for(let i=0;i<h;i+=32){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke();}
    let k=9;const r=()=>(k=(k*16807)%2147483647)/2147483647;for(let i=0;i<150;i++){x.fillStyle=r()<.5?'#ff3a58':'#7a2030';x.beginPath();x.arc(20+r()*(w-40),120+r()*(h-150),4,0,7);x.fill();}
    x.fillStyle='rgba(6,16,25,.85)';x.fillRect(0,0,w,96);T(x,'A QUIETER CITY',w/2,58,'bold 54px sans-serif','#8fe6ff');T(x,'ONE BEAR. EVERY HOME.',w/2,88,'bold 22px sans-serif','#ffb0bd');},1024);
  board(5.4,2.5,-15.6,3.6,-11.9,0,(x,w,h)=>{x.fillStyle='#e9e2d2';x.fillRect(0,0,w,h);T(x,'FUZZ TECH INDUSTRIES',w/2,40,'bold 30px sans-serif','#1f5f9c');T(x,'EMPLOYEES OF THE YEAR',w/2,64,'bold 17px sans-serif','#3a3f4a');
    for(let i=0;i<4;i++){const X=68+i*125;x.fillStyle='#b9c4cc';x.fillRect(X-46,78,92,104);x.fillStyle=i===2?'#8c98a5':'#7a5238';face(x,X,138,28,i===2?'fox':'bear');x.fillStyle='#3a3f4a';x.fillRect(X-40,166,80,16);if(i===2){x.fillStyle='#14151a';x.fillRect(X-50,118,100,24);T(x,'REMOVED',X,136,'bold 18px sans-serif','#ff5a6a');}T(x,['2096','2097','2098','2099'][i],X,206,'bold 17px sans-serif','#3a3f4a');}});
  board(2.7,3.4,-20.1,3.2,6,E,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=x.strokeStyle='#5cc0ff';wireBear(x,w/2,236,165,2.6);x.globalCompositeOperation='destination-over';x.fillStyle='#04101f';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';T(x,'WE HOLD YOU CLOSE',w/2,478,'bold 42px sans-serif','#cfeaff');T(x,'FUZZ TECH',w/2,562,'bold 70px sans-serif','#5cc0ff');T(x,'INDUSTRIES',w/2,622,'bold 56px sans-serif','#5cc0ff');});
  board(2.6,1.7,-1.5,2.9,-11.9,0,(x,w,h)=>{x.fillStyle='#d9b233';x.fillRect(0,0,w,h);x.fillStyle='#14151a';x.fillRect(14,14,w-28,74);T(x,'NOTICE',w/2,72,'bold 58px sans-serif','#d9b233');T(x,'UNATTENDED BEARS',w/2,160,'bold 44px sans-serif','#14151a');T(x,'WILL HUG',w/2,215,'bold 44px sans-serif','#14151a');T(x,'EACH OTHER',w/2,270,'bold 44px sans-serif','#14151a');});
  {const q=notice(2,3.2);q.position.set(11.3,4.4,-11.88);scene.add(q);}
  sign('BREAKER','#ffe45e',3,.8,15.4,4.3,-11.9,0);sign('EXIT \u25B6','#30ff80',2.6,.65,19.7,4.5,0,-Math.PI/2);
  return {animate(t,o){clearView(o.fox);if(!o.plans)show=0;holo.visible=o.lit>.5;tower.visible=holo.visible;tag.visible=show===1;topM.color.setHex(show&&Math.sin(t*5)>-.3?0xffc040:0x2a7c9c);holo.rotation.y=Math.sin(t*.25)*.06;holoM.opacity=.17+.04*Math.sin(t*3);pinM.color.setHex(Math.sin(t*4)>0?0xff3a58:0x8a2034);}};
}
