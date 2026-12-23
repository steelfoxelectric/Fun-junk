// CYBERFOX Chapter 2: the war room. All of this level's gameplay is here; looks, bodies, sounds and blasts are shared with Chapter 1.
// Movement, camera, buttons and path-finding started as a copy of index.html. If the feel changes in one, change the other.
import * as THREE from 'three';
import {initVisuals,wireBear} from './visuals.js';
import {call,endCall,updCall,calling,chat,endChat,updChat} from './radio.js';
import {initMotion} from './motion.js';
import {initBooms} from './boom.js';
import {sfx,mood,setMuted,isMuted,setPlaying,musicOff,setMusicOff} from './sound.js';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;};

/* ---------- tuning ---------- */
const G=24, JUMP=8.7, RUN=6.4, ACC=30, FRIC=17, AIRACC=11, FR=0.38;
const CONE_FULL={L:7,half:36*Math.PI/180}, CONE_SHORT={L:3.4,half:30*Math.PI/180};
const R_KO=2.8,R_FLEE=5.2,FUSE_AFTER=0.35,WAKE=1.4,CHECK_SPEED=3.2,PATROL_SPEED=2.4,KO_TIME=9;
const SLEEPS=[9,11.5,14,16.5]; // the squad wakes one at a time
const CHIP_TIME=8,CHIPS=2,CHIP_REACH=13,COPY_TIME=4,START={x:-15.2,z:0};
const DOORX=19.95;
const ROOM={x0:-19.7,x1:19.5,z0:-11.5,z1:11.5,y0:.5,y1:7};
// [x, z, which way he looks when he stops, for how long]
const N=Math.PI,E=Math.PI/2,S_=0,W=-Math.PI/2;
const SQUAD=[
  {boss:true,round:[[4,-2.6,S_,3.2],[7.7,-.2,W,3.6],[9.3,-5,N,2.2],[7.7,.4,W,3],[4,2.6,N,3.2]]},
  {round:[[-7.6,.2,S_,1.6],[-7.6,-10.3],[-2.2,-10.4,E,1.6],[-1.9,-1.4]]},
  {round:[[-7.6,7.4,W,2],[-1.4,7.4],[-1.4,1.2,E,1.4],[-7.6,1.4]]},
  {round:[[14.6,-.4,E,1.2],[14.6,9.8,W,2],[8.6,9.9],[8.9,2.2,W,1.2]]}];
/* ---------- renderer / scene ---------- */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:devicePixelRatio<2,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
const scene=new THREE.Scene();
const BG=0x07060d;
scene.background=new THREE.Color(BG);
scene.fog=new THREE.Fog(BG,22,55);
const camera=new THREE.PerspectiveCamera(55,1,.1,120);
const hemi=new THREE.HemisphereLight(0x7b8ccf,0x1b1226,1.0);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xaab6ff,.8);sun.position.set(-6,14,8);scene.add(sun);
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
  const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);
}
/* ---------- the war room ---------- */
const wallM=mat(0x1d1b27),metal=mat(0x2c3038),crateM=mat(0x5b4630),crateTop=mat(0x7a6548),rackM=mat(0x22252d),tableM=mat(0x2b2f38);
bx(47,.5,25,mat(0x14111b),-2.8,-.25,0);
bx(41.6,8,.5,wallM,-.2,4,-12.25);bx(.5,8,25,wallM,-20.45,4,0);bx(41.6,8,.5,wallM,-.2,4,12.25);
bx(.6,8,10.5,wallM,20.1,4,-6.75);bx(.6,8,10.5,wallM,20.1,4,6.75);bx(.6,4.4,3,wallM,20.1,5.8,0);
const pinkN=neonMat(0xff2fa8,1.6),cyanN=neonMat(0x19e0ff,1.8),amberN=neonMat(0xffb020,1.6),redN=neonMat(0xff3040,1.8,2);
bx(40,.1,.1,cyanN,0,5.4,-11.93);bx(40,.1,.1,cyanN,0,5.4,11.93);bx(.1,.1,24,amberN,-20.15,5.4,0);bx(.12,.12,24,redN,19.7,5.2,0);
// server racks: tall, so they block his view. Little status lights blink on both long sides
const leds=[[],[],[]];let lk=5;const lr=()=>{lk=(lk*16807)%2147483647;return lk/2147483647;};
function rack(cx,cz,w,d){solid(cx,cz,w,d,3,rackM);bx(w+.08,.1,d+.08,metal,cx,3.05,cz);
  const n=Math.max(1,Math.round(d/.9));for(const s of[-1,1])for(let i=0;i<n;i++)for(let j=0;j<5;j++)if(lr()<.8)leds[lr()*3|0].push([cx+s*(w/2+.02),.55+j*.5,cz-d/2+(i+.5)*d/n+(lr()-.5)*.2,.05,.07,.18+lr()*.4]);}
[[-11,-5.5,1.4,7],[-11,5,1.4,4.4],[-4.6,-6.4,1.4,6],[-4.6,4.3,1.4,2.8],[11.6,-5.6,1.4,6],[11.6,5.6,1.4,6]].forEach(a=>rack(...a));
leds.forEach((L,k)=>{const q=new THREE.InstancedMesh(BOXG,neonMat([0x30ff80,0x19e0ff,0xffb020][k],2,3+k*2),L.length),M=new THREE.Matrix4();L.forEach(([x,y,z,w,h,d],i)=>{M.makeScale(w,h,d).setPosition(x,y,z);q.setMatrixAt(i,M);});q.frustumCulled=false;scene.add(q);});
function crate(cx,cz,w,d,h){solid(cx,cz,w,d,h,crateM);bx(w+.06,.06,d+.06,crateTop,cx,h,cz);}
crate(0,-8.2,2,2,1);crate(16.6,8,1.8,1.8,1);crate(-15.6,-9.6,1.8,1.8,1);crate(-15.2,9.7,1.8,1.8,1);
// gallery along the south wall: climb the crate, look over the whole room
solid(-6.6,10.3,15,1.6,2,mat(0x2b2f38));bx(15,.08,.1,amberN,-6.6,2.04,9.46);bx(15,.05,.05,metal,-6.6,2.9,9.5);for(let i=0;i<6;i++)bx(.05,.9,.05,metal,-14+i*2.96,2.45,9.5);
// the map table (the plans are in here) and the long briefing table
const TABLE={x:4,z:0,w:4.4,d:2.6};
solid(TABLE.x,TABLE.z,TABLE.w,TABLE.d,.95,tableM);bx(4.6,.1,2.8,metal,4,.96,0);bx(4.1,.03,2.3,neonMat(0x0a4258,.6),4,1.02,0);
for(const s of[-1,1]){bx(4.5,.05,.05,cyanN,4,1,s*1.4);bx(.05,.05,2.8,cyanN,4+s*2.28,1,0);}
solid(4,6.4,6,1.5,.9,tableM);bx(6.2,.08,1.7,metal,4,.92,6.4);
{const paper=mat(0xd6d2c4),st=mat(0x39404c);for(let i=0;i<5;i++){bx(.42,.02,.56,paper,1.8+i*1.1,.97,6.2+(i%2)*.4).rotation.y=(i-2)*.2;for(const s of[-1,1]){cyl(.26,.1,.26,st,1.8+i*1.1,.5,6.4+s*1.35);cyl(.05,.5,.05,st,1.8+i*1.1,.25,6.4+s*1.35);}}}
// the city, in light, with a pin in every home
const holo=new THREE.Group();holo.position.set(4,1.05,0);scene.add(holo);
const holoM=new THREE.MeshBasicMaterial({color:0x1fb4e8,transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false}),pinM=new THREE.MeshBasicMaterial({color:0xff3a58,toneMapped:false});
{const n=11*6,q=new THREE.InstancedMesh(BOXG,holoM,n),p=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.045),pinM,n),M=new THREE.Matrix4();let k=0;for(let i=0;i<11;i++)for(let j=0;j<6;j++){const h=.12+lr()*lr()*1.1*(1.2-Math.hypot(i-5,(j-2.5)*1.6)/7),x=(i-5)*.36,z=(j-2.5)*.36;M.makeScale(.26,h,.26).setPosition(x,h/2,z);q.setMatrixAt(k,M);M.makeScale(1,1.4,1).setPosition(x,h+.09,z);p.setMatrixAt(k++,M);}holo.add(q,p);q.frustumCulled=p.frustumCulled=false;}
// fuel barrels
const barrels=[];
[[-.6,-4.6],[8.4,7.6],[15.9,-3],[-13.4,8.2]].forEach(([x,z])=>{
  const s={x0:x-.45,x1:x+.45,z0:z-.45,z1:z+.45,top:1.1};solids.push(s);
  barrels.push({s,x,z,live:true,m:[mesh(new THREE.CylinderGeometry(.45,.45,1.1,10),mat(0x3b4a3a),x,.55,z),mesh(new THREE.CylinderGeometry(.47,.47,.1,10),neonMat(0xffb020,1.2),x,.7,z)]});
});
// wall screens and company posters
function board(w,h,x,y,z,ry,draw,cw=512){const c=document.createElement('canvas');c.width=cw;c.height=Math.round(cw*h/w);draw(c.getContext('2d'),c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.MeshBasicMaterial({map:t});signs.push(m);const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);bx(ry?.06:w+.16,h+.16,ry?w+.16:.06,metal,x-(ry?Math.sin(ry)*.05:0),y,z-(ry?0:Math.sign(-z)*.05));}
const T=(x,t,X,Y,f,c,a='center')=>{x.font=f;x.fillStyle=c;x.textAlign=a;x.fillText(t,X,Y);};
board(9,3.2,4,3.9,-11.9,0,(x,w,h)=>{x.fillStyle='#061019';x.fillRect(0,0,w,h);x.strokeStyle='#12506b';for(let i=0;i<w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();}for(let i=0;i<h;i+=32){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke();}
  let k=9;const r=()=>(k=(k*16807)%2147483647)/2147483647;for(let i=0;i<150;i++){x.fillStyle=r()<.5?'#ff3a58':'#7a2030';x.beginPath();x.arc(20+r()*(w-40),120+r()*(h-150),4,0,7);x.fill();}
  x.fillStyle='rgba(6,16,25,.85)';x.fillRect(0,0,w,96);T(x,'OPERATION BEDTIME',w/2,58,'bold 54px sans-serif','#8fe6ff');T(x,'ONE BEAR. EVERY HOME. 3 DAYS.',w/2,88,'bold 22px sans-serif','#ffb0bd');},1024);
const face=(x,X,Y,s,ear)=>{x.beginPath();x.arc(X,Y,s,0,7);x.fill();for(const m of[-1,1]){x.beginPath();if(ear==='bear')x.arc(X+m*s*.75,Y-s*.75,s*.36,0,7);else{x.moveTo(X+m*s*.2,Y-s*.85);x.lineTo(X+m*s*.95,Y-s*1.75);x.lineTo(X+m*s*.98,Y-s*.2);}x.fill();}};
board(5.4,2.5,-15.6,3.6,-11.9,0,(x,w,h)=>{x.fillStyle='#e9e2d2';x.fillRect(0,0,w,h);T(x,'FUZZ TECH INDUSTRIES',w/2,40,'bold 30px sans-serif','#1f5f9c');T(x,'EMPLOYEES OF THE YEAR',w/2,64,'bold 17px sans-serif','#3a3f4a');
  for(let i=0;i<4;i++){const X=68+i*125;x.fillStyle='#b9c4cc';x.fillRect(X-46,78,92,104);x.fillStyle=i===2?'#8c98a5':'#7a5238';face(x,X,138,28,i===2?'fox':'bear');x.fillStyle='#3a3f4a';x.fillRect(X-40,166,80,16);if(i===2){x.fillStyle='#14151a';x.fillRect(X-50,118,100,24);T(x,'REMOVED',X,136,'bold 18px sans-serif','#ff5a6a');}T(x,['2096','2097','2098','2099'][i],X,206,'bold 17px sans-serif','#3a3f4a');}});
board(2.7,3.4,-20.1,3.2,6,E,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=x.strokeStyle='#5cc0ff';wireBear(x,w/2,236,165,2.6);x.globalCompositeOperation='destination-over';x.fillStyle='#04101f';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';T(x,'WE HOLD YOU CLOSE',w/2,478,'bold 42px sans-serif','#cfeaff');T(x,'FUZZ TECH',w/2,562,'bold 70px sans-serif','#5cc0ff');T(x,'INDUSTRIES',w/2,622,'bold 56px sans-serif','#5cc0ff');});
board(2.6,1.7,-1.5,2.9,-11.9,0,(x,w,h)=>{x.fillStyle='#d9b233';x.fillRect(0,0,w,h);x.fillStyle='#14151a';x.fillRect(14,14,w-28,74);T(x,'NOTICE',w/2,72,'bold 58px sans-serif','#d9b233');T(x,'UNATTENDED BEARS',w/2,160,'bold 44px sans-serif','#14151a');T(x,'WILL HUG',w/2,215,'bold 44px sans-serif','#14151a');T(x,'EACH OTHER',w/2,270,'bold 44px sans-serif','#14151a');});
sign('BREAKER','#ffe45e',3,.8,15.4,4.3,-11.9,0);sign('EXIT \u25B6','#30ff80',2.6,.65,19.7,4.5,0,-Math.PI/2);
// door
const door=new THREE.Group();scene.add(door);
bx(.3,3.6,3,mat(0x464c58),0,1.8,0,door);bx(.34,.14,2.2,mat(0x181b22),0,2.6,0,door);
const lockM=new THREE.MeshBasicMaterial({color:0xff2040});bx(.4,.3,.3,lockM,-.05,1.7,1.1,door);
door.position.set(DOORX,0,0);
bx(.5,.18,3.6,cyanN,19.75,3.7,0);bx(.5,3.7,.18,cyanN,19.75,1.85,-1.7);bx(.5,3.7,.18,cyanN,19.75,1.85,1.7);
const beyond=bx(.1,3.6,3,new THREE.MeshBasicMaterial({color:0x30ff80}),21.6,1.8,0);
const PANEL={x:15.4,z:-11.7,y:1.6};
const panel=new THREE.Group();panel.position.set(PANEL.x,PANEL.y,PANEL.z);scene.add(panel);
bx(1.5,1.9,.25,mat(0x555a66),0,0,0,panel);bx(1.1,1.4,.05,mat(0x22252d),0,0,.14,panel);
bx(.14,.6,.1,mat(0xcc2222),.2,.1,.2,panel);
const pLed=new THREE.MeshBasicMaterial({color:0x30ff60});bx(.2,.2,.1,pLed,-.3,.55,.2,panel);
bx(.1,.1,.02,mat(0xd8b400),0,-.7,.18,panel);
bx(2.4,.04,1.2,mat(0xd8b400),PANEL.x,.03,-11.1);
const beamG=new THREE.CylinderGeometry(.95,.6,6,24,1,true);{const q=beamG.attributes.position,a=[];for(let i=0;i<q.count;i++)a.push(1,1,1,q.getY(i)>0?0:1);beamG.setAttribute('color',new THREE.Float32BufferAttribute(a,4));}
const beacon=mesh(beamG,new THREE.MeshBasicMaterial({color:0xffc84a,vertexColors:true,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),PANEL.x,3.5,-10.4);
// everything that never moves is glued together, one piece per material, so the phone has far less to draw
{const by=new Map();for(const m of[...scene.children])if(m.isMesh&&!m.isInstancedMesh&&m.geometry.index&&!m.material.transparent&&m!==beacon&&m!==beyond&&!barrels.some(b=>b.m.includes(m))&&m.position.y>=.08){const l=by.get(m.material);l?l.push(m):by.set(m.material,[m]);}
  for(const[mt,L]of by){if(L.length<2)continue;const P=[],Q=[],V=[],I=[];let n=0;for(const m of L){m.updateMatrix();const g=m.geometry.clone().applyMatrix4(m.matrix),a=g.attributes;P.push(...a.position.array);Q.push(...a.normal.array);V.push(...a.uv.array);for(const i of g.index.array)I.push(i+n);n+=a.position.count;scene.remove(m);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));g.setIndex(I);const o=new THREE.Mesh(g,mt);o.userData.merged=true;scene.add(o);}}

// Volt's rifle, waiting in an open case by the way in
const CASE={x:-15.4,z:5.2};
solid(CASE.x,CASE.z,1.7,.8,.5,mat(0x20242e));{const l=bx(1.7,.06,.8,mat(0x20242e),CASE.x,.82,CASE.z+.55);l.rotation.x=-1.25;bx(1.5,.02,.6,neonMat(0x19e0ff,1.3),CASE.x,.52,CASE.z);}
function makeRifle(){const g=new THREE.Group(),a=mat(0x272c36),b=mat(0x59636f),c=neonMat(0x35d6ff,2.2);
  bx(.075,.11,.5,a,0,0,0,g);bx(.05,.05,.52,b,0,.02,.48,g);bx(.09,.09,.1,a,0,.02,.74,g);bx(.06,.15,.24,a,0,-.05,-.33,g);bx(.05,.16,.08,a,0,-.12,-.1,g).rotation.x=.3;bx(.05,.17,.1,b,0,-.13,.1,g);
  const q=mesh(CYL,a,0,.125,.03,g);q.scale.set(.042,.3,.042);q.rotation.x=Math.PI/2;const l=mesh(CYL,c,0,.125,.185,g);l.scale.set(.034,.012,.034);l.rotation.x=Math.PI/2;bx(.082,.016,.34,c,0,.04,.02,g);return g;}
const caseRifle=makeRifle();caseRifle.position.set(CASE.x,.78,CASE.z);caseRifle.rotation.set(0,Math.PI/2,0);caseRifle.scale.setScalar(1.25);scene.add(caseRifle);
const spare=new THREE.Group();spare.position.set(-.2,2.7,10.3);scene.add(spare);bx(.3,.3,.07,mat(0x1d2a38),0,0,0,spare);bx(.2,.2,.09,neonMat(0x35d6ff,2.4,5),0,0,0,spare);
const pick=new THREE.Group();scene.add(pick);
/* ---------- fox ---------- */
const russet=mat(0xc8531c),cream=mat(0xf2dcb8),dark=mat(0x1c1a20),vestM=mat(0x2f3d2c),olive=mat(0x4a5a3a);
const gogM=new THREE.MeshLambertMaterial({color:0x103038,emissive:0x19e0ff,emissiveIntensity:1.6});
const foxG=new THREE.Group();scene.add(foxG);
const body=new THREE.Group();foxG.add(body);
bx(.5,.52,.36,russet,0,.66,0,body);
bx(.58,.4,.42,vestM,0,.7,0,body);bx(.16,.14,.1,olive,-.15,.56,.24,body);bx(.16,.14,.1,olive,.15,.56,.24,body);
bx(.08,.4,.44,neonMat(0x19e0ff,1.2),.2,.7,0,body);
const head=new THREE.Group();head.position.set(0,1.1,.02);body.add(head);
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
const shadowM=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.45,depthWrite:false});
const SHG=new THREE.CircleGeometry(.5,14);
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
  const g={y:1,i,def,boss:!!def.boss,root:gg,parts:{root:gg,head:bHead,armL:bArmL,armR:bArmR,legL:bLegL,legR:bLegR,eyeM,bend:motion.bend},motion,cone,edge,coneF,coneS,edgeF,edgeS,coneM,edgeM,spEx,spQ,spZ,stars,sh,chipG,chipM,cnt,cc,ct,eyeM};
  resetBear(g);return g;}
function resetBear(g){const p=g.def.round[0];Object.assign(g,{x:p[0],z:p[1],h:p[2]||0,vx:0,vz:0,wp:0,pause:p[3]||.8,look:p[2]??null,state:'patrol',prev:'patrol',timer:0,meter:0,t:g.i*1.7,phase:'',tx:0,tz:0,anim:0,downT:0,scan:0,hv:0,sp:0,koT:9,calm:0,lost:0,hunt:false,woke:false,chip:0,beep:0,mate:null,way:null,pathT:0,pathTo:'',shown:-1});g.motion.reset();g.root.visible=g.sh.visible=true;}
const MO=initMotion({foxG,fox:{body,head,armL,armR,legL,legR,tail},gg:new THREE.Group(),bear:{}});
const bears=SQUAD.map(makeBear);
const gone=g=>g.state==='out',busy=g=>g.state==='turn'||g.state==='clinch'||g.state==='out';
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
  const {x,y,z}=n.p,big=n.big||1,near=clamp(1.25-Math.hypot(fox.x-x,fox.z-z)/20,.35,1);boomL.position.set(x,y+1.2,z);boomL.intensity=300*big;
  shake=Math.min(1.15,Math.max(shake,.95*near*big));kick=Math.max(kick,near);
  const again=shock.t<.45;Object.assign(shock,{x,y:y+.6,z,t:0,flash:again?0:.22*near});if(!again)stopT=.07;
  BOOM.boom(x,y,z,big,n.big?[0x8a2f1c,0x5a2014,0xd8b400,0x39393f]:undefined);
  sfx('boom',near);if(navigator.vibrate)try{navigator.vibrate([90,40,60]);}catch(_){}
  for(const b of barrels)if(b.live&&Math.hypot(b.x-x,b.z-z)<3.4&&!segHit(x,z,b.x,b.z)){b.live=false;booms.push({b,t:.08+Math.random()*.08});}
  for(const g of bears){if(busy(g)||g.state==='ko'||segHit(x,z,g.x,g.z))continue;const d=Math.hypot(g.x-x,g.z-z);if(d<R_KO)knock(g);else if(d<R_FLEE)scare(g,x,z);}
  noise(x,z,14,true);
  if(Math.hypot(fox.x-x,fox.z-z)<2.4&&Math.abs(fox.y-y)<2.5&&!segHit(x,z,fox.x,fox.z)){toast('Ouch! Too close!');hurtFox(x,z,'blast');}
}
const booms=[];
function updBooms(dt){for(let i=booms.length-1;i>=0;i--){const q=booms[i];if((q.t-=dt)>0)continue;booms.splice(i,1);const b=q.b,k=solids.indexOf(b.s);if(k>=0)solids.splice(k,1);for(const m of b.m)m.visible=false;stats.barrels=(stats.barrels||0)+1;explode({p:{x:b.x,y:.4,z:b.z},big:1.25});}}
function updFx(dt){
  BOOM.update(dt);shock.t+=dt;kick*=Math.exp(-7*dt);
  boomL.intensity=boomL.intensity<2?0:boomL.intensity*Math.exp(-6*dt);
}
/* ---------- the bear's glitchy voice box ---------- */
const LINES={patrol:['I LOVE YOU! ...SCANNING.','HUGS ARE MANDATORY.','WHO WANTS A STORY?','BATTERIES INCLUDED. MERCY SOLD SEPARATELY.','SQUEEZE MY PAW. I DARE YOU.'],
  alert:['HUG DETECTED!','NEW BEST FRIEND!','COME HERE, BUDDY!','CUDDLE PROTOCOL!'],sleep:['nap... ti... me...'],wake:['WHO UNPLUGGED ME?!'],check:["NOT MAD. JUST REWIRED."],
  flee:['NOT THE STUFFING!'],ko:['hug... error... 404...'],return:['LET THERE BE LIGHT!'],search:['WHO THREW THAT?!','READY OR NOT, HERE I COME.','SOMEBODY NEEDS A HUG.'],card:['THAT IS MY CARD, BUDDY.','CARD THIEF! HUG THIEF!'],home:['AWW. HE LEFT.','COME BACK, BUDDY...','HUG... POSTPONED.'],turn:['BUDDY! COME HERE!','I LOVE YOU, SOLDIER!','GROUP HUG. NOW.'],lonely:['SOMEBODY? ANYBODY?','I WILL HUG MYSELF.'],alarm:['WHO TOOK THE BEDTIME PLANS?!'],boss:['EVERY HOME. EVERY BED.','THREE DAYS TO BEDTIME.','THE MAP DOES NOT LIE. IT HUGS.'],caught:['GOTCHA! BEST HUG EVER!','HUG DELIVERED.']};
const sayC=document.createElement('canvas');sayC.width=640;sayC.height=112;const sayT=new THREE.CanvasTexture(sayC);sayT.colorSpace=THREE.SRGBColorSpace;
const sayS=new THREE.Sprite(new THREE.SpriteMaterial({map:sayT,transparent:true,depthTest:false,toneMapped:false}));sayS.visible=false;sayS.renderOrder=10;scene.add(sayS);
let sayFor=0,sayNext=4,sayLast='';
let sayer=null;
function say(g,k,len=2.4){sayer=g;const L=LINES[k];if(!L)return;let t=L[Math.random()*L.length|0];if(t===sayLast&&L.length>1)t=L[(L.indexOf(t)+1)%L.length];sayLast=t;
  const x=sayC.getContext('2d');x.clearRect(0,0,640,112);let f=34;do{x.font='bold '+f+'px ui-monospace,Menlo,monospace';f-=2;}while(x.measureText(t).width>590);
  const w=x.measureText(t).width+44,l=320-w/2;x.fillStyle='rgba(8,9,20,.88)';x.strokeStyle='#ff5a4a';x.lineWidth=4;x.fillRect(l,14,w,66);x.strokeRect(l,14,w,66);x.beginPath();x.moveTo(306,80);x.lineTo(320,104);x.lineTo(334,80);x.fillStyle='#ff5a4a';x.fill();
  x.fillStyle='#ffe9df';x.textAlign='center';x.textBaseline='middle';x.fillText(t,320,49);sayT.needsUpdate=true;sayFor=len;sfx('talk');}
function talk(g){const st=g.state;if(st===g.said)return;g.said=st;const k=st==='hug'?'caught':st==='clinch'?'':st;if(LINES[k]&&k!=='patrol'&&(sayFor<.6||sayer===g||st==='alert'||st==='turn'))say(g,k);}
function updSay(dt){
  if((sayNext-=dt)<0){sayNext=6+Math.random()*6;const L=bears.filter(g=>g.state==='patrol'&&Math.hypot(fox.x-g.x,fox.z-g.z)<22);if(L.length&&sayFor<=0){const g=L[Math.random()*L.length|0];say(g,g.boss?'boss':'patrol',3);}}
  sayFor-=dt;const g=sayer;sayS.visible=sayFor>0&&g&&!gone(g)&&camera.position.distanceTo(g)>4.5;if(!sayS.visible)return;
  const k=clamp(camera.position.distanceTo(g)*.34,3.2,7.5)*(innerWidth<innerHeight?.9:1.15)*(1-.45*aimK);sayS.scale.set(k,k*.175,1);sayS.position.set(g.x,(g.state==='ko'?1.9:g.state==='sleep'?2.7:3.3)+(g.chip>0?.5:0)+k*.05,g.z);}

/* ---------- state ---------- */
const fox={x:START.x,y:0,z:START.z,vx:0,vy:0,vz:0,ry:Math.PI/2,grounded:true,coyote:0,anim:0,squash:0,inv:0,cd:0,arm:0,hp:3};
let ammo=2,chips=0,hasRifle=false,copy=0,copying=false,plans=false,state='play',power=true,powerT=0,shake=0,doorOpen=0,doorOpening=false,doorSnd=0,jumpBuf=0,gameT=0,stats={},objKey='',paused=false,pendingReset=false,losses=0,popped=0;
let camYaw=Math.PI/2,inX=0,inY=0,throwReq=false,interactReq=false,aiming=false,aimK=0,aimP=.12,lock=null,rifleCd=0,recoil=0;
// ---- camera: drag anywhere on the picture to look around. On its own it only turns gently with you when you run sideways ----
// The stick is always relative to what is on screen. Arm length eases (quick in, slow out) and jumps do not bob the view.
const CAM={dist:7.6,pitch:.5,pMin:.16,pMax:1.05,turn:1.0,hold:1.4};
let camPitch=CAM.pitch,camArm=1,camHold=0,camGY=0,lookId=null,lookX=0,lookY=0;const camLead=[0,0];
const camAnchor=new THREE.Vector3(),camLook=new THREE.Vector3(),dbg={camMin:[1e9,1e9,1e9],camMax:[-1e9,-1e9,-1e9]};
let lastHit='';
function hurtFox(ax,az,why='bear'){
  if(fox.inv>0||state!=='play')return;
  fox.hp--;fox.inv=1.8;sfx(why==='blast'?'hurt':'zap');lastHit=why;if(why!=='x')stats.hits=(stats.hits||0)+1;
  const dx=fox.x-ax,dz=fox.z-az,d=Math.hypot(dx,dz)||1;fox.vx=dx/d*11;fox.vz=dz/d*11;fox.vy=5;fox.grounded=false;
  $('dmg').style.opacity=1;setTimeout(()=>$('dmg').style.opacity=0,120);shake=.5;drawHP();
  endAim(false);
  if(fox.hp<=0){pendingReset=true;losses++;}
}
function drawHP(){document.body.classList.toggle('low',fox.hp===1);$('hp').innerHTML=[0,1,2].map(i=>'<div class="pip'+(i<fox.hp?'':' off')+'"></div>').join('');}
function drawAmmo(){$('ammo').innerHTML='\uD83C\uDF4D \u00D7 '+ammo+(hasRifle?'<span style="color:#7fdcff;margin-left:14px">\u25C8 \u00D7 '+chips+'</span>':'');$('bChip').style.display=hasRifle?'flex':'none';$('bChip').style.opacity=chips?1:.45;}
let toastT=0;
function toast(s){const t=$('toast');t.textContent=s;t.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>t.style.opacity=0,1900);}
function setObj(k,a,b){if(k===objKey)return;objKey=k;$('obj').innerHTML=a+(b?'<small>'+b+'</small>':'');}
const left=()=>bears.filter(g=>!gone(g)).length;
function updObjective(){
  const hug=bears.some(g=>g.state==='hug'),ch=bears.some(g=>g.state==='chase'),c=bears.find(g=>g.chip>0&&!gone(g));
  if(hug)setObj('hug','HUGGED!','');
  else if(plans&&doorOpening&&doorOpen<.5)setObj('slow','The door is slow \u2014 keep moving!',left()?'They\u2019re coming':'');
  else if(plans)setObj('run'+(left()?1:0),left()?'RUN! Get to the exit':'Room clear. Walk out the exit',left()?'The whole squad is awake. The breaker still puts them down':'');
  else if(ch)setObj('chase','RUN! He wants a hug','Get out of sight, or climb up high');
  else if(aiming)setObj(lock?'lock':'aim',lock?'Let go to fire':'Drag to aim at a bear',lock?'':'Let go with no target and you keep the chip');
  else if(copying)setObj('c'+(copy*20|0),'Copying the plans \u2014 '+(copy*100|0)+'%',power?(nearTable()?'Stay by the table':'Go back to the table'):'The table is dead. Turn the power back on');
  else if(c)setObj('chip'+Math.ceil(c.chip),'Chip goes off in '+Math.ceil(c.chip)+'s','He hugs whoever is nearest');
  else if(!hasRifle)setObj('rifle','Pick up Volt\u2019s rifle','In the open case by the wall');
  else if(!power)setObj('dark','The squad is asleep, not for long','The map table is dead without power');
  else setObj('plans'+(chips?1:0),'Get the plans off the map table',chips?'Hold CHIP, drag to aim, let go to fire':'Sneak round behind them');
}
function reset(){
  Object.assign(fox,{x:START.x,y:0,z:START.z,vx:0,vy:0,vz:0,ry:Math.PI/2,inv:0,cd:0,hp:3,grounded:true});endAim(false);
  MO.reset();for(const g of bears){resetBear(g);g.said='patrol';}
  for(const n of nades)scene.remove(n.g,n.s);nades.length=0;
  BOOM.clear();shock.t=9;stopT=kick=0;boomL.intensity=0;for(const p of parts){p.life=0;p.m.visible=false;}
  booms.length=0;for(const b of barrels){b.live=true;for(const m of b.m)m.visible=true;if(!solids.includes(b.s))solids.push(b.s);}
  slowT=0;sayFor=0;sayNext=2.5;sayS.visible=false;endCall();endChat();
  ammo=2;chips=0;hasRifle=false;caseRifle.visible=true;spare.visible=true;copy=0;copying=plans=false;popped=0;power=true;powerT=0;doorOpen=0;doorOpening=false;gameT=0;objKey='';stats={thrown:0,shots:0,hits:0};
  pendingReset=false;state='play';$('ov').style.display='none';shake=0;aimK=0;recoil=0;
  camYaw=Math.PI/2;camPitch=CAM.pitch;camArm=1;camHold=0;camGY=0;camLead[0]=camLead[1]=0;camAnchor.set(fox.x,fox.y,fox.z);camLook.set(fox.x+2,1,fox.z);
  drawHP();drawAmmo();updObjective();
}
function win(){
  state='win';endAim(false);endChat();clearInput();$('ovBtn').textContent='PLAY AGAIN';call(['e1','e2','e3'],()=>{$('ov').style.display='flex';sfx('win');});
  $('ovT').textContent='CHAPTER 2 COMPLETE';$('ovT').style.color='#8ff3ff';const all=popped===bears.length,ok=fox.hp===3,n=1+all+ok;let best=0;
  try{best=+localStorage.getItem('foxBest_ch2')||0;if(!best||gameT<best)localStorage.setItem('foxBest_ch2',gameT.toFixed(2));}catch(_){}
  $('ovS').innerHTML=[0,1,2].map(i=>'<span class="'+(i<n?'':'no')+'" style="animation-delay:'+(.15+i*.22)+'s">'+(i<n?'\u2605':'\u2606')+'</span>').join('');
  $('ovA').textContent='THE WAR ROOM \u00B7 '+gameT.toFixed(1)+'s'+(!best||gameT<best?' \u00B7 NEW BEST':' \u00B7 best '+best.toFixed(1)+'s');
  $('ovB').innerHTML=[[1,'Got the plans','done'],[all,'Popped the whole squad',popped+' / '+bears.length],[ok,'No damage',ok?'done':(3-fox.hp)+' hit'+(fox.hp===2?'':'s')]].map(([y,a,b])=>'<span class="r'+(y?' y':'')+'"><span><b>\u2605</b>'+a+'</span><span>'+b+'</span></span>').join('');
}
$('ovBtn').addEventListener('click',()=>{if(paused){resume();return;}reset();});
function drawMute(){$('ovMute').textContent=isMuted()?'SOUND: OFF':'SOUND: ON';$('ovMus').textContent=musicOff()?'MUSIC: OFF':'MUSIC: ON';$('ovMus').style.display=isMuted()?'none':'';}drawMute();
$('ovMus').addEventListener('click',()=>{setMusicOff(!musicOff());drawMute();});
$('ovMute').addEventListener('click',()=>{setMuted(!isMuted());drawMute();});
$('ovBtn2').addEventListener('click',()=>{resume();reset();});

/* ---------- physics helpers ---------- */
function blocked(x,z,y){for(const s of solids)if(x+FR>s.x0&&x-FR<s.x1&&z+FR>s.z0&&z-FR<s.z1&&y<s.top-.12)return true;return false;}
function floorAt(x,z,y){let b=0;for(const s of solids)if(x+FR>s.x0&&x-FR<s.x1&&z+FR>s.z0&&z-FR<s.z1&&s.top<=y+.13&&s.top>b)b=s.top;return b;}
// safety net: if the fox ever overlaps a solid (shoved by the bear, odd landings), slide him out the nearest side
function unstick(){for(const s of solids){if(fox.y>=s.top-.12)continue;const a=fox.x+FR-s.x0,b=s.x1-fox.x+FR,c=fox.z+FR-s.z0,d=s.z1-fox.z+FR,m=Math.min(a,b,c,d);if(m<=0)continue;
  if(m===a)fox.x=s.x0-FR-.001;else if(m===b)fox.x=s.x1+FR+.001;else if(m===c)fox.z=s.z0-FR-.001;else fox.z=s.z1+FR+.001;}}
function segHit(ax,az,bx_,bz){for(const s of solids){if(s.top<1.3)continue;let t0=0,t1=1;const dx=bx_-ax,dz=bz-az;
  for(const [p,q,lo,hi] of [[ax,dx,s.x0,s.x1],[az,dz,s.z0,s.z1]]){if(Math.abs(q)<1e-9){if(p<lo||p>hi){t0=2;break;}}else{let a=(lo-p)/q,b=(hi-p)/q;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);}}
  if(t0<=t1&&t0<=1)return true;}return false;}
function rayDist(x,z,a,L){const dx=Math.sin(a)*L,dz=Math.cos(a)*L;let best=1;for(const s of solids){if(s.top<1.3)continue;let t0=0,t1=1;
  for(const [p,q,lo,hi] of [[x,dx,s.x0,s.x1],[z,dz,s.z0,s.z1]]){if(Math.abs(q)<1e-9){if(p<lo||p>hi)t0=2;}else{let a_=(lo-p)/q,b_=(hi-p)/q;if(a_>b_)[a_,b_]=[b_,a_];t0=Math.max(t0,a_);t1=Math.min(t1,b_);}}
  if(t0<=t1&&t0<best)best=t0;}return best*L;}
const coneOf=()=>power?CONE_FULL:CONE_SHORT;
function shapeCone(g){const C=coneOf(),p=g.cone.geometry.attributes.position,n=p.count-2,k=1/g.root.scale.x;for(let i=0;i<=n;i++){const a=-C.half+2*C.half*i/n,d=rayDist(g.x,g.z,g.h+a,C.L)*k;p.setXYZ(i+1,Math.sin(a)*d,0,Math.cos(a)*d);}p.needsUpdate=true;}
function sees(g){const C=coneOf(),dx=fox.x-g.x,dz=fox.z-g.z,d=Math.hypot(dx,dz);if(d>C.L||fox.y>2.5)return false;if(d<.5)return true;
  return (dx*Math.sin(g.h)+dz*Math.cos(g.h))/d>=Math.cos(C.half)&&!segHit(g.x,g.z,fox.x,fox.z);}
// camera ray: shorten the camera arm so it never ends up inside the room shell or any solid
function camClip(o,d){let t=1;
  for(const ax of ['x','y','z']){const lo=ax==='x'?ROOM.x0:ax==='y'?ROOM.y0:ROOM.z0,hi=ax==='x'?ROOM.x1:ax==='y'?ROOM.y1:ROOM.z1;
    if(d[ax]>1e-6)t=Math.min(t,(hi-o[ax])/d[ax]);else if(d[ax]<-1e-6)t=Math.min(t,(lo-o[ax])/d[ax]);}
  for(const s of solids){if(s.top<1.5)continue;const m=.35;let t0=0,t1=1;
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
['gesturestart','gesturechange','dblclick','contextmenu'].forEach(n=>document.addEventListener(n,e=>e.preventDefault()));
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.toLowerCase();if(calling()){if(k===' '||k==='enter'||k==='escape'){e.preventDefault();endCall();}return;}keys[k]=true;
  if(k===' '||k.startsWith('arrow'))e.preventDefault();
  if(k===' '||k==='enter'){if($('ov').classList.contains('title')){resume();return;}}if(k===' ')jumpBuf=.14;if(k==='f')throwReq=true;if(k==='e')interactReq=true;if(k==='c')startAim();if(k==='r'){if(paused)resume();reset();}if(k==='p'||k==='escape')paused?resume():pause();});
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='c')endAim(true);keys[e.key.toLowerCase()]=false;});
function pause(){if(state!=='play'||paused)return;paused=true;$('ovT').textContent='PAUSED';$('ovT').style.color='#e8f6ff';$('ovA').textContent='';$('ovB').textContent=fpsN?Math.round(fpsN)+' fps'+(vis?' \u00B7 quality '+(4-vis.level)+'/4':''):'';$('ovBtn').textContent='RESUME';$('ovBtn2').style.display='block';$('ovS').textContent='';$('ov').style.display='flex';setPlaying(false);clearInput();endAim(false);}
function clearInput(){sv=[0,0];stickId=null;knob.style.transform='';throwReq=interactReq=false;endAim(false);jumpBuf=0;for(const k in keys)keys[k]=false;}
function resume(){paused=false;$('ov').classList.remove('title');setPlaying(true);clearInput();$('ovBtn2').style.display='none';$('ovBtn').textContent='RESTART';$('ov').style.display='none';last=performance.now();}
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();endCall();}});
addEventListener('pagehide',pause);addEventListener('blur',()=>clearInput());
function camBasis(){return [Math.sin(camYaw),Math.cos(camYaw)];}
canvas.addEventListener('pointerdown',e=>{if(lookId!==null)return;e.preventDefault();lookId=e.pointerId;lookX=e.clientX;lookY=e.clientY;try{canvas.setPointerCapture(e.pointerId);}catch(_){}});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==lookId)return;look(e.clientX-lookX,e.clientY-lookY);lookX=e.clientX;lookY=e.clientY;});
function look(dx,dy){const k=2.6/Math.min(innerWidth,innerHeight)*(aiming?(lock?.3:.55):1);camYaw-=dx*k;if(aiming)aimP=clamp(aimP+dy*k*.5,-.05,.45);else camPitch=clamp(camPitch+dy*k*.6,CAM.pMin,CAM.pMax);camHold=CAM.hold;}
{const up=e=>{if(e.pointerId===lookId)lookId=null;};for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,up);}
function updCam(dt){
  camHold=lookId!==null?CAM.hold:Math.max(0,camHold-dt);const sp=Math.hypot(fox.vx,fox.vz);
  if(camHold<=0&&!aiming)camYaw-=inX*Math.abs(inX)*CAM.turn*Math.min(1,sp/RUN)*dt;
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
function aimAt(fx_,fz_){let best=null,bd=16;for(const g of bears){if(g.state==='ko'||g.state==='hug'||busy(g))continue;const dx=g.x-fox.x,dz=g.z-fox.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*fx_+dz*fz_)/(d||1)>.4){bd=d;best=g;}}return best;}
const aimM=new THREE.MeshBasicMaterial({color:0xffb040,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}),aimG=new THREE.Group();scene.add(aimG);
for(let i=0;i<4;i++){const q=new THREE.Mesh(new THREE.RingGeometry(.78,.9,10,1,i*Math.PI/2+.3,Math.PI/2-.6),aimM);q.rotation.x=-Math.PI/2;q.layers.set(1);aimG.add(q);}
function updAim(t){const k=state==='play'&&!paused&&!aiming&&ammo>0?aimAt(Math.sin(fox.ry),Math.cos(fox.ry)):null;aimG.visible=!!k;if(!k)return;
  aimG.position.set(k.x,.09,k.z);aimG.rotation.y=t*1.4;aimG.scale.setScalar(1.05+Math.sin(t*5)*.06);aimM.opacity=fox.cd>0?.25:.8;}
const held=()=>bears.some(g=>g.state==='hug');
function throwGrenade(){
  if(state!=='play'||paused||aiming||held())return;
  if(ammo<=0){toast('Out of grenades!');return;}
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
for(const m of[beam,dot,tracer]){m.layers.set(1);m.frustumCulled=false;m.visible=false;scene.add(m);}let traceT=0;
const foxRifle=makeRifle(),muzzle=new THREE.Vector3(),aimTo=new THREE.Vector3();foxG.add(foxRifle);
function startAim(){if(state!=='play'||paused||!hasRifle||aiming||held())return;if(chips<=0){toast('No chips left');sfx('deny');return;}if(rifleCd>0)return;aiming=true;lock=null;aimP=fox.y>1.5?.2:.1;document.body.classList.add('aim');}
function endAim(fire){if(!aiming)return;aiming=false;document.body.classList.remove('aim');const g=lock;lock=null;if(!fire)return;if(g)shoot(g);else toast('No target. Chip saved');}
// the beam sticks to a bear when it is close to him, so a thumb is good enough
function findLock(){let best=null,ba=1;for(const g of bears){if(g.chip>0||busy(g))continue;const dx=g.x-fox.x,dz=g.z-fox.z,d=Math.hypot(dx,dz);if(d>27||segHit(fox.x,fox.z,g.x,g.z))continue;
  const a=Math.abs(angDiff(camYaw,Math.atan2(dx,dz))),m=Math.max(.075,Math.atan(.75/d))*(g===lock?1.35:1);if(a<m&&a/m<ba){ba=a/m;best=g;}}return best;}
function shoot(g){chips--;stats.shots++;rifleCd=.6;recoil=1;kick=Math.max(kick,.25);drawAmmo();sfx('chip');g.chip=CHIP_TIME;g.beep=0;g.shown=-1;
  aimTo.set(g.x,1.5,g.z);line(tracer,muzzle,aimTo,.05);traceT=.16;for(let i=0;i<10;i++)emit('elec',g.x,1.6,g.z,(Math.random()-.5)*4,Math.random()*3,(Math.random()-.5)*4,.35,.08,7);
  toast('Chip\u2019s in. He has no idea');}
function line(m,a,b,w){m.visible=true;m.position.lerpVectors(a,b,.5);m.lookAt(b);m.scale.set(w,w,a.distanceTo(b));}
function updRifle(dt){rifleCd=Math.max(0,rifleCd-dt);recoil*=Math.exp(-9*dt);
  if(aiming){if(held())endAim(false);else{const n=findLock();if(n&&n!==lock)sfx('beep');lock=n;fox.ry+=angDiff(fox.ry,camYaw)*Math.min(1,18*dt);}}
  aimK+=((aiming?1:0)-aimK)*(1-Math.exp(-(aiming?11:8)*dt));if((traceT-=dt)<=0)tracer.visible=false;
  if(!hasRifle&&Math.hypot(fox.x-CASE.x,fox.z-CASE.z)<1.9){hasRifle=true;chips=CHIPS;caseRifle.visible=false;drawAmmo();sfx('pick');chat('i1','i2');}
  if(spare.visible&&hasRifle&&Math.hypot(fox.x-spare.position.x,fox.z-spare.position.z)<1.1&&fox.y>1.4){spare.visible=false;chips++;drawAmmo();sfx('pick');toast('+1 chip');}}

/* ---------- power, plans, door ---------- */
function nearBreaker(){return Math.hypot(fox.x-PANEL.x,fox.z-PANEL.z)<2.5&&fox.y<2.5;}
function nearDoor(){return Math.abs(fox.x-DOORX)<3.6&&Math.abs(fox.z)<2.8;}
function nearTable(){return Math.abs(fox.x-TABLE.x)<TABLE.w/2+1.5&&Math.abs(fox.z-TABLE.z)<TABLE.d/2+1.5;}
function zapPanel(){for(let i=0;i<18;i++)emit('elec',PANEL.x+(Math.random()-.5),PANEL.y,PANEL.z+.4,(Math.random()-.5)*4,Math.random()*3,Math.random()*3,.5,.12,9);shake=.3;}
function cutPower(){power=false;powerT=0;sfx('down');toast('POWER CUT');zapPanel();
  let k=0;for(const g of [...bears].sort((a,b)=>Math.hypot(a.x-PANEL.x,a.z-PANEL.z)-Math.hypot(b.x-PANEL.x,b.z-PANEL.z)).reverse()){if(g.state==='ko'||busy(g))continue;g.state='sleep';g.timer=SLEEPS[k++];g.meter=0;g.woke=false;g.vx=g.vz=0;}}
function restorePower(){power=true;sfx('up');toast('POWER RESTORED');zapPanel();for(const g of bears)if(g.state==='sleep'){g.state='wake';g.timer=WAKE+g.i*.3;}}
function interact(){
  if(state!=='play'||paused||held())return;
  if(nearBreaker()){power?cutPower():restorePower();return;}
  if(nearTable()&&!plans){if(!power){toast('No power');sfx('deny');}else if(!copying){copying=true;sfx('fuse');}return;}
  if(nearDoor()&&doorOpen<=0&&!doorOpening){if(plans){doorOpening=true;sfx('door');doorSnd=.8;toast('DOOR OPENING');}else{toast('Not without the plans');sfx('deny');}}
}
function gotPlans(){plans=true;copying=false;sfx('alarm');chat('got');shake=.3;let k=0;const near=[...bears].sort((a,b)=>Math.hypot(a.x-fox.x,a.z-fox.z)-Math.hypot(b.x-fox.x,b.z-fox.z));
  for(const g of near){if(busy(g)||g.state==='hug')continue;g.hunt=true;const t=1.2+k++*.7;if(g.state==='ko'||g.state==='sleep'){g.state='wake';g.timer=t+.6;g.downT=0;g.woke=true;}else if(g.state!=='chase'){g.state='alert';g.timer=t;g.prev='chase';g.vx=g.vz=0;}}
  const b=near.find(g=>g.boss&&!gone(g))||near.find(g=>!gone(g));if(b){b.said=b.state;say(b,'alarm',3);}}

/* ---------- the squad's jobs ---------- */
function knock(g){BOOM.fluff(g.x,1.2,g.z);g.koT=0;g.state='ko';g.vx=g.vz=0;g.downT=KO_TIME;g.woke=false;slowT=.45;sfx('ko');toast('Down! He\u2019ll reboot');}
function scare(g,x,z){const dx=g.x-x,dz=g.z-z,d=Math.hypot(dx,dz)||1;g.state='flee';g.phase='run';g.timer=1.1;g.vx=g.vz=0;g.way=null;g.tx=clamp(g.x+dx/d*6,-18.5,18);g.tz=clamp(g.z+dz/d*6,-10.4,10.4);}
// a noise: anyone close enough walks over to look. A blast also wakes sleepers nearby
function noise(x,z,r,loud){for(const g of bears){const d=Math.hypot(g.x-x,g.z-z);if(d>r)continue;
  if(loud&&g.state==='sleep'&&d<8){g.state='wake';g.timer=WAKE;continue;}
  if(g.state==='patrol'||g.state==='home'||g.state==='search'&&!g.hunt){g.state='search';g.timer=7;g.tx=x;g.tz=z;g.scan=99;g.way=null;}}}
function release(g){ // he lets go of Flint without hurting him
  if(g.state==='hug'){fox.y=0;fox.inv=Math.max(fox.inv,1.2);}}
function turnOn(g){release(g);g.chip=0;let m=null,md=CHIP_REACH;for(const o of bears){if(o===g||busy(o))continue;const d=Math.hypot(o.x-g.x,o.z-g.z);if(d<md){md=d;m=o;}}
  g.mate=m;g.way=null;g.woke=false;if(m){g.state='turn';g.timer=7;g.sp=2;}else{g.state='clinch';g.timer=1.5;g.vx=g.vz=0;say(g,'lonely');g.said='clinch';}}
function pop(g){if(gone(g))return;g.state='out';popped++;g.root.visible=false;g.chip=0;g.cone.visible=false;for(const m of[g.spEx,g.spQ,g.spZ,g.stars,g.sh,g.cnt])m.visible=false;
  BOOM.fluff(g.x,1.1,g.z);BOOM.fluff(g.x,1.6,g.z);const cols=['spark','smoke','elec'];for(let i=0;i<16;i++){const a=Math.random()*6.28,s=2+Math.random()*4;emit(cols[i%3],g.x,1.1,g.z,Math.cos(a)*s,2+Math.random()*4,Math.sin(a)*s,.7+Math.random()*.4,.07+Math.random()*.07,11);}
  sfx('pop');sfx('squeak');shake=Math.max(shake,.35*clamp(1.3-Math.hypot(fox.x-g.x,fox.z-g.z)/14,.2,1));}
/* ---------- bears find their own way round racks and crates ---------- */
const GX=78,GZ=44,gX=i=>-19.25+i*.5,gZ=j=>-10.75+j*.5,walk=new Uint8Array(GX*GZ),dist=new Int16Array(GX*GZ),queue=new Int32Array(GX*GZ);let walkN=-1;
function buildWalk(){const n=solids.length;if(walkN===n)return;walkN=n;for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const x=gX(i),z=gZ(j);let ok=x<18.7?1:0;for(const s of solids)if(x>s.x0-.5&&x<s.x1+.5&&z>s.z0-.5&&z<s.z1+.5){ok=0;break;}walk[j*GX+i]=ok;}}
function cellNear(x,z){const ci=clamp(Math.round((x+19.25)*2),0,GX-1),cj=clamp(Math.round((z+10.75)*2),0,GZ-1);let b=-1,bd=1e9;for(let j=Math.max(0,cj-6);j<=Math.min(GZ-1,cj+6);j++)for(let i=Math.max(0,ci-6);i<=Math.min(GX-1,ci+6);i++)if(walk[j*GX+i]){const d=(gX(i)-x)**2+(gZ(j)-z)**2;if(d<bd){bd=d;b=j*GX+i;}}return b;}
function clearWalk(ax,az,bx_,bz){const n=Math.ceil(Math.hypot(bx_-ax,bz-az)/.2);for(let k=1;k<=n;k++){const x=ax+(bx_-ax)*k/n,z=az+(bz-az)*k/n;for(const s of solids)if(x>s.x0-.45&&x<s.x1+.45&&z>s.z0-.45&&z<s.z1+.45)return false;}return true;}
function flood(goal){dist.fill(-1);let h=0,t=0;dist[goal]=0;queue[t++]=goal;while(h<t){const c=queue[h++],i=c%GX,j=c/GX|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,z=j+b;if(x<0||z<0||x>=GX||z>=GZ)continue;const q=z*GX+x;if(walk[q]&&dist[q]<0){dist[q]=dist[c]+1;queue[t++]=q;}}}}
function goTo(g,tx,tz,top,dt,face,key){buildWalk();g.pathT-=dt;
  if(g.pathT<=0||g.pathTo!==key||!g.way||Math.hypot(g.way[0]-g.x,g.way[1]-g.z)<.2){g.pathT=.2;g.pathTo=key;
    const goal=cellNear(tx,tz);if(goal<0)return 0;const ex=gX(goal%GX),ez=gZ(goal/GX|0),free=clearWalk(g.x,g.z,tx,tz);
    if(free)g.way=[tx,tz];else{flood(goal);let c=cellNear(g.x,g.z);g.way=c<0?[ex,ez]:[gX(c%GX),gZ(c/GX|0)];
      for(let n=0;n<16&&c>=0&&dist[c]>0;n++){let b=-1;for(const q of[c+1,c-1,c+GX,c-GX])if(q>=0&&q<GX*GZ&&dist[q]===dist[c]-1){b=q;break;}if(b<0)break;c=b;if(clearWalk(g.x,g.z,gX(c%GX),gZ(c/GX|0)))g.way=[gX(c%GX),gZ(c/GX|0)];}}}
  const dx=g.way[0]-g.x,dz=g.way[1]-g.z,d=Math.hypot(dx,dz);g.sp+=(top-g.sp)*Math.min(1,3.2*dt);const v=Math.min(g.sp,d/dt);if(d>.02){g.vx=dx/d*v;g.vz=dz/d*v;g.x+=g.vx*dt;g.z+=g.vz*dt;face(Math.atan2(dx,dz),11);}return v;}
/* ---------- update ---------- */
function update(dt){
  if(pendingReset){reset();toast(lastHit==='blast'?'Blew yourself up! Back to the start':'Hugged to bits! Back to the start');return;}
  gameT+=dt;fox.cd=Math.max(0,fox.cd-dt);fox.inv=Math.max(0,fox.inv-dt);fox.arm=Math.max(0,fox.arm-dt);jumpBuf=Math.max(0,jumpBuf-dt);
  if(throwReq){throwReq=false;throwGrenade();}
  if(interactReq){interactReq=false;interact();}
  if(doorOpening&&doorOpen<1){doorOpen=Math.min(1,doorOpen+dt/3.4);if((doorSnd-=dt)<0){doorSnd=.8;sfx('door');}}
  // fox movement
  let [wx,wz]=wishVec();if(held()){wx=wz=0;jumpBuf=0;}if(aiming){wx*=.35;wz*=.35;}const wm=Math.hypot(wx,wz);
  const tvx=wx*RUN,tvz=wz*RUN;let dvx=tvx-fox.vx,dvz=tvz-fox.vz;const dl=Math.hypot(dvx,dvz);
  const rate=(fox.grounded?(wm>.05?ACC:FRIC):AIRACC*(wm>.05?1:.25))*dt;
  if(dl<=rate){fox.vx=tvx;fox.vz=tvz;}else{fox.vx+=dvx/dl*rate;fox.vz+=dvz/dl*rate;}
  fox.coyote=fox.grounded?.1:Math.max(0,fox.coyote-dt);
  if(jumpBuf>0&&fox.coyote>0){fox.vy=JUMP;fox.grounded=false;fox.coyote=0;jumpBuf=0;fox.squash=-.25;sfx('jump');}
  fox.vy-=G*dt;
  const xmax=doorOpen>=.5&&Math.abs(fox.z)<1.15?22:19.2;
  let nx=fox.x+fox.vx*dt;if(blocked(nx,fox.z,fox.y)){fox.vx=0;nx=fox.x;}fox.x=clamp(nx,-19.5,xmax);
  let nz=fox.z+fox.vz*dt;if(blocked(fox.x,nz,fox.y)){fox.vz=0;nz=fox.z;}fox.z=fox.x>19.25?clamp(nz,-1.1,1.1):clamp(nz,-10.9,10.9);
  const ny=fox.y+fox.vy*dt;let f=-1e9;
  if(fox.vy<=0){f=Math.max(0,floorAt(fox.x,fox.z,fox.y));}
  if(fox.vy<=0&&ny<=f){if(fox.vy<-8){fox.squash=.3;sfx('land');}fox.y=f;fox.vy=0;fox.grounded=true;}
  else{fox.y=ny;fox.grounded=false;}
  if(fox.y<-5){fox.x=START.x;fox.z=START.z;fox.y=0;}
  const sp=Math.hypot(fox.vx,fox.vz);
  if(sp>.6&&fox.arm<=0&&!aiming)fox.ry+=angDiff(fox.ry,Math.atan2(fox.vx,fox.vz))*Math.min(1,13*dt);
  {const a=Math.floor(fox.anim/Math.PI);fox.anim+=sp*dt*2.2;if(fox.grounded&&sp>1.5&&Math.floor(fox.anim/Math.PI)!==a){sfx('step');}}
  fox.squash*=Math.exp(-9*dt);
  updCam(dt);
  for(const g of bears){if(g.state==='ko'||g.state==='hug'||gone(g))continue;const dx=fox.x-g.x,dz=fox.z-g.z,d=Math.hypot(dx,dz);if(d<.95&&d>.001&&fox.y<1){fox.x=clamp(fox.x+dx/d*(.95-d),-19.5,Math.max(xmax,19.2));fox.z=clamp(fox.z+dz/d*(.95-d),-10.9,10.9);}}
  unstick();
  if(copying&&power&&nearTable()){copy+=dt/COPY_TIME;if(copy>=1){copy=1;gotPlans();}}
  updRifle(dt);
  for(const g of bears)updateBear(g,dt);
  // nobody stands inside anybody else
  for(let i=0;i<bears.length;i++)for(let j=0;j<i;j++){const a=bears[i],b=bears[j];if(a.state==='ko'||b.state==='ko'||busy(a)||busy(b))continue;const dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz)||.01;if(d<1.05){const m=a.state==='hug'||a.state==='sleep'?b:a,s=m===a?1:-1,q=Math.min(1.05-d,2.4*dt),X=m.x+s*dx/d*q,Z=m.z+s*dz/d*q;if(m.state!=='hug'&&m.state!=='sleep'&&clearWalk(X,Z,X+.01,Z)){m.x=X;m.z=Z;}}}
  // power is off: somebody awake has to go and fix it
  if(!power&&!bears.some(g=>g.state==='check'||g.state==='reset')){let b=null,bd=1e9;for(const g of bears)if((g.state==='patrol'||g.state==='home'||g.state==='search'&&!g.hunt)){const d=Math.hypot(g.x-PANEL.x,g.z-PANEL.z);if(d<bd){bd=d;b=g;}}if(b){b.state='check';b.way=null;}}
  updSay(dt);updBooms(dt);updChat(dt);
  {let m=0;for(const g of bears){const s=g.state;if(gone(g))continue;m=Math.max(m,s==='alert'||s==='chase'||s==='hug'?1:s==='ko'||s==='sleep'?0:clamp(1-(Math.hypot(fox.x-g.x,fox.z-g.z)-3)/11,0,.7));}mood(power,m);}
  if(!power)powerT+=dt;
  if(doorOpen>=.5&&fox.x>20.1&&state==='play')win();
  updObjective();
  // grenades
  for(let i=nades.length-1;i>=0;i--){const n=nades[i],p=n.p;n.t+=dt;n.fuse-=dt;n.vy-=G*dt;p.x+=n.vx*dt;p.y+=n.vy*dt;p.z+=n.vz*dt;
    const r=.18;
    for(const s of solids){if(p.x>s.x0-r&&p.x<s.x1+r&&p.z>s.z0-r&&p.z<s.z1+r&&p.y<s.top+r){
      const a=p.x-(s.x0-r),b=(s.x1+r)-p.x,c=p.z-(s.z0-r),d=(s.z1+r)-p.z,e=(s.top+r)-p.y,m=Math.min(a,b,c,d,e);
      if(m===e){p.y=s.top+r;if(n.vy<0){n.vy=-n.vy*.35;if(Math.abs(n.vy)<1.5)n.vy=0;}n.vx*=.7;n.vz*=.7;}
      else if(m===a){p.x=s.x0-r;n.vx=-n.vx*.4;}else if(m===b){p.x=s.x1+r;n.vx=-n.vx*.4;}else if(m===c){p.z=s.z0-r;n.vz=-n.vz*.4;}else{p.z=s.z1+r;n.vz=-n.vz*.4;}}}
    if(p.x<-19.8||p.x>19.6){n.vx*=-.4;p.x=clamp(p.x,-19.8,19.6);}if(p.z<-11.8||p.z>11.8){n.vz*=-.4;p.z=clamp(p.z,-11.8,11.8);}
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
  }else if(S==='chase'){
    spd=goTo(g,fox.x,fox.z,g.timer>8.3?3.4:5.3-g.i*.15,dt,face,'fox');g.timer-=dt;const d=Math.hypot(fox.x-g.x,fox.z-g.z);
    if(fox.y>1.5||segHit(g.x,g.z,fox.x,fox.z)||d>13)g.lost+=dt;else g.lost=Math.max(0,g.lost-dt*2);
    if(g.timer<8.6&&fox.inv<=0&&!held()&&fox.y<1.4&&d<(fox.grounded&&fox.y>.5?1.8:1.12)&&!(fox.y>.5&&!fox.grounded)){g.state='hug';g.timer=.85;still();g.h=Math.atan2(fox.x-g.x,fox.z-g.z);fox.vx=fox.vy=fox.vz=0;sfx('squeak');shake=Math.max(shake,.3);if(navigator.vibrate)try{navigator.vibrate([30,60,30,60,30]);}catch(_){}}
    else if(g.timer<=0||g.lost>2.4){g.calm=2;if(g.hunt)seek(8);else{g.state=power?'home':'check';toast('You lost him!');}}
  }else if(S==='hug'){
    const a=g.h,k=.72;g.timer-=dt;fox.x=clamp(g.x+Math.sin(a)*k,-19.5,19.2);fox.z=clamp(g.z+Math.cos(a)*k,-10.9,10.9);fox.y=.28+Math.sin(g.t*22)*.03;unstick();fox.vx=fox.vy=fox.vz=0;fox.grounded=false;fox.ry=a+Math.PI;fox.anim+=dt*16;
    if(g.timer<=0){fox.y=0;hurtFox(g.x,g.z);for(const o of bears)o.calm=Math.max(o.calm,1.6);g.state='alert';g.timer=1.1;g.prev=g.hunt?'search':'home';g.calm=3.5;}
  }else if(S==='home'){
    const w=P[0];spd=goTo(g,w[0],w[1],CHECK_SPEED,dt,face,'home');if(Math.hypot(g.x-w[0],g.z-w[1])<.12){still();g.state='patrol';g.wp=0;g.pause=.6;g.look=w[2]??null;}
  }else if(S==='search'){
    if(g.hunt&&(g.scan-=dt)<=0||g.scan===0){g.scan=2.2;g.tx=fox.x;g.tz=fox.z;}
    if(Math.hypot(g.tx-g.x,g.tz-g.z)>1.2)spd=goTo(g,g.tx,g.tz,g.hunt?3.8:3.2,dt,face,'s'+g.tx.toFixed(1)+g.tz.toFixed(1));else{still();face(g.h+.9,5);}
    if((g.timer-=dt)<=0){if(g.hunt)seek(8);else g.state='home';}
  }else if(S==='flee'){
    g.timer-=dt;if(g.phase==='run'){spd=goTo(g,g.tx,g.tz,5.5,dt,face,'flee');if(g.timer<=0||Math.hypot(g.tx-g.x,g.tz-g.z)<.3){g.phase='cower';g.timer=2.4;}}
    else{still();if(g.timer<=0){g.state='alert';g.timer=.8;g.prev='search';}}
  }else if(S==='sleep'){
    still();if((g.timer-=dt)<=0){g.state='wake';g.timer=WAKE;}
  }else if(S==='wake'){
    still();if((g.timer-=dt)<=0){if(g.woke||g.hunt){g.state='alert';g.timer=.45;g.prev='chase';}else if(!power)g.state='home';else seek(7);g.woke=false;}
  }else if(S==='check'){
    if(power)g.state='home';else{spd=goTo(g,PANEL.x,-10.2,CHECK_SPEED,dt,face,'breaker');if(Math.hypot(g.x-PANEL.x,g.z+10.2)<.3){still();g.state='reset';g.timer=1.3;}}
  }else if(S==='reset'){
    g.timer-=dt;face(Math.PI,6);if(g.timer<=0){if(!power)restorePower();g.state=g.hunt?'search':'home';if(g.hunt)seek(8);}
  }else if(S==='turn'){ // the chip has him: he runs at his friend, arms out
    const m=g.mate;g.timer-=dt;if(!m||busy(m)||g.timer<=0){g.mate=null;turnOn(g);}else{
      spd=goTo(g,m.x,m.z,6.2,dt,face,'mate');if(Math.hypot(m.x-g.x,m.z-g.z)<1.15){release(m);const a=Math.atan2(m.x-g.x,m.z-g.z);g.state=m.state='clinch';g.timer=1.15;m.timer=9;m.mate=g;m.chip=0;g.h=a;m.h=a+Math.PI;g.vx=g.vz=m.vx=m.vz=0;m.x=g.x+Math.sin(a)*.98;m.z=g.z+Math.cos(a)*.98;sfx('squeak');sfx('alarm');}}
  }else if(S==='clinch'){
    still();g.timer-=dt;if(g.timer<=0){const m=g.mate,first=!popped,n=m&&!gone(m)?2:1,x=g.x,z=g.z;stopT=.06;Object.assign(shock,{x,y:1.2,z,t:0,flash:.1});pop(g);if(n===2)pop(m);noise(x,z,11);toast(n===2?'POP! Two for one':'POP! He hugged himself');if(first)chat('pop');return;}
  }
  // the chip: blinks and beeps faster as its time runs out, whatever he is doing
  if(g.chip>0&&!busy(g)){g.chip-=dt;if((g.beep-=dt)<=0){g.beep=clamp(g.chip*.13,.09,.9);g.blink=.07;sfx('beep',clamp(1.4-Math.hypot(fox.x-g.x,fox.z-g.z)/22,.35,1));}if(g.chip<=0)turnOn(g);}
  g.blink=Math.max(0,(g.blink||0)-dt);
  // sight
  g.calm=Math.max(0,g.calm-dt);const st0=g.state,watching=g.calm<=0&&(st0==='patrol'||st0==='check'||st0==='home'||st0==='search');
  if(watching&&sees(g))g.meter+=dt/.4;else if(g.state==='alert'&&g.prev==='chase')g.meter=1;else g.meter=Math.max(0,g.meter-dt*1.5);
  if(g.meter>=1&&watching){sfx('alert');g.state='alert';g.timer=.75;g.prev='chase';still();stats.seen=(stats.seen||0)+1;}
  {const b=Math.floor(g.anim/Math.PI);g.anim+=spd*dt*2.4;if((g.state==='chase'||g.state==='turn')&&Math.floor(g.anim/Math.PI)!==b){const q=clamp(1.2-Math.hypot(fox.x-g.x,fox.z-g.z)/12,.2,1);sfx('stomp',q);shake=Math.max(shake,.2*q);}}
  talk(g);
  // what you see
  const st=g.state,ko=st==='ko',asleep=st==='sleep',pose=st==='turn'?'chase':st==='clinch'?'hug':st;
  g.pose=g.pose||Object.create(g);g.pose.state=pose;g.motion.bearPose(dt,g.pose,{wakeLeft:Math.min(1,g.timer/WAKE)});if(g.boss)g.root.scale.multiplyScalar(1.13);
  const cs=st==='patrol'||st==='alert'||st==='check'||st==='home'||st==='search';g.cone.visible=cs;g.cone.geometry=power?g.coneF:g.coneS;g.edge.geometry=power?g.edgeF:g.edgeS;if(cs)shapeCone(g);
  g.edgeM.color.setHex(g.meter>.05?0xffb060:0xff5a70);g.edgeM.opacity=g.calm>0?.2:.75;g.coneM.opacity=g.calm>0?.07:st==='alert'?.42:.25+.05*Math.sin(g.t*4);g.coneM.color.setHex(g.meter>.05?0xff8a20:0xff2040);
  g.eyeM.color.setHex(st==='turn'||st==='clinch'?0x35d6ff:asleep||ko?0x2a0a08:power?0xff3020:0xffa020);
  const sy=ko?1.3:asleep?2.15:2.8;g.spEx.visible=!ko&&g.chip<=0&&(g.meter>.05||st==='alert'||st==='wake'||st==='chase');g.spEx.scale.setScalar(.5+Math.min(1,g.meter)*.7);g.spQ.visible=st==='flee'&&g.phase==='cower'||st==='search'&&!g.hunt;g.spZ.visible=asleep;g.stars.visible=ko;g.stars.rotation.y+=dt*4;
  g.spEx.position.set(g.x,sy,g.z);g.spQ.position.set(g.x,sy,g.z);g.spZ.position.set(g.x,sy+Math.sin(g.t*2)*.15,g.z);g.stars.position.set(g.x,1.1,g.z);g.sh.position.set(g.x,.025,g.z);g.sh.visible=!ko;
  const on=g.chip>0||st==='turn'||st==='clinch';g.chipG.visible=on;g.chipM.color.setHex(st==='turn'||st==='clinch'||g.blink>0?0xffffff:0x0d5a78);
  g.cnt.visible=g.chip>0;if(g.chip>0){const n=Math.ceil(g.chip);if(n!==g.shown){g.shown=n;const x=g.cc.getContext('2d');x.clearRect(0,0,96,96);x.lineWidth=7;x.strokeStyle='#35d6ff';x.fillStyle='rgba(4,16,28,.85)';x.beginPath();x.arc(48,48,40,0,7);x.fill();x.stroke();x.fillStyle=n<4?'#ffe45e':'#dff7ff';x.font='bold 54px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,48,52);g.ct.needsUpdate=true;}
    const k=clamp(camera.position.distanceTo(g)*.075,.7,1.7)*(1-.4*aimK)*(1+(g.blink>0?.12:0));g.cnt.scale.set(k,k,1);g.cnt.position.set(g.x,sy+.15,g.z);}
}
/* ---------- render-side animation ---------- */
const heroP=new THREE.Vector3(),aimC=new THREE.Vector3();
function animate(dt,t){
  const f=power?1:(powerT<.7?(Math.sin(powerT*70)>0?1:0):0);
  for(const n of neon){n.m.emissiveIntensity=n.i*(power?(n.blink?.65+.35*Math.sin(t*n.blink+n.o):1):f*.9)+(power?0:.02);}
  for(const m of signs)m.color.setScalar(power?1:f*.9+.05);
  for(const m of puddles)m.opacity=.18*(power?1:f*.9+.1);
  pL1.intensity=60*f;pL2.intensity=60*f;hemi.intensity=.3+.7*f;sun.intensity=.3+.5*f;
  const bgc=power?BG:0x030308;scene.background.setHex(bgc);scene.fog.color.setHex(bgc);
  pLed.color.setHex(power?0x30ff60:0xff2020);beacon.visible=power&&state==='play'&&Math.hypot(fox.x-PANEL.x,fox.z-PANEL.z)>4.5;beacon.material.opacity=.11+.04*Math.sin(t*4);
  door.position.y=doorOpen*3.7;
  lockM.color.setHex(plans?0x30ff80:0xff2040);
  beyond.visible=doorOpen>0;
  holo.visible=f>.5&&!plans;holo.rotation.y=Math.sin(t*.25)*.06;holoM.opacity=.17+.04*Math.sin(t*3);pinM.color.setHex(Math.sin(t*4)>0?0xff3a58:0x8a2034);
  if(caseRifle.visible){caseRifle.position.y=.82+Math.sin(t*2)*.05;}spare.rotation.y=t*2;spare.position.y=2.75+Math.sin(t*3)*.1;
  updAim(t);
  // fox
  MO.foxPose(dt,fox,RUN);
  holdRifle(dt);
  foxG.visible=fox.inv<=0||Math.sin(t*40)>0;
  const gy=Math.max(0,floorAt(fox.x,fox.z,fox.y+.1));foxSh.position.set(fox.x,gy+.03,fox.z);foxSh.scale.setScalar(Math.max(.4,1-(fox.y-gy)*.15));
  // chase camera: everything hangs off one smoothed point, so position and aim can't fight each other
  const asp=innerWidth/innerHeight,sc=asp<1?1.22:1,fw=camBasis(),dtc=dt>0?dt:0;
  const a=dtc?1-Math.exp(-10*dtc):0,ay=dtc?1-Math.exp(-5*dtc):0;
  camAnchor.x+=(fox.x-camAnchor.x)*a;camAnchor.z+=(fox.z-camAnchor.z)*a;camAnchor.y+=(camGY-camAnchor.y)*ay;
  const mx=(a,b)=>a+(b-a)*aimK,pt=mx(camPitch,aimP),D=mx(CAM.dist*sc,asp<1?3.5:3),cy=Math.sin(pt)*D,ch=Math.cos(pt)*D,o=new THREE.Vector3(camAnchor.x,camAnchor.y+1.2+.5*aimK,camAnchor.z);
  const sd=(asp<1?1:1.15)*aimK,d=new THREE.Vector3(-fw[0]*ch-fw[1]*sd,cy,-fw[1]*ch+fw[0]*sd),tt=camClip(o,d);
  camArm=dtc?(tt<camArm?Math.max(tt,camArm+(tt-camArm)*(1-Math.exp(-16*dtc))):camArm+(tt-camArm)*(1-Math.exp(-2.6*dtc))):Math.min(camArm,tt);
  const cp=o.clone().addScaledVector(d,camArm);cp.y+=(1-camArm)*2.6*(1-aimK);
  cp.x=clamp(cp.x,ROOM.x0,ROOM.x1);cp.y=clamp(cp.y,ROOM.y0,ROOM.y1);cp.z=clamp(cp.z,ROOM.z0,ROOM.z1);
  st_+=dt;shake=Math.max(0,shake-dt*1.7);const sh=shake*shake*.42,sn=(a,b)=>Math.sin(st_*a+b)*.6+Math.sin(st_*a*1.73+b*2)*.4;
  camera.position.copy(cp);camera.position.x+=sn(38,0)*sh;camera.position.y+=sn(33,1)*sh;camera.position.z+=sn(35,4)*sh;
  camLook.set(camAnchor.x+fw[0]*2+camLead[0],camAnchor.y+1.15,camAnchor.z+fw[1]*2+camLead[1]);
  if(aimK>.001)camLook.lerp(aimC.set(cp.x+fw[0]*Math.cos(aimP)*12,cp.y-Math.sin(aimP)*12-.35,cp.z+fw[1]*Math.cos(aimP)*12),aimK);
  camera.lookAt(camLook);if(sh>.001)camera.rotateZ(sn(27,2)*sh*.16);
  const fv=(asp<1?66:55)*(1-.3*aimK)+kick*7;if(Math.abs(fv-camera.fov)>.02){camera.fov=fv;camera.updateProjectionMatrix();}
  for(let i=0;i<3;i++){const v=[camera.position.x,camera.position.y,camera.position.z][i];dbg.camMin[i]=Math.min(dbg.camMin[i],v);dbg.camMax[i]=Math.max(dbg.camMax[i],v);}
  // prompt + context-sensitive USE button
  let pr='',act=false;
  if(nearBreaker()){pr=power?'USE: cut the power':'USE: power back on';act=true;}
  else if(nearTable()&&!plans&&!copying){pr=power?'USE: copy the plans':'No power';act=power;}
  else if(nearDoor()&&doorOpen<=0&&!doorOpening){pr=plans?'USE: open the door':'Not without the plans';act=plans;}
  const pe=$('prompt');pe.style.display=pr&&state==='play'&&!aiming?'block':'none';pe.textContent=pr;
  $('bUse').style.display=state==='play'&&act&&!aiming?'flex':'none';$('bUse').classList.toggle('hot',act);
  $('bar').style.display=copying&&state==='play'?'block':'none';$('barI').style.width=copy*100+'%';
}
// both hands on the rifle when he aims, slung on his back when he doesn't
const FWD=new THREE.Vector3();
function holdRifle(dt){foxRifle.visible=hasRifle&&foxG.visible;beam.visible=dot.visible=false;if(!hasRifle)return;const k=aimK;
  foxRifle.position.set(.02+.16*k,.78+.2*k,-.3+.62*k-recoil*.12);foxRifle.rotation.set(.0-.0*k-recoil*.25,Math.PI/2*(1-k),.75*(1-k),'YXZ');
  if(k>.02){const b=MO.bend,m=(o,p,v)=>{o[p]+=(v-o[p])*k;};m(armR.rotation,'x',-1.32);m(armR.rotation,'y',0);m(armR.rotation,'z',-.12);m(b.armR.value,'x',-.35);m(armL.rotation,'x',-1.45);m(armL.rotation,'y',0);m(armL.rotation,'z',.62);m(b.armL.value,'x',-.15);m(body.rotation,'x',.05);m(body.rotation,'y',0);}
  foxG.updateMatrixWorld();muzzle.set(0,.02,.8);foxRifle.localToWorld(muzzle);
  if(!aiming||k<.5)return;if(lock)aimTo.set(lock.x,1.35,lock.z);else{const d=Math.min(26,rayDist(fox.x,fox.z,camYaw,26));aimTo.set(fox.x+Math.sin(camYaw)*d,Math.max(.15,fox.y+1.1-Math.tan(aimP-.08)*d),fox.z+Math.cos(camYaw)*d);}
  line(beam,muzzle,aimTo,lock?.034:.018);beamM_.color.setHex(lock?0xffe45e:0x35d6ff);beamM_.opacity=lock?.75:.45;dot.visible=true;dot.position.copy(aimTo);dot.material.color.setHex(lock?0xffe45e:0x9ff0ff);dot.scale.setScalar(lock?1.7:1);}
/* ---------- look (visuals.js); the game still runs with simple shapes if it fails ---------- */
let vis=null,st_=0;
try{vis=initVisuals({place:'inside',bend:MO.bend,shock,renderer,scene,camera,solids,getPower:()=>power,mats:{wallM,metal,crateM,crateTop},lights:{hemi,sun,pL1,pL2,boomL},
  pools:[[4,0,9,'40,190,255',.75],[-15.4,5.2,4,'40,190,255',.5],[-16,-6,8,'90,130,230',.3],[-7,1,8,'120,150,230',.26],[4,-9,8,'60,190,255',.4],[4,7,7,'255,170,90',.32],[15.4,-10,5,'255,190,70',.55],[15,2,8,'255,70,80',.3],[19,0,5,'60,255,140',.4],[-7,9,8,'255,170,60',.25]],
  holos:[['corp',0x0090ff,6.4,2.4,-8.4,3.9,-11.75,0,.9],['corp',0x0090ff,7.2,2.7,5,4,11.75,Math.PI,.8],['bear',0xffa030,3.6,2.7,14.4,3.6,11.75,Math.PI,.7],['corp',0x0090ff,5,1.9,19.6,3.4,6.6,-Math.PI/2,.8]],
  fox:{body,head,armL,armR,legL,legR,tail,tailInner:tIn},bears:bears.map(g=>g.parts)});MO.soft=!!vis;for(const g of bears)g.motion.soft=!!vis;}catch(e){console.warn('visuals off:',e);}
for(const g of bears){g.chipG.position.set(-.3,.02,.28);g.chipG.rotation.y=-.75;g.parts.head.add(g.chipG);g.chipG.visible=false;
  if(g.boss){const r=mat(0x8e1f2c),y=mat(0xe0b02c);sph(.4,.13,.38,r,.05,.42,-.01,g.parts.head).rotation.z=-.16;cyl(.33,.07,.31,mat(0x241014),0,.34,0,g.parts.head);mesh(new THREE.OctahedronGeometry(.075),y,.12,.46,.33,g.parts.head);for(const s of[-1,1])bx(.26,.06,.24,y,s*.5,1.17,0,g.root).rotation.z=-s*.3;}}
pL1.color.setHex(0x3fa8ff);pL1.position.set(4,4.2,-1);pL2.color.setHex(0xff6a50);pL2.position.set(15,3.8,3);
/* ---------- loop ---------- */
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<1?66:55;camera.updateProjectionMatrix();}
addEventListener('resize',resize);addEventListener('orientationchange',resize);
let last=performance.now(),clock=0;
let fpsN=0;
function frame(){const n=performance.now(),el=n-last;let dt=Math.min(.05,el/1000);last=n;
  if(el>0&&el<250&&!paused)fpsN+=(1000/el-fpsN)*(fpsN?.03:1);
  if(stopT>0&&!paused){stopT-=dt;dt*=.06;}else if(slowT>0&&!paused){slowT-=dt;dt*=.28;}
  if(state==='play'&&!paused){update(dt);clock+=dt;}else updCall(Math.min(.1,el/1000));
  animate(state==='play'&&!paused?dt:0,clock);
  if(vis)vis.render(dt,clock);else renderer.render(scene,camera);}
resize();reset();
// title card: the PLAY tap also unlocks sound on phones
paused=true;$('ov').classList.add('title');$('ovT').textContent='CYBERFOX';$('ovS').textContent='';$('ovA').textContent='THE WAR ROOM';$('ovB').textContent='Chapter 2. Four bears. Two chips. One map.';$('ovBtn').disabled=false;$('ovBtn').textContent='PLAY';$('ov').style.display='flex';
window.__foxOK=true;
renderer.setAnimationLoop(frame);
window.__fox={scene,fox,bears,PANEL,DOORX,TABLE,CASE,camera,nades,solids,barrels,START,get state(){return state},get power(){return power},get ammo(){return ammo},get chips(){return chips},get hasRifle(){return hasRifle},get aiming(){return aiming},get aimK(){return aimK},get lock(){return lock},get copy(){return copy},get plans(){return plans},get popped(){return popped},get doorOpen(){return doorOpen},get stats(){return stats},get losses(){return losses},get camYaw(){return camYaw},set camYaw(v){camYaw=v},basis:camBasis,reset,startAim,endAim,cutPower,restorePower};
