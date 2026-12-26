// CYBERFOX Chapter 5: the first street outside. A long road full of sleepwalkers, a gate, and Fox's truck at the far end. The shared game is in squad.js.
import {parkedCars,wagon,WAGON,breakerBox} from './props.js';
import {makeWagon,makeDriver,parkSign} from './things.js';
import {posters,countdown} from './signs.js';
import {makeCrowd} from './crowd.js';
import {makeRyker} from './ryker.js';
import * as WE from './wings5.js';
export const WINGS=/[?&]west\b/.test(location.search); // PARKED Dec 25: the longer street (wings5.js) only with ?west, until the story says what the street is for
const BIG=WINGS,TX=BIG?WE.TX:-52.8;
// [x, z, which way he looks when he stops, for how long]
const N=Math.PI,E=Math.PI/2,S_=0,W=-Math.PI/2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
new Image().src='./ryker.jpg'; // his picture is ready before he speaks
export const ID=5,TITLE='THE STREET',BLURB='Chapter 5. Get to your truck.',GOAL='Found the truck',INTRO=['w1','w2'],CALL=['ya','yb','yc','yr','w5','w6'],CHIPS=BIG?4:3,KEEP='They got you. Your fuses stay pulled';
export const AREA={x0:BIG?WE.X0+.9:-50,x1:50,z0:-12,z1:12},FLOOR=BIG?{cx:-27,w:222,d:46}:{cx:14,w:140,d:46},NOBEAR=BIG?WE.NOBEAR:null;
export const START=BIG?{x:WE.CP[0][0],z:0}:{x:-46,z:0},CASE=null,SPARE=[-1.2,2.9,10.7];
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
const BOX=[{x:-34,z:-11.4,y:0,face:0},{x:-4.4,z:11.5,y:2.1,face:N},{x:39.1,z:-4,y:0,face:0},...(BIG?[WE.CRANE]:[])]; // the two fuse boxes Fox wired, and the speaker by his car
let puffs=[]; // tire smoke: made with the street, moved by the story
const BURN=3.35,LAUNCH=4.5,gone5=g=>g>LAUNCH?(g-LAUNCH)*(g-LAUNCH)*5:0,END5=7;
const SIDE=-1; // he drives from the left seat
const TRUCK={x:43.5,z:-1},DOOR=TRUCK.x-3.34; // where Ryker stands, walking into the hatch
// the way the sleepwalkers go: up the street, into the collection point, out again with a box, through the gate. Between IN and OUT they are inside
const PATH=[...(BIG?[...WE.PATH,[-53.5,12.7],[-53.5,8.6]]:[[-52,8.6]]),[-27,8.6],[-20,3],[-13,-1.2],[-4,-6.2],[2.6,-9.4],[2.6,-12.6],[8.4,-12.6],[8.4,-9.4],[8.7,-5],[13,-.6],[18.4,2],[30,2],[39,7],[45,8.8],[54,8.8]];
const SEG=[];let LEN=0;for(let i=1;i<PATH.length;i++){const[a,b]=[PATH[i-1],PATH[i]],shop=Math.abs(a[1])>12&&Math.abs(b[1])>12,l=shop&&b[0]<0?4:Math.hypot(b[0]-a[0],b[1]-a[1]);SEG.push({a,b,l,s:LEN,shop,out:a[0]>5});LEN+=l;}
const WALK=1.25,GAPW=4.4,WN=Math.floor(LEN/GAPW);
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
  for(const s of[-1,1]){let x=-52;while(x<70){const w=s<0&&x<0&&x>-9?8:8+r()*5,h=7+r()*9;wall(x+w/2,w,h,s,F[r()*3|0]);x+=w;}}
  if(BIG)for(const s of[-1,1]){let x=-52;while(x>-134){const w=8+r()*5,h=7+r()*9;wall(x-w/2,w,h,s,F[r()*3|0]);x-=w;}}
  for(const s of[-1,1])for(const[a,b]of BIG?[[TX,-117.2],[-104.8,WE.T0-.4],[WE.T1+.4,71]]:[[-53,71]])bx(b-a,.16,.24,kerbM,(a+b)/2,.08,s*5.1); // kerbs
  // the end of the street: a cross road, a train bridge over it and the next block behind
  for(const[z,w,h,k]of[[-15,14,17,1],[19,11,20,1]]){const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/10,u.getY(i)*h/10);const o=mesh(g,F[k],82,h/2+3,z);o.rotation.y=W;bx(.5,3.2,w,darkB,82,1.6,z);bx(.8,.4,w,trim,81.8,h+3,z);}
  bx(4,.9,46,trim,72,7.4,0);bx(.2,.7,46,mat(0x3a4250),69.9,8.2,0);for(const z of[-8.5,8.5])bx(1.1,7,1.1,darkB,72,3.5,z);bx(.08,.1,46,neonMat(0xff2fa8,1.6),69.85,7,0);for(let i=0;i<5;i++)bx(.1,1.5,2.6,i===2?glassM:neonMat(0xffd9a8,.9),81.7,1.6,-13+i*7);
  sign('FACTORY ROAD','#8fe6ff',5,.9,69.7,6.2,0,W);
  const clock=(w,x,y,z)=>{const q=countdown(5,w);q.position.set(x,y,z);q.rotation.y=W;scene.add(q);bx(.14,w*.375+.24,w+.24,trim,x+.1,y,z);};clock(5,69.6,4.7,-1);clock(3.7,GX-.2,3.9,-6);
  // far off, behind everything: something big with its lights on. Nobody says what it is, and everybody out here is walking toward it
  {const c=document.createElement('canvas');c.width=1024;c.height=768;const x=c.getContext('2d');const g=x.createRadialGradient(512,560,40,512,560,500);g.addColorStop(0,'rgba(255,120,50,.34)');g.addColorStop(1,'rgba(255,120,50,0)');x.fillStyle=g;x.fillRect(0,0,1024,768);x.fillStyle='#07080f';for(const[X,W,H]of[[150,190,330],[330,360,430],[680,210,350]])x.fillRect(X,768-H,W,H);for(let i=0;i<5;i++){x.beginPath();x.moveTo(330+i*72,338);x.lineTo(330+i*72,300);x.lineTo(402+i*72,338);x.fill();}
    for(const[X,H]of[[215,560],[455,680],[585,640],[790,580]]){x.fillStyle='#07080f';x.beginPath();x.moveTo(X-24,768);x.lineTo(X-15,768-H);x.lineTo(X+15,768-H);x.lineTo(X+24,768);x.fill();x.fillStyle='#ff3a2a';x.beginPath();x.arc(X,768-H+12,7,0,7);x.fill();const s=x.createLinearGradient(X,768-H,X+90,768-H-90);s.addColorStop(0,'rgba(255,170,130,.3)');s.addColorStop(1,'rgba(255,170,130,0)');x.fillStyle=s;for(let k=0;k<4;k++){x.beginPath();x.arc(X+8+k*22,768-H-14-k*16,14+k*9,0,7);x.fill();}}
    x.fillStyle='#d9853a';for(let j=0;j<22;j++)for(let i=0;i<51;i++){const X=160+i*14,Y=352+j*17,top=X<326||X>688?446:350;if(Y>top&&j%4!==3&&i%9!==8)x.fillRect(X,Y,8,6);}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=mesh(new THREE.PlaneGeometry(34,25.5),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false}),78,12.4,-1);m.rotation.y=W;m.userData.keep=1;m.name='factory';}
  // Fuzz Tech's orders to the street, between the shop fronts
  scene.add(posters([[1,-49.4,-1],[0,-42.1,-1],[3,-30,-1],[2,-16.5,-1],[5,-7,-1],[6,16.6,-1],[4,24.4,-1],[7,31.4,-1],[0,38.5,-1],[2,-44.6,1],[4,-37.2,1],[7,-27.4,1],[1,-12,1],[3,4.9,1],[5,14.7,1],[0,24.5,1],[6,34.3,1],[1,44,1]].map(([i,x,s])=>[i,x,2,s*12.84,s<0?0:N,2]),.3));
  // shutters, lit shop windows and doors along the pavement
  const shut=mat(0x39414e);for(let i=0;i<22;i++){const s=i%2?1:-1,x=-47+i*4.9;if(s<0&&x>-1.5&&x<13||Math.abs(x+34)<2.4&&s<0||Math.abs(x+4.4)<4&&s>0)continue;if(r()<.62){bx(2.8,2.4,.1,shut,x,1.25,s*12.9);for(let j=0;j<6;j++)bx(2.8,.04,.04,trim,x,.3+j*.38,s*12.83);}else{bx(3,1.7,.1,glassM,x,1.5,s*12.9);bx(3.2,.12,.3,trim,x,.6,s*12.8);bx(3.3,.1,.8,i%3?red:cyanN,x,2.6,s*12.6);}}
  if(BIG)for(const[x,s]of[[-128,1],[-121.5,1],[-121,-1],[-101,1],[-93.4,1],[-89.4,1],[-82.4,1],[-98,-1],[-94.4,-1],[-83,-1],[-70,1],[-65,-1],[-58.6,-1],[-58.4,1]]){bx(3,1.7,.1,glassM,x,1.5,s*12.9);bx(3.2,.12,.3,trim,x,.6,s*12.8);bx(3.3,.1,.8,x%2?cyanN:red,x,2.6,s*12.6);}
  /* ---- the tower door behind him, closed ---- */
  const tower=mat(0x171c28);tower.userData.far=true;bx(.6,14,27,tower,TX,7,0);bx(.3,4.4,5,trim,TX+.4,2.2,0);bx(.2,.12,5.4,cyanN,TX+.6,4.5,0);for(const s of[-1,1])bx(.2,4.4,.12,cyanN,TX+.6,2.2,s*2.7);
  /* ---- the collection point: they go in with nothing and come out with a box ---- */
  bx(13,3.2,.2,neonMat(0x2a6fd8,.75),5.5,1.6,-12.88);for(let i=0;i<8;i++)bx(.14,3.2,.3,trim,-.9+i*1.83,1.6,-12.78);for(const x of[2.6,8.4]){bx(1.7,2.7,.12,white,x,1.35,-12.72);bx(2.1,.16,.4,cyanN,x,2.84,-12.6);}
  sign('IN','#8fe6ff',1.2,.4,2.6,3.12,-12.35,0);sign('OUT','#8fe6ff',1.2,.4,8.4,3.12,-12.35,0);
  board(4.2,1.4,5.5,4.4,-12.6,0,(x,w,h)=>{x.fillStyle='#04101f';x.fillRect(0,0,w,h);T(x,'COLLECTION POINT 4',w/2,52,'bold 40px sans-serif','#fff');T(x,'TAKE ONE BOX. KEEP WALKING.',w/2,104,'bold 30px sans-serif','#8fe6ff');T(x,'Do not look inside.',w/2,146,'24px sans-serif','#a8b4c4');});
  for(const x of[-.2,11.2])for(let i=0;i<3;i++){sph(.34,.38,.3,mat([0x8a5a3a,0x6f4a34,0xa9774f][i]),x+i*.0,.42+i*.62,-12.25);}
  /* ---- things to hide behind: parked cars, a bus stop, a noodle cart, crates ---- */
  const rb=(w,h,d,k)=>{const q=new THREE.Shape(),a=w/2-k,b=h/2-k;q.absarc(a,b,k,0,E);q.absarc(-a,b,k,E,N);q.absarc(-a,-b,k,N,N*1.5);q.absarc(a,-b,k,N*1.5,N*2);const g=new THREE.ExtrudeGeometry(q,{depth:d-.16,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:2,curveSegments:4});g.translate(0,0,-(d-.16)/2);const n=g.attributes.position.count,I=[];for(let i=0;i<n;i++)I.push(i);g.setIndex(I);return g;};
  const parked=[[-39.5,3.8,0x5a2230,1],[-31,3.8,0x2b4a5e,1],[-24,-4,0x3c3f49,-1],[-9.4,3.9,0x6a5a2c,1],[-1.6,3.8,0x284a3c,1],[12.4,4,0x4a2f5e,1],[28.5,-4.1,0x5e3524,-1],[35.6,-4.1,0x2c3e66,-1]];for(const[x,z]of parked)solid(x,z,4.1,1.9,1.4,darkB,false);parkedCars(scene,parked,{white,red,cyan:cyanN,pink:neonMat(0xff2fa8,1.5)});
  const crate=(x,z,w,h,y=0)=>{solid(x,z,w,w,y+h,crateM,true,y);bx(w+.06,.06,w+.06,crateTop,x,y+h,z);};
  // a scaffold on the south side: up the crate, along the planks to the fuse box and a spare chip
  crate(-9.4,10.4,1.7,1.05);solid(-4.6,10.8,7.6,2.2,2.1,trim,false);bx(7.7,.14,2.3,mat(0x6a4a2c),-4.6,2.03,10.8);for(const x of[-8.3,-4.6,-.9])for(const z of[9.8,11.8])bx(.09,4.2,.09,chrome,x,2.1,z);for(const z of[9.8,11.8])bx(7.6,.07,.07,chrome,-4.6,4.1,z);bx(7.5,1.9,.06,mat(0x1f2f3a),-4.6,1,9.9);
  // bus stop: two sides and a roof
  solid(-20.6,10.6,.2,2.6,2.4,trim);solid(-15.4,10.6,.2,2.6,2.4,trim);bx(5.6,.14,2.9,trim,-18,2.5,10.6);bx(5.2,1.7,.06,glassM,-18,1.4,11.85);bx(3.6,.12,.6,chrome,-18,.55,11.3);sign('NIGHT BUS: CANCELLED','#ffcf7a',3.4,.45,-18,2.85,9.2,N);
  board(.9,.66,-16.6,1.55,11.78,N,(x,w,h)=>{x.fillStyle='#d8d2c0';x.fillRect(0,0,w,h);T(x,'PAVEMENT RULES',w/2,h*.2,'bold 44px sans-serif','#16243a');['1. Walk softly.','2. No singing.','3. No rabbits.'].forEach((t,i)=>T(x,t,w/2,h*(.44+i*.2),'40px sans-serif','#16243a'));});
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
  const boxes=BOX.map((b,i)=>{const g=new THREE.Group();g.position.set(b.x,b.y+1.35,b.z+(b.face?.35:-.35));g.rotation.y=b.face;scene.add(g);const m=new THREE.MeshBasicMaterial({color:0xff3048,toneMapped:false});const q=breakerBox(m,{pipes:i===2?0:1,ground:i!==1});q.scale.setScalar(.82);g.add(q);
    const col=mesh(new THREE.CylinderGeometry(.8,.8,8,20,1,true),new THREE.MeshBasicMaterial({color:0xffc24a,transparent:true,opacity:.045,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),b.x,b.y+4,b.z);
    board(.8,.24,b.x,b.y+.78,b.z+(b.face?.25:-.25),b.face,(x,w,h)=>{x.fillStyle='#e8dcae';x.fillRect(0,0,w,h);T(x,'WIRED BY FOX',w/2,66,'bold 58px sans-serif','#1a1a1a');T(x,'DO NOT TOUCH',w/2,124,'bold 44px sans-serif','#a02020');});return{m,col,q};});
  /* ---- the speaker by the car: a post, two horns, and the song coming out of them ---- */
  const SP=BOX[2],spG=new THREE.Group();spG.position.set(SP.x,0,SP.z-.42);scene.add(spG);solid(SP.x,SP.z-.35,.5,.5,3.6,trim,false);bx(.16,3.7,.16,trim,0,1.85,0,spG);for(const a of[.5,-.75]){const h=new THREE.Mesh(new THREE.CylinderGeometry(.34,.07,.5,16,1,true),mat(0x8b95a3));h.material.side=THREE.DoubleSide;h.rotation.set(E,0,0);const q=new THREE.Group();q.position.set(0,3.35,.12);q.rotation.set(.32,a,0,'YXZ');h.position.z=.28;q.add(h);spG.add(q);}
  const wavM=[0,1,2].map(()=>new THREE.MeshBasicMaterial({color:0xff5ac8,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})),wavG=new THREE.Group();wavG.position.set(SP.x+.1,3.35,SP.z-.2);wavG.rotation.set(.42,.32,0,'YXZ');scene.add(wavG);const wav=wavM.map(m=>{const q=new THREE.Mesh(new THREE.TorusGeometry(.4,.022,6,28),m);wavG.add(q);return q;});
  /* ---- his truck, and who is in it ---- */
  const tk=new THREE.Group();scene.add(tk);const tk0=new THREE.Group();tk.add(tk0);wagon(tk0);let car=null; // tk0: the simple car, until the sculpted one has loaded
  const signT=(()=>{const c=document.createElement('canvas');c.width=768;c.height=208;const x=c.getContext('2d');T(x,'STEEL FOX',384,70,'bold 112px sans-serif','#ff7a35');T(x,'EV & ELECTRIC',384,164,'bold 68px sans-serif','#eef2f7');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;})();{
for(const s of[-1,1]){const q=mesh(new THREE.PlaneGeometry(1.9,.515),new THREE.MeshLambertMaterial({map:signT,transparent:true,emissive:0xffffff,emissiveMap:signT,emissiveIntensity:.18}),.08,.69,s*.985,tk0);q.rotation.y=s<0?N:0;}}
  // the same sign he parked under in Chapter 1
  {const X=TRUCK.x+3.5,Z=TRUCK.z-1.75;bx(.07,2.9,.07,mat(0x4a545c),X,1.45,Z);const q=mesh(new THREE.PlaneGeometry(1.15,.86),new THREE.MeshBasicMaterial({map:parkSign(),color:0xb0b4bc}),X-.05,2.5,Z);q.rotation.y=-E;}
  const headL=new THREE.MeshBasicMaterial({color:0x30343c,toneMapped:false}),tailL=new THREE.MeshBasicMaterial({color:0x5a1018,toneMapped:false}),turnL=new THREE.MeshBasicMaterial({color:0x3a2408,toneMapped:false});for(const s of[-1,1]){bx(.05,.11,.3,headL,2.455,.83,s*.63,tk0).rotation.set(0,s*-.42,.25);bx(.07,.4,.17,tailL,-2.535,.98,s*.795,tk0).rotation.y=s*.5;}for(const x of[-2.5,2.42])bx(.06,.07,.12,turnL,x,.7,.84,tk0);
  const drv=new THREE.Group();drv.position.set(.66,1.16,SIDE*.34);tk.add(drv);{const f=mat(0x8a5a3a),d=mat(0x1a1210);sph(.3,.34,.3,f,0,-.2,0,drv);sph(.3,.28,.28,f,0,.28,0,drv);for(const s of[-1,1])sph(.1,.1,.08,f,0,.52,s*.2,drv);sph(.12,.1,.12,mat(0xd0a878),.25,.22,0,drv);for(const s of[-1,1])sph(.045,.045,.045,d,.26,.34,s*.12,drv);const c=new THREE.Mesh(new THREE.CylinderGeometry(.24,.26,.12,14),mat(0xd2691e));c.position.y=.56;drv.add(c);bx(.24,.03,.36,mat(0xd2691e),.24,.52,0,drv);} // he found the cap too
  drv.scale.setScalar(.95);
  // the sculpted one: the bear Fox burned. The shapes above drive if it can't load
  const waist=new THREE.Plane(new THREE.Vector3(0,1,0),0); // when he leans out, his legs stay in the car: nothing of him below this shows
  const dressCar=(renderer,shadow)=>Promise.all([makeWagon(renderer,shadow,signT.clone(),SIDE*.36),makeDriver(renderer,shadow,puffTex)]).then(([c,d])=>{tk.remove(tk0);tk.add(c.root);while(drv.children.length)drv.remove(drv.children[0]);drv.scale.setScalar(1);drv.add(d);car=c;renderer.localClippingEnabled=true;for(const m of d.userData.mats)m.clippingPlanes=[waist];}).catch(e=>console.warn('wagon:',e));
  // the getaway: he sits and spins the back wheels from BURN, and lets go at LAUNCH. Rubber stays on the street
  const skid=[-1,1].map(s=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,.24),new THREE.MeshBasicMaterial({color:0x020204,transparent:true,opacity:.8,depthWrite:false}));m.rotation.x=-E;m.position.set(TRUCK.x,.022,TRUCK.z+s*.86);m.renderOrder=1;m.visible=false;scene.add(m);return m;});
  const puffTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.45,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
  puffs=Array.from({length:64},()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:0x9aa2b8,transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);return{m,life:0,max:1,s:1,vx:0,vy:0,vz:0};});
  // the hatch: it swings up from the back of the roof, and only shows while it is open
  const rear=new THREE.Group(),lid=new THREE.Group(),[HX,HY]=WAGON.hinge;{const dark=new THREE.MeshBasicMaterial({color:0x05060a}),gray=mat(WAGON.paint),L=WAGON.lid;for(const i of[0,1]){const[a,b]=[L[i],L[i+1]],n=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,r=-Math.atan2(b[0]-a[0],b[1]-a[1]);bx(.02,n,1.5,dark,x-.025,y,0,rear).rotation.z=r;bx(.05,n,1.52,i?glassM:gray,x-.05-HX,y-HY,0,lid).rotation.z=r;if(i)for(const s of[-1,1])bx(.055,n,.09,gray,x-.055-HX,y-HY,s*.74,lid).rotation.z=r;}lid.position.set(HX,HY,0);rear.add(lid);rear.visible=false;tk0.add(rear);}
  // Ryker. A plain shape stands in for him until his model has loaded
  const rk={g:new THREE.Group(),a:null};rk.g.position.set(DOOR,0,TRUCK.z);rk.g.rotation.y=E;scene.add(rk.g);const rk0=new THREE.Group();rk.g.add(rk0);sph(.27,.5,.24,mat(0xd6dae2),0,.85,0,rk0);sph(.2,.22,.24,mat(0x1d1a1a),0,1.5,.04,rk0);for(const d of[-1,1]){bx(.12,.12,.6,mat(0xd6dae2),d*.2,1.12,.3,rk0);bx(.15,.5,.15,mat(0xd6dae2),d*.12,.25,0,rk0);}
  // his name over his head while he sleeps
  const tagC=document.createElement('canvas');tagC.width=256;tagC.height=96;{const x=tagC.getContext('2d'),f='"DIN Alternate","Roboto Condensed",system-ui,sans-serif';x.fillStyle='rgba(6,8,12,.86)';x.fillRect(16,0,224,96);x.fillStyle='#ff6b3d';x.fillRect(16,0,5,96);x.textAlign='center';x.fillStyle='#f4f7fb';x.font='600 42px '+f;x.fillText('R Y K E R',131,48);x.fillStyle='#b4bcc4';x.font='600 21px '+f;x.fillText('YOUR CUSTOMER',131,79);}
  const tagT=new THREE.CanvasTexture(tagC);tagT.colorSpace=THREE.SRGBColorSpace;const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tagT,transparent:true,depthWrite:false,opacity:0}));tag.scale.set(1.7,.64,1);tag.position.set(DOOR-.35,2.45,TRUCK.z);scene.add(tag);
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
  function walkers(t){for(let i=0;i<WN;i++){const w=who[i],a=t*3.4+w.ph,sw=Math.sin(a),k=w.hide?0.0001:w.k,bob=Math.abs(Math.cos(a))*.03;A.compose(v.set(w.x,0,w.z),Q.setFromEuler(e.set(0,w.h+Math.sin(a*.5)*.07,Math.sin(a*.5)*.05)),s1.set(k,k,k));
    if(crowd){crowd.set(w.kind,w.n,A,sw);const box=w.out?.8:.0001;put(P.pack,i,0,.99,.50,0,0,0,box);put(P.bow,i,0,.99,.50,0,0,0,box);continue;}
    put(P.body,i,0,.78+bob,0,.05,0,0);put(P.head,i,0,1.36+bob,.04,.2+Math.sin(a*.5)*.06,0,.16*Math.sin(w.ph));put(P.nose,i,0,1.28+bob,.27,.2,0,0,1,.85,1.15);put(P.cap,i,.05,1.68+bob,-.05,-.35,0,-.3);put(P.pom,i,.16,1.9+bob,-.16,0,0,0);
    const box=w.out?1:.0001;put(P.pack,i,0,.98+bob,.52,0,0,0,box);put(P.bow,i,0,.98+bob,.52,0,0,0,box);
    for(const j of[0,1]){const s=j?1:-1,E2=[[.1,.34,.8,1],[.15,.52,.9,1.7],[.23,.2,.9,.7]][w.ears];put(P.ear,i*2+j,s*E2[0],1.42+E2[1]*.5+bob,0,0,0,-s*(w.ears===2?.8:.2),E2[2],E2[3],E2[2]*.6);put(P.lid,i*2+j,s*.1,1.38+bob,.275,0,0,s*.15);
      put(P.arm,i*2+j,s*.24,1.02+bob+(j?.03:-.02)*sw,.32,1.5-.05*sw,0,0);const l=(j?1:-1)*sw*.32;put(P.leg,i*2+j,s*.13,.34,Math.sin(l)*.14,-l,0,0);put(P.slip,i*2+j,s*.13,.09+Math.max(0,l)*.12,Math.sin(l)*.3+.05,0,0,0,.9,.6,1.3);}}
    if(crowd)crowd.done();for(const n in P)if(P[n].visible)P[n].instanceMatrix.needsUpdate=true;}
  // him, from asleep to the back of the car. V.sc is the time since the speaker died, V.up how awake he is, V.in the climb
  function ryker(t,V,fx){const s=V.sc||0,up=V.up||0,c=V.in||0,on=!(V.box&&V.box[2]);wav.forEach((q,i)=>{const k=(t*.55+i/3)%1;q.position.z=.35+k*2.4;q.scale.setScalar(.7+k*1.9);wavM[i].opacity=on?.5*Math.sin(k*N):0;});
    const b=(t*.62)%1,hit=on?Math.max(0,1-Math.abs(b-.5)*7):0,q=clamp(c/1.5,0,1),cl=clamp((c-1.3)/1.1,0,1),e=q*q*(3-2*q);rk.g.visible=c<2.35&&!(V.go>0);const near=on?clamp((17-Math.hypot(fx.x-DOOR,fx.z-TRUCK.z))/4,0,1):0;tag.material.opacity=near;tag.visible=near>.01;
    const back=on?-.16*(1-hit):-.22*up;rk.g.position.set(DOOR+back+(c?.22*up+cl*1.85-.1*e:0),cl>0?Math.min(.7,cl*1.8)+Math.sin(Math.min(1,cl*1.6)*N)*.08:0,TRUCK.z);rk.g.rotation.set(1.15*Math.min(1,cl*2.2),E+(V.face||0)*(1-e),0,'YXZ'); // he has to duck under the hatch
   
    const d=clamp(Math.min(c*1.6,(3.1-c)*2.4),0,1);rear.visible=d>.01;lid.rotation.z=-1.32*d*(2-d);if(car)car.lid.rotation.z=-1.6*d*(2-d);
    if(rk.a)rk.a.pose({awake:up,step:on?t*6.2:c>1.2?c*9:0,stride:on?.45:c>1.2&&c<2.3?.9:0,nod:V.nod||0,turn:V.turn||0,blink:up>.95&&(t%3.1)<.12||up>.3&&up<.75&&Math.sin(up*30)>.2?.9:0,ears:!!V.ears,bump:hit});}
  const west=BIG?WE.makeWest({scene,solids:solidsOf,trim}):null;
  return {west,who,dressCrowd:(r,s)=>{dressCrowd(r,s);dressCar(r,s);dressRyker(r,s);},animate(t,o){const V=o.v||{},f=o.fox;walkers(t);if(west)west.draw(t,camera);
    // two real lights follow him from lamp to lamp
    const L=LAMPS.map((l,i)=>[Math.abs(l[0]-f.x),i]).sort((a,b)=>a[0]-b[0]);for(let j=0;j<2;j++){const l=LAMPS[L[j][1]],q=lamps[l[1]<0?0:1];q.position.x+=(l[0]-q.position.x)*.06;q.position.z=l[1]-Math.sign(l[1])*1.3;q.position.y=4.6;}
    beamM.color.setHex(V.open?0x20252c:0xff3048);gate.visible=!V.open;feed.forEach((m,i)=>m.color.setHex((V.lamps||0)>i?0x20252c:0xff3048));laneM.color.setHex(V.open?0x20303a:V.hid?0x40ff9a:0xffb040);lane.visible=!V.open;laneM.opacity=.16+.06*Math.sin(t*3);
    boxes.forEach((b,i)=>{const d=V.box&&V.box[i];b.m.color.setHex(d?0x20252c:0xff3048);b.q.userData.set(!d,.02);b.col.visible=!d&&(i>1||!V.open);});
    ryker(t,V,f);
    const g=V.go||0,on=g>0;const bu=g>BURN?Math.min(1,(g-BURN)*4)*clamp(1-(g-LAUNCH-.4)*1.4,0,1):0;tk.position.set(TRUCK.x+gone5(g),on?Math.sin(t*50)*(.012+.018*bu):0,TRUCK.z);tk.rotation.set(bu*.012*Math.sin(t*37),bu*.06*Math.sin((g-BURN)*7.5),g>LAUNCH?.05*Math.exp(-(g-LAUNCH)*1.6):-.018*bu);tk.visible=g<8.5;
    skid.forEach((m,i)=>{const L=g>BURN?Math.min(7,.5+gone5(g)):0;m.visible=L>0;m.scale.x=Math.max(.01,L);m.position.x=TRUCK.x-1.85+L/2;});headL.color.setHex(on?0xfff2d0:0x30343c);tailL.color.setHex(on?0xff3040:0x5a1018);turnL.color.setHex(on&&Math.sin(t*11)>0?0xffb020:0x3a2408);drv.visible=true;{let q=on?clamp(Math.min((g-.4)*2.4,(3.4-g)*2.2),0,1):0;q=q*q*(3-2*q);if(car){car.lights(on);car.roll(gone5(g),0,g>BURN?Math.min(g-BURN,1.6)*9:0);waist.constant=-(1.08+.23*q-.145);drv.position.set(.27-.02*q,1.08+.23*q,SIDE*(.36+.5*q));drv.rotation.set(SIDE*.04*q,SIDE*-1.98*q,0);}else{drv.position.set(.66-.03*q,1.16+.13*q,SIDE*(.34+.27*q));drv.rotation.set(SIDE*.3*q,SIDE*-1.98*q,0);}} // he leans out for a look back at Fox
    }};
}
export function play(a){
  const{fox,bears,solids,sfx,lullaby,toast,chat,say,setObj,win,doze:el,armL,armR,room,LINES,THREE,sph,mesh,mat,noRoom}=a,who=room.who;
  Object.assign(LINES,{walk:['Five more minutes.','Where are my shoes?'],pass:['Good. Keep walking.','Sleep well.','This one is doing it right.'],bump:['Mmf.','Sorry, Mom.']});
  // guards' earmuffs, borrowed
  {const y=mat(0xffb020);for(const s of[-1,1])sph(.07,.13,.13,y,s*.29,.05,0,fox.head);mesh(new THREE.TorusGeometry(.3,.026,6,16,N),mat(0x20242e),0,.07,0,fox.head);}
  LINES.door=['It\u2019s stuck.','Hello?','Mmf.','Who locked this?'];
  const WG=room.west;
  LINES.drone=['Are you awake?','Please close your eyes.','It is past curfew.'];
  const V={song:true,step:0,boss:false,open:false,box:[false,false,false],hid:false,act:false,go:0,sc:0,up:0,in:0,face:0,nod:0,turn:0,ears:false};let t=0,knock=2,puffT=0,puffI=0,said='',lookX=0,pull=-1,k=0,near=99,murmur=4,passed=0,gateSaid=false,bump=0,hud='';
  const lane={x0:GX-.3,x1:GX+.3,z0:GAP[0],z1:GAP[1],top:3,lane:true},bars=[{x0:GX-.25,x1:GX+.25,z0:-12.6,z1:GAP[0],top:3},{x0:GX-.25,x1:GX+.25,z0:GAP[1],z1:12.6,top:3}],park={x0:TRUCK.x-2.7,x1:TRUCK.x+2.7,z0:TRUCK.z-1.1,z1:TRUCK.z+1.1,top:2.25};
  const has=(s,y)=>{const i=solids.indexOf(s);if(y&&i<0)solids.push(s);if(!y&&i>=0)solids.splice(i,1);};
  function place(dt){for(let i=0;i<WN;i++){const w=who[i];let d=(t*WALK+i*GAPW)%LEN,s=SEG.find(q=>d<=q.s+q.l)||SEG[0];const u=(d-s.s)/s.l;let x=s.a[0]+(s.b[0]-s.a[0])*u,z=s.a[1]+(s.b[1]-s.a[1])*u;
    w.hide=s.shop||(Math.abs(s.b[1])>12?u>.75:Math.abs(s.a[1])>12?u<.25:false);w.out=s.out;const h=Math.atan2(s.b[0]-s.a[0],s.b[1]-s.a[1]);let dh=(h-w.h)%(N*2);if(dh>N)dh-=N*2;if(dh<-N)dh+=N*2;w.h+=dh*Math.min(1,dt*3);
    // they drift round whoever is in the way
    let px=0,pz=0;for(const g of[fox,...bears]){if(g.state==='out')continue;const dx=x-g.x,dz=z-g.z,q=Math.hypot(dx,dz)||.01;if(q<1.25){px+=(dx/q+.01)*(1.25-q);pz+=dz/q*(1.25-q);}}w.ox+=(px-w.ox)*Math.min(1,dt*6);w.oz+=(pz-w.oz)*Math.min(1,dt*6);w.x=x+w.ox;w.z=z+w.oz;}}
  const beside=i=>Math.hypot(fox.x-BOX[i].x,fox.z-BOX[i].z)<1.9&&Math.abs(fox.y-BOX[i].y)<1.1;
  const at=()=>BOX.findIndex((b,i)=>!V.box[i]&&(i>1||!V.open)&&beside(i));
  const busy=()=>V.go>0||V.sc>0;
  const TALK=3.9; // when the camera changes sides and they start talking
  const wake=()=>{V.act=V.hid=false;};
  // the speaker is dead: he wakes, looks at his slippers, they talk, he climbs in, and then the car leaves with him in it
  function scene(dt){const s=V.sc+=dt,to=(k,v,q=4)=>V[k]+=(v-V[k])*(1-Math.exp(-q*dt));fox.inv=9;fox.vx=fox.vz=0;let d=Math.atan2(DOOR-.2-fox.x,TRUCK.z-fox.z)-fox.ry;d=Math.atan2(Math.sin(d),Math.cos(d));if(s>TALK)fox.ry+=d*Math.min(1,dt*6);
    V.up=clamp((s-.9)/1.1,0,1);const now=a.chatNow();if(s>1.7&&s<TALK-.1){to('nod',.5);}else to('nod',V.in?.1:0);
    const fa=Math.atan2(fox.x-DOOR,fox.z-TRUCK.z)-E;if(s>TALK-.05&&!V.in){to('face',Math.atan2(Math.sin(fa),Math.cos(fa))*.93,s<TALK+.2?60:4);to('turn',Math.atan2(Math.sin(fa),Math.cos(fa))*.2,5);}else if(V.in)to('turn',0);
    if(!said&&s>TALK){said='q';fox.x=DOOR-1.75;fox.z=TRUCK.z-.45;fox.y=0;fox.ry=E;a.chat('ra','rb','rc','rd','re','rf');return;}
    if(now==='rd'&&!V.ears){lookX+=dt;if(lookX>.9){V.ears=true;sfx('pick');}}else if(now!=='rd')lookX=0;
    if(said==='q'&&s>4&&!now){said='in';V.in=.001;V.ears=true;sfx('door');}
    if(V.in){const b=V.in;V.in+=dt;if(b<1.35&&V.in>=1.35)sfx('land');if(b<2.95&&V.in>=2.95)sfx('thud',.7);if(V.in>3.7){V.sc=0;V.go=.01;sfx('door');}}}
  if(WG)WG.bind({fox,V,busy:()=>busy()||!a.playing(),toast,sfx,hurt:a.hurtFox,say,sparks:a.sparks});
  return {V,B:{},place,PATH,wing:WG,why:w=>(WG&&WG.WHY[w]||'He got you')+'. '+(WG&&(WG.cp||near>GX+1)?'Back to the checkpoint':'Back to the start'),
    dorm:g=>BIG&&Math.abs(g.x-fox.x)>46&&(g.x<-52||fox.x<-56),
    inBooth:()=>V.hid,frozen:busy,speed:()=>V.act?.2:1,targets:()=>[],bounce(){},bar:()=>pull>=0?k:-1,
    blast(x,z){if(WG)WG.blast(x,z);if(who.some(w=>!w.hide&&Math.hypot(w.x-x,w.z-z)<5)&&passed<1){passed=1;toast('They slept right through it');}},
    reset(keep){const b=[...V.box],o=V.open;Object.assign(V,{box:[false,false,false,false],open:false,step:0,lamps:0,hid:false,act:false,go:0,sc:0,up:0,in:0,face:0,nod:0,turn:0,ears:false});said='';pull=-1;passed=0;if(!keep){t=0;gateSaid=false;}else{V.box=b;V.box[2]=false;V.open=o;V.step=V.lamps=+b[0]+ +b[1];if(near>GX+1&&near<90){fox.x=GX+3.5;fox.z=2;}else if(WG)[fox.x,fox.z]=WE.CP[WG.cp];}
      if(WG)WG.reset(keep);
      near=99;has(park,true);for(const s of bars)has(s,!V.open);has(lane,!V.open);hud='';place(1);},
    update(dt){t+=dt;place(dt);near=fox.x;lullaby(1,.1);if(WG)WG.update(dt);
      if(V.go>0){const g0=V.go;V.go+=dt;fox.inv=9;if(g0<BURN&&V.go>=BURN){sfx('peel',.6);a.fx({shake:.3});}
        if(V.go>BURN&&V.go<LAUNCH+.7&&(puffT-=dt)<0){puffT=.035;for(const s of[-1,1]){const p=puffs[puffI++%puffs.length];p.life=p.max=.9+Math.random()*.6;p.s=.5+Math.random()*.4;p.m.position.set(TRUCK.x+gone5(V.go)-1.75,.25,TRUCK.z+s*.95);p.vx=-1.4-Math.random()*2.6;p.vy=.15+Math.random()*.5;p.vz=s*(.3+Math.random()*1.3);p.m.material.rotation=Math.random()*6;}}
        if(V.go>LAUNCH)has(park,false);if(V.go>END5){V.go=9;lullaby(0);win();}return;}
      if(V.sc>0){scene(dt);return;}
      if((knock-=dt)<0){knock=3.5+Math.random()*3;const d=Math.hypot(fox.x-DOOR,fox.z-TRUCK.z);if(d<11){sfx('thud',.35);if(Math.random()<.7)say({x:DOOR,z:TRUCK.z,state:'walk'},'door',2.2);}}
      if(!fox.grounded||a.aiming())wake();
      let d=9;for(const w of who)if(!w.hide)d=Math.min(d,Math.hypot(w.x-fox.x,w.z-fox.z));V.d=d;
      const hunted=bears.some(g=>['chase','alert','hug'].includes(g.state)&&Math.hypot(g.x-fox.x,g.z-fox.z)<4.5);V.hid=V.act&&(d<3||V.hid&&d<3.6)&&(V.hid||!hunted);
      // the lane reads who is asleep
      has(lane,!V.open&&!V.hid&&!(!solids.includes(lane)&&Math.abs(fox.x-GX)<.75&&fox.z>GAP[0]&&fox.z<GAP[1]));
      const sp=Math.hypot(fox.vx,fox.vz);if((bump-=dt)<0&&sp>3.4&&d<1){bump=3;const w=who.find(w=>!w.hide&&Math.hypot(w.x-fox.x,w.z-fox.z)<1.1);if(w)say(Object.assign(w,{state:'walk'}),'bump',1.6);}
      if((murmur-=dt)<0){murmur=13+Math.random()*9;const b=V.hid&&bears.find(g=>g.state==='patrol'&&Math.hypot(g.x-fox.x,g.z-fox.z)<5);if(b)say(b,'pass',2.2);else{const w=who.filter(w=>!w.hide&&Math.hypot(w.x-fox.x,w.z-fox.z)<9);if(w.length)say(Object.assign(w[Math.random()*w.length|0],{state:'walk'}),'walk',2.4);}}
      if(!gateSaid&&fox.x>GX-9&&fox.x<GX&&!V.open){gateSaid=true;chat('w3');}
      if(pull>=0){if(beside(pull)){k+=dt/1.8;if(k>=1){const p=pull;V.box[p]=true;pull=-1;sfx('unlock');a.sparks(BOX[p].x,2,fox.z,14);a.fx({shake:.25});if(p===3)a.show('crane',[{p:[-72.4,4.6,7.4],l:[-64,2.6,0],s:1.9,do(){WG.start();sfx('door');toast('THE CRANE IS RUNNING');}}]);else if(p===2){V.sc=.001;sfx('down');wake();a.dropAim();fox.vx=fox.vz=0;for(const g of bears)a.release(g);a.endChat();}else{V.step++;const n=V.step,at={p:[GX-8,3.7,6.2],l:[GX,2,1.4]};a.show('fuse'+n,[{...at,s:n===2?1.5:1.2,do(){V.lamps=n;sfx('down');if(n===2){V.open=true;for(const s of[...bars,lane])has(s,false);toast('THE GATE IS DEAD');chat('w4');}else toast('FUSE 1 OF 2');}}]);}}}else pull=-1;}
      const h=fox.x<-52?'':V.open?'GATE OPEN':'FUSES '+V.step+' OF 2';if(h!==hud)a.hud(hud=h);},
    use(){const i=at();if(i>=0&&!V.act){if(pull<0){pull=i;k=0;sfx('fuse');}return;}if(V.act){wake();return;}if(V.d<3.2&&fox.grounded){V.act=true;sfx('land',.7);}},
    // the end: the camera goes in close while he leans out, then cuts to the street behind the truck for the getaway
    shot(p,l){const g=V.go;if(V.sc>0){const k=clamp(V.sc*1.4,0,1),c=clamp((V.sc-1.2)*.8,0,1);if(V.sc<TALK){p.set(DOOR-.75+.25*c,1.3,TRUCK.z+3);l.set(DOOR-.02,1.08,TRUCK.z);}else{const v=clamp(V.in*1.2,0,1),e=v*v*(3-2*v);p.set(DOOR-2.15-.75*e,1.72+.1*e,TRUCK.z+2.15+.25*e);l.set(DOOR-.25+.85*e,1.3+.1*e,TRUCK.z-.1);}return k*k*(3-2*k);}
      if(!(g>0&&g<END5))return 0;if(g>=BURN){p.set(TRUCK.x-6.1,.78,TRUCK.z+2.6);l.set(TRUCK.x-.6+Math.min(9,gone5(g)*.6),.95,TRUCK.z);return 1;}const k=1,s=SIDE;p.set(TRUCK.x-.45,1.28,TRUCK.z+s*2.6);l.set(TRUCK.x+.25,1.46,TRUCK.z+s*.95);return k*k*(3-2*k);},
    prompt(){if(busy())return['',false];if(V.act)return['USE: stop pretending',true];if(at()>=0&&pull<0)return[at()===3?'USE: start the crane':at()===2?'USE: kill the speaker':'USE: pull the fuse',true];if(V.d<3.2)return['USE: act asleep',true];return['',false];},
    objective(common){if(V.sc>0){setObj('sc','Ryker\u2019s awake','');return;}if(V.go>0){setObj('go','That\u2019s my truck','');return;}
      if(V.act){setObj('act'+V.hid,V.hid?'They think you\u2019re asleep':'Nobody\u2019s fooled',V.hid?'Walk with the others':'Get closer to a sleepwalker');return;}
      if(common())return;if(pull>=0){setObj('p'+(k*10|0),(pull===3?'Starting the crane':'Pulling the fuse')+' \u2014 '+(k*100|0)+'%','Stay close');return;}
      const go=WG&&WG.goal();if(go){setObj(...go);return;}
      if(fox.x>GX+9)setObj('sp','Shut off the speaker','Ryker is asleep on your truck');else if(fox.x>GX+1)setObj('t','Get to your truck',WG&&WG.drones[3].on?'Stay out of the light':'Far end of the street');else if(V.open)setObj('o','The gate is dead','Get to your truck');else setObj('s'+V.step,'Get past the gate','Pull '+(2-V.step)+(V.step?' more fuse':' fuses')+', or walk through asleep');},
    animate(dt,time){for(const p of puffs){p.life-=dt;p.m.visible=p.life>0;if(p.life<=0)continue;const k=p.life/p.max;p.vx*=1-1.5*dt;p.vz*=1-1.5*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;p.m.scale.setScalar(p.s*(3-2.3*k));p.m.material.opacity=.4*Math.min(1,k*1.6)*Math.min(1,(1-k)*8);}
      if(V.act){armL.rotation.set(-1.45+.05*Math.sin(time*3),0,.05);armR.rotation.set(-1.4-.05*Math.sin(time*3),0,-.05);fox.head.rotation.x+=.22;fox.head.rotation.z+=.12*Math.sin(time*1.7);fox.body.rotation.z+=.05*Math.sin(time*1.7);}
      const on=a.playing()&&V.act;el.style.setProperty('--d',on?.45:0);el.style.setProperty('--l',on?.1:0);
      for(const g of bears)if(g.state!=='out')g.root.visible=Math.abs(g.x-fox.x)<40&&!(V.sc>.6&&Math.hypot(g.x-DOOR,g.z-TRUCK.z)<7);}
  };
}
