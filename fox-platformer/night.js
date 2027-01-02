// Quiet Night: what happens before Chapter 1. Fox's own evening, from the drums next door to the drive out to the tower. It shows the whole plot happening to him instead of having him tell it.
// The building is flat.js, the road is drive.js. This file is Fox, the camera, the scenes and the order things happen in. There is no fighting in it. The worst that can happen is that you nod off.
// The bear he burned follows him the whole way (SPOTS). Nobody ever says so.
import * as THREE from 'three';
import {makeGlow} from './glow.js';
import {makeActor,sharpen,lighten,scorch} from './cast.js';
import {initMotion,strideRate} from './motion.js';
import {makeCam} from './cam.js';
import {makeNightKit,N,E,cl,ease,mix} from './nightkit.js';
import {makeFlat,STREET,END,CARP,HALL,FIRE,BED,STAND,CART} from './flat.js';
import {makeDrive,LONG} from './drive.js';
import {makeNightFx} from './nightfx.js';
import {makeDriver} from './things.js';
import {earmuffs,headRings} from './earmuffs.js';
import {softShadow} from './soft.js';
import {canSkip,noSkip} from './skip.js';
import {sfx,mood,hush,theme,drums,drumHit,drumPos,wind,car as motor,isMuted,setMuted,musicOff,setMusicOff,setPlaying} from './sound.js';
import {titleMenu,pauseMenu,againMenu,arrive,onward} from './menu.js';
import {D,pips} from './hard.js';
const $=i=>document.getElementById(i),NOCUT=/[?&]nocut\b/.test(location.search),turnTo=(a,b)=>{let d=(b-a)%(2*N);if(d>N)d-=2*N;if(d<-N)d+=2*N;return d;};
const G=24,JUMP=8.7,RUN=5.6,ACC=30,FRIC=17,AIRACC=11,FR=.34;
const canvas=$('c'),renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(55,1,.08,1000);scene.background=new THREE.Color(0x090b1c);scene.fog=new THREE.Fog(0x0b0d22,40,190);
const hemi=new THREE.HemisphereLight(0x8a9cf0,0x3a2a38,1.25),moon=new THREE.DirectionalLight(0x9fb8ff,.9),near=new THREE.PointLight(0xffc890,0,11,1.7),warm=new THREE.PointLight(0xff7a30,0,8,1.6),redL=new THREE.PointLight(0xff3028,0,5,1.7);moon.position.set(5,9,7);scene.add(hemi,moon,moon.target,near,warm,redL);
const K=makeNightKit(renderer,scene),FX=makeNightFx(renderer,scene,K),F=makeFlat(renderer,scene,K,FX),R=makeDrive(renderer,scene,K,FX),{mesh,flare}=K;K.U.uTow.value.copy(F.tower.userData.at);
const vis=makeGlow(renderer,scene,camera);

/* ---------- Fox, the bear he burned, his car on the road ---------- */
const parts={};for(const k of['body','head','armL','armR','legL','legR','tail'])parts[k]=new THREE.Group();const limbs=()=>Object.fromEntries(['head','armL','armR','legL','legR'].map(k=>[k,new THREE.Group()]));
const foxG=new THREE.Group();scene.add(foxG);const M=initMotion({foxG,fox:parts,gg:new THREE.Group(),bear:limbs()});let hero=null;
const shade=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15).rotateX(-E),softShadow());scene.add(shade);
const burnt=new THREE.Group();scene.add(burnt);burnt.visible=false;const smoke=K.smoke(scene);let ash=null;const chars=[],char=k=>{for(const b of chars)b.value=k;}; // char: how burnt the gift is
const muffs=earmuffs(),MUFF=[0,.11,-.03],rings=headRings(scene); // Fox sleeps in earmuffs: the drums next door. They keep the bears' signal out as well
// lift: how far he holds the cup on the nightstand side off his ear, 0 to 1
const lift=k=>{const a=.7*k,X=.26*.62*CUP;muffs.rotation.z=CUP*a;muffs.position.set(MUFF[0]+X*(Math.cos(a)-1)-.045*CUP*k,MUFF[1]+X*Math.sin(a)*CUP,MUFF[2]);},CUP=1;
const HR=new THREE.Vector3(),sig=(t,k,off)=>{if(!hero)return;hero.root.updateMatrixWorld(true);hero.bones.head.localToWorld(HR.set(0,.16,.04));rings.at([HR.x,HR.y,HR.z],t,k*.5,off);};
const tails=[],ride=new THREE.Group();R.g.add(ride);let roadCar=null;const carShade=ride.add(new THREE.Mesh(new THREE.PlaneGeometry(6.4,3.2).rotateX(-E),softShadow())).children.at(-1),beam=K.pool(0xffe0b0,13,5.4,8.4,.07,0,ride,.42);
const pillow=new THREE.Group();scene.add(pillow);{const g=new THREE.SphereGeometry(1,40,28),p=g.attributes.position,u=g.attributes.uv,S=(v,k)=>Math.pow(Math.abs(v),k)*Math.sign(v);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),X=S(x,.55),Z=S(z,.55),c=Math.abs(X*Z);p.setXYZ(i,X*(.42+.05*c),y*.15*(1-.35*c)+.007*Math.sin(X*9+Z*5)*(1-y*y)+.006*Math.sin(Z*13-X*7),Z*(.31+.05*c));u.setXY(i,X*.42/1.1,Z*.31/1.1);}g.computeVertexNormals();const m=F.linen.clone();m.vertexColors=false;m.color.setHex(0xd9dfec);mesh(g,m,0,0,0,pillow);} // stuffed, with four pinched corners
const thrown=new THREE.Group();scene.add(thrown);thrown.visible=false;
// the clock by his bed
const clockT=K.tex(256,112,(x,w,h)=>{x.fillStyle='#0b0708';x.fillRect(0,0,w,h);K.word(x,'9:00',128,62,'900 92px "Arial Narrow",monospace','#ff4a34',220);}),clockG=new THREE.Group();scene.add(clockG);clockG.position.set(STAND.x-.12,.87,STAND.z+.2);clockG.rotation.y=.75;K.bx(.28,.15,.13,K.std(0x17181d),0,0,0,clockG);mesh(new THREE.PlaneGeometry(.25,.11),K.lit(0xffffff,1.5,{map:clockT}),0,0,.067,clockG);
// the tag round the gift's neck
const tag=new THREE.Group();{const t=K.tex(384,232,(x,w,h)=>{x.fillStyle='#e9dfc6';x.fillRect(0,0,w,h);x.strokeStyle='#1f5fae';x.lineWidth=7;x.strokeRect(9,9,w-18,h-18);K.word(x,'A gift from',192,58,'italic 34px serif','#2a2a30',340);K.word(x,'FUZZ TECH',192,112,'900 58px "Arial Narrow",sans-serif','#1f5fae',340);K.word(x,'Sleep well.',192,176,'italic 40px serif','#2a2a30',340);});mesh(new THREE.PlaneGeometry(.56,.34),new THREE.MeshStandardMaterial({map:t,color:0x9a9a9a,roughness:.9,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.12}),0,0,0,tag);}
for(const s of[-1,1]){flare(0xffe8c0,1,2.5,.82,s*.66,ride,.8);tails.push(flare(0xff2030,.6,-2.6,.95,s*.78,ride,.5));}
carShade.position.y=.03;carShade.renderOrder=1;FX.beams(ride);const tail=s=>()=>{V.set(-2.6,.95,s*.78).applyAxisAngle(T3.set(0,1,0),-R.C.h);return[R.C.x+V.x,.95,R.C.z+V.z];};for(const s of[-1,1])FX.shine(R.g,tail(s),0xff2a30,.55,.6);
const ready=Promise.all([F.ready,R.ready,makeActor('fox',{renderer,rim:{value:.65},parts,M,head:1.14}).then(a=>{hero=a;foxG.add(a.root);muffs.scale.setScalar(.62);a.bones.head.add(muffs);lift(0);a.skin.frustumCulled=false;a.mat.envMapIntensity=.6;}),
  makeDriver(renderer,false,K.soft).then(b=>{ash=b;burnt.add(b);for(const m of b.userData.mats)m.envMapIntensity=.7;})]).then(()=>{noteOn();F.gift.g.traverse(m=>{if(m.isSkinnedMesh){const b=scorch(m.material);m.material.userData.ember.value=.5;chars.push(b);}});FX.shadows(F.g);FX.shadows(foxG);FX.shadows(burnt);FX.shadows(pillow);sharpen();}).catch(e=>console.warn('night models:',e));

/* ---------- state ---------- */
const S={mode:'title',paused:true,step:0,cp:0,t:0,dz:0,zz:0,fall:0,bed:true,on:'flat',hp:3,max:3,inv:0,shake:0,hits:0,naps:0,far:0};
const fox={x:4,y:0,z:-3,vx:0,vy:0,vz:0,ry:0,grounded:true,coyote:0,anim:0,arm:0};
// where he wakes up again: [x, y, z, facing, view]
const CPS=[[4,0,-1.9,0,0],[9.4,0,1,E,E],[14.5,0,-6.9,E,E],[24.4,0,-6.95,E,E],[36.55,0,-7.3,E,E],[45.4,0,-9,N,-E]];
const eye=makeCam();$('bView').style.display='none';
let toastT=0,objNow='',jumpBuf=0,useReq=false,nosReq=false,yaw=0,pitch=.42,held=0,arm=1,gy=0,blend=1,clock=0,lids=0;const aim=new THREE.Vector3(),lk=new THREE.Vector3(),lead=[0,0];
const toast=(s,n=1.8)=>{$('toast').textContent=s;$('toast').style.opacity=1;toastT=n;},obj=(a,b='')=>{if(objNow===a+b)return;objNow=a+b;$('obj').innerHTML=a+(b?'<small>'+b+'</small>':'');},say=(w,s)=>{$('sub').firstChild.textContent=w;$('sub').lastChild.textContent=s;$('sub').style.opacity=1;},quiet=()=>{$('sub').style.opacity=0;};
const drawHP=()=>{$('hp').innerHTML=S.mode==='drive'?pips(S.hp,S.max):'';document.body.classList.toggle('low',S.mode==='drive'&&S.hp===1);};
const GOALS=[['Check on the neighbor','Go out on the balcony'],['Check on the neighbor','Jump across to the other balcony'],['Get out of the building','Through the open front door'],['Get to the end of the hall','Stay out of the red signal. The boxes block it'],['Get down to the car','Take the fire escape'],['Get in the car','']];
const goal=()=>obj(...GOALS[S.step]);

/* ---------- walking ---------- */
const walls=F.solids,hit=(x,z,y)=>{for(const s of walls)if(x>s.x0-FR&&x<s.x1+FR&&z>s.z0-FR&&z<s.z1+FR&&y<s.top-.34&&y+1.3>s.y0)return s;return null;};
function under(x,z,y){let f=-1e9;for(const s of walls)if(!s.rail&&!s.wall&&x>s.x0-.12&&x<s.x1+.12&&z>s.z0-.12&&z<s.z1+.12&&s.top<=y+.36&&s.top>f)f=s.top;for(const r of F.ramps)if(x>r.x0-.2&&x<r.x1+.2&&z>=r.z0&&z<=r.z1){const h=mix(r.a,r.b,(z-r.z0)/(r.z1-r.z0));if(h<=y+.5&&h>f)f=h;}return f;}
F.solids.push({x0:-1,x1:END,z0:-9.6,z1:0,top:0,y0:-.4}); // the floor of the whole storey
const onStairs=()=>fox.x>END+.1&&fox.y>STREET+.3;
function begin(k,quick){$('bNos').style.display='none';carTo(false);S.mode='walk';S.on='flat';F.g.visible=true;R.g.visible=false;scene.fog.near=40;scene.fog.far=190;K.U.uTow.value.copy(F.tower.userData.at);S.cp=k;const[x,y,z,r,v]=CPS[k];Object.assign(fox,{x,y,z,vx:0,vy:0,vz:0,ry:r,grounded:true});yaw=v;pitch=k===5?.16:k>=2?.34:.4;gy=y;S.dz=0;S.fall=0;S.zz=0;S.safe=k>1&&k<5;S.bed=false;S.carry=S.push=0;$('bUse').textContent='GET IN';F.stacks[3].h.visible=true;if(k<5){F.boxed(false);if(k<4)F.cart.to(CART.from);}else F.boxed(true,[43.35,-7.9,.3]);S.step=[0,2,3,3,3,4][k];rykerDone(S.step>=2);M.reset();foxG.rotation.set(0,r,0);eye.reset();arm=1;aim.set(x,y,z);lead[0]=lead[1]=0;blend=1;cut=null;quiet();noSkip(skip);document.body.classList.remove('cine');$('dark').style.opacity=quick?1:0;S.fade=quick?1:0;hush(false);theme('night');mood(true,0);$('bUse').style.display='none';$('bJump').style.display='';drawHP();goal();clear();if(F.gift.g)F.gift.g.visible=false;clockG.visible=true;pillow.visible=true;pillow.position.set(BED.x-.45,.76,BED.z);pillow.rotation.set(0,.2,0);thrown.visible=false;F.paw.visible=false;shy=null;}
const keys={};let sv=[0,0],stick=null,look=null,lx=0,ly=0;
function wish(){let x=sv[0],y=sv[1];const d=Math.hypot(x,y);if(d<.14)x=y=0;else{const m=Math.min(1,(d-.14)/.76);x*=m/d;y*=m/d;}x+=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);y+=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}return[x,y];}
function walk(dt){
  jumpBuf=Math.max(0,jumpBuf-dt);let[ix,iy]=wish();const fx=Math.sin(yaw),fz=Math.cos(yaw),slow=1-.55*cl(S.dz);let wx=fx*-iy-fz*ix,wz=fz*-iy+fx*ix;
  if(S.fall||S.zz){wx=wz=0;jumpBuf=0;}if(S.carry){wx*=.78;wz*=.78;jumpBuf=0;}
  const st=onStairs()&&fox.x>END+.3,tvx=wx*RUN*slow,tvz=wz*RUN*slow,dx=tvx-fox.vx,dz=tvz-fox.vz,dl=Math.hypot(dx,dz),wm=Math.hypot(wx,wz),rate=(fox.grounded?(wm>.05?ACC:FRIC):AIRACC*(wm>.05?1:.25))*dt;
  if(dl<=rate){fox.vx=tvx;fox.vz=tvz;}else{fox.vx+=dx/dl*rate;fox.vz+=dz/dl*rate;}
  fox.coyote=fox.grounded?.1:Math.max(0,fox.coyote-dt);if(jumpBuf>0&&fox.coyote>0&&!st){fox.vy=JUMP;fox.grounded=false;fox.coyote=0;jumpBuf=0;sfx('jump');}
  fox.vy-=G*dt;let nx=fox.x+fox.vx*dt,nz=fox.z+fox.vz*dt;
  if(st){ // on the fire escape you only go along: he keeps to the middle of the flight he needs
    const want=fox.y>-3.85?F.A:fox.y>-7.8?F.B:F.A;nx=fox.x+cl(want-fox.x,-1,1)*(1-Math.exp(-7*dt));if(fox.z>-9.5&&fox.y>-.3)nx=Math.max(nx,END+.75);nz=cl(nz,-17.4,fox.y>-3.9?-6.6:-7.6);fox.vx=0;}
  else{const c=F.cart,q=c.s,a=q.x0-FR-.004; // against the bar he pushes; it only goes one way, and slowly
    S.push=Math.max(0,S.push-dt);if(S.step===3&&fox.grounded&&!S.zz&&fox.vx>.4&&fox.vx>Math.abs(fox.vz)*.8&&nx>a&&fox.x<q.x0&&Math.abs(fox.z+7.9)<.62){const o=c.x;S.push=.12;fox.vx=Math.min(fox.vx,PUSH);c.to(Math.min(CART.to,Math.max(o,Math.min(o+fox.vx*dt,c.x+nx-a))));if(c.x===o)S.push=0;else if(c.x===CART.to)sfx('thud',.35);else if(Math.floor(o/.62)!==Math.floor(c.x/.62))sfx('settle',.5);nx=Math.min(nx,c.s.x0-FR-.004);fox.vz=mix(fox.vz,(-7.9-fox.z)*3,.3);nz=fox.z+fox.vz*dt;}
    if(hit(nx,fox.z,fox.y)){fox.vx=0;nx=fox.x;}}
  fox.x=nx;if(!st&&hit(fox.x,nz,fox.y)){fox.vz=0;nz=fox.z;}fox.z=nz;
  if(fox.y<STREET+.3){fox.x=cl(fox.x,44.5,55.2);fox.z=cl(fox.z,-38,-6);}
  const ny=fox.y+fox.vy*dt,f=fox.vy<=0?under(fox.x,fox.z,fox.y):-1e9;
  if(fox.vy<=0&&(ny<=f||fox.grounded&&fox.y-f<.42)){if(fox.vy<-8)sfx('land');if(fox.vy<-5)FX.dust(fox.x,f,fox.z,8,fox.y<-9||fox.z>0?0x7088b8:0x5a4a40);fox.y=f;fox.vy=0;fox.grounded=true;}else{fox.y=ny;fox.grounded=false;}
  const sp=Math.hypot(fox.vx,fox.vz);if(sp>.6)fox.ry+=turnTo(fox.ry,Math.atan2(fox.vx,fox.vz))*Math.min(1,13*dt);
  {const a=Math.floor(fox.anim/N);fox.anim+=strideRate(sp)*dt;if(fox.grounded&&sp>1.5&&Math.floor(fox.anim/N)!==a){sfx('step',st?.9:.6);if(fox.y<STREET+.3)FX.dust(fox.x,fox.y,fox.z,4,0x6078a8,.8);}}
  // off the balcony
  if(!S.fall&&fox.y<-2.4&&fox.x<END){S.fall=.001;sfx('throw',.6);}
  if(S.fall){S.fall+=dt;$('dark').style.opacity=ease(S.fall/.45);if(S.fall>.75){begin(S.step<=1?0:1,true);if(S.step===0){Object.assign(fox,{x:5,y:0,z:.95,ry:E});yaw=E;aim.set(5,0,.95);S.step=1;goal();}}return;}
  // the bears in the hall. In the light he gets drowsy; out of it he shakes it off
  if(S.safe&&Math.hypot(fox.x-CPS[S.cp][0],fox.z-CPS[S.cp][2])>.5)S.safe=false; // just woken up: he can stand there and pick his moment
  let seen=null;if(S.step===3&&!S.zz&&!S.safe)for(const b of F.bears)if(F.sees(b,fox)){seen=b;break;}
  S.dz=cl(S.dz+(seen?dt*1.15*seen.rate*(seen.rate>1?Math.max(1,D.see):D.see):-dt*.8),0,1);if(seen&&!S.was)sfx('radioOff',.7);S.was=!!seen;S.saw=seen;
  if(S.dz>=1&&!S.zz){S.zz=.001;S.naps++;sfx('radioOff',.6);}
  if(S.zz){S.zz+=dt;if(S.zz>1.5){begin(S.cp,true);S.dz=0;toast('The signal got through your earmuffs',2);return;}}
  // what comes next
  if(S.step===0&&fox.z>.35){S.step=1;goal();}
  if(S.step===1&&fox.x>8.5&&fox.z<-.9&&fox.grounded){play(RYKER,()=>{S.step=2;S.cp=1;Object.assign(fox,{x:12.6,z:-2.2,ry:2.6,vx:0,vz:0});yaw=2.45;after();});return;}
  if(S.step<=1&&fox.x>8.4&&fox.grounded&&S.cp<1)S.cp=1;
  if(S.step===2&&fox.z<-6.5){S.step=3;S.cp=2;goal();}
  if(S.step===3){if(fox.x>23.8&&S.cp<3&&!seen)S.cp=3;if(fox.x>36.3&&S.cp<4&&!seen)S.cp=4;hallway();if(cut)return;if(F.bears[2].out&&fox.x>END-.75&&Math.abs(fox.z+7.9)<.9){sfx('cardoor',.7);play(OUT,()=>{begin(5);});return;}}
  if(S.step===4&&fox.y<STREET+.4){S.step=5;goal();}
  const by=S.step===5&&Math.abs(fox.x-CARP.x)<2.6&&Math.abs(fox.z-CARP.z)<3.4;if(S.step!==3){$('bUse').style.display=by?'flex':'none';$('bUse').classList.toggle('hot',by);}if(by&&useReq)play(LEAVE,()=>go(0));useReq=false;if(S.step===4&&fox.y<-3)F.boxed(true,[43.75,-7.75,.5]);}
const PUSH=2.3;
// the last two bears: what to do is written at the top, and the button only shows when it would work
function hallway(){const b=F.bears[2],e=F.empty,near=!b.out&&!S.carry&&fox.x>36&&Math.hypot(fox.x-e.g.position.x,fox.z-e.g.position.z)<1.35,can=S.carry&&Math.hypot(fox.x-b.x,fox.z-b.z)<1.85,B=$('bUse');
  if(b.out)obj('Get to the end of the hall','Out to the fire escape');else if(S.carry)obj('Get to the end of the hall','Put the box over him');else if(S.cp>=4)obj('Get to the end of the hall','Pick up the empty box');else if(fox.x>24)obj('Get to the end of the hall','Push the cart and stay behind it');else goal();
  if(near||can)B.textContent=near?'PICK UP':'COVER';B.style.display=near||can?'flex':'none';B.classList.toggle('hot',near||can);$('bJump').style.display=S.carry?'none':'';if(!useReq||S.zz)return;useReq=false;
  if(near){S.carry=.001;Object.assign(e.s,{top:-9,y0:-9});sfx('settle',1);}else if(can)play(COVER,()=>{F.stacks[3].h.visible=true;S.carry=0;F.boxed(true,[42.85,-9.05,.18]);$('bJump').style.display='';Object.assign(fox,{x:41.95,y:0,z:-7.75,ry:E,vx:0,vz:0});yaw=E;after();hallway();});}
// both hands on the sides of it, held out in front of him
const boxAt=(x,y,z,ry,k=1)=>{const g=F.empty.g;g.position.set(x,y,z);g.rotation.set(0,ry,0);for(const s of['L','R']){const m=s==='L'?1:-1;V.set(m*.5,.42,-.12).applyAxisAngle(T3.set(0,1,0),ry);reachTo(s,[x+V.x,y+V.y,z+V.z],k,[-m,-.6,-.6]);}};
const after=()=>{S.mode='walk';eye.reset();arm=1;gy=fox.y;aim.set(fox.x,fox.y,fox.z);M.reset();goal();};

/* ---------- the bear he burned: he is always just behind. Look straight at him and he is gone ---------- */
// [when, x, y, z, facing, which way he ducks (x, z)]
const SPOTS=[[()=>S.step===2,8.95,1.0,1.6,-.6,0,.9],[()=>S.step===3&&fox.x<22,1.75,0,-6.9,E,0,-1.6],[()=>S.step===3&&fox.x>27&&fox.x<34,17.1,0,-7.6,E,.9,.6],[()=>S.step===4&&fox.y<-3.5,45.3,0,-7.1,2.4,-1.4,0],[()=>S.step===5,45.9,STREET+.06,-14.4,2.6,-1.3,0]];
let shy=null;const gone=new Set(),V=new THREE.Vector3(),V2=new THREE.Vector3(),Q=new THREE.Quaternion();
function follow(dt){if(!ash)return;burnt.scale.setScalar(.8);let i=SPOTS.findIndex((s,i)=>!gone.has(i)&&s[0]());if(shy&&shy.i!==i&&!shy.out)shy=null;if(!shy&&i>=0)shy={i,seen:0,out:0};if(!shy){burnt.visible=false;return;}const[,x,y,z,r,a,b]=SPOTS[shy.i],k=ease(shy.out/.45);burnt.visible=true;burnt.position.set(x+a*k,y+.51,z+b*k);burnt.rotation.set(0,r-E,0);burnt.scale.setScalar(.8);V.set(x,y+.6,z);const d=V.distanceTo(camera.position),dir=V2.copy(V).sub(camera.position).normalize(),c=dir.dot(camera.getWorldDirection(T3));if(!shy.out&&c>.9&&d<24)shy.seen+=dt;if((shy.seen>.75||Math.hypot(fox.x-x,fox.z-z)<4&&Math.abs(fox.y-y)<2)&&!shy.out)shy.out=.001;smoke.from(dt,burnt.position.x,y+1.05,burnt.position.z);if(shy.out&&(shy.out+=dt)>.5){gone.add(shy.i);shy=null;burnt.visible=false;}}
const T3=new THREE.Vector3();

/* ---------- driving ---------- */
const carTo=road=>{const c=F.wagon;if(!c)return;(road?ride:F.car).add(c.root);c.root.rotation.set(0,0,0);c.lights(road);c.roll(0);roadCar=road?c:null;}; // there is one car: it goes where it is needed
function go(i){carTo(true);S.mode='drive';S.on='road';S.max=S.hp=D.hp;S.inv=1;S.dz=0;S.zz=0;S.far=i;R.begin(i);F.g.visible=false;R.g.visible=true;cut=null;quiet();noSkip(skip);document.body.classList.remove('cine');scene.fog.near=55;scene.fog.far=230;K.U.uTow.value.copy(R.tower.userData.at);foxG.visible=true;$('dark').style.opacity=1;S.fade=1;S.lost=0;S.done=0;hush(false);theme('drive');$('bUse').style.display=$('bJump').style.display='none';$('bNos').style.display='flex';S.nh=S.nosed?0:7;drawHP();clear();blend=1;shy=null;hop=0;if(!i)S.hintT=6;}
let hop=0,nag=0,held_=0;
// what just happened on the road, seen and heard. Going fast is the reward; nothing pops up to say so
function happen(e){const C=R.C,c=Math.cos(C.h),n=Math.sin(C.h);if(e==='nos'){sfx('nos',.9);S.shake=Math.max(S.shake,.3);for(let i=0;i<14;i++)FX.bit(C.x-c*2.7,.4+C.y,C.z-n*2.7,-c*(3+Math.random()*7)+Math.random()*2-1,Math.random()*2,-n*(3+Math.random()*7)+Math.random()*2-1,.35,2,.13,0x58a8ff);}
  else if(e==='box'){sfx('boxes',.8);S.shake=Math.max(S.shake,.22);hop=Math.max(hop,.5);FX.dust(C.x+c*2.4,.4,C.z+n*2.4,10,0x8a7355,2.2);}else if(e==='close')sfx('whoosh',.7);else if(e==='jump')sfx('whoosh',.9);
  else if(e==='land'){sfx('thud',.7);S.shake=Math.max(S.shake,.45);hop=1;for(const q of[-1,1])FX.dust(C.x-c*1.4-n*q,.05,C.z-n*1.4+c*q,8,0x4c5a80,2.4);FX.burst(C.x-c*2,.15,C.z-n*2,14,3.4,0xffb860);}}
function driving(dt){const[X,Y]=wish(),C=R.C;S.inv=Math.max(0,S.inv-dt);nag-=dt;if(S.lost){S.lost+=dt;$('dark').style.opacity=ease((S.lost-.7)/.5);R.step(dt*.4,0,1);if(S.lost>1.3)go(S.far);return;}
  if(S.done){S.done+=dt;R.step(dt,0,.8);$('dark').style.opacity=ease((S.done-.6)/.8);if(S.done>1.6&&S.mode==='drive'){S.mode='over';onward();}return;}
  const h=R.step(dt,S.zz?0:X,S.zz?1:Y,!S.zz&&(nosReq||keys[' ']||keys.shift));{const b=$('bNos');b.style.setProperty('--n',C.nos.toFixed(3));b.classList.toggle('dry',C.nos<.1&&!C.burn);}if(C.burn){S.nosed=true;S.shake=Math.max(S.shake,.1);}for(const e of C.ev.splice(0))happen(e);if(h==='bump'&&S.inv<=0){S.hp--;S.hits++;S.inv=1.6;S.shake=.5;hop=1;ride.dip=-.17;ride.ram=1;sfx('crash',.8);FX.burst(R.C.x+Math.cos(R.C.h)*2,.8,R.C.z+Math.sin(R.C.h)*2,22,5,0xffd080);drawHP();if(S.hp<=0){S.lost=.001;toast('Too many knocks. Back to the last corner',2);}}else if(h==='rub'&&nag<=0){nag=.5;S.shake=Math.max(S.shake,.12);{const s=Math.sign(R.C.o)||1;FX.burst(R.C.x-Math.sin(R.C.h)*s,.4,R.C.z+Math.cos(R.C.h)*s,8,2.4,0xffb060);}hop=Math.max(hop,.4);sfx('thud',.3);}
  hop=Math.max(0,hop-dt*1.3);const inn=R.lit()&&!S.zz;S.dz=cl(S.dz+(inn?dt*3.4*D.see:-dt*.42),0,1);if(inn&&!S.was)sfx('radioOff',.7);S.was=inn;if(S.dz>=1&&!S.lost){S.lost=.001;S.naps++;toast('The signal got through your earmuffs',2);}
  S.far=Math.max(S.far,R.zone());S.hintT=(S.hintT||0)-dt;if(S.hintT<=0&&S.nh>0)S.nh=S.nosed?0:S.nh-dt;
  obj('Drive to Fuzz Tech Tower',S.hintT>-.7||S.nh>0?'':['Go around the vans','Pass them when the other side is clear','Stay out of the red signal','Take the ramps'][R.zone()]);
  if(C.s>LONG)S.done=.001;motor(cl(C.v/15,0,1.45)*(C.air?.55:1),1);}

/* ---------- the scenes. p, l: camera and what it looks at (q, m: phone upright); a second pair in p2, l2 is where it ends up ---------- */
let cut=null;const rest=()=>{for(const k in parts)parts[k].rotation.set(0,0,0);for(const k in M.bend)M.bend[k].value.set(0,0);parts.body.scale.set(1,1,1);M.sink=M.sway=0;M.toe.L=M.toe.R=0;};
const base=new THREE.Matrix4(),lieQ=new THREE.Quaternion().setFromRotationMatrix(base.makeBasis(new THREE.Vector3(0,0,-1),new THREE.Vector3(-1,0,0),new THREE.Vector3(0,1,0)));
// in bed. up: how far he has pushed the pillow off his face; turn: his head towards the nightstand; press: how hard he crams it down
function lie(up=0,turn=0,beat=0,press=0){rest();S.bed=true;foxG.position.set(BED.x+1.22,.76,BED.z);foxG.quaternion.copy(lieQ);for(const s of['L','R']){const m=s==='L'?-1:1,A=parts['arm'+s];const u=ease(up*(m>0?1.75:1.2));A.rotation.set(mix(-2.55-.1*beat,-.12,u),0,m*mix(.34-.07*beat,.24,u));M.bend['arm'+s].value.x=mix(-1.15-.12*beat,-.22,u);parts['leg'+s].rotation.set(-.03,0,m*.05);M.bend['leg'+s].value.x=.05;}parts.head.rotation.set(.12,turn,0);parts.tail.rotation.set(-1.2,0,0);const u=cl(up),bun=1-ease(u*2.6),rise=ease(u/.42),over=ease((u-.22)/.78);
  pillow.position.set(BED.x-.13-.13*bun-.22*over,1.04+.03*beat-.075*press+.17*rise-.41*ease((u-.4)/.6),BED.z-.57*over);pillow.rotation.set(-.55*Math.sin(N*cl((u-.08)/.92)),.12-.1*over,.1+.06*beat-.06*over);pillow.scale.set((1+.03*beat+.07*press)*(1-.27*bun),(1-.1*beat)*(1-.24*press)*(1+.25*bun),1+.03*beat);
  // Both hands hold it down over his ears. The one by the wall never lets go: it takes the pillow off him and stays on it. The other one comes down beside him, or goes where the shot sends it (hands)
  if(hero){hero.update();loose();hand('R',gripAt(1,V,ease((u-.02)/.3)),[1,-.2,mix(.9,.6,over)],1,1);const d=ease((u-.2)/.6);hand('L',mixV(gripAt(-1,V,ease(u/.3)),L_REST(),d,.12),[-1,mix(-.2,-.1,d),mix(.9,.35,d)],-1,1);}}
// where a hand goes on the pillow (e: how far he has slid it to the edge nearest his chest, to take hold of it. His near hand goes round under it instead, to push); a point on the way from a to b, with a bow in it; one hand put somewhere, palm down (flat: how far)
const gripAt=(m,v,e=0)=>{pillow.updateMatrixWorld(true);return pillow.localToWorld(m<0?v.set(GRIP[0],mix(GRIP[1]+.02,-.15,e),GRIP[2]+.17*Math.sin(N*e)):v.set(mix(GRIP[0],.4,e),mix(GRIP[1]+.02,.07,e),-m*mix(GRIP[2],.1,e)));},L_AT=new THREE.Vector3(),L_REST=()=>L_AT.set(BED.x+.31,REST_Y+.05,BED.z+.05),mixV=(a,b,k,bow)=>{a.lerp(b,k);const w=Math.sin(N*k);a.y+=bow*w;a.z+=bow*.8*w;return a;};
function hand(s,p,pole,m,flat){const h=hero.bones['hand'+s];h.quaternion.copy(h.r0);reachTo(s,[p.x,p.y,p.z],1,pole);press(h,m,flat);}
const REST_Y=1.0,GRIP=[.06,.11,.27],HANG=[-.5,-.2,.8],ELB=[1,-.2,.9],PQ=new THREE.Quaternion(),PM=new THREE.Matrix4(),PX=new THREE.Vector3(),PY=new THREE.Vector3(),PZ=new THREE.Vector3();
// a flat hand on the pillow: palm down, fingers towards the middle and the top of his head
const loose=()=>{room_=null;F.drummer(false);if(hero)for(const s of['L','R']){const h=hero.bones['hand'+s];if(!h.r0)h.r0=h.quaternion.clone();h.quaternion.copy(h.r0);}};
function press(h,m,k){PY.set(-HANG[0],-HANG[1],-HANG[2]*m).normalize();PX.set(0,m,0).addScaledVector(PY,-m*PY.y).normalize();PZ.crossVectors(PX,PY);PM.makeBasis(PX,PY,PZ);h.parent.updateWorldMatrix(true,false);h.parent.getWorldQuaternion(PQ).invert().multiply(SQ.setFromRotationMatrix(PM));h.quaternion.slerp(PQ,k);}
function stand(x,y,z,ry,dt,o={}){S.bed=false;foxG.rotation.set(0,foxG.rotation.y,0);Object.assign(fox,{x,y,z,vx:0,vz:0,vy:0,ry,grounded:true});if(o.v){fox.vx=Math.sin(ry)*o.v;fox.vz=Math.cos(ry)*o.v;fox.anim+=strideRate(o.v)*dt;}M.foxPose(dt,fox,RUN);if(talk>0){const e=ease(talk*3);parts.head.rotation.x+=.05*e*Math.sin(clock*8.3)+.02*e*Math.sin(clock*13.1);parts.head.rotation.z+=.035*e*Math.sin(clock*4.1);}if(o.head)parts.head.rotation.y+=o.head;if(o.nod)parts.head.rotation.x+=o.nod;if(o.tilt)parts.head.rotation.z+=o.tilt;if(o.body)o.body();if(hero){hero.update();if(o.after)o.after();if(o.reach)reachTo(o.side||'R',o.reach,o.k??1);}}
// a hand to a place in the world, and where that hand is
const reachTo=(side,p,k,pole)=>{if(k<.01||!hero)return;foxG.updateMatrixWorld(true);hero.reach(side,hero.root.worldToLocal(RP.set(...p)),k,pole);},RP=new THREE.Vector3(),AH=new THREE.Vector3(),AF=new THREE.Vector3(),AQ=new THREE.Quaternion(),AP=new THREE.Quaternion(),
  // point the fingers at something: turns the wrist k of the way from straight on
  aimHand=(side,p,k)=>{if(k<.01||!hero)return;const h=hero.bones['hand'+side];h.updateWorldMatrix(true,false);h.getWorldPosition(AH);h.parent.getWorldPosition(AF);AF.subVectors(AH,AF).normalize();AH.subVectors(p,AH).normalize();AQ.setFromUnitVectors(AF,AH);h.parent.getWorldQuaternion(AP);SQ.copy(AP).invert().multiply(AQ).multiply(AP);h.quaternion.slerp(SQ,k);},handAt=(side,v)=>{hero.root.updateMatrixWorld(true);return hero.bones['hand'+side].getWorldPosition(v);};
// sitting up in bed. k: 0 flat on his back, 1 upright; he turns about his hips and his legs stay under the blanket
function sit(k,turn,nod=0){rest();S.bed=true;const a=E*k;foxG.quaternion.copy(lieQ).multiply(SQ.setFromAxisAngle(T3.set(1,0,0),a));V.set(0,.46,0).applyQuaternion(foxG.quaternion);foxG.position.set(BED.x+.76-V.x,.78+.06*k-V.y,BED.z);for(const s of['L','R']){const m=s==='L'?-1:1;parts['leg'+s].rotation.set(-.03-a*.98,0,m*.05);parts['arm'+s].rotation.set(mix(-.2,.35,k),0,m*mix(.2,.3,k));M.bend['arm'+s].value.x=mix(-.3,-.35,k);}parts.head.rotation.set(.12*(1-k)+nod,turn,0);parts.body.rotation.y=turn*.3;parts.tail.rotation.set(-.5,0,0);if(hero){hero.update();hero.root.updateMatrixWorld(true);hero.bones.hips.getWorldPosition(V);foxG.position.x+=BED.x+.5-V.x;foxG.position.y+=.8-V.y;}}
const SQ=new THREE.Quaternion();let talk=0;
const beatAt=t=>{const h=drumHit();if(h>=0)return h;const q=(t/.448)%1;return Math.exp(-q*7);}; // the drum you hear; with the sound off, a steady beat
const wind_=t=>{tired=cl((t-3.5)/6)**1.25;drumK=t<9.8?1-.5*tired:0;}; // the drummer next door runs down
// the scene before anybody is awake: Fox under his pillow, the bear just a toy
let reach=1e4,air=1;const quiet_=t=>{air=0;lie(0,0,beatAt(t));clockG.position.y=.87+.012*beatAt(t);F.gift.look(0,.1);F.gift.eyes(0);F.gift.mast(0);F.gift.droop(0);F.spread(0);on_=0;};
const BX=STAND.x+.02,BZ=STAND.z;let tired=0,drumK=0,room_=null,thru=null,outside=null;const glow=flare(0xff9448,4.2,10.6,1.25,.35,F.g,0); // outside: 1 on the street .. 0 in Ryker's room, for the opening. thru: on the way from his room to Fox's. [the kitchen's own light, the flat's usual light, the fire]
// // room_: true while we are in there with him, so the wall is not in the way
// over his shoulder and into the fire. He does it twice tonight, the same way both times
// how each one ends up sitting in the fire: the close-up after the throw starts from exactly this
const SAT=.5; // the burnt one, sat in the same place
const LAND=[FIRE.x+.02,.43,FIRE.z-.3,-.2,-.25,.1];
const TOSS={p:[6.95,1.42,-1.95],l:[4.9,.98,-4.3],q:[7.45,1.6,-1.0],m:[4.4,1.05,-3.6]};
// Both hands on him, out in front, eye to eye. Then back past the hip, a step into it, and let go. The numbers are where the bear is, seen from Fox: across, up, ahead
const HELD=[[0,0,1.1,.46],[.42,0,1.13,.46],[.86,-.5,.86,-.16],[.96,-.46,.8,.02],[1.12,.02,1.24,.6]],REL=1.12,FLY=.46,BACK=.8; // seconds; BACK: when he starts to come forward
let ty=2.745;const TY=2.745,TOL=new THREE.Vector3(),fromFox=(x,y,z,v)=>v.set(fox.x+x*Math.cos(ty)+z*Math.sin(ty),y,fox.z-x*Math.sin(ty)+z*Math.cos(ty));
function path(t,v){let i=0;while(i<HELD.length-2&&t>HELD[i+1][0])i++;const a=HELD[i],b=HELD[i+1],k0=cl((t-a[0])/(b[0]-a[0])),k=i===1?ease(k0):i===2?k0*k0:i===3?k0*(2-k0)*.5+k0*.5:k0;return fromFox(mix(a[1],b[1],k),mix(a[2],b[2],k),mix(a[3],b[3],k),v);}
const DROP=1.95; // from Ryker's balcony to the street
function toss(t,dt,o,g,mine){ty=mine?TY:0;const X0=mine?4.4:10.6,Z0=mine?-3.06:.96;lids=0;redOn=0;tag.visible=false;pillow.position.set(BED.x-.47,.8,BED.z-.62);const HIT=REL+(mine?FLY:DROP),fire_=t>HIT;if(mine)char(.3*cl((t-HIT)/1.1));
  const wind=ease((t-.42)/.42)*(1-ease((t-BACK)/.26)),go=ease((t-BACK-.04)/.3),out=ease((t-1.35)/.5),fl=fire_?ease((t-HIT)/.09)*(1-ease((t-HIT-.3)/.5)):0,st=ease((t-BACK+.02)/.36),step=t>BACK-.02&&t<BACK+.34?1.05*Math.sin(N*cl((t-BACK+.02)/.36)):0,d=.34*st-.08*wind-.1*ease((t-HIT)/.35);
  fox.arm=0;const arms=t<REL?1:1-ease((t-REL-.16)/.42);
  if(t<REL)hold(-1,g);
  stand(X0+Math.sin(ty)*d,0,Z0+Math.cos(ty)*d,ty,dt,{v:step,nod:.1*wind-.16*fl+.05*(1-ease((t-.4)/.2)),head:.55*wind-.1*go*(1-out),
    body(){parts.body.rotation.y+=-.75*wind+.42*go*(1-out);parts.body.rotation.x+=-.12*wind+.3*go*(1-out)-.2*fl;for(const[q,m]of[['legL',1],['legR',-1]]){parts[q].rotation.x+=-.16*m*wind-.24*m*go*(1-ease((t-1.75)/.4));M.bend[q].value.x+=.22*wind+.2*go*(1-out);}parts.tail.rotation.y+=.5*wind-.6*go*(1-out);},
    after(){if(t<REL){path(t,thrown.position);TOL.copy(thrown.position);}else{const u=ease((t-REL)/.2);fromFox(mix(.02,.1,u),mix(1.24,1.5,u),mix(.6,.5,u),TOL);}
      const sx=.15*Math.cos(ty),sz=-.15*Math.sin(ty);if(arms>.02){reachTo('R',[TOL.x+sx,TOL.y,TOL.z+sz],arms);reachTo('L',[TOL.x-sx,TOL.y,TOL.z-sz],arms);}}});
  if(mine)on_=t<HIT?1:0;else ry_=t<HIT?1:0;const L=LAND;
  if(t<REL){const w=wind;thrown.rotation.set(-.9*w,ty+N-.9*w,.5*w);TH.copy(thrown.position);TR.copy(thrown.rotation);}
  else if(!mine){const e=Math.min(t,HIT)-REL;thrown.position.set(TH.x,TH.y+2.7*e-4.9*e*e,TH.z+2.9*e);thrown.rotation.set(TR.x+5*e,TR.y,TR.z+1.4*e);if(fire_)thrown.position.y=STREET+.3;}
  else{const k=cl((t-REL)/FLY),e=Math.max(0,t-HIT),b=e>0?.07*Math.exp(-e*9)*Math.abs(Math.sin(e*15)):0;thrown.position.set(mix(TH.x,L[0],k),mix(TH.y,L[1],k)+.4*4*k*(1-k)+b,mix(TH.z,L[2],k));thrown.rotation.set(mix(TR.x,L[3]+2*N,k),mix(TR.y,L[4]+2*N,k),mix(TR.z,L[5],k)+b*1.5);}
  // the picture goes with him to the fire
  if(mine){const k=ease((t-REL+.1)/.6);TOSS.m[0]=mix(4.4,4.95,k);TOSS.m[1]=mix(1.1,.8,k);TOSS.m[2]=mix(-3.5,-4.9,k);TOSS.l[0]=mix(4.7,4.85,k);TOSS.l[2]=mix(-4.0,-4.6,k);}
  if(!mine){if(t>1&&!o.a){o.a=1;sfx('throw');}if(fire_&&!o.b){o.b=1;sfx('thud',.4);FX.dust(TH.x,STREET+.1,TH.z+2.9*DROP,10,0x7088b8);}return;}
  flash=fire_?Math.exp(-(t-HIT)*2.2):0;if(t>1&&!o.a){o.a=1;sfx('throw');}if(fire_&&!o.b){o.b=1;FX.burst(FIRE.x,.5,-5.55,34,2.6,0xffa040);sfx('steam',.6);sfx('thud',.35);}}
// A: where he sits. from: which way he faced
function pickUp(t,dt,g,A,from,fx,fz,ry){ty=ry;const c=ease((t-.05)/.38),u=ease((t-.62)/.55),tug=.035*Math.sin(N*cl((t-.42)/.22)),sw=t>.62?Math.exp(-(t-.62)*2.6)*Math.sin((t-.62)*9):0;fox.x=fx;fox.z=fz;fromFox(0,1.1,.46,TOL);
  const x=mix(A[0],TOL.x,u),y=mix(A[1]+.2,TOL.y,u)+.1*Math.sin(N*u)-tug,z=mix(A[2],TOL.z,u);let d=ry+N-from;d=((d+N)%(2*N)+2*N)%(2*N)-N;
  stand(fx,0,fz,ry,dt,{nod:.2*c*(1-u),body(){parts.body.rotation.x+=.3*c*(1-u)-.06*Math.sin(N*u);for(const[q,m]of[['legL',1],['legR',-1]])parts[q].rotation.x-=.1*m*c;},
    after(){const w=.15+.1*(1-c),X=w*Math.cos(ry),Z=-w*Math.sin(ry);reachTo('R',[x+X,y,z+Z],c);reachTo('L',[x-X,y,z-Z],c);}});
  if(t>.42){hold(-1,g);thrown.position.set(x,y,z);thrown.rotation.set(0,from+d*u,.22*sw);}return u;}
// a camera that never stops: [when, where (x, y, z), looking at (x, y, z)], eased through every point
const UPR={0:[0,-7.5,-10.2,11.6,20,-7.4,9.4],3.6:[3.6,-1.6,-10.2,11.8,15,-8,5],5.8:[5.8,4,-9,13.4,9.4,-7,1],8:[8,7.6,-5,14.2,7.9,-3.6,0],10:[10,9.6,.2,11.8,10,.8,-.5]},PULL=[[0,-6,-10.3,11.2,20,-9.4,5.4],[3.6,.6,-10.3,10.4,21,-9.2,4.6],[5.8,5.4,-9.3,11,14.5,-7.4,1.4],[8,8.9,-5.2,11.6,9.6,-3.4,0],[10,10.2,.2,9.8,10.5,.9,-.5],[11.7,10.6,1.6,5,10.7,1.15,-2.8],[13.2,10.65,1.62,.7,10.9,1.06,-4.2],[14.7,10.7,1.5,-1.55,10.95,1.02,-4.2],[17.4,10.75,1.5,-2.0,10.95,1.0,-4.2],[19,9.6,1.55,-.55,10.7,1.15,-4.0],[20.5,8.75,1.55,.42,9.6,1.22,-4],[21.8,8.42,1.55,.9,8.62,1.28,-4],[23.1,8.2,1.55,.88,8.36,1.28,-4],[23.9,7.88,1.55,.9,8.03,1.25,-4],[25.2,6.7,1.55,-.2,7.6,1.3,-2.6],[26.5,5.6,1.6,-1.1,7.4,1.35,-2.3],[27.8,4.9,1.7,-1.5,6.4,1.2,-3.9],[29,4.0,1.85,-1.95,3.9,1.1,-5],[31,2.5,2.05,-3.05,.95,.82,-4.75]],PULLUP=PULL.map(k=>UPR[k[0]]||(k[0]===19?[19,9.6,1.55,-.55,11.2,1.15,-4]:k[0]===20.5?[20.5,8.75,1.55,.42,10.7,1.15,-3.8]:k[0]===31?[31,2.3,2.7,-2.6,.95,.8,-4.75]:k)),IN=13.4; // it ends where the next shot begins, upright or not. IN: through his balcony door
// nearly a second longer over the street, all of it while the signs go by
const LATE=.9,slowly=t=>t-LATE*ease((t-3)/6);
const GL=[0,0,0,0,0,0],glide=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],d=b[0]-a[0],u=cl((t-a[0])/d),z=K[i-1]||a,y=K[i+2]||b,u2=u*u,u3=u2*u;for(let n=1;n<7;n++){const m0=i?(b[n]-z[n])/(b[0]-z[0])*d:0,m1=K[i+2]?(y[n]-a[n])/(y[0]-a[0])*d:0;GL[n-1]=(2*u3-3*u2+1)*a[n]+(u3-2*u2+u)*m0+(3*u2-2*u3)*b[n]+(u3-u2)*m1;}return GL;};
const OPEN=[
  // One unbroken move: a street that does as it is told, up past all those windows, in at the only one that does not, sideways past the end of the wall, Fox's cupboards jumping to the same beat, and across to Fox in bed.
  // Nothing on the street moves but the rain and a sheet of paper. The drums start as a thud somewhere up there and get clearer all the way, so by the tower we know exactly who is making the noise.
  // Past the wall, never through it: looked at through a hole it reads as a window
  {s:31+LATE,path:PULL,pathUp:PULLUP,f(real){const t=slowly(real),G=glide(PULL,t),X=G[0],up=cl((G[1]+10.3)/11.8),in_=t<IN||X>8.25;outside=t<IN+.6?1-ease((t-IN+.9)/1.5):null;thru=[ease((t-19)/2),ease((t-25.4)/1.1),ease((t-26.3)/1.2)];tired=reach=0;quiet_(t);
     drumK=t<2.6?0:t<IN?.07+.8*up*up*(.45+.55*ease((t-9)/4)):in_?.95:1;room_=t<IN?(t<11?-1:0):in_||null;wind(t<IN?.13*(1-ease((t-10)/3)):0);F.litter(t,camera.position);
     const p=drumPos(),h=beatAt(t);F.drummer(true,p<0?t/.115:p);F.poster(t,h);F.mouse.update(t,h,camera.position.x,camera.position.z);glow.material.opacity=t<IN?(.16+.4*h)*(1-ease((t-11)/1.6)):0;
     if(t>19&&X<7.6&&t<28&&h>.7&&t-this.d>.3){this.d=t;for(let i=0;i<4;i++)FX.burst(7.45,2.7,-2.7+Math.random()*2.3,2,.35,0x8088a8);sfx('rattle',.25);}},do(){this.d=-1;F.crash(0);}},
  {s:5,p:[2.5,2.05,-3.05],l:[.95,.82,-4.75],q:[2.3,2.7,-2.6],m:[.95,.8,-4.75],p2:[2.3,1.95,-3.2],l2:[.9,.84,-4.75],q2:[2.15,2.55,-2.75],m2:[.9,.82,-4.75],f(t){drumK=.9;
     // no words: he crams the pillow down harder and shakes his head into it, then gives up. A groan goes here once voices are recorded (from 1.5, about two seconds)
     const g=ease((t-1.4)/.35)*(1-ease((t-3.1)/.8));lie(0,Math.sin(t*2.2)*.12*(1-g)+.34*g*Math.sin((t-1.4)*7.5),beatAt(t)*(1-.6*g),g);}},
  // the gift by the bed. A toy, that is all, and not for long: nothing about it moves
  {s:3.6,p:[2.0,1.36,BZ+1.25],l:[BX+.05,1.16,BZ],q:[1.85,1.4,BZ+1.45],m:[BX+.05,1.12,BZ],f(t){drumK=.9;quiet_(t);}},
  // Fuzz Tech Tower, on the hour: the first wave of the night
  {s:5.6,p:[60,14,-6],l:[300,84,-96],q:[60,14,-6],m:[300,80,-96],p2:[66,16,-8.5],l2:[300,96,-96],q2:[66,16,-8.5],m2:[300,92,-96],f(t){drumK=0;quiet_(t);air=ease((t-1.6)/.5);reach=cl((t-1.7)/3.4)*190;if(t>1.65&&!this.a){this.a=1;sfx('radioOff',.8);}},do(){this.a=0;}},
  // it goes down the street, and in window after window an antenna comes up
  {s:5.8,p:[58.4,-1.6,-17.5],l:[66.4,-.6,-30],q:[57.4,-1.6,-17],m:[66,-.4,-30.5],p2:[59,-1.2,-19],l2:[66.4,-.2,-31],q2:[58,-1.2,-18.6],m2:[66,0,-31.5],f(t){drumK=0;quiet_(t);air=1;reach=222+46*cl((t-.5)/4.4);}},
  {s:7.6,p:[1.75,1.3,BZ+1.1],l:[BX,1.27,BZ],q:[1.72,1.3,BZ+1.25],m:[BX,1.25,BZ],p2:[1.5,1.34,BZ+.84],l2:[BX,1.34,BZ],q2:[1.5,1.34,BZ+.98],m2:[BX,1.33,BZ],f(t){air=1;reach=1e4;lie(0,0,0);const on=ease((t-2.9)/.5);F.gift.mast(ease((t-.7)/.5));F.gift.take(t,ease((t-1.3)/.3)*(1-ease((t-3)/.4)));on_=on;F.gift.eyes(on*(.8+.2*Math.sin(t*4)));F.gift.look(0,.1-.1*on);redOn=on;wind_(t);if(t>.75&&!this.a){this.a=1;sfx('tick',.8);}if(t>2.9&&!this.b){this.b=1;sfx('radioOff',.8);}},do(){this.a=this.b=0;}},
  // the signal gets as far as his earmuffs and slides off them. The drums run down and stop
  {s:5.8,p:[1.75,1.62,-3.62],l:[.62,.98,-4.72],q:[1.8,2.0,-3.4],m:[.68,.95,-4.72],p2:[1.62,1.55,-3.74],l2:[.6,.99,-4.72],q2:[1.68,1.9,-3.52],m2:[.66,.96,-4.72],f(t){wind_(t+7.6);lie(0,.1*Math.sin(t*1.7)*(1-ease((t-2.9)/.4)),drumK?beatAt(t)*(1-.6*tired):0);redOn=.8;F.gift.eyes(.9);sig(t+1.5,.9,true);}},
  // pillow off, one side lifted to listen. That lets the signal in, and his eyes go. It slips back on, and he is wide awake
  {s:7.2,p:[2.2,1.66,-3.5],l:[.72,.97,-4.72],q:[2.1,2.15,-3.1],m:[.78,.92,-4.72],p2:[1.85,1.5,-3.72],l2:[.64,.97,-4.72],q2:[1.9,1.95,-3.3],m2:[.72,.94,-4.72],f(t){drumK=0;const up=ease((t-2.25)/.45)*(1-ease((t-5.3)/.16)),in_=ease((t-3.1)/.8)*(1-ease((t-5.35)/.1));lids=t<3.4?0:.78*ease((t-3.4)/1.5)*(1-ease((t-5.36)/.12));lie(cl((t-.4)/1.1),.1+.1*up+.25*ease((t-6)/.8),0);lift(up);
      // his near hand: off the pillow, straight to the earmuff, and when his eyes go it slides off again
      if(hero){hero.root.updateMatrixWorld(true);const a=ease((t-.75)/1.05),b=ease((t-4.35)/.95);muffs.localToWorld(HL.set(-.33*CUP,.03,.04));mixV(gripAt(-1,V,ease((t-.4)/.33)),HL,a,.1);mixV(V,L_REST(),b,.1);hand('L',V,[mix(mix(-1,-.75,a),-1,b),mix(mix(-.2,0,a),-.1,b),mix(mix(.9,1,a),.35,b)],-1,Math.max(1-a*1.5,b));aimHand('L',muffs.localToWorld(V.set(.02,.12,0)),ease((a-.45)/.55)*(1-b)*.8);}
      redOn=.8;F.gift.eyes(.9);F.gift.look(.2,0);sig(t+1,.75+.25*in_,!(in_>.02));if(t>5.32&&!this.a){this.a=1;sfx('settle',.7);}},do(){this.a=0;},say:[[2.7,'FOX','He stopped\u2026']]},
  // through his eyes: it turns its head to look at him
  {s:3.2,p:[1.12,1.16,-4.3],l:[BX,1.3,BZ],q:[1.16,1.14,-4.5],m:[BX,1.28,BZ],f(t){lids=0;lie(1,.85,0);redOn=1;F.gift.eyes(1);F.gift.look(1.45*ease((t-.4)/1.2),.02);}},
  // bolt upright. They look at each other
  {s:4.4,p:[.42,1.72,BZ+1.25],l:[1.15,1.2,-4.6],q:[.4,1.75,BZ+1.6],m:[1.1,1.2,-4.5],p2:[.48,1.68,BZ+1.12],l2:[1.15,1.2,-4.6],q2:[.46,1.7,BZ+1.45],m2:[1.1,1.2,-4.5],f(t){lids=0;F.gift.eyes(1);F.gift.look(1.45,.02);const k=ease(t/.42),o=.1*Math.exp(-Math.max(0,t-.42)*6)*Math.sin(Math.max(0,t-.42)*17);F.spread(.3*k);sit(k+o,-1.5*ease((t-.35)/.35),.06-.1*ease((t-.9)/.25)+.13*ease((t-2.5)/.35)+.02*Math.sin(t*9)*(talk>0));pillow.position.set(BED.x-.47,.8,BED.z-.62);pillow.scale.set(1,1,1);if(t>.05&&!this.a){this.a=1;sfx('settle',.8);}},do(){this.a=0;},say:[[1.25,'FOX','What in the world\u2026']]},
  // and that is enough of that
  {s:1.55,p:[2.5,1.42,BZ+1.5],l:[1.0,1.16,BZ-.1],q:[2.7,1.5,BZ+2.0],m:[1.05,1.16,BZ-.1],f(t,dt){F.spread(1);const u=pickUp(t,dt,F.gift.g,[BX,.78,BZ],.95,1.34,BZ-.08,-E);F.gift.look(1.45*(1-ease((t-.6)/.5)),0);if(t>.62){if(tag.parent!==scene){scene.attach(tag);this.y=tag.position.y;}const e=t-.62;tag.position.y=Math.max(.03,this.y-1.7*e*e);tag.position.z+=dt*.25;tag.rotation.x=-.16-1.1*ease(e*2);tag.rotation.z=.25*Math.sin(e*9);}if(t>.4&&!this.a){this.a=1;sfx('settle',.6);}},do(){this.a=0;}},
  // over his shoulder and into the fire
  {s:3.1,...TOSS,f(t,dt){toss(t,dt,this,F.gift.g,true);},do(){this.a=this.b=0;},say:[[.2,'FOX','To Sheol with you!! Weirdo bear...']]},
  // it goes on sending for a moment. Then the antenna melts
  {s:3.7,p:[FIRE.x-.75,.85,-4.0],l:[FIRE.x,.5,-5.5],q:[FIRE.x-.6,.95,-3.6],m:[FIRE.x,.5,-5.5],p2:[FIRE.x-.62,.8,-4.2],l2:[FIRE.x,.5,-5.5],q2:[FIRE.x-.5,.9,-3.8],m2:[FIRE.x,.5,-5.5],f(t,dt){low=.3;char(mix(.3,.84,ease(t/3.4)));flash=.1*Math.exp(-t*2);stand(4.5,0,-3.3,TY,dt);hold(-1);thrown.position.set(...LAND.slice(0,3));thrown.rotation.set(...LAND.slice(3));const d=ease((t-.8)/1.3);F.gift.droop(d*1.9);on_=t<1.7?(Math.sin(t*31)*Math.sin(t*13)>-.3-d?1-d:0):0;F.gift.eyes(on_*.9,.75*ease((t-2.35)/.5)*(t<2.6?.5+.5*Math.sin(t*40):1));F.gift.look(-.3*ease((t-.4)/.6),.3*d*(1-.7*ease((t-2.4)/.5)));if(Math.random()<dt*7)FX.burst(FIRE.x+(Math.random()-.5)*.5,.5,-5.4,1,1,0xffa040);if(t>.75&&!this.a){this.a=1;sfx('radioOff',.6);}},do(){this.a=0;}},
  {s:6.3,p:[5.80,1.42,-1.88],l:[4.60,1.22,-3.18],q:[5.70,1.42,-1.53],m:[4.60,1.2,-3.18],p2:[5.95,1.42,-1.68],l2:[4.70,1.22,-3.08],q2:[5.85,1.42,-1.28],m2:[4.70,1.2,-3.08],f(t_,dt){const t=t_+1.5;flash=.12*Math.max(0,Math.sin(t*9));thrown.visible=false;const w=t>6.7?cl((t-6.7)*2.4)*1.1:0,x=this.x+=w*dt*Math.sin(.1),a=ease((t-2)/.7),b=ease((t-6.2)/.5);stand(x,0,this.z+=w*dt*Math.cos(.1),mix(mix(TY,1.25,a*.55),.1,b),dt,{v:w,head:.55*ease((t-2)/.4)*(1-b)-.0,tilt:-.1*ease((t-2.6)/.4)*(1-b),nod:-.04});},do(){this.x=4.5;this.z=-3.3;},say:[[1.4,'FOX','Ryker never stops before midnight.'],[3.5,'FOX','I better go over and check on him.']]},
  // he is on his way out. Behind his back, right where the bear landed, something black sits up in the flames, stands, and climbs out over the grate. All of it here, in his room, before we go next door
  {s:6.3,p:[6.95,1.42,-1.95],l:[4.85,.98,-4.6],q:[7.45,1.6,-1.0],m:[4.95,.8,-4.9],p2:[6.3,1.12,-2.95],l2:[4.62,.6,-5.25],q2:[6.5,1.2,-2.4],m2:[4.9,.65,-5.3],f(t0,dt){const t=t0-2;low=.16;redOn=0;hold(-1);F.gift.eyes(0);thrown.visible=false;this.z+=1.35*dt;foxG.visible=this.z<1.2;stand(this.x,0,Math.min(this.z,1.2),-.06,dt,{v:1.35});burnt.visible=true;
      const wake=ease((t-.1)/.3),u=ease((t-.8)/.7),h=cl((t-2.35)/.5),d=t>2.85?Math.exp(-(t-2.85)*7)*Math.cos((t-2.85)*22):0,sq=t<2.35?.1*ease((t-2.05)/.3):-.12*Math.sin(N*h)+.16*d,jolt=t>.1?Math.exp(-(t-.1)*5)*Math.sin((t-.1)*26):0;ash?.userData.eyes(.25+.75*wake);
      burnt.position.set(mix(LAND[0],FIRE.x-.12,h),SAT+.13*u*(1-h)-.05*(t<2.35?ease((t-2.05)/.3):0)*(1-h)+.3*4*h*(1-h)*.8+(.31-SAT)*h-.06*d,mix(LAND[2],-4.93,h));burnt.rotation.set(-.16*Math.sin(N*h)+.05*jolt,-E-.25+.45*ease((t-3.1)/.4),.06*Math.sin(t*5)*u*(1-h)-.3*(1-wake)+.08*jolt);burnt.scale.set(.6*(1+sq*.6),.6*(1-sq),.6*(1+sq*.6));smoke.from(dt,burnt.position.x,burnt.position.y+.5,burnt.position.z);
      if(t>.1&&!this.e){this.e=1;sfx('settle',.5);}if(t>.9&&!this.c){this.c=1;sfx('settle',.4);FX.burst(FIRE.x,.45,-5.5,12,1.6,0xffa040);}if(t>2.83&&!this.a){this.a=1;sfx('thud',.35);FX.burst(FIRE.x,.15,-4.95,8,1.4,0xff8030);}},do(){this.a=this.c=this.e=0;this.x=4.35;this.z=-3.1;}}];
// the gift in his hand. k: how far it hangs from the hand rather than standing where it stood; -1 lets go
const GP=new THREE.Vector3(),HL=new THREE.Vector3(),TH=new THREE.Vector3(),TR=new THREE.Euler();
function hold(k,g=F.gift.g){if(!g)return;if(g.parent!==thrown){thrown.add(g);g.position.set(0,-.2,0);g.rotation.set(0,0,0);}g.visible=thrown.visible=true;if(k<0)return;if(hero)handAt('R',thrown.position);thrown.position.y-=.2;thrown.rotation.set(.2,foxG.rotation.y+.4,.15);}
let redOn=0,flash=0,on_=0,low=1; // low: the fire turned down for whoever is sitting in it
// // on_: the gift bear is sending
const RX=F.DR.x,RZ=F.DR.z;
// Ryker, as he sleeps. k: how hard he is being shaken
let ryAt=null;const shakeR=(t,k)=>{if(!F.ryker)return;const b=F.ryker.bones;ryAt??={x:F.rk.position.x,q:['spine','chest','head'].map(n=>b[n].quaternion.clone())};const a=k*Math.sin(t*17),l=k*Math.sin(t*17-1.2);F.rk.position.x=ryAt.x+.014*a;
  for(const[i,n,x,y,z]of[[0,'spine',.03*k,.08*a,.11*a],[1,'chest',0,.08*a,.07*a],[2,'head',.1*l,-.12*l,-.3*l]])b[n].quaternion.copy(ryAt.q[i]).multiply(SQ.setFromEuler(T_E.set(x,y,z)));},T_E=new THREE.Euler(),
  // Fox beside him with a hand on his shoulder and one on his back. k: how far he has reached, h: how hard he is shaking
  at_R={x:RX-.56,z:RZ-.9},onHim=(t,k,h)=>({body(){const a=h*Math.sin(t*17-.4);parts.body.rotation.x+=.34*k;parts.body.rotation.y+=.1*a;parts.head.rotation.x-=.08*k;for(const[q,m]of[['legL',1],['legR',-1]]){parts[q].rotation.x-=.13*m*k;M.bend[q].value.x+=.12*k;}},
    after(){if(k<.02||!F.ryker)return;const b=F.ryker.bones;F.rk.updateMatrixWorld(true);if(!ryAt.p){const q=b.chest;ryAt.p=[[-.14,.17,.13],[-.03,.21,-.1]].map(v=>q.worldToLocal(q.getWorldPosition(new THREE.Vector3()).add(V.set(...v))));}reachTo('L',b.chest.localToWorld(P1.copy(ryAt.p[0])),k,[-1,-.3,-.2]);reachTo('R',b.chest.localToWorld(P2.copy(ryAt.p[1])),k,[1,-.3,-.2]);}}),P1=new THREE.Vector3(),P2=new THREE.Vector3();
let ry_=1; // how strongly his bear sends
const RYKER=[
  {s:3.4,p:[11.6,1.75,-.15],l:[RX-.15,.95,RZ],q:[11.3,2.0,.7],m:[RX-.62,1.0,RZ],p2:[11.45,1.68,-.4],l2:[RX-.15,.93,RZ],q2:[11.25,1.9,.45],m2:[RX-.6,1.0,RZ],f(t,dt){const w=t<1.5?1.1*Math.min(1,(1.5-t)*3):0;stand(this.x,0,this.z-=w*dt,mix(N,2.85,ease((t-1)/.5)),dt,{v:w,nod:.1*ease((t-1.5)/.5),tilt:.1*ease((t-1.6)/.4)});},do(){this.x=10.05;this.z=-.75;ry_=1;F.crash(0);},say:[[1.5,'FOX','Uh oh.']]},
  // a hand on his shoulder. Nothing. A bit more of a shake, and the only thing that wakes up is a cymbal
  {s:6.4,p:[RX+1.95,1.72,RZ-1.05],l:[RX-.3,1.08,RZ-.42],q:[RX+2.5,1.9,RZ-1.0],m:[RX-.3,1.08,RZ-.42],p2:[RX+1.8,1.66,RZ-1.0],l2:[RX-.3,1.08,RZ-.42],q2:[RX+2.35,1.84,RZ-.95],m2:[RX-.3,1.08,RZ-.42],f(t,dt){const k=ease((t-1.5)/.4)*(1-ease((t-4.55)/.3)),h=k*(.55*ease((t-2)/.15)*(1-ease((t-2.75)/.2))+1.15*ease((t-3.25)/.15)*(1-ease((t-4.3)/.25)));shakeR(t,h);stand(at_R.x,0,at_R.z,1.25,dt,{nod:.14*(1-ease((t-4.45)/.2)),head:-1.0*ease((t-4.55)/.2)*(1-ease((t-5.8)/.3)),...onHim(t,k,h)});
      const c=cl((t-3.75)/.62);F.crash(t<4.37?c*c:1-.05*Math.exp(-(t-4.37)*7)*Math.abs(Math.sin((t-4.37)*13)));if(t>4.35&&!this.a){this.a=1;sfx('crash',.4);}},do(){this.a=0;},say:[[.4,'FOX','Ryker, you back on the sauce?']]},
  // and what is sitting on his amp
  {s:5,p:[12.6,1.35,-4.15],l:[13.5,1.42,-5.5],q:[12.45,1.35,-3.9],m:[13.5,1.42,-5.5],p2:[12.72,1.36,-4.4],l2:[13.5,1.43,-5.5],q2:[12.55,1.36,-4.15],m2:[13.5,1.43,-5.5],f(t,dt){shakeR(0,0);F.crash(1);stand(at_R.x,0,at_R.z,1.25,dt);redOn=1;F.ryb.eyes(1);F.ryb.look(mix(.7,-.35,ease((t-.9)/1.2)),0);},say:[[.6,'FOX','Wait a minute, you got one of those weirdo bears too?']]},
  // off the amp
  {s:1.6,p:[12.2,1.55,-3.5],l:[13.1,1.2,-5.4],q:[12.3,1.65,-2.8],m:[13.1,1.2,-5.4],f(t,dt){redOn=1;pickUp(t,dt,F.ryb.g,[13.5,.96,-5.5],-.5,12.72,-5.46,E);F.ryb.look(-.35*(1-ease((t-.5)/.4)),0);if(t>.4&&!this.a){this.a=1;sfx('settle',.6);}},do(){this.a=0;}},
  // off the balcony with it. Over the rail, and all the way down
  {s:1.5,p:[8.3,1.62,3.35],l:[10.65,1.15,1.45],q:[8.0,1.9,4.4],m:[10.6,1.15,1.35],f(t,dt){redOn=0;toss(t,dt,this,F.ryb.g,false);},do(){this.a=this.b=0;},say:[[.7,'FOX','To Gehenna!!']]},
  {s:2.5,keep:true,p:[9.7,2.7,1.5],l:[10.75,-7,5.6],q:[9.8,3.0,1.5],m:[10.7,-7,5.6],f(t,dt){toss(t+1.5,dt,this,F.ryb.g,false);},do(){this.a=1;this.b=0;}},
  // back to Ryker. Still out: it was never only the one bear
  {s:3.6,p:[RX+1.95,1.72,RZ-1.05],l:[RX-.3,1.08,RZ-.42],q:[RX+2.5,1.9,RZ-1.0],m:[RX-.3,1.08,RZ-.42],p2:[RX+1.8,1.66,RZ-1.0],l2:[RX-.3,1.08,RZ-.42],q2:[RX+2.35,1.84,RZ-.95],m2:[RX-.3,1.08,RZ-.42],f(t,dt){ry_=0;low=1;burnt.visible=false;F.ryb.g.visible=false;foxG.visible=true;const k=ease((t-.4)/.3)*(1-ease((t-2.7)/.35)),h=.7*ease((t-.8)/.15)*(1-ease((t-2)/.25));shakeR(t,h);stand(at_R.x,0,at_R.z,1.25,dt,{nod:.12,...onHim(t,k,h)});redOn=0;},say:[[.35,'FOX','Ryker?']]},
  // and the light under it all is still coming in from the hall, through the open door
  {s:3.6,p:[13.0,1.55,-2.5],l:[14.6,1.1,-7],q:[13.3,1.6,-1.9],m:[14.55,1.15,-7],p2:[13.35,1.52,-3.3],l2:[14.6,1.1,-7],q2:[13.6,1.56,-2.8],m2:[14.55,1.15,-7],f(t,dt){ry_=0;stand(at_R.x,0,at_R.z,1.25,dt);redOn=2.4+1.6*Math.sin(t*3.2);if(t>.3&&!this.a){this.a=1;sfx('radioOff',.4);}},do(){this.a=0;},say:[[1,'FOX','There\u2019s more of them?']]}];
const TW=F.tower.userData.at;
const OUT=[
  {s:5,ez:1,p:[48.6,1.5,-9.2],l:[45.2,1.05,-8.2],q:[49.2,1.5,-9.4],m:[45.2,1.0,-8.2],p2:[61.5,-.6,-10.5],l2:[44,-3,-20],q2:[68,-.6,-11],m2:[44,-3,-19],f(t,dt){stand(45.3,0,-8,E,dt);},say:[[1.3,'FOX','Oh, man. Everybody\u2019s got one.']]},
  {s:6.8,p:[43.2,2.5,-3.6],l:[90,14,-24],q:[42.6,2.4,-4.6],m:[90,17,-24],f(t,dt){stand(45.6,0,-8.1,1.95,dt,{head:-.05});},say:[[1.1,'FOX','It looks like the signal is coming from Fuzz Tech.'],[4,'FOX','We should go check it out.']]}];
// the bear's hops: from a to b, h high. He squashes before he goes and as he lands. Returns the stretch
const hopTo=(t,t0,d,a,b,h,out)=>{const k=cl((t-t0)/d),e=t-t0-d,q=k<=0?-.16*ease((t-t0+.22)/.22):k<1?.13*Math.sin(N*k):-.2*Math.exp(-e*9)*Math.cos(e*20);if(t>t0-.22)out.set(mix(a[0],b[0],k),mix(a[1],b[1],k)+4*h*k*(1-k),mix(a[2],b[2],k));return t>t0-.22?q:0;};
// he puts it over him and slides the two of them out of the way. Nobody says anything
const COVER=[{s:4.9,p:[40.1,1.6,-9.0],l:[42.8,.98,-8.0],q:[39.5,1.7,-8.75],m:[42.8,.85,-7.75],p2:[40.3,1.45,-8.55],l2:[42.85,.92,-8.55],q2:[40.1,1.45,-8.2],m2:[42.85,.75,-8.45],f(t,dt){
  F.stacks[3].h.visible=false; /* the camera stands where that stack is */const b=F.bears[2],up=ease(t/.55),dn=ease((t-.75)/.22),sh=ease((t-1.75)/.95),bz=mix(-7.9,-9.05,sh),r=.18*sh+.1*ease((t-3.3)/.13)-.16*ease((t-4)/.13),on=t>.9;
  const w=t>1.75&&t<2.7?1.2:0,fz=t<1.75?mix(-7.35,-6.98,ease((t-1.05)/.6)):mix(-6.98,-8.13,sh),ry=t<1.75?mix(2.2,N,ease((t-1.05)/.6)):N,fx=mix(42.05,42.85,ease((t-1.05)/.6));
  stand(fx,0,fz,ry,dt,{v:w,after(){const k=1-ease((t-1.0)/.12)*(1-ease((t-1.5)/.25))-ease((t-2.75)/.25);
    if(!on){const c=ease((t-.1)/.6);boxAt(mix(fx+Math.sin(ry)*.74,43.1,c),mix(.3,1.12,up)*(1-dn),mix(fz+Math.cos(ry)*.74,-7.9,c),ry+(E-ry)*c,1-.9*dn);}
    else if(k>0)for(const s of['L','R'])reachTo(s,[fx+(s==='L'?.2:-.2),.8,bz+.52],cl(k),[s==='L'?1:-1,-1,.4]);}});
  if(on){if(!this.a){this.a=1;sfx('thud',.6);FX.dust(43.1,0,-7.9,10,0x8a7355,1.4);}F.boxed(true,[mix(43.1,42.85,sh),bz,r]);F.empty.glow(.62+.38*Math.sin(t*5));}
  for(const[n,T]of[['b',1.8],['c',2.25],['d',3.3],['e',4]])if(t>T&&!this[n]){this[n]=1;sfx('settle',.7);}},do(){this.a=this.b=this.c=this.d=this.e=0;}}];
const LEAVE=[
  // round to the driver's door
  {s:2.5,p:[CARP.x-3.0,STREET+1.55,CARP.z-4.6],l:[CARP.x-.7,STREET+1.05,CARP.z+.1],q:[CARP.x-3.1,STREET+1.7,CARP.z-5.8],m:[CARP.x-.7,STREET+1.1,CARP.z],p2:[CARP.x-2.8,STREET+1.5,CARP.z-4.3],l2:[CARP.x-.7,STREET+1.05,CARP.z],q2:[CARP.x-2.9,STREET+1.65,CARP.z-5.5],m2:[CARP.x-.7,STREET+1.1,CARP.z],f(t,dt){const w=t<1.35?1.7*Math.min(1,(1.35-t)*3.5):0;stand(CARP.x-1.45,STREET+.06,this.z-=w*dt,mix(N,E,ease((t-1.1)/.45)),dt,{v:w,reach:[CARP.x-.9,STREET+.98,CARP.z+.3],k:ease((t-1.5)/.35),side:'L'});if(t>2.2&&!this.a){this.a=1;sfx('cardoor');}},do(){this.a=0;this.z=CARP.z+1.95;}},
  // he is in. So is somebody else: bumper, roof, and hold on
  {s:4.6,p:[50.9,STREET+2.6,CARP.z+5.6],l:[48.5,STREET+1.7,CARP.z+.6],q:[50.6,STREET+2.8,CARP.z+7],m:[48.5,STREET+1.6,CARP.z+.6],f(t,dt){foxG.visible=false;const d=Math.max(0,t-3.1),X=CARP.x+.1,G=[X,STREET+.42,CARP.z+4.3],A=[X,STREET+.42,CARP.z+3.4],B=[X,STREET+1.95,CARP.z+2.1],C=[X,STREET+2.5,CARP.z+.75];burnt.visible=t>.15;HP.set(...G);let q=hopTo(t,.35,.32,G,A,.22,HP);q=hopTo(t,.95,.42,A,B,.62,HP)||q;q=hopTo(t,1.75,.45,B,C,.45,HP)||q;
      const back=d>0?.22*Math.exp(-d*2.2)*Math.sin(d*7):0;burnt.position.copy(HP);burnt.position.z-=d*d*3.2;burnt.scale.set(.8*(1-q*.55),.8*(1+q),.8*(1-q*.55));burnt.rotation.set(0,E,0);burnt.rotateZ(back+.1*Math.sin(N*cl((t-.95)/.42))+.1*Math.sin(N*cl((t-1.75)/.45)));F.car.position.z=CARP.z-d*d*3.2;const got=ease(t/.16)*Math.exp(-t*3.4)*Math.cos(t*9);F.car.position.y=(this.y??=F.car.position.y)-.035*Math.exp(-Math.abs(t-2.24)*9)*(t>2.2?1:0)-.03*got;if(F.wagon){F.wagon.root.rotation.x=-.035*got; /* it leans to his side as he drops into the seat */F.wagon.lights(t>.4);F.wagon.roll(d*d*3.2);}smoke.from(dt,burnt.position.x,burnt.position.y+.6,burnt.position.z);
      for(const[n,T,v]of[['d',.12,.3],['a',.67,.15],['b',1.37,.35],['c',2.2,.45]])if(t>T&&!this[n]){this[n]=1;sfx('thud',v);}if(t>.3)motor(cl(.12+d*.3),1);},do(){this.a=this.b=this.c=this.d=0;}}];
const HP=new THREE.Vector3();
function play(list,then){$('bNos').style.display='none';loose();cut={list,i:-1,t:0,age:0,then,out:0,said:0};S.mode='cut';$('bUse').style.display='none';$('ammo').textContent='';document.body.classList.add('cine');canSkip(skip);shy=null;S.dz=0;burnt.visible=false;if(list===OPEN)char(0);if(list===OPEN||list===OUT){hush(true,list===OPEN?0:.5);}mood(true,0);next();clear();}
function next(){room_=thru=outside=null;glow.material.opacity=0;F.litter(0);wind(0);F.drummer(false);M.reset();rings.hide();lift(0);cut.i++;cut.t=0;cut.said=0;const s=cut.list[cut.i];if(!s.keep)quiet();if(s.do)s.do();}
// afterwards his bear is gone from the amp and the cymbal stays where it fell
function rykerDone(done){const g=F.ryb.g;if(!F.ryb.send)return;if(ryAt)shakeR(0,0);F.crash(done?1:0);ry_=done?0:1;if(g.parent!==F.g)F.g.attach(g);g.position.set(13.5,.96,-5.5);g.rotation.set(0,-.5,0);g.scale.setScalar(.36);F.ryb.droop(.2);g.children.length&&(g.visible=!done);}
function over(){loose();thru=outside=null;glow.material.opacity=0;F.litter(0);wind(0);rings.hide();lift(0);const cut_=cut.list,f=cut.then;cut=null;on_=redOn=flash=lids=0;drumK=0;if(cut_===RYKER)rykerDone(true);quiet();noSkip(skip);hush(false);document.body.classList.remove('cine');foxG.visible=true;burnt.visible=false;F.car.position.z=CARP.z;F.paw.visible=false;F.spread(1);thrown.visible=false;fox.arm=0;talk=0;$('dark').style.opacity=0;f();}
const skip=()=>{if(cut&&cut.age>.2&&!cut.out&&!S.paused){noSkip(skip);cut.out=.3;$('dark').style.opacity=1;}};
let loaded=false,wait=0;ready.then(()=>{loaded=true;});
function runCut(dt){const c=cut;if((!loaded||warming)&&wait<8){wait+=dt;$('dark').style.opacity=1;return;}c.age+=dt;c.t+=dt;if(c.out){if((c.out-=dt)<=0)over();return;}const s=c.list[c.i];const last=c.i===c.list.length-1&&(c.list===LEAVE||c.list===OUT);$('dark').style.opacity=c.i===0&&c.list===OPEN?1-ease(c.t/1.1):last?ease((c.t-s.s+.5)/.45):0;s.f(c.t,dt);const w=s.say&&s.say[c.said];if(w&&c.t>w[0]){c.said++;say(w[1],w[2]);talk=.5+w[2].length*.055;c.read=talk+1.1;}if(c.read>0&&(c.read-=dt)<=0)quiet();talk=Math.max(0,talk-dt);if(c.t>=s.s){if(c.i+1<c.list.length){next();runCut(1/120);}else over();}}

/* ---------- the camera ---------- */
// what it may not go through: the walls, and the pieces of wall above the doors. free(): how much of its arm fits, 0 to 1
const SOLID=[...walls.filter(s=>s.top>2.2&&!s.rail),{x0:13.95,x1:14.05,z0:-6,z1:-5.04,y0:0,top:2.1},{x0:7.45,x1:8,z0:-2.85,z1:-.35,y0:1.75,top:2.5},{x0:3,x1:5,z0:-.12,z1:.05,y0:2.4,top:3.4},{x0:9.6,x1:11.6,z0:-.12,z1:.05,y0:2.4,top:3.4},{x0:14,x1:15,z0:-6.2,z1:-6,y0:2.15,top:3.4},{x0:43.9,x1:44.05,z0:-8.7,z1:-7.1,y0:2.3,top:3.4}];
function free(yaw,c,s,px=0,pz=0){const n=Math.ceil(Math.hypot(c,s)/.12),dx=-Math.sin(yaw)*c,dz=-Math.cos(yaw)*c,r=.2,in_=k=>{const x=aim.x+px+dx*k,y=aim.y+1.15+s*k,z=aim.z+pz+dz*k;for(const w of SOLID)if(x>w.x0-r&&x<w.x1+r&&z>w.z0-r&&z<w.z1+r&&y<w.top+r&&y>w.y0-r)return true;return false;};
  for(let i=2;i<=n;i++)if(in_(i/n)){let a=(i-1)/n,b=i/n;for(let k=0;k<6;k++){const m=(a+b)/2;if(in_(m))b=m;else a=m;}return Math.max(.12,a);}return 1;} // the exact spot, not the nearest step: stepping shows as a shake
// where he and the camera will be in a moment: it starts to come in before something is in the way, so it never has to jump
let yaw0=0,turn=0,armV=0,far_=5,up_=1.5;const soon=(dt,yaw,c,s)=>{let d=yaw-yaw0;yaw0=yaw;d=Math.abs(d)>.5||!dt?0:cl(d/dt,-3,3);turn+=(d-turn)*.25;let m=free(yaw,c,s);for(const t of[.08,.16,.24,.34,.45]){if(hit(fox.x+fox.vx*t,fox.z+fox.vz*t,fox.y))break;m=Math.min(m,free(yaw+turn*t,c,s,fox.vx*t,fox.vz*t)+t*.5);}return m;};
const tmp=new THREE.Vector3(),want=new THREE.Vector3(),wl=new THREE.Vector3();
function film(dt){const up=innerWidth<innerHeight;let fov=up?64:52;
  if(cut&&cut.i>=0){const s=cut.list[cut.i],k=s.p2?(s.ez?ease((cut.t-1.3)/(s.s-1.5)):cut.t/s.s):0;if(s.path){const g=glide(up&&s.pathUp||s.path,slowly(cut.t));camera.position.set(g[0],g[1],g[2]);lk.set(g[3],g[4],g[5]);}else{camera.position.set(...(up?s.q:s.p));lk.set(...(up?s.m:s.l));}if(s.p2){camera.position.lerp(tmp.set(...(up?s.q2:s.p2)),k);lk.lerp(tmp.set(...(up?s.m2:s.l2)),k);}else if(!s.path)camera.position.lerp(tmp.copy(lk),.025*cut.t/s.s);{const a=.0055,c=clock;camera.position.x+=a*(Math.sin(c*.9)+.6*Math.sin(c*2.3+1));camera.position.y+=a*(Math.sin(c*1.1+2)+.5*Math.sin(c*2.7));lk.y+=a*Math.sin(c*.7+4);} /* somebody is holding it */ if(up)fov=60;else fov=46;}
  else if(S.mode==='drive'||S.mode==='over'){const C=R.C,b=(up?9.4:7.4)+1.1*C.k,h=(up?4.3:3.2)+C.y*.62,a=C.h-C.a*.45;want.set(C.x-Math.cos(a)*b,h,C.z-Math.sin(a)*b);const f=R.at(Math.min(R.len-3,C.s+11));wl.set(mix(C.x+Math.cos(a)*9,f[0],.45),(up?1.5:1.3)+C.y*.8,mix(C.z+Math.sin(a)*9,f[1],.45));if(blend){camera.position.copy(want);lk.copy(wl);blend=0;}else{const k=1-Math.exp(-(9+7*cl((C.v-13)/12))*dt);camera.position.lerp(want,k);lk.lerp(wl,k);}fov=Math.round(((up?66:56)+cl(C.v/14)*5+C.k*15)*10)/10;}
  else{const st=onStairs()||S.step>=4,hall=S.step===3,sc=up?1.2:innerHeight<520?.78:.92;let dist=(st?fox.y<STREET+.4?8.4:9.2:hall?4.9:S.step===1?5.6:4.7)*sc;far_=blend||!dt?dist:far_+(dist-far_)*(1-Math.exp(-4*dt));if(!st&&fox.y>-1&&fox.x<END){let c=99;if(fox.z<0){for(const x of[4,10.6])c=Math.min(c,1.5+Math.max(0,Math.abs(fox.x-x)-.9)*2.2-fox.z*1.6);const bk=-Math.cos(yaw);if(bk>.05)c=Math.min(c,Math.max(1.5,(-.3-fox.z+Math.max(0,fox.z+1.7)*3)/bk/Math.cos(pitch)));}else c=Math.max(1.5,(fox.z-.38)/Math.max(.05,Math.cos(yaw)*Math.cos(pitch)));far_=Math.min(far_,c);}dist=far_;const pt=st?.13:hall?.3:S.step===1?.3:.36;
    held=look!==null?1.2:Math.max(0,held-dt);const[ix,iy]=wish(),sp=Math.hypot(fox.vx,fox.vz);if(!held)pitch+=(pt-pitch)*(1-Math.exp(-2*dt));
    yaw=eye.steer(dt,{yaw,fox,ry:fox.ry,inX:ix,inY:iy,sp,run:RUN,turn:1.6,held:held>0,axis:st?-E:hall||S.step===1&&fox.z>.2?E:undefined,flip:true,bears:[],clear:st?undefined:y=>free(y,Math.cos(pitch)*dist,Math.sin(pitch)*dist)});
    if(fox.grounded||fox.y<gy)gy=fox.y;const a=1-Math.exp(-11*dt);aim.x+=(fox.x-aim.x)*a;aim.z+=(fox.z-aim.z)*a;aim.y+=(gy-aim.y)*(1-Math.exp(-8*dt));const l=1-Math.exp(-3*dt);lead[0]+=(fox.vx*.22-lead[0])*l;lead[1]+=(fox.vz*.22-lead[1])*l;
    const low=!st&&fox.z<-.1&&fox.x<END,c0=Math.cos(pitch)*dist,S0=low?Math.min(Math.sin(pitch)*dist,2.75-aim.y-1.15):Math.sin(pitch)*dist,s0=up_=blend||!dt?S0:up_+(S0-up_)*(1-Math.exp(-7*dt)),fit=st?1:soon(dt,yaw,c0,s0);if(blend){arm=fit;armV=0;}else{const w=fit<arm?8.5:4,e=Math.exp(-w*dt),d=arm-fit,q=(armV+w*d)*dt;armV=(armV-w*q)*e;arm=cl(fit+(d+q)*e,.1,1.05);}blend=0;const c=c0*arm,s=st?s0:mix(Math.min(1.55,2.72-aim.y-1.15),s0,arm),fx=Math.sin(yaw),fz=Math.cos(yaw);camera.position.set(aim.x-fx*c,aim.y+1.15+s,aim.z-fz*c);if(low&&camera.position.z>-.7&&camera.position.y>2.05)camera.position.y=mix(camera.position.y,2.05,ease((camera.position.z+.7)/.45));
    lk.set(aim.x+fx*1.4+lead[0],aim.y+(st?1.4:1.05),aim.z+fz*1.4+lead[1]);}
  // a stack between him and the camera thins out, so he can hide right behind it and still see where the light is
  for(const q of F.g.userData.finds)q.visible=!cut&&S.step>=2;
  for(const b of F.stacks){let on=false;if(!cut&&S.mode==='walk'&&S.step===3&&Math.abs(b.x0-fox.x)<9)for(let i=0;i<=12&&!on;i++){const x=mix(camera.position.x,fox.x,i/12),z=mix(camera.position.z,fox.z,i/12);on=x>b.x0-.15&&x<b.x1+.15&&z>b.z0-.15&&z<b.z1+.15;}
    const k=dt?b.k+((on?.1:1)-b.k)*(1-Math.exp(-12*dt)):on?.1:1;if(k===b.k)continue;b.k=!on&&k>.99?1:k;const m=b.k<1?b.faded:b.solid;b.h.children.forEach((o,i)=>{o.material=m[i];m[i].opacity=b.k;});}
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
  if(S.shake>0){S.shake=Math.max(0,S.shake-dt*1.5);camera.position.y+=(Math.random()-.5)*S.shake*.3;camera.position.x+=(Math.random()-.5)*S.shake*.3;}
  const z=S.dz*S.dz;camera.lookAt(lk);if(z>.01)camera.rotateZ(Math.sin(clock*1.7)*.05*z);}

/* ---------- each frame ---------- */
// out of the back of a work car. Nobody mentions the bottle on the ladder rack
let grip=0,fly=0;const BE=new THREE.Euler(),BQ=new THREE.Quaternion(),BR=new THREE.Quaternion(),jets=[];
{const tongue=(r,l,A,B)=>{const g=new THREE.CylinderGeometry(r*.05,r,l,18,14,true).rotateZ(E).translate(-l/2,0,0),p=g.attributes.position,c=[],a=new THREE.Color(A),b=new THREE.Color(B),q=new THREE.Color();for(let i=0;i<p.count;i++){const u=-p.getX(i)/l,w=1+.55*Math.sin(Math.min(1,u*2.2)*N);p.setY(i,p.getY(i)*w);p.setZ(i,p.getZ(i)*w);q.copy(a).lerp(b,Math.min(1,u*1.5)).multiplyScalar((1-u)*(1-u)*(1+.35*Math.cos(u*26)));c.push(q.r,q.g,q.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g;},m=k=>new THREE.MeshBasicMaterial({vertexColors:true,color:new THREE.Color(k,k,k),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}),mo=m(1.5),mi=m(2.2),go=tongue(.17,2.5,0x3f8cff,0x5a2cff),gi=tongue(.085,1.25,0xf4faff,0x5fb0ff);
  for(const s of[-1,1]){const j=new THREE.Group();j.position.set(-2.6,.4,s*.6);ride.add(j);j.add(new THREE.Mesh(go,mo),new THREE.Mesh(gi,mi));jets.push([j,flare(0x9fd0ff,.5,-2.66,.4,s*.6,ride,0),flare(0x4a5cff,1.1,-3.3,.42,s*.6,ride,0)]);}}
// the air going by
const AIR=46,airP=new Float32Array(AIR*6),airS=[...Array(AIR)].map(()=>{const a=Math.random()*6.283,r=2.6+Math.random()*4.4;return[Math.random()*44-12,Math.abs(Math.sin(a))*r*.8+.25,Math.cos(a)*r,1+Math.random()*1.6];}),airG=new THREE.BufferGeometry();airG.setAttribute('position',new THREE.BufferAttribute(airP,3));const airL=new THREE.LineSegments(airG,new THREE.LineBasicMaterial({color:0x9cc4ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));airL.frustumCulled=false;airL.visible=false;ride.add(airL);
{const b=new THREE.Group();b.position.set(-1.35,2.13,.5);b.rotation.z=E;ride.add(b);const c=(r,h,y,m)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,20),m);q.position.y=y;b.add(q);},blue=K.std(0x1c62ff,{roughness:.3,metalness:.3,emissive:0x0c2f90,emissiveIntensity:.5}),st=K.std(0xc8d0dc,{metalness:.7,roughness:.3});c(.13,.72,0,blue);const e=new THREE.Mesh(new THREE.SphereGeometry(.13,20,12),blue);e.position.y=.36;b.add(e);c(.045,.16,.52,st);c(.08,.03,.6,K.std(0xc23a2c));for(const y of[-.2,.2])c(.136,.045,y,st);}
const jetL=K.pool(0x3f86ff,7,4.6,-4.2,.05,0,ride,0);
function flames(C,dt){const k=C.k*(C.burn?1:.55),n=.85+.3*Math.random();for(const[j,f,h]of jets){j.visible=f.visible=h.visible=k>.03;j.scale.set(k*n,(.55+.45*k)*(.9+.2*Math.random()),(.55+.45*k)*(.9+.2*Math.random()));f.material.opacity=.8*k*n;h.material.opacity=.4*k*n;}
  airL.visible=k>.05;if(airL.visible){airL.material.opacity=.34*k;airS.forEach((a,i)=>{a[0]-=C.v*1.5*dt;if(a[0]<-12)a[0]+=44;airP.set([a[0],a[1],a[2],a[0]-a[3]*(.4+k),a[1],a[2]],i*6);});airG.attributes.position.needsUpdate=true;}jetL.visible=k>.03&&C.y<1;jetL.material.opacity=.5*k*(.8+.3*Math.random());}
const lamp=(l,x,y,z,c,i)=>{l.position.set(x,y,z);l.color.setHex(c);l.intensity=i;};
function draw(dt){K.U.uT.value=clock;smoke.update(dt);M.hold=!!cut;if(hero&&hero.lid)hero.lid.close(cut?cl(lids*1.25):cl(S.zz?1:S.dz*S.dz*.7));
  {const o=cut&&cut.list===OPEN&&cut.i>=0;K.U.uReach.value=o?reach:1e4;F.air=o?air:1;const k=o&&drumK>0?1-.7*tired:0;if(k||S.shook)F.knock(clock,k?beatAt(cut.t):0,k);S.shook=k>0;}
  if(S.on==='flat'){F.update(dt,clock,fox);if(F.ryker){}if(S.mode==='title')F.gift.look(0,.1);if(!cut)on_=0;F.gift.send(clock,on_,1.5);F.ryb.send(clock,cut&&cut.list===RYKER?.9*ry_:S.step>=2?0:fox.x>8.3&&fox.z<.2&&fox.z>-6?.45:0,cut&&cut.list===RYKER?1.6:.5);
    if(!cut&&S.mode!=='title'){if(S.zz){const k=ease(S.zz/.8);M.foxPose(dt,fox,RUN);parts.head.rotation.x+=.6*k;parts.body.rotation.x+=.35*k;foxG.position.y-=.12*k;}else M.foxPose(dt,fox,RUN);if(S.dz>.05)parts.head.rotation.x+=.45*S.dz;if(S.push>0)parts.body.rotation.x+=.22;if(hero){hero.update();
      if(S.push>0){const c=F.cart;for(const s of['L','R'])reachTo(s,[c.x-.62,1.08,c.g.position.z+(s==='L'?-.24:.24)],1,[s==='L'?-1:1,-1,-.3]);held_=1;}
      else if(S.carry){S.carry=Math.min(1,S.carry+dt*4);const k=ease(S.carry);boxAt(fox.x+Math.sin(fox.ry)*.74,fox.y+.3*k+.02*Math.sin(fox.anim*2),fox.z+Math.cos(fox.ry)*.74,fox.ry,k);held_=1;}else if(held_){held_=0;loose();}}}
    if(F.bears[2].out&&!cut)F.empty.glow(.62+.38*Math.sin(clock*5));
    if(!cut&&S.mode==='walk')follow(dt);
    const x=cut?lk.x:fox.x,z=cut?lk.z:fox.z,y=cut?lk.y:fox.y,inside=z<0&&x<END&&y>-1;hemi.intensity=inside?.95:1.35;moon.intensity=inside?.35:1.05;
    if(x>END-.5||!inside&&y<-3)lamp(near,END+4.6,Math.max(STREET+4.5,y+2.6),z+2.5,0xffc890,22);else if(!inside)lamp(near,x<7.4?4:10.6,2.25,1.1,0xffc890,5);else if(z<-6.2)lamp(near,Math.round((x-4)/6)*6+4,2.6,-7.9,0xffc890,13);else if(room_)lamp(near,12.3,2.35,-2.2,0xffbe88,15);else if(x>8.2)lamp(near,14.4,2.3,-3.6,0xffb070,13);else lamp(near,2.9,2.6,-2.6,0xffc890,redOn?4:8);
    lamp(warm,FIRE.x,.75,-4.95,0xff7a30,!(x<8.4)?0:(cut?low:1)*(9+2*Math.sin(clock*11)+1.5*Math.sin(clock*17)+flash*17));low=1;
    if(redOn)cut&&lk.x>9?lamp(redL,lk.z<-6?15.1:13.1,lk.z<-6?1.3:1.6,lk.z<-6?-7.2:-4.9,0xff3028,(lk.z<-6?5:1.1)*redOn):lamp(redL,.98,1.35,-3.15,0xff3028,(1.5+.4*Math.sin(clock*4))*redOn);else if(S.step===3&&S.mode==='walk'){let b=F.bears[0];for(const q of F.bears)if(!q.out&&Math.abs(q.x-fox.x)<Math.abs(b.x-fox.x))b=q;lamp(redL,b.x+Math.sin(b.yaw||0)*.9,1,b.z+Math.cos(b.yaw||0)*.9,0xff3028,3.4);}else redL.intensity=0;
    shade.visible=!S.bed&&foxG.visible;const f=under(fox.x,fox.z,fox.y+.1);shade.position.set(fox.x,Math.max(f,-40)+.035,fox.z);shade.material.opacity=.55*cl(1-(fox.y-f)/3);if(F.ryker)F.rk.position.y=-.27+.006*Math.sin(clock*1.6);
  }else{R.draw(dt,clock);const C=R.C;ride.position.set(C.x,.02+C.y,C.z);ride.slide=(ride.slide||0)+((C.air?0:C.steer*cl(C.v/22)*.17)-(ride.slide||0))*(1-Math.exp(-9*dt));ride.rotation.set(0,-C.h-ride.slide,C.pit+.035*C.k*(C.air?0:1),'YXZ');ride.updateMatrixWorld();carShade.position.y=.012-C.y;carShade.scale.setScalar(1-.1*Math.min(3,C.y));carShade.rotation.z=0;beam.visible=C.y<.6;flames(C,dt);if(roadCar){{const a=cl((C.v-(ride.v0??C.v))/Math.max(dt,.001),-14,14);ride.v0=C.v;ride.dip=(ride.dip||0)+(a*.0035-(ride.dip||0))*(1-Math.exp(-6*dt));ride.lean=(ride.lean||0)+(-C.steer*C.v*.0066-(ride.lean||0))*(1-Math.exp(-11*dt));roadCar.root.rotation.set(ride.lean,0,ride.dip);roadCar.root.position.y=.05*Math.abs(Math.sin(hop*9))*hop+.006*Math.sin(clock*21)*cl(C.v/12);if(C.v>5&&!C.air&&vis.level<3){ride.sp=(ride.sp||0)-dt*C.v;if(ride.sp<0){ride.sp=.28;for(const q of[-1,1]){V.set(-1.75,.1,q*.82).applyAxisAngle(T3.set(0,1,0),-C.h);FX.bit(C.x+V.x,.1,C.z+V.z,-Math.cos(C.h)*2.2+Math.random()-.5,1+Math.random(),-Math.sin(C.h)*2.2+Math.random()-.5,.26,6,.07,0x3c4866);}}}const st=C.v<ride.v1-.02;ride.v1=C.v;ride.brk=(ride.brk||0)+((st?1:0)-(ride.brk||0))*.2;for(const b of tails)b.material.opacity=.22+.7*ride.brk;roadCar.rear(.95+1.75*ride.brk);}roadCar.roll(C.gone,-C.steer*.42);}
    burnt.visible=!!ash;const j=.16*Math.sin(N*Math.min(1,hop))*(hop>0?1:0);grip+=((C.k>.25?1:0)-grip)*(1-Math.exp(-7*dt));fly+=((C.air>.08&&C.vy<4?1:0)-fly)*(1-Math.exp(-6*dt));
    // he sits up there and looks around. With the bottle open he is flat out behind his own arms, and in the air he leaves the roof
    ride.ram=Math.max(0,(ride.ram||0)-dt*1.2);const ram=Math.sin(N*ride.ram);V.set(-.75-.35*hop*(ride.ram?0:1)+1.15*ram-.25*grip,2.44+j+.012*Math.sin(clock*13)-.2*grip+.5*fly,.34*C.steer*-.5+.1).applyQuaternion(ride.quaternion);burnt.position.copy(ride.position).add(V);burnt.scale.setScalar(.8);
    BQ.setFromEuler(BE.set(0,S.mode==='drive'&&clock%9>7.4&&hop<=0&&grip<.1?2.6*ease((clock%9-7.4)/.4)*(1-ease((clock%9-8.5)/.4)):0,0));burnt.quaternion.copy(ride.quaternion).multiply(BR.setFromEuler(BE.set(0,0,-C.steer*.16+hop*.5*Math.sin(clock*22)+grip*(.95+.1*Math.sin(clock*31))+fly*.35*Math.sin(clock*9)))).multiply(BQ);smoke.from(dt,burnt.position.x,burnt.position.y+.64,burnt.position.z,-Math.cos(C.h)*C.v*.35,.35,-Math.sin(C.h)*C.v*.35);
    foxG.visible=true;rest();for(const s of['L','R']){parts['leg'+s].rotation.x=-1.45;M.bend['leg'+s].value.x=1.2;parts['arm'+s].rotation.x=-1.05-C.steer*(s==='L'?.2:-.2);}if(hero)hero.update();V.set(-.02,.16,-.36).applyQuaternion(ride.quaternion);foxG.position.copy(ride.position).add(V);foxG.quaternion.copy(ride.quaternion).multiply(BQ.setFromEuler(BE.set(0,E,0)));foxG.scale.setScalar(.84);shade.visible=false;
    hemi.intensity=1.2;moon.intensity=.9;const l=R.spot(C.s+3,-C.o*.3);lamp(near,l[0],5,l[1],0xffc080,15);warm.intensity=0;lamp(redL,C.x-Math.cos(C.h)*1.6,3.6,C.z-Math.sin(C.h)*1.6,0xff5030,1.6);}
  if(S.on==='flat')foxG.scale.setScalar(1);
  F.mouse.g.visible=!!thru||camera.position.z>0;near.distance=11;if(thru){const[a,b,c]=thru;if(b>0)lamp(near,2.9,2.6,-2.6,0xffc890,8*b);else{lamp(near,12.3+a,2.35,-2.2,0xffbe88,15+7*a);near.distance=11-5.2*a;}/* or it shines through the wall onto the stove */if(c>0)warm.intensity*=c;else lamp(warm,4.6,2.45,-1.7,0xffc890,7*a*(1-b));}
  // out on the street: the street lamp, then his own light coming out through the balcony door and jumping with the drum
  if(outside!==null){const w=outside,k=cl((camera.position.y+9)/7);hemi.intensity=mix(.95,1.35,w);moon.intensity=mix(.35,1.05,w);if(k<1)lamp(near,15.6,STREET+5,6.4,0xffc890,22*(1-k)*(1-k));else lamp(near,12.3,2.35,-2.2,0xffbe88,15*ease((camera.position.y+2)/2.5));lamp(warm,10.6,1.5,.7,0xffa860,w*k*(1.6+2.4*beatAt(cut?cut.t:0)));}
  if(S.fade>0&&!cut){S.fade-=dt*2;if(!S.fall&&!S.lost&&!S.done)$('dark').style.opacity=cl(S.fade);}
  film(dt);F.front(outside!==null||!(S.on==='flat'&&(cut||fox.z<-.1)&&camera.position.z>0&&lk.z<-.05&&lk.x<END-.5&&lk.y>-1));
  if(S.on==='flat'){const x=cut?lk.x:fox.x,z=cut?lk.z:fox.z,y=cut?lk.y:fox.y;
    if(x>END-.4)FX.light(x+7,Math.max(y,STREET)+8,z+5,x-.5,Math.max(y-1,STREET),z,0xb8c4ff,58,.62,!!cut);
    else if(z<-6.1)FX.light(x-1.6,2.93,-7.9,x+.9,0,-7.9,0xffd0a0,6,1.12,!!cut);
    else if(z>.1)FX.light(x-3.5,7,5.5,x,0,.4,0x9fb8ff,20,.6,!!cut);
    else if(thru&&thru[1]>0)FX.light(4.9,4.4,3.4,2.9,.3,-3.7,0x9fb8ff,34*thru[1],.62,!!cut);
    else if(thru||x>8.2)FX.light(12.2,4.6,3.6,11.6,.3,-3.4,0xa8b8ff,95*(1-.88*(outside||0)),.62,!!cut);
    else FX.light(4.9,4.4,3.4,2.9,.3,-3.7,0x9fb8ff,cut?34:46,.62,!!cut);
    FX.embers(dt,FIRE.x,.35,-5.5,x<8.3?1:0);}
  else FX.key.intensity=0;
  renderer.shadowMap.autoUpdate=S.on==='flat';for(const c of F.g.userData.ryC)c.visible=!(cut&&cut.list===RYKER);
  F.blanket.scale.y=1+.022*Math.sin(clock*1.9);
  FX.rain.visible=S.on==='road'||fox.z>-6||fox.x>END-1.5||!!cut;FX.update(dt,clock,camera.position,S.on==='flat'?1:0,vis.level);
  const L=S.zz?mix(.32,.56,ease(S.zz/.7)):Math.max(lids*.5,S.dz*S.dz*.3),el=$('doze').style;el.setProperty('--d',Math.max(lids,S.dz).toFixed(3));el.setProperty('--l',L.toFixed(3));
  if(drumK>0)drums(drumK,tired,room_);mood(true,S.mode==='walk'&&S.step===3?.25+.5*S.dz:0);if(S.mode==='walk')wind(fox.z>.1||fox.x>END?.14:0);
  if(toastT>0&&(toastT-=dt)<=0)$('toast').style.opacity=0;}
const tip=()=>{const h=$('hint');let s='';if(S.mode==='walk'&&!S.moved)s='Push the stick to move';else if(S.mode==='walk'&&S.step===1&&!S.hopped)s='Tap JUMP to get across';else if(S.mode==='drive'&&S.hintT>0)s='Steer with the stick. Pull it back to slow down';else if(S.mode==='drive'&&S.nh>0&&!S.nosed)s='Hold NOS to go faster';if(s){h.textContent=s;h.style.opacity=1;}else h.style.opacity=0;};
function update(dt){if(S.mode==='walk'){if(Math.hypot(fox.vx,fox.vz)>1)S.mv=(S.mv||0)+dt;if(S.mv>.8)S.moved=true;if(!fox.grounded&&fox.vy>2)S.hopped=true;walk(dt);}else if(S.mode==='drive')driving(dt);tip();}
const noteOn=()=>{F.gift.g.add(tag);tag.visible=true;tag.scale.set(1,1,1);tag.position.set(.05,.62,.8);tag.rotation.set(-.16,-.05,.07);};
function reset(){char(0);carTo(false);F.car.position.z=CARP.z;gone.clear();S.hits=S.naps=0;S.moved=S.hopped=false;S.mv=0;S.fade=0;S.on='flat';F.g.visible=true;R.g.visible=false;if(F.gift.g&&thrown.children.length){thrown.remove(F.gift.g);F.g.add(F.gift.g);}if(F.gift.g){noteOn();F.gift.g.position.set(BX,.78,BZ);F.gift.g.rotation.set(0,.95,0);F.gift.g.visible=true;}if(NOCUT)begin(0);else play(OPEN,()=>begin(0));}

/* ---------- buttons, keys, pause ---------- */
const st=$('stick'),knob=$('knob'),stickSet=e=>{const r=st.getBoundingClientRect(),q=r.width*.4;let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const d=Math.hypot(x,y);if(d>q){x*=q/d;y*=q/d;}sv=[x/q,y/q];knob.style.transform='translate('+x+'px,'+y+'px)';};
function clear(){sv=[0,0];stick=null;look=null;knob.style.transform='';jumpBuf=0;useReq=nosReq=false;$('bNos').classList.remove('down');for(const k in keys)keys[k]=false;}
st.addEventListener('pointerdown',e=>{e.preventDefault();if(stick!==null)return;stick=e.pointerId;try{st.setPointerCapture(stick);}catch(_){}stickSet(e);});st.addEventListener('pointermove',e=>{if(e.pointerId===stick)stickSet(e);});for(const n of['pointerup','pointercancel'])st.addEventListener(n,e=>{if(e.pointerId!==stick)return;stick=null;sv=[0,0];knob.style.transform='';});
canvas.addEventListener('pointerdown',e=>{if(look!==null||S.mode!=='walk')return;e.preventDefault();look=e.pointerId;lx=e.clientX;ly=e.clientY;try{canvas.setPointerCapture(look);}catch(_){}});canvas.addEventListener('pointermove',e=>{if(e.pointerId!==look)return;const k=2.6/Math.min(innerWidth,innerHeight);yaw-=(e.clientX-lx)*k;pitch=cl(pitch+(e.clientY-ly)*k*.6,.06,.9);lx=e.clientX;ly=e.clientY;held=1.2;});for(const n of['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,e=>{if(e.pointerId===look)look=null;});
{const b=$('bNos');b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){}b.classList.add('down');nosReq=true;});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{b.classList.remove('down');nosReq=false;});}
const btn=(id,f)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('down');f();});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>b.classList.remove('down'));};btn('bJump',()=>{jumpBuf=.14;});btn('bUse',()=>{useReq=true;});btn('bPause',()=>pause());
for(const n of['gesturestart','gesturechange','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.toLowerCase();if(k===' '||k.startsWith('arrow'))e.preventDefault();if($('ov').style.display==='flex'&&$('ov').classList.contains('title')){if((k===' '||k==='enter')&&e.target.tagName!=='BUTTON')$('ovBtn').click();return;}
  if(k==='p'||k==='escape'){S.paused?resume():pause();return;}if(S.paused||cut)return;keys[k]=true;if(k===' ')jumpBuf=.14;if(k==='e'||k==='enter')useReq=true;});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});addEventListener('blur',clear);
function pause(){if(S.paused||S.mode==='over'||S.mode==='title')return;S.paused=true;$('ovT').textContent='Paused';$('ovT').style.color='#e8f6ff';$('ovA').textContent=$('ovB').textContent=$('ovS').textContent='';pauseMenu();const n=$('ovNext');n.textContent='Chapter 1';n.dataset.sub='Skip the rest of this';n.classList.remove('main');n.style.display='';$('ov').style.display='flex';setPlaying(false);clear();}
function resume(){S.paused=false;$('ov').classList.remove('title');setPlaying(true);clear();$('ovBtn2').style.display='none';againMenu();$('ov').style.display='none';last=performance.now();}
$('ovBtn').addEventListener('click',()=>{const first=S.mode==='title';resume();if(first)reset();});$('ovBtn2').addEventListener('click',()=>{resume();if(cut){noSkip(skip);loose();rings.hide();lift(0);cut=null;redOn=flash=lids=drumK=0;}S.lost=S.done=0;reset();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});addEventListener('pagehide',pause);
const drawMute=()=>{$('ovMute').innerHTML='Sound<span>'+(isMuted()?'Off':'On')+'</span>';$('ovMus').innerHTML='Music<span>'+(musicOff()?'Off':'On')+'</span>';$('ovMus').style.display=isMuted()?'none':'';};drawMute();$('ovMus').addEventListener('click',()=>{setMusicOff(!musicOff());drawMute();});$('ovMute').addEventListener('click',()=>{setMuted(!isMuted());drawMute();});
const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();};addEventListener('resize',resize);addEventListener('orientationchange',resize);resize();
let last=performance.now();
// time as the player sees it: frames arrive a little early or late, and moving things by the raw gap shows as a shake. On a screen faster than 100 a second, every other one is plenty
let tick=1/60,owed=0;function beat(n){const raw=(n-last)/1000;if(raw>.004&&raw<.0094)return-1;last=n;if(raw>.09||raw<.002){owed=0;return Math.min(.05,Math.max(0,raw));}tick+=(raw-tick)*.12;owed+=raw-tick;const pay=owed*.12;owed-=pay;return cl(tick+pay,0,.05);}
function frame(){const n=performance.now(),dt=beat(n);if(dt<0)return;if(S.mode==='title'){clock+=dt;if($('ov').style.display==='flex')return;}
  if(!S.paused){clock+=dt;if(cut)runCut(dt);else if(S.mode!=='over')update(dt);draw(dt);}else{wind(0);}vis.render();if(vis.level>1)lighten();}
$('ovT').textContent='CYBERFOX';titleMenu('night');$('ovBtn').disabled=false;$('ov').style.display='flex';drawHP();
// Everything he will see tonight is made ready behind the title. The first time a picture or a surface is drawn costs a moment, and in the middle of a camera move that shows as a hitch
let warming=true;ready.then(()=>{const L=new Set();scene.traverse(o=>{for(const m of[o.material].flat())if(m){for(const k in m)if(m[k]&&m[k].isTexture&&m[k].image)L.add(m[k]);}});const Q=[...L],all=(a,b)=>{const was=[];scene.traverse(o=>{was.push([o,o.visible,o.frustumCulled]);if(o.isLight)return;o.visible=true;o.frustumCulled=false;});F.g.visible=a;R.g.visible=b;vis.render();for(const[o,v,c]of was){o.visible=v;o.frustumCulled=c;}},
  jobs=[()=>all(true,false),()=>all(false,true)],next_=()=>{try{const end=performance.now()+7;if(Q.length)do renderer.initTexture(Q.pop());while(Q.length&&performance.now()<end);else jobs.shift()();}catch(_){}if(Q.length||jobs.length)setTimeout(next_,12);else warming=false;};next_();}).catch(()=>{warming=false;});arrive(()=>ready);
window.__foxOK=true;$('err').style.display='none';renderer.setAnimationLoop(frame);
window.__fox={S,fox,F,R,K,begin,go,play,COVER,OPEN,RYKER,OUT,LEAVE,D,gone,ready,camera,scene,renderer,parts,M,over,get yaw(){return yaw;},set yaw(v){yaw=v;},get cut(){return cut;},get state(){return S.mode;},get burnt(){return burnt;},get hero(){return hero;}};
