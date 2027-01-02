// CYBERFOX Chapter 5: the first street outside. Everybody walks one way, hand in hand with a bear. Fox's car is at the far end, by the alley where he parked it in Chapter 1, and his neighbor is asleep against the back of it. The shared game is in squad.js.
import {parkedCars,wagon,WAGON,breakerBox} from './props.js';
import {makeWagon,makeDriver,parkSign,rig,reduced} from './things.js';
import {makeRanks} from './ranks.js';
import {earmuffs,headRings} from './earmuffs.js';
import {posters,notice} from './signs.js';
import {makeCrowd} from './crowd.js';
import {makeRyker} from './ryker.js';
import {shops} from './shops.js';
import * as WE from './wings5.js';
export const WINGS=/[?&]west\b/.test(location.search); // PARKED Dec 25: the longer street (wings5.js) only with ?west, until the story says what the street is for
const BIG=WINGS,TX=BIG?WE.TX:-52.8;
// [x, z, which way he looks when he stops, for how long]
const N=Math.PI,E=Math.PI/2,S_=0,W=-Math.PI/2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
new Image().src='./ryker.jpg'; // his picture is ready before he speaks
export const ID=5,TITLE='The Street',BLURB='Chapter 5. Get to your car.',GOAL='Found Ryker',INTRO=null,CALL=[],CHIPS=BIG?4:3,KEEP='They got you. The fuses stay pulled';
export const AREA={x0:BIG?WE.X0+.9:-50,x1:50,z0:-12,z1:12},FLOOR=BIG?{cx:-27,w:222,d:46}:{cx:14,w:140,d:46},NOBEAR=BIG?WE.NOBEAR:null;
export const START=BIG?{x:WE.CP[0][0],z:0}:{x:-46,z:0},CASE=null,SPARE=[-1.2,2.9,10.7];
export const CANDLES=[[-38,-9],[16,9]];
export const BARRELS=[[-19.6,-10.6],[8.6,10.4],[31.5,-9.6],[-41,9.9]];
export const SQUAD=[
  {round:[[-35,.4,E,1.4],[-25,-1.4,W,1.6],[-35,-1.6]]},
  {round:[[-29,-8.4,S_,2],[-39,-8.2,S_,1.4]]},
  {round:[[-13.6,-8.6,S_,1.6],[-13.6,6.6,E,1.6],[-5.4,6.8,N,1.2]]},
  {boss:true,round:[[5.6,-6.4,S_,2.4],[14.4,-6.6,S_,1.4],[17.6,5.4,W,1.6],[6,.4,W,1]]},
  {round:[[27.4,-.6,W,2],[37,-.4,E,1.4],[37,8.6,W,1.2],[27.4,8.4]]},...(BIG?WE.SQUAD:[])];
export const POOLS=[[-45,-4,10,'70,120,255',.45],[-33,-9,7,'255,170,90',.6],[-24,6,9,'255,60,170',.4],[-12,-7,8,'40,210,255',.45],[-3,9,8,'255,170,90',.45],[5,-9,11,'80,170,255',.8],[16,4,9,'255,60,170',.35],[22,2,6,'60,255,160',.6],[33,-7,9,'255,170,90',.5],[43,0,9,'150,190,255',.5],[38,8,8,'40,210,255',.35],[52,-5,9,'255,60,170',.3],...(BIG?WE.POOLS:[])];
export const HOLOS=[...(BIG?WE.HOLOS:[]),['corp',0x0090ff,9,3.4,TX+.6,8.2,0,E,.9],['corp',0x0090ff,9.6,3.6,5.4,7.2,-12.75,0,.9],['den',0xff2fa8,3.9,5.2,-23,7.4,12.7,N,.7],['bear',0xffa030,5.6,4.2,-39,7.2,-12.7,0,.7],['corpT',0x0090ff,4.4,5.7,31,8,12.7,N,.7],['bear',0x19e0ff,5.2,3.9,42,7.4,-12.7,0,.6]];
export const HAZE=[[-40,-7,0x3b56ff,10],[-22,8,0xff2fa8,9],[-6,-6,0x2a66c8,11],[8,-8,0x2a80ff,10],[24,5,0x19e0ff,8],[40,-6,0x5a4cff,10],...(BIG?WE.HAZE:[])];
export const LOOK={floor:3};
export const LIGHTS=[[0xffb070,-40,4.4,-5],[0x4f8cff,-30,4.6,5]];
const LAMPS=[[-42,-5.8,0xffb070],[-28,5.8,0x7fb4ff],[-15,-5.8,0xffb070],[-2,5.8,0x7fb4ff],[11,-5.8,0xffb070],[25,5.8,0x7fb4ff],[37,-5.8,0xffb070],[49,5.8,0x7fb4ff],...(BIG?WE.LAMPS:[])];
const GX=22,GAP=[.7,3.3]; // the gate, and the lane through it
const TRUCK={x:43.5,z:3.7},DOOR=TRUCK.x-3.34,GAPC=1.06; // where Ryker stands, walking into the hatch, and how far off the car in front is
const BOX=[{x:-34,z:-11.4,y:0,face:0},{x:-4.4,z:11.5,y:2.1,face:N},{x:TRUCK.x+.4,z:TRUCK.z-1.7,y:0,car:1},BIG?WE.CRANE:null,{x:DOOR-.5,z:TRUCK.z,y:0,car:1}],SP={x:39.1,z:6.6}; // what USE works on: the two fuse boxes for the gate, the spare earmuffs in the car, (the crane), and Ryker. SP: the speaker beside him
let puffs=[]; // tire smoke: made with the street, moved by the story
// the burnt bear drives off. He signals, hits the car in front, backs up, signals, hits it again, backs up further, and makes it
const INSIDE=4.6,T0=5.5,HIT1=T0+.9,HIT2=T0+4.7,BURN=T0+8.5,LAUNCH=BURN+.9,SHOUT=LAUNCH+1.5,ALONE=SHOUT+2.5,END5=ALONE+5.2,BACK=-2.3;
const TALK=3.9; // when the camera changes sides and they start talking
const sm=(g,a,b)=>{const k=Math.max(0,Math.min(1,(g-a)/(b-a)));return k*k*(3-2*k);};
const drive=g=>{const q=Math.max(0,Math.min(1,(g-T0)/.9)),r=Math.max(0,Math.min(1,(g-HIT2+.62)/.62)),u=g>LAUNCH?(g-LAUNCH)*(g-LAUNCH)*5:0;
  let d=GAPC*q*q-(GAPC+.45)*sm(g,HIT1+.9,HIT1+2.1)+(GAPC+.45)*r*r-(GAPC-BACK)*sm(g,HIT2+1,HIT2+2.6);d+=u;const k=Math.min(1,u/4.6),side=-2.7*k*k*(3-2*k);
  return{d,x:TRUCK.x+d,z:TRUCK.z+side,yaw:2.7*6*k*(1-k)/4.6*.8,u,rev:g>HIT1+.8&&g<HIT1+2.1||g>HIT2+.9&&g<HIT2+2.6,blink:g>INSIDE&&g<HIT1||g>HIT1+2.2&&g<HIT2||g>HIT2+2.7&&g<SHOUT,spin:g>BURN?Math.min(g-BURN,1.6)*9:0};};
const SIDE=-1; // he drives from the left seat
// the way the sleepwalkers go: up the street, past the bear check, through the gate. Between IN and OUT they are inside
const PATH=[...(BIG?[...WE.PATH,[-53.5,12.7],[-53.5,8.6]]:[[-52,8.6]]),[-27,8.6],[-20,3],[-13,-1.2],[-4,-6.2],[2.6,-9.4],[2.6,-12.6],[8.4,-12.6],[8.4,-9.4],[8.7,-5],[13,-.6],[18.4,2],[30,2],[36,-2],[54,-2]];
const SEG=[];let LEN=0;for(let i=1;i<PATH.length;i++){const[a,b]=[PATH[i-1],PATH[i]],shop=Math.abs(a[1])>12&&Math.abs(b[1])>12,l=shop&&b[0]<0?4:Math.hypot(b[0]-a[0],b[1]-a[1]);SEG.push({a,b,l,s:LEN,shop,out:a[0]>5});LEN+=l;}
const WALK=1.25,GAPW=4.4,WN=Math.floor(LEN/GAPW),TAIL=12; // TAIL: where the last of them is as it starts, and that is the burnt one
export function build({THREE,scene,mat,neonMat,mesh,bx,cyl,sph,solid,board,T,face,sign,wireBear,metal,crateM,crateTop,cyanN,lamps,solids:solidsOf,camera}){
  let sd=11;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const trim=mat(0x2a2f3a),darkB=mat(0x12141b),kerbM=mat(0x4a4f5a),rub=mat(0x0c0d11),chrome=mat(0x8b95a3),glassM=mat(0x0c1826),white=neonMat(0xffd9a8,1.7),red=neonMat(0xff3040,1.6);
  const gl=(m,k)=>{m.userData.shine=k;return m;};gl(chrome,2.2);gl(glassM,2.4);gl(trim,.5); // how much each one mirrors the street
  /* ---- the buildings: painted fronts with lit windows ---- */
  const front=(base,lit)=>{const c=document.createElement('canvas'),e=document.createElement('canvas');c.width=c.height=e.width=e.height=512;const x=c.getContext('2d'),y=e.getContext('2d');x.fillStyle=base;x.fillRect(0,0,512,512);y.fillStyle='#000';y.fillRect(0,0,512,512);
    for(let i=0;i<900;i++){x.fillStyle='rgba('+(r()<.5?'0,0,0':'255,255,255')+','+r()*.05+')';x.fillRect(r()*512,r()*512,2+r()*26,1+r()*3);}
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=i*128+24,Y=j*128+22;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(X-6,Y-6,92,92);x.fillStyle='#0b1220';x.fillRect(X,Y,80,80);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(X-8,Y+84,96,6);
      if(r()<lit){const k=r(),q=k<.55?'#2f6fd0':k<.85?'#c98a45':'#a83a80',g=y.createLinearGradient(0,Y,0,Y+80);g.addColorStop(0,q);g.addColorStop(1,'#000');y.fillStyle=g;y.globalAlpha=.55+r()*.45;y.fillRect(X,Y,80,80);y.globalAlpha=1;if(r()<.4){y.fillStyle='#000';y.beginPath();y.arc(X+40,Y+62,14,0,7);y.arc(X+29,Y+48,6,0,7);y.arc(X+51,Y+48,6,0,7);y.fill();}} // a bear in the window
      x.fillStyle='#1a2230';x.fillRect(X+38,Y,4,80);y.fillStyle='#000';y.fillRect(X+38,Y,4,80);}
    const m=t=>{const q=new THREE.CanvasTexture(t);q.colorSpace=THREE.SRGBColorSpace;q.wrapS=q.wrapT=THREE.RepeatWrapping;q.anisotropy=4;return q;};return new THREE.MeshLambertMaterial({map:m(c),emissive:0xffffff,emissiveMap:m(e),emissiveIntensity:.9});};
  const F=[front('#4a3a3c',.3),front('#333d4c',.26),front('#40453c',.22)];
  const high=mat(0x2a2f3a);high.userData.far=true; // trims up on the buildings throw no shadow, or they would stripe the road
  const wall=(cx,w,h,s,m)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/10,u.getY(i)*h/10+.02);const o=mesh(g,m,cx,h/2+3.2,s*13);o.rotation.y=s<0?0:N;
    bx(w,3.3,.5,darkB,cx,1.65,s*13.2);bx(w+.3,.3,.9,high,cx,3.35,s*12.95);bx(w+.3,.45,.8,high,cx,h+3.3,s*13);for(const e of[-1,1])bx(.4,h+3,.5,high,cx+e*(w/2-.1),(h+3)/2,s*12.95);};
  for(const s of[-1,1]){let x=-52;while(x<70){if(s>0&&x===42.5)x=47.5;let w=s<0&&x<0&&x>-9?8:8+r()*5;const h=7+r()*9;if(s>0&&x<42.5&&x+w>38.5)w=42.5-x;wall(x+w/2,w,h,s,F[r()*3|0]);x+=w;}}
  if(BIG)for(const s of[-1,1]){let x=-52;while(x>-134){const w=8+r()*5,h=7+r()*9;wall(x-w/2,w,h,s,F[r()*3|0]);x-=w;}}
  for(const s of[-1,1])for(const[a,b]of BIG?[[TX,-117.2],[-104.8,WE.T0-.4],[WE.T1+.4,71]]:[[-53,71]])bx(b-a,.16,.24,kerbM,(a+b)/2,.08,s*5.1); // kerbs
  // the end of the street: a cross road, a train bridge over it and the next block behind
  for(const[z,w,h,k]of[[-15,14,17,1],[19,11,20,1]]){const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/10,u.getY(i)*h/10);const o=mesh(g,F[k],82,h/2+3,z);o.rotation.y=W;bx(.5,3.2,w,darkB,82,1.6,z);bx(.8,.4,w,trim,81.8,h+3,z);}
  bx(4,.9,46,trim,72,7.4,0);bx(.2,.7,46,mat(0x3a4250),69.9,8.2,0);for(const z of[-8.5,8.5])bx(1.1,7,1.1,darkB,72,3.5,z);bx(.08,.1,46,neonMat(0xff2fa8,1.6),69.85,7,0);for(let i=0;i<5;i++)bx(.1,1.5,2.6,i===2?glassM:neonMat(0xffd9a8,.9),81.7,1.6,-13+i*7);
  sign('FACTORY ROAD','#8fe6ff',5,.9,69.7,6.2,0,W);
  const clock=(w,x,y,z)=>{const q=notice(5,w);q.position.set(x,y,z);q.rotation.y=W;scene.add(q);bx(.14,w*.375+.24,w+.24,trim,x+.1,y,z);};clock(5,69.6,4.7,-1);clock(3.7,GX-.2,3.9,-6);
  // far off, behind everything: something big with its lights on. Nobody says what it is, and everybody out here is walking toward it
  {const c=document.createElement('canvas');c.width=1024;c.height=768;const x=c.getContext('2d');const g=x.createRadialGradient(512,560,40,512,560,500);g.addColorStop(0,'rgba(255,120,50,.34)');g.addColorStop(1,'rgba(255,120,50,0)');x.fillStyle=g;x.fillRect(0,0,1024,768);x.fillStyle='#07080f';for(const[X,W,H]of[[150,190,330],[330,360,430],[680,210,350]])x.fillRect(X,768-H,W,H);for(let i=0;i<5;i++){x.beginPath();x.moveTo(330+i*72,338);x.lineTo(330+i*72,300);x.lineTo(402+i*72,338);x.fill();}
    for(const[X,H]of[[215,560],[455,680],[585,640],[790,580]]){x.fillStyle='#07080f';x.beginPath();x.moveTo(X-24,768);x.lineTo(X-15,768-H);x.lineTo(X+15,768-H);x.lineTo(X+24,768);x.fill();x.fillStyle='#ff3a2a';x.beginPath();x.arc(X,768-H+12,7,0,7);x.fill();const s=x.createLinearGradient(X,768-H,X+90,768-H-90);s.addColorStop(0,'rgba(255,170,130,.3)');s.addColorStop(1,'rgba(255,170,130,0)');x.fillStyle=s;for(let k=0;k<4;k++){x.beginPath();x.arc(X+8+k*22,768-H-14-k*16,14+k*9,0,7);x.fill();}}
    x.fillStyle='#d9853a';for(let j=0;j<22;j++)for(let i=0;i<51;i++){const X=160+i*14,Y=352+j*17,top=X<326||X>688?446:350;if(Y>top&&j%4!==3&&i%9!==8)x.fillRect(X,Y,8,6);}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=mesh(new THREE.PlaneGeometry(34,25.5),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false}),78,12.4,-1);m.rotation.y=W;m.userData.keep=1;m.name='factory';}
  // shops with the lights left on, and shutters between them
  const shut=mat(0x39414e),shopAt=[];for(let i=0,n=0;i<22;i++){const s=i%2?1:-1,x=-47+i*4.9;if(s<0&&x>-1.5&&x<13||Math.abs(x+34)<2.4&&s<0||Math.abs(x+4.4)<4&&s>0||s>0&&x>40.9&&x<49.1)continue;r();if(i%4>1&&i!==3){bx(2.8,2.4,.1,shut,x,1.25,s*12.9);for(let j=0;j<6;j++)bx(2.8,.04,.04,trim,x,.3+j*.38,s*12.83);}else shopAt.push([n++%8,x,s]);}
  shops(scene,shopAt);
  // Fuzz Tech's orders to the street, between the shop fronts
  scene.add(posters([[1,-49.4,-1],[0,-42.1,-1],[3,-30,-1],[2,-16.5,-1],[5,-7,-1],[6,16.6,-1],[4,24.4,-1],[7,31.4,-1],[0,38.5,-1],[2,-44.6,1],[4,-37.2,1],[7,-27.4,1],[1,-12,1],[3,4.9,1],[5,14.7,1],[0,24.5,1],[6,34.3,1]].filter(([,x,s])=>!shopAt.some(q=>q[2]===s&&Math.abs(q[1]-x)<3)).map(([i,x,s])=>[i,x,2,s*12.84,s<0?0:N,2]),.3));
  if(BIG)for(const[x,s]of[[-128,1],[-121.5,1],[-121,-1],[-101,1],[-93.4,1],[-89.4,1],[-82.4,1],[-98,-1],[-94.4,-1],[-83,-1],[-70,1],[-65,-1],[-58.6,-1],[-58.4,1]]){bx(3,1.7,.1,glassM,x,1.5,s*12.9);bx(3.2,.12,.3,trim,x,.6,s*12.8);bx(3.3,.1,.8,x%2?cyanN:red,x,2.6,s*12.6);}
  /* ---- the tower door behind him, closed ---- */
  const tower=mat(0x171c28);tower.userData.far=true;bx(.6,14,27,tower,TX,7,0);bx(.3,4.4,5,trim,TX+.4,2.2,0);bx(.2,.12,5.4,cyanN,TX+.6,4.5,0);for(const s of[-1,1])bx(.2,4.4,.12,cyanN,TX+.6,2.2,s*2.7);
  /* ---- the collection point: in, and out again, and nobody lets go of anybody ---- */
  bx(13,3.2,.2,neonMat(0x2a6fd8,.75),5.5,1.6,-12.88);for(let i=0;i<8;i++)bx(.14,3.2,.3,trim,-.9+i*1.83,1.6,-12.78);for(const x of[2.6,8.4]){bx(1.7,2.7,.12,white,x,1.35,-12.72);bx(2.1,.16,.4,cyanN,x,2.84,-12.6);}
  sign('IN','#8fe6ff',1.2,.4,2.6,3.12,-12.35,0);sign('OUT','#8fe6ff',1.2,.4,8.4,3.12,-12.35,0);
  board(4.2,1.4,5.5,4.4,-12.6,0,(x,w,h)=>{x.fillStyle='#04101f';x.fillRect(0,0,w,h);T(x,'BEAR CHECK 4',w/2,52,'bold 40px sans-serif','#fff');T(x,'HOLD HANDS. KEEP WALKING.',w/2,104,'bold 30px sans-serif','#8fe6ff');T(x,'Please do not let go of your bear.',w/2,146,'24px sans-serif','#a8b4c4');});
  for(const x of[-.2,11.2])for(let i=0;i<3;i++){sph(.34,.38,.3,mat([0x8a5a3a,0x6f4a34,0xa9774f][i]),x+i*.0,.42+i*.62,-12.25);}
  /* ---- things to hide behind: parked cars, a bus stop, a noodle cart, crates ---- */
  const rb=(w,h,d,k)=>{const q=new THREE.Shape(),a=w/2-k,b=h/2-k;q.absarc(a,b,k,0,E);q.absarc(-a,b,k,E,N);q.absarc(-a,-b,k,N,N*1.5);q.absarc(a,-b,k,N*1.5,N*2);const g=new THREE.ExtrudeGeometry(q,{depth:d-.16,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:2,curveSegments:4});g.translate(0,0,-(d-.16)/2);const n=g.attributes.position.count,I=[];for(let i=0;i<n;i++)I.push(i);g.setIndex(I);return g;};
  const parked=[[-39.5,3.8,0x5a2230,1],[-31,3.8,0x2b4a5e,1],[-24,-4,0x3c3f49,-1],[-9.4,3.9,0x6a5a2c,1],[-1.6,3.8,0x284a3c,1],[12.4,4,0x4a2f5e,1],[28.5,-4.1,0x5e3524,-1],[35.6,-4.1,0x2c3e66,-1]];for(const[x,z]of parked)solid(x,z,4.1,1.9,1.4,darkB,false);parkedCars(scene,parked,{white,red,cyan:cyanN,pink:neonMat(0xff2fa8,1.5)});
  const crate=(x,z,w,h,y=0)=>{solid(x,z,w,w,y+h,crateM,true,y);bx(w+.06,.06,w+.06,crateTop,x,y+h,z);};
  // a scaffold on the south side: up the crate, along the planks to the fuse box and a spare chip
  crate(-9.4,10.4,1.7,1.05);solid(-4.6,10.8,7.6,2.2,2.1,trim,false);bx(7.7,.14,2.3,mat(0x6a4a2c),-4.6,2.03,10.8);for(const x of[-8.3,-4.6,-.9])for(const z of[9.8,11.8])bx(.09,4.2,.09,chrome,x,2.1,z);for(const z of[9.8,11.8])bx(7.6,.07,.07,chrome,-4.6,4.1,z);bx(7.5,1.9,.06,mat(0x1f2f3a),-4.6,1,9.9);
  // bus stop: two sides and a roof
  solid(-20.6,10.6,.2,2.6,2.4,trim);solid(-15.4,10.6,.2,2.6,2.4,trim);bx(5.6,.14,2.9,trim,-18,2.5,10.6);bx(5.2,1.7,.06,glassM,-18,1.4,11.85);bx(3.6,.12,.6,chrome,-18,.55,11.3);sign('NIGHT BUS: CANCELLED','#ffcf7a',3.4,.45,-18,2.85,9.2,N);
  board(.9,.66,-16.6,1.55,11.78,N,(x,w,h)=>{x.fillStyle='#d8d2c0';x.fillRect(0,0,w,h);T(x,'SIDEWALK RULES',w/2,h*.2,'bold 44px sans-serif','#16243a');['1. Walk softly.','2. No singing.','3. No rabbits.'].forEach((t,i)=>T(x,t,w/2,h*(.44+i*.2),'40px sans-serif','#16243a'));});
  // noodle cart
  solid(-22.6,-9.4,3.2,1.6,1.4,mat(0x7a2c22));bx(3.6,.1,2.2,red,-22.6,2.7,-9.3);for(const s of[-1,1])bx(.08,1.4,.08,chrome,-22.6+s*1.5,2,-8.5);bx(2.8,.1,.06,white,-22.6,2.5,-8.4);sign('NOODLES','#ffe0a0',2.4,.6,-22.6,3.15,-8.3,0);
  solid(-41.8,-10.6,3,1.5,1.35,mat(0x2f4438));bx(3.1,.1,1.6,trim,-41.8,1.4,-10.6);
  crate(17.6,-10.4,1.8,1.05);crate(19.4,-10.6,1.7,2);crate(33.6,10.6,1.8,1.05);solid(41.6,-9.9,3.2,1.6,1.35,mat(0x2f4438));bx(3.3,.1,1.7,trim,41.6,1.4,-9.9);
  /* ---- street lamps ---- */
  const cone=new THREE.ConeGeometry(2.3,5,16,1,true);{const q=cone.attributes.position,a=[];for(let i=0;i<q.count;i++)a.push(1,1,1,q.getY(i)>0?1:0);cone.setAttribute('color',new THREE.Float32BufferAttribute(a,4));}
  for(const[x,z,c]of LAMPS){const s=Math.sign(z);solid(x,z,.3,.3,5.4,trim,false);bx(.16,5.4,.16,trim,x,2.7,z);bx(.12,.12,1.5,trim,x,5.4,z-s*.7);bx(.36,.12,.7,neonMat(c,2.4),x,5.3,z-s*1.3);const o=mesh(cone,new THREE.MeshBasicMaterial({color:c,vertexColors:true,transparent:true,opacity:.09,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),x,2.75,z-s*1.3);o.layers.set(1);}
  /* ---- the gate: posts, light beams, and a lane that lets sleepers through ---- */
  const beamM=new THREE.MeshBasicMaterial({color:0xff3048,transparent:true,opacity:.8,toneMapped:false}),laneM=new THREE.MeshBasicMaterial({color:0x40ff9a,transparent:true,opacity:.5,toneMapped:false}),gate=new THREE.Group();scene.add(gate);
  for(const z of[-12.2,-8,-4,GAP[0]-.25,GAP[1]+.25,8,12.2]){bx(.4,3.2,.4,trim,GX,1.6,z);bx(.44,.1,.44,cyanN,GX,3.2,z);}
  for(const[a,b]of[[-12.2,GAP[0]-.25],[GAP[1]+.25,12.2]])for(let i=0;i<5;i++)bx(.05,.05,b-a,beamM,GX,.4+i*.6,(a+b)/2,gate);
  const lane=bx(.05,2.7,GAP[1]-GAP[0],laneM,GX,1.45,2);laneM.opacity=.2;bx(.5,.5,3.5,trim,GX,3.3,2);sign('SLEEPERS ONLY','#7dffd0',3,.44,GX-.28,3.32,2,W);
  // one lamp on the gate for each fuse that feeds it
  const feed=[1.4,2.6].map(z=>{const m=new THREE.MeshBasicMaterial({color:0xff3048,toneMapped:false});bx(.3,.34,.5,trim,GX-.05,3.74,z);const o=mesh(new THREE.SphereGeometry(.15,12,8),m,GX-.24,3.74,z);o.userData.keep=1;return m;});
  /* ---- the fuse boxes ---- */
  const boxes=BOX.map((b,i)=>{if(!b||b.car)return null;const g=new THREE.Group();g.position.set(b.x,b.y+1.35,b.z+(b.face?.35:-.35));g.rotation.y=b.face;scene.add(g);const m=new THREE.MeshBasicMaterial({color:0xff3048,toneMapped:false});const q=breakerBox(m,{pipes:1,ground:i!==1});q.scale.setScalar(.82);g.add(q);
    const col=mesh(new THREE.CylinderGeometry(.8,.8,8,20,1,true),new THREE.MeshBasicMaterial({color:0xffc24a,transparent:true,opacity:.045,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),b.x,b.y+4,b.z);
    board(.8,.24,b.x,b.y+.78,b.z+(b.face?.25:-.25),b.face,(x,w,h)=>{x.fillStyle='#e8dcae';x.fillRect(0,0,w,h);T(x,'GATE POWER',w/2,66,'bold 62px sans-serif','#1a1a1a');T(x,'DO NOT TOUCH',w/2,124,'bold 44px sans-serif','#a02020');});return{m,col,q};});
  /* ---- the speaker by the car: a post, two horns, and the signal coming out of them ---- */
  const spG=new THREE.Group();spG.position.set(SP.x,0,SP.z);spG.rotation.y=N;scene.add(spG);solid(SP.x,SP.z,.5,.5,3.6,trim,false);bx(.16,3.7,.16,trim,0,1.85,0,spG);for(const a of[.5,-.75]){const h=new THREE.Mesh(new THREE.CylinderGeometry(.34,.07,.5,16,1,true),mat(0x8b95a3));h.material.side=THREE.DoubleSide;h.rotation.set(E,0,0);const q=new THREE.Group();q.position.set(0,3.35,.12);q.rotation.set(.32,a,0,'YXZ');h.position.z=.28;q.add(h);spG.add(q);}
  const wavM=[0,1,2].map(()=>new THREE.MeshBasicMaterial({color:0xff3a2c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})),wavG=new THREE.Group();wavG.position.set(SP.x,3.35,SP.z-.25);wavG.rotation.set(.5,N-.35,0,'YXZ');scene.add(wavG);const wav=wavM.map(m=>{const q=new THREE.Mesh(new THREE.TorusGeometry(.4,.022,6,28),m);wavG.add(q);return q;});
  /* ---- his car, and who is in it ---- */
  const tk=new THREE.Group();scene.add(tk);const tk0=new THREE.Group();tk.add(tk0);wagon(tk0);let car=null; // tk0: the simple car, until the sculpted one has loaded
  const signT=(()=>{const c=document.createElement('canvas');c.width=768;c.height=208;const x=c.getContext('2d');T(x,'STEEL FOX',384,70,'bold 112px sans-serif','#ff7a35');T(x,'EV & ELECTRIC',384,164,'bold 68px sans-serif','#eef2f7');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;})();{
for(const s of[-1,1]){const q=mesh(new THREE.PlaneGeometry(1.9,.515),new THREE.MeshLambertMaterial({map:signT,transparent:true,emissive:0xffffff,emissiveMap:signT,emissiveIntensity:.18}),.08,.69,s*.985,tk0);q.rotation.y=s<0?N:0;}}
  // the same sign he parked under in Chapter 1
  {const X=TRUCK.x+1.6,Z=5.75;bx(.07,2.9,.07,mat(0x4a545c),X,1.45,Z);
    // the alley under the tower, where the night began
    for(const[x,t]of[[42.5,E],[47.5,-E]]){const w=mesh(new THREE.PlaneGeometry(12,13),F[1],x,6.5,19);w.rotation.y=t;bx(.5,12,.5,high,x,6,13);}const end=mesh(new THREE.PlaneGeometry(5,13),F[0],45,6.5,24.5);end.rotation.y=N;bx(5,.5,.5,trim,45,4.7,12.9);sign('Neon Alley','#ff2fa8',4.4,1.1,45,5.6,12.6,N);
    for(let i=0;i<11;i++)bx(.05,2.3,.05,trim,42.75+i*.45,1.2,13.2);for(const y of[.25,2.3])bx(4.9,.07,.07,trim,45,y,13.2);bx(1.1,1,1.1,crateM,43.6,.5,15.6);bx(1.1,1,1.1,crateM,43.8,1.5,15.7);bx(1.1,1,1.1,crateM,46.3,.5,17);bx(.5,.16,.3,neonMat(0xff2fa8,1.6),45,3.9,23.9);
const q=mesh(new THREE.PlaneGeometry(1.15,.86),new THREE.MeshBasicMaterial({map:parkSign(),color:0xb0b4bc}),X-.05,2.5,Z);q.rotation.y=-E;}
  const headL=new THREE.MeshBasicMaterial({color:0x30343c,toneMapped:false}),tailL=new THREE.MeshBasicMaterial({color:0x5a1018,toneMapped:false}),turnL=new THREE.MeshBasicMaterial({color:0x3a2408,toneMapped:false});for(const s of[-1,1]){bx(.05,.11,.3,headL,2.455,.83,s*.63,tk0).rotation.set(0,s*-.42,.25);bx(.07,.4,.17,tailL,-2.535,.98,s*.795,tk0).rotation.y=s*.5;}for(const x of[-2.5,2.42])bx(.06,.07,.12,turnL,x,.7,.84,tk0);
  const drv=new THREE.Group();drv.position.set(.66,1.16,SIDE*.34);tk.add(drv);{const f=mat(0x8a5a3a),d=mat(0x1a1210);sph(.3,.34,.3,f,0,-.2,0,drv);sph(.3,.28,.28,f,0,.28,0,drv);for(const s of[-1,1])sph(.1,.1,.08,f,0,.52,s*.2,drv);sph(.12,.1,.12,mat(0xd0a878),.25,.22,0,drv);for(const s of[-1,1])sph(.045,.045,.045,d,.26,.34,s*.12,drv);const c=new THREE.Mesh(new THREE.CylinderGeometry(.24,.26,.12,14),mat(0xd2691e));c.position.y=.56;drv.add(c);bx(.24,.03,.36,mat(0xd2691e),.24,.52,0,drv);} // he found the cap too
  drv.scale.setScalar(.95);
  // the sculpted one: the bear Fox burned. The shapes above drive if it can't load
  const waist=new THREE.Plane(new THREE.Vector3(0,1,0),0); // when he leans out, his legs stay in the car: nothing of him below this shows
  const dressCar=(renderer,shadow)=>Promise.all([makeWagon(renderer,shadow,signT.clone(),SIDE*.36),makeDriver(renderer,shadow,puffTex)]).then(([c,d])=>{tk.remove(tk0);tk.add(c.root);while(drv.children.length)drv.remove(drv.children[0]);drv.scale.setScalar(1);d.scale.multiplyScalar(.84);drv.add(d);car=c;renderer.localClippingEnabled=true;for(const m of d.userData.mats)m.clippingPlanes=[waist];}).catch(e=>console.warn('wagon:',e));
  // the getaway: he sits and spins the back wheels from BURN, and lets go at LAUNCH. Rubber stays on the street
  const skid=[-1,1].map(s=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,.24),new THREE.MeshBasicMaterial({color:0x020204,transparent:true,opacity:.8,depthWrite:false}));m.rotation.x=-E;m.position.set(TRUCK.x,.022,TRUCK.z+s*.86);m.renderOrder=1;m.visible=false;scene.add(m);return m;});
  const puffTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.45,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
  puffs=Array.from({length:64},()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:0x9aa2b8,transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);return{m,life:0,max:1,s:1,vx:0,vy:0,vz:0};});
  // the hatch: it swings up from the back of the roof, and only shows while it is open
  const rear=new THREE.Group(),lid=new THREE.Group(),[HX,HY]=WAGON.hinge;{const dark=new THREE.MeshBasicMaterial({color:0x05060a}),gray=mat(WAGON.paint),L=WAGON.lid;for(const i of[0,1]){const[a,b]=[L[i],L[i+1]],n=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,r=-Math.atan2(b[0]-a[0],b[1]-a[1]);bx(.02,n,1.5,dark,x-.025,y,0,rear).rotation.z=r;bx(.05,n,1.52,i?glassM:gray,x-.05-HX,y-HY,0,lid).rotation.z=r;if(i)for(const s of[-1,1])bx(.055,n,.09,gray,x-.055-HX,y-HY,s*.74,lid).rotation.z=r;}lid.position.set(HX,HY,0);rear.add(lid);rear.visible=false;tk0.add(rear);}
  // Ryker. A plain shape stands in for him until his model has loaded
  const rk={g:new THREE.Group(),a:null};rk.g.position.set(DOOR,0,TRUCK.z);rk.g.rotation.y=E;scene.add(rk.g);const rk0=new THREE.Group();rk.g.add(rk0);sph(.27,.5,.24,mat(0xd6dae2),0,.85,0,rk0);sph(.2,.22,.24,mat(0x1d1a1a),0,1.5,.04,rk0);for(const d of[-1,1]){bx(.12,.12,.6,mat(0xd6dae2),d*.2,1.12,.3,rk0);bx(.15,.5,.15,mat(0xd6dae2),d*.12,.25,0,rk0);}
  const dressRyker=(renderer,shadow)=>makeRyker(renderer,shadow).then(a=>{rk.a=a;rk.g.remove(rk0);rk.g.add(a.root);}).catch(e=>console.warn('ryker:',e));
  /* ---- the sleepwalkers: every part drawn in one go ---- */
  const G={body:new THREE.CapsuleGeometry(.27,.42,4,12),head:new THREE.SphereGeometry(.25,14,10),nose:new THREE.SphereGeometry(.11,8,6),ear:new THREE.ConeGeometry(.1,.3,6),arm:new THREE.CapsuleGeometry(.075,.42,3,8),leg:new THREE.CapsuleGeometry(.1,.3,3,8),slip:new THREE.SphereGeometry(.13,8,6),cap:new THREE.ConeGeometry(.23,.52,10),pom:new THREE.SphereGeometry(.075,8,6),lid:new THREE.BoxGeometry(.1,.025,.03),pack:new THREE.BoxGeometry(.62,.5,.42),bow:new THREE.BoxGeometry(.64,.09,.44)};
  const stripe=(()=>{const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,64,64);x.fillStyle='#9aa6bd';for(let i=0;i<4;i++)x.fillRect(i*16,0,6,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,1);return t;})();
  const inst=(g,n,m)=>{const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;scene.add(q);return q;},pj=()=>new THREE.MeshLambertMaterial({map:stripe}),pl=()=>new THREE.MeshLambertMaterial({color:0xffffff});
  const P={body:inst(G.body,WN,pj()),arm:inst(G.arm,WN*2,pj()),leg:inst(G.leg,WN*2,pj()),head:inst(G.head,WN,pl()),nose:inst(G.nose,WN,pl()),ear:inst(G.ear,WN*2,pl()),slip:inst(G.slip,WN*2,pl()),cap:inst(G.cap,WN,pj()),pom:inst(G.pom,WN,pl()),lid:inst(G.lid,WN*2,pl()),pack:inst(G.pack,WN,pl()),bow:inst(G.bow,WN,pl())};
  const FUR=[0x9a8f86,0xc9a27a,0x6b6f7c,0xd8cfc2,0x8a5f46,0x4f4a52,0xb98352],PJ=[0x86a8e0,0xe0a0b4,0x9ad0b0,0xe0cf90,0xb8a0e0,0xe8e4da],C=new THREE.Color();
  const who=[];for(let i=0;i<WN;i++){const f=FUR[i*5%7],p=PJ[i*7%6],ears=i%3;who.push({k:.86+r()*.26,ph:r()*.35,ears,ox:0,oz:0,x:0,z:0,h:0});for(const n of['body','cap'])P[n].setColorAt(i,C.set(p));for(const n of['arm','leg'])for(const j of[0,1])P[n].setColorAt(i*2+j,C.set(p));P.head.setColorAt(i,C.set(f));P.nose.setColorAt(i,C.set(f).lerp(new THREE.Color(0xffffff),.45));for(const j of[0,1]){P.ear.setColorAt(i*2+j,C.set(f));P.slip.setColorAt(i*2+j,C.set(0xd8d2c8));P.lid.setColorAt(i*2+j,C.set(0x120d10));}P.pom.setColorAt(i,C.set(0xf0ece4));P.pack.setColorAt(i,C.set(0xb4ac9c));P.bow.setColorAt(i,C.set(0xb8281c));}
  const A=new THREE.Matrix4(),B=new THREE.Matrix4(),Q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s1=new THREE.Vector3();
  const put=(q,i,x,y,z,rx,ry,rz,sx=1,sy=sx,sz=sx)=>{B.compose(v.set(x,y,z),Q.setFromEuler(e.set(rx,ry,rz)),s1.set(sx,sy,sz));q.setMatrixAt(i,B.premultiply(A));};
  const R=new THREE.Matrix4(),lampAt=[0,1];
  // the sculpted ones, once they have loaded: a rabbit and a beagle by turns. Until then (or if they can't load) the simple shapes walk
  const PJ2=[0xcfd4de,0xb9cdf2,0xf2c4cf,0xbfe3cb,0xf1e2b4,0xd2c4ee];let crowd=null;{const c=[0,0];who.forEach((w,i)=>{w.kind=i%2;w.n=c[w.kind]++;});}
  const dressCrowd=(renderer,shadow)=>makeCrowd(renderer,scene,['rabbit','beagle'].map((name,k)=>{const L=who.map((w,i)=>[w,i]).filter(q=>q[0].kind===k);return{name,n:L.length,tint:L.map(([,i])=>PJ2[i*5%6])};}),shadow).then(c=>{crowd=c;for(const n in P)if(n!=='pack'&&n!=='bow')P[n].visible=false;}).catch(e=>console.warn('sleepwalkers:',e));
  // everybody's bear, paw up, a step ahead. Ryker's stands beside him. And at the very back of the line, the burnt one: paw up, nobody holding it
  const TALL=1.06;let kin=null,ash=null;const dressBears=(renderer,shadow)=>{makeRanks(renderer,scene,WN+1,{tall:TALL,lead:true,shadow}).then(r=>{kin=r;}).catch(e=>console.warn('bears:',e));
    makeDriver(renderer,shadow,puffTex).then(d=>{const b=d.userData.bones,g=new THREE.Group();for(const n of['legL','legR','shinL','shinR'])b[n].rotation.set(0,0,0);d.children[0].position.y=0;d.rotation.y=0;d.position.set(0,0,0);d.scale.setScalar(.62);g.add(d);const q=reduced();b.chest.add(q);q.position.set(0,.02,.45);q.scale.setScalar(1.25);scene.add(g);ash={g,...rig(b)};}).catch(e=>console.warn('burnt:',e));};
  let tip=0;function pals(t,V,f){if(kin){tip+=((V.tip?1:0)-tip)*.05;kin.U.uTip.value=tip;let n=0;for(let i=0;i<WN;i++){const w=who[i];if(w.hide||Math.abs(w.x-f.x)>46)continue;const c=Math.cos(w.h),s=Math.sin(w.h),q=w.k;kin.set(n++,w.x+s*.72*q-c*.12,w.z+c*.72*q+s*.12,w.h,(t*3.4+w.ph)*1.9,.9);}
      const P=V.pal;if(P){kin.set(n++,P.x,P.z,P.h,P.a,P.k);}kin.count(n);kin.done();}
    const b=V.ash;if(ash){ash.g.visible=!!b&&!b.hide;if(ash.g.visible){const a=t*3.4*1.7,up=ash.walk(a,.8);ash.g.position.set(b.x,up,b.z);ash.g.rotation.set(0,b.h,.05*Math.sin(a));ash.b.armL.scale.setScalar(1.45);ash.arm('L',2.2+.06*Math.sin(a),.12,.05);ash.arm('R',.08+.35*Math.sin(a),.1);const l=(t+2)%7;ash.head(-.05,l<1.1?.7:l>1.5&&l<2.4?-.6:0,0);}}}
  function walkers(t){for(let i=0;i<WN;i++){const w=who[i],a=t*3.4+w.ph,sw=Math.sin(a),k=w.hide?0.0001:w.k,bob=Math.abs(Math.cos(a))*.03;A.compose(v.set(w.x,0,w.z),Q.setFromEuler(e.set(0,w.h+Math.sin(a*.5)*.07,Math.sin(a*.5)*.05)),s1.set(k,k,k));
    if(crowd){crowd.set(w.kind,w.n,A,sw);const box=.0001;put(P.pack,i,0,.99,.50,0,0,0,box);put(P.bow,i,0,.99,.50,0,0,0,box);continue;}
    put(P.body,i,0,.78+bob,0,.05,0,0);put(P.head,i,0,1.36+bob,.04,.2+Math.sin(a*.5)*.06,0,.16*Math.sin(w.ph));put(P.nose,i,0,1.28+bob,.27,.2,0,0,1,.85,1.15);put(P.cap,i,.05,1.68+bob,-.05,-.35,0,-.3);put(P.pom,i,.16,1.9+bob,-.16,0,0,0);
    const box=.0001;put(P.pack,i,0,.98+bob,.52,0,0,0,box);put(P.bow,i,0,.98+bob,.52,0,0,0,box);
    for(const j of[0,1]){const s=j?1:-1,E2=[[.1,.34,.8,1],[.15,.52,.9,1.7],[.23,.2,.9,.7]][w.ears];put(P.ear,i*2+j,s*E2[0],1.42+E2[1]*.5+bob,0,0,0,-s*(w.ears===2?.8:.2),E2[2],E2[3],E2[2]*.6);put(P.lid,i*2+j,s*.1,1.38+bob,.275,0,0,s*.15);
      put(P.arm,i*2+j,s*.24,1.02+bob+(j?.03:-.02)*sw,.32,1.5-.05*sw,0,0);const l=(j?1:-1)*sw*.32;put(P.leg,i*2+j,s*.13,.34,Math.sin(l)*.14,-l,0,0);put(P.slip,i*2+j,s*.13,.09+Math.max(0,l)*.12,Math.sin(l)*.3+.05,0,0,0,.9,.6,1.3);}}
    if(crowd)crowd.done();for(const n in P)if(P[n].visible)P[n].instanceMatrix.needsUpdate=true;}
  // the spare earmuffs on the dashboard, and the signal trying to get into his head
  const spare=earmuffs();spare.scale.setScalar(.5);spare.position.set(.98,1.06,.3);spare.rotation.set(.5,E,0);tk.add(spare);const rings=headRings(scene),PAW=new THREE.Vector3();
  // the car in front
  const ahead=new THREE.Group();scene.add(ahead);parkedCars(ahead,[[0,0,0x3a4a5e,1]],{white,red,cyan:cyanN,pink:neonMat(0xff2fa8,1.5)});const flash=new THREE.MeshBasicMaterial({color:0x3a2408,toneMapped:false});for(const x of[-2.02,2.02])for(const z of[-.7,.7])bx(.08,.12,.2,flash,x,.66,z,ahead);
  // him, from asleep to the back seat. V.sc is the time since Fox put the earmuffs on him, V.up how awake he is, V.in the climb, V.hold his hand in the bear's
  function ryker(t,V,fx){const s=V.sc||0,up=V.up||0,c=V.in||0,g=V.go||0,on=!V.ears&&!g;wav.forEach((q,i)=>{const k=(t*.55+i/3)%1;q.position.z=.35+k*2.4;q.scale.setScalar(.7+k*1.9);wavM[i].opacity=s>0||c||g?0:.5*Math.sin(k*N);});
    rings.at([DOOR-.02,1.62,TRUCK.z],t,g||c?0:!V.ears?clamp((12-Math.hypot(fx.x-DOOR,fx.z-TRUCK.z))/3,0,1)*.8:.7*clamp((2.7-s)/.8,0,1),!!V.ears);
    spare.visible=!(V.box&&V.box[2]);
    if(g){const m=drive(g),j=Math.exp(-Math.max(0,g-HIT1)*6)*(g>HIT1)+1.5*Math.exp(-Math.max(0,g-HIT2)*6)*(g>HIT2);rk.g.visible=!!rk.a;PAW.set(-.72,-.17,.2).applyEuler(tk.rotation).add(tk.position);rk.g.position.copy(PAW);rk.g.rotation.set(0,E+tk.rotation.y,0);
      if(rk.a)rk.a.pose({awake:1,seat:1,nod:.05+.3*j,turn:g<INSIDE?-.25*sm(g,1.9,2.3):0,blink:(t%3.1)<.12?1:0,ears:true});return;}
    const b=(t*.62)%1,hit=on?Math.max(0,1-Math.abs(b-.5)*7):0,q=clamp(c/1.5,0,1),cl=clamp((c-1.3)/1.1,0,1),e=q*q*(3-2*q);rk.g.visible=c<2.35;
    const back=on?-.16*(1-hit):-.22*up;rk.g.position.set(DOOR+back+(c?.22*up+cl*1.85-.1*e:0),cl>0?Math.min(.7,cl*1.8)+Math.sin(Math.min(1,cl*1.6)*N)*.08:0,TRUCK.z);rk.g.rotation.set(1.15*Math.min(1,cl*2.2),E+(V.face||0)*(1-e),0,'YXZ'); // he has to duck under the hatch
    const d=clamp(Math.min(c*1.6,(3.1-c)*2.4),0,1);rear.visible=d>.01&&!car;lid.rotation.z=-1.32*d*(2-d);if(car)car.lid.rotation.z=-1.6*d*(2-d);
    if(rk.a){rk.a.pose({awake:up,step:on?t*6.2:c>1.2?c*9:0,stride:on?.45:c>1.2&&c<2.3?.9:0,nod:V.nod||0,turn:V.turn||0,blink:up>.95&&(t%3.1)<.12||up>.3&&up<.75&&Math.sin(up*30)>.2?.9:0,ears:!!V.ears,bump:hit});
      const P=V.pal,h=V.hold||0;if(P&&h>.01&&!c){rk.g.updateMatrixWorld();rk.g.worldToLocal(PAW.set(DOOR-.04,.98,TRUCK.z+.42));rk.a.reach(PAW.x<0?'L':'R',PAW,h);}
      if(V.touch>.01&&!c){PAW.set(.25,1.56,.06);rk.a.reach('R',PAW,V.touch);}rk.a.bones.hips&&rk.a.bones.hips.updateMatrixWorld(true);}}
  const west=BIG?WE.makeWest({scene,solids:solidsOf,trim}):null;
  return {west,who,dressCrowd:(r,s)=>{dressCrowd(r,s);dressCar(r,s);dressRyker(r,s);dressBears(r,s);},animate(t,o){const V=o.v||{},f=o.fox;walkers(t);pals(t,V,f);if(west)west.draw(t,camera);
    // two real lights follow him from lamp to lamp
    const L=LAMPS.map((l,i)=>[Math.abs(l[0]-f.x),i]).sort((a,b)=>a[0]-b[0]);V.watch&&lamps[0].position.set(V.watch.x+2.6,V.watch.y||3.4,V.watch.z-3.6);for(let j=V.watch?1:0;j<2;j++){const l=LAMPS[L[j][1]],q=lamps[l[1]<0?0:1];q.position.x+=(l[0]-q.position.x)*.06;q.position.z=l[1]-Math.sign(l[1])*1.3;q.position.y=4.6;}
    beamM.color.setHex(V.open?0x20252c:0xff3048);gate.visible=!V.open;feed.forEach((m,i)=>m.color.setHex((V.lamps||0)>i?0x20252c:0xff3048));laneM.color.setHex(V.open?0x20303a:V.hid?0x40ff9a:0xffb040);lane.visible=!V.open;laneM.opacity=.16+.06*Math.sin(t*3);
    boxes.forEach((b,i)=>{if(!b)return;const d=V.box&&V.box[i];b.m.color.setHex(d?0x20252c:0xff3048);b.q.userData.set(!d,.02);b.col.visible=!d&&(i>1||!V.open);});
    const g=V.go||0,on=g>0,m=drive(g),bu=g>BURN?Math.min(1,(g-BURN)*4)*clamp(1-(g-LAUNCH-.4)*1.4,0,1):0,jolt=(a,k)=>g>a?k*Math.exp(-(g-a)*5)*Math.cos((g-a)*17):0,J=jolt(HIT1,.03)+jolt(HIT2,.05);
    tk.position.set(m.x,on?Math.sin(t*50)*(.004+.022*bu):0,m.z);tk.rotation.set(bu*.012*Math.sin(t*37),m.yaw,(g>LAUNCH?.05*Math.exp(-(g-LAUNCH)*1.6):-.018*bu)-J);tk.visible=m.x<69;
    {const a=g>HIT1?.1*(1-Math.exp(-(g-HIT1)*9)):0,b=g>HIT2?.26*(1-Math.exp(-(g-HIT2)*8)):0;ahead.position.set(TRUCK.x+2.5+GAPC+2.08+a+b,0,TRUCK.z+.05);ahead.rotation.z=jolt(HIT1,-.03)+jolt(HIT2,-.055);flash.color.setHex(g>HIT2&&Math.sin(t*9)>0?0xffb020:0x3a2408);}
    ryker(t,V,f);
    skid.forEach((q,i)=>{const L=g>BURN?Math.min(5,.5+m.u):0;q.visible=L>0;q.scale.x=Math.max(.01,L);q.position.x=TRUCK.x+BACK-1.85+L/2;});headL.color.setHex(on?0xfff2d0:0x30343c);tailL.color.setHex(on?0xff3040:0x5a1018);turnL.color.setHex(m.blink&&on&&Math.sin(t*9)>0?0xffb020:0x3a2408);
    // at the wheel: up into the mirror, round at who is in the back (yellow earmuffs), one nod, and eyes on the road
    drv.visible=on||(V.in||0)>1.6;{const back=sm(g,1.3,1.75)*(1-sm(g,3.1,3.5)),l=g>HIT1+.15&&g<HIT1+.8||g>HIT2+.2&&g<HIT2+1?Math.sin((g-HIT1)*8)*.25:0,nod=Math.sin(Math.PI*clamp((g-3.75)/.5,0,1))*.07;if(car){car.lights(on);car.rear(m.rev?2.2:1);car.roll(m.d,m.u>0?m.yaw*.9:g>HIT2+2.7?.35:0,m.spin);}waist.constant=-.2;drv.position.set(.3,1.13,SIDE*.36);drv.rotation.set(0,SIDE*-1.0*back+l,-nod-.06*sm(g,.35,.6)*(1-sm(g,1.1,1.35))*-1);}
    }};
}
export function play(a){
  const{fox,bears,solids,sfx,lullaby,toast,chat,say,setObj,win,doze:el,armL,armR,room,LINES,THREE,sph,mesh,mat,noRoom}=a,who=room.who;
  Object.assign(LINES,{walk:['Five more minutes.','Where are my shoes?'],pass:['Good. Keep walking.','Sleep well.','This one is doing it right.'],bump:['Mmf.','Sorry, Mom.']});
  LINES.door=['Mmf.','Five, six, seven, eight.','Encore.'];
  const WG=room.west;
  LINES.drone=['Are you awake?','Please close your eyes.','It is past curfew.'];
  const V={song:true,step:0,boss:false,open:false,box:[false,false,false,false,false],tip:false,hold:1,touch:0,pal:null,ash:null,hid:false,act:false,go:0,sc:0,up:0,in:0,face:0,nod:0,turn:0,ears:false};let t=0,knock=2,puffT=0,puffI=0,said='',lookX=0,pull=-1,k=0,near=99,murmur=4,passed=0,gateSaid=false,bump=0,hud='',opened=false,late=0;
  const lane={x0:GX-.3,x1:GX+.3,z0:GAP[0],z1:GAP[1],top:3,lane:true},bars=[{x0:GX-.25,x1:GX+.25,z0:-12.6,z1:GAP[0],top:3},{x0:GX-.25,x1:GX+.25,z0:GAP[1],z1:12.6,top:3}],park={x0:TRUCK.x-2.7,x1:TRUCK.x+2.7,z0:TRUCK.z-1.1,z1:TRUCK.z+1.1,top:2.25},car2={x0:TRUCK.x+2.5+GAPC,x1:TRUCK.x+6.8,z0:TRUCK.z-.95,z1:TRUCK.z+.95,top:1.4};solids.push(car2);
  const has=(s,y)=>{const i=solids.indexOf(s);if(y&&i<0)solids.push(s);if(!y&&i>=0)solids.splice(i,1);};
  const spot=d=>{const s=SEG.find(q=>d<=q.s+q.l)||SEG[0],u=(d-s.s)/s.l;return{x:s.a[0]+(s.b[0]-s.a[0])*u,z:s.a[1]+(s.b[1]-s.a[1])*u,h:Math.atan2(s.b[0]-s.a[0],s.b[1]-s.a[1]),s};};
  // the burnt one, last in line. He gets to the car before Fox does
  function tail(dt){const d=TAIL+t*WALK;if(d>LEN-.6||V.sc>0||V.go>0){V.ash=null;return;}const p=spot(d),b=V.ash||(V.ash={h:p.h});let q=(p.h-b.h)%(N*2);if(q>N)q-=N*2;if(q<-N)q+=N*2;b.h+=q*Math.min(1,dt*3);b.x=p.x;b.z=p.z;b.hide=p.s.shop||Math.abs(p.z)>12;
    const dx=b.x-fox.x,dz=b.z-fox.z,l=Math.hypot(dx,dz)||1;if(l<1){b.x+=dx/l*(1-l);b.z+=dz/l*(1-l);}}
  // Ryker's bear: beside him with a paw in his hand. Once he lets go it walks away by itself, paw still up
  function pal(dt){const P=V.pal||(V.pal={});if(V.left===undefined||V.left<0){Object.assign(P,{x:DOOR-.14,z:TRUCK.z+.62,h:E,a:t*6.2,k:V.sc||V.in||V.go?.0:.5});return;}
    V.left+=dt;const u=Math.max(0,V.left-.5)*1.15;P.a=u*5.2;P.k=u>0?.9:0;const out=Math.min(u,2.4);P.x=DOOR-.14+.25*out+Math.max(0,u-2.4);P.z=TRUCK.z+.62+.97*out;P.h=u<2.2?E-1.25*clamp(V.left*2,0,1):P.h+(E-P.h)*Math.min(1,dt*4);}
  function place(dt){tail(dt);pal(dt);for(let i=0;i<WN;i++){const w=who[i];let d=(t*WALK+i*GAPW)%LEN,s=SEG.find(q=>d<=q.s+q.l)||SEG[0];const u=(d-s.s)/s.l;let x=s.a[0]+(s.b[0]-s.a[0])*u,z=s.a[1]+(s.b[1]-s.a[1])*u;
    w.hide=i*GAPW<TAIL+1.5&&t*WALK+i*GAPW<LEN||(V.sc>0||V.go>0)&&x>(V.go>0?33:39)||s.shop||(Math.abs(s.b[1])>12?u>.75:Math.abs(s.a[1])>12?u<.25:false);w.out=s.out;const h=Math.atan2(s.b[0]-s.a[0],s.b[1]-s.a[1]);let dh=(h-w.h)%(N*2);if(dh>N)dh-=N*2;if(dh<-N)dh+=N*2;w.h+=dh*Math.min(1,dt*3);
    // they drift round whoever is in the way
    let px=0,pz=0;for(const g of[fox,...bears]){if(g.state==='out')continue;const dx=x-g.x,dz=z-g.z,q=Math.hypot(dx,dz)||.01;if(q<1.25){px+=(dx/q+.01)*(1.25-q);pz+=dz/q*(1.25-q);}}w.ox+=(px-w.ox)*Math.min(1,dt*6);w.oz+=(pz-w.oz)*Math.min(1,dt*6);w.x=x+w.ox;w.z=z+w.oz;}}
  const beside=i=>!!BOX[i]&&Math.hypot(fox.x-BOX[i].x,fox.z-BOX[i].z)<1.9&&Math.abs(fox.y-BOX[i].y)<1.1;
  const at=()=>BOX.findIndex((b,i)=>!V.box[i]&&(i>1||!V.open)&&(i!==4||V.box[2])&&beside(i));
  const busy=()=>V.go>0||V.sc>0;
  const wake=()=>{V.act=V.hid=false;};
  // the earmuffs are on: the signal slides off him, he wakes, they talk, he climbs in the back, and then the car leaves with him in it
  function scene(dt){const s=V.sc+=dt,to=(k,v,q=4)=>V[k]+=(v-V[k])*(1-Math.exp(-q*dt));fox.inv=9;fox.vx=fox.vz=0;
    if(s<TALK){fox.x=DOOR-.66;fox.z=TRUCK.z;fox.y=0;fox.ry=E;}if(!V.ears&&s>1){V.ears=true;sfx('land',.5);}
    V.up=clamp((s-2.1)/1.1,0,1);const now=a.chatNow();
    const fa=Math.atan2(fox.x-DOOR,fox.z-TRUCK.z)-E;if(s>TALK-.05&&!V.in){to('face',Math.atan2(Math.sin(fa),Math.cos(fa))*.93,s<TALK+.2?60:4);}
    if(!said&&s>TALK){said='a';fox.x=DOOR-1.75;fox.z=TRUCK.z-.45;fox.y=0;fox.ry=E;V.look=0;a.chat('x1','x2','x3','x4');return;}
    // "What bears?" He looks down at his hand, and lets go of it
    if(said==='a'&&s>TALK+1&&!now){V.look+=dt;if(V.look>1.5&&!(V.left>=0))V.left=0;if(V.look>3.1){said='b';a.chat('x5','x6','x7','x8');return;}}
    const down=said==='a'&&V.look>.15;to('nod',down?.42:V.in?.1:s>1.6&&s<TALK-.1?.15:0,down?6:4);to('turn',down?.75:0,6);if(V.left>=0)to('hold',0,5);
    to('touch',now==='x5'?1:0,now==='x5'?7:4);
    if(said==='b'&&V.touch<.02&&!now&&s>TALK+6){said='in';V.in=.001;V.touch=0;sfx('cardoor');}
    if(V.in){const b=V.in;V.in+=dt;if(b<1.35&&V.in>=1.35)sfx('land');if(b<2.95&&V.in>=2.95)sfx('thud',.7);if(V.in>3.7){V.sc=0;V.go=.01;fox.x=DOOR-.7;fox.z=TRUCK.z-2.5;fox.ry=E;}}}
  // the beats of the getaway, each once
  const camT=new THREE.Vector3(),CUES=[[.02,()=>sfx('thud',.5)],...[0,.45,.9].map(q=>[INSIDE+.3+q,()=>sfx('tick',.9)]),[HIT1,()=>{sfx('thud');a.fx({shake:.22});}],...[2.3,2.75,3.2].map(q=>[HIT1+q,()=>sfx('tick',.9)]),[HIT2,()=>{sfx('thud');sfx('settle');a.fx({shake:.34});}],...[2.8,3.25,3.7].map(q=>[HIT2+q,()=>sfx('tick',.9)]),[BURN,()=>{sfx('peel',.6);a.fx({shake:.25});}],[LAUNCH,()=>{has(park,false);}],[SHOUT+.15,()=>chat('y1')],[ALONE+2.1,()=>chat('y2')]];
  if(WG)WG.bind({fox,V,busy:()=>busy()||!a.playing(),toast,sfx,hurt:a.hurtFox,say,sparks:a.sparks});
  return {V,B:{},place,PATH,wing:WG,why:w=>(WG&&WG.WHY[w]||'He got you')+'. '+(WG&&(WG.cp||near>GX+1)?'Back to the checkpoint':'Back to the start'),
    dorm:g=>BIG&&Math.abs(g.x-fox.x)>46&&(g.x<-52||fox.x<-56),
    inBooth:()=>V.hid,frozen:busy,speed:()=>V.act?.2:1,targets:()=>[],bounce(){},bar:()=>pull>=0?k:-1,
    blast(x,z){if(WG)WG.blast(x,z);if(who.some(w=>!w.hide&&Math.hypot(w.x-x,w.z-z)<5)&&passed<1){passed=1;toast('They slept right through it');}},
    reset(keep){const b=[...V.box],o=V.open;opened=!!keep;late=0;a.endChat();Object.assign(V,{watch:null,tip:!!keep&&V.tip,hold:1,touch:0,look:0,left:-1,ash:null,box:[false,false,false,false,false],open:false,step:0,lamps:0,hid:false,act:false,go:0,sc:0,up:0,in:0,face:0,nod:0,turn:0,ears:false});said='';pull=-1;passed=0;if(!keep){t=0;gateSaid=false;}else{V.box=b;V.box[4]=false;V.open=o;V.step=V.lamps=+b[0]+ +b[1];if(near>GX+1&&near<90){fox.x=GX+3.5;fox.z=2;}else if(WG)[fox.x,fox.z]=WE.CP[WG.cp];}
      if(WG)WG.reset(keep);
      near=99;has(park,true);for(const s of bars)has(s,!V.open);has(lane,!V.open);hud='';place(1);},
    update(dt){t+=dt;place(dt);near=fox.x;lullaby(1,.1);if(WG)WG.update(dt);
      // it opens on the line of them going by, and who is last in it
      if(!opened){opened=true;a.show('line',[{cut:true,s:3.3,p:[-25.2,1.5,10.1],l:[-33,.45,8.1],at:k=>({p:[-25.2-k*.2,1.5,10.1],l:[-33-k*.2,.45,8.1]})},{cut:true,far:true,s:3.7,p:[-32,1,5.4],l:[-36,.75,8.6],at:()=>{const x=V.ash?V.ash.x:-34;return{p:[x+2.75,1.0,7.2],l:[x,.5,8.6]};}}],{live:true});chat('g1','g2','g3');}
      // nobody walks in on it
      if(V.sc>0||V.go>0)for(const g of bears)if(g.state!=='out'&&g.state!=='ko'){if(g.state==='chase'||g.state==='alert')a.release(g);if(Math.hypot(g.x-DOOR,g.z-TRUCK.z)<20){const q=g.def.round[0];g.x=q[0]>20?27.4:q[0];g.z=q[0]>20?-8:q[1];}}
      if(V.go>0){const g0=V.go;V.go+=dt;fox.inv=9;fox.vx=fox.vz=0;V.watch=V.go<INSIDE?{x:TRUCK.x+2.6,y:3,z:TRUCK.z+2}:null;for(const[c,f]of CUES)if(g0<c&&V.go>=c)f();const m=drive(V.go);
        if(V.go>BURN&&V.go<LAUNCH+.7&&(puffT-=dt)<0){puffT=.035;for(const s of[-1,1]){const p=puffs[puffI++%puffs.length];p.life=p.max=.9+Math.random()*.6;p.s=.5+Math.random()*.4;p.m.position.set(m.x-1.75,.25,m.z+s*.95);p.vx=-1.4-Math.random()*2.6;p.vy=.15+Math.random()*.5;p.vz=s*(.3+Math.random()*1.3);p.m.material.rotation=Math.random()*6;}}
        if(V.go>SHOUT-.5){const k=V.go-SHOUT+.5,g=Math.min(1,k/.25)*(1-sm(k,1.05,1.5));fox.vx=5.4*g;fox.z=TRUCK.z-2.5;fox.ry=E;}
        if(V.go>END5){V.go=99;lullaby(0);win();}return;}
      if(V.sc>0){scene(dt);return;}
      if((knock-=dt)<0){knock=3.5+Math.random()*3;const d=Math.hypot(fox.x-DOOR,fox.z-TRUCK.z);if(d<11){sfx('thud',.28);if(Math.random()<.7)say({x:DOOR,z:TRUCK.z,state:'walk'},'door',2.2);}}
      if(!fox.grounded||a.aiming())wake();
      let d=9;for(const w of who)if(!w.hide)d=Math.min(d,Math.hypot(w.x-fox.x,w.z-fox.z));V.d=d;
      const hunted=bears.some(g=>['chase','alert','hug'].includes(g.state)&&Math.hypot(g.x-fox.x,g.z-fox.z)<4.5);V.hid=V.act&&(d<3||V.hid&&d<3.6)&&(V.hid||!hunted);
      // the lane reads who is asleep
      has(lane,!V.open&&!V.hid&&!(!solids.includes(lane)&&Math.abs(fox.x-GX)<.75&&fox.z>GAP[0]&&fox.z<GAP[1]));
      const sp=Math.hypot(fox.vx,fox.vz);if((bump-=dt)<0&&sp>3.4&&d<1){bump=3;const w=who.find(w=>!w.hide&&Math.hypot(w.x-fox.x,w.z-fox.z)<1.1);if(w)say(Object.assign(w,{state:'walk'}),'bump',1.6);}
      if((murmur-=dt)<0){murmur=13+Math.random()*9;const b=V.hid&&bears.find(g=>g.state==='patrol'&&Math.hypot(g.x-fox.x,g.z-fox.z)<5);if(b)say(b,'pass',2.2);else{const w=who.filter(w=>!w.hide&&Math.hypot(w.x-fox.x,w.z-fox.z)<9);if(w.length)say(Object.assign(w[Math.random()*w.length|0],{state:'walk'}),'walk',2.4);}}
      if(!gateSaid&&fox.x>GX-9&&fox.x<GX&&!V.open){gateSaid=true;chat('w3');}
      // once, on the way down the street: an order over the speakers, and every one of them obeys it
      if(!V.tip&&!late&&fox.x>-9&&fox.x<GX&&!hunted&&!a.aiming()&&pull<0&&!a.chatNow()&&fox.grounded&&who.some(w=>!w.hide&&w.x>-12&&w.x<0)){late=.01;a.show('soft',[{cut:true,far:true,s:6.2,p:[1.6,.95,-4.9],l:[-5,-.5,-5.6],at:k=>({p:[1.6+k*.2,.95,-4.9],l:[-5,-.5,-5.6]})}],{live:true});chat('sl');}
      V.watch=t<9&&a.cine.on&&V.ash||null;
      if(late>0&&late<9){late+=dt;if(late>3.9)V.tip=true;}
      if(pull>=0){if(beside(pull)){k+=dt/(pull===2?.9:1.8);if(k>=1){const p=pull;V.box[p]=true;pull=-1;if(BOX[p].car)sfx(p===2?'pick':'land',.6);else{sfx('unlock');a.sparks(BOX[p].x,2,fox.z,14);a.fx({shake:.25});}if(p===3)a.show('crane',[{p:[-72.4,4.6,7.4],l:[-64,2.6,0],s:1.9,do(){WG.start();sfx('door');toast('THE CRANE IS RUNNING');}}]);else if(p===2){toast('SPARE EARMUFFS');}else if(p===4){V.sc=.001;wake();a.dropAim();fox.vx=fox.vz=0;for(const g of bears)a.release(g);a.endChat();}else{V.step++;const n=V.step,at={p:[GX-8,3.7,6.2],l:[GX,2,1.4]};a.show('fuse'+n,[{...at,s:n===2?1.5:1.2,do(){V.lamps=n;sfx('down');if(n===2){V.open=true;for(const s of[...bars,lane])has(s,false);toast('THE GATE IS OFF');}else toast('FUSE 1 OF 2');}}]);}}}else pull=-1;}
      const h=fox.x<-52?'':V.open?'GATE OPEN':'FUSES '+V.step+' OF 2';if(h!==hud)a.hud(hud=h);},
    use(){const i=at();if(i>=0&&!V.act){if(pull<0){pull=i;k=i===4?1:0;sfx(BOX[i].car?'door':'fuse',i===4?0:.6);}return;}if(V.act){wake();return;}if(V.d<3.2&&fox.grounded){V.act=true;sfx('land',.7);}},
    // the earmuffs going on from close by, the talk from the sidewalk; then through the windshield, the two cars, and Fox alone in the street. On an upright phone the cars are seen end on
    shot(p,l){const g=V.go,up=innerWidth<innerHeight;if(V.sc>0){const k=clamp(V.sc*2.2,0,1);if(V.sc<TALK){p.set(DOOR-.35+.12*V.sc,1.5,TRUCK.z+2.5-(up?0:.3));l.set(DOOR-.2,1.32,TRUCK.z);}else{const v=clamp(V.in*1.2,0,1),e=v*v*(3-2*v);p.set(DOOR-1.35-1.4*e,1.62+.2*e,TRUCK.z+2.95-.5*e);l.set(DOOR-.78+1.3*e,1.02+.35*e,TRUCK.z-.1);if(up&&e<1){p.lerp(camT.set(DOOR-4.6,1.85,TRUCK.z+2.3),1-e);l.lerp(camT.set(DOOR-1,.95,TRUCK.z-.28),1-e);}}return k*k*(3-2*k);}
      if(!(g>0))return 0;const X=TRUCK.x,Z=TRUCK.z;
      if(g<INSIDE){const k=sm(g,0,INSIDE);p.set(X+(up?3:2.5)-.25*k,up?1.66:1.55,Z-.62+.1*k);l.set(X-.3,1.14,Z-(up?.2:.02));return 1;}
      if(g<SHOUT){const u=Math.min(9,drive(g).u);if(up){p.set(X+9.6,2.1,Z-4.6);l.set(X+2.2+u*.7,.7,Z-.3-.2*u);}else{p.set(X+4.4,1.7,Z-6.1);l.set(X+2+u*.75,.75,Z-.1*u);}return 1;}
      if(g<ALONE){p.set(fox.x+(up?3.2:2.7),1.5,fox.z-.9);l.set(fox.x,1.32,fox.z);return 1;}
      const k=sm(g,ALONE,END5);p.set(fox.x-3.1-.9*k,1.7+.35*k,fox.z+.75);l.set(fox.x+7,1.25,fox.z-.5);return 1;},
    prompt(){if(busy())return['',false];if(V.act)return['USE: stop pretending',true];if(at()>=0&&pull<0)return[at()===3?'USE: start the crane':at()===2?'USE: get the spare earmuffs':at()===4?'USE: put them on Ryker':'USE: pull the fuse',true];if(V.d<3.2)return['USE: act asleep',true];return['',false];},
    objective(common){if(V.sc>0){setObj('sc','Ryker','');return;}if(V.go>0){setObj('go','Your car','');return;}
      if(V.act){setObj('act'+V.hid,V.hid?'They think you\u2019re asleep':'Nobody\u2019s fooled',V.hid?'Walk with the others':'Get closer to a sleepwalker');return;}
      if(common())return;if(pull>=0){setObj('p'+(k*10|0),(pull===3?'Starting the crane':pull===2?'Getting the earmuffs':'Pulling the fuse')+' \u2014 '+(k*100|0)+'%','Stay close');return;}
      const go=WG&&WG.goal();if(go){setObj(...go);return;}
      if(V.box[2])setObj('on','Put them on Ryker','He\u2019s behind your car');else if(fox.x>GX+9)setObj('sp','Wake Ryker up','There\u2019s a spare pair of earmuffs in your car');else if(fox.x>GX+1)setObj('t','Get to your car',WG&&WG.drones[3].on?'Stay out of the light':'Far end of the street');else if(V.open)setObj('o','The gate is off','Get to your car');else setObj('s'+V.step,'Get past the gate','Pull '+(2-V.step)+(V.step?' more fuse':' fuses')+', or walk through asleep');},
    animate(dt,time){for(const p of puffs){p.life-=dt;p.m.visible=p.life>0;if(p.life<=0)continue;const k=p.life/p.max;p.vx*=1-1.5*dt;p.vz*=1-1.5*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;p.m.scale.setScalar(p.s*(3-2.3*k));p.m.material.opacity=.4*Math.min(1,k*1.6)*Math.min(1,(1-k)*8);}
      if(V.act){armL.rotation.set(-1.45+.05*Math.sin(time*3),0,.05);armR.rotation.set(-1.4-.05*Math.sin(time*3),0,-.05);fox.head.rotation.x+=.22;fox.head.rotation.z+=.12*Math.sin(time*1.7);fox.body.rotation.z+=.05*Math.sin(time*1.7);}
      // both hands up, one each side of Ryker's head
      if(V.sc>0&&V.sc<TALK){const k=sm(V.sc,.1,.55)*(1-sm(V.sc,1.35,1.9));for(const[q,d]of[[armL,1],[armR,-1]])q.rotation.set(-1.95*k,0,d*.1*k);}
      const on=a.playing()&&V.act;el.style.setProperty('--d',on?.45:0);el.style.setProperty('--l',on?.1:0);
      for(const g of bears)if(g.state!=='out')g.root.visible=Math.abs(g.x-fox.x)<40&&!((V.sc>.2||V.go>0)&&Math.hypot(g.x-DOOR,g.z-TRUCK.z)<20);}
  };
}
