// CYBERFOX Chapter 6: the truck. You are Ryker, in the back of Fox's stolen car. It stops three times to deliver bears; at every stop you get out, wreck the deliveries and get back in. No gun: he has a voice. The shared game is in squad.js.
import {car as motor} from './sound.js';
import {Kit,DARK,PAINT,METAL,parkedCars} from './props.js';
import {makeWagon,makeDriver,doorSign} from './things.js';
import {posters,notice} from './signs.js';
import {makeCrowd} from './crowd.js';
import {rykerFace} from './ryker.js';
import {canSkip,noSkip} from './skip.js';
import {softBeam} from './soft.js';
const N=Math.PI,E=N/2,S_=0,W=-E,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>k*k*(3-2*k),NOCUT=/[?&]nocut\b/.test(location.search);
new Image().src='./ryker.jpg';
export const ID=6,TITLE='The Truck',BLURB='Chapter 6. You are Ryker. You are loud.',GOAL='Wrecked the deliveries',INTRO=null,CALL=['tp','tq','tr','ts','tt','tu'],UNARMED=true,HERO='ryker',KEEP='He got you. Back to the truck';
export const AREA={x0:-127,x1:27,z0:-12,z1:12},FLOOR={cx:-27,w:222,d:46},CASE=null,SPARE=[0,-60,40],BARRELS=[];
// the three stops. car: where it waits, at: where he climbs out, x0..x1: the stretch of street between the barriers
const STOPS=[{car:-118,at:[-122.6,0],x0:-127,x1:-86},{car:-79,at:[-83.6,0],x0:-86,x1:-43},{car:-25,at:[-40.6,0],x0:-43,x1:27.6}],FENCE=[-86,-43,28],GATE=60;
export const START={x:STOPS[0].at[0],z:0};
// [x, z, which way he looks when he stops, for how long]
export const SQUAD=[
  {round:[[-106,0,E,1.4],[-96.5,-5,N,2],[-97,5,S_,1.4]]},
  {round:[[-68,-7.6,E,1.4],[-57,-7.8,N,1.6],[-57.4,-5.6]]},{round:[[-55,7.4,W,1.6],[-66,7.6,S_,1.4],[-66,5.4]]},{round:[[-48,1.4,W,1.4],[-48,7.6,E,1.2],[-48,-6.6,N,1.4]]},
  {round:[[-33,-5.6,E,1.3],[-15.6,-5.4,W,1.8],[-15.6,-8.4],[-33,-8.4]]},{round:[[-15.6,5.4,W,1.8],[-33,5.6,E,1.3],[-33,8.6],[-15.6,8.6]]},{round:[[-4,-8,S_,1.6],[-4,8,N,1.6]]}];
const STOP_OF=[0,1,1,1,2,2,2];
// what has been delivered. in: already indoors, so the house has to be woken. Otherwise it sits on the step
const DROPS=[{n:0,x:-110,s:-1},{n:0,x:-103,s:1},{n:0,x:-93,s:-1,in:true},{n:1,x:-71,s:-1},{n:1,x:-61,s:1,in:true},{n:1,x:-52,s:-1,in:true},{n:1,x:-49,s:1}];
const WEDGE=[-1,1].map(s=>({x:-22.9,z:s*2.5,s}));
const HEAR=7.5,EAR=2.7,FAR=13; // how close a house, a guard's ear and a curious guard have to be when he hollers
export const POOLS=[[-122,-3,9,'255,170,90',.5],[-110,-9,8,'255,190,120',.55],[-103,9,8,'255,190,120',.5],[-94,-9,8,'70,120,255',.4],[-88,4,8,'255,170,90',.4],[-79,-3,8,'255,170,90',.45],[-70,-8,9,'40,210,255',.4],[-61,8,9,'255,60,170',.35],[-52,-8,9,'255,170,90',.5],[-48,8,8,'40,210,255',.4],[-34,6,9,'255,150,60',.5],[-34,-6,9,'255,150,60',.5],[-15,-7,9,'255,150,60',.55],[-15,7,9,'255,150,60',.55],[4,0,11,'150,190,255',.55],[20,-6,9,'255,60,40',.35],[40,0,12,'255,170,90',.5],[56,0,14,'255,220,170',.9]];
export const HOLOS=[['bear',0xffa030,5.2,4,-88,7.6,-12.6,0,.6],['corpT',0x0090ff,4.4,5.7,-46,9,12.6,N,.6],['corp',0x0090ff,9.6,3.6,-6,8.2,-12.7,0,.8],['bear',0x19e0ff,5.2,3.9,16,7.6,12.6,N,.6]];
export const HAZE=[[-115,-6,0x3b56ff,9],[-98,7,0xffa060,8],[-74,-7,0x2a66c8,10],[-56,7,0xff2fa8,8],[-34,-7,0xff9a40,9],[-6,7,0x2a80ff,10],[14,-6,0x5a4cff,10],[50,0,0xffb060,14]];
export const LOOK={floor:3},LIGHTS=[[0xffb070,-120,4.4,-5],[0x7fb4ff,-108,4.6,5]];
const LAMPS=[[-123,-5.8,0xffb070],[-114,5.8,0xffb070],[-100,-5.8,0xffb070],[-89,5.8,0xffb070],[-76,-5.8,0x7fb4ff],[-64,5.8,0xffb070],[-55,-5.8,0x7fb4ff],[-44.6,5.8,0xffb070],[-39.5,-9.6,0xffa050],[-24,10.8,0xffa050],[-24,-10.8,0xffa050],[-8,10.8,0xffa050],[13,-9.6,0xffa050],[24,9.6,0xffa050],[38,-6,0xffb070],[48,6,0xffb070]];
// the loading ramp: up from the street, flat on top, and a long way down
const RAMP={a:-37.5,b:-31,c:-26.6,d:-8.5,h:1.7};
export const rampY=x=>x<=RAMP.a||x>=RAMP.d?0:x<RAMP.b?RAMP.h*ease((x-RAMP.a)/(RAMP.b-RAMP.a)):x<RAMP.c?RAMP.h:RAMP.h*(1-ease((x-RAMP.c)/(RAMP.d-RAMP.c)));
const PILE={x:3.4,end:5.4}; // where the boxes start, and where the car comes to rest in them

export function build({THREE,scene,mat,neonMat,mesh,bx,sph,solid,board,T,sign,cyanN,crateM,crateTop,lamps,camera}){
  let sd=23;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const trim=mat(0x2a2f3a),dark=mat(0x12141b),kerb=mat(0x4a4f5a),chrome=mat(0x8b95a3),glass=mat(0x0c1826),white=neonMat(0xffd9a8,1.5),red=neonMat(0xff3040,1.6);chrome.userData.shine=2.2;glass.userData.shine=2.2;trim.userData.shine=.5;
  const high=mat(0x2a2f3a);high.userData.far=true;
  for(const s of[-1,1])bx(200,.16,.24,kerb,-29,.08,s*5.1);
  /* ---- a house: it has a window that can light up, a door, a step, and somebody asleep in it ---- */
  const houses=[],tri=(w,h)=>{const q=new THREE.Shape();q.moveTo(-w/2,0);q.lineTo(w/2,0);q.lineTo(0,h);return new THREE.ShapeGeometry(q);};
  const PANE=0x0d1626,paneM=()=>new THREE.MeshBasicMaterial({color:PANE});
  function house(x,s,i,flat){const g=new THREE.Group();g.position.set(x,0,s*12.9);g.rotation.y=s<0?0:N;scene.add(g);const k=new Kit(),w=flat?9.4:7.6,h=flat?9.6:4.7,C=(flat?[0x4d4a55,0x5a4a44,0x46505a]:[0x6d7a86,0x8a6a58,0x6f7f6a,0x7c6f86,0x93866c])[i%(flat?3:5)],edge=0xc9c4b8,tr=flat?0x343946:edge,dc=[0x7a2f2a,0x2c4f6e,0x36583c,0x6a4a7a][i%4]; // in here z points at the street
    k.box(DARK,w,h,.8,C,0,h/2,-.4);if(!flat)for(let j=1;j<11;j++)k.box(DARK,w,.02,.03,0x20242c,0,j*.42,.01);
    if(flat){k.box(DARK,w+.2,.5,1.1,0x2a2f3a,0,h,-.3);for(const y of[3.2,6.3])k.box(DARK,w,.16,.1,0x2a2f3a,0,y,.03);}
    else{k.add(DARK,tri(w,2.6),C,0,h,0);for(const m of[-1,1])k.box(DARK,4.75,.18,1.7,0x2b2f3a,m*1.98,h+1.22,-.25,0,0,-m*.6);k.box(DARK,.7,1.7,.6,0x5a3a34,2.2,h+2,-.4);}
    const wm=paneM(),up=paneM(),win=(m,X,Y,a,b)=>{mesh(new THREE.PlaneGeometry(a,b),m,X,Y,.05,g).userData.keep=1;k.box(DARK,a+.24,.1,.12,tr,X,Y+b/2+.05,.05);k.box(DARK,a+.34,.12,.2,tr,X,Y-b/2-.05,.08);for(const e of[-1,1])k.box(DARK,.1,b,.12,tr,X+e*(a/2+.05),Y,.05);k.box(DARK,.05,b,.06,tr,X,Y,.06);k.box(DARK,a,.05,.06,tr,X,Y+.1,.06);};
    win(wm,1.9,1.75,1.9,1.35);if(flat)for(const y of[4.7,7.8])for(const X of[-3,0,3])win(y>5&&X?paneM():up,X,y,1.5,1.4);else win(up,-.2,h+.85,1,.9),win(up,1.9,3.7,1.3,1),win(up,-1.9,3.7,1.3,1);
    k.box(DARK,1.5,2.6,.12,tr,-1.5,1.55,.02);k.box(PAINT,1.16,2.25,.1,dc,-1.5,1.42,.08);k.box(METAL,.07,.07,.1,0xd8b060,-1.08,1.35,.16);
    k.box(DARK,2.5,.28,1.5,0x6a6e78,-1.5,.14,.72);k.box(DARK,2.8,.14,1.6,0x2b2f3a,-1.5,3,.7);for(const e of[-1,1])k.box(DARK,.12,2.75,.12,tr,-1.5+e*1.2,1.6,1.35);
    if(!flat){k.box(DARK,.1,1,.1,0x4a4f5a,.5,.5,1.9);k.box(PAINT,.3,.26,.5,0x39465a,.5,1.1,1.9);for(const X of[1.5,2.5,3.3])k.add(DARK,new THREE.SphereGeometry(.42,8,6),0x24402c,X,.3,.6,0,0,0,1.1,1,.9);}
    k.build(g);const H={x,s,i,flat,wm,up,g,lit:0,on:0,step:[x+(s<0?-1.5:1.5),s*12.2]};solid(H.step[0],s*12.5,2.5,1.3,.28,trim,false);houses.push(H);return H;}
  const pic=(a,b,s)=>bx(b-a,3,.5,dark,(a+b)/2,1.5,s*13.3); // garden walls between them
  [[-124,-1],[-110,-1],[-101.6,-1],[-93,-1],[-119,1],[-111,1],[-103,1],[-93.6,1]].forEach(([x,s],i)=>house(x,s,i,false));for(const s of[-1,1]){pic(-128,-86,s);for(let i=0;i<14;i++)bx(.08,1.2,.08,trim,-127+i*3,3.4,s*13.3);}
  [[-80,-1],[-71,-1],[-61.5,-1],[-52,-1],[-79,1],[-70,1],[-61,1],[-49,1]].forEach(([x,s],i)=>house(x,s,i,true));for(const s of[-1,1])pic(-86,-43,s);
  // rooftops and towers behind the gardens
  {const k=new Kit();for(const s of[-1,1])for(let x=-130;x<-42;x+=9)k.box(DARK,8.4,6+r()*8,3,0x1a1e29,x+r()*2,4,s*18);k.build(scene);}
  /* ---- the depot: long sheds with roller doors, on both sides ---- */
  {const k=new Kit();for(const s of[-1,1]){k.box(DARK,71,8.4,1,0x39414e,-7.4,4.2,s*13.5);for(let x=-42.5;x<28;x+=.9)k.box(DARK,.12,8.2,.1,0x2c333f,x,4.2,s*12.96);k.box(DARK,71,.5,1.6,0x20252f,-7.4,8.5,s*13.2);
      for(let i=0;i<8;i++){const x=-38+i*8.6;k.box(DARK,4.4,4,.16,0x20252f,x,2,s*12.9);k.box(DARK,4,3.7,.14,i%3===1?0x5a3f1c:0x4a5362,x,1.85,s*12.84);for(let j=0;j<9;j++)k.box(DARK,4,.05,.06,0x2a303b,x,.3+j*.4,s*12.75);}}k.build(scene);}
  for(const s of[-1,1])for(let i=0;i<8;i++){const x=-38+i*8.6;bx(1.6,.1,.3,i%3===1?red:white,x,4.4,s*12.7);sign('BAY '+(s<0?i+1:i+9),'#ffcf7a',1.6,.4,x,4.85,s*12.88,s<0?0:N);}
  board(7,2.1,6,6.2,-12.86,0,(x,w,h)=>{x.fillStyle='#04101f';x.fillRect(0,0,w,h);T(x,'DELIVERY DEPOT 6',w/2,h*.36,'bold 50px sans-serif','#fff');T(x,'Every home. Every bed.',w/2,h*.7,'30px sans-serif','#8fe6ff');});
  /* ---- things to hide behind ---- */
  const parked=[[-107.6,3.9,0x5a2230,1],[-99,-4,0x2b4a5e,-1],[-90.6,3.9,0x3c3f49,1],[-66,-3.9,0x6a5a2c,-1],[-53.6,3.8,0x4a2f5e,1]];for(const[x,z]of parked)solid(x,z,4.1,1.9,1.4,dark,false);parkedCars(scene,parked,{white,red,cyan:cyanN,pink:neonMat(0xff2fa8,1.5)});
  const hedge=(x,z,w,d)=>{solid(x,z,w,d,1.5,trim,false);const k=new Kit(),L=new THREE.BoxGeometry(1,1,1);k.box(DARK,w,.3,d,0x3a3f49,x,.15,z);k.box(DARK,w-.16,1.2,d-.16,0x16261b,x,.85,z);for(let i=0;i<(w*d+(w+d)*1.6)*46;i++){const q=r()*(w*d+2.4*(w+d)),top=q<w*d,sx=r()<w/(w+d);let X=(r()-.5)*(w-.1),Z=(r()-.5)*(d-.1),Y=1.46;if(!top){Y=.3+r()*1.15;if(sx)Z=(r()<.5?-1:1)*(d/2-.06);else X=(r()<.5?-1:1)*(w/2-.06);}k.add(DARK,L,[0x274a31,0x335c3c,0x1c3624,0x3c6844][i&3],x+X,Y,z+Z,r()*3,r()*3,r()*3,.13,.02,.09);}k.build(scene);};
  hedge(-61,2.9,5.4,1.1);hedge(-71.6,5.6,3,1);hedge(-44.2,-4.6,1,3.4);
  const crate=(x,z,w,h)=>{solid(x,z,w,w,h,crateM);bx(w+.06,.06,w+.06,crateTop,x,h,z);};
  crate(-36,-9.9,1.8,1.7);crate(-27,-7.2,1.7,1.6);crate(-27,7.2,1.7,1.6);crate(-10.6,-9.6,1.9,1.8);crate(-10.4,4.6,1.8,1.7);crate(-18.6,10.6,1.8,1.7);crate(16,8.6,2,1.9);crate(20,-8,2,1.9);
  scene.add(posters([[1,-116.6,-1],[0,-86.9,1],[5,-106,-1],[3,-75.6,-1],[6,-65.6,1],[7,-56.8,-1],[2,-33.6,-1],[4,-16.4,1],[0,-.6,1],[1,17,-1]].map(([i,x,s])=>[i,x,1.75,s*12.72,s<0?0:N,1.9]),.3));
  /* ---- the barriers: only deliveries go through ---- */
  const booms=FENCE.map(X=>{solid(X,-7.6,.5,10.4,2.4,trim,false);solid(X,7.6,.5,10.4,2.4,trim,false);for(const s of[-1,1]){for(let i=0;i<7;i++)bx(.14,2.4,.14,trim,X,1.2,s*(2.5+i*1.7));for(const y of[.5,1.2,1.9,2.35])bx(.08,.1,10.2,y>2?red:chrome,X,y,s*7.6);}bx(.5,1.2,.5,trim,X,.6,-2.6);const g=new THREE.Group();g.position.set(X,1.15,-2.5);scene.add(g);for(let i=0;i<5;i++)bx(.12,.14,1,i%2?white:red,0,0,.5+i,g);sign('DELIVERIES ONLY','#ffcf7a',2.6,.4,X-.32,2.1,-4.4,W);return g;});
  /* ---- the ramp ---- */
  {const k=new Kit(),m=0x4a5260,n=22,at=i=>RAMP.a+(RAMP.d-RAMP.a)*i/n;for(let i=0;i<n;i++){const a=at(i),b=at(i+1),y0=rampY(a),y1=rampY(b),L=Math.hypot(b-a,y1-y0),an=Math.atan2(y1-y0,b-a),X=(a+b)/2,Y=(y0+y1)/2;k.box(METAL,L+.02,.12,3.3,i%2?m:0x434b58,X,Y-.05,0,0,0,an);for(const s of[-1,1]){k.box(DARK,b-a+.01,Y+.02,.12,0x2a303b,X,Y/2,s*1.62);k.box(METAL,L+.02,.07,.08,0xb08a20,X,Y+.62,s*1.66,0,0,an);if(i%2)k.box(METAL,.08,.66,.08,0xb08a20,X,Y+.3,s*1.66);}}k.build(scene);solid((RAMP.a+RAMP.d)/2,0,RAMP.d-RAMP.a,3.4,2.5,trim,false);}
  // a wedge under each front wheel, on a bar that sticks out to the side
  const wedges=WEDGE.map(q=>{const g=new THREE.Group();g.position.set(q.x,0,0);scene.add(g);const y=rampY(q.x),k=new Kit(),sh=new THREE.Shape();sh.moveTo(-.34,0);sh.lineTo(.2,0);sh.lineTo(.2,.42);const w=new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false});k.add(DARK,w,0xd8a020,0,y,q.s*.85-.15);k.box(METAL,.09,.09,1.3,0xc94a20,.1,y+.12,q.s*1.6);k.box(METAL,.09,y-.45,.09,0xc94a20,.1,(y+.45)/2+.1,q.s*2.25);k.box(DARK,.34,.26,.34,0xd8a020,.1,.62,q.s*2.25);k.build(g);const m=new THREE.MeshBasicMaterial({color:0xffc24a,transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),c=mesh(new THREE.CylinderGeometry(.7,.7,7,20,1,true),m,.1,3.5,q.s*2.4,g);c.userData.keep=1;return{g,c,s:q.s,t:0};});
  /* ---- the pile: every bear for this side of the city, boxed ---- */
  const box=new Kit();box.box(DARK,1,1,1,0xb4ac9c,0,0,0);box.box(DARK,1.02,.16,1.02,0xb8281c,0,0,0);box.box(DARK,.16,1.02,1.02,0xb8281c,0,0,0);const boxG=new THREE.Group();box.build(boxG);const BG=boxG.children[0].geometry;
  const pile=[];for(let y=0;y<4;y++)for(let i=0;i<4-(y>2);i++)for(let j=0;j<6-y;j++)pile.push({x0:PILE.x+.55+i*1.06+y*.12,y0:.5+y*1.0,z0:(j-(5-y)/2)*1.08,a0:(r()-.5)*.16});
  const pm=new THREE.InstancedMesh(BG,DARK,pile.length);pm.frustumCulled=false;pm.castShadow=pm.receiveShadow=true;scene.add(pm);
  // a small bear, for whatever comes out of a box or a window
  const toy=()=>{const g=new THREE.Group(),k=new Kit(),b=new THREE.SphereGeometry(1,10,8),f=0x8a5a3a,q=(c,x,y,z,a,h=a,d=a)=>k.add(DARK,b,c,x,y,z,0,0,0,a,h,d);q(f,0,0,0,.24,.27,.22);q(f,0,.36,.02,.2,.19,.19);q(0xc79a6a,0,.31,.18,.09,.07,.07);for(const s of[-1,1]){q(f,s*.15,.52,0,.075);q(f,s*.24,.06,.08,.08,.17,.08);q(f,s*.13,-.24,.12,.1,.1,.17);}k.build(g);for(const s of[-1,1])sph(.03,.03,.03,red,s*.075,.4,.195,g);g.visible=false;scene.add(g);return g;};
  const gift=()=>{const g=new THREE.Group(),m=new THREE.Mesh(BG,DARK);m.scale.setScalar(.72);m.castShadow=true;g.add(m);scene.add(g);return g;};
  const ringG=new THREE.TorusGeometry(.5,.02,6,28),drops=DROPS.map(d=>{const H=houses.find(h=>h.x===d.x&&h.s===d.s),[sx,sz]=H.step,o={...d,H,sx,sz:d.s*11.95,toy:toy(),gift:d.in?null:gift(),t:-1};
    const m=new THREE.MeshBasicMaterial({color:0xff3a2c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});o.waves=[0,1,2].map(()=>{const q=new THREE.Mesh(ringG,m.clone());q.userData.keep=1;scene.add(q);if(!d.in)q.rotation.x=-E;return q;});
    if(d.in){o.eyes=new THREE.Group();H.g.add(o.eyes);o.eyes.position.set(1.9,1.45,.1);const s=new THREE.MeshBasicMaterial({color:0x020205});for(const[x,y,q]of[[0,0,.34],[-.25,.27,.13],[.25,.27,.13],[0,-.48,.42]]){const c=new THREE.Mesh(new THREE.CircleGeometry(q,18),s);c.position.set(x,Math.max(y,-.4),0);if(y<-.4)c.scale.y=.6;o.eyes.add(c);}for(const e of[-1,1]){const c=new THREE.Mesh(new THREE.CircleGeometry(.05,10),new THREE.MeshBasicMaterial({color:0xff2a18,toneMapped:false}));c.position.set(e*.13,.05,.02);o.eyes.add(c);}}return o;});
  /* ---- street lamps ---- */
  const cone=new THREE.ConeGeometry(2.3,5,16,1,true);{const q=cone.attributes.position,a=[];for(let i=0;i<q.count;i++)a.push(1,1,1,q.getY(i)>0?1:0);cone.setAttribute('color',new THREE.Float32BufferAttribute(a,4));}
  for(const[x,z,c]of LAMPS){const s=Math.sign(z);solid(x,z,.3,.3,5.4,trim,false);bx(.16,5.4,.16,trim,x,2.7,z);bx(.12,.12,1.5,trim,x,5.4,z-s*.7);bx(.36,.12,.7,neonMat(c,2.4),x,5.3,z-s*1.3);const o=mesh(cone,softBeam(new THREE.MeshBasicMaterial({color:c,vertexColors:true,transparent:true,opacity:.13,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})),x,2.75,z-s*1.3);o.layers.set(1);}
  /* ---- the end of the road: the factory, its lights on, and the way in ---- */
  {const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d'),g=x.createRadialGradient(1024,900,60,1024,800,1000);g.addColorStop(0,'rgba(255,130,60,.5)');g.addColorStop(1,'rgba(255,120,50,0)');x.fillStyle=g;x.fillRect(0,0,2048,1024);
    for(const[X,H]of[[330,820],[520,900],[1500,880],[1720,780]]){x.fillStyle='#0a0b13';x.beginPath();x.moveTo(X-40,1024);x.lineTo(X-24,1024-H);x.lineTo(X+24,1024-H);x.lineTo(X+40,1024);x.fill();x.fillStyle='#ff3a2a';x.beginPath();x.arc(X,1024-H+16,9,0,7);x.fill();for(let k=0;k<5;k++){x.fillStyle='rgba(255,170,130,'+(.2-k*.03)+')';x.beginPath();x.arc(X+14+k*34,1024-H-20-k*18,24+k*14,0,7);x.fill();}}
    x.fillStyle='#0c0e17';for(const[X,Wd,H]of[[80,620,470],[640,760,620],[1360,610,500]])x.fillRect(X,1024-H,Wd,H);for(let i=0;i<8;i++){x.beginPath();x.moveTo(640+i*95,404);x.lineTo(640+i*95,350);x.lineTo(735+i*95,404);x.fill();}
    for(let j=0;j<30;j++)for(let i=0;i<92;i++){const X=100+i*20,Y=430+j*19,top=X<640||X>1400?560:430;if(Y<top+12||j%5===4||i%11===10)continue;x.fillStyle=(i*7+j*13)%17<3?'#5a3a20':'#e09a4a';x.fillRect(X,Y,12,9);}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=mesh(new THREE.PlaneGeometry(64,32),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false}),82,14,0);m.rotation.y=W;m.userData.keep=1;m.name='factory';}
  {const k=new Kit();for(const s of[-1,1]){k.box(DARK,2.4,9,2.4,0x2b303c,GATE,4.5,s*8.4);k.box(DARK,1.2,6,16,0x232833,GATE+.4,3,s*17.4);k.box(DARK,.8,2.6,34,0x232833,44,1.3,s*13.2,0,E);for(let i=0;i<9;i++)k.box(DARK,.2,1.4,.2,0x20252f,GATE-30+i*3.6,3.2,s*13.2);}k.box(DARK,2,2,15,0x2b303c,GATE,8,0);k.box(METAL,.2,.16,14.4,0xc98a30,GATE-1.05,6.95,0);k.build(scene);
    // through the gate: a bright hall, rows of sleepers at the benches, and bears going by overhead on hooks
    {const c=document.createElement('canvas');c.width=1536;c.height=720;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,720);g.addColorStop(0,'#5a3a22');g.addColorStop(.5,'#e0a25c');g.addColorStop(1,'#8a5a34');x.fillStyle=g;x.fillRect(0,0,1536,720);
      for(const X of[256,768,1280]){const q=x.createRadialGradient(X,150,5,X,150,300);q.addColorStop(0,'rgba(255,240,205,.95)');q.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=q;x.fillRect(X-300,0,600,520);}
      const bear=(X,Y,S)=>{x.beginPath();x.arc(X,Y,S*.42,0,7);x.arc(X-S*.32,Y-S*.34,S*.17,0,7);x.arc(X+S*.32,Y-S*.34,S*.17,0,7);x.fill();x.beginPath();x.ellipse(X,Y+S*.75,S*.42,S*.5,0,0,7);x.fill();for(const m of[-1,1]){x.beginPath();x.ellipse(X+m*S*.48,Y+S*.7,S*.14,S*.36,m*.4,0,7);x.ellipse(X+m*S*.24,Y+S*1.3,S*.17,S*.24,0,0,7);x.fill();}};
      for(const[Y,S,C]of[[96,46,'#7a4c2a'],[150,66,'#3a2316']]){x.fillStyle=C;x.fillRect(0,Y-S*1.3,1536,S*.16);for(let X=S;X<1536;X+=S*2.3){x.fillRect(X-2,Y-S*1.3,4,S);bear(X,Y,S);}}
      for(const[Y,S,C]of[[420,54,'#6e4526'],[520,84,'#2c1a12']]){x.fillStyle=C;for(let X=S;X<1536;X+=S*2.1){x.beginPath();x.arc(X,Y,S*.4,0,7);x.fill();x.beginPath();x.moveTo(X-S*.36,Y-S*.16);x.lineTo(X+S*.1,Y-S*1.05);x.lineTo(X+S*.36,Y-S*.16);x.fill();x.fillRect(X-S*.42,Y+S*.3,S*.84,S*1.2);x.fillRect(X,Y+S*.62,S*.95,S*.17);}x.fillRect(0,Y+S*1.1,1536,S*.9);}
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=mesh(new THREE.PlaneGeometry(14.4,6.75),new THREE.MeshBasicMaterial({map:t,color:0xdddddd,fog:false}),GATE+2.6,3.4,0);m.rotation.y=W;m.userData.keep=1;}bx(.1,.14,14.4,cyanN,GATE-1.1,9.05,0);const q=notice(6,6.2);q.position.set(-83,3.4,-12.4);scene.add(q);const p=notice(6,9);p.position.set(GATE-1.2,8.05,0);p.rotation.y=W;p.scale.y=.62;scene.add(p);}
  /* ---- the ones who walk in ---- */
  const WN=26,who=Array.from({length:WN},(_,i)=>({kind:i%2,n:i>>1,s:i%4<2?-1:1,row:(i>>2),z:3.4+(i%3)*1.2+r()*.5,ph:r()*6,k:.9+r()*.2}));let crowd=null;
  const A=new THREE.Matrix4(),Q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s1=new THREE.Vector3();
  function walkers(t){if(!crowd)return;for(const w of who){const x=30+((w.row*4.7+w.ph*.3+t*1.15)%31);A.compose(v.set(x,0,w.s*w.z),Q.setFromEuler(e.set(0,E+Math.sin(t*1.7+w.ph)*.06,Math.sin(t*1.7+w.ph)*.05)),s1.setScalar(w.k));crowd.set(w.kind,w.n,A,Math.sin(t*3.2+w.ph));}crowd.done();}
  const PJ=[0xcfd4de,0xb9cdf2,0xf2c4cf,0xbfe3cb,0xf1e2b4,0xd2c4ee],dressCrowd=(R,sh)=>makeCrowd(R,scene,['rabbit','beagle'].map((name,k)=>({name,n:WN/2,tint:Array.from({length:WN/2},(_,i)=>PJ[(i*5+k)%6])})),sh).then(c=>{crowd=c;}).catch(e=>console.warn('sleepwalkers:',e));
  /* ---- Fox's car, the bear at the wheel, and what is tied to the roof ---- */
  const tk=new THREE.Group();scene.add(tk);const plain=new THREE.Group();tk.add(plain);bx(4.8,1,1.8,mat(0x4a4c53),0,.8,0,plain);bx(3,.6,1.5,glass,-.4,1.55,0,plain);
  const drv=new THREE.Group();drv.position.set(.27,1.08,-.36);tk.add(drv);
  const load=new THREE.Group();tk.add(load);[[-.9,0,.3],[-.2,0,-.3],[.45,0,.28],[-.5,.62,0]].forEach(([x,y,z],i)=>{const m=new THREE.Mesh(BG,DARK);m.scale.setScalar(.6);m.position.set(x,2.12+y,z);m.rotation.y=i*.4-.5;m.castShadow=true;load.add(m);});
  const hazM=new THREE.MeshBasicMaterial({color:0x3a2408,toneMapped:false});for(const x of[-2.5,2.42])for(const s of[-1,1])bx(.06,.08,.13,hazM,x,.72,s*.84,tk);
  const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.45,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();let car=null;
  const dressCar=(R,sh)=>Promise.all([makeWagon(R,sh,doorSign(),-.36),makeDriver(R,sh,glowT)]).then(([c,d])=>{tk.remove(plain);tk.add(c.root);d.scale.multiplyScalar(.84);drv.add(d);car=c;}).catch(e=>console.warn('wagon:',e));
  // the holler: a ring along the ground as far as houses can hear, and three out of his mouth
  const ringM=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),ring=mesh(new THREE.RingGeometry(.93,1,56),ringM,0,.06,0);ring.rotation.x=-E;ring.userData.keep=1;ring.visible=false;
  const puff=[0,1,2].map(()=>{const q=mesh(new THREE.TorusGeometry(.3,.02,6,24),ringM.clone(),0,0,0);q.userData.keep=1;q.visible=false;return q;});
  const back=mesh(new THREE.CylinderGeometry(.9,.9,7,20,1,true),new THREE.MeshBasicMaterial({color:0x40ff9a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0,3.5,0);back.userData.keep=1;
  const warm=new THREE.Color(0xffc878),cold=new THREE.Color(PANE),cc=new THREE.Color();
  return{houses,drops,wedges,pile,pm,ring,ringM,puff,tk,
    dressCrowd:(R,sh)=>{dressCrowd(R,sh);dressCar(R,sh);},
    animate(t,o){const V=o.v;if(!V)return;const f=o.fox;if(camera.position.x>-6)walkers(t);
      const at=V.sc?V.tx:f.x,L=LAMPS.map((l,i)=>[Math.abs(l[0]-at),i]).sort((a,b)=>a[0]-b[0]);for(let j=0;j<2;j++){const l=LAMPS[L[j][1]],q=lamps[j];if(Math.abs(q.position.x-l[0])>14)q.position.x=l[0];q.position.x+=(l[0]-q.position.x)*.06;q.position.z=l[1]-Math.sign(l[1])*1.3;q.position.y=4.6;}
      // the car sits on the road or the ramp by its two axles
      const x=V.tx,a=rampY(x+1.54),b=rampY(x-1.56);tk.position.set(x,(a+b)/2+(V.moving?Math.sin(t*34)*.006:0),V.tz);tk.rotation.z=Math.atan2(a-b,3.1)+V.tilt;drv.rotation.y=V.look;
      if(car){car.lights(true);car.roll(V.gone);car.lid.rotation.z=-1.6*V.lid;}hazM.color.setHex(Math.sin(t*7.5)>0?0xffa020:0x3a2408);load.visible=!V.rolled;
      booms.forEach((g,i)=>{const d=x-FENCE[i];V.boom[i]+=((V.sc&&d>-9&&d<5?1:0)-V.boom[i])*.08;g.rotation.x=-1.35*V.boom[i];});
      for(const h of houses){h.on+=((h.lit>0?1:0)-h.on)*.2;h.wm.color.copy(cc.copy(cold).lerp(warm,h.on*(.92+.08*Math.sin(t*9+h.i))));h.up.color.copy(cc.copy(cold).lerp(warm,h.on*.6));}
      for(const d of drops){const up=d.t<0,near=Math.abs(d.x-at)<34;d.waves.forEach((q,i)=>{q.visible=up&&near;if(!q.visible)return;const k=(t*.5+i/3)%1;q.material.opacity=.42*Math.sin(k*N);if(d.in){q.position.set(d.H.x-d.s*1.9,1.75,d.s*(12.8-k*1.7));q.scale.setScalar(1+k*1.3);}else{q.position.set(d.sx,.5+k*2,d.sz);q.scale.setScalar(.8+k*.7);}});if(d.gift&&up){d.gift.visible=true;d.gift.position.set(d.sx,.64,d.sz);d.gift.rotation.set(0,.2,0);}if(d.eyes)d.eyes.visible=d.t<.75;}
      wedges.forEach((w,i)=>{const k=V.wedge[i]?Math.min(1,w.t+=.03):w.t=0;w.g.position.z=w.s*k*2.4;w.g.position.y=Math.sin(k*N)*.8;w.g.rotation.x=w.s*k*1.9;w.g.visible=k<.99;w.c.visible=!V.wedge[i]&&V.stop===2;});
      back.position.set(x-2.9,3.5+Math.max(0,tk.position.y-.1),V.tz);back.material.opacity=V.ready&&!V.sc?.10+.03*Math.sin(t*3):0;back.visible=back.material.opacity>0;
    }};
}

export function play(a){
  const{fox,bears,solids,sfx,toast,chat,say,setObj,win,room,LINES,armL,armR,THREE}=a,{houses,drops,pile,pm}=room;
  Object.assign(LINES,{house:['Who is shouting?','It is four in the morning.','Whose bear is this?','I was at work. I do not work there.','Take it back.','Some of us were walking.'],patrol:['All quiet.','It is very late.','We hold you close.'],boss:['All quiet.']});
  const V={stop:0,step:1,boss:false,sc:null,tx:STOPS[0].car,tz:0,gone:0,tilt:0,look:0,lid:0,moving:false,boom:[0,0,0],wedge:[false,false],ready:false,hid:false,rolled:false};
  const DOWN=new Set();let t=0,hol=9,cool=0,kick=9,pull=-1,k=0,hud='',face=null,told=false,B0=null,ox=0,oy=0,oz=0,late=0,inT=0;
  const boomS=FENCE.map(X=>({x0:X-.2,x1:X+.2,z0:-2.5,z1:2.5,top:2.2})),carS={x0:0,x1:0,z0:0,z1:0,top:2.2},pileS={x0:PILE.x,x1:PILE.x+4.6,z0:-3.3,z1:3.3,top:3.6};
  const has=(s,y)=>{const i=solids.indexOf(s);if(y&&i<0)solids.push(s);if(!y&&i>=0)solids.splice(i,1);};
  const carSolid=()=>{const up=rampY(V.tx)>.1;carS.x0=V.tx-2.5;carS.x1=V.tx+2.5;carS.z0=-1.05;carS.z1=1.05;has(carS,!up);a.resolid();};
  const at=()=>STOPS[V.stop],mine=()=>drops.filter(d=>d.n===V.stop),left=()=>V.stop===2?+!V.rolled:mine().filter(d=>d.t<0).length;
  const hatch=()=>({x:V.tx-3,z:V.tz}),byHatch=()=>(V.stop<2||V.rolled)&&Math.hypot(fox.x-V.tx+3,fox.z-V.tz)<1.9;
  const inside=()=>{ox=V.tx-1.72;oy=rampY(V.tx-1.5)-.3;oz=V.tz;Object.assign(fox,{x:ox,z:oz,y:oy,vx:0,vy:0,vz:0,ry:W,grounded:true,inv:1});};
  function out(){const s=V.rolled?[V.tx-3.4,0]:at().at;Object.assign(fox,{x:s[0],z:s[1],y:0,vx:0,vy:0,vz:0,ry:E,grounded:true,inv:1});V.hid=false;V.lid=1;sfx('land');}
  /* ---- the rides: the car drives, he looks out of the back ---- */
  const RIDE={
    open:{len:17,pos:s=>s<11?-80+s*2.9:-133+15*(1-Math.pow(1-clamp((s-11)/5.4,0,1),2)),say:['ta','tb','tc','td','te']},
    r1:{len:9.5,pos:s=>-118+39*ease(clamp(s/8.8,0,1)),say:['ti','tj']},
    r2:{len:10.5,pos:s=>-79+54*ease(clamp(s/10,0,1)),say:[]},
    roll:{len:8.4,pos:s=>s<1?-25:Math.min(PILE.end,-25+1.55*(s-1)*(s-1))},
    end:{len:13,pos:s=>s<5?PILE.end+1.3*s*s*.5+s*.6:32+20*(1-Math.pow(1-clamp((s-5)/7.4,0,1),2)),say:['to']}};
  const skip=()=>{if(V.sc&&V.sc.t>.3)V.sc.t=Math.max(V.sc.t,RIDE[V.sc.k].len);};
  function ride(kd){V.sc={k:kd,t:0,hit:false};V.hid=kd!=='roll';V.ready=false;V.lid=kd==='roll'?0:1;a.dropAim();a.endChat();sfx('thud',.7);has(carS,false);if(RIDE[kd].say&&RIDE[kd].say.length)chat(...RIDE[kd].say);canSkip(skip);if(NOCUT)V.sc.t=RIDE[kd].len;}
  function arrive(){const kd=V.sc.k;noSkip(skip);V.sc=null;V.moving=false;V.tilt=0;V.look=0;if(kd==='end'){V.sc={k:'end',t:99};win();return;}
    if(kd==='roll'){V.rolled=true;V.tx=PILE.end;carSolid();toast('THE DEPOT IS SHUT');return;}
    if(kd!=='open'){V.stop++;toast('CHECKPOINT');}V.tx=at().car;carSolid();out();a.endChat();chat(...[['tf','tg'],['tk'],['tl','tm','tn']][V.stop]);}
  // the crash: every box goes its own way
  const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),one=new THREE.Vector3(1,1,1);
  function setPile(){for(const b of pile)Object.assign(b,{x:b.x0,y:b.y0,z:b.z0,rx:0,ry:b.a0,rz:0,vx:0,vy:0,vz:0,wx:0,wz:0});drawPile();}
  function drawPile(){pile.forEach((b,i)=>pm.setMatrixAt(i,M4.compose(v.set(b.x,b.y,b.z),Q.setFromEuler(e.set(b.rx,b.ry,b.rz)),one)));pm.instanceMatrix.needsUpdate=true;}
  function burst(){sfx('boom');sfx('clang',.7);a.fx({shake:.9,kick:.8});a.sparks(PILE.x,1,0,26);has(pileS,false);a.resolid();for(const b of pile){const s=Math.sign(b.z0)||(Math.random()<.5?-1:1),q=.5+Math.random();b.vx=(3+Math.random()*6)*q;b.vy=(3.5+Math.random()*6)*q;b.vz=s*(3+Math.random()*4.2)*q+b.z0*.9;b.wx=(Math.random()-.5)*11;b.wz=(Math.random()-.5)*11;b.fly=true;}
    for(let i=0;i<7;i++)a.fluff(PILE.x+Math.random()*5,1+Math.random()*2.4,(Math.random()-.5)*6);for(const g of bears)if(STOP_OF[g.i]===2&&Math.abs(g.x-PILE.x)<16){a.release(g);a.knock(g);}toast('');}
  function updPile(dt){let any=false;for(const b of pile){if(!b.fly)continue;any=true;b.vy-=20*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.rx+=b.wx*dt;b.rz+=b.wz*dt;if(Math.abs(b.z)>11.4){b.z=Math.sign(b.z)*11.4;b.vz*=-.4;}if(b.x>26){b.x=26;b.vx*=-.4;}
      if(b.y<.5){b.y=.5;if(b.vy<-2.4){if(b.vy<-7&&Math.random()<.3){a.fluff(b.x,.7,b.z);}b.vy*=-.34;b.vx*=.6;b.vz*=.6;b.wx*=.5;b.wz*=.5;}else{b.fly=false;b.rx=Math.round(b.rx/E)*E;b.rz=Math.round(b.rz/E)*E;if(Math.abs(b.z)<2.1)b.z=(b.z<0?-1:1)*(2.2+Math.random()*2.4);}}}if(any)drawPile();}
  /* ---- the deliveries ---- */
  function wreck(d,by){if(d.t>=0)return;d.t=0;d.by=by;d.pop=false;const L=left();if(!by){sfx('smack');sfx('pop',.7);a.noise(d.sx,d.sz-d.s,6,false);}if(!L)late=by?2.3:1;}
  function updDrops(dt){for(const h of houses)h.lit=Math.max(0,h.lit-dt);for(const d of drops){if(d.t<0||d.t>4)continue;const b=d.t;d.t+=dt;const T_=d.by?1.15:0,s=d.t-T_,q=d.by?d.toy:d.gift;if(d.by){d.H.lit=9;if(b<.35&&d.t>=.35)say({x:d.x,z:d.s*11.4,state:'walk'},'house',2.6);if(b<T_&&d.t>=T_){sfx('throw');sfx('creak',.3);}}
      if(s<0)continue;const x0=d.by?d.H.x-d.s*1.9:d.sx,z0=d.by?d.s*12.4:d.sz,y0=d.by?1.7:.64,L=.85;if(s<L){q.visible=true;q.position.set(x0+(d.by?1:.6)*s,y0+4.4*s-7*s*s+(d.by?.6*s:0),z0-d.s*(d.by?5.4:4)*s);q.rotation.set(s*9*-d.s,s*3,s*4);}else if(!d.pop){d.pop=true;q.visible=false;a.fluff(q.position.x,.6,q.position.z);a.fluff(q.position.x,1,q.position.z);sfx('pop');sfx('thud',.4);const n=mine().filter(z=>z.t>=0).length;toast(n===mine().length?'ALL WRECKED':n+' OF '+mine().length+' WRECKED');}}}
  const stepAt=()=>mine().find(d=>!d.in&&d.t<0&&Math.hypot(fox.x-d.sx,fox.z-d.sz)<1.9),wedgeAt=()=>V.stop===2&&!V.rolled?WEDGE.findIndex((w,i)=>!V.wedge[i]&&Math.hypot(fox.x-w.x,fox.z-w.z)<1.5):-1;
  const busy=()=>!!V.sc,hot=g=>['alert','chase','hug'].includes(g.state);
  setPile();
  return{V,B:{},wing:true,why:()=>'He got you. Back to '+(V.stop===2&&!V.rolled?'the ramp':'the truck'),stops:STOPS,drops,ride,skip,
    hero(m){face=rykerFace(m);face.muffs.visible=true;face.look(1);m.mat.envMapIntensity=.5;},
    dorm:g=>STOP_OF[g.i]!==V.stop||!!V.sc&&V.sc.k!=='roll',
    inBooth:()=>V.hid||busy(),frozen:busy,hidden:()=>V.hid&&!busy(),speed:()=>V.hid?0:1,targets:()=>[],bounce(){},blast(){},bar:()=>pull>=0?k:-1,
    bonus:()=>['Hollered 4 guards over',Math.min(4,DOWN.size),4],
    reset(keep){noSkip(skip);V.sc=null;V.hid=false;V.moving=false;V.tilt=V.look=0;pull=-1;hol=kick=9;cool=0;hud='';late=0;
      if(!keep){Object.assign(V,{stop:0,wedge:[false,false],rolled:false,gone:0});DOWN.clear();told=false;for(const d of drops)d.t=-1;setPile();has(pileS,true);t=0;}
      if(V.stop===2&&!V.rolled)V.wedge=[...V.wedge];for(const d of drops){d.toy.visible=false;if(d.gift)d.gift.visible=d.t<0;if(d.t>=0)d.t=9;}for(const s of boomS)has(s,true);
      V.tx=V.rolled?PILE.end:at().car;V.ready=!left();carSolid();if(!keep)ride('open');else out();},
    holler(){if(busy()||V.hid||cool>0||fox.inv>1.2)return;cool=1.15;hol=0;sfx('holler');a.fx({shake:.18});let hit=0;
      for(const g of bears){if(STOP_OF[g.i]!==V.stop||g.state==='ko'||hot(g)||Math.hypot(g.x-fox.x,g.z-fox.z)>EAR||a.segHit(g.x,g.z,fox.x,fox.z))continue;a.knock(g);DOWN.add(g.i);hit++;}
      a.noise(fox.x,fox.z,FAR,false);for(const h of houses)if(Math.hypot(h.x-fox.x,h.s*12-fox.z)<HEAR)h.lit=Math.max(h.lit,3.4);for(const d of mine())if(d.in&&d.t<0&&Math.hypot(d.x-fox.x,d.s*12-fox.z)<HEAR)wreck(d,true);},
    update(dt){t+=dt;cool-=dt;hol+=dt;kick+=dt;updDrops(dt);updPile(dt);
      if(V.sc){const s=V.sc;if(s.t>90){inside();return;}s.t+=dt;const R=RIDE[s.k],x0=V.tx,x=R.pos(s.t);V.tx=x;const d=x-x0;V.moving=Math.abs(d)>.001;if(dt>0)motor(Math.min(1,Math.abs(d)/dt/8),s.k==='roll'?0:1);if(Math.abs(d)<2)V.gone+=d;
        if(s.k==='roll'){fox.vx=fox.vz=0;fox.inv=1;if(!s.hit&&(x>PILE.x-2.5||s.t>=R.len)){s.hit=true;burst();}if(s.hit)V.tilt=.05*Math.sin(s.t*22)*Math.exp(-(s.t-5)*2.4);if(s.t<1.05&&s.t+dt>=1.05)sfx('creak');}
        else inside();if(s.t>=R.len){if(s.k==='roll'&&!s.hit)burst();arrive();}return;}
      if(late>0&&(late-=dt)<=0)V.ready=!left();if(V.rolled)V.ready=true;
      V.lid+=((V.ready||byHatch()?1:.12)-V.lid)*Math.min(1,dt*5);if(V.stop===2&&!V.rolled)V.lid=0;
      if(V.hid){inT+=dt;inside();}
      if(!told&&V.stop===0&&!a.chatNow()&&bears[0].state!=='ko'&&Math.hypot(fox.x-bears[0].x,fox.z-bears[0].z)<17&&t>2){told=true;chat('th');}
      if(pull>=0){if(wedgeAt()===pull){k+=dt/1.1;if(k>=1){V.wedge[pull]=true;pull=-1;kick=0;sfx('clang');a.noise(fox.x,fox.z,9,false);a.sparks(WEDGE[0].x,1,fox.z*.6,10);if(V.wedge[0]&&V.wedge[1])ride('roll');else toast('ONE WEDGE LEFT');}}else pull=-1;}
      const n=mine().length,h=V.stop===2?(V.rolled?'':'WEDGES '+(+V.wedge[0]+ +V.wedge[1])+' OF 2'):'WRECKED '+(n-left())+' OF '+n;if(h!==hud)a.hud(hud=h);},
    use(){if(V.hid){if(inT>.4)out();return;}const d=stepAt();if(d){kick=0;fox.ry=d.s<0?N:0;wreck(d,false);return;}const w=wedgeAt();if(w>=0){if(pull<0){pull=w;k=0;sfx('fuse');}return;}
      if(byHatch()){if(V.ready)ride(['r1','r2','end'][V.stop]);else{V.hid=true;inT=0;V.lid=0;sfx('thud',.6);inside();}}},
    prompt(){if(busy())return['',false];if(V.hid)return['USE: get out',true];if(stepAt())return['USE: kick it',true];if(wedgeAt()>=0&&pull<0)return['USE: pull the wedge',true];if(byHatch())return[V.ready?'USE: get in, let him drive':'USE: hide in the truck',true];return['',false];},
    objective(common){if(busy()){setObj('ride','','');return;}if(V.hid){setObj('hid','They can\u2019t see you in here','');return;}if(common())return;
      if(V.ready){setObj('back'+V.stop,'Get back in the truck','He is waiting for you. He doesn\u2019t know it');return;}
      if(V.stop===2){const n=2-V.wedge[0]-V.wedge[1];setObj('w'+n,n===2?'Let the truck roll':'One wedge left','One on each side of the ramp');return;}
      const o=mine().filter(d=>d.t<0),st=o.filter(d=>!d.in).length,i=o.length-st;setObj('d'+V.stop+st+i,'Wreck the deliveries',[st?st+' on the step: kick '+(st>1?'them':'it'):'',i?i+' indoors: holler outside':''].filter(Boolean).join('. '));},
    // where the camera stands during a ride
    shot(p,l){if(!V.sc)return 0;const s=V.sc.t,x=V.tx,y=rampY(x),kd=V.sc.k,rear=()=>{p.set(x-5.2,1.2+y,1.3);l.set(x-1.4,1.12+y,0);},front=()=>{p.set(x+4.5,1.5+y,-1.5);l.set(x+.3,1.3+y,-.25);},side=(z=5)=>{p.set(x-1,1.5+y,z);l.set(x+.2,1.05+y,0);};
      if(kd==='open')s<4.4?rear():s<7.2?front():s<8.9?rear():s<11?front():(p.set(-108.5,2.6,4.6),l.set(x,1,0));
      else if(kd==='r1')s<3?(p.set(-106,1.5,3.4),l.set(x,1,0)):s<6.4?rear():(p.set(-69.5,2.4,4.4),l.set(x,1,0));
      else if(kd==='r2')s<4.4?side():s<5.6?front():(p.set(-19,2.8,8.2),l.set(x,y+1,0));
      else if(kd==='roll')s<1.3?(p.set(-20.4,2.4,4.2),l.set(-23.6,1.7,0)):s<3.6?(p.set(-13,3,8.4),l.set(x,1.3+y,0)):(p.set(-4.5,3.3,10.4),l.set(Math.max(-3,Math.min(x+1.5,3)),1.3,0));
      else s<5?(s<2.6?front():rear()):(p.set(31+Math.min(8,(s-5)*.8),2.5,-2.6),l.set(60,3,.5));return 1;},
    animate(dt,time){
      if(V.sc&&V.sc.k!=='roll'||V.hid){const b=fox.body;b.rotation.set(.28,0,0);fox.head.rotation.set(-.2,Math.sin(time*.8)*.35,0);armL.rotation.set(-1.1,0,.12);armR.rotation.set(-1.1,0,-.12);}
      if(hol<.75){const q=hol<.1?hol/.1:Math.max(0,1-(hol-.42)/.33),z=Math.min(1,q);fox.body.rotation.x+=.16*z;fox.head.rotation.x-=.5*z;armL.rotation.set(-2.05*z+armL.rotation.x*(1-z),0,-.42*z);armR.rotation.set(-2.05*z+armR.rotation.x*(1-z),0,.42*z);}
      if(kick<.4){const q=Math.sin(kick/.4*N);fox.body.rotation.x-=.28*q;}
      const R=room.ring,on=hol<.9;R.visible=on;if(on){if(hol<dt*1.5)R.position.set(fox.x,.07,fox.z);const q=1-Math.pow(1-hol/.9,2.4);R.scale.setScalar(.6+q*HEAR);room.ringM.opacity=.5*(1-hol/.9);}
      room.puff.forEach((m,i)=>{const s=hol-i*.1;m.visible=s>0&&s<.5;if(!m.visible)return;const f=[Math.sin(fox.ry),Math.cos(fox.ry)];m.position.set(fox.x+f[0]*(.5+s*4),fox.y+1.55,fox.z+f[1]*(.5+s*4));m.rotation.y=fox.ry;m.scale.setScalar(.5+s*3);m.material.opacity=.7*(1-s*2);});
      if(face)face.look(time%3.4<.12?0:1);for(const g of bears)if(STOP_OF[g.i]!==V.stop)g.root.visible=g.sh.visible=false;}
  };
}
