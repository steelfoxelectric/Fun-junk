// CYBERFOX Chapter 3: the showroom floor of Fuzz Tech Tower. The room, the bears' rounds and the posters. How it plays is in squad.js.
// [x, z, which way he looks when he stops, for how long]
const N=Math.PI,E=Math.PI/2,S_=0,W=-Math.PI/2;
export const ID=3,TITLE='The Showroom',BLURB='Chapter 3. They only move when they\u2019re told to.',GOAL='Caught the elevator',INTRO=null,CALL=[];
export const WINGS=!/[?&]room\b/.test(location.search); // the toy hall in, the sleep trial and the lobby out: wings3.js
export const FLOOR=WINGS?{cx:-8.5,w:158,d:25}:undefined;
export const START=WINGS?{x:-82,z:0}:{x:-14.6,z:0},CASE=null,SPARE=[-6.4,2.7,10.4];
export const CANDLES=[[-16.9,-5.2,1.57],[26,4.4]];
export const BARRELS=[[17.8,-9.9],[17,8.6],[-17.6,-9.4]];
export const LOCKS=[{x:-2.1,z:-10.95},{x:13.9,z:-10.95},{x:4.9,z:10.95}]; // one night-light in each bedroom
export const SQUAD=[
  {boss:true,round:[[13.4,.2,W,2],[4.8,3],[-6,2.9,W,1.8],[-6,-3],[4.8,-3,N,1.6]]}, // the night watchman: a headset of his own, never stands still
  {round:[[-4.4,-7.2,S_,1],[-4.4,-4.3,W,1.4],[1.6,-4.4,E,1.4]]},
  {round:[[11.5,-7.2,S_,1],[11.5,-4.6,E,1.4],[16.8,-4.4,S_,1.4]]},
  {round:[[2.4,7.2,N,1],[2.4,4.5,E,1.4],[-5.6,5,W,1.4]]},
  ...(WINGS?[{round:[[31.8,-2.4,W,1],[25,-2.4,S_,1.2],[25,2.4],[31.8,2.4,E,1]]},{round:[[45.6,2.4,W,1.4],[39.6,2.4],[39.6,-2.4,W,1],[45.6,-2.4]]}]:[])]; // the two night nurses
export const POOLS=[[0,0,8,'60,150,255',.35],[-5,-9,7,'255,170,90',.7],[11,-9,7,'255,170,90',.7],[2,9,7,'255,170,90',.7],[-13,0,9,'255,165,95',.42],[4,0,11,'255,165,95',.36],[14,1,8,'255,165,95',.42],[18.5,0,4,'255,190,110',.5],[-8,9,7,'255,150,110',.35],[13,7,8,'255,165,95',.35],...(WINGS?[...[-80,-74.6,-68,-63.4,-57,-52.4,-46,-42,-36,-30,-24].map((x,i)=>[x,0,6,i%2?'255,150,90':'255,180,110',.42]),...[24,30,36,42].map(x=>[x,0,6.5,'120,180,255',.4]),[53,0,7,'255,180,110',.4],[61,0,7,'255,170,95',.45]]:[])];
export const HOLOS=[['corp',0x0090ff,6.4,2.4,-14.8,4.4,-11.75,0,.75]];
export const LIGHTS=[[0xffb070,-4,4.6,0],[0xffa060,6.5,4.6,0]];
export const LOOK={paper:true,floor:1,hemi:0xcfa58c,sun:0xffd2a8}; // cozy, a little too cozy
import {Kit,METAL,DARK} from './props.js';
import {makeGlass} from './glass.js';
export function build({camera,solids,THREE,scene,mat,neonMat,mesh,bx,cyl,sph,solid,board,T,face,sign,wireBear,SPH,metal,cyanN}){
  const blueN=neonMat(0xffb050,1.3),cue=neonMat(0xff2a1c,1),lampN=neonMat(0xffb060,2),pale=mat(0x8a7466),wood=mat(0x4a2c1e),white=mat(0xb8a590),pillow=mat(0xd8cbb8),wallP=[mat(0x3d4a66),mat(0x6a4450),mat(0x4a5c48)],brass=mat(0xa87a34);
  // dark wood panelling, a brass picture rail and a ceiling edge
  for(const s of[-1,1]){bx(40,1.15,.14,wood,0,.58,s*11.9);bx(40,.08,.2,brass,0,1.19,s*11.88);bx(40,.3,.3,wood,0,6.9,s*11.85);for(let i=0;i<14;i++)bx(.1,1,.1,brass,-18.8+i*2.9,.58,s*11.82);}
  if(WINGS)for(const s of[-1,1]){bx(.14,1.15,10.3,wood,-19.9,.58,s*6.75);bx(.2,.08,10.3,brass,-19.88,1.19,s*6.75);bx(.3,3.7,.2,brass,-19.95,1.85,s*1.6);}else{bx(.14,1.15,24,wood,-20.12,.58,0);bx(.2,.08,24,brass,-20.1,1.19,0);}bx(.3,.3,24,wood,-20.05,6.9,0);for(const s of[-1,1]){bx(.14,1.15,9.8,wood,19.76,.58,s*6.7);bx(.2,.08,9.8,brass,19.72,1.19,s*6.7);}
  // front desk, with the product turning above it
  solid(0,0,5.2,2.2,1.05,wood);bx(5.5,.1,2.5,brass,0,1.07,0);for(const s of[-1,1]){bx(5.3,.06,.06,blueN,0,.3,s*1.13);bx(.06,.06,2.3,blueN,s*2.63,.3,0);}
  cyl(1,.12,1,mat(0xa87a34),0,1.16,0);
  const wire=new THREE.MeshBasicMaterial({color:0x2f9bff,wireframe:true,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),holo=new THREE.Group(),ball=new THREE.SphereGeometry(1,16,11);
  holo.position.set(0,1.3,0);scene.add(holo);for(const[x,y,z,a,b,c]of[[0,.85,0,.72,.8,.62],[0,2.05,.05,.66,.6,.58],[-.52,2.58,0,.24,.24,.14],[.52,2.58,0,.24,.24,.14],[0,1.92,.58,.27,.21,.2],[-.78,1.05,.2,.24,.52,.24],[.78,1.05,.2,.24,.52,.24],[-.42,.2,.42,.28,.26,.46],[.42,.2,.42,.28,.26,.46]]){const m=mesh(ball,wire,x,y,z,holo);m.scale.set(a,b,c);}
  // pillars break up the long view, and turn to glass when they are in the way of it
  const glass=makeGlass(scene,camera);
  for(const[x,z]of[[-9.5,3.8],[-9.5,-3.8],[11.5,3.8],[11.5,-2]]){solid(x,z,1.3,1.3,8,wood,false);const g=new THREE.Group(),K=new Kit();K.box(DARK,1.3,3.2,1.3,0x4a2c1e,x,1.6,z);for(const y of[1.2,3.1])K.box(METAL,1.38,.07,1.38,0xa87a34,x,y,z);K.box(DARK,.9,5,.9,0x8a7466,x,5.6,z);K.box(DARK,1.5,.24,1.5,0x4a2c1e,x,.12,z);for(const k of[0,1,2,3]){const a=k*E,sx=Math.round(Math.sin(a)),sz=Math.round(Math.cos(a));K.box(lampN,sx?.12:.2,.34,sz?.12:.2,0xffffff,x+sx*.72,2.35,z+sz*.72);}K.build(g);scene.add(g);glass.add({x,z,w:1.4,d:1.4,h:8,g,s:solids[solids.length-1]});}
  // three pretend bedrooms. cx: middle, s: which wall they back onto
  const moons=[];
  const bedroom=(cx,s,k,name,spread)=>{const z=d=>s*(12-d),wp=wallP[k];
    for(const m of[-1,1]){solid(cx+m*4,z(3),.35,6,3,wp);bx(.42,.1,6.1,cue,cx+m*4,3.05,z(3));bx(.5,3.1,.3,white,cx+m*4,1.55,z(6));}
    bx(7.6,3,.4,wp,cx,1.5,z(.3));bx(7.6,.2,.1,white,cx,.12,z(.53));for(let i=0;i<9;i++)bx(.12,2.7,.03,pale,cx-3.4+i*.85,1.6,z(.51));bx(7.7,.1,.5,white,cx,3.03,z(.3));
    solid(cx-2.1,z(2.3),2.2,3.4,.62,wood);bx(2.05,.2,3.1,white,cx-2.1,.7,z(2.3));bx(2.12,.12,2,spread,cx-2.1,.79,z(2.8));bx(1.4,.2,.6,pillow,cx-2.1,.88,z(1.15));bx(2.3,1.5,.18,wood,cx-2.1,.75,z(.62));
    solid(cx-.45,z(1.0),.7,.7,.7,wood);cyl(.06,.35,.06,metal,cx-.45,.88,z(1.0));cyl(.24,.3,.24,lampN,cx-.45,1.2,z(1.0));
    bx(3,.03,2.6,spread,cx+.9,.03,z(3.9));
    // the night-light is really an elevator lock
    const L=LOCKS[k];solid(L.x,L.z,.8,.6,.95,metal);const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0xff4058,toneMapped:false}),r=new THREE.MeshBasicMaterial({color:0xffc070,transparent:true,opacity:.8,toneMapped:false});g.position.set(L.x,1.35,L.z);scene.add(g);
    const c=new THREE.Shape();c.absarc(0,0,.34,.6,Math.PI*2-.6,false);c.absarc(.2,0,.24,Math.PI*2-.95,.95,true);const q=mesh(new THREE.ExtrudeGeometry(c,{depth:.1,bevelEnabled:false}),m,0,0,-.05,g);q.rotation.y=.0;
    const ring=mesh(new THREE.TorusGeometry(.52,.03,6,28),r,0,0,0,g);moons.push({g,m,ring});
    board(2.6,1.5,cx+.9,2.05,z(.56),s<0?0:N,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#071430');q.addColorStop(1,'#274a86');x.fillStyle=q;x.fillRect(0,0,w,h);x.fillStyle='#fff';for(let i=0;i<40;i++)x.fillRect((i*137)%w,(i*71)%(h*.7),2,2);x.fillStyle='#f4ecc8';face(x,w*.7,h*.42,42,'bear');x.fillStyle='#d6dcea';x.fillRect(w/2-5,0,10,h);x.fillRect(0,h/2-5,w,10);x.lineWidth=18;x.strokeStyle='#d6dcea';x.strokeRect(0,0,w,h);});
    sign(name,'#ffd9a0',3.4,.62,cx,3.55,z(.62),s<0?0:N);};
  bedroom(-5,-1,0,'THE DREAMER',mat(0x2f6fd0));bedroom(11,-1,1,'THE SNUGGLER',mat(0xa04a86));bedroom(2,1,2,'THE LITTLE SCOUT',mat(0x3d8a5e));
  // giant toy blocks: a stairway to the top of the gift display
  const block=(x,z,y,s,c,t)=>{solid(x,z,s,s,y+s,mat(c),true,y);const m=[['#ffffff',t]];for(const[a,b,r]of[[0,s/2+.02,0],[s/2+.02,0,E],[-s/2-.02,0,W],[0,-s/2-.02,N]]){const cv=document.createElement('canvas');cv.width=cv.height=128;const x2=cv.getContext('2d');x2.lineWidth=12;x2.strokeStyle='#fff';x2.strokeRect(10,10,108,108);T(x2,t,64,94,'bold 88px sans-serif','#fff');const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const o=new THREE.Mesh(new THREE.PlaneGeometry(s*.9,s*.9),new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.7,depthWrite:false}));o.position.set(x+a,y+s/2,z+b);o.rotation.y=r;scene.add(o);}};
  block(-13.4,9.7,0,1.15,0xb2445a,'Z');block(-15.6,8.4,0,.9,0x3d73c4,'A');
  solid(-8.2,10.4,7.6,1.9,2,pale);bx(7.7,.08,.1,brass,-8.2,2.04,9.42);
  for(let i=0;i<5;i++){const c=[0x3d73c4,0xb2445a,0x3d8a5e,0xb98a2e,0x7a4aa0][i];bx(1.2,.9,.12,mat(c),-11.2+i*1.5,.75,9.4);bx(.14,.92,.14,white,-11.2+i*1.5,.75,9.39);bx(1.22,.14,.14,white,-11.2+i*1.5,.8,9.39);}
  block(12.6,8.8,0,1.5,0x3d73c4,'B');block(10.6,9.6,0,1.5,0xb98a2e,'E');block(14.7,9.4,0,1.5,0x3d8a5e,'D');block(11.7,9.3,1.5,1.3,0xb2445a,'!');
  // posters
  board(2.7,3.4,-20.1,3.1,5.6,E,(x,w,h)=>{x.fillStyle='#04101f';x.fillRect(0,0,w,h);x.fillStyle='#0d2a4c';x.fillRect(40,330,w-80,110);x.fillStyle='#16406e';x.fillRect(30,290,w-60,60);x.fillStyle='#000';x.fillRect(70,365,w-140,90);x.fillStyle='#ff4a5e';for(const s of[-1,1]){x.beginPath();x.arc(w/2+s*42,408,13,0,7);x.fill();}
    T(x,'HAVE YOU CHECKED',w/2,90,'bold 44px sans-serif','#cfeaff');T(x,'UNDER',w/2,170,'bold 84px sans-serif','#5cc0ff');T(x,'THE BED?',w/2,246,'bold 76px sans-serif','#5cc0ff');T(x,'WE DID. HE LIVES THERE NOW.',w/2,520,'bold 27px sans-serif','#cfeaff');T(x,'FUZZ TECH INDUSTRIES',w/2,600,'bold 34px sans-serif','#5cc0ff');});
  board(2.7,3.4,-20.1,3.1,-5.6,E,(x,w,h)=>{x.fillStyle='#04101f';x.fillRect(0,0,w,h);x.fillStyle=x.strokeStyle='#5cc0ff';wireBear(x,w/2,250,165,2.6);T(x,'REST ASSURED',w/2,500,'bold 62px sans-serif','#cfeaff');T(x,'THE BEAR THAT STAYS UP SO YOU WILL NOT',w/2,556,'bold 23px sans-serif','#5cc0ff');T(x,'FUZZ TECH INDUSTRIES',w/2,618,'bold 28px sans-serif','#5cc0ff');});
  board(3.2,1.9,3.1,1.75,-11.9,0,(x,w,h)=>{x.fillStyle='#d9b233';x.fillRect(0,0,w,h);x.fillStyle='#14151a';x.fillRect(14,14,w-28,66);T(x,'SHOWROOM RULES',w/2,64,'bold 46px sans-serif','#d9b233');['1. NO SHOUTING','2. NO RUNNING','3. DO NOT STARE BACK'].forEach((t,i)=>T(x,t,w/2,138+i*58,'bold 32px sans-serif','#14151a'));});
  // elevator: call lights that count it down, and a big sleep light over the door
  const LX=WINGS?46.1:0;sign('ELEVATOR','#8fe6ff',3,.7,19.7+LX,4.35,0,W);if(WINGS)sign('SLEEP TRIAL','#8fe6ff',3,.7,19.7,4.35,0,W);const lamps=[];for(let i=0;i<5;i++){const m=new THREE.MeshBasicMaterial({color:0x10202c,toneMapped:false});const o=mesh(new THREE.SphereGeometry(.13,10,8),m,19.65+LX,3.9,-.9+i*.45);lamps.push(m);o.userData.keep=1;}
  const eye=new THREE.Group();eye.position.set(19.4,5.9,0);eye.rotation.y=W;scene.add(eye);const eyeM=new THREE.MeshBasicMaterial({color:0x6fb8ff,toneMapped:false});
  const mc=new THREE.Shape();mc.absarc(0,0,.75,.6,Math.PI*2-.6,false);mc.absarc(.44,0,.54,Math.PI*2-.95,.95,true);const moon=mesh(new THREE.ExtrudeGeometry(mc,{depth:.12,bevelEnabled:false}),eyeM,0,0,0,eye),open=new THREE.Group();eye.add(open);mesh(new THREE.TorusGeometry(.72,.09,8,30),eyeM,0,0,0,open).scale.y=.62;mesh(SPH,eyeM,0,0,.05,open).scale.set(.24,.24,.1);
  return {animate(t,o){if(o.fox)glass.update(o.fox);eye.visible=!o.fox||o.fox.x<17.5;holo.rotation.y=t*.45;holo.position.y=1.32+Math.sin(t*1.3)*.05;wire.opacity=.36+.05*Math.sin(t*3);
    const up=!o.song,warn=o.song&&o.warn&&Math.sin(t*14)>0;cue.emissive.setHex(up||warn?0xff2a1c:0xffdca0);cue.emissiveIntensity=up?1.25+.45*Math.sin(t*2.9):1.5;eyeM.color.setHex(up||warn?0xff5a44:0xffe6b8);moon.visible=!up;open.visible=up;
    moons.forEach((q,i)=>{const on=o.locks[i],at=o.at===i;q.m.color.setHex(on?0x40ff90:at?0xffe45e:0xff4058);q.ring.visible=!on;q.ring.scale.setScalar(at?1.15-.5*o.copy:1+.08*Math.sin(t*4+i));q.g.rotation.y=Math.sin(t*.8+i)*.35;});
    lamps.forEach((m,i)=>m.color.setHex(o.lift<0?(o.locks.filter(Boolean).length*5/3>i+.5?0x2f9bff:0x10202c):o.lift<13*(1-(i+1)/5)+.01?0xffe45e:0x4a3a10));}};
}
