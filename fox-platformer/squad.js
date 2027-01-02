// CYBERFOX: the game for Chapters 2, 3 and 4 (squads and the chip rifle). Each chapter's room, bears and posters are in its own file (level2.js, level3.js, level4.js).
// Looks, bodies, sounds and blasts are shared with Chapter 1.
// Movement, camera, buttons and path-finding started as a copy of index.html. If the feel changes in one, change the other.
import * as THREE from 'three';
import {softBeam,softShadow} from './soft.js';
import {initVisuals,wireBear} from './visuals.js';
import {call,endCall,updCall,calling,chat,chatNow,endChat,updChat} from './radio.js';
import {earmuffs} from './earmuffs.js';
import {titleMenu,winMenu,pauseMenu,againMenu,arrive} from './menu.js';
import {chipper,breakerBox} from './props.js';
import {dressRifle} from './things.js';
import {initMotion,strideRate} from './motion.js';
import {makeHands} from './hands.js';
import {initBooms} from './boom.js';
import {makeCandles} from './candle.js';
import {makeCam} from './cam.js';
import {D,pips} from './hard.js';
import {makeScenes,lookFrom} from './scenes.js';
import {sfx,bark,spoken,mood,theme,lullaby,setMuted,isMuted,setPlaying,musicOff,setMusicOff} from './sound.js';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;};

const LV=await import({3:'./level3.js',4:'./level4.js',5:'./level5.js',6:'./level6.js'}[document.documentElement.dataset.level]||'./level2.js'),C3=LV.ID===3,C4=LV.ID===4,OUT=!!LV.AREA,UNARMED=!!LV.UNARMED; // UNARMED: Chapter 6. Ryker has no rifle and no grenades, only his voice
// OUT: an outdoor level, with its own size and no walls or door from here
const WM=LV.WINGS&&!OUT?await import(C3?'./wings3.js':C4?'./wings4.js':'./wings.js'):null,WIDE=!!WM,W2=WIDE&&!C3&&!C4,W3=WIDE&&C3,W4=WIDE&&C4,E2=W2||W4,{CP:WCP,X0:WX0,X1:WX1}=WM||{};let WG=null; // what Chapters 2, 3 and 4 have either side of the room (wings.js, wings3.js, wings4.js). E2: he can walk on past the room's east wall
let RU=null; // Chapter 4 brings its own rules (level4.js); empty in the others

/* ---------- tuning ---------- */
const G=24, JUMP=8.7, RUN=6.4, ACC=30, FRIC=17, AIRACC=11, FR=0.38;
const CONE_FULL={L:7,half:36*Math.PI/180}, CONE_SHORT={L:3.4,half:30*Math.PI/180};
const R_KO=2.8,R_FLEE=5.2,FUSE_AFTER=0.35,WAKE=1.4,CHECK_SPEED=3.2,PATROL_SPEED=2.4,KO_TIME=9;
const SLEEPS=[9,11.5,14,16.5,18.5,20.5]; // the squad wakes one at a time
const CHIP_TIME=8,HEAD_TIME=3,JOLT=.95,CHIPS=2,CHIP_REACH=13,COPY_TIME=4;
const SONG=11,AWAKE=7.5,UNLOCK=2.2,LIFT=W3?WM.LIFT:13; // Chapter 3, where the signal takes turns. SONG: how long it is off the bears (they stand still, so this is the one difficulty stretches). AWAKE: how long it is on them and they are up. UNLOCK: seconds per lock. LIFT: seconds until the elevator comes
const {START,SQUAD,CASE,SPARE}=LV;
const DOORX=W3?WM.LIFTX:19.95,DX=DOORX-19.95;
const AREA=LV.AREA||{x0:W3||W4?WX0-4:WIDE?WX0+.9:-19.5,x1:E2?WX1:19.2+DX,z0:-10.9,z1:10.9}; // where Fox can stand
const ROOM=OUT?{x0:AREA.x0-.2,x1:AREA.x1+.3,z0:AREA.z0-.5,z1:AREA.z1+.5,y0:.5,y1:10}:{x0:WIDE?WX0-5:-19.7,x1:E2?WX1-.7:19.5+DX,z0:-11.5,z1:11.5,y0:.5,y1:7};
/* ---------- renderer / scene ---------- */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:devicePixelRatio<2,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
const scene=new THREE.Scene();
const BG=0x07060d;
scene.background=new THREE.Color(BG);
scene.fog=new THREE.Fog(BG,22,55);
const camera=new THREE.PerspectiveCamera(55,1,.1,W4?180:120);
const hemi=new THREE.HemisphereLight(0x7b8ccf,0x1b1226,1.0);scene.add(hemi);
if(LV.LOOK&&LV.LOOK.hemi)hemi.color.setHex(LV.LOOK.hemi);
const sun=new THREE.DirectionalLight(LV.LOOK&&LV.LOOK.sun||0xaab6ff,.8);sun.position.set(-6,14,8);scene.add(sun);
const pL1=new THREE.PointLight(0xff2fa8,60,24,2);pL1.position.set(-5,3.6,-8);scene.add(pL1);
const pL2=new THREE.PointLight(0x19e0ff,60,24,2);pL2.position.set(12,3.6,6);scene.add(pL2);
const boomL=new THREE.PointLight(0xffa040,0,16,2);scene.add(boomL);

const neon=[],signs=[],puddles=[];
const mat=c=>new THREE.MeshLambertMaterial({color:c});
function neonMat(c,i=1.4,blink=0){const m=new THREE.MeshLambertMaterial({color:0x101018,emissive:c,emissiveIntensity:i});neon.push({m,i,blink,o:Math.random()*6});return m;}
const BOXG=new THREE.BoxGeometry(1,1,1),SPH=new THREE.SphereGeometry(1,10,8),CYL=new THREE.CylinderGeometry(1,1,1,10);
function mesh(geo,m,x,y,z,parent=scene){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o;}
function bx(w,h,d,m,x,y,z,parent=scene){const o=mesh(BOXG,m,x,y,z,parent);o.scale.set(w,h,d);return o;}
function sph(rx,ry,rz,m,x,y,z,parent){const o=mesh(SPH,m,x,y,z,parent);o.scale.set(rx,ry,rz);return o;}
function cyl(rx,h,rz,m,x,y,z,parent){const o=mesh(CYL,m,x,y,z,parent);o.scale.set(rx,h,rz);return o;}
const solids=[];
function solid(cx,cz,w,d,top,m,vis=true,y0=0){
  solids.push({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,top});
  if(vis)bx(w,top-y0,d,m,cx,y0+(top-y0)/2,cz);
}
function tex(txt,col,w=256,h=64,bg='rgba(0,0,0,0)'){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  x.fillStyle=bg;x.fillRect(0,0,w,h);x.font='bold '+(h*.6|0)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';
  for(let f=h*.6|0;f>10&&x.measureText(txt).width>w*.9;f--)x.font='bold '+f+'px sans-serif';
  x.shadowColor=col;x.shadowBlur=12;x.fillStyle=col;x.fillText(txt,w/2,h/2+2);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function sign(txt,col,w,h,x,y,z,ry){
  const m=new THREE.MeshBasicMaterial({map:tex(txt,col,256,64,'rgba(6,4,14,.85)'),toneMapped:false});signs.push(m);
  const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);return o;
}
// wall screens and company posters
function board(w,h,x,y,z,ry,draw,cw=512){const c=document.createElement('canvas');c.width=cw;c.height=Math.round(cw*h/w);draw(c.getContext('2d'),c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.MeshBasicMaterial({map:t});signs.push(m);const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);const sd=Math.abs(Math.sin(ry))>.5;bx(sd?.06:w+.16,h+.16,sd?w+.16:.06,metal,x-Math.sin(ry)*.05,y,z-Math.cos(ry)*.05);}
const T=(x,t,X,Y,f,c,a='center')=>{x.font=f;x.fillStyle=c;x.textAlign=a;x.fillText(t,X,Y);};
const face=(x,X,Y,s,ear)=>{x.beginPath();x.arc(X,Y,s,0,7);x.fill();for(const m of[-1,1]){x.beginPath();if(ear==='bear')x.arc(X+m*s*.75,Y-s*.75,s*.36,0,7);else{x.moveTo(X+m*s*.2,Y-s*.85);x.lineTo(X+m*s*.95,Y-s*1.75);x.lineTo(X+m*s*.98,Y-s*.2);}x.fill();}};
const wayN=WIDE?neonMat(C3?0xc8862c:0x19a8d0,.55):null; // softer round a doorway you walk through
const WAYTOP=[];
const wallM=mat(0x1d1b27),metal=mat(0x2c3038),crateM=mat(0x5b4630),crateTop=mat(0x7a6548),cyanN=neonMat(0x19e0ff,1.8);
if(OUT)bx(LV.FLOOR.w,.5,LV.FLOOR.d,mat(0x14111b),LV.FLOOR.cx,-.25,0);else bx(LV.FLOOR?LV.FLOOR.w:47,.5,25,mat(0x14111b),LV.FLOOR?LV.FLOOR.cx:-2.8,-.25,0);
if(!OUT&&!(LV.LOOK||{}).glass){bx(41.6,8,.5,wallM,-.2,4,-12.25);if(WIDE){bx(.5,8,10.75,wallM,-20.2,4,-6.9);bx(.5,8,10.75,wallM,-20.2,4,6.9);WAYTOP.push([bx(.5,4.3,3.1,wallM,-20.2,5.85,0),-20.2]);for(const s of[-1,1])bx(.56,3.7,.16,wayN,-20.2,1.85,s*1.56);WAYTOP.push([bx(.56,.16,3.3,wayN,-20.2,3.7,0),-20.2]);}else bx(.5,8,25,wallM,-20.45,4,0);bx(41.6,8,.5,wallM,-.2,4,12.25);}
if(!OUT){bx(.6,8,10.5,wallM,20.1,4,-6.75);bx(.6,8,10.5,wallM,20.1,4,6.75);if(!W4)WAYTOP.push([bx(.6,4.4,3,wallM,20.1,5.8,0),20.1]);}
const room=LV.build({THREE,scene,mat,neonMat,mesh,bx,sph,cyl,solid,board,T,face,sign,wireBear,BOXG,SPH,CYL,wallM,metal,crateM,crateTop,cyanN,lamps:[pL1,pL2],camera,solids});
// fuel barrels
const barrels=[];
LV.BARRELS.forEach(([x,z])=>{
  const s={x0:x-.45,x1:x+.45,z0:z-.45,z1:z+.45,top:1.1};solids.push(s);
  barrels.push({s,x,z,live:true,m:[mesh(new THREE.CylinderGeometry(.45,.45,1.1,10),mat(0x3b4a3a),x,.55,z),mesh(new THREE.CylinderGeometry(.47,.47,.1,10),neonMat(0xffb020,1.2),x,.7,z)]});
});
// door
const door=new THREE.Group();scene.add(door);
bx(.3,3.6,3,mat(0x464c58),0,1.8,0,door);bx(.34,.14,2.2,mat(0x181b22),0,2.6,0,door);
const lockM=new THREE.MeshBasicMaterial({color:0xff2040});bx(.4,.3,.3,lockM,-.05,1.7,1.1,door);
door.position.set(DOORX,0,0);door.visible=!OUT&&!W4;
if(!OUT&&!W4){const n=wayN||cyanN;bx(.5,.18,3.6,n,19.75,3.7,0);bx(.5,3.7,.18,n,19.75,1.85,-1.7);bx(.5,3.7,.18,n,19.75,1.85,1.7);}
const PANEL=LV.PANEL||{x:0,y:-50,z:0},TABLE=LV.TABLE||{x:0,z:99,w:0,d:0}; // no breaker or map table in Chapter 3
const panel=new THREE.Group();panel.position.set(PANEL.x,PANEL.y,PANEL.z);scene.add(panel);
const pLed=new THREE.MeshBasicMaterial({color:0x30ff60});const pBox=LV.PANEL?breakerBox(pLed):null;if(pBox)panel.add(pBox);
bx(2.4,.04,1.2,mat(0xd8b400),PANEL.x,LV.PANEL?.03:-50,-11.1);
const beamG=new THREE.CylinderGeometry(.95,.6,6,24,1,true);{const q=beamG.attributes.position,a=[];for(let i=0;i<q.count;i++)a.push(1,1,1,q.getY(i)>0?0:1);beamG.setAttribute('color',new THREE.Float32BufferAttribute(a,4));}
const beacon=mesh(beamG,softBeam(new THREE.MeshBasicMaterial({color:0xffc84a,vertexColors:true,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})),PANEL.x,LV.PANEL?3.5:-50,-10.4);
// everything that never moves is glued together, one piece per material, so the phone has far less to draw
if(WIDE)for(const m of scene.children)if(m.isMesh&&m!==room.noExit&&Math.abs(Math.abs(m.position.x)-20)<.9&&Math.abs(m.position.z)<.9&&m.position.y>3.5&&!WAYTOP.some(q=>q[0]===m))WAYTOP.push([m,m.position.x>0?20.1:-20.2]);
{const by=new Map();for(const m of[...scene.children])if(m.isMesh&&!WAYTOP.some(q=>q[0]===m)&&!m.isInstancedMesh&&m.geometry.index&&!m.material.transparent&&m!==beacon&&!barrels.some(b=>b.m.includes(m))&&m.position.y>=.08){const l=by.get(m.material);l?l.push(m):by.set(m.material,[m]);}
  for(const[mt,L]of by){if(L.length<2)continue;const P=[],Q=[],V=[],I=[];let n=0;for(const m of L){m.updateMatrix();const g=m.geometry.clone().applyMatrix4(m.matrix),a=g.attributes;P.push(...a.position.array);Q.push(...a.normal.array);V.push(...a.uv.array);for(const i of g.index.array)I.push(i+n);n+=a.position.count;scene.remove(m);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));g.setIndex(I);const o=new THREE.Mesh(g,mt);o.userData.merged=true;scene.add(o);}}

// Volt's rifle, waiting in an open case by the way in
if(CASE){solid(CASE.x,CASE.z,.8,1.7,.5,mat(0x20242e));const l=bx(.8,.06,1.7,mat(0x20242e),CASE.x+.5,.86,CASE.z);l.rotation.z=1.25;bx(.6,.02,1.5,neonMat(0x19e0ff,1.3),CASE.x,.52,CASE.z);
  for(const s of[-1,1])bx(.05,1.7,.05,mat(0x20242e),CASE.x+.62,.85,CASE.z+s*.7);board(1.7,.5,CASE.x+.58,1.62,CASE.z,-Math.PI/2,(x,w,h)=>{x.fillStyle='#04121a';x.fillRect(0,0,w,h);x.strokeStyle='#35d6ff';x.lineWidth=h*.03;x.strokeRect(h*.05,h*.05,w-h*.1,h*.9);x.fillStyle='#bff2ff';x.textAlign='center';x.textBaseline='middle';x.font=`800 ${h*.36}px sans-serif`;x.fillText('MICRO CHIP',w/2,h*.31,w*.88);x.fillText('RIFLE',w/2,h*.7,w*.88);});}
const caseB=mesh(beamG,softBeam(new THREE.MeshBasicMaterial({color:0x35d6ff,vertexColors:true,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})),CASE?CASE.x:0,CASE?3.5:-50,CASE?CASE.z:0);
const makeRifle=()=>chipper(new THREE.Group(),neonMat(0x35d6ff,2.2));
const caseRifle=makeRifle();caseRifle.position.set(CASE?CASE.x:0,.78,CASE?CASE.z:0);caseRifle.rotation.set(0,0,0);caseRifle.scale.setScalar(1.25);scene.add(caseRifle);
const spare=new THREE.Group();spare.position.set(...SPARE);scene.add(spare);bx(.3,.3,.07,mat(0x1d2a38),0,0,0,spare);bx(.2,.2,.09,neonMat(0x35d6ff,2.4,5),0,0,0,spare);
const pick=new THREE.Group();scene.add(pick);
/* ---------- fox ---------- */
const russet=mat(0xc8531c),cream=mat(0xf2dcb8),dark=mat(0x1c1a20),vestM=mat(0x2f3d2c),olive=mat(0x4a5a3a);
const gogM=new THREE.MeshLambertMaterial({color:0x103038,emissive:0x19e0ff,emissiveIntensity:1.6});
const foxG=new THREE.Group();scene.add(foxG);
const body=new THREE.Group();foxG.add(body);
bx(.5,.52,.36,russet,0,.66,0,body);
bx(.58,.4,.42,vestM,0,.7,0,body);bx(.16,.14,.1,olive,-.15,.56,.24,body);bx(.16,.14,.1,olive,.15,.56,.24,body);
bx(.08,.4,.44,neonMat(0x19e0ff,1.2),.2,.7,0,body);
const head=new THREE.Group();head.position.set(0,1.1,.02);body.add(head);if(!LV.HERO)head.add(earmuffs());
bx(.5,.42,.44,russet,0,0,0,head);bx(.24,.17,.3,cream,0,-.07,.33,head);bx(.08,.07,.06,dark,0,0,.5,head);
bx(.52,.1,.47,dark,0,.1,0,head);
[-.13,.13].forEach(x=>{const l=mesh(new THREE.CylinderGeometry(.1,.1,.1,10),gogM,x,.1,.24,head);l.rotation.x=Math.PI/2;
  const e=mesh(new THREE.ConeGeometry(.12,.3,4),russet,x*1.3,.33,-.02,head);e.rotation.z=-x*1.5;mesh(new THREE.ConeGeometry(.06,.14,4),dark,x*1.3,.4,0,head).rotation.z=-x*1.5;});
const armL=new THREE.Group(),armR=new THREE.Group();armL.position.set(-.37,.88,0);armR.position.set(.37,.88,0);body.add(armL,armR);
bx(.14,.4,.14,russet,0,-.18,0,armL);bx(.14,.4,.14,russet,0,-.18,0,armR);bx(.16,.1,.16,dark,0,-.4,0,armL);bx(.16,.1,.16,dark,0,-.4,0,armR);
const legL=new THREE.Group(),legR=new THREE.Group();legL.position.set(-.14,.4,0);legR.position.set(.14,.4,0);foxG.add(legL,legR);
bx(.17,.3,.2,dark,0,-.2,.02,legL);bx(.17,.3,.2,dark,0,-.2,.02,legR);bx(.19,.12,.28,dark,0,-.36,.05,legL);bx(.19,.12,.28,dark,0,-.36,.05,legR);
const tail=new THREE.Group();tail.position.set(0,.5,-.2);body.add(tail);
const tIn=new THREE.Group();tIn.rotation.x=-1.0;tail.add(tIn);
const tc=mesh(new THREE.ConeGeometry(.24,.75,7),russet,0,.38,0,tIn);tc.scale.z=1.1;
mesh(new THREE.OctahedronGeometry(.17),cream,0,.76,0,tIn);
const shadowM=softShadow();
const SHG=new THREE.PlaneGeometry(1.25,1.25);
const foxSh=new THREE.Mesh(SHG,shadowM);foxSh.rotation.x=-Math.PI/2;scene.add(foxSh);
/* ---------- the squad ---------- */
function makeCone(c){const v=[0,0,0],N=32;for(let i=0;i<=N;i++){const a=-c.half+2*c.half*i/N;v.push(Math.sin(a)*c.L,0,Math.cos(a)*c.L);}
  const idx=[];for(let i=1;i<=N;i++)idx.push(0,i+1,i);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);const c4=[];for(let i=0;i<N+2;i++)c4.push(1,1,1,i?.1:.8);g.setAttribute('color',new THREE.Float32BufferAttribute(c4,4));return g;}
function sprite(txt,col,s){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='bold 54px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=6;x.strokeStyle='#000';x.strokeText(txt,32,34);x.fillStyle=col;x.fillText(txt,32,34);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));m.scale.set(s,s,1);m.visible=false;m.renderOrder=9;scene.add(m);return m;}
const SHB=SHG;
function makeBear(def,i){
  const gg=new THREE.Group();gg.rotation.order='YXZ';scene.add(gg);
  const fur=mat(0x8a5a3a),furPatch=mat(0xb48a58),furLt=mat(0xd0a878),greenU=mat(0x3d5a2a),greenD=mat(0x2a3d1e),stitch=mat(0x1a1210);
  const eyeM=new THREE.MeshBasicMaterial({color:0xff3020});
  sph(.52,.55,.46,fur,0,.82,0,gg);                         // round body
  cyl(.56,.5,.5,greenU,0,.8,0,gg);                          // scrappy green jacket
  cyl(.6,.1,.54,mat(0x1a1d14),0,.55,0,gg);                  // belt
  bx(.2,.14,.04,mat(0xe8c020),.25,1.0,.5,gg);              // badge
  bx(.22,.22,.04,furPatch,-.2,.6,.46,gg);                   // patch
  const bHead=new THREE.Group();bHead.position.set(0,1.5,.04);gg.add(bHead);
  sph(.38,.34,.34,fur,0,0,0,bHead);
  sph(.14,.14,.14,fur,-.27,.3,0,bHead);sph(.14,.14,.14,fur,.27,.3,0,bHead);   // round ears
  sph(.08,.08,.04,mat(0x5a3a30),-.27,.3,.08,bHead);sph(.08,.08,.04,mat(0x5a3a30),.27,.3,.08,bHead);
  sph(.16,.12,.14,furLt,0,-.08,.3,bHead);sph(.05,.04,.04,stitch,0,-.04,.42,bHead);
  sph(.095,.095,.06,eyeM,.14,.08,.32,bHead);                // one glowing eye
  sph(.07,.07,.04,stitch,-.14,.08,.32,bHead);bx(.14,.025,.02,furLt,-.14,.08,.355,bHead);bx(.025,.14,.02,furLt,-.14,.08,.355,bHead); // button eye
  bx(.22,.2,.04,furPatch,-.05,.2,.3,bHead);
  cyl(.31,.1,.28,greenU,0,.3,0,bHead).position.y=.36;      // cap
  bx(.4,.04,.2,greenD,0,.33,.3,bHead);
  const wireA=bx(.03,.3,.03,mat(0xff3030),.3,.0,-.1,bHead);wireA.rotation.z=-.7;
  const wireB=bx(.03,.26,.03,mat(0x19e0ff),-.3,-.05,-.08,bHead);wireB.rotation.z=.8;
  const bArmL=new THREE.Group(),bArmR=new THREE.Group();bArmL.position.set(-.55,1.0,0);bArmR.position.set(.55,1.0,0);gg.add(bArmL,bArmR);
  cyl(.13,.5,.13,fur,0,-.22,0,bArmL);cyl(.13,.5,.13,fur,0,-.22,0,bArmR);cyl(.15,.1,.15,greenU,0,-.02,0,bArmL);cyl(.15,.1,.15,greenU,0,-.02,0,bArmR);
  const baton=bx(.07,.07,.6,neonMat(0x19e0ff,2),0,-.45,.28,bArmR);       // stun baton
  const bLegL=new THREE.Group(),bLegR=new THREE.Group();bLegL.position.set(-.22,.5,0);bLegR.position.set(.22,.5,0);gg.add(bLegL,bLegR);
  cyl(.17,.5,.17,fur,0,-.25,0,bLegL);cyl(.17,.5,.17,fur,0,-.25,0,bLegR);bx(.24,.1,.32,greenD,0,-.48,.05,bLegL);bx(.24,.1,.32,greenD,0,-.48,.05,bLegR);
  const coneF=makeCone(CONE_FULL),coneS=makeCone(CONE_SHORT),edgeOf=g=>{const e=new THREE.BufferGeometry();e.setAttribute('position',g.attributes.position);return e;},edgeF=edgeOf(coneF),edgeS=edgeOf(coneS);
  const coneM=new THREE.MeshBasicMaterial({color:0xff2040,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide,vertexColors:true}),edgeM=new THREE.LineBasicMaterial({color:0xff5a70,transparent:true,opacity:.75,depthWrite:false});
  const cone=new THREE.Mesh(coneF,coneM);cone.position.y=.06+i*.004;cone.frustumCulled=false;gg.add(cone);const edge=new THREE.LineLoop(edgeF,edgeM);edge.frustumCulled=false;edge.layers.set(1);cone.add(edge);
  const spEx=sprite('!','#ff3d6e',1),spQ=sprite('?','#8ff3ff',.9),spZ=sprite('Z','#8ff3ff',.9);
  const stars=new THREE.Group();scene.add(stars);for(let k=0;k<3;k++)mesh(new THREE.OctahedronGeometry(.13),new THREE.MeshBasicMaterial({color:0xffe45e}),Math.cos(k*2.09)*.5,0,Math.sin(k*2.09)*.5,stars);
  const sh=new THREE.Mesh(SHB,shadowM);sh.scale.setScalar(1.3);sh.rotation.x=-Math.PI/2;scene.add(sh);
  const chipM=new THREE.MeshBasicMaterial({color:0x35d6ff,toneMapped:false}),chipG=new THREE.Group();bx(.15,.15,.05,mat(0x10161f),0,0,0,chipG);bx(.09,.09,.06,chipM,0,0,0,chipG);
  const cc=document.createElement('canvas');cc.width=cc.height=96;const ct=new THREE.CanvasTexture(cc),cnt=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,depthTest:false,toneMapped:false}));cnt.renderOrder=11;cnt.visible=false;scene.add(cnt);
  const motion=initMotion({foxG:new THREE.Group(),fox:{},gg,bear:{head:bHead,armL:bArmL,armR:bArmR,legL:bLegL,legR:bLegR,baton}});
  const g={y:1,i,def,boss:!!def.boss,root:gg,parts:{root:gg,head:bHead,armL:bArmL,armR:bArmR,legL:bLegL,legR:bLegR,eyeM,baton,motion,model:i>=SQUAD.length?'one':!UNARMED&&(C4||OUT)||C3&&def.boss?'bear':'guard',bend:motion.bend},motion,cone,edge,coneF,coneS,edgeF,edgeS,coneM,edgeM,spEx,spQ,spZ,stars,sh,chipG,chipM,cnt,cc,ct,eyeM};
  resetBear(g);return g;}
function resetBear(g){const p=g.def.round[0];Object.assign(g,{x:p[0],z:p[1],h:p[2]||0,vx:0,vz:0,wp:0,pause:p[3]||.8,look:p[2]??null,state:'patrol',prev:'patrol',timer:0,meter:0,t:g.i*1.7,phase:'',tx:0,tz:0,anim:0,downT:0,scan:0,hv:0,sp:0,koT:9,calm:0,lost:0,hunt:false,woke:false,chip:0,beep:0,mate:null,way:null,pathT:0,pathTo:'',shown:-1});g.jolt=0;g.motion.reset();g.root.visible=g.sh.visible=true;}
const MO=initMotion({foxG,fox:{body,head,armL,armR,legL,legR,tail},gg:new THREE.Group(),bear:{}});
const HANDS=makeHands({fox:new Proxy({},{get:(_,k)=>fox[k],set:(_,k,v)=>(fox[k]=v,true)}),MO,sfx});
const bears=SQUAD.map(makeBear),big=C4?makeBear({round:[[0,40]]},SQUAD.length):null;
const gone=g=>g.state==='out',busy=g=>g.state==='burn'||g.state==='turn'||g.state==='clinch'||g.state==='out';
/* ---------- particles / grenades ---------- */
const pMats={trail:new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}),
  spark:new THREE.MeshBasicMaterial({color:0xffe080,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}),
  drop:new THREE.MeshBasicMaterial({color:0x9fd8ff,transparent:true,opacity:.6,depthWrite:false}),
  smoke:new THREE.MeshBasicMaterial({color:0x40404c,transparent:true,opacity:.55,depthWrite:false}),
  elec:new THREE.MeshBasicMaterial({color:0x66ccff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})};
const parts=[];for(let i=0;i<110;i++){const m=new THREE.Mesh(BOXG,pMats.spark);m.visible=false;scene.add(m);parts.push({m,life:0,max:1,s:.1,vx:0,vy:0,vz:0,g:0});}
let pi=0;
function emit(kind,x,y,z,vx,vy,vz,life,s,g=0){const p=parts[pi++%parts.length];p.m.material=pMats[kind];p.m.position.set(x,y,z);p.vx=vx;p.vy=vy;p.vz=vz;p.life=p.max=life;p.s=s;p.g=g;p.m.visible=true;}
function splash(x,y,z,n,v){for(let i=0;i<n;i++){const a=Math.random()*6.283;emit('drop',x+Math.cos(a)*.12,y+.05,z+Math.sin(a)*.12,Math.cos(a)*v*(.4+Math.random()*.6),v*(.6+Math.random()*.8),Math.sin(a)*v*(.4+Math.random()*.6),.32,.055,12);}}
function updParts(dt){for(const p of parts){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.m.visible=false;continue;}
  p.vy-=p.g*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;const k=p.life/p.max;p.m.scale.setScalar(p.s*(p.m.material===pMats.smoke?2-k:k));}}
const nadeGeo=new THREE.SphereGeometry(.17,8,6),nadeM=mat(0xc9a21a),leafM=mat(0x2f8a2f);
const fuseM=new THREE.MeshBasicMaterial({color:0xff3010});
const streakM=new THREE.MeshBasicMaterial({color:0xffb050,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false});
const nadeLeafG=new THREE.ConeGeometry(.08,.2,4),nadeFuseG=new THREE.SphereGeometry(.05,6,4);
const nades=[];let slowT=0;
const BOOM=initBooms(scene),shock={x:0,y:0,z:0,t:9,flash:0};let stopT=0,kick=0;
function explode(n){
  boomL.color.setHex(0xffa040);const {x,y,z}=n.p,big=n.big||1,near=clamp(1.25-Math.hypot(fox.x-x,fox.z-z)/20,.35,1);boomL.position.set(x,y+1.2,z);boomL.intensity=300*big;
  shake=Math.min(1.15,Math.max(shake,.95*near*big));kick=Math.max(kick,near);
  const again=shock.t<.45;Object.assign(shock,{x,y:y+.6,z,t:0,flash:again?0:.22*near});if(!again)stopT=.07;
  BOOM.boom(x,y,z,big,n.big?[0x8a2f1c,0x5a2014,0xd8b400,0x39393f]:undefined);
  sfx('boom',near);if(navigator.vibrate)try{navigator.vibrate([90,40,60]);}catch(_){}
  if(WIDE)WG.blast(x,z);
  for(const b of barrels)if(b.live&&Math.hypot(b.x-x,b.z-z)<3.4&&!segHit(x,z,b.x,b.z)){b.live=false;booms.push({b,t:.08+Math.random()*.08});}
  for(const g of bears){if(busy(g)||g.state==='ko'||segHit(x,z,g.x,g.z))continue;const d=Math.hypot(g.x-x,g.z-z);if(d<R_KO)knock(g);else if(d<R_FLEE)scare(g,x,z);}
  noise(x,z,14,true);if(RU)RU.blast(x,z);
  if(Math.hypot(fox.x-x,fox.z-z)<2.4&&Math.abs(fox.y-y)<2.5&&!segHit(x,z,fox.x,fox.z)){toast('Too close');hurtFox(x,z,'blast');}
}
const booms=[];
function updBooms(dt){for(let i=booms.length-1;i>=0;i--){const q=booms[i];if((q.t-=dt)>0)continue;booms.splice(i,1);const b=q.b,k=solids.indexOf(b.s);if(k>=0)solids.splice(k,1);for(const m of b.m)m.visible=false;stats.barrels=(stats.barrels||0)+1;explode({p:{x:b.x,y:.4,z:b.z},big:1.25});}}
function updFx(dt){
  BOOM.update(dt);shock.t+=dt;kick*=Math.exp(-7*dt);
  boomL.intensity=boomL.intensity<2?0:boomL.intensity*Math.exp(-6*dt);
}
/* ---------- the bear's glitchy voice box ---------- */
// polite and quiet on purpose: they mean every word
const LINES={burn:["Excuse me.","That is warm."],patrol:["All quiet.", "Nobody should be awake.", "It is very late.", "I can hear breathing.", "We hold you close."],alert:["You are up late.", "Hello, little one.", "I see you."],sleep:[C3?"Standing still.":"Good night."],flee:["No. No, no."],return:["Much better."],search:["It is past your bedtime.", "I know you are here.", "You can come out now."],card:["That is mine.", "Give it back, please."],home:["He will get tired.", "Good night, then."],caught:["There you are.", "Shhh. Go to sleep."],check:["Something is broken."],turn:["Come here, brother.", "Hold still."],lonely:["Is anybody there?", "I do not feel well."],alarm:["Somebody took the plans."],lift:["Nobody called the elevator."],hit:["That was not nice.", "What was that?"],hith:["My eye.", "I can not see."],hitz:["...mm..."],big:["I was the first."],bigrun:["Come here.", "Hold still."],bigwall:["That was a wall.", "Where did you go?"],bigbox:["That is not you.", "It broke."],bighug:["There, there.", "Shhh."],wake:C3?['My turn.','Good evening.']:['It got dark.'],boss:C3?['Stand up straight, please.','Something moved.']:C4?['They sleep so well.','Leave it on.']:['Every home. Every bed.','They will thank us.']};
const sayC=document.createElement('canvas');sayC.width=640;sayC.height=112;const sayT=new THREE.CanvasTexture(sayC);sayT.colorSpace=THREE.SRGBColorSpace;
const sayS=new THREE.Sprite(new THREE.SpriteMaterial({map:sayT,transparent:true,depthTest:false,toneMapped:false}));sayS.visible=false;sayS.renderOrder=10;scene.add(sayS);
let sayFor=0,sayNext=4,sayLast='';
let sayer=null;
function say(g,k,len=2.4){sayer=g;let L=LINES[k];if(!L)return;const V=L.filter(t=>spoken(t,g===big));if(V.length)L=V;let t=L[Math.random()*L.length|0];if(t===sayLast&&L.length>1)t=L[(L.indexOf(t)+1)%L.length];sayLast=t;
  const x=sayC.getContext('2d');x.clearRect(0,0,640,112);let f=34;do{x.font='bold '+f+'px ui-monospace,Menlo,monospace';f-=2;}while(x.measureText(t).width>590);
  const w=x.measureText(t).width+44,l=320-w/2;x.fillStyle='rgba(8,9,20,.88)';x.strokeStyle='#ff5a4a';x.lineWidth=4;x.fillRect(l,14,w,66);x.strokeRect(l,14,w,66);x.beginPath();x.moveTo(306,80);x.lineTo(320,104);x.lineTo(334,80);x.fillStyle='#ff5a4a';x.fill();
  x.fillStyle='#ffe9df';x.textAlign='center';x.textBaseline='middle';x.fillText(t,320,49);sayT.needsUpdate=true;sayFor=len;bark(t,g===big,1.15-Math.hypot(fox.x-g.x,fox.z-g.z)/24);}
function talk(g){const st=g.state;if(st===g.said)return;g.said=st;const k=st==='hug'?'caught':st==='clinch'?'':st;if(LINES[k]&&k!=='patrol'&&(sayFor<.6||sayer===g||st==='alert'||st==='turn'||st==='burn'))say(g,k);}
function updSay(dt){
  if((sayNext-=dt)<0){sayNext=6+Math.random()*6;const L=bears.filter(g=>g.state==='patrol'&&Math.hypot(fox.x-g.x,fox.z-g.z)<22);if(L.length&&sayFor<=0){const g=L[Math.random()*L.length|0];say(g,g.boss?'boss':'patrol',3);}}
  sayFor-=dt;const g=sayer;sayS.visible=sayFor>0&&g&&!gone(g)&&camera.position.distanceTo(g)>4.5;if(!sayS.visible)return;
  const k=clamp(camera.position.distanceTo(g)*.34,3.2,7.5)*(innerWidth<innerHeight?.9:1.15)*(1-.45*aimK);sayS.scale.set(k,k*.175,1);sayS.position.set(g.x,(g.state==='ko'?1.9:g.state==='sleep'&&!C3?2.7:3.3)+(g.chip>0?.5:0)+(g===big?2.6:0)+k*.05,g.z);}

/* ---------- state ---------- */
const fox={x:START.x,y:0,z:START.z,vx:0,vy:0,vz:0,ry:Math.PI/2,grounded:true,coyote:0,anim:0,squash:0,inv:0,cd:0,arm:0,hp:D.hp};let maxHp=D.hp;
let CN=null; // the Roman candles (candle.js): Chapters 3, 4 and 5
let ammo=2,chips=0,hasRifle=false,copy=0,copying=false,plans=false,state='play',power=true,powerT=0,shake=0,doorOpen=0,doorOpening=false,doorSnd=0,jumpBuf=0,gameT=0,stats={},objKey='',paused=false,pendingReset=false,losses=0,popped=0;
let locks=[false,false,false],ci=0,songT=0,lift=-1,hitsBefore=0,songHud='',introT=0;const /* true while the bears stand still */ songOn=()=>C3&&lift<0&&songT<SONG*D.gap,open_=()=>locks.filter(Boolean).length,soon=()=>songT>SONG*D.gap-2.6;
let camYaw=Math.PI/2,inX=0,inY=0,throwReq=false,interactReq=false,aiming=false,aimK=0,aimP=.12,lock=null,rifleCd=0,recoil=0;
// ---- camera: drag anywhere on the picture to look around. On its own it only turns gently with you when you run sideways ----
// The stick is always relative to what is on screen. Arm length eases (quick in, slow out) and jumps do not bob the view.
const eye=makeCam();
const CAM={dist:7.6,pitch:.5,pMin:.16,pMax:1.05,turn:1.6,hold:1.4};
let camPitch=CAM.pitch,camArm=1,camHold=0,camGY=0,lookId=null,lookX=0,lookY=0;const camLead=[0,0];
const camAnchor=new THREE.Vector3(),camLook=new THREE.Vector3(),dbg={camMin:[1e9,1e9,1e9],camMax:[-1e9,-1e9,-1e9]};
let lastHit='';
let away=false,awayT=0; // USE on the exit, or reaching the open elevator: from here on nothing can touch him
function hurtFox(ax,az,why='bear'){
  if(away||fox.inv>0||state!=='play')return;
  fox.hp--;fox.inv=1.8;sfx(why==='blast'?'hurt':'zap');lastHit=why;if(why!=='x')stats.hits=(stats.hits||0)+1;
  const dx=fox.x-ax,dz=fox.z-az,d=Math.hypot(dx,dz)||1;const J=['laser','press','jack','ride','train','wave','song','signal','beam','bolt','tick','bars','van','drone','live'].includes(why)?6.5:why==='dart'?4:11;fox.vx=dx/d*J;fox.vz=dz/d*J;fox.vy=J<11?3:5;fox.grounded=false;
  $('dmg').style.opacity=1;setTimeout(()=>$('dmg').style.opacity=0,120);shake=.5;drawHP();
  endAim(false);
  if(fox.hp<=0){pendingReset=true;losses++;}
}
function drawHP(){document.body.classList.toggle('low',fox.hp===1);$('hp').innerHTML=pips(fox.hp,maxHp);}
function drawAmmo(){if(UNARMED){$('ammo').textContent='';$('bChip').style.display='none';return;}$('ammo').innerHTML='<i class="ic pine"></i>'+ammo+(hasRifle?'<i class="ic chip"></i>'+chips:'')+(CN&&CN.n?'<i class="ic roman"></i>'+CN.n:'');$('bChip').style.display=hasRifle?'flex':'none';$('bChip').style.opacity=chips?1:.45;}
let toastT=0;
function toast(s){if(s==='CHECKPOINT'&&$('mini')?.style.display==='flex')return;const t=$('toast');t.textContent=s;t.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>t.style.opacity=0,1900);}
function setObj(k,a,b){if(k===objKey)return;objKey=k;$('obj').innerHTML=a+(b?'<small>'+b+'</small>':'');}
// Chapter 3: the signal. While it is on every bear but the watchman sleeps where he stands. When it stops they are up and looking
function updSong(dt){if(!C3)return;
  if(lift<0){const was=songOn();songT+=dt;if(songT>=SONG*D.gap+AWAKE)songT=0;const on=songOn();if(was&&!on){for(const g of bears)if(g.state==='sleep'){g.state='wake';g.timer=.9+g.i*.15;}}
    if(on)for(const g of bears)if(!g.boss&&['patrol','home','search','alert','chase','flee','wake'].includes(g.state)){g.state='sleep';g.timer=1e9;g.meter=0;g.hunt=g.woke=false;g.vx=g.vz=g.sp=0;}
    lullaby(on?0:songT>SONG*D.gap+AWAKE-2.6?2:1); // heard while it has them
  }else{lullaby(lift>0?1:0,.6);if(lift>0){const a=Math.ceil(lift);lift=Math.max(0,lift-dt);if(Math.ceil(lift)!==a&&a<=6)sfx('beep',.8);if(!lift){doorOpening=true;sfx('ding');toast('Get in');}}}
  const n=lift>0?Math.ceil(lift):Math.ceil(songOn()?SONG*D.gap-songT:SONG*D.gap+AWAKE-songT),h=lift>=0?'<span style="color:#ffe45e">\u25B2 '+(lift>0?'ELEVATOR '+n:'ELEVATOR HERE')+'</span>':songOn()?'SIGNAL IN '+n:'<span style="color:#ff7a66">SIGNAL '+n+'</span>';const k=open_(),q=h+(lift<0?'<div class="lk">'+[0,1,2].map(i=>'<i'+(i<k?' class="on"':'')+'></i>').join('')+'LOCKS '+k+' OF 3</div>':'');if(q!==songHud){songHud=q;$('fuses').innerHTML=q;}}
function nearLock(){if(!C3)return -1;for(let i=0;i<3;i++){const L=LV.LOCKS[i];if(!locks[i]&&Math.hypot(fox.x-L.x,fox.z-L.z)<1.9)return i;}return -1;}
const cine=makeScenes(camera),DOORSHOT=[14.3,3.1,1.5],seeBear=(g,s,f)=>({p:lookFrom(camClip,g.x,g.z,camYaw),l:[g.x,1.1,g.z],s,do:f});let lockShown=true,rode=false;
function unlock(){const i=ci;copying=false;copy=0;sfx('unlock');cine.play('lock'+open_(),[{p:DOORSHOT,l:[19.6,3.1,0],s:1.1,do(){locks[i]=true;unlocked();}}]);}
function unlocked(){shake=Math.max(shake,.2);sfx('ding',.6);const n=open_();toast(n===3?'ALL LOCKS OPEN':'LOCK '+n+' OF 3');if(n===1)chat('k1');if(n===3)chat('k3');}
function callLift(){copying=false;const g=bears.filter(b=>b.state==='sleep').sort((a,b)=>Math.hypot(a.x-fox.x,a.z-fox.z)-Math.hypot(b.x-fox.x,b.z-fox.z))[0];const DS=[DOORSHOT[0]+DX,3.1,1.5],DL=[19.6+DX,3.6,0];cine.play('lift',[{p:DS,l:DL,s:1.1,do(){lift=LIFT;chat('lift');sfx('ding');}},...(g?[seeBear(g,1.2,wakeAll)]:[{p:DS,l:DL,s:.1,do:wakeAll}])]);}
const left=()=>bears.filter(g=>!gone(g)).length;
function common(){ // the lines every chapter shares
  const c=bears.find(g=>g.chip>0&&!gone(g));
  if(held())setObj('hug','He\u2019s got you','');
  else if(aiming)setObj(lock?(lockHead?'lockh':'lock'):'aim',lock?(lockHead?'Head shot: let go':'Let go to fire'):'Put the beam on a bear',lock?'':'Miss, and you have to go get the chip');
  else if(!RU.V.boss&&bears.some(g=>g.state==='chase'))setObj('chase','Run','Get out of his sight');
  else if(c&&!RU.V.boss)setObj('chip'+Math.ceil(c.chip),'Chip goes off in '+Math.ceil(c.chip)+'s','He hugs whoever is nearest');
  else return false;return true;}
function updObjective(){
  if(RU){RU.objective(common);return;}
  if(C3){updObjective3();return;}
  const hug=bears.some(g=>g.state==='hug'),ch=bears.some(g=>g.state==='chase'),c=bears.find(g=>g.chip>0&&!gone(g));
  if(hug)setObj('hug','He\u2019s got you','');
  else if(away)setObj('out',W2?'Going up':'You\u2019re out','');
  else if(W2&&(!ch||plans&&fox.x>20.6)&&!aiming&&!copying&&!(c&&!plans)&&WG.goal())setObj(...WG.goal());
  else if(plans)setObj('run'+(left()?1:0),left()?'RUN! Get to the exit':'Room clear. Walk out the exit',left()?'The whole squad is awake. The breaker still puts them down':'');
  else if(ch)setObj('chase','Run','Get out of sight, or climb up high');
  else if(aiming)setObj(lock?(lockHead?'lockh':'lock'):'aim',lock?(lockHead?'Head shot: let go':'Let go to fire'):'Put the beam on a bear',lock?(lockHead?'':'Aim for the head and it goes off sooner'):'Miss, and you have to go get the chip');
  else if(copying)setObj('c'+(copy*20|0),'Reading the map \u2014 '+(copy*100|0)+'%',power?(nearTable()?'Stay by the table':'Go back to the table'):'The table is dead. Turn the power back on');
  else if(c)setObj('chip'+Math.ceil(c.chip),'Chip goes off in '+Math.ceil(c.chip)+'s','He hugs whoever is nearest');
  else if(!hasRifle)setObj('rifle','Pick up the Micro Chip Rifle','In the lit case. One chip and a bear turns on his friends');
  else if(!power)setObj('dark','The squad is asleep, not for long','The map table is dead without power');
  else setObj('plans'+(chips?1:0),'Find the off switch on the map table',chips?'Hold CHIP, drag to aim, let go to fire':'Sneak round behind them');
}
function updObjective3(){
  const c=bears.find(g=>g.chip>0&&!gone(g));
  if(held())setObj('hug','He\u2019s got you','');
  else if(lift===0)setObj('in','Get in the elevator','');
  else if(lift>0&&W3&&WG.sentry.locked)setObj('cover','Get behind something','The sentry sees over the blocks');
  else if(lift>0)setObj('lift',left()?'Stay alive until it gets here':'Wait for the elevator',left()?'The signal stays on now. Keep moving':'');
  else if(bears.some(g=>g.state==='chase'))setObj('chase','Run',bears.some(g=>g.state==='chase'&&!g.boss)?'Hold out until the signal stops':'Get out of his sight');
  else if(aiming)setObj(lock?(lockHead?'lockh':'lock'):'aim',lock?(lockHead?'Head shot: let go':'Let go to fire'):'Put the beam on a bear',lock?(lockHead?'':'Aim for the head and it goes off sooner'):'Miss, and you have to go get the chip');
  else if(copying)setObj('c'+(copy*20|0),'Opening the lock \u2014 '+(copy*100|0)+'%',nearLock()===ci?'Stay close':'Go back to it');
  else if(c)setObj('chip'+Math.ceil(c.chip),'Chip goes off in '+Math.ceil(c.chip)+'s','He hugs whoever is nearest');
  else if(W3&&WG.goal())setObj(...WG.goal());
  else if(open_()===3)setObj('call','Call the elevator','Far end of the hall. It\u2019s loud, and they\u2019ll all come');
  else setObj('find'+open_()+(songOn()?1:0),'Find a way upstairs',songOn()?(W3?'Locks: ':'Elevator locks: ')+open_()+' of 3. One in each bedroom':'The signal is on. Stay out of sight');
}
function reset(keep){cine.stop();HANDS.stop();const kept=(WIDE||LV.WINGS)&&keep?keepSquad():null;
  Object.assign(fox,{x:START.x,y:0,z:START.z,vx:0,vy:0,vz:0,ry:Math.PI/2,inv:0,cd:0,hp:maxHp=D.hp,grounded:true});endAim(false);
  MO.reset();if(CN)CN.reset(kept&&kept.cand);for(const g of bears){resetBear(g);g.said='patrol';g.dorm=undefined;}
  for(const n of nades)scene.remove(n.g,n.s);nades.length=0;
  BOOM.clear();shock.t=9;stopT=kick=0;boomL.intensity=0;for(const p of parts){p.life=0;p.m.visible=false;}
  for(const m of loose)scene.remove(m);loose.length=0;for(const g of bears)g.jolt=0;holdT=0;flashT=0;traceT=0;
  rifleCd=0;booms.length=0;for(const b of barrels){b.live=true;for(const m of b.m)m.visible=true;if(!solids.includes(b.s))solids.push(b.s);}
  slowT=0;sayFor=0;sayNext=2.5;sayS.visible=false;endCall();endChat();
  ammo=2+D.ammo;chips=0;hasRifle=false;caseRifle.visible=true;spare.visible=true;copy=0;copying=plans=false;popped=0;power=true;powerT=0;doorOpen=0;doorOpening=away=rode=false;awayT=0;objKey='';
  hitsBefore=keep?hitsBefore+(stats.hits||0):0;if(!keep||!(C3||RU||WIDE)){gameT=0;hitsBefore=0;}stats={thrown:0,shots:0,hits:0};
  // Chapter 3: he already has the rifle, and after a knockout the locks he opened stay open
  if(RU){hasRifle=!UNARMED;chips=LV.CHIPS||0;caseRifle.visible=false;if(!keep)introT=1.2;RU.reset(keep);if(!WIDE&&kept)restore(kept);}
  if(WIDE){WG.reset(!keep);const n=WG.cp,s=kept;Object.assign(fox,{x:WCP[n][0],z:WCP[n][1]});if(!keep)introT=0;
    if(s){restore(s);      if(W2&&n>=5){plans=true;lockShown=true;doorOpen=1;WG.openOut();let k=0;for(const g of bears)if(!gone(g)){g.hunt=true;g.x=4+(k%2)*3;g.z=-3+(k>>1)*5;g.state=g.said='wake';g.timer=1.6+k++*.8;g.woke=true;}}}}
  if(C3){hasRifle=true;if(!kept)chips=CHIPS;caseRifle.visible=false;if(!keep){locks=[false,false,false];introT=1.2;}songT=keep?0:-4;lift=-1;ci=0;for(const g of bears)if(!g.boss&&!gone(g)){g.state=g.said='sleep';g.timer=1e9;}}hud0();
  pendingReset=false;state='play';$('ov').style.display='none';shake=0;aimK=0;recoil=0;
  eye.reset();camYaw=Math.PI/2;camPitch=CAM.pitch;camArm=1;camHold=0;camGY=0;camLead[0]=camLead[1]=0;camAnchor.set(fox.x,fox.y,fox.z);camLook.set(fox.x+2,1,fox.z);
  drawHP();drawAmmo();updObjective();
}
// a chapter that has been made bigger keeps its times apart from the short version's, which nobody could beat
const timeKey=(LV.WINGS?'foxTime2_ch':'foxBest_ch')+LV.ID;
const hud0=()=>{songHud='';if(!C3&&!RU)$('fuses').textContent='';};
// Chapters 2 and 3: what he keeps when he starts again from a checkpoint
const keepSquad=()=>({chips:chips+loose.length+bears.filter(g=>g.chip>0).length,ammo,hasRifle,plans,spare:spare.visible,cand:CN&&CN.keep(),out:bears.filter(gone).map(g=>g.i)});
function restore(s){hasRifle=s.hasRifle;caseRifle.visible=!hasRifle;spare.visible=s.spare;ammo=Math.max(ammo,s.ammo);for(const g of bears)if(s.out.includes(g.i)){g.state=g.said='out';popped++;for(const m of[g.root,g.cone,g.spEx,g.spQ,g.spZ,g.stars,g.sh,g.cnt])m.visible=false;}
  if(CN&&s.cand)CN.restore(s.cand);
  if(hasRifle)chips=Math.max(s.chips,Math.min(2,Math.ceil(left()/2)));}
// how high the camera may go: under the ceiling of the place the camera itself is in. He can be through a doorway while it is still in the low hall behind him
const camTop=x=>{if(!WIDE)return ROOM.y1;const h=W4?(x>20?8.5:6):W3?6:4.7;if(WG.hall())return h;const k=clamp(Math.min(x+20.4,W4?9:20.3-x)/2,0,1);return h+(ROOM.y1-h)*k;};
const dorm=g=>WIDE?WG.dorm(g):!!(RU&&RU.dorm)&&RU.dorm(g); // nobody we could meet yet: not drawn, not moving
function win(){
  state='win';if(CN)CN.drop();winMenu(LV.ID);endAim(false);endChat();clearInput();{const f=()=>{$('ov').style.display='flex';sfx('win');};LV.CALL.length?call(LV.CALL,f):f();}
  $('ovT').textContent='Chapter '+LV.ID+' complete';$('ovT').style.color='';const more=RU&&RU.bonus?RU.bonus():['Took out the whole squad',popped,bears.length],all=more[1]>=more[2],ok=!(stats.hits||hitsBefore),n=1+all+ok;let best=0;
  try{best=+localStorage.getItem(timeKey)||0;if(!best||gameT<best)localStorage.setItem(timeKey,gameT.toFixed(2));if(!localStorage.getItem('foxBest_ch'+LV.ID))localStorage.setItem('foxBest_ch'+LV.ID,gameT.toFixed(2));}catch(_){}
  $('ovS').innerHTML=[0,1,2].map(i=>'<span class="'+(i<n?'':'no')+'" style="animation-delay:'+(.15+i*.22)+'s">'+(i<n?'\u2605':'\u2606')+'</span>').join('');
  $('ovA').textContent=LV.TITLE+' \u00B7 '+gameT.toFixed(1)+'s'+(!best||gameT<best?' \u00B7 new best':' \u00B7 best '+best.toFixed(1)+'s');
  $('ovB').innerHTML=[[1,LV.GOAL,'done'],[all,more[0],more[1]+' / '+more[2]],[ok,'No damage',ok?'done':(stats.hits+hitsBefore)+' hit'+(stats.hits+hitsBefore===1?'':'s')]].map(([y,a,b])=>'<span class="r'+(y?' y':'')+'"><span><b>\u2605</b>'+a+'</span><span>'+b+'</span></span>').join('');
}
$('ovBtn').addEventListener('click',()=>{if(paused){resume();return;}reset();});
function drawMute(){$('ovMute').innerHTML='Sound<span>'+(isMuted()?'Off':'On')+'</span>';$('ovMus').innerHTML='Music<span>'+(musicOff()?'Off':'On')+'</span>';$('ovMus').style.display=isMuted()?'none':'';}drawMute();
$('ovMus').addEventListener('click',()=>{setMusicOff(!musicOff());drawMute();});
$('ovMute').addEventListener('click',()=>{setMuted(!isMuted());drawMute();});
$('ovBtn2').addEventListener('click',()=>{resume();reset();});

/* ---------- physics helpers ---------- */
function blocked(x,z,y){for(const s of solids)if(x+FR>s.x0&&x-FR<s.x1&&z+FR>s.z0&&z-FR<s.z1&&y<s.top-.12)return true;return false;}
function floorAt(x,z,y){let b=0;for(const s of solids)if(x+FR>s.x0&&x-FR<s.x1&&z+FR>s.z0&&z-FR<s.z1&&s.top<=y+.13&&s.top>b)b=s.top;return b;}
// safety net: if the fox ever overlaps a solid (shoved by the bear, odd landings), slide him out the nearest side
function unstick(){for(const s of solids){if(fox.y>=s.top-.12)continue;const a=fox.x+FR-s.x0,b=s.x1-fox.x+FR;let c=fox.z+FR-s.z0,d=s.z1-fox.z+FR;if(Math.min(a,b,c,d)<=0)continue;if(OUT){if(s.z0-FR<AREA.z0)c=99;if(s.z1+FR>AREA.z1)d=99;}const m=Math.min(a,b,c,d); // never out through the edge of the street
  
  if(m===a)fox.x=s.x0-FR-.001;else if(m===b)fox.x=s.x1+FR+.001;else if(m===c)fox.z=s.z0-FR-.001;else fox.z=s.z1+FR+.001;}}
function segHit(ax,az,bx_,bz){for(const s of solids){if(s.top<1.3)continue;let t0=0,t1=1;const dx=bx_-ax,dz=bz-az;
  for(const [p,q,lo,hi] of [[ax,dx,s.x0,s.x1],[az,dz,s.z0,s.z1]]){if(Math.abs(q)<1e-9){if(p<lo||p>hi){t0=2;break;}}else{let a=(lo-p)/q,b=(hi-p)/q;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);}}
  if(t0<=t1&&t0<=1)return true;}return false;}
function rayDist(x,z,a,L){const dx=Math.sin(a)*L,dz=Math.cos(a)*L;let best=1;for(const s of solids){if(s.top<1.3)continue;let t0=0,t1=1;
  for(const [p,q,lo,hi] of [[x,dx,s.x0,s.x1],[z,dz,s.z0,s.z1]]){if(Math.abs(q)<1e-9){if(p<lo||p>hi)t0=2;}else{let a_=(lo-p)/q,b_=(hi-p)/q;if(a_>b_)[a_,b_]=[b_,a_];t0=Math.max(t0,a_);t1=Math.min(t1,b_);}}
  if(t0<=t1&&t0<best)best=t0;}return best*L;}
const coneOf=()=>power?CONE_FULL:CONE_SHORT;
function shapeCone(g){const C=coneOf(),key=[g.x.toFixed(3),g.z.toFixed(3),g.h.toFixed(3),g.root.scale.x.toFixed(3),solids.length,power].join();if(g.coneKey===key)return;g.coneKey=key; // standing still: nothing to redo
  const p=g.cone.geometry.attributes.position,n=p.count-2,k=1/g.root.scale.x;for(let i=0;i<=n;i++){const a=-C.half+2*C.half*i/n,d=rayDist(g.x,g.z,g.h+a,C.L)*k;p.setXYZ(i+1,Math.sin(a)*d,0,Math.cos(a)*d);}p.needsUpdate=true;}
const safe=()=>away||!!RU&&RU.inBooth(); // Chapter 4's booths: no bear can see in or get in
function sees(g){const C=coneOf(),dx=fox.x-g.x,dz=fox.z-g.z,d=Math.hypot(dx,dz);if(d>C.L||fox.y>2.5||safe())return false;if(d<.5)return true;
  return (dx*Math.sin(g.h)+dz*Math.cos(g.h))/d>=Math.cos(C.half)&&!segHit(g.x,g.z,fox.x,fox.z);}
// camera ray: shorten the camera arm so it never ends up inside the room shell or any solid
const seeO=new THREE.Vector3(),seeD=new THREE.Vector3();function roomAt(y){const D=CAM.dist*eye.scale(),c=Math.cos(camPitch)*D;return camClip(seeO.set(fox.x,camGY+1.2,fox.z),seeD.set(-Math.sin(y)*c,Math.sin(camPitch)*D,-Math.cos(y)*c));} // how much of its distance the camera would get, looking that way
function camClip(o,d){let t=1;
  for(const ax of ['x','y','z']){const lo=ax==='x'?ROOM.x0:ax==='y'?ROOM.y0:ROOM.z0,hi=ax==='x'?ROOM.x1:ax==='y'?ROOM.y1:ROOM.z1;
    if(d[ax]>1e-6)t=Math.min(t,(hi-o[ax])/d[ax]);else if(d[ax]<-1e-6)t=Math.min(t,(lo-o[ax])/d[ax]);}
  for(const s of solids){if(s.top<1.5||s.thin)continue;const m=o.x>s.x0-.35&&o.x<s.x1+.35&&o.z>s.z0-.35&&o.z<s.z1+.35?.04:.35;let t0=0,t1=1;
    const bb=[[o.x,d.x,s.x0-m,s.x1+m],[o.y,d.y,-1,s.top+m],[o.z,d.z,s.z0-m,s.z1+m]];let miss=false;
    for(const [p,q,lo,hi] of bb){if(Math.abs(q)<1e-9){if(p<lo||p>hi){miss=true;break;}}else{let a=(lo-p)/q,b=(hi-p)/q;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);}}
    if(!miss&&t0<=t1&&t0>0&&t0<t)t=t0;}
  return Math.max(0,t);}
/* ---------- input: thumb stick, buttons (multi-touch by pointer id), keyboard ---------- */
const keys={};let stickId=null,sv=[0,0];
const stickEl=$('stick'),knob=$('knob');
function stickSet(e){const r=stickEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=r.width*.4;
  let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d;}
  sv=[dx/R,dy/R];knob.style.transform='translate('+dx+'px,'+dy+'px)';}
function stickEnd(e){if(e.pointerId!==stickId)return;stickId=null;sv=[0,0];knob.style.transform='';}
stickEl.addEventListener('pointerdown',e=>{e.preventDefault();if(stickId!==null)return;stickId=e.pointerId;try{stickEl.setPointerCapture(e.pointerId);}catch(_){}stickSet(e);});
stickEl.addEventListener('pointermove',e=>{if(e.pointerId===stickId)stickSet(e);});
stickEl.addEventListener('pointerup',stickEnd);stickEl.addEventListener('pointercancel',stickEnd);
function btn(id,fn){const el=$(id);const ids=new Set();
  el.addEventListener('pointerdown',e=>{e.preventDefault();ids.add(e.pointerId);try{el.setPointerCapture(e.pointerId);}catch(_){}el.classList.add('down');fn();});
  const up=e=>{ids.delete(e.pointerId);if(!ids.size)el.classList.remove('down');};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);}
btn('bPause',()=>pause());btn('bJump',()=>{jumpBuf=.14;});btn('bThrow',()=>{throwReq=true;});btn('bUse',()=>{interactReq=true;});
// CHIP: hold to raise the rifle, slide the same thumb to aim, let go to fire
{const el=$('bChip');let id=null,X=0,Y=0;
  el.addEventListener('pointerdown',e=>{e.preventDefault();if(id!==null)return;id=e.pointerId;X=e.clientX;Y=e.clientY;try{el.setPointerCapture(id);}catch(_){}el.classList.add('down');startAim();if(!aiming)id=null;});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;look(e.clientX-X,e.clientY-Y);X=e.clientX;Y=e.clientY;});
  const up=f=>e=>{el.classList.remove('down');if(e.pointerId!==id)return;id=null;endAim(f);};el.addEventListener('pointerup',up(true));el.addEventListener('pointercancel',up(false));}
// LIGHT: hold until it catches; the same thumb can look round meanwhile
if($('bFire')){const el=$('bFire');let id=null,X=0,Y=0;
  el.addEventListener('pointerdown',e=>{e.preventDefault();if(id!==null||!CN)return;id=e.pointerId;X=e.clientX;Y=e.clientY;try{el.setPointerCapture(id);}catch(_){}el.classList.add('down');CN.start();});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;look(e.clientX-X,e.clientY-Y);X=e.clientX;Y=e.clientY;});
  const up=e=>{if(e.pointerId!==id)return;id=null;el.classList.remove('down');CN.stop();};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);}
['gesturestart','gesturechange','dblclick','contextmenu'].forEach(n=>document.addEventListener(n,e=>e.preventDefault()));
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.toLowerCase();if(calling()){if(k===' ')e.preventDefault();return;}keys[k]=true;
  if(k===' '||k.startsWith('arrow'))e.preventDefault();
  if(k===' '||k==='enter'){if($('ov').classList.contains('title')){if(e.target.tagName!=='BUTTON'){e.preventDefault();($('ovNext').style.display==='none'?$('ovBtn'):$('ovNext')).click();}return;}}if(k===' ')jumpBuf=.14;if(k==='f')throwReq=true;if(k==='e')interactReq=true;if(k==='c')startAim();if(k==='q'&&CN)CN.start();if($('ov').classList.contains('title'))return;if(k==='r'&&paused){resume();reset();}if(k==='p'||k==='escape')paused?resume():pause();});
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='c')endAim(true);if(e.key.toLowerCase()==='q'&&CN)CN.stop();keys[e.key.toLowerCase()]=false;});
function pause(){if(state!=='play'||paused)return;paused=true;$('ovT').textContent='Paused';$('ovT').style.color='#e8f6ff';$('ovA').textContent=[...$('obj').childNodes].map(n=>n.textContent).join('. ');$('ovB').textContent=fpsN&&/[?&]fps\b/.test(location.search)?Math.round(fpsN)+' fps'+(vis?' \u00B7 quality '+(4-vis.level)+'/4':''):'';pauseMenu();$('ovS').textContent='';$('ov').style.display='flex';setPlaying(false);clearInput();endAim(false);}
function clearInput(){sv=[0,0];stickId=null;knob.style.transform='';throwReq=interactReq=false;endAim(false);if(CN)CN.stop();jumpBuf=0;for(const k in keys)keys[k]=false;}
function resume(){paused=false;$('ov').classList.remove('title');setPlaying(true);clearInput();$('ovBtn2').style.display='none';againMenu();$('ov').style.display='none';last=performance.now();}
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();endCall();pause();}});
addEventListener('pagehide',pause);addEventListener('blur',()=>clearInput());
function camBasis(){return [Math.sin(camYaw),Math.cos(camYaw)];}
canvas.addEventListener('pointerdown',e=>{if(lookId!==null)return;e.preventDefault();lookId=e.pointerId;lookX=e.clientX;lookY=e.clientY;try{canvas.setPointerCapture(e.pointerId);}catch(_){}});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==lookId)return;look(e.clientX-lookX,e.clientY-lookY);lookX=e.clientX;lookY=e.clientY;});
function look(dx,dy){const k=2.6/Math.min(innerWidth,innerHeight)*(aiming?(lock?.34:.5):1);camYaw-=dx*k;if(aiming)aimP=clamp(aimP+dy*k*.8,-.25,.5);else camPitch=clamp(camPitch+dy*k*.6,CAM.pMin,CAM.pMax);camHold=CAM.hold;}
{const up=e=>{if(e.pointerId===lookId)lookId=null;};for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,up);}
function updCam(dt){
  camHold=lookId!==null?CAM.hold:Math.max(0,camHold-dt);const sp=Math.hypot(fox.vx,fox.vz);
  camYaw=eye.steer(dt,{clear:roomAt,yaw:camYaw,fox,ry:fox.ry,inX,inY,sp,run:RUN,turn:CAM.turn,held:camHold>0,lock:aiming||!!CN&&CN.up||!!RU&&RU.frozen(),axis:WIDE?WG.axis():undefined,flip:(W2||W4)&&WG.flip(),bears:bears.filter(g=>!gone(g)&&g.state!=='ko'&&g.state!=='sleep').map(g=>({x:g.x,z:g.z,hot:g.state==='chase'||g.state==='alert'}))});
  if(fox.grounded||fox.y<camGY)camGY=fox.y; // follow the ground, not the jump
  const a=1-Math.exp(-3*dt);camLead[0]+=(fox.vx*.2-camLead[0])*a;camLead[1]+=(fox.vz*.2-camLead[1])*a;}
function wishVec(){let ix=sv[0],iy=sv[1];const d=Math.hypot(ix,iy);
  if(d<.14){ix=iy=0;}else{const m=Math.min(1,(d-.14)/.76);ix=ix/d*m;iy=iy/d*m;}
  if(keys.a||keys.arrowleft)ix-=1;if(keys.d||keys.arrowright)ix+=1;if(keys.w||keys.arrowup)iy-=1;if(keys.s||keys.arrowdown)iy+=1;
  const m=Math.hypot(ix,iy);if(m>1){ix/=m;iy/=m;}
  inX=ix;inY=iy;
  const [fx_,fz_]=camBasis();// control basis: forward=(fx,fz) right=(-fz,fx)
  return [fx_*(-iy)+(-fz_)*ix,fz_*(-iy)+fx_*ix];}

/* ---------- actions ---------- */
// does a throw that lands after T seconds pass over every solid on the way?
function arcClears(sx,sy,sz,tx,tz,T){const vy=(.15-sy+.5*G*T*T)/T;for(let i=1;i<30;i++){const k=i/30,t=k*T,x=sx+(tx-sx)*k,z=sz+(tz-sz)*k,y=sy+vy*t-.5*G*t*t;
  for(const s of solids)if(s.top>1.3&&x>s.x0-.35&&x<s.x1+.35&&z>s.z0-.35&&z<s.z1+.35&&y<s.top+.3)return false;}return true;}
function aimAt(fx_,fz_){let best=null,bd=16;for(const g of RU?[...bears,...RU.targets()]:bears){if(g.state==='ko'||g.state==='hug'||busy(g))continue;const dx=g.x-fox.x,dz=g.z-fox.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*fx_+dz*fz_)/(d||1)>.4){bd=d;best=g;}}return best;}
const aimM=new THREE.MeshBasicMaterial({color:0xffb040,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}),aimG=new THREE.Group();scene.add(aimG);
for(let i=0;i<4;i++){const q=new THREE.Mesh(new THREE.RingGeometry(.78,.9,10,1,i*Math.PI/2+.3,Math.PI/2-.6),aimM);q.rotation.x=-Math.PI/2;q.layers.set(1);aimG.add(q);}
function updAim(t){const k=!UNARMED&&state==='play'&&!paused&&!aiming&&!(CN&&CN.up)&&ammo>0?aimAt(Math.sin(fox.ry),Math.cos(fox.ry)):null;aimG.visible=!!k;if(!k)return;
  aimG.position.set(k.x,.09,k.z);aimG.rotation.y=t*1.4;aimG.scale.setScalar(1.05+Math.sin(t*5)*.06);aimM.opacity=fox.cd>0?.25:.8;}
const held=()=>bears.some(g=>g.state==='hug');
function throwGrenade(){
  if(state!=='play'||paused||aiming||held()||CN&&CN.up)return;
  if(ammo<=0){toast('Out of grenades');return;}
  if(fox.cd>0)return;
  ammo--;stats.thrown++;sfx('throw');fox.cd=.5;fox.arm=.3;drawAmmo();
  let fx_=Math.sin(fox.ry),fz_=Math.cos(fox.ry);
  const sx=fox.x+fx_*.5,sy=fox.y+1.2,sz=fox.z+fz_*.5;
  const g_=aimAt(fx_,fz_);let tx,tz,T;
  if(g_){const gd=Math.hypot(g_.x-fox.x,g_.z-fox.z);
    T=clamp(gd/9,.55,1.25);while(T<1.7&&!arcClears(sx,sy,sz,g_.x,g_.z,T))T+=.05;if(!arcClears(sx,sy,sz,g_.x,g_.z,T)){if(segHit(fox.x,fox.z,g_.x,g_.z)){toast('No room to throw. Step back from the wall');ammo++;stats.thrown--;fox.cd=.2;fox.arm=0;drawAmmo();return;}T=clamp(gd/9,.55,1.25);}const lead=T+.2;
    tx=g_.x+g_.vx*lead;tz=g_.z+g_.vz*lead;
  }else{tx=fox.x+fx_*7;tz=fox.z+fz_*7;T=.8;}
  fox.ry=Math.atan2(tx-fox.x,tz-fox.z);
  const g=new THREE.Group();const m=mesh(nadeGeo,nadeM,0,0,0,g);m.scale.set(1,1.25,1);mesh(nadeLeafG,leafM,0,.27,0,g);
  const fz=mesh(nadeFuseG,fuseM,0,.34,0,g);scene.add(g);
  const s=new THREE.Mesh(BOXG,streakM);scene.add(s);
  nades.push({g,s,fz,p:{x:sx,y:sy,z:sz},vx:(tx-sx)/T,vz:(tz-sz)/T,vy:(.15-sy+.5*G*T*T)/T,fuse:T+FUSE_AFTER,t:0});
}

/* ---------- the chip rifle ---------- */
const beamM_=new THREE.MeshBasicMaterial({color:0x35d6ff,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),beam=new THREE.Mesh(BOXG,beamM_),dot=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshBasicMaterial({color:0x9ff0ff,toneMapped:false})),tracer=new THREE.Mesh(BOXG,beamM_.clone());
for(const m of[beam,dot,tracer]){m.layers.set(1);m.frustumCulled=false;m.visible=false;scene.add(m);}let traceT=0,flashT=0,holdT=0;const TRACE=.24;
const flashM=new THREE.MeshBasicMaterial({color:0xbff2ff,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),flash=new THREE.Group();flash.visible=false;scene.add(flash);
for(let i=0;i<3;i++){const q=mesh(new THREE.OctahedronGeometry(.2),flashM,0,0,0,flash);q.scale.set(i===0?2.4:.5,i===1?2.4:.5,i===2?3.4:.5);q.layers.set(1);}
const foxRifle=makeRifle(),muzzle=new THREE.Vector3(),aimTo=new THREE.Vector3();foxG.add(foxRifle);
function startAim(){if(state!=='play'||HANDS.on||paused||!hasRifle||aiming||held()||CN&&CN.up||RU&&RU.frozen())return;if(chips<=0){toast('No chips left');sfx('deny');return;}if(rifleCd>0)return;aiming=true;lock=null;aimP=fox.y>1.5?.2:.045;document.body.classList.add('aim');}
// a quick tap only lowers the rifle again; once it is up, letting go fires at whatever the beam is on
function endAim(fire){if(!aiming)return;aiming=false;document.body.classList.remove('aim','hot','head');const g=lock;lock=null;if(fire&&aimK>.6)shoot(g);}
// Where the shot would land: a straight line out of the middle of the screen. No help lining up, only a slower turn while you are on him
const rayO=new THREE.Vector3(),rayD=new THREE.Vector3(),hp_=new THREE.Vector3(),tmp_=new THREE.Vector3();let lockHead=false;
function boxRay(o,d,s,L){let t0=0,t1=L;for(const[p,q,lo,hi]of[[o.x,d.x,s.x0,s.x1],[o.y,d.y,-1,s.top],[o.z,d.z,s.z0,s.z1]]){if(Math.abs(q)<1e-9){if(p<lo||p>hi)return L;}else{let a=(lo-p)/q,b=(hi-p)/q;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return L;}}return t0>0?t0:L;}
function segDist(a,b){ // closest the aim line gets to the line from a to b; returns [distance, how far along the aim line]
  let best=9,at=0;for(let i=0;i<=6;i++){tmp_.lerpVectors(a,b,i/6).sub(rayO);const t=tmp_.dot(rayD),q=Math.sqrt(Math.max(0,tmp_.lengthSq()-t*t));if(q<best){best=q;at=t;}}return[best,at];}
const hipV=new THREE.Vector3();
const shotP=new THREE.Vector3(),shotL=new THREE.Vector3();
function trace(){rayO.copy(camera.position);rayD.set(Math.sin(camYaw)*Math.cos(aimP),-Math.sin(aimP),Math.cos(camYaw)*Math.cos(aimP));
  const skip=(fox.x-rayO.x)*rayD.x+(fox.z-rayO.z)*rayD.z+.3;rayO.addScaledVector(rayD,Math.max(0,skip)); // start level with Fox, so nothing behind him counts
  let L=40;for(const s of solids)L=boxRay(rayO,rayD,s,L);
  for(const[p,q,lo,hi]of[[rayO.x,rayD.x,AREA.x0-.7,AREA.x1+.6],[rayO.y,rayD.y,.02,OUT?20:8],[rayO.z,rayD.z,AREA.z0-1.1,AREA.z1+1.1]])if(q>1e-6)L=Math.min(L,Math.max(0,(hi-p)/q));else if(q<-1e-6)L=Math.min(L,Math.max(0,(lo-p)/q));
  let hit=null;lockHead=false;
  for(const g of RU?[...bears,...RU.targets()]:bears){if(g.chip>0||busy(g))continue;g.parts.head.getWorldPosition(hp_);hp_.y+=.08;const k=g===big?2.4:g.boss&&!C3?1.13:1,[hd,ht]=segDist(hp_,hp_);hipV.set(g.x,g.state==='ko'?hp_.y:.45,g.z);const[bd,bt]=segDist(hipV,hp_),head=hd<.5*k&&g.state!=='ko';
    const t=head?ht:bt;if((head||bd<.6*k)&&t>0&&t<L){L=t;hit=g;lockHead=head;}}
  aimTo.copy(rayO).addScaledVector(rayD,L);
  if(segHit(fox.x,fox.z,aimTo.x-rayD.x*.7,aimTo.z-rayD.z*.7)&&fox.y<1.2){const a=Math.atan2(aimTo.x-fox.x,aimTo.z-fox.z),d=rayDist(fox.x,fox.z,a,40),D=Math.hypot(aimTo.x-fox.x,aimTo.z-fox.z);if(d<D-.7){hit=null;aimTo.set(fox.x+Math.sin(a)*d,1.2+(aimTo.y-1.2)*d/D,fox.z+Math.cos(a)*d);}} // a corner is in the way of the barrel
  return hit;}
const loose=[]; // missed chips: they lie where they landed until Fox picks them up
const chipA=mat(0x1d2a38),chipB=neonMat(0x35d6ff,2.4,5); // shared by every dropped chip
function dropChip(){buildWalk();const c=cellNear(clamp(aimTo.x,AREA.x0+.5,AREA.x1-.7),clamp(aimTo.z,AREA.z0+.4,AREA.z1-.4)),m=new THREE.Group();bx(.26,.26,.07,chipA,0,0,0,m);bx(.17,.17,.09,chipB,0,0,0,m);m.position.set(c<0?fox.x:gX(c%GX),.55,c<0?fox.z:gZ(c/GX|0));scene.add(m);loose.push(m);}
function shoot(g){const head=g&&lockHead,dx=Math.sin(camYaw),dz=Math.cos(camYaw);
  chips--;stats.shots++;rifleCd=.7;recoil=1;kick=Math.max(kick,1.1);shake=Math.max(shake,.72);stopT=g?.06:.03;drawAmmo();sfx('shot');if(navigator.vibrate)try{navigator.vibrate([70,30,40]);}catch(_){}
  fox.vx-=dx*4.2;fox.vz-=dz*4.2;flashT=.09;holdT=.6;boomL.color.setHex(0x6fdcff);boomL.position.copy(muzzle);boomL.intensity=190;
  line(tracer,muzzle,aimTo,1);traceT=TRACE;for(let i=0;i<6;i++)emit('smoke',muzzle.x,muzzle.y,muzzle.z,dx*(1+Math.random()*2),.6+Math.random(),dz*(1+Math.random()*2),.5,.1,0);
  for(let i=0;i<(g?26:12);i++)emit(i%3?'elec':'spark',aimTo.x,aimTo.y,aimTo.z,(Math.random()-.5)*8+(g?dx*4:-dx*3),Math.random()*5,(Math.random()-.5)*8+(g?dz*4:-dz*3),.45,.07+Math.random()*.07,9);
  if(!g){dropChip();toast('Missed. Go pick the chip up');return;}
  if(g===big){RU.bounce();dropChip();return;}
  if(head)stats.heads=(stats.heads||0)+1;g.chip=head?HEAD_TIME:CHIP_TIME;g.beep=.5;g.shown=-1;sfx('smack',clamp(1.3-Math.hypot(g.x-fox.x,g.z-fox.z)/26,.4,1));BOOM.fluff(aimTo.x,aimTo.y,aimTo.z);Object.assign(shock,{x:g.x,y:1.4,z:g.z,t:0,flash:.02});
  g.jolt=JOLT;g.jhead=head;g.jx=dx;g.jz=dz;g.meter=0;
  if(g.state!=='ko'){if(['patrol','home','search','alert','chase','flee'].includes(g.state)&&!g.hunt){g.state='search';g.timer=3.4;g.scan=99;g.tx=g.x;g.tz=g.z;g.way=null;g.vx=g.vz=0;}say(g,g.state==='sleep'?'hitz':head?'hith':'hit',1.8);g.said=g.state;}
  toast(head?'Head shot. '+HEAD_TIME+' seconds':'Hit. '+CHIP_TIME+' seconds');}
function line(m,a,b,w){m.visible=true;m.position.lerpVectors(a,b,.5);m.lookAt(b);m.scale.set(w,w,a.distanceTo(b));}
function updRifle(dt){rifleCd=Math.max(0,rifleCd-dt);recoil*=Math.exp(-9*dt);
  for(let i=loose.length-1;i>=0;i--){const m=loose[i];m.rotation.y+=dt*3;if(Math.hypot(fox.x-m.position.x,fox.z-m.position.z)<1.1&&fox.y<2){scene.remove(m);loose.splice(i,1);chips++;drawAmmo();sfx('pick');toast('Got the chip back');}}
  if(aiming){if(held())endAim(false);else{const n=trace();if(n&&n!==lock)sfx('beep');lock=n;document.body.classList.toggle('hot',!!n);document.body.classList.toggle('head',!!n&&lockHead);fox.ry+=angDiff(fox.ry,camYaw)*Math.min(1,18*dt);}}
  holdT=held()?0:Math.max(0,holdT-dt);aimK+=((aiming||holdT>0?1:0)-aimK)*(1-Math.exp(-(aiming?11:8)*dt));if((traceT-=dt)<=0)tracer.visible=false;else{const k=traceT/TRACE,w=.015+.13*k*k;tracer.scale.x=tracer.scale.y=w;tracer.material.opacity=.95*k;}
  flash.visible=(flashT-=dt)>0;if(flash.visible){flash.position.copy(muzzle);foxRifle.getWorldQuaternion(flash.quaternion);flash.scale.setScalar(.22+flashT*5);}
  if(!hasRifle&&CASE&&Math.hypot(fox.x-CASE.x,fox.z-CASE.z)<1.9){hasRifle=true;chips=CHIPS;caseRifle.visible=false;drawAmmo();sfx('pick');chat('i1','i2','i3');}
  if(spare.visible&&hasRifle&&Math.hypot(fox.x-spare.position.x,fox.z-spare.position.z)<1.1&&fox.y>SPARE[1]-1.3){spare.visible=false;chips++;drawAmmo();sfx('pick');toast('+1 chip');}}

/* ---------- power, plans, door ---------- */
function nearBreaker(){return Math.hypot(fox.x-PANEL.x,fox.z-PANEL.z)<2.5&&fox.y<2.5;}
function nearDoor(){return Math.abs(fox.x-DOORX)<3.6&&Math.abs(fox.z)<2.8;}
function nearTable(){return Math.abs(fox.x-TABLE.x)<TABLE.w/2+1.5&&Math.abs(fox.z-TABLE.z)<TABLE.d/2+1.5;}
function zapPanel(){for(let i=0;i<18;i++)emit('elec',PANEL.x+(Math.random()-.5),PANEL.y,PANEL.z+.4,(Math.random()-.5)*4,Math.random()*3,Math.random()*3,.5,.12,9);shake=.3;}
function cutPower(){power=false;powerT=0;sfx('down');toast('POWER CUT');zapPanel();
  const L=bears.filter(g=>g.state!=='ko'&&!busy(g)).sort((a,b)=>Math.hypot(a.x-PANEL.x,a.z-PANEL.z)-Math.hypot(b.x-PANEL.x,b.z-PANEL.z)).slice(0,2);if(L.length)cine.play('off',L.map((g,i)=>seeBear(g,1.2,i?null:nap)));}
function nap(){powerT=0;
  let k=0;for(const g of [...bears].sort((a,b)=>Math.hypot(a.x-PANEL.x,a.z-PANEL.z)-Math.hypot(b.x-PANEL.x,b.z-PANEL.z)).reverse()){if(g.state==='ko'||busy(g))continue;g.state='sleep';g.timer=SLEEPS[k++];g.meter=0;g.woke=false;g.vx=g.vz=0;}}
function restorePower(mine){power=true;sfx('up');toast('POWER RESTORED');zapPanel();const up=()=>{for(const g of bears)if(g.state==='sleep'){g.state='wake';g.timer=WAKE+g.i*.3;}},s=bears.find(g=>g.state==='sleep');if(mine&&s)cine.play('on',[seeBear(s,1.2,up)]);else up();}
function interact(){
  if(state!=='play'||paused||away||held()||HANDS.on)return;
  if(RU){if(!RU.frozen())RU.use();return;}
  if(WIDE&&WG.use())return;
  if(C3){const i=nearLock();if(i>=0&&lift<0){if(!copying||ci!==i){copying=true;ci=i;copy=0;sfx('fuse');const L=LV.LOCKS[i],b=L.z<0;HANDS.press([L.x,1.35,L.z+(b?.36:-.36)],b?Math.PI:0,UNLOCK,{both:true,off(){copying=false;copy=0;}});}return;}
    if(nearDoor()&&lift<0){if(open_()===3)W3?HANDS.press(WG.CALL,Math.PI/2,.22,{done:callLift}):callLift();else{toast(open_()+' of 3 locks open');sfx('deny');}}return;}
  if(nearBreaker()){if(!pBox){power?cutPower():restorePower(true);}else if(power)HANDS.pull(pBox,()=>{if(power)cutPower();});else HANDS.lift(pBox,()=>{if(!power)restorePower(true);});return;}
  if(nearTable()&&!plans){if(W2&&WG.caged()){toast('Locked. Two switches open it');sfx('deny');}else if(!power){toast('No power');sfx('deny');}else if(!copying){copying=true;sfx('fuse');}return;}
  if(nearDoor()&&doorOpen<=0&&!doorOpening){if(plans){doorOpening=true;away=!W2;sfx('door');doorSnd=2;toast('DOOR OPENING');}else{toast('Read the map table first');sfx('deny');}}
}
function gotPlans(){plans=true;copying=false;lockShown=false;const g=bears.filter(b=>!busy(b)).sort((a,b)=>Math.hypot(a.x-fox.x,a.z-fox.z)-Math.hypot(b.x-fox.x,b.z-fox.z))[0];cine.play('plans',[...(LV.FOUND?LV.FOUND(chat,sfx):[]),{p:[14.4,3,1.7],l:[19.9,1.9,0],s:1.9,do(){lockShown=true;sfx('unlock');toast('DOOR UNLOCKED');chat('got');}},g?seeBear(g,1.1,wakeAll):{p:[14.4,3,1.7],l:[19.9,1.9,0],s:.1,do:wakeAll}]);}
function wakeAll(){sfx('alarm');if(W2)chat('got2');shake=.3;let k=0;const near=[...bears].sort((a,b)=>Math.hypot(a.x-fox.x,a.z-fox.z)-Math.hypot(b.x-fox.x,b.z-fox.z));
  for(const g of near){if(busy(g)||g.state==='hug')continue;g.hunt=true;const t=1.2+k++*(C3?1.1:.7);if(g.state==='ko'||g.state==='sleep'){g.state='wake';g.timer=t+.6;g.downT=0;g.woke=true;}else if(g.state!=='chase'){g.state='alert';g.timer=t;g.prev='chase';g.vx=g.vz=0;}}
  const b=near.find(g=>g.boss&&!gone(g))||near.find(g=>!gone(g));if(b){b.said=b.state;say(b,C3?'lift':'alarm',3);}}

/* ---------- the squad's jobs ---------- */
function knock(g){BOOM.fluff(g.x,1.2,g.z);g.koT=0;g.state='ko';g.vx=g.vz=0;g.downT=KO_TIME;g.woke=false;slowT=.45;sfx('ko');toast('He\u2019s down. He\u2019ll reboot');}
function scare(g,x,z){const dx=g.x-x,dz=g.z-z,d=Math.hypot(dx,dz)||1;g.state='flee';g.phase='run';g.timer=1.1;g.vx=g.vz=0;g.way=null;g.tx=clamp(g.x+dx/d*6,AREA.x0+1,AREA.x1-1.2);g.tz=clamp(g.z+dz/d*6,AREA.z0+.5,AREA.z1-.5);}
// a noise: anyone close enough walks over to look. A blast also wakes sleepers nearby
function noise(x,z,r,loud){for(const g of bears){if(dorm(g))continue;const d=Math.hypot(g.x-x,g.z-z);if(d>r)continue;
  if(loud&&g.state==='sleep'&&d<8&&!C3){g.state='wake';g.timer=WAKE;continue;}
  if(g.state==='patrol'||g.state==='home'||g.state==='search'&&!g.hunt){g.state='search';g.timer=7;g.tx=x;g.tz=z;g.scan=99;g.way=null;}}}
function release(g){ // he lets go of Fox without hurting him
  if(g.state==='hug'){fox.y=0;fox.inv=Math.max(fox.inv,1.2);}}
function turnOn(g){release(g);g.chip=0;let m=null,md=CHIP_REACH;buildWalk();const at=cellNear(g.x,g.z);if(at>=0)flood(at);
  for(const o of bears){if(o===g||busy(o))continue;if(at>=0&&dist[cellNear(o.x,o.z)]<0)continue; // only a friend he can walk to
    const d=Math.hypot(o.x-g.x,o.z-g.z);if(d<md){md=d;m=o;}}
  g.mate=m;g.way=null;g.woke=false;if(m){g.state='turn';g.timer=7;g.sp=2;}else{g.state='clinch';g.timer=1.5;g.vx=g.vz=0;say(g,'lonely');g.said='clinch';}}
function pop(g){if(gone(g))return;g.state='out';popped++;g.root.visible=false;g.chip=0;g.cone.visible=false;for(const m of[g.spEx,g.spQ,g.spZ,g.stars,g.sh,g.cnt])m.visible=false;
  BOOM.fluff(g.x,1.1,g.z);BOOM.fluff(g.x,1.6,g.z);const cols=['spark','smoke','elec'];for(let i=0;i<16;i++){const a=Math.random()*6.28,s=2+Math.random()*4;emit(cols[i%3],g.x,1.1,g.z,Math.cos(a)*s,2+Math.random()*4,Math.sin(a)*s,.7+Math.random()*.4,.07+Math.random()*.07,11);}
  sfx('pop');sfx('thud',.8);shake=Math.max(shake,.35*clamp(1.3-Math.hypot(fox.x-g.x,fox.z-g.z)/14,.2,1));}
/* ---------- bears find their own way round racks and crates ---------- */
const OX=OUT||WIDE?AREA.x0+.25:-19.25,OZ=OUT?AREA.z0+.25:-10.75,GX=OUT||WIDE?Math.round((AREA.x1-AREA.x0)*2):78,GZ=OUT?Math.round((AREA.z1-AREA.z0)*2):44,gX=i=>OX+i*.5,gZ=j=>OZ+j*.5,walk=new Uint8Array(GX*GZ),dist=new Int16Array(GX*GZ),queue=new Int32Array(GX*GZ);let walkN=-1;
const noBear=(x,z)=>LV.NOBEAR?LV.NOBEAR(x,z):C4&&(LV.BOOTHS.some(([bx,s])=>Math.abs(x-bx)<1.7&&z*s>7.6)||W4&&WG.noBear(x,z)); // the inside of a booth
function buildWalk(){const n=solids.length;if(walkN===n)return;walkN=n;for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const x=gX(i),z=gZ(j);let ok=(OUT||E2||x<18.7+DX)&&!noBear(x,z)?1:0;for(const s of solids)if(x>s.x0-.5&&x<s.x1+.5&&z>s.z0-.5&&z<s.z1+.5){ok=0;break;}walk[j*GX+i]=ok;}}
function cellNear(x,z){const ci=clamp(Math.round((x-OX)*2),0,GX-1),cj=clamp(Math.round((z-OZ)*2),0,GZ-1);let b=-1,bd=1e9;for(let j=Math.max(0,cj-6);j<=Math.min(GZ-1,cj+6);j++)for(let i=Math.max(0,ci-6);i<=Math.min(GX-1,ci+6);i++)if(walk[j*GX+i]){const d=(gX(i)-x)**2+(gZ(j)-z)**2;if(d<bd){bd=d;b=j*GX+i;}}return b;}
function clearWalk(ax,az,bx_,bz){const n=Math.ceil(Math.hypot(bx_-ax,bz-az)/.2);for(let k=1;k<=n;k++){const x=ax+(bx_-ax)*k/n,z=az+(bz-az)*k/n;if(noBear(x,z))return false;for(const s of solids)if(x>s.x0-.45&&x<s.x1+.45&&z>s.z0-.45&&z<s.z1+.45)return false;}return true;}
function flood(goal){dist.fill(-1);let h=0,t=0;dist[goal]=0;queue[t++]=goal;while(h<t){const c=queue[h++],i=c%GX,j=c/GX|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,z=j+b;if(x<0||z<0||x>=GX||z>=GZ)continue;const q=z*GX+x;if(walk[q]&&dist[q]<0){dist[q]=dist[c]+1;queue[t++]=q;}}}}
function goTo(g,tx,tz,top,dt,face,key){buildWalk();g.pathT-=dt;if(g.jolt>0){g.sp=g.vx=g.vz=0;return 0;}
  if(g.pathT<=0||g.pathTo!==key||!g.way||Math.hypot(g.way[0]-g.x,g.way[1]-g.z)<.2){g.pathT=.2;g.pathTo=key;
    const goal=cellNear(tx,tz);if(goal<0)return 0;const ex=gX(goal%GX),ez=gZ(goal/GX|0),free=clearWalk(g.x,g.z,tx,tz);
    if(free)g.way=[tx,tz];else{flood(goal);let c=cellNear(g.x,g.z);g.way=c<0?[ex,ez]:[gX(c%GX),gZ(c/GX|0)];
      for(let n=0;n<16&&c>=0&&dist[c]>0;n++){let b=-1;for(const q of[c+1,c-1,c+GX,c-GX])if(q>=0&&q<GX*GZ&&dist[q]===dist[c]-1){b=q;break;}if(b<0)break;c=b;if(clearWalk(g.x,g.z,gX(c%GX),gZ(c/GX|0)))g.way=[gX(c%GX),gZ(c/GX|0)];}}}
  const dx=g.way[0]-g.x,dz=g.way[1]-g.z,d=Math.hypot(dx,dz);if(g.jolt>0)g.sp=0;g.sp+=(top-g.sp)*Math.min(1,3.2*dt);const v=Math.min(g.sp,d/dt);if(d>.02){g.vx=dx/d*v;g.vz=dz/d*v;g.x+=g.vx*dt;g.z+=g.vz*dt;face(Math.atan2(dx,dz),11);}return v;}
/* ---------- update ---------- */
function update(dt){
  if(pendingReset){reset(true);toast(lastHit==='blast'&&!WIDE?'That was your own grenade. Back to the start':WIDE?(WG.cp?(WG.WHY[lastHit]||'He got you')+'. Back to the checkpoint':'Back to the start'):RU&&RU.wing?RU.why(lastHit):RU&&RU.V.step?LV.KEEP||'They got you. The switches stay off':C3&&open_()?'They got you. Your locks stay open':'He got you. Back to the start');return;}
  gameT+=dt;fox.cd=Math.max(0,fox.cd-dt);fox.inv=Math.max(0,fox.inv-dt);fox.arm=Math.max(0,fox.arm-dt);jumpBuf=Math.max(0,jumpBuf-dt);
  if(throwReq){throwReq=false;if(UNARMED)RU.holler();else if((!RU||!RU.frozen())&&!HANDS.on)throwGrenade();}
  if(interactReq){interactReq=false;interact();}
  if(doorOpening&&doorOpen<1){doorOpen=Math.min(1,doorOpen+dt/1.1);if(W2&&doorOpen>=.5)WG.openOut();if((doorSnd-=dt)<0){doorSnd=2;sfx('door');}}
  if(C3&&doorOpening&&!away&&nearDoor()&&fox.y<1&&!held()){away=true;copying=false;}
  // fox movement
  let [wx,wz]=wishVec();if(HANDS.on){const j=HANDS.cancel;if(held()||j&&wx*Math.sin(j.face)+wz*Math.cos(j.face)<-.45)HANDS.stop();else{wx=wz=0;jumpBuf=0;endAim(false);}}if(held()){wx=wz=0;jumpBuf=0;}if(aiming||holdT>0){wx*=.35;wz*=.35;}else if(CN&&CN.up){wx*=.62;wz*=.62;fox.ry+=angDiff(fox.ry,camYaw)*Math.min(1,14*dt);}if(cine.on||WIDE&&WG.walkIn){wx=WIDE&&WG.walkIn?.62:0;wz=0;jumpBuf=0;fox.inv=Math.max(fox.inv,.3);}if(RU){const k=RU.frozen()?0:RU.speed();wx*=k;wz*=k;if(!k)jumpBuf=0;}if(away){awayT+=dt;jumpBuf=0;const X=W2?WX1-.6:20+DX,tx=Math.abs(fox.z)<.7?X+1.5:X-1.6,L=Math.hypot(tx-fox.x,fox.z)||1;wx=(tx-fox.x)/L;wz=-fox.z/L;if((W2?WG.end:doorOpen)<.5&&fox.x>X-1.7&&tx>X)wx=0;} // he runs through by himself
  const wm=Math.hypot(wx,wz);
  const tvx=wx*RUN,tvz=wz*RUN;let dvx=tvx-fox.vx,dvz=tvz-fox.vz;const dl=Math.hypot(dvx,dvz);
  const rate=(fox.grounded?(wm>.05?ACC:FRIC):AIRACC*(wm>.05?1:.25))*dt;
  if(dl<=rate){fox.vx=tvx;fox.vz=tvz;}else{fox.vx+=dvx/dl*rate;fox.vz+=dvz/dl*rate;}
  fox.coyote=fox.grounded?.1:Math.max(0,fox.coyote-dt);
  if(jumpBuf>0&&fox.coyote>0){fox.vy=JUMP;fox.grounded=false;fox.coyote=0;jumpBuf=0;fox.squash=-.25;sfx('jump');}
  fox.vy-=G*dt;
  const xmax=!OUT&&!E2&&doorOpen>=.5&&Math.abs(fox.z)<1.15?22+DX:AREA.x1;
  const push=WIDE&&!away&&!held()&&!HANDS.on?WG.wind:0;let nx=fox.x+(fox.vx+push)*dt;if(blocked(nx,fox.z,fox.y)){fox.vx=0;nx=fox.x;}fox.x=clamp(nx,AREA.x0,xmax);
  let nz=fox.z+fox.vz*dt;if(blocked(fox.x,nz,fox.y)){fox.vz=0;nz=fox.z;}fox.z=!OUT&&!E2&&fox.x>19.25+DX?clamp(nz,-1.1,1.1):clamp(nz,AREA.z0,AREA.z1);
  const ny=fox.y+fox.vy*dt;let f=-1e9;
  if(fox.vy<=0){f=Math.max(0,floorAt(fox.x,fox.z,fox.y));}
  if(fox.vy<=0&&ny<=f){if(fox.vy<-8){fox.squash=.3;sfx('land');}fox.y=f;fox.vy=0;fox.grounded=true;}
  else{fox.y=ny;fox.grounded=false;}
  HANDS.step(dt);
  if(fox.y<-5){fox.x=START.x;fox.z=START.z;fox.y=0;}
  const sp=Math.hypot(fox.vx,fox.vz);
  if(sp>.6&&!HANDS.on&&fox.arm<=0&&!aiming&&holdT<=0&&!(CN&&CN.up))fox.ry+=angDiff(fox.ry,Math.atan2(fox.vx,fox.vz))*Math.min(1,13*dt);
  {const a=Math.floor(fox.anim/Math.PI);fox.anim+=strideRate(sp)*dt;if(fox.grounded&&sp>1.5&&Math.floor(fox.anim/Math.PI)!==a){sfx('step');}}
  fox.squash*=Math.exp(-9*dt);
  updCam(dt);
  if(!away)for(const g of bears){if(g.state==='ko'||g.state==='hug'||gone(g))continue;const dx=fox.x-g.x,dz=fox.z-g.z,d=Math.hypot(dx,dz);if(d<.95&&d>.001&&fox.y<1){fox.x=clamp(fox.x+dx/d*(.95-d),AREA.x0,Math.max(xmax,AREA.x1));fox.z=clamp(fox.z+dz/d*(.95-d),AREA.z0,AREA.z1);}}
  unstick();
  updSong(dt);if(RU)RU.update(dt);if(W3||W4)WG.update(dt);if(W2){WG.update(dt);if(!WG.inOpen&&bears.slice(4).every(g=>gone(g)||g.state==='ko'))WG.openIn();
    if(hasRifle&&!WG.inOpen&&!chips&&!loose.length&&!bears.some(g=>g.chip>0||busy(g)&&!gone(g))&&Math.hypot(fox.x-CASE.x,fox.z-CASE.z)<1.9){chips=1;drawAmmo();sfx('pick');toast('+1 chip');}} // out of chips before the door is open: the case has one more
  if(introT>0&&(introT-=dt)<=0&&LV.INTRO)chat(...LV.INTRO);
  if(C3){if(copying&&!HANDS.on)copying=false;if(copying&&nearLock()===ci){copy+=dt/UNLOCK;if(copy>=1)unlock();}}else if(copying&&power&&nearTable()){copy+=dt/COPY_TIME;if(copy>=1){copy=1;gotPlans();}}
  updRifle(dt);if(CN)CN.update(dt,camYaw);
  for(const g of bears){const z=dorm(g);if(z!==g.dorm){g.dorm=z;if(!gone(g))for(const m of[g.root,g.sh])m.visible=!z;if(z)for(const m of[g.cone,g.spEx,g.spQ,g.spZ,g.stars,g.cnt])m.visible=false;}if(!z)updateBear(g,dt);}
  // nobody stands inside anybody else
  for(let i=0;i<bears.length;i++)for(let j=0;j<i;j++){const a=bears[i],b=bears[j];if(a.state==='ko'||b.state==='ko'||busy(a)||busy(b))continue;const dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz)||.01;if(d<1.05){const m=a.state==='hug'||a.state==='sleep'?b:a,s=m===a?1:-1,q=Math.min(1.05-d,2.4*dt),X=m.x+s*dx/d*q,Z=m.z+s*dz/d*q;if(m.state!=='hug'&&m.state!=='sleep'&&clearWalk(X,Z,X+.01,Z)){m.x=X;m.z=Z;}}}
  // power is off: somebody awake has to go and fix it
  if(!power&&!bears.some(g=>g.state==='check'||g.state==='reset')){let b=null,bd=1e9;for(const g of bears)if((g.state==='patrol'||g.state==='home'||g.state==='search'&&!g.hunt)){const d=Math.hypot(g.x-PANEL.x,g.z-PANEL.z);if(d<bd){bd=d;b=g;}}if(b){b.state='check';b.way=null;}}
  updSay(dt);updBooms(dt);updChat(dt);
  {let m=0;for(const g of bears){const s=g.state;if(gone(g)||dorm(g))continue;m=Math.max(m,s==='alert'||s==='chase'||s==='hug'?1:s==='ko'||s==='sleep'?0:clamp(1-(Math.hypot(fox.x-g.x,fox.z-g.z)-3)/11,0,.7));}mood(power,m);if(C4)theme(RU&&RU.V&&RU.V.boss&&!RU.V.broken?'boss':0);}
  if(!power)powerT+=dt;
  if(((W2?WG.end>=.98:doorOpen>=.5)&&fox.x>(W2?WX1-.9:20.1+DX)||awayT>4)&&state==='play'){if((W2||W3)&&!rode){rode=true;cine.play('ride',WG.ride());}else win();}
  updObjective();
  // grenades
  for(let i=nades.length-1;i>=0;i--){const n=nades[i],p=n.p;n.t+=dt;n.fuse-=dt;n.vy-=G*dt;p.x+=n.vx*dt;p.y+=n.vy*dt;p.z+=n.vz*dt;
    const r=.18;
    for(const s of solids){if(p.x>s.x0-r&&p.x<s.x1+r&&p.z>s.z0-r&&p.z<s.z1+r&&p.y<s.top+r){
      const a=p.x-(s.x0-r),b=(s.x1+r)-p.x,c=p.z-(s.z0-r),d=(s.z1+r)-p.z,e=(s.top+r)-p.y,m=Math.min(a,b,c,d,e);
      if(m===e){p.y=s.top+r;if(n.vy<0){n.vy=-n.vy*.35;if(Math.abs(n.vy)<1.5)n.vy=0;}n.vx*=.7;n.vz*=.7;}
      else if(m===a){p.x=s.x0-r;n.vx=-n.vx*.4;}else if(m===b){p.x=s.x1+r;n.vx=-n.vx*.4;}else if(m===c){p.z=s.z0-r;n.vz=-n.vz*.4;}else{p.z=s.z1+r;n.vz=-n.vz*.4;}}}
    if(p.x<AREA.x0-.3||p.x>AREA.x1+.4){n.vx*=-.4;p.x=clamp(p.x,AREA.x0-.3,AREA.x1+.4);}if(p.z<AREA.z0-.9||p.z>AREA.z1+.9){n.vz*=-.4;p.z=clamp(p.z,AREA.z0-.9,AREA.z1+.9);}
    if(p.y<r){p.y=r;if(n.vy<0){n.vy=-n.vy*.35;if(Math.abs(n.vy)<1.5)n.vy=0;}n.vx*=.6;n.vz*=.6;}
    n.g.position.set(p.x,p.y,p.z);n.g.rotation.x+=dt*9;n.g.rotation.z+=dt*5;
    const spd=Math.hypot(n.vx,n.vy,n.vz),len=Math.min(spd*.05,1.8);
    n.s.visible=spd>3;if(n.s.visible){const ux=n.vx/spd,uy=n.vy/spd,uz=n.vz/spd;n.s.position.set(p.x-ux*len/2,p.y-uy*len/2,p.z-uz*len/2);n.s.lookAt(p.x,p.y,p.z);n.s.scale.set(.11,.11,len);}
    if(spd>3)emit('trail',p.x,p.y,p.z,0,0,0,.4,.2);
    const bl=n.fuse<.6?Math.sin(n.t*40)>0:Math.sin(n.t*14)>0;n.fz.visible=bl;
    if(n.fuse<=0){nades.splice(i,1);scene.remove(n.g,n.s);explode(n);}
  }
  updParts(dt);updFx(dt);
}

function updateBear(g,dt){
  if(gone(g))return;
  const S=g.state;g.t+=dt;let spd=0;const face=(to,w)=>{g.hv+=(w*w*angDiff(g.h,to)-2*w*g.hv)*dt;g.h+=g.hv*dt;},still=()=>{g.vx=g.vz=g.sp=0;},P=g.def.round;
  const seek=t=>{g.state='search';g.timer=t;g.scan=0;g.way=null;};
  if(S==='ko'){if(g.koT<.8&&(g.koT+=dt)>=.8){sfx('thud');shake=Math.max(shake,.45);}if((g.downT-=dt)<=0){g.state='wake';g.timer=WAKE;}}
  else if(S==='patrol'){
    if(g.pause>0){g.pause-=dt;still();if(g.look!==null)face(g.look,5);else{g.hv*=Math.exp(-6*dt);g.h+=g.hv*dt;}}
    else{const w=P[g.wp%P.length],d=Math.hypot(w[0]-g.x,w[1]-g.z);if(d<.12){g.wp=(g.wp+1)%P.length;g.look=w[2]??null;g.pause=w[3]||.35;still();}else spd=goTo(g,w[0],w[1],PATROL_SPEED*clamp(d/.7,.25,1),dt,face,'p'+g.wp);}
  }else if(S==='alert'){
    still();g.timer-=dt;face(Math.atan2(fox.x-g.x,fox.z-g.z),10);if(g.timer<=0){g.state=g.prev;if(g.state==='search')seek(9);if(g.state==='chase'){stats.chased=(stats.chased||0)+1;g.timer=9;g.lost=0;g.sp=1.5;g.way=null;}}
  }else if(S==='chase'&&away){const d=Math.hypot(fox.x-g.x,fox.z-g.z);if(d<2.4){still();g.sp=0;face(Math.atan2(fox.x-g.x,fox.z-g.z),10);}else spd=goTo(g,fox.x,fox.z,4,dt,face,'fox');}
  else if(S==='chase'){
    spd=goTo(g,fox.x,fox.z,g.timer>8.3?3.4:5.3-g.i*.15,dt,face,'fox');g.timer-=dt;const d=Math.hypot(fox.x-g.x,fox.z-g.z);
    if(fox.y>1.5||segHit(g.x,g.z,fox.x,fox.z)||d>13)g.lost+=dt;else g.lost=Math.max(0,g.lost-dt*2);
    if(safe()&&g.timer>0){g.lost+=dt*5;g.timer=Math.min(g.timer,8.6);}
    if(!safe()&&g.timer<8.6&&fox.inv<=0&&!held()&&fox.y<1.4&&d<(fox.grounded&&fox.y>.5?1.8:1.12)&&!(fox.y>.5&&!fox.grounded)){g.state='hug';g.timer=.85;still();g.h=Math.atan2(fox.x-g.x,fox.z-g.z);fox.vx=fox.vy=fox.vz=0;sfx('thud',.6);shake=Math.max(shake,.3);if(navigator.vibrate)try{navigator.vibrate([30,60,30,60,30]);}catch(_){}}
    else if(g.timer<=0||g.lost>2.4){g.calm=2;if(g.hunt)seek(8);else{g.state=power?'home':'check';toast('You lost him');}}
  }else if(S==='hug'){
    const a=g.h,k=.72;g.timer-=dt;fox.x=clamp(g.x+Math.sin(a)*k,AREA.x0,AREA.x1);fox.z=clamp(g.z+Math.cos(a)*k,AREA.z0,AREA.z1);fox.y=.28+Math.sin(g.t*22)*.03;unstick();fox.vx=fox.vy=fox.vz=0;fox.grounded=false;fox.ry=a+Math.PI;fox.anim+=dt*16;
    if(g.timer<=0){fox.y=0;hurtFox(g.x,g.z);for(const o of bears)o.calm=Math.max(o.calm,1.6);g.state='alert';g.timer=1.1;g.prev=g.hunt?'search':'home';g.calm=3.5;}
  }else if(S==='home'){
    const w=P[0];spd=goTo(g,w[0],w[1],CHECK_SPEED,dt,face,'home');if(Math.hypot(g.x-w[0],g.z-w[1])<.12){still();g.state='patrol';g.wp=0;g.pause=.6;g.look=w[2]??null;}
  }else if(S==='search'){
    if(g.hunt&&(g.scan-=dt)<=0||g.scan===0){g.scan=2.2;if(safe()){const w=P[g.wp%P.length];g.tx=w[0];g.tz=w[1];g.wp++;}else{g.tx=fox.x;g.tz=fox.z;}}
    if(Math.hypot(g.tx-g.x,g.tz-g.z)>1.2)spd=goTo(g,g.tx,g.tz,g.hunt?3.8:3.2,dt,face,'s'+g.tx.toFixed(1)+g.tz.toFixed(1));else{still();face(g.h+.9,5);}
    if((g.timer-=dt)<=0){if(g.hunt)seek(8);else g.state='home';}
  }else if(S==='flee'){
    g.timer-=dt;if(g.phase==='run'){spd=goTo(g,g.tx,g.tz,5.5,dt,face,'flee');if(g.timer<=0||Math.hypot(g.tx-g.x,g.tz-g.z)<.3){g.phase='cower';g.timer=2.4;}}
    else{still();if(g.timer<=0){g.state='alert';g.timer=.8;g.prev='search';}}
  }else if(S==='sleep'){
    still();if((g.timer-=dt)<=0){g.state='wake';g.timer=WAKE;}
  }else if(S==='wake'){
    still();if((g.timer-=dt)<=0){if(g.woke||g.hunt){g.state='alert';g.timer=.45;g.prev='chase';}else if(!power)g.state='home';else if(C3&&!g.boss)g.state='patrol';else seek(7);g.woke=false;}
  }else if(S==='check'){
    if(power)g.state='home';else{spd=goTo(g,PANEL.x,-10.2,CHECK_SPEED,dt,face,'breaker');if(Math.hypot(g.x-PANEL.x,g.z+10.2)<.3){still();g.state='reset';g.timer=1.3;}}
  }else if(S==='reset'){
    g.timer-=dt;face(Math.PI,6);if(g.timer<=0){if(!power)restorePower();g.state=g.hunt?'search':'home';if(g.hunt)seek(8);}
  }else if(S==='turn'){ // the chip has him: he runs at his friend, arms out
    const m=g.mate;g.timer-=dt;if(!m||busy(m)||g.timer<=0){g.mate=null;turnOn(g);}else{
      spd=goTo(g,m.x,m.z,6.2,dt,face,'mate');if(Math.hypot(m.x-g.x,m.z-g.z)<1.15){release(m);const a=Math.atan2(m.x-g.x,m.z-g.z);g.state=m.state='clinch';g.timer=1.15;m.timer=9;m.mate=g;m.chip=0;g.h=a;m.h=a+Math.PI;g.vx=g.vz=m.vx=m.vz=0;m.x=g.x+Math.sin(a)*.98;m.z=g.z+Math.cos(a)*.98;sfx('thud',.6);sfx('alarm');}}
  }else if(S==='burn'){spd=CN.burn(g,dt,face,goTo);if(gone(g))return;
  }else if(S==='clinch'){
    still();g.timer-=dt;if(g.timer<=0){const m=g.mate,first=!popped,n=m&&!gone(m)?2:1,x=g.x,z=g.z;stopT=.06;Object.assign(shock,{x,y:1.2,z,t:0,flash:.1});pop(g);if(n===2)pop(m);noise(x,z,11);toast(n===2?'Two down':'One down');if(first&&!C3&&!C4)chat('pop');return;}
  }
  // the chip: blinks and beeps faster as its time runs out, whatever he is doing
  if(g.chip>0&&!busy(g)){g.chip-=dt;if((g.beep-=dt)<=0){g.beep=clamp(g.chip*.13,.09,.9);g.blink=.07;sfx('beep',clamp(1.4-Math.hypot(fox.x-g.x,fox.z-g.z)/22,.35,1));}if(g.chip<=0)turnOn(g);}
  g.blink=Math.max(0,(g.blink||0)-dt);
  // sight
  g.calm=Math.max(0,g.calm-dt);const st0=g.state,watching=g.calm<=0&&!(g.jolt>0)&&(st0==='patrol'||st0==='check'||st0==='home'||st0==='search');
  if(watching&&sees(g))g.meter+=dt/.4*D.see;else if(g.state==='alert'&&g.prev==='chase')g.meter=1;else g.meter=Math.max(0,g.meter-dt*1.5);
  if(g.meter>=1&&watching){sfx('alert');g.state='alert';g.timer=.75;g.prev='chase';still();stats.seen=(stats.seen||0)+1;}
  {const b=Math.floor(g.anim/Math.PI);g.anim+=strideRate(spd,true)*dt;if((g.state==='chase'||g.state==='turn')&&Math.floor(g.anim/Math.PI)!==b){const q=clamp(1.2-Math.hypot(fox.x-g.x,fox.z-g.z)/12,.2,1);sfx('stomp',q);shake=Math.max(shake,.2*q);}}
  talk(g);
  drawBear(g,dt);
}
function drawBear(g,dt){ // what you see of him; runs in cut scenes too
  const st=g.state,ko=st==='ko',asleep=st==='sleep',pose=st==='burn'?'flee':g.charred?'sleep':asleep&&C3?'still':st==='turn'?'chase':st==='clinch'?'hug':st;
  g.pose=g.pose||Object.create(g);g.pose.state=pose;if(st==='burn')g.pose.phase='run';else delete g.pose.phase;g.motion.bearPose(dt,g.pose,{wakeLeft:Math.min(1,g.timer/WAKE)});if(g.boss)g.root.scale.multiplyScalar(1.13);
  if(g.jolt>0){ // shot: knocked back a step, arms thrown up, head snapped back, then he settles
    g.jolt-=dt;const u=1-Math.max(0,g.jolt)/JOLT,k=Math.min(1,u*9)*(1-u)*(1-u),P=g.parts,away=Math.cos(Math.atan2(g.jx,g.jz)-g.h),b=ko?.3:1; // away: +1 shot from behind, -1 from the front
    if(!ko&&!asleep&&u<.35){const X=g.x+g.jx*3.4*dt*(1-u/.35),Z=g.z+g.jz*3.4*dt*(1-u/.35);if(clearWalk(g.x,g.z,X,Z)){g.x=X;g.z=Z;if(st==='search'){g.tx=X;g.tz=Z;}}}
    g.root.rotation.x+=away*.75*k*b;g.root.position.y+=Math.sin(Math.min(1,u*2.4)*Math.PI)*.24*b;g.root.position.x+=Math.sin(g.t*85)*.05*k;
    P.head.rotation.x+=away*(g.jhead?1.5:.7)*k;P.head.rotation.z+=Math.sin(g.t*60)*.16*k;
    if(!ko)for(const s of[-1,1]){const A=s<0?P.armL:P.armR;A.rotation.x+=(-2.3-A.rotation.x)*Math.min(1,k*1.5);A.rotation.z+=(s*.75-A.rotation.z)*Math.min(1,k*1.5);}}
  const cs=st==='patrol'||st==='alert'||st==='check'||st==='home'||st==='search';g.cone.visible=cs;g.cone.geometry=power?g.coneF:g.coneS;g.edge.geometry=power?g.edgeF:g.edgeS;if(cs)shapeCone(g);
  g.edgeM.color.setHex(g.meter>.05?0xffb060:0xff5a70);g.edgeM.opacity=g.calm>0?.2:.75;g.coneM.opacity=g.calm>0?.07:st==='alert'?.42:.25+.05*Math.sin(g.t*4);g.coneM.color.setHex(g.meter>.05?0xff8a20:0xff2040);
  g.eyeM.color.setHex(st==='turn'||st==='clinch'?0x35d6ff:g.charred||asleep?0x2f74ff:ko?0x0a1228:power?0xff3020:0xffa020); // red: the signal has him. Blue: nobody is talking to him
  if(g.parts.look){const k=g.parts.look;k.on.value=asleep||ko||g.charred||st==='turn'||st==='clinch'?0:1;k.lit.value=ko?.03:.5;}
  const sy=ko?1.3:asleep&&!C3?2.15:2.8;g.spEx.visible=!ko&&g.chip<=0&&(g.meter>.05||st==='alert'||st==='wake'||st==='chase');g.spEx.scale.setScalar(.5+Math.min(1,g.meter)*.7);g.spQ.visible=g.chip<=0&&(st==='flee'&&g.phase==='cower'||st==='search'&&!g.hunt);g.spZ.visible=asleep&&!C3;g.stars.visible=ko;g.stars.rotation.y+=dt*4;
  g.spEx.position.set(g.x,sy,g.z);g.spQ.position.set(g.x,sy,g.z);g.spZ.position.set(g.x,sy+Math.sin(g.t*2)*.15,g.z);g.stars.position.set(g.x,1.1,g.z);g.sh.position.set(g.x,.025,g.z);g.sh.visible=!ko;
  const on=g.chip>0||st==='turn'||st==='clinch';g.chipG.visible=on;g.chipM.color.setHex(st==='turn'||st==='clinch'||g.blink>0?0xffffff:0x0d5a78);
  g.cnt.visible=g.chip>0;if(g.chip>0){const n=Math.ceil(g.chip);if(n!==g.shown){g.shown=n;const x=g.cc.getContext('2d');x.clearRect(0,0,96,96);x.lineWidth=7;x.strokeStyle='#35d6ff';x.fillStyle='rgba(4,16,28,.85)';x.beginPath();x.arc(48,48,40,0,7);x.fill();x.stroke();x.fillStyle=n<4?'#ffe45e':'#dff7ff';x.font='bold 54px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,48,52);g.ct.needsUpdate=true;}
    const k=clamp(camera.position.distanceTo(g)*.075,.7,1.7)*(1-.4*aimK)*(1+(g.blink>0?.12:0));g.cnt.scale.set(k,k,1);g.cnt.position.set(g.x,sy+.15,g.z);}
}
/* ---------- render-side animation ---------- */
const heroP=new THREE.Vector3(),aimC=new THREE.Vector3(),camO=new THREE.Vector3(),camD=new THREE.Vector3(),camP=new THREE.Vector3();
function animate(dt,t){
  const f=power?1:(powerT<.7?(Math.sin(powerT*70)>0?1:0):0);
  for(const n of neon){n.m.emissiveIntensity=n.i*(power?(n.blink?.65+.35*Math.sin(t*n.blink+n.o):1):f*.9)+(power?0:.02);}
  for(const m of signs)m.color.setScalar(power?1:f*.9+.05);
  for(const m of puddles)m.opacity=.18*(power?1:f*.9+.1);
  pL1.intensity=60*f;pL2.intensity=60*f;hemi.intensity=.3+.7*f;sun.intensity=.3+.5*f;
  const bgc=power?BG:0x030308;scene.background.setHex(bgc);scene.fog.color.setHex(bgc);
  pLed.color.setHex(power?0x30ff60:0xff2020);if(pBox)pBox.userData.set(power,.02);beacon.visible=power&&state==='play'&&Math.hypot(fox.x-PANEL.x,fox.z-PANEL.z)>4.5;beacon.material.opacity=.11+.04*Math.sin(t*4);
  door.position.y=W3&&WG.shut?0:doorOpen*3.7;
  lockM.color.setHex((C3?lift>=0:plans&&lockShown)?0x30ff80:0xff2040);
  if(WIDE&&!W4)door.visible=W3&&WG.shut||!(doorOpen>.5&&(camera.position.x-20.1)*(fox.x-20.1)<.1);
  if(WIDE)WG.draw(t,f);for(const[m,x]of WAYTOP)m.visible=!((camera.position.x-x)*(fox.x-x)<.1&&Math.abs(fox.x-x)<14); // over a doorway: out of the way while he is on the other side of it
  room.animate(t,{lit:f,plans,song:songOn(),songT,warn:soon(),locks,at:copying?ci:-1,copy,lift,doorOpen,v:RU&&RU.V,fox});
  caseB.visible=!!CASE&&caseRifle.visible;if(caseRifle.visible){caseRifle.position.y=.82+Math.sin(t*2)*.05;}spare.rotation.y=t*2;spare.position.y=SPARE[1]+.05+Math.sin(t*3)*.1;
  updAim(t);
  // fox
  MO.hold=!!CN&&CN.up||aiming||aimK>.05||holdT>0||cine.on;MO.foxPose(dt,fox,RUN);
  if(RU)RU.animate(dt,t);
  holdRifle(dt);candlePose(dt);
  document.body.classList.toggle('cine',state==='play'&&(cine.on||!!RU&&RU.frozen()));foxG.visible=!(RU&&RU.hidden&&RU.hidden())&&(fox.inv<=0||cine.on||!!RU&&RU.frozen()||Math.sin(t*40)>0);foxSh.visible=!(RU&&RU.hidden&&RU.hidden());
  const gy=Math.max(0,floorAt(fox.x,fox.z,fox.y+.1));foxSh.position.set(fox.x,gy+.03,fox.z);foxSh.scale.setScalar(Math.max(.4,1-(fox.y-gy)*.15));
  // chase camera: everything hangs off one smoothed point, so position and aim can't fight each other
  const asp=innerWidth/innerHeight,sc=eye.scale(),fw=camBasis(),dtc=dt>0?dt:0;
  const a=dtc?1-Math.exp(-10*dtc):0,ay=dtc?1-Math.exp(-5*dtc):0;
  camAnchor.x+=(fox.x-camAnchor.x)*a;camAnchor.z+=(fox.z-camAnchor.z)*a;camAnchor.y+=(camGY-camAnchor.y)*ay;
  const mx=(a,b)=>a+(b-a)*aimK,pt=mx(Math.min(CAM.pMax,camPitch+.14*eye.back),aimP),D=mx(CAM.dist*sc,asp<1?3.5:3),cy=Math.sin(pt)*D,ch=Math.cos(pt)*D,o=camO.set(camAnchor.x,camAnchor.y+1.2+.5*aimK,camAnchor.z);
  const sd=(asp<1?1:1.15)*aimK,d=camD.set(-fw[0]*ch-fw[1]*sd,cy,-fw[1]*ch+fw[0]*sd),tt=camClip(o,d);
  camArm=dtc?(tt<camArm?Math.max(tt,camArm+(tt-camArm)*(1-Math.exp(-16*dtc))):camArm+(tt-camArm)*(1-Math.exp(-2.6*dtc))):Math.min(camArm,tt);camArm=Math.min(camArm,tt+.05); // it may ease in, but never through a wall
  const cp=camP.copy(o).addScaledVector(d,camArm);cp.y+=eye.climb(dtc,camClip,cp,camArm,D)*(1-aimK);
  cp.x=clamp(cp.x,ROOM.x0,ROOM.x1);cp.y=clamp(cp.y,ROOM.y0,camTop(cp.x));cp.z=clamp(cp.z,ROOM.z0,ROOM.z1);
  st_+=dt;shake=Math.max(0,shake-dt*1.7);const sh=shake*shake*.42,sn=(a,b)=>Math.sin(st_*a+b)*.6+Math.sin(st_*a*1.73+b*2)*.4;
  camera.position.copy(cp);camera.position.x+=sn(38,0)*sh;camera.position.y+=sn(33,1)*sh;camera.position.z+=sn(35,4)*sh;
  const ah=Math.max(2-.55*(1-camArm),eye.ahead(cp.y-camAnchor.y-1.15+.65*(1-camArm),Math.hypot(cp.x-camAnchor.x,cp.z-camAnchor.z)));camLook.set(camAnchor.x+fw[0]*ah+camLead[0],camAnchor.y+1.15-.65*(1-camArm),camAnchor.z+fw[1]*ah+camLead[1]);
  if(aimK>.001)camLook.lerp(aimC.set(cp.x+fw[0]*Math.cos(aimP)*12,cp.y-Math.sin(aimP)*12,cp.z+fw[1]*Math.cos(aimP)*12),aimK);
  const shot=RU&&RU.shot?RU.shot(shotP,shotL):0;if(shot){camera.position.lerp(shotP,shot);camLook.lerp(shotL,shot);}
  camera.lookAt(camLook);if(sh>.001)camera.rotateZ(sn(27,2)*sh*.16);
  cine.apply();
  const fv=(asp<1?66:55)*(1-.3*aimK)*(1-.4*shot)+kick*7;if(Math.abs(fv-camera.fov)>.02){camera.fov=fv;camera.updateProjectionMatrix();}
  for(let i=0;i<3;i++){const v=[camera.position.x,camera.position.y,camera.position.z][i];dbg.camMin[i]=Math.min(dbg.camMin[i],v);dbg.camMax[i]=Math.max(dbg.camMax[i],v);}
  // prompt + context-sensitive USE button
  let pr='',act=false;
  if(RU)[pr,act]=RU.prompt();
  else if(WIDE&&WG.prompt())[pr,act]=WG.prompt();
  else if(C3){if(nearLock()>=0&&lift<0&&!(copying&&ci===nearLock())){pr='USE: open the lock';act=true;}else if(nearDoor()&&lift<0){pr=open_()===3?'USE: call the elevator':open_()+' of 3 locks open';act=open_()===3;}}
  else if(nearBreaker()){pr=power?'USE: cut the power':'USE: power back on';act=true;}
  else if(nearTable()&&!plans&&!copying){pr=!power?'No power':W2&&WG.caged()?'Locked. Find the two switches':'USE: read the map';act=power&&!(W2&&WG.caged());}
  else if(nearDoor()&&doorOpen<=0&&!doorOpening&&!plans&&W2&&WG.hall()){}
  else if(nearDoor()&&doorOpen<=0&&!doorOpening){pr=plans?'USE: open the door':'Read the map table first';act=plans;}
  const pe=$('prompt');pe.style.display=pr&&state==='play'&&!aiming&&!HANDS.on?'block':'none';pe.textContent=pr;
  $('bUse').style.display=state==='play'&&act&&!aiming&&!HANDS.on?'flex':'none';$('bUse').classList.toggle('hot',act);
  const br=RU?RU.bar():copying?copy:WIDE?WG.bar:-1;$('bar').style.display=br>=0&&state==='play'?'block':'none';$('barI').style.width=br*100+'%';
}
// both hands on the rifle when he aims, slung on his back when he doesn't
const FWD=new THREE.Vector3();
foxRifle.scale.setScalar(.84); // full size, the stock came out behind his back
// front shoulder forward, head still on the target: square on, his front hand cannot reach
const side_=k=>{body.rotation.y+=(.85-body.rotation.y)*k;head.rotation.y-=.85*k;};
function holdRifle(dt){SL.dt=dt;foxRifle.visible=hasRifle&&foxG.visible;beam.visible=dot.visible=false;if(!hasRifle)return;
  const up=vis&&vis.hero?1:0,k=up?1:aimK;foxRifle.position.set(.02+.1*k,.78+.17*up+.2*k+recoil*.08*k,-.3+.65*k+.07*up*k-recoil*.3*k);foxRifle.rotation.set(-recoil*.38*k,0,0,'YXZ');if(!up)foxRifle.quaternion.slerp(SLINGQ,1-k);aimAtP.copy(foxRifle.position);aimAtQ.copy(foxRifle.quaternion);
  if(aimK>.02){const k=aimK,b=MO.bend,m=(o,p,v)=>{o[p]+=(v-o[p])*k;};m(armR.rotation,'x',-1.32);m(armR.rotation,'y',0);m(armR.rotation,'z',-.12);m(b.armR.value,'x',-.35);m(armL.rotation,'x',-1.45);m(armL.rotation,'y',0);m(armL.rotation,'z',.62);m(b.armL.value,'x',-.15);m(body.rotation,'x',.05);side_(k);}
  foxG.updateMatrixWorld();muzzle.set(0,.02,.8);foxRifle.localToWorld(muzzle);
  if(!aiming||aimK<.5)return;
  line(beam,muzzle,aimTo,lock?.034:.018);beamM_.color.setHex(lock?0xffe45e:0x35d6ff);beamM_.opacity=lock?.75:.45;dot.visible=true;dot.position.copy(aimTo);dot.material.color.setHex(lock?0xffe45e:0x9ff0ff);dot.scale.setScalar(lock?1.7:1);}
const gripR=new THREE.Vector3(),gripL=new THREE.Vector3();
// On his back the rifle hangs from his chest bone, on a loose sling: it drops when he lands, lifts as he falls and swings when he turns or runs. Drawing it swings it round his right side.
const SL={dt:0,y:0,vy:0,r:0,vr:0,py:0,pv:0,ph:0},slM=new THREE.Matrix4(),slG=new THREE.Matrix4(),slP=new THREE.Vector3(),slQ=new THREE.Quaternion(),slS=new THREE.Vector3(),slE=new THREE.Euler(),slQ2=new THREE.Quaternion();
const SLING=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(.866,.5,0),new THREE.Vector3(-.5,.866,0)).setPosition(.05,-.1,-.27),SLINGQ=new THREE.Quaternion().setFromRotationMatrix(SLING),aimAtP=new THREE.Vector3(),aimAtQ=new THREE.Quaternion(); // where it hangs from the chest, and where it goes when he aims
function sling(a){const k=aimK,dt=Math.min(.033,SL.dt),c=a.bones.chest;if(!c)return;c.updateWorldMatrix(true,false);foxG.updateWorldMatrix(true,false);slM.copy(foxG.matrixWorld).invert().multiply(c.matrixWorld);
  slG.multiplyMatrices(slM,SLING);slG.decompose(slP,slQ,slS);
  if(dt>0){const y=foxG.position.y+slP.y,v=(y-SL.py)/dt,acc=clamp((v-SL.pv)/dt,-90,90);SL.py=y;SL.pv=v;let w=fox.ry-SL.ph;w=Math.atan2(Math.sin(w),Math.cos(w))/dt;SL.ph=fox.ry;
    SL.vy+=(-SL.y*260-SL.vy*15-acc*.16)*dt;SL.y=clamp(SL.y+SL.vy*dt,-.07,.07);SL.vr+=(-SL.r*130-SL.vr*9-clamp(w,-9,9)*3.2-acc*.22)*dt;SL.r=clamp(SL.r+SL.vr*dt,-.3,.3);}
  const j=1-k;slP.y+=SL.y*j;slP.z-=Math.abs(SL.r)*.08*j;slQ.premultiply(slQ2.setFromEuler(slE.set(0,0,SL.r*j)));
  if(k>.001){const arc=Math.sin(k*Math.PI);slP.lerp(aimAtP,k);slP.x+=arc*.3;slP.y+=arc*.1;slQ.slerp(aimAtQ,k);}
  foxRifle.position.copy(slP);foxRifle.quaternion.copy(slQ);}
function candlePose(dt){if(!CN)return;const k=CN.pose(dt),b=$('bFire');if(k>.03)side_(k);if(!(vis&&vis.hero)&&k>.03){armR.rotation.x+=(-1.3-armR.rotation.x)*k;armL.rotation.x+=(-1.35-armL.rotation.x)*k;}CN.show(clock);
  const on=state==='play'&&(CN.n>0||CN.up)&&!aiming&&!(cine.on);b.style.display=on?'flex':'none';b.classList.toggle('lit',CN.lit);b.style.setProperty('--k',CN.lit?1-CN.shots/8:CN.hold);}
function holdHands(a){if(CN)CN.hands(a);if(!hasRifle)return;sling(a);foxRifle.updateMatrix();if(aimK>.02){a.reach('R',gripR.set(.03,-.15,-.12).applyMatrix4(foxRifle.matrix),aimK);a.reach('L',gripL.set(-.045,-.1,.1).applyMatrix4(foxRifle.matrix),aimK);}foxRifle.updateMatrixWorld(true);}
/* ---------- look (visuals.js); the game still runs with simple shapes if it fails ---------- */
let vis=null,st_=0;
try{vis=initVisuals({crowd:room.dressCrowd,shadowM,place:OUT?'street':'inside',room:LV.FLOOR,follow:fox,look:LV.LOOK,clear:LV.CLEAR,tilt:()=>1-aimK,bend:MO.bend,motion:MO,hero:LV.HERO,onHero:a=>RU&&RU.hero&&RU.hero(a),hands:holdHands,shock,renderer,scene,camera,solids,getPower:()=>power,mats:{wallM,metal,crateM,crateTop},lights:{hemi,sun,pL1,pL2,boomL},
  pools:LV.POOLS,holos:LV.HOLOS,haze:LV.HAZE,
  fox:{body,head,armL,armR,legL,legR,tail,tailInner:tIn},bears:(big?[...bears,big]:bears).map(g=>g.parts)});MO.soft=!!vis;for(const g of big?[...bears,big]:bears)g.motion.soft=!!vis;}catch(e){console.warn('visuals off:',e);}
if(vis&&!UNARMED)dressRifle(renderer,CASE?[caseRifle,foxRifle]:[foxRifle]);
for(const g of bears){g.chipG.position.set(-.3,.02,.28);g.chipG.rotation.y=-.75;g.parts.head.add(g.chipG);g.chipG.visible=false;
  if(C3||C4||OUT&&!UNARMED){const h=g.parts.head,b=mat(0x2f6fd0),w=mat(0xe8eefc);if(g.boss||C4||OUT){const y=mat(0x1b2029),r=new THREE.MeshBasicMaterial({color:0xff3020});for(const s of[-1,1]){sph(.1,.19,.19,y,s*.46,.0,0,h);sph(.025,.055,.055,r,s*.555,.0,0,h);}cyl(.012,.34,.012,y,.5,.3,0,h);sph(.035,.035,.035,r,.5,.48,0,h); // a headset of his own: the signal never leaves him
     const a=mesh(new THREE.TorusGeometry(.47,.035,6,16,Math.PI),mat(0x20242e),0,.02,0,h);}
    else{const c=mesh(new THREE.ConeGeometry(.36,.62,10),b,.06,.62,-.04,h);c.rotation.z=-.42;cyl(.38,.1,.36,w,0,.36,0,h);sph(.1,.1,.1,w,.33,.86,-.04,h);}}
  if(g.boss&&!C3&&!C4&&!OUT){const r=mat(0x8e1f2c),y=mat(0xe0b02c);sph(.4,.13,.38,r,.05,.42,-.01,g.parts.head).rotation.z=-.16;cyl(.33,.07,.31,mat(0x241014),0,.34,0,g.parts.head);mesh(new THREE.OctahedronGeometry(.075),y,.12,.46,.33,g.parts.head);for(const s of[-1,1])bx(.26,.06,.24,y,s*.5,1.17,0,g.root).rotation.z=-s*.3;}}
if(LV.CANDLES)CN=makeCandles({scene,fox,foxG,bears,big,solids,barrels,BOOM,emit,sfx,toast,renderer,area:AREA,spots:LV.CANDLES,ang:angDiff,segHit,blocked,release,noise,hud:drawAmmo,draw:drawBear,hurt:hurtFox,
  ready:()=>state==='play'&&!paused&&!aiming&&!held()&&!away&&!cine.on&&!(RU&&(RU.frozen()||RU.inBooth())),burns:g=>g!==big&&!busy(g)&&!dorm(g),first:C3?0:1,steer:C3?()=>{if(state!=='play'||cine.on||chatNow())return false;chat('cf');return true;}:null,all:()=>[...(RU?RU.targets():[]),...bears].filter(g=>!gone(g)&&g.state!=='burn'&&!dorm(g)),targets:()=>[...(RU?RU.targets():[]),...bears].filter(g=>!busy(g)&&g.state!=='ko'&&!dorm(g)),
  near:(x,z)=>clamp(1.25-Math.hypot(fox.x-x,fox.z-z)/24,.2,1),shake:v=>{shake=Math.max(shake,v);},flash:(p,c,i)=>{boomL.color.setHex(c);boomL.position.copy(p);boomL.intensity=Math.max(boomL.intensity,i);},glow:(x,y,z,i)=>{if(boomL.intensity>i+30)return;boomL.color.setHex(0xff8030);boomL.position.set(x,y,z);boomL.intensity=i;},
  loud:()=>{if(songOn())songT=SONG*D.gap-1e-4;},barrel:b=>{b.live=false;booms.push({b,t:.05});},floor:(x,z,y)=>Math.max(0,floorAt(x,z,y)),open:(x,z)=>{buildWalk();const c=cellNear(clamp(x,AREA.x0+.6,AREA.x1-.6),clamp(z,AREA.z0+.6,AREA.z1-.6));return c<0?[x,z]:[gX(c%GX),gZ(c/GX|0)];},
  done:g=>{g.state='out';popped++;for(const m of[g.cone,g.spEx,g.spQ,g.spZ,g.stars,g.cnt])m.visible=false;toast('One down');},onBig:()=>toast('He doesn\u2019t burn'),
  quiet:()=>gameT>4&&$('mini').style.display!=='flex'&&bears.some(g=>!gone(g)&&!dorm(g)&&Math.hypot(g.x-fox.x,g.z-fox.z)<16),tip:s=>{const h=$('hint');h.textContent=s;h.style.opacity=1;setTimeout(()=>h.style.opacity=0,6500);}});
[pL1,pL2].forEach((l,i)=>{const[c,x,y,z]=LV.LIGHTS[i];l.color.setHex(c);l.position.set(x,y,z);});
/* ---------- loop ---------- */
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<1?66:55;camera.updateProjectionMatrix();}
addEventListener('resize',resize);addEventListener('orientationchange',resize);
if(LV.play){RU=LV.play({wing:()=>WG,THREE,scene,room,renderer,camera,cine,lights:[pL1,pL2],show:(k,shots,o)=>cine.play(k,shots,o),aiming:()=>aiming,armL,armR,LINES,shadowM,fox:Object.defineProperties(fox,{body:{value:body},head:{value:head}}),bears,big,solids,sfx,lullaby,toast,chat,endChat,say,setObj,hurtFox,pop,gone,release,win,mesh,bx,sph,cyl,mat,sprite,doze:$('doze'),stride:strideRate,playing:()=>state==='play',dropAim:()=>endAim(false),chatNow,noise,knock,segHit,resolid:()=>{walkN=-1;},hud:h=>{$('fuses').innerHTML=h;},
  fluff:(x,y,z)=>BOOM.fluff(x,y,z),boom:(x,y,z,b)=>BOOM.boom(x,y,z,b),dress:f=>f(),
  sparks:(x,y,z,n)=>{for(let i=0;i<n;i++)emit(i%2?'spark':'elec',x,y,z,(Math.random()-.5)*9,1+Math.random()*6,(Math.random()-.5)*9,.7,.09,10);},
  fx:o=>{shake=Math.max(shake,o.shake||0);kick=Math.max(kick,o.kick||0);if(o.stop)stopT=o.stop;if(o.slow)slowT=o.slow;if(o.stop)Object.assign(shock,{x:o.x,y:o.y,z:o.z,t:0,flash:.08});}});
  if(big)big.cone.visible=false;}
if(WIDE)WG=WM.makeWings({room,song:songOn,songT:()=>songT,warn:soon,locks:open_,lift:()=>lift,scene,solids,fox,bears,pop,gone,release,emit,sfx,toast,hurt:hurtFox,camera,board,cine,chat,sign,wallM,crateM,crateTop,lights:[pL1,pL2],renderer,clock:v=>{songT=v;},table:TABLE,resolid:()=>{walkN=-1;},power:()=>power,plans:()=>plans,rifle:()=>hasRifle,away:()=>away||cine.on,rules:()=>RU,hands:HANDS,leave:()=>{away=true;},
  home:()=>[pL1,pL2].forEach((l,i)=>{const[c,x,y,z]=LV.LIGHTS[i];l.color.setHex(c);l.position.set(x,y,z);}),fx:o=>{shake=Math.max(shake,o.shake||0);}});
let last=performance.now(),clock=0;
let fpsN=0;
function frame(){const n=performance.now(),el=n-last;let dt=Math.min(.05,el/1000);last=n;
  if(el>0&&el<250&&!paused)fpsN+=(1000/el-fpsN)*(fpsN?.03:1);
  if(stopT>0&&!paused){stopT-=dt;dt*=.06;}else if(slowT>0&&!paused){slowT-=dt;dt*=.28;}
  if(state==='play'&&!paused){if(cine.on&&!cine.live){cine.update(dt);endAim(false);fox.vx=fox.vz=0;for(const g of bears)if(!gone(g)&&!dorm(g)){g.t+=dt;drawBear(g,dt);}if(!power)powerT+=dt;updParts(dt);updSay(dt);updChat(dt);if(!cine.on){jumpBuf=0;throwReq=interactReq=false;}}else{if(cine.live){cine.update(dt);throwReq=interactReq=false;}update(dt);}clock+=dt;}else updCall(Math.min(.1,el/1000));
  animate(state==='play'&&!paused?dt:0,clock);
  if(vis)vis.render(dt,clock);else renderer.render(scene,camera);}
resize();reset();
// title card: the PLAY tap also unlocks sound on phones
paused=true;$('ov').classList.add('title');$('ovT').textContent='CYBERFOX';$('ovS').textContent='';$('ovA').textContent=LV.TITLE;$('ovB').textContent=LV.BLURB;$('ovBtn').disabled=false;titleMenu(LV.ID);$('ov').style.display='flex';arrive(()=>vis?vis.ready:0);
window.__foxOK=true;$('err').style.display='none';
renderer.setAnimationLoop(frame);
window.__fox={HANDS,get CN(){return CN},walkable:(x,z)=>{buildWalk();return !!walk[clamp(Math.round((z-OZ)*2),0,GZ-1)*GX+clamp(Math.round((x-OX)*2),0,GX-1)];},cine,WG,W2,W3,set plans(v){plans=v},set hasRifle(v){hasRifle=v;caseRifle.visible=!v},set chips(v){chips=v},gotPlans,D,eye,RU,big,scene,fox,bears,PANEL,DOORX,TABLE,CASE,camera,nades,solids,barrels,START,get state(){return state},get power(){return power},get ammo(){return ammo},get chips(){return chips},get hasRifle(){return hasRifle},get aiming(){return aiming},get aimK(){return aimK},get lock(){return lock},get copy(){return copy},get plans(){return plans},get locks(){return locks},set locks(v){locks=v},get lift(){return lift},get songT(){return songT},set songT(v){songT=v},get songOn(){return songOn()},get popped(){return popped},get doorOpen(){return doorOpen},get stats(){return stats},get losses(){return losses},get camYaw(){return camYaw},set camYaw(v){camYaw=v},get aimP(){return aimP},set aimP(v){aimP=v},get lockHead(){return lockHead},get aimTo(){return aimTo},loose,LV,basis:camBasis,reset,startAim,endAim,cutPower,restorePower,win};
