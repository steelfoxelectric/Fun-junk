// CYBERFOX Chapter 5, the way to the street: the delivery road, the night market, the flooded road works. And the curfew drones, one of them past the gate.
// Everything here costs one health and has a checkpoint in front of it. Used by level5.js. Add ?street to the address for the old street alone.
import * as THREE from 'three';
import {Kit,PAINT,METAL,DARK} from './props.js';
import {posters} from './signs.js';
import {D} from './hard.js';
const N=Math.PI,E=N/2;
export const X0=-131.4,TX=-132.8;                                          // where the new street begins, and the tower's door behind him
export const CP=[[-128,0],[-100.6,0],[-74.8,0],[-54.2,0],[-21.6,1.4]];     // where he starts again
const LANES=[[-115.4,1,4.2,0],[-111,-1,4.6,1.7],[-106.6,1,4,3.1]],VV=15,VL=4.8,WARN=1; // the delivery road: x, which way, seconds between vans, offset; speed, length, warning
const STALLS=[[-91.4,-4],[-91.4,4],[-84.2,-4],[-84.2,4],[33.6,-7.6]];      // roofs to stand under
const DRONES=[[-95,5.4,1.15,0],[-87.8,5.8,1.3,2.1],[-80.6,5.4,1.2,4],[30.4,6.4,1.1,1]],R=2.15,LOCK=.95,CHASE=5.6; // x, how far it swings, speed, offset; light, seconds from lock to shock, how fast it follows
export const T0=-69.6,T1=-56.4;                                            // the flooded hole in the road
const PX=-63.9,PT=.95,PA=4.6,PW=.85;                                       // the crane's pallet: x, height, swing, speed
export const CRANE={x:-73,z:-11.4,y:0,face:0};
export const LAMPS=[[-126,-5.8,0x7fb4ff],[-120.5,5.8,0xffb070],[-101.4,-5.8,0xffb070],[-96.6,5.8,0x7fb4ff],[-79.6,5.8,0xffb070],[-75.4,-5.8,0x7fb4ff],[-55,5.8,0xffb070]];
export const SQUAD=[
  {round:[[-94,0,E,1.6],[-88,-1,W_(),1.4],[-94,-7.6,0,1.4]]},
  {round:[[-80.8,1,W_(),1.6],[-80.8,-6.6,0,1.4],[-86.8,.4,W_(),1.2]]},
  {round:[[-73.2,-5.6,N,1.8],[-73.2,6.6,0,1.8]]}];
function W_(){return -E;}
export const POOLS=[[-126,-4,9,'120,180,255',.5],[-120,5,8,'255,170,90',.5],[-111,0,11,'255,80,60',.3],[-101,-5,8,'255,170,90',.55],[-91.4,-4,6,'255,150,70',.8],[-91.4,4,6,'255,60,170',.6],[-84.2,-4,6,'60,255,160',.5],[-84.2,4,6,'255,150,70',.8],[-75,-6,8,'120,180,255',.5],[-63,0,10,'60,150,255',.7],[-55,5,8,'255,170,90',.5],[33.6,-7.6,5,'255,150,70',.6]];
export const HOLOS=[['bear',0x19e0ff,5.6,4.2,-122,7.4,-12.7,0,.7],['den',0xff2fa8,3.9,5.2,-97.4,7.6,-12.7,0,.7],['corp',0x0090ff,8.4,3.2,-86,7.4,12.7,N,.8],['bear',0xffa030,5.6,4.2,-72,7.4,12.7,N,.7]];
export const HAZE=[[-124,4,0x3b56ff,9],[-111,0,0xff5040,9],[-96,-6,0x5a4cff,9],[-87,6,0xff2fa8,9],[-78,-4,0x2a66c8,9],[-63,0,0x2a80ff,11]];
// where the sleepwalkers go in the market, before the old street: out of one door, into the other
export const PATH=[[-97.5,12.7],[-97.5,9],[-89.6,8.6],[-88,0],[-87.4,-8.6],[-77.5,-9],[-77.5,-12.7]];
export const NOBEAR=(x,z)=>x>LANES[0][0]-2.4&&x<LANES[2][0]+2.4||x>T0-1&&x<T1+1;
export function makeWest({scene,solids,trim}){
  const A=new THREE.Group(),M=new THREE.Group(),P=new THREE.Group(),Q=new THREE.Group();scene.add(A,M,P,Q);
  const BOX=new THREE.BoxGeometry(),CY=new THREE.CylinderGeometry(1,1,1,16),S=new THREE.SphereGeometry(1,14,10);
  const add=(g,m,p,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);p.add(q);return q;},box=(p,m,w,h,d,x,y,z)=>{const q=add(BOX,m,p,x,y,z);q.scale.set(w,h,d);return q;};
  const block=(cx,cz,w,d,top)=>{const s={x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,top};solids.push(s);return s;};
  const lit=c=>new THREE.MeshBasicMaterial({color:c,toneMapped:false}),glow=(c,a)=>{const m=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:a,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});return m;};
  const ak=new Kit(),mk=new Kit(),pk=new Kit(),qk=new Kit(),over=[],warm=lit(0xffc27a),cool=lit(0x8fd8ff),pink=lit(0xff4fb0);
  const plate=(p,w,h,x,y,z,ry,a,b,bg='#0a0d18',fg='#dfe9ff',rim='#3a6a9a')=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d'),H=c.height;g.fillStyle=bg;g.fillRect(0,0,512,H);g.strokeStyle=rim;g.lineWidth=H*.05;g.strokeRect(0,0,512,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*(b?.34:.5)}px sans-serif`;g.fillText(a,256,H*(b?.38:.53),470);g.font=`${H*.18}px sans-serif`;if(b)g.fillText(b,256,H*.75,470);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),p,x,y,z);m.rotation.y=ry;return m;};
  // a sign on a frame right across the road
  const arch=(p,x,a,b,...c)=>{const g=new THREE.Group(),k=new Kit();p.add(g);k.box(METAL,.16,.2,12,0x39434f,x,5.5,0);for(const s of[-1,1])k.box(METAL,.05,.5,.05,0x39434f,x,5.3,s*2);k.build(g);plate(g,5,1.3,x-.06,4.55,0,-E,a,b,...c);over.push([g,x]);const l=new Kit();for(const s of[-1,1]){block(x,s*6,.3,.3,5.4);l.box(METAL,.18,5.6,.18,0x39434f,x,2.8,s*6);}l.build(p);};
  /* ---- the delivery road: three lanes across his way, out of one garage and into the next ---- */
  arch(A,-119,'DELIVERIES','They will not stop for you.');
  const van=()=>{const k=new Kit(),w=0xe4e9ef,b=0x2f6fd0;k.box(PAINT,2.1,1.75,3.5,w,0,1.35,-.6);k.box(PAINT,2.06,1,1.2,w,0,.95,1.72);k.box(DARK,1.86,.66,.9,0x0b1420,0,1.72,1.36,-.35,0,0);k.box(PAINT,2.14,.34,3.52,b,0,1.05,-.6);k.box(DARK,2.0,.26,4.7,0x14161c,0,.4,0);
    for(const s of[-1,1]){for(const z of[-1.5,1.55])k.add(DARK,CY,0x0c0d11,s*.98,.42,z,0,0,E,.42,.26,.42).add(METAL,CY,0x9aa5b4,s*1.0,.42,z,0,0,E,.2,.27,.2);k.add(PAINT,S,w,s*.72,2.42,.7,0,0,0,.36,.36,.2);k.add(PAINT,S,b,s*.72,2.42,.84,0,0,0,.2,.2,.1);}
    k.add(DARK,S,0x1a1210,0,.98,2.36,0,0,0,.2,.14,.1);const g=new THREE.Group();k.build(g);return g;};
  const v0=van(),vm=lit(0xfff0c8),vr=lit(0xff3040),beamM=glow(0xffe8b0,.13),side=(()=>{const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d');x.textAlign='center';x.fillStyle='#17305c';x.font='900 84px sans-serif';x.fillText('FUZZ TECH',256,78,480);x.font='bold 40px sans-serif';x.fillText('SLEEP, DELIVERED.',256,136,470);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial({map:t,transparent:true,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.1});})();
  const lanes=LANES.map(([x,d,T,off],i)=>{const m=glow(0xff4030,.1),strip=add(new THREE.PlaneGeometry(2.7,24.6).rotateX(-E),m,A,x,.03,0),bulb=lit(0x301410);
    for(const s of[-1,1]){ak.box(DARK,3.5,3.1,.3,0x050609,x,1.55,s*12.86);for(const e of[-1,1])ak.box(PAINT,.3,3.4,.5,0xc8921c,x+e*1.75,1.7,s*12.8);ak.box(PAINT,3.8,.35,.5,0xc8921c,x,3.3,s*12.8);for(let j=0;j<4;j++)ak.box(DARK,.5,.36,.52,0x14161c,x-1.4+j*.95,3.3,s*12.8);for(const e of[-1,1])box(A,bulb,.34,.34,.34,x+e*1.3,3.75,s*12.6);for(const e of[-1.42,1.42])ak.box(PAINT,.1,.012,24.4,0xc9ced6,x+e,.03,0);}
    const vans=[0,1].map(()=>{const g=v0.clone();for(const s of[-1,1]){box(g,vm,.34,.2,.08,s*.72,.95,2.34);box(g,vr,.2,.3,.06,s*.86,1.1,-2.38);const q=add(new THREE.PlaneGeometry(2.8,.875),side,g,s*1.09,1.62,-.6);q.rotation.y=s*E;}const b=add(new THREE.PlaneGeometry(2.2,6).rotateX(-E),beamM,g,0,.06,5.4);b.layers.set(1);g.rotation.y=d>0?0:N;g.visible=false;A.add(g);return{g,z:99};});
    return{x,d,T,off,m,bulb,vans,red:0,gone:0};});
  for(const x of[-113.2,-108.8])for(const s of[-1,1])ak.add(DARK,new THREE.ConeGeometry(.2,.6,10),0xe0602a,x,.3,s*8.6);
  /* ---- the night market ---- */
  arch(M,-99.4,'NIGHT MARKET','Everything here helps you sleep.','#160a18','#ffc4e4','#8a3a70');
  const stripes=(a,b)=>{const c=document.createElement('canvas');c.width=128;c.height=16;const x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=i%2?a:b;x.fillRect(i*16,0,16,16);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.16});},cloth=[stripes('#8e2740','#e6d8c4'),stripes('#1f4f86','#dfe6ee'),stripes('#1d6a58','#e2e6d6'),stripes('#8a5a1e','#eadcc0'),stripes('#8e2740','#e6d8c4')];
  const names=[['PILLOWS','Firm. Very firm.'],['WARM MILK','Ask no questions.'],['EAR PLUGS','You will not need them.'],['BEARS, USED','One owner. Asleep.'],['SLEEP HERE','']],roofs=[];
  STALLS.forEach(([x,z],i)=>{const s=Math.sign(z),far=x>0,G=far?Q:M,k=far?qk:mk;block(x,z+s*1.5,2.9,.8,1.05);k.box(PAINT,2.9,.95,.8,[0x5a3426,0x2b3c55,0x24473e,0x57401f,0x5a3426][i],x,.48,z+s*1.5);k.box(PAINT,3,.08,.9,0x8a6a44,x,1.0,z+s*1.5);
    for(const a of[-1,1])for(const b of[-1,1])k.box(METAL,.09,2.9,.09,0x59636f,x+a*1.5,1.45,z+b*1.85);const g=new THREE.Group();G.add(g);for(const b of[-1,1]){const q=add(new THREE.PlaneGeometry(3.3,2.1),cloth[i],g,x,2.95,z+b*.98);q.rotation.set(-E+b*.24,0,0);}roofs.push([g,x]);
    for(let j=0;j<3;j++)add(S,j%2?pink:warm,G,x-1+j,2.45,z-s*1.7).scale.setScalar(.1);for(let j=0;j<5;j++){const X=x-1.1+j*.55;if(i===3){k.add(DARK,S,0x7a5238,X,1.25,z+s*1.5,0,0,0,.18,.22,.16);k.add(DARK,S,0x7a5238,X,1.52,z+s*1.5,0,0,0,.15,.14,.14);}else if(i===1)k.add(PAINT,CY,0xe8ecf2,X,1.2,z+s*1.5,0,0,0,.09,.34,.09);else k.box(DARK,.46,.2,.4,j%2?0xd8dce6:0xb8c4dc,X,1.14,z+s*1.5);}
    if(names[i][1])plate(G,2.2,.62,x,2.15,z+s*1.9,s>0?N:0,...names[i],'#0c0f18','#ffe0b0','#8a5a2a');});
  for(const[x,z,w,d,h]of[[-95.4,.6,1.5,1.6,1.4],[-80.8,-1.6,1.6,1.5,1.4],[-93.6,-10.2,2.2,1.4,1.2],[-82.4,10.4,2.4,1.4,1.2]]){block(x,z,w,d,h);mk.box(PAINT,w,h-.1,d,0x3a3328,x,(h-.1)/2,z);mk.box(METAL,w+.08,.1,d+.08,0x8a6a44,x,h-.05,z);for(let i=0;i<3;i++)mk.add(DARK,S,[0xc4532a,0xd99a3a,0x7a9a3a][i],x-w*.28+i*w*.28,h+.1,z,0,0,0,.2,.16,.2);}
  // strings of bulbs over the road
  {const bulbs=[];for(const x of[-93,-86.4,-79.8])for(let i=0;i<=16;i++)bulbs.push([x,5.6-1*Math.sin(i/16*N),-12+i*1.5]);const q=new THREE.InstancedMesh(new THREE.SphereGeometry(.075,8,6),warm,bulbs.length),m=new THREE.Matrix4();bulbs.forEach((b,i)=>q.setMatrixAt(i,m.makeTranslation(...b)));M.add(q);}
  // the doors the sleepers use
  for(const[x,s,t]of[[-97.5,1,'UNDERGROUND'],[-77.5,-1,'UNDERGROUND'],[-53.5,1,'WAY OUT']]){const p=x>-60?P:M,k=p===P?pk:mk;box(p,warm,1.9,2.7,.12,x,1.35,s*12.74);k.box(METAL,2.4,.2,.4,0x59636f,x,2.85,s*12.7);plate(p,2.4,.5,x,3.25,s*12.5,s>0?N:0,t,'','#0a1c3c','#e8f0ff','#e8f0ff');}
  /* ---- the road works: a flooded hole, a live cable, and a crane ---- */
  arch(P,-71.2,'ROAD CLOSED','A cable is live. Please keep dreaming.','#1a1406','#ffd27a','#c8921c');
  const L=T1-T0,CX=(T0+T1)/2,water=add(new THREE.PlaneGeometry(L,25.6).rotateX(-E),new THREE.MeshBasicMaterial({color:0x020912,transparent:true,opacity:.9}),P,CX,.035,0),arcs=Array.from({length:7},()=>{const m=glow(0x9fe4ff,0),q=add(new THREE.RingGeometry(.2,.3,18).rotateX(-E),m,P,0,.06,0);q.t=Math.random();return q;});
  const wm=glow(0x2a90ff,.1),sheen=add(new THREE.PlaneGeometry(L,25.6).rotateX(-E),wm,P,CX,.045,0);
  for(const x of[T0,T1])for(let i=0;i<13;i++)pk.box(DARK,.5+.18*(i*7%3),.14,2.05,0x3c414b,x,.05,-12.3+i*2.05,0,.06*(i%3-1),0);
  for(const[x,s]of[[T0-.75,-1],[T0-.75,1]])for(const z of[4,7.4,10.6]){block(x,s*z,.4,2.2,1);for(const y of[.4,.85])pk.box(PAINT,.08,.24,2.2,y<.5?0xe0e4ea:0xd05a24,x,y,s*z);for(const e of[-1,1])pk.box(DARK,.4,.1,.12,0x20242c,x,.05,s*z+e*.9);}
  const s1=[-67.1,-.2,1.8,3],s2=[-59.8,3.5,1.7,3.8];block(s1[0],s1[1],s1[2],s1[3],.75);block(s2[0],s2[1],s2[2],s2[3],1);
  pk.add(METAL,CY,0x77808c,s1[0],.0,s1[1],E,0,0,.86,3,.74);pk.box(DARK,1.1,.05,3,0x59636f,s1[0],.73,s1[1]); // a length of sewer pipe
  pk.box(PAINT,1.7,.5,3.8,0x5a2a30,s2[0],.3,s2[1]);pk.box(PAINT,1.5,.42,2,0x6a323a,s2[0],.78,s2[1]);pk.box(DARK,1.54,.24,1.7,0x0b1420,s2[0],.76,s2[1]);pk.box(DARK,1.66,.03,3.7,0x7a3a42,s2[0],.56,s2[1]);pk.box(METAL,1.5,.03,3.6,0x8a4a52,s2[0],.985,s2[1]); // and a car that went in
  // the cable, down one side into the water
  {const c=new THREE.CatmullRomCurve3([[-73,1.2,-11.9],[-71.6,.12,-11],[-70,.1,-9.6],[-68.6,.05,-8.6],[-66.8,-.1,-7.8]].map(a=>new THREE.Vector3(...a)));pk.add(DARK,new THREE.TubeGeometry(c,24,.07,8),0xd07a1c);}
  // the crane: two legs, a beam, a trolley that runs along it and a pallet under that
  for(const s of[-1,1]){pk.box(PAINT,.5,7.4,.5,0xc8921c,PX,3.7,s*11.7);for(let i=0;i<5;i++)pk.box(DARK,.52,.3,.52,0x14161c,PX,.8+i*1.4,s*11.7);block(PX,s*11.7,.5,.5,7);}
  const bg=new THREE.Group();P.add(bg);{const k=new Kit();k.box(PAINT,.55,.5,24,0xc8921c,PX,7.5,0);k.build(bg);}
  const tro=new THREE.Group(),pal=new THREE.Group(),lineM=new THREE.MeshBasicMaterial({color:0x8a95a2}),ropes=[-1,1].flatMap(a=>[-1,1].map(b=>box(P,lineM,.035,1,.035,PX+a*.9,3,b*.9)));P.add(tro,pal);{const k=new Kit();k.box(METAL,1.1,.35,1.1,0x59636f,0,0,0);k.build(tro);const q=new Kit();q.box(METAL,2.4,.16,2.4,0x7a8696,0,-.08,0);for(const s of[-1,1]){q.box(PAINT,2.46,.18,.1,0xc8921c,0,-.08,s*1.2);q.box(PAINT,.1,.18,2.46,0xc8921c,s*1.2,-.08,0);}q.build(pal);}
  const shad=add(new THREE.PlaneGeometry(2.4,2.4).rotateX(-E),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false}),P,PX,.05,0),palS={x0:PX-1.2,x1:PX+1.2,z0:-1.2,z1:1.2,top:PT};
  A.add(posters([[1,-129.6,2,-12.84,0,2],[0,-124.8,2,-12.84,0,2],[5,-126,2,12.84,N,2],[3,-103.2,2,12.84,N,2]],.3));M.add(posters([[7,-102,2,-12.84,0,2],[2,-91,2,-12.84,0,2],[4,-86,2,12.84,N,2],[6,-79.4,2,12.84,N,2]],.3));P.add(posters([[0,-75.2,2,-12.84,0,2],[1,-73,2,12.84,N,2],[5,-55,2,-12.84,0,2]],.3));
  ak.build(A);mk.build(M);pk.build(P);qk.build(Q);
  /* ---- the curfew drones: a white bear head on four fans, and a light under it ---- */
  const cone=new THREE.CylinderGeometry(.18,R,4.6,28,1,true).translate(0,-2.3,0),disc=new THREE.CircleGeometry(R,34).rotateX(-E),ring=new THREE.RingGeometry(R-.08,R,40).rotateX(-E),dk=new THREE.Group();{const k=new Kit(),w=0x98a2b0;k.add(PAINT,S,w,0,0,0,0,0,0,.42,.36,.38);k.add(PAINT,S,w,0,-.1,.26,0,0,0,.2,.15,.18);k.add(DARK,S,0x14161c,0,-.04,.43,0,0,0,.06,.045,.04);for(const s of[-1,1]){k.add(PAINT,S,w,s*.32,.3,0,0,0,0,.15,.15,.09);k.add(PAINT,S,0x6fd8d0,s*.32,.3,.06,0,0,0,.09,.09,.05);k.box(METAL,1.7,.05,.08,0x59636f,0,.02,0,0,s*.7,0);}for(const a of[-1,1])for(const b of[-1,1])k.add(METAL,new THREE.TorusGeometry(.36,.03,5,18),0x8a95a2,a*.65,.08,b*.55,E,0,0);k.build(dk);}
  const fanM=glow(0xbfd8ff,.16),drones=DRONES.map(([X,Z,w,off])=>{const g=new THREE.Group(),h=dk.clone(),m=glow(0xbfe4ff,.1),dm=glow(0xbfe4ff,.2),rm=glow(0xbfe4ff,.7),em=lit(0xbfe4ff);scene.add(g);g.add(h);for(const a of[-1,1])for(const b of[-1,1]){const q=add(new THREE.CircleGeometry(.34,14).rotateX(-E),fanM,h,a*.65,.09,b*.55);q.layers.set(1);}for(const s of[-1,1])add(S,em,h,s*.15,.06,.34).scale.setScalar(.05);
    const c=add(cone,m,g,0,-.1,0),f=add(disc,dm,scene,X,.07,0),r=add(ring,rm,scene,X,.075,0);for(const q of[c,f,r])q.layers.set(1);return{X,Z,w,off,g,h,m,dm,rm,em,f,r,x:X,z:0,y:4.7,on:true,mode:'scan',see:0,lock:0,lost:0,rest:0,down:0};});
  /* ---- how it runs ---- */
  let t=0,ct=0,ck=0,cp=0,warn=0,wasZ=0;
  const cover=()=>STALLS.some(([x,z])=>Math.abs(o.fox.x-x)<1.75&&Math.abs(o.fox.z-z)<2.05),path=(q,k)=>[q.X+1.1*Math.cos((t+k)*q.w*.5+q.off),q.Z*Math.sin((t+k)*q.w+q.off)];
  let o=null;const has=(s,y)=>{const i=solids.indexOf(s);if(y&&i<0)solids.push(s);if(!y&&i>=0)solids.splice(i,1);};
  // where a lane's vans are, k seconds from now
  const vansAt=(q,k=0)=>{const P=q.T*Math.sqrt(D.gap),c=t+k+q.off,n=Math.floor(c/P),u=c-n*P,two=(n*5+(q.off*3|0))%3===0;return[0,1].map(j=>{if(j&&!two)return 99;const s=(u-WARN)*VV-j*9.4;return s<0||s>33?99:q.d*(s-16.5);}).concat(u<WARN||u<WARN+(two?1.75:1.15));};
  const api={CP,drones,lanes,LANES,STALLS,DRONES,PX,T0,T1,PT,vansAt,path,cover:()=>cover(),get cp(){return cp;},set cp(v){cp=v;},get t(){return t;},set t(v){t=v;},get pz(){return PA*Math.sin(ct*PW);},get crane(){return ck;},R,
    bind(q){o=q;},
    reset(keep){if(!keep){cp=0;t=0;for(const q of drones){q.on=true;q.down=0;}}for(const q of drones){q.mode='scan';q.see=q.lock=q.lost=0;q.rest=.8;[q.x,q.z]=path(q,0);}const c=o.V.box[3];ck=c?1:0;ct=0;has(palS,!!c);palS.z0=-1.2;palS.z1=1.2;},
    start(){ck=.001;ct=0;},
    update(dt){t+=dt;const f=o.fox,V=o.V,busy=o.busy();
      if(!busy)for(let i=CP.length-1;i>cp;i--)if(f.x>CP[i][0]&&f.grounded&&f.y<.3&&f.x<21){cp=i;o.toast('CHECKPOINT');break;}
      // the road
      for(const q of lanes){const a=vansAt(q);q.red=a[2]?1:0;q.vans.forEach((v,j)=>{const was=v.z;v.z=a[j];if(was===99&&v.z!==99&&Math.abs(f.x-q.x)<9)o.sfx('stomp',.14);if(v.z!==99&&!busy&&f.inv<=0&&Math.abs(f.x-q.x)<1.38&&Math.abs(f.z-v.z)<VL/2+.3&&f.y<2.3)o.hurt(f.x+(f.x<q.x?.8:-.8),f.z-q.d,'van');});}
      // the crane
      if(ck>0){if(ck<1){ck=Math.min(1,ck+dt/1.3);if(ck>=1){has(palS,true);o.sfx('thud',.7);}}else{const z0=PA*Math.sin(ct*PW);ct+=dt;const z=PA*Math.sin(ct*PW),on=f.grounded&&Math.abs(f.y-PT)<.14&&Math.abs(f.x-PX)<1.55&&Math.abs(f.z-z0)<1.55;palS.z0=z-1.2;palS.z1=z+1.2;if(on)f.z=Math.max(-11.8,Math.min(11.8,f.z+z-z0));}}
      // the water
      if(f.x>T0+.25&&f.x<T1-.25&&f.grounded&&f.y<.1&&!busy){const back=cp>=3;o.sparks(f.x,.4,f.z,16);if(f.inv<=0)o.hurt(f.x+(back?-1:1),f.z,'live');else o.sfx('zap',.6);Object.assign(f,{x:back?T1+1.3:T0-1.9,z:Math.max(-2,Math.min(2,f.z)),y:0,vx:0,vz:0,vy:0});f.inv=Math.max(f.inv,1.2);}
      // the drones
      warn=0;const dark=busy||V.sc>0||V.go>0;for(const q of drones){if(!q.on){q.down+=dt;continue;}const near=Math.abs(f.x-q.X)<11&&!dark,d=Math.hypot(f.x-q.x,f.z-q.z),lit_=near&&d<R&&!cover()&&!V.hid;q.rest-=dt;
        let tx,tz,sp=9;if(q.mode==='lock'){tx=Math.max(q.X-6,Math.min(q.X+6,f.x));tz=f.z;sp=CHASE;if(!lit_){q.lost+=dt;}else{q.lost=0;q.lock+=dt;}warn=Math.max(warn,q.lock/LOCK);if(q.lost>.55||!near||V.hid){q.mode='scan';q.rest=1;q.see=q.lock=0;}else if(q.lock>=LOCK*Math.sqrt(D.gap)){q.mode='scan';q.rest=2.4;q.see=q.lock=0;if(f.inv<=0){o.sparks(f.x,1,f.z,16);o.hurt(q.x,q.z,'drone');}}}
        else{[tx,tz]=path(q,0);q.see=Math.max(0,q.see+(lit_&&q.rest<=0?dt*D.see:-dt*1.5));if(q.see>.18){q.mode='lock';q.lock=q.lost=0;o.sfx('alert',.6);o.say({x:q.x,z:q.z,state:'walk'},'drone',1.8);}}
        const dx=tx-q.x,dz=tz-q.z,l=Math.hypot(dx,dz),k=l>1e-4?Math.min(1,sp*dt/l):0;q.x+=dx*k;q.z+=dz*k;}},
    // a grenade under a drone brings it down
    blast(x,z){for(const q of drones)if(q.on&&Math.hypot(q.x-x,q.z-z)<3.1){q.on=false;q.down=0;q.mode='scan';o.toast('Drone down');o.sfx('down');o.sparks(q.x,3.6,q.z,18);}},
    get warn(){return warn;},
    draw(T,cam){const f=o.fox,V=o.V,c=cam.position,x=f.x;A.visible=c.x<-78;M.visible=c.x>-128&&c.x<-50;P.visible=c.x>-100&&c.x<-30;Q.visible=c.x>-8;
      for(const[m,X]of over)m.visible=!(c.x<X+.6&&x>X-.3);bg.visible=!(c.x<PX&&x>PX-4);for(const[m,X]of roofs)m.visible=!(Math.abs(c.x-X)<2.1&&c.y>2.2&&Math.abs(x-X)<8)&&!(Math.abs(x-X)<1.9&&cover());
      if(A.visible)for(const q of lanes){q.m.opacity=q.red?.22+.12*Math.sin(T*14):.05;q.m.color.setHex(q.red?0xff4030:0x40a0ff);q.bulb.color.setHex(q.red&&Math.sin(T*14)>0?0xff5030:0x301410);for(const v of q.vans){v.g.visible=v.z!==99;if(v.g.visible)v.g.position.set(q.x,Math.sin(T*31+q.x)*.015,v.z);}}
      if(P.visible){const y=ck<=0?6.2:6.2+(PT-6.2)*Math.min(1,ck)*Math.min(1,ck),z=ck<1?0:PA*Math.sin(ct*PW);pal.position.set(PX,y,z);tro.position.set(PX,7.1,z);shad.position.z=z;shad.visible=y<3;ropes.forEach((q,i)=>{const h=7-y;q.position.y=y+h/2;q.scale.y=h;q.position.z=z+(i%2?.9:-.9);});wm.opacity=.05+.03*Math.sin(T*3)+(Math.sin(T*23)*Math.sin(T*7.3)>.8?.16:0);
        for(const q of arcs){q.t+=.02;if(q.t>1){q.t=0;q.position.x=T0+1+Math.random()*(L-2);q.position.z=(Math.random()-.5)*20;}q.scale.setScalar(1+q.t*5);q.material.opacity=.7*(1-q.t);}}
      const dark=V.sc>0||V.go>0;for(const q of drones){const s=Math.abs(q.X-x)<44&&!dark&&(q.on||q.down<1.2);q.g.visible=s;const l=s&&q.on;q.f.visible=q.r.visible=l;if(!s)continue;const L=q.mode==='lock',h=L&&Math.sin(T*30)>-.2?0xff3a28:L?0xff9a80:0xbfe4ff;q.m.color.setHex(h);q.dm.color.setHex(h);q.rm.color.setHex(h);q.em.color.setHex(h);q.m.opacity=q.on?(L?.16:.09):0;q.dm.opacity=L?.34:.18;
        q.g.position.set(q.x,q.on?q.y+.08*Math.sin(T*3+q.off):Math.max(.4,q.y-9*q.down*q.down),q.z);q.h.visible=q.m.visible=Math.hypot(q.x-c.x,q.y-c.y,q.z-c.z)>3.4;q.h.rotation.set(q.on?.25:q.down*3,Math.atan2(x-q.x,f.z-q.z),0);q.f.position.set(q.x,.07,q.z);q.r.position.set(q.x,.075,q.z);}},
    goal(){const x=o.fox.x;if(x<LANES[2][0]+1.6)return['g1','Cross the road','Go when the lane goes dark'];if(x<-76.4)return['g2','Get through the market','Stay under a roof, or walk asleep with the others'];if(x<T1)return o.V.box[3]?['g4','Get across','The water is live. Ride the crane']:['g3','Start the crane','The road is flooded. You wired the box beside it'];return null;},
    WHY:{van:'The van did not stop',drone:'You were out past curfew',live:'The water is live',blast:'That was your own grenade',burn:'You caught fire'}};
  return api;
}
