// CYBERFOX Chapter 2, either side of the back office.
// West: a service corridor (lasers, rolling scanners, wind, then the rifle and two door guards to try it on).
// East: the packing floor with the squad behind you. One line, one press that seals the boxes. Everybody goes under it; past it there is a panel, and the press is his. Then a sentry and cover, and the freight elevator.
// Everything costs one health, every stretch is a checkpoint, and everything here stops while the power is off.
// Add ?office to the address for the office alone, the way it was before (the older tests use it).
import * as THREE from 'three';
import {Kit,PAINT,METAL,DARK} from './props.js';
import {posters,notice,watcher,clock13} from './signs.js';
import {room101,tea,tally,monitors,backDoor} from './orwell.js';
import {makeTurret} from './turret.js';
import {D} from './hard.js';
// the freight elevator, and what is behind its far doors when it stops too early: the showroom
function lift(g,toy){const K=new Kit(),A=X1,B=X1+5,add=(w,h,m,x,y,z,ry=0,rx=0)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.set(rx,ry,0);g.add(q);return q;},tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};
  const pad=new THREE.MeshLambertMaterial({map:tex(512,384,(x,w,h)=>{x.fillStyle='#59636f';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){x.fillStyle=i%2?'#4d5762':'#535d69';x.fillRect(i*128+3,8,122,h-60);x.strokeStyle='#363e47';x.lineWidth=3;for(let k=1;k<4;k++){x.beginPath();x.moveTo(i*128+6,k*80);x.lineTo(i*128+122,k*80);x.stroke();}}x.fillStyle='#c8921c';x.fillRect(0,h-46,w,16);x.fillStyle='#2a3038';x.fillRect(0,h-30,w,30);})});
  for(const s of[-1,1])add(5,4.3,pad,A+2.5,2.15,s*2.5,s<0?0:Math.PI);add(5,5,new THREE.MeshLambertMaterial({color:0x2b323b}),A+2.5,.012,0,0,-Math.PI/2);add(5,5,new THREE.MeshLambertMaterial({color:0x59636f}),A+2.5,4.3,0,0,Math.PI/2);
  add(2.6,1.1,new THREE.MeshBasicMaterial({color:0xfff0d0}),A+2.5,4.28,0,0,Math.PI/2);for(const s of[-1,1]){K.box(METAL,4.6,.09,.09,0xb8c2cc,A+2.5,1.05,s*2.4);K.box(PAINT,.24,4.3,.9,0x6e7a8a,B-.1,2.15,s*2.1);}K.box(PAINT,.24,1,5,0x6e7a8a,B-.1,3.8,0);K.build(g);
  // the buttons by the door: he wants the top one. There is a second set further down
  const K2=new Kit();  const btn=[new THREE.MeshBasicMaterial({color:0x4a3a18}),new THREE.MeshBasicMaterial({color:0x2a3038}),new THREE.MeshBasicMaterial({color:0x2a3038})];btn.forEach((m,i)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.04,16),m);q.position.set(B-.24,1.7-i*.19,2);q.rotation.z=Math.PI/2;g.add(q);});
  for(const z of[2])K2.box(PAINT,.05,.62,.26,0x39434f,B-.225,.42,z);for(let i=0;i<3;i++)K2.add(METAL,new THREE.CylinderGeometry(.06,.06,.04,16),i?0x2a3038:0xc8921c,B-.26,.6-i*.19,2,0,0,Math.PI/2);K2.build(g);
  const show=tex(256,96,()=>{}),floor=s=>{const x=show.image.getContext('2d');x.fillStyle='#080a0e';x.fillRect(0,0,256,96);x.fillStyle='#ffb040';x.textAlign='center';x.textBaseline='middle';x.font='900 74px "Arial Narrow",sans-serif';x.fillText(s,128,52);show.needsUpdate=true;};add(1.05,.4,new THREE.MeshBasicMaterial({map:show}),B-.24,3.72,0,-Math.PI/2);floor('B');
  const doors=[-1,1].map(s=>{const q=new THREE.Group(),k=new Kit();k.box(METAL,.1,3.3,1.66,0x8a95a2,0,1.65,0);k.box(DARK,.12,3.3,.03,0x20262e,0,1.65,-s*.82);k.box(PAINT,.11,.3,1.62,0xc8921c,0,.5,0);k.build(q);q.position.set(B-.1,0,s*.83);g.add(q);return q;});
  // the showroom: bear wallpaper, red carpet, warm lights, and bears on stands, all of them looking this way
  const room=new THREE.Group();g.add(room);const at=(m,w,h,x,y,z,ry=0,rx=0)=>room.add(add(w,h,m,x,y,z,ry,rx));
  const wall=tex(512,512,(x,w,h)=>{x.fillStyle='#7a2f1c';x.fillRect(0,0,w,h);x.fillStyle='#a8512a';for(let i=0;i<8;i++)for(let j=0;j<8;j++){const X=32+i*64,Y=32+j*64+(i%2)*32;for(const[a,b,r]of[[0,0,14],[-11,-11,6],[11,-11,6]]){x.beginPath();x.arc(X+a,Y+b,r,0,7);x.fill();}}});
  const wm=new THREE.MeshBasicMaterial({map:wall,color:0xb0a090});at(wm,16,8,B+13,4,0,-Math.PI/2);for(const s of[-1,1])at(wm,13,8,B+6.5,4,s*6,s<0?0:Math.PI);at(new THREE.MeshBasicMaterial({color:0x3a1a2c}),13,12,B+6.5,.0,0,0,-Math.PI/2);at(new THREE.MeshBasicMaterial({color:0xa82434}),13,2.6,B+6.5,.02,0,0,-Math.PI/2);at(new THREE.MeshBasicMaterial({color:0x2a1410}),13,12,B+6.5,7.4,0,0,Math.PI/2);
  at(new THREE.MeshBasicMaterial({map:tex(1024,256,(x,w,h)=>{x.fillStyle='#ffcf7a';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff8a30';x.shadowBlur=26;x.font='900 128px "Arial Narrow",sans-serif';x.fillText('TAKE ONE HOME',512,96);x.font='italic 56px serif';x.fillText('It already knows where you live.',512,200);}),transparent:true}),5.4,1.35,B+12.8,2.7,-.35,-Math.PI/2);
  const col=[0x3a78c8,0xe0a030,0x9a48b0,0x48a868];for(let i=0;i<8;i++){const s=i%2?1:-1,x=B+3+(i>>1)*2.6,z=s*(2.5+(i>>1)*.15),b=toy.clone();for(const m of[...b.children])if(m.material===METAL)b.remove(m);const p=new THREE.Mesh(new THREE.BoxGeometry(1.2,1,1.2),new THREE.MeshBasicMaterial({color:new THREE.Color(col[(i*3)%4]).multiplyScalar(.62)}));p.position.set(x,.5,z);b.scale.setScalar(1.35);b.position.set(x,1.75,z);b.rotation.y=-Math.PI/2+s*.35;b.traverse(m=>{if(m.isMesh){m.castShadow=false;}});room.add(p,b);}
  room.visible=false;let open=0,go=0;
  return{ride(){go=1;btn[0].color.setHex(0xffc040);floor('1');},stop(){go=2;floor('2');room.visible=true;},reset(){go=open=0;room.visible=false;floor('B');btn[0].color.setHex(0x4a3a18);},update(dt){if(go===2)open=Math.min(1,open+dt/1.5);const k=open*open*(3-2*open);doors.forEach((d,i)=>{d.position.z=(i?1:-1)*(.83+1.3*k);});}};}
const N=Math.PI,E=N/2;
export const HW=3.3,PW=7,X0=-90,DW=-20.2,DE=20.2,X1=78;           // half widths, west end, the office's two doors, east end
export const CP=[[-87,0],[-70.6,0],[-49.4,0],[-33.2,-.8],[-17.6,0],[22.4,0],[51,0],[65.6,0]]; // where he starts again; from 5 on only with the plans
const BEAM=.42,LOW=[-80.4],CURT=-73.4,ROLL=[[-66,-52.6,0],[-66,-52.6,.5]],AIR=[-44.4,-34.4],SHELTER=[[-41,-1.2],[-37.6,1.2]];
const BELT=[29.6,43.4],BELTS=[[0,2.2]],PRESS=[39.6],PANEL=[45,-2.7],GATES=[49,64]; // the belt has open floor on both sides until the last step before the press, so nobody is made to ride it
export const KEYS=[[-18.2,-11.25,0],[-6.6,11.2,2]];
export function makeWings(o){
  const{scene,solids,fox,emit,sfx,toast,hurt,camera,board,cine,lights,resolid,bears,pop,gone,release}=o;
  const G=new THREE.Group();scene.add(G);const W=new THREE.Group(),P=new THREE.Group(),O=new THREE.Group();G.add(W,P,O);
  const add=(geo,m,p,x=0,y=0,z=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);p.add(q);return q;},BOX=new THREE.BoxGeometry(),CY=new THREE.CylinderGeometry(1,1,1,18);
  const box=(p,m,w,h,d,x,y,z)=>{const q=add(BOX,m,p,x,y,z);q.scale.set(w,h,d);return q;};
  const block=(x0,x1,z0,z1,top,thin)=>{const s={x0,x1,z0,z1,top,thin};solids.push(s);return s;};
  const hotC=new THREE.Color(0xff3a30).multiplyScalar(2.2),ray=()=>new THREE.MeshBasicMaterial({color:hotC.clone(),toneMapped:false,transparent:true}),haze=(c,a)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:a,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
  const lampM=new THREE.MeshBasicMaterial({color:0xcfe6ff}),warm=new THREE.MeshBasicMaterial({color:0xffc890});
  /* ---- walls that hold everything in ---- */
  for(const s of[-1,1]){const a=s<0?-13:HW,b=s<0?-HW:13;block(X0-2,DW-.3,a,b,9);const c=s<0?-13:PW,d=s<0?-PW:13;block(DE+.4,X1+2,c,d,9);
    block(DW-.5,DW+.32,s<0?-13:1.5,s<0?-1.5:13,9);block(DE-.6,DE+.6,s<0?-13:1.5,s<0?-1.5:13,9);}
  block(X0-2,X0+.6,-HW,HW,9,true);block(X1-.2,X1+2,-PW,PW,9);
  /* ---- the look of both halls ---- */
  const wall=o.wallM,lk=new Kit(),pk=new Kit();
  const shell=(p,k,a,b,w,h,lamp)=>{const L=b-a,m=(a+b)/2;for(const s of[-1,1]){box(p,wall,L,h,.3,m,h/2,s*(w+.15));k.box(METAL,L,.5,.08,0x39434f,m,.25,s*(w-.03));k.box(DARK,L,.07,.1,0xc8921c,m,.55,s*(w-.04));k.box(METAL,L,.26,.26,0x4a5560,m,h-.5,s*(w-.25));k.box(METAL,L,.12,.12,0x7a4a34,m,h-.95,s*(w-.12));}
    box(p,wall,L,.3,w*2+.6,m,h+.15,0);for(let x=a+2.4;x<b-1;x+=5.4){k.box(METAL,.3,h,.22,0x2c343e,x,h/2,w-.08);k.box(METAL,.3,h,.22,0x2c343e,x,h/2,-w+.08);k.box(METAL,.3,.34,w*2,0x2c343e,x,h-.17,0);for(const z of w>4?[-3.4,3.4]:[0]){k.box(DARK,1.7,.1,.4,0x14181e,x+2.5,h-.32,z);box(p,lamp,1.5,.05,.24,x+2.5,h-.39,z);}}};
  shell(W,lk,X0+.4,DW-.2,HW,5.6,lampM);shell(P,pk,DE+.5,X1,PW,6.4,warm);
  const back=box(W,wall,.4,5.6,5.6,X0+.5,2.8,0);add(new THREE.PlaneGeometry(8,7).rotateX(-E),new THREE.MeshBasicMaterial({color:0x05060b}),W,X0-3.6,-.02,0);for(const s of[-1,1])box(P,wall,.4,6.4,4.9,X1-.1,3.2,s*4.75);box(P,wall,.4,1.9,4.6,X1-.1,5.45,0);
  for(const[p,k,x,w,s]of[[W,lk,DW-.52,HW,-1],[P,pk,DE+.62,PW,1]])for(const q of[-1,1]){k.box(PAINT,.16,3.7,.24,0x2f6f86,x,1.85,q*1.62);}
  const tops=[];for(const[p,x,w,h]of[[W,DW-.45,HW,5.6],[P,DE+.45,PW,6.4]]){tops.push([box(p,wall,.12,h-3.7,3.2,x,(h+3.7)/2,0),x]);for(const s of[-1,1])box(p,wall,.12,h,w-1.5,x,h/2,s*(w+1.5)/2);}
  W.add(posters([[0,-85.6,2.4,-HW+.02,0,2],[4,-83.2,2.4,HW-.02,N,2],[3,-76.8,2.4,-HW+.02,0,2],[7,-69.6,2.4,HW-.02,N,2],[1,-52.1,2.4,-HW+.02,0,2],[5,-35.6,2.4,HW-.02,N,2],[6,-27.6,2.4,-HW+.02,0,2],[2,-25.2,2.4,HW-.02,N,2]],.3));
  P.add(posters([[3,46.9,2.5,-PW+.02,0,2.2],[5,27.4,2.5,PW-.02,N,2.2],[6,25.8,2.5,-PW+.02,0,2.2],[7,48,2.5,PW-.02,N,2.2],[2,74.6,2.5,-PW+.02,0,2.2],[1,74.6,2.5,PW-.02,N,2.2]],.3));
  const over=[[back,X0+.5]]; for(const[p,x]of[[W,DW-.52],[P,DE+.62]]){const g=new THREE.Group(),k=new Kit();p.add(g);k.box(PAINT,.16,.24,3.5,0x2f6f86,x,3.7,0);k.build(g);over.push([g,x]);}over.push(...tops); // signs overhead: out of the way once they are between the camera and Fox
  const plate=(p,w,h,x,y,z,ry,a,b,bg='#0c1420',fg='#dfeaf4')=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d'),H=c.height;g.fillStyle=bg;g.fillRect(0,0,512,H);g.fillStyle='#ff3d5e';g.fillRect(0,0,512,H*.05);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.3}px sans-serif`;g.fillText(a,256,H*.38,480);g.font=`${H*.17}px sans-serif`;g.fillText(b,256,H*.74,480);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),p,x,y,z);m.rotation.y=ry;if(p===W||y>4.2)over.push([m,x]);};
  plate(W,2.6,.8,LOW[0]-.2,4.1,0,-E,'STAFF ENTRANCE','Please yawn quietly.');plate(W,2.6,.8,-68,4.1,0,-E,'SCAN ZONE','Lift your feet.');plate(W,2.6,.8,DW-.56,4.4,0,-E,'BACK OFFICE','Planning. Do not wake.');
  plate(P,4.2,1.2,23.6,5.3,0,-E,'PACKING','One bear in every box. One box in every home.');plate(P,2.6,.75,PRESS[0]-1.35,5.3,0,-E,'BOX PRESS','Please stay inside the box.');plate(P,4.2,1.2,GATES[0]-.35,5.3,0,-E,'SHIPPING','Every home, on time.');
  const clock=(p,w,x,y,z,ry)=>{const q=notice(2,w);q.position.set(x,y,z);q.rotation.y=ry;p.add(q);return q;};over.push([clock(W,3.2,-47.6,4.55,0,-E),-47.6]);over.push([clock(P,3,GATES[0]-.4,3.2,-3.9,-E),GATES[0]-.4]);
  plate(P,4.2,1.2,GATES[0]+3.4,5.3,0,-E,'EYE TEST','Each bear must find you before it ships.');
  // what the bears already out there can see
  {const c=document.createElement('canvas');c.width=1024;c.height=384;const x=c.getContext('2d');x.fillStyle='#04080f';x.fillRect(0,0,1024,384);x.textAlign='left';x.font='bold 26px sans-serif';x.fillStyle='#8fe6ff';x.fillText('BEARS IN THE FIELD: 1,100',20,34);x.textAlign='right';x.fillStyle='#ff5a4a';x.fillText('\u25CF WATCHING',1004,34);
    for(let i=0;i<10;i++){const X=20+i%5*199,Y=54+(i/5|0)*164,up=i===6;x.fillStyle=up?'#2a0e10':'#0b2236';x.fillRect(X,Y,188,150);x.fillStyle=up?'#5a2224':'#17405f';x.fillRect(X+118,Y+18,44,40);x.fillRect(X+14,Y+84,160,30);x.fillStyle=up?'#ff8a70':'#7fc4e8';x.fillRect(X+14,Y+74,38,16);x.beginPath();x.arc(X+(up?58:34),Y+(up?52:70),13,0,7);x.fill();if(up)x.fillRect(X+47,Y+62,22,26);else{x.beginPath();x.ellipse(X+102,Y+84,58,14,0,0,7);x.fill();}
      x.textAlign='left';x.font='bold 17px sans-serif';x.fillStyle=up?'#ff8a70':'#bfe4ff';x.fillText('HOME '+(204+i*37),X+10,Y+138);x.textAlign='right';x.fillText(up?'AWAKE. REPORTED':'ASLEEP',X+180,Y+138);}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshBasicMaterial({map:t});for(const s of[-1,1])for(const X of[56.6,68.6]){const q=add(new THREE.PlaneGeometry(6.6,2.48),m,P,X,3.3,s*(PW-.06));q.rotation.y=s<0?0:N;pk.box(METAL,6.9,2.76,.05,0x2c343e,X,3.3,s*(PW-.02));}}
  /* ---- after 1984 ---- */
  const r101=room101(W,lk,-46.7,HW-.1,-1);tea(W,lk,-83.4,-HW,1);block(-84.1,-82.7,-HW,-HW+.66,2.25);
  const eye=watcher(2.9,1.63);eye.g.position.set(-46.7,2.5,-HW+.1);W.add(eye.g);lk.box(METAL,3.1,1.83,.08,0x20262e,-46.7,2.5,-HW+.05);lk.box(METAL,.5,.07,.14,0x59636f,-46.7,1.52,-HW+.07);
  const cams=monitors(W,-29.75,2.72,-HW+.86,-E+.62);
  const way=new THREE.Group();W.add(way);{const k=new Kit();backDoor(way,k,X0+.72);k.build(way);} // its own group: he starts right in front of it, so the camera is behind it
  tally(P,pk,31.2,2.75,-PW,1);{const c=clock13(.62);c.position.set(36.6,4,-PW+.17);P.add(c);pk.add(DARK,new THREE.CylinderGeometry(.67,.67,.15,36),0x2a3040,36.6,4,-PW+.08,E);}
  /* ---- lasers ---- */
  const post=(k,x,w,ys)=>{for(const s of[-1,1]){k.box(PAINT,.24,ys.at(-1)+.3,.18,0x20262e,x,(ys.at(-1)+.3)/2,s*(w-.1));for(const y of ys)k.box(METAL,.12,.12,.08,0x9aa6b2,x,y,s*(w-.22));}k.box(DARK,.9,.02,w*2-.1,0xc8921c,x,.015,0);k.box(DARK,.7,.022,w*2-.1,0x14161a,x,.016,0);};
  const beam=(p,w,y,m)=>{const g=new THREE.Group();p.add(g);const a=box(g,m,.045,.045,w*2-.4,0,y,0);a.layers.set(1);const h=box(g,haze(0xff2a20,.16),.26,.26,w*2-.4,0,y,0);h.layers.set(1);return g;};
  const lowM=ray(),lows=LOW.map(x=>{post(lk,x,HW,[BEAM]);const b=beam(W,HW,BEAM,lowM);b.position.x=x;return b;});
  const curM=ray();post(lk,CURT,HW,[.4,1,1.6,2.2]);const cur=[.4,1,1.6,2.2].map(y=>{const b=beam(W,HW,y,curM);b.position.x=CURT;return b;});
  const roller=(p,w)=>{const g=beam(p,w,BEAM,ray()),k=new Kit();for(const s of[-1,1]){k.box(PAINT,.7,.62,.3,0xe4e9ee,0,.34,s*(w-.2));k.box(DARK,.5,.16,.32,0x10141a,0,.08,s*(w-.2));k.box(METAL,.1,.1,.1,0xff4030,0,.7,s*(w-.2));}k.build(g);return g;};
  const rolls=ROLL.map(()=>roller(W,HW));
  for(const[k,a,b,w]of[[lk,...ROLL[0].slice(0,2),HW]])for(const s of[-1,1])k.box(METAL,b-a+1.4,.05,.2,0x59636f,(a+b)/2,.03,s*(w-.2));
  const between=(q,t,v)=>{const L=(q[1]-q[0])*2,k=((t*v+(q[2]||0)*L)%L+L)%L;return k<L/2?q[1]-k:q[0]+k-L/2;};
  /* ---- the wind ---- */
  const fans=[-1.25,1.25].map(z=>{const hk_=new Kit(),hg=new THREE.Group();W.add(hg);over.push([hg,AIR[1]]);hk_.add(METAL,new THREE.CylinderGeometry(1,1,1,22,1,true),0x7d8894,AIR[1]+.4,4.15,z,0,0,E,.95,1.9,.95);hk_.box(METAL,.1,.8,.1,0x59636f,AIR[1]+.4,5.3,z);hk_.add(METAL,new THREE.TorusGeometry(1,.06,6,24),0xc8921c,AIR[1]-.55,4.15,z,0,E,0,.95,.95,1);hk_.build(hg);const g=new THREE.Group(),k=new Kit();for(let i=0;i<7;i++)k.box(METAL,.05,.8,.26,0xb8c2cc,0,Math.cos(i*N*2/7)*.46,Math.sin(i*N*2/7)*.46,i*N*2/7,.5,0);k.add(DARK,CY,0x14181e,0,0,0,0,0,E,.16,.3,.16);k.build(g);g.position.set(AIR[1]-.3,4.15,z);W.add(g);over.push([g,AIR[1]]);return g;});
  const gustM=haze(0xcfe8ff,.0),gust=new THREE.InstancedMesh(BOX,gustM,46),gp=Array.from({length:46},()=>[Math.random(),Math.random()*3+.2,(Math.random()-.5)*4.6,.8+Math.random()*.6]),M=new THREE.Matrix4();gust.frustumCulled=false;gust.layers.set(1);W.add(gust);
  // his two shelters. The wind pins him to the far side of them, so they go glassy while they stand between him and the camera, and the camera takes no notice of them
  const lees=SHELTER.map(([x,z])=>{block(x-.6,x+.6,z-1,z+1,1.7,true);const g=new THREE.Group(),k=new Kit();k.box(PAINT,1.2,1.66,2,0x55606c,0,.85,0);k.box(METAL,1.26,.08,2.06,0x8a95a2,0,1.68,0);for(let i=0;i<4;i++)k.box(DARK,.02,.05,1.5,0x14181e,-.61,.5+i*.25,0);
    for(const s of[-1,1]){k.box(DARK,1.24,.1,.1,0xc8921c,0,.06,s*.98);k.box(METAL,.3,.2,.06,0x8a95a2,0,1.3,s*1.01);}k.build(g);g.position.set(x,0,z);W.add(g);const ms=[];g.traverse(m=>{if(m.isMesh){m.material=m.material.clone();ms.push(m.material);}});return{x,z,ms,a:1,w:.75,d:1.15};});
  /* ---- the way into the office, the way out of it ---- */
  const slab=(p,w,h,d,c)=>{const g=new THREE.Group(),k=new Kit();k.box(PAINT,w,h,d,c,0,h/2,0);const n=Math.max(1,Math.round(d/3));for(let i=0;i<n;i++)for(const s of[-1,1]){const z=(i+.5)*d/n-d/2;k.box(METAL,.04,h*.34,d/n*.72,0x6b7682,s*(w/2+.01),h*.68,z);k.box(METAL,.04,h*.34,d/n*.72,0x6b7682,s*(w/2+.01),h*.27,z);}k.box(DARK,w+.04,.24,d,0xc8921c,0,.12,0);k.build(g);p.add(g);return g;};
  const inD=slab(W,.24,3.6,3,0x3c4854);inD.position.set(DW-.1,0,0);const inS={x0:DW-.5,x1:DW+.3,z0:-1.5,z1:1.5,top:9},outS={x0:DE-.6,x1:DE+.6,z0:-1.5,z1:1.5,top:9};
  const endD=slab(P,.26,4.2,4.4,0x44505c);endD.position.set(X1-.45,0,0);const outG=new THREE.Group();P.add(outG);let car=null;
  for(const s of[-1,1])pk.box(PAINT,.3,4.6,.4,0xc8921c,X1-.5,2.3,s*2.4);pk.box(PAINT,.3,.4,5.2,0xc8921c,X1-.5,4.5,0);plate(P,3.4,.9,X1-.7,5.3,0,-E,'FREIGHT ELEVATOR','Bears ride free.');
  pk.box(PAINT,.1,.62,.36,0x39434f,X1-.2,1.3,2.98);pk.box(METAL,.03,.5,.26,0x8a95a2,X1-.26,1.3,2.98);const callM=new THREE.MeshBasicMaterial({color:0x4a3a18}),call=add(CY,callM,P,X1-.29,1.36,2.98);call.rotation.z=E;call.scale.set(.075,.05,.075); // somebody has to call it
  /* ---- the line, and the press that seals the boxes ---- */
  const chev=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#15181d';x.fillRect(0,0,128,128);x.strokeStyle='#59636f';x.lineWidth=9;x.beginPath();x.moveTo(34,14);x.lineTo(84,64);x.lineTo(34,114);x.stroke();x.fillStyle='#20252c';x.fillRect(0,0,4,128);return c;})();
  const belts=BELTS.map(([z,v])=>{const t=new THREE.CanvasTexture(chev);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set((BELT[1]-BELT[0])/1.8,2);t.colorSpace=THREE.SRGBColorSpace;const m=add(new THREE.PlaneGeometry(BELT[1]-BELT[0],3.7),new THREE.MeshLambertMaterial({map:t,color:v>0?0xffe0a8:0xc4d2e0}),P,(BELT[0]+BELT[1])/2,.035,z);m.rotation.set(-E,0,v>0?0:N);for(const x of BELT)pk.add(METAL,CY,0x8a95a2,x,-.02,z,E,0,0,.12,3.7,.12);return t;});
  for(const s of[-1,1])pk.box(METAL,BELT[1]-BELT[0]+.05,.05,.22,0xaab4be,(BELT[0]+BELT[1])/2,.03,s*1.96);pk.box(DARK,.22,.03,5,0xc8921c,PRESS[0]-2.1,.05,0); // the yellow line: where to stand and watch it
  const press=PRESS.map((x,i)=>{{const h=new THREE.Group(),k=new Kit();P.add(h);for(const s of[-1,1]){k.box(PAINT,.7,5.2,.34,0x6e7a8a,x,2.6,s*2.32);k.box(METAL,.3,5.2,.36,0x2c343e,x,2.6,s*2.32);for(let j=0;j<4;j++)k.box(DARK,.72,.16,.36,j%2?0x14161c:0xc8921c,x,.7+j*.16,s*2.32);}k.box(PAINT,2.2,.8,5,0x6e7a8a,x,5.3,0);k.build(h);over.push([h,x+1]);}const g=new THREE.Group(),k=new Kit();k.box(METAL,2.1,.5,3.7,0x8a94a0,0,.25,0);k.box(DARK,2.12,.14,3.72,0xc8921c,0,.1,0);k.box(METAL,1.2,.3,2.6,0x59636f,0,.62,0);for(const z of[-.8,.8])k.add(METAL,CY,0xd2dae2,0,2.4,z,0,0,0,.16,3.4,.16);k.build(g);g.position.x=x;P.add(g);const l=box(P,new THREE.MeshBasicMaterial({color:0x401008}),.12,.2,1.2,x-1.15,4.75,0);return{g,l,x,k:1.5,y:3.3};});
  for(const s of[-1,1]){block(PRESS[0]-1.7,PRESS[0]+1.7,s<0?-PW:2.5,s<0?-2.5:PW,2.7);for(let i=0;i<2;i++)for(let j=0;j<3;j++)for(let h=0;h<2;h++){const X=PRESS[0]-.85+i*1.7,Z=s*(3.27+j*1.49),y=.68+h*1.34;pk.box(DARK,1.6,1.28,1.4,(i+j+h)%2?0x5b4630:0x6a5238,X,y,Z);pk.box(DARK,1.62,.03,.24,0xb9a27a,X,y+.63,Z);pk.box(DARK,.02,.5,.6,0xc9d2dc,X-.81,y,Z);}} // stock stacked wall to wall: the only way through is under the press
  {const[x,z]=PANEL;block(x-.45,x+.45,z-.6,z+.6,1.05);pk.box(PAINT,.8,.95,1.1,0x39434f,x,.48,z);pk.box(METAL,.9,.08,1.2,0x8a95a2,x,1,z);}const panM=new THREE.MeshBasicMaterial({color:0xff4030}),pan=add(CY,panM,P,PANEL[0]-.05,1.12,PANEL[1]);pan.scale.set(.24,.16,.24);const panH=add(new THREE.CylinderGeometry(.6,.6,3.4,18,1,true),haze(0xffb040,.13),P,PANEL[0],1.7,PANEL[1]);panH.layers.set(1);
  const CN=8,cart=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial({color:0x8a6a44}),CN),tape=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial({color:0xd8c090}),CN);cart.frustumCulled=tape.frustumCulled=false;P.add(cart,tape);
  const PER=3.8,pressY=k=>k<.18?3.3*(1-(k/.18)**2):k<.6?0:k<1.5?3.3*(k-.6)/.9:3.3; // seconds: slams, stays, lifts, waits
  /* ---- the stock, riding overhead ---- */
  const toy=new THREE.Group();{const k=new Kit(),S=new THREE.SphereGeometry(1,10,8),c=0x8a5a3a,d=0xcaa47c;k.add(PAINT,S,c,0,0,0,0,0,0,.34,.4,.3);k.add(PAINT,S,d,0,-.02,.17,0,0,0,.22,.27,.17);k.add(PAINT,S,c,0,.56,0,0,0,0,.29,.27,.26);k.add(PAINT,S,d,0,.5,.2,0,0,0,.13,.1,.1);for(const s of[-1,1]){k.add(PAINT,S,c,s*.23,.78,0,0,0,0,.11,.11,.07);k.add(PAINT,S,c,s*.36,.02,.06,0,0,s*.5,.11,.26,.12);k.add(PAINT,S,c,s*.19,-.42,.1,0,0,0,.14,.2,.16);k.add(DARK,S,0xff3020,s*.1,.6,.24,0,0,0,.03,.03,.03);}k.box(METAL,.03,1.1,.03,0x8a95a2,0,1.3,0);k.build(toy);}car=lift(outG,toy);
  const TN=20,tn=TN+CN,toys=toy.children.map(m=>{const q=new THREE.InstancedMesh(m.geometry,m.material,tn);q.frustumCulled=false;P.add(q);return q;});for(const s of[-1,1])pk.box(METAL,X1-DE-1,.12,.12,0x59636f,(X1+DE)/2,6.15,s*6.15);
  /* ---- doors that drop, and the boxes that lift them again ---- */
  const gates=GATES.slice(0,1).map((x,i)=>{const g=slab(P,.34,4.5,14,0x4a5662);g.position.x=x;for(const s of[-1,1])pk.box(PAINT,.7,6.4,.3,0xc8921c,x,3.2,s*(PW-.12));const top=box(P,wall,.3,1.9,14,x,5.45,0);const led=new THREE.MeshBasicMaterial({color:0xffb040});pk.box(PAINT,.3,.9,.6,0x39434f,x-.55,1.3,5.9);box(P,led,.05,.2,.3,x-.72,1.5,5.9);const btn=add(CY,new THREE.MeshLambertMaterial({color:0xd23020}),P,x-.76,1.1,5.9);btn.rotation.z=E;btn.scale.set(.1,.09,.1);return{g,top,x,led,btn,y:4.4,k:0,lift:0,s:{x0:x-.3,x1:x+.3,z0:-PW,z1:PW,top:4.6}};});
  over.push([box(P,wall,.3,1.9,14,GATES[1],5.45,0),GATES[1]]);for(const s of[-1,1])pk.box(PAINT,.7,6.4,.3,0x6e7a8a,GATES[1],3.2,s*(PW-.12));
  // stacked stock, some of it cover from the sentry
  const crate=(x,z,w,d,h)=>{const gap=PW-Math.abs(z)-d/2;if(gap<.8){d+=gap;z+=Math.sign(z)*gap/2;} /* beside a wall it reaches the wall: no slot for him to be shoved into */ const tall=h>1.5&&Math.abs(z)<3;block(x-w/2,x+w/2,z-d/2,z+d/2,h,tall);const a=tall?o.crateM.clone():o.crateM,b=tall?o.crateTop.clone():o.crateTop;if(tall)lees.push({x,z,ms:[a,b],a:1,w:w/2+.15,d:d/2+.15}); /* cover from the sentry: glassy too, once he has come round it */ const q=box(P,a,w,h,d,x,h/2,z);box(P,b,w+.05,.06,d+.05,x,h,z);return q;};
  for(const a of[[52.6,-2,1.4,3.2,1.8],[56.2,1.6,1.4,3.6,2.2],[59.8,-1.8,1.4,3.6,3],[68.4,-2.6,1.4,6.4,1],[68.4,4.6,1.4,3,1],[72.4,2.4,1.4,6.6,1],[72.4,-5.2,1.4,2.6,1],[75.6,-5.4,2.4,2.4,1.9],[75.8,5.5,2.2,2.2,1.9],[31.4,5.7,2,1.8,1.4],[34.6,-5.6,1.8,2,1],[22.4,5.6,2,2,1.4],[22.4,-5.8,1.8,1.8,1]])crate(...a);
  const sentry=makeTurret({g:P,fox,solids,emit,sfx,camera,hurt:(x,z)=>hurt(fox.x-x,fox.z-z,'dart'),at:[GATES[1]-.7,4.6,0],dir:-1,lead:1,aim:.55,forget:.7});
  /* ---- the cage on the map table and its two switches ---- */
  const T=o.table,cageM=haze(0xff3050,.16),cage=new THREE.Group();O.add(cage);for(const s of[-1,1]){box(cage,cageM,T.w+.7,1.7,.02,T.x,.95,T.z+s*(T.d/2+.35));box(cage,cageM,.02,1.7,T.d+.7,T.x+s*(T.w/2+.35),.95,T.z);}cage.children.forEach(m=>m.layers.set(1));
  const keyM=KEYS.map(([x,z,y],i)=>{const k=new Kit(),s=z<0?1:-1,m=new THREE.MeshBasicMaterial({color:0xff4030});k.box(PAINT,.8,1.1,.16,0x39434f,x,y+1.4,z-s*.2);k.box(METAL,.86,.06,.24,0x8a95a2,x,y+1.98,z-s*.18);k.box(DARK,.16,.52,.03,0x10141a,x+.18,y+1.3,z-s*.11);k.build(O);const lev=new THREE.Group(),lk_=new Kit();lk_.box(METAL,.06,.3,.06,0x9aa6b2,0,.15,s*.06);lk_.box(PAINT,.2,.09,.1,0xc22a1c,0,.3,s*.08);lk_.build(lev);lev.position.set(x+.18,y+1.3,z-s*.07);O.add(lev);box(O,m,.22,.22,.04,x-.18,y+1.55,z-s*.1);const h=add(new THREE.CylinderGeometry(.45,.45,3.2,18,1,true),haze(0xff5040,.13),O,x,y+1.6,z+s*.5);h.layers.set(1);return{m,h,lev,s,k:0,at:[x+.18,y+1.3,z+s*.05]};});
  const ends=o.sign;{const m=ends('SERVICE','#7fe4ff',2,.5,-19.86,4.2,0,E);if(m&&m.isObject3D)over.push([m,-19.86]);}
  lk.build(W);pk.build(P);
  /* ---- state ---- */
  let shut=false,t=0,cp=0,inOpen=false,inK=0,outOpen=false,wind=0,keys=[false,false],hold=-1,hk=0,away=false,endK=0,mine=false,got=0,windSnd=0,calm=0,pt=0,linger=0,shown=false;
  const inWest=()=>fox.x<DW-.2,inEast=()=>fox.x>DE+.5,put=(s,on)=>{const i=solids.indexOf(s);if(on&&i<0)solids.push(s);else if(!on&&i>=0)solids.splice(i,1);else return;resolid();};
  const zap=(x,z,why)=>hurt(x,z,why);
  function reset(full){callM.color.setHex(0x4a3a18);hold=-1;hk=0;away=false;endK=0;t=0;pt=0;flip=0;bd(NOW[0]);shut=false;car.reset();if(full){cp=0;keys=[false,false];inOpen=outOpen=false;sentry.repair();}
    if(cp<4){inOpen=false;}inK=inOpen?1:0;if(cp<5)outOpen=false;put(inS,!inOpen);put(outS,!outOpen);if(sentry.alive)sentry.sleep();
    for(const q of press){q.k=1.5;q.y=3.3;}for(const g of gates){g.lift=0;g.y=0;put(g.s,true);}}
  function checkpoint(){for(let i=CP.length-1;i>cp;i--)if(fox.x>CP[i][0]&&fox.grounded&&(i<5||o.plans())){cp=i;toast('CHECKPOINT');return;}}
  const nearLever=()=>gates.findIndex(g=>g.y<.1&&!g.lift&&Math.abs(fox.x-g.x+1)<1.7&&Math.abs(fox.z-5.9)<2),nearKey=()=>KEYS.findIndex(([x,z,y],i)=>!keys[i]&&Math.hypot(fox.x-x,fox.z-z)<2&&Math.abs(fox.y-y)<.9),nearEnd=()=>fox.x>X1-4.6&&Math.abs(fox.z)<3.2;
  // the board over the line: whose bears are being packed. It starts with his street and does not stop there
  const NOW=['HOLLER STREET','EVERY OTHER STREET','EVERYWHERE'],bd=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d'),tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=add(new THREE.PlaneGeometry(5.6,1.4),new THREE.MeshBasicMaterial({map:tx}),P,31.5,4.75,0);m.rotation.y=-E;over.push([m,31.5]);let was='';
    return s=>{if(s===was)return;was=s;x.fillStyle='#07090d';x.fillRect(0,0,1024,256);x.strokeStyle='#c8921c';x.lineWidth=10;x.strokeRect(5,5,1014,246);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#9fb0c0';x.font='bold 44px sans-serif';x.fillText('NOW PACKING FOR',512,58);x.fillStyle='#ffb040';x.font='900 112px "Arial Narrow",sans-serif';x.fillText(s,512,162,950);tx.needsUpdate=true;};})();bd(NOW[0]);let flip=0,hello=false;
  function update(dt){if(!hello&&fox.x>-86.4&&fox.x<-70){hello=true;o.chat('v1','v2','v3');}t+=dt;if(o.power())pt+=dt;checkpoint();const live=o.power(),f=fox,hit=f.inv<=0&&!o.away();
    if(f.x<-19&&f.x>-50)cams.update(t,live);
    if(f.x<-34&&f.x>-62){r101.update(f.x);eye.look(f.x,f.y+1,f.z,t);}
    if(inOpen)inK=Math.min(1,inK+dt/1.1);if(away)endK=Math.min(1,endK+dt/1.1);
    // the west hall
    wind=0;if(inWest()){
      if(live&&hit){for(const x of LOW)if(Math.abs(f.x-x)<.3&&f.y<BEAM-.06)zap(f.x<x+.01||f.vx>0?x+1:x-1,f.z,'laser');
        if(curtain()===2&&Math.abs(f.x-CURT)<.3)zap(f.vx>=0?CURT+1:CURT-1,f.z,'laser');
        for(const q of ROLL)if(Math.abs(f.x-between(q,pt,3.6))<.3&&f.y<BEAM-.06)zap(between(q,pt,3.6)+(f.x<between(q,pt,3.6)?1:-1),f.z,'laser');}
      const per=2.3+1.9*D.gap,k=pt%per;const on=live&&k<2.3?Math.min(1,k/.35)*Math.min(1,(2.3-k)/.3):0;calm=on;
      if(f.x>AIR[0]-1&&f.x<AIR[1]+.2){if(on>.5&&(windSnd-=dt)<0){windSnd=1.1;sfx('steam',.5);}
        const lee=SHELTER.some(([x,z])=>f.x<x&&f.x>x-2.4&&Math.abs(f.z-z)<1.05&&f.y<1.5);if(on&&!lee)wind=-10.8*on;}}
    // the packing floor
    if(inEast()){
      const b=beltAt();wind=b;
      // the press: on its own time, until he is at the panel. Then it waits for him
      linger=Math.max(0,linger-dt);if(!shown&&live&&o.plans()&&f.x>24.2){shown=true;press[0].k=PER-.7;cine.play('press',[{p:[24.4,2.7,1.5],l:[31.5,4.5,0],s:4.9,do(){flip=.01;o.chat('n1','n2');}},{p:[PRESS[0]-5.6,2.5,2.9],l:[PRESS[0],1.2,0],s:2.3,do(){toast('THE BOX PRESS');}}]);}
      mine=nearPanel();for(const q of press){const was=q.y;if(live)q.k+=dt;if(q.k>=PER)q.k=mine?PER:0;else if(mine&&q.k>1.5)q.k=PER;q.y=pressY(q.k);if(live&&was>.4&&q.y<=.4){sfx('stomp',Math.max(.2,1.2-Math.abs(f.x-q.x)/16));o.fx({shake:Math.max(0,.3-Math.abs(f.x-q.x)*.03)});}
        if(live&&q.y<1.3&&q.k<.75){if(hit&&f.inv<=0&&Math.abs(f.x-q.x)<1.25&&Math.abs(f.z)<2)zap(q.x+(f.x<q.x?1:-1),f.z,'press');
          for(const g of bears)if(!gone(g)&&Math.abs(g.x-q.x)<1.3&&Math.abs(g.z)<2.1){if(was>.4&&q.y<=.4){release(g);pop(g);got++;linger=1.3;toast('SEALED');}else if(q.y<.4)g.x=q.x+(g.x<q.x?-1.32:1.32);}}} // it only counts as it lands. While it is down they have to wait
      // the shipping door: his switch lifts it, and it comes down again behind him
      for(const g of gates){const past=f.x>g.x+1.6;if(g.lift&&!past)g.y=Math.min(4.4,g.y+dt*3.4);else if(g.y>0){if(g.lift&&past){g.lift=0;sfx('door');}if(!bears.some(b=>!gone(b)&&Math.abs(b.x-g.x)<1)&&Math.abs(f.x-g.x)>.9){g.y=Math.max(0,g.y-dt*5);if(!g.y)sfx('clang',.5);}}
        put(g.s,g.y<1.7);}
      const near=f.x>GATES[0]+.4&&f.x<GATES[1]+(sentry.locked?.5:-1);if(live&&near&&sentry.mode==='sleep')sentry.wake(.15);else if((!near||!live)&&sentry.alive&&sentry.mode!=='sleep')sentry.nap();}
    const a=pt*2.1;sentry.update(dt,{x:Math.max(50.5,Math.min(62,f.x+1.4+2*Math.sin(a))),z:f.z*.75+2*Math.sin(a*.63),range:18,fast:6}); // it leans towards him: running past always costs, crate to crate is free
    // holding a switch
    if(hold>=0){const ok=hold<9?nearKey()===hold:nearLever()===hold-10;if(!ok){hold=-1;hk=0;}else if((hk=Math.max(hk,hold<9?keyM[hold].k:gates[hold-10].k_||0))>=1){if(hold<9){keys[hold]=true;sfx('unlock');toast(keys.every(Boolean)?'MAP TABLE OPEN':'SWITCH 1 OF 2');if(keys.every(Boolean))cine.play('cage',[{p:[-1.6,3.4,4.6],l:[T.x,1.1,T.z],s:1.1}]);}else{gates[hold-10].lift=1;sfx('door');}hold=-1;hk=0;}}
  }
  const left=()=>bears.some(b=>!gone(b)&&b.x>12),nearPanel=()=>(linger>0||left())&&o.power()&&fox.y<.3&&Math.hypot(fox.x-PANEL[0],fox.z-PANEL[1])<1.9,ready=()=>press[0].k>=1.5;
  const beltAt=()=>{if(!o.power()||fox.y>.2||fox.x<PRESS[0]-2||fox.x>BELT[1])return 0; /* it only takes him along once he has stepped over the yellow line himself */for(const[z,v]of BELTS)if(Math.abs(fox.z-z)<1.95)return v;return 0;};
  function curtain(){const per=1.5+1.4*D.gap,k=pt%per;return!o.power()?0:k<1.5?2:k>per-.45?1:0;}
  const v3=new THREE.Vector3();let lastN=0;
  function draw(T0,f){const c=camera.position,w=c.x<DW+1||fox.x<DW+3,e=c.x>DE-6;W.visible=w||inK>0&&c.x<-6;P.visible=e||outOpen;O.visible=c.x>-24&&c.x<24;
    for(const[m,x]of over)m.visible=!(c.x<x+.6&&fox.x>x-.3||c.x>x-.6&&fox.x<x+.3);for(const q of gates)q.s.thin=fox.x>q.x; // once he is through, the camera may stay on the other side of it
   
    way.visible=c.x>X0+1.3;inD.position.y=inK*3.65;inD.visible=!(inK>.5&&(c.x-DW)*(fox.x-DW)<.1);{const k=shut?0:endK;endD.scale.y=Math.max(.02,1-k);endD.position.y=k*4.2;}outG.visible=endK>0;{const d=Math.max(0,Math.min(.05,T0-lastN));lastN=T0;if(flip>0){flip+=d;const w=flip>3.3?2:flip>1.7?1:0;if(bd.k!==w){if(w)sfx('tick',.6);bd.k=w;bd(NOW[w]);}}if(shut)car.update(d);}const live=o.power();
    for(const q of lees){const cx=c.x-q.x,cz=c.z-q.z,fx=fox.x-q.x,fz=fox.z-q.z;let hit=false;for(let i=0;i<=8&&!hit;i++){const u=i/12;hit=Math.abs(fx+(cx-fx)*u)<q.w&&Math.abs(fz+(cz-fz)*u)<q.d;}q.a+=((hit?.2:1)-q.a)*.16;const see=q.a<.985;for(const m of q.ms){m.opacity=see?q.a:1;if(m.transparent!==see){m.transparent=see;m.depthWrite=!see;m.userData.r??=[m.roughness,m.metalness];m.roughness=see?1:m.userData.r[0];m.metalness=see?0:m.userData.r[1];m.needsUpdate=true;} /* glass with a shine on it would hide him again */}}
    if(W.visible){const s=.75+.25*Math.sin(T0*13);for(const b of lows)b.visible=live;lowM.opacity=s;const q=curtain();for(const b of cur)b.visible=q===2||q===1&&Math.sin(T0*60)>.2;curM.opacity=q===2?1:.35;
      rolls.forEach((b,i)=>{b.position.x=between(ROLL[i],pt,3.6);b.children[0].visible=b.children[1].visible=live;});for(const g of fans)g.rotation.x+=(.02+.5*calm);
      gustM.opacity=.26*calm;gust.visible=calm>.02;if(gust.visible){gp.forEach(([k,y,z,l],i)=>{const u=((T0*1.25*l+k)%1);M.makeScale(1.1*l,.014,.014).setPosition(AIR[1]-u*11,y,z);gust.setMatrixAt(i,M);});gust.instanceMatrix.needsUpdate=true;}}
    if(P.visible){belts.forEach((x,i)=>{x.offset.x=-(pt*Math.abs(BELTS[i][1])/1.8)%1;});for(let i=0;i<CN;i++){const L=BELT[1]-BELT[0]-1.4,x=BELT[0]+.7+(i/CN*L+pt*BELTS[0][1])%L,z=.5*(i%3-1),done=x>PRESS[0],a=done?.2:.07;M.makeScale(1.25,a,1.25).setPosition(x,.04+a/2,z);cart.setMatrixAt(i,M);M.makeScale(done?1.27:.0001,a+.01,.3).setPosition(x,.04+a/2,z);tape.setMatrixAt(i,M);for(const q of toys){M.makeRotationX(-E);v3.setScalar(done||q.material===METAL?.0001:.62);M.scale(v3).setPosition(x,.2,z+.12);q.setMatrixAt(TN+i,M);}}cart.instanceMatrix.needsUpdate=tape.instanceMatrix.needsUpdate=true;panM.color.setHex(mine&&ready()?0x40ff90:0xff4030);panH.visible=live&&fox.x>PRESS[0]&&fox.x<GATES[0]&&!mine&&left();
      for(const q of press){const k=q.k%PER||(mine?1.6:0);q.g.position.y=.12+pressY(k);q.g.visible=q.l.visible=!(c.x<q.x+1.4&&fox.x>q.x+.6||c.x>q.x-1.4&&fox.x<q.x-.6);q.l.material.color.setHex(mine?(k<.75?0xff4020:0x40ff90):live&&k>PER-.8&&Math.sin(T0*40)>0?0xff4020:k<.75?0xff4020:0x401008);}
      for(const g of gates){g.g.position.y=g.y;g.g.visible=g.top.visible=!(c.x<g.x+.5&&fox.x>g.x-.4||g.y>1.7&&c.x>g.x-.5&&fox.x<g.x+.4); // out of the way once it is between the camera and Fox
        g.btn.position.x=g.x-.76+(hold>=10||g.lift?.05:0);g.led.color.setHex(g.lift?0x30ff80:Math.sin(T0*6)>0?0xff4020:0x601408);}
      const L=X1-DE-2;for(let i=0;i<TN;i++){const s=i%2?1:-1,x=DE+1+(((i>>1)/(TN/2)*L+pt*.9)%L);M.makeRotationY(s>0?N+.5:-.5+Math.sin(T0+i)*.05).setPosition(x,4.35+Math.sin(T0*1.4+i)*.03,s*6.15);if(Math.hypot(c.x-x,c.y-4.35,c.z-s*6.15)<1.9)M.scale(v3.setScalar(.0001));for(const q of toys)q.setMatrixAt(i,M);}for(const q of toys)q.instanceMatrix.needsUpdate=true;}
    sentry.draw(P.visible&&c.x>45&&c.x<73&&!(c.x<GATES[1]&&fox.x>GATES[1]+.5),T0);
    cage.visible=live&&!keys.every(Boolean);cageM.opacity=.13+.05*Math.sin(T0*5);KEYS.forEach((_,i)=>{const q=keyM[i],u=keys[i]?1:hold===i?q.k:0,a=.35+1.9*u*u*(3-2*u);q.lev.rotation.x=q.s*a;keyM[i].m.color.setHex(keys[i]?0x30ff80:0xff4030);keyM[i].h.visible=live&&!keys[i];});
    // the two room lights come along
    const[a,b]=lights,h=o.home;if(fox.x<DW-1.5){a.color.setHex(0x9fd0ff);a.position.set(fox.x+4.5,3.9,-1);b.color.setHex(0xff7a50);b.position.set(fox.x-6,3.6,1);}else if(fox.x>DE+1.5){a.color.setHex(0xffc890);a.position.set(fox.x+5,4.6,-2.5);b.color.setHex(0xff5040);b.position.set(fox.x-7,4.4,3);}else h();
    if(fox.x<DW-1.5||fox.x>DE+1.5){a.intensity=48*f;b.intensity=30*f;}
  }
  function goal(){const n=keys.filter(Boolean).length,x=fox.x,g=gates.find(g=>g.x>x&&g.y<1.5);
    if(away)return['out','Going up',''];
    if(x<CURT+1.2)return['w1','Get in through the service corridor','Jump the low beam. Wait for the tall ones to blink off'];
    if(x<ROLL[0][1]+1.4)return['w2','Scanners','They roll at you. Jump over them'];
    if(x<-34)return['w3','Get past the fans','Hide behind something when they blow'];
    if(x<DW&&!inOpen)return o.rifle()?['w5','Two guards on the door','Chip one of them. He hugs the other']:['w4','Pick up the Micro Chip Rifle','In the lit case'];
    if(x<DW+1)return['w6','Door\u2019s open','Go in quietly'];
    if(!o.plans()&&n<2&&o.rifle())return['k'+n,'Unlock the map table','Switches: '+n+' of 2. One behind the server racks, one up on the gallery'];
    if(o.plans()&&x>DE-.4){const h=left();if(x>GATES[1]+.4)return['e4','Get to the freight elevator',''];if(x<PRESS[0]+1.3)return['e1','Get past the box press','It seals bears into boxes. Stop at the yellow line, go as it lifts'];
      if(x<GATES[0]+.6){if(mine)return['e6','The box press is yours','Hit USE when one of them walks under it'];return g?h?['e7','They have to come under the press too','Use the panel on the left. Or lift the door and go']:['e9','The shipping door is shut','The red switch on the right lifts it']:['e2','Go through','It comes down again behind you'];}
      return sentry.locked?['e5','Get behind the boxes','']:['e3','Get past the eye test','Box to box. It fires at whoever it finds'];}
    return null;}
  reset(true);
  return{reset,update,draw,goal,sentry,gates,press,KEYS,CP,get cp(){return cp;},set cp(v){cp=v;},get wind(){return wind;},get inOpen(){return inOpen;},get keys(){return keys;},set keys(v){keys=v;},get end(){return endK;},get calm(){return calm;},
    curtain,roll:i=>between(ROLL[i],pt,3.6),PANEL,get mine(){return mine;},get got(){return got;},get bar(){return hold>=0?hk:-1;},
    openIn(){if(inOpen)return;inOpen=true;put(inS,false);sfx('door');cine.play('inD',[{p:[-26.4,3.3,1.4],l:[DW,2,0],s:1,do(){toast('The door is open');}}]);},
    // up he goes, and it stops at 2
    ride(){const A=X1,go=()=>{fox.x=A+1.9;fox.z=-.75;fox.y=0;fox.ry=E;fox.vx=fox.vz=0;};const up=innerWidth<innerHeight,near=(p,l)=>up?[l[0]+(p[0]-l[0])/1.22,p[1],l[2]+(p[2]-l[2])/1.22]:p; // makeScenes steps back when the phone is upright: here there is a wall behind it
      const a=[A+1.7,up?1.1:1.0,-.6],b=[A+5,up?1.9:1.75,.1],c=near([A+.45,2.15,.75],b);return[{p:near([A+4.5,2.1,1.6],a),l:a,s:2.6,do(){go();shut=true;car.ride();sfx('door');}},{p:c,l:b,s:1.3,do(){sfx('ding',.5);car.stop();sfx('door',.7);}},{p:c,l:b,s:4.6,do(){o.chat('z1','z2');}}];},
    openOut(){if(!outOpen){outOpen=true;put(outS,false);}},blast(x,z){if(sentry.hit(x,z))toast('Sentry down');},
    WHY:{laser:'The laser got you',press:'The box press got you',dart:'You dozed off',blast:'That was your own grenade'},dorm:g=>g.i<4&&!inOpen, // the office is asleep to us until its door opens
    caged:()=>!keys.every(Boolean),axis:()=>mine?-E:fox.x<DW-1||fox.x>DE+1?E:undefined,flip:()=>mine,hall:()=>fox.x<DW-1||fox.x>DE+1,
    // USE: true when it was something of ours
    use(){const k=nearKey();if(k>=0){if(!o.power()){toast('No power');sfx('deny');}else if(hold!==k){const q=keyM[k];hold=k;hk=q.k=0;sfx('fuse');o.hands.press(q.at,q.s>0?N:0,1.05,{both:true,tick:u=>{q.k=u;const a=.35+1.9*u*u*(3-2*u);return .3*Math.cos(a)-.02;},off(){q.k=0;hold=-1;hk=0;}});}return true;}
      const l=nearLever();if(l>=0){if(hold!==l+10){const g=gates[l];hold=l+10;hk=g.k_=0;sfx('fuse');o.hands.press([g.x-.84,1.1,5.9],E,.7,{tick:u=>{g.k_=u;return 0;},off(){g.k_=0;hold=-1;hk=0;}});}return true;}
      if(nearPanel()){if(ready()){press[0].k=0;sfx('fuse',.5);}return true;}
      if(o.plans()&&nearEnd()){o.hands.press([X1-.36,1.36,2.98],E,.22,{done(){callM.color.setHex(0xffc040);away=true;sfx('door');toast('GOING UP');o.leave();}});return true;}return false;},
    prompt(){if(hold>=0)return['',false];if(nearKey()>=0)return[o.power()?'USE: throw the switch':'No power',o.power()];if(nearLever()>=0)return['USE: lift the door',true];if(nearPanel())return['USE: drop the press',ready()];if(o.plans()&&nearEnd()&&!away)return['USE: call the elevator',true];return null;}};
}
