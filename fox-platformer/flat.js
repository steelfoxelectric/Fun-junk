// Quiet Night, the building: Fox's flat, his balcony and Ryker's, the hallway with a bear outside every door, the fire escape, and the car in the street below.
// y = 0 is the top floor; the street is at y = STREET. x runs along the building, +z is the front, the fire escape is on the end wall at x = END.
// Rooms are walls you can only see from inside, so the camera can stand outside one and still look in.
import * as THREE from 'three';
import {Kit,PAINT,METAL,DARK,parkedCars} from './props.js';
import {posters,notice,bigBear,banner,clock13} from './signs.js';
import {makeMouse} from './mouse.js';
import {makeWagon,doorSign} from './things.js';
import {makeRyker,GRIP_AT} from './ryker.js';
import {neonEnv} from './cast.js';
import {makeBedroom,roomMats,wallpaper,rb} from './bedroom.js';
import {makeRykerRoom,makeBalconies} from './ryroom.js';
import {scrawl,cross} from './scrawl.js';
import {makeHall,makeEscape,makeKerb,asphalt} from './hall.js';
import {N,E,cl,ease,mix} from './nightkit.js';
export const STREET=-12,END=44,CARP={x:48.6,z:-26},HALL={x0:1,x1:END,z0:-9.6,z1:-6.2};
export const FIRE={x:5.4,z:-5.45},BED={x:1.05,z:-4.75},STAND={x:.62,z:-3.45};
// the bears in the hall: where, which wall (1: far side), and the boxes to hide behind
// the first looks from side to side. The second never looks away: push the cart. The third sits in the way out: the empty box goes over him
// o: where in his round he starts, amp: how far he turns, L and half: how far and how wide his light goes, rate: how hard it hits
const SITS=[{x:20.5,z:-9.18,ry:0,o:.6,amp:1.3,L:5,half:.3,rate:1},{x:35.6,z:-7.9,ry:-E,o:0,amp:0,L:9.2,half:.32,rate:2},{x:43.1,z:-7.9,ry:-E,o:3,amp:.75,L:7,half:.3,rate:2.4}],HIDE=[[18,-1],[23.1,-1],[38.3,-1],[41,1]];
export const CART={from:27,to:32.8},EMPTY=[37.5,-6.78];
const ROUND=7.2;
export function makeFlat(renderer,scene,K,X){
  const g=new THREE.Group();g.name='flat';scene.add(g);const{mesh,bx,tex,word,face,std,lit,flare,pool,rnd}=K,solids=[],ramps=[];
  const solid=(x0,x1,z0,z1,top,y0=top-9,o)=>{const s={x0,x1,z0,z1,top,y0,...o};solids.push(s);return s;};
  const WOOD=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62}),SOFT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}),k=new Kit();
  const grain=(c,n=700)=>tex(512,512,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,240,220'},${rnd()*.06})`;x.fillRect(rnd()*w,rnd()*h,20+rnd()*120,1+rnd()*2);}for(let i=0;i<8;i++){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,i*64,w,2);x.fillRect((i*197)%512,i*64,2,64);}},true);
  const paper=(a,b,c)=>tex(256,512,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=b;for(let i=0;i<8;i++)x.fillRect(i*32,0,12,h*.68);x.fillStyle=c;x.fillRect(0,h*.68,w,h*.32);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,h*.68,w,5);x.fillRect(0,h*.94,w,3);for(let i=0;i<4;i++)x.fillRect(i*64,h*.68,3,h*.3);const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(0,0,0,.35)');q.addColorStop(.4,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,w,h);},true);
  // a wall seen from inside only. axis x or z, from a to b, with gaps [from, to, height]
  const wall=(axis,at,a,b,h,ry,m,gaps=[])=>{const P=(u,v,y0,y1)=>{if(v-u<.01||y1-y0<.01)return;const q=new THREE.PlaneGeometry(v-u,y1-y0),t=q.attributes.uv;for(let i=0;i<4;i++)t.setXY(i,(u+t.getX(i)*(v-u))/2.4,(y0+t.getY(i)*(y1-y0))/h);const o=mesh(q,m,axis==='x'?(u+v)/2:at,(y0+y1)/2,axis==='x'?at:(u+v)/2,g);o.rotation.y=ry;};let u=a;for(const[p,q,t]of gaps){P(u,p,0,h);P(p,q,t,h);u=q;}P(u,b,0,h);};
  const floor=(x0,x1,z0,z1,m,y=0,rep=3)=>{const q=new THREE.PlaneGeometry(x1-x0,z1-z0).rotateX(-E),t=q.attributes.uv;for(let i=0;i<4;i++)t.setXY(i,t.getX(i)*(x1-x0)/rep,t.getY(i)*(z1-z0)/rep);return mesh(q,m,(x0+x1)/2,y,(z0+z1)/2,g);},ceil=(x0,x1,z0,z1,y,c)=>mesh(new THREE.PlaneGeometry(x1-x0,z1-z0).rotateX(E),std(c),(x0+x1)/2,y,(z0+z1)/2,g);
  const wood=std(0xffffff,{map:grain('#6b4a36'),roughness:.42,envMap:neonEnv(renderer),envMapIntensity:.35}),foxW=wallpaper(K),rykW=wallpaper(K,['#6a302e','#763834','#612a2a','232,184,140','226,166,122','214,150,110']),halW=wallpaper(K,['#6a583c','#746145','#5e4d34','240,214,150','236,206,140','222,190,126']);
  const frame=(x,z,w,h,axis,c=0x2c2230)=>{const A=axis==='x';for(const s of[-1,1])k.box(WOOD,A?.12:.3,h,A?.3:.12,c,x+(A?s*(w/2+.06):0),h/2,z+(A?0:s*(w/2+.06)));k.box(WOOD,A?w+.24:.3,.12,A?.3:w+.24,c,x,h+.06,z);};
  /* ---- Fox's flat: x 0 to 8, z -6 to 0 ---- */
  {const q=new THREE.PlaneGeometry(8,6).rotateX(-E),t=q.attributes.uv;for(let i=0;i<4;i++)t.setXY(i,(1-t.getY(i))*6/1.05,t.getX(i)*8/1.7);mesh(q,roomMats(renderer,K).floor,4,0,-3,g);}ceil(0,8,-6,0,3.2,0x1c2233);wall('z',0,-6,0,3.2,E,foxW);wall('z',8,-6,0,3.2,-E,foxW);wall('x',-6,0,8,3.2,0,foxW);wall('x',0,0,8,3.2,N,foxW,[[3,5,2.4]]);frame(4,0,2,2.4,'x',0x4a3c50);
  const inA=new THREE.Group(),inB=new THREE.Group(),inC=new THREE.Group(),inD=new THREE.Group();g.add(inA,inB,inC,inD);const room=makeBedroom(renderer,inA,K,{BED,FIRE,STAND,solid});
  // boxes he never unpacked
  {const t=tex(512,384,(x,w,h)=>{x.fillStyle='#a57f50';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=6){x.fillStyle=`rgba(${i%12?'60,36,14':'255,226,170'},.07)`;x.fillRect(i,0,3,h);}for(let i=0;i<500;i++){x.fillStyle=`rgba(${rnd()<.6?'70,42,18':'240,210,160'},${rnd()*.12})`;x.fillRect(rnd()*w,rnd()*h,4+rnd()*26,1+rnd()*2);}
      const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(50,28,10,.5)');q.addColorStop(.08,'rgba(50,28,10,0)');q.addColorStop(.9,'rgba(50,28,10,0)');q.addColorStop(1,'rgba(50,28,10,.55)');x.fillStyle=q;x.fillRect(0,0,w,h);x.fillStyle='rgba(222,196,146,.5)';x.fillRect(214,0,84,h);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(222,0,10,h);x.strokeStyle='rgba(60,34,12,.6)';x.lineWidth=2;x.strokeRect(1,1,w-2,h-2);x.fillStyle='#2f1c0c';x.beginPath();x.ellipse(60,60,26,11,0,0,7);x.fill();
      x.save();x.translate(256,196);x.rotate(-.03);word(x,'LOUD STUFF',0,-6,'900 74px "Arial Narrow",sans-serif','#2a1a0e',430);x.fillStyle='#2a1a0e';x.fillRect(-196,36,392,5);word(x,'do not open',0,76,'italic 46px serif','#2a1a0e',420);x.restore();}),m=std(0xffffff,{map:t,bumpMap:t,bumpScale:1.5});for(const[x,y,z,r]of[[1,.35,-.8,.1],[1.05,1.02,-.78,-.12],[1.95,.35,-.7,.3]]){const b=bx(.85,.66,.7,m,x,y,z,g);b.rotation.y=r;for(const s of[-1,1]){const l=bx(.43,.012,.72,m,x,y+.337,z,g);l.rotation.set(0,r,s*.035);l.translateX(s*.215);}}solid(.5,1.5,-1.25,-.3,1.35,0);solid(1.5,2.45,-1.15,-.25,.7,0);}
  // his own front door. Something is already waiting on the other side of it
  const door=(x,z,s,n,c=0x4a2f28)=>{k.box(WOOD,1,2.15,.07,c,x,1.075,z+s*.035);k.box(DARK,1.2,.1,.09,0x201620,x,2.2,z+s*.04);for(const q of[-1,1])k.box(DARK,.1,2.2,.09,0x201620,x+q*.55,1.1,z+s*.04);k.box(METAL,.06,.06,.1,0xc8a860,x+.38,1.02,z+s*.1);if(n){const t=mesh(new THREE.PlaneGeometry(.3,.16),lit(0xffffff,.8,{map:tex(128,64,(X)=>{X.fillStyle='#1a1418';X.fillRect(0,0,128,64);word(X,n,64,34,'bold 44px serif','#d8bc78',110);})}),x,1.62,z+s*.08,g);t.rotation.y=s>0?0:N;}};
  door(7.35,-6,1);
  // what he brought from his old job. He never once left quietly
  {const P=[['THE EMBASSY','before',x=>{x.fillStyle='#8fa8c8';x.fillRect(0,0,256,150);x.fillStyle='#e8e0d0';x.fillRect(58,56,140,94);x.fillStyle='#b8ae9a';for(let i=0;i<6;i++)x.fillRect(66+i*23,70,9,80);x.beginPath();x.moveTo(48,58);x.lineTo(128,22);x.lineTo(208,58);x.fill();}],['THE EMBASSY','after',x=>{x.fillStyle='#d88a4a';x.fillRect(0,0,256,150);x.fillStyle='#4a4038';x.fillRect(58,112,44,38);x.fillRect(150,96,30,54);x.fillRect(100,130,60,20);for(const[a,b,r,c]of[[128,70,58,'#5a5048'],[100,52,36,'#6e6258'],[164,48,40,'#4e453e'],[128,92,30,'#ffb040'],[132,96,16,'#fff0b0']]){x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill();}}],['QUIET EXTRACTION','2091',x=>{x.fillStyle='#1c2c4c';x.fillRect(0,0,256,150);for(const[a,b,r,c]of[[176,60,44,'#ff7a28'],[176,60,24,'#ffe09a']]){x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill();}x.fillStyle='#0a1020';x.fillRect(0,118,256,32);x.beginPath();x.moveTo(40,118);x.lineTo(58,74);x.lineTo(76,118);x.fill();x.beginPath();x.arc(58,70,11,0,7);x.fill();}]];
    P.forEach(([a,b,f],i)=>{const X_=2.45+i*.68,y=1.86+(i%2)*.05;for(const[w,h,a,b]of[[.64,.05,0,.235],[.64,.05,0,-.235],[.05,.52,.295,0],[.05,.52,-.295,0]]){const o=mesh(rb(w,h,.04,.014),roomMats(renderer,K).wood1,X_+(i===1?-b*.06:0)+a,y+b+(i===1?a*.06:0),-5.96,g);o.rotation.z=i===1?.06:0;}const m=mesh(new THREE.PlaneGeometry(.55,.45),std(0xffffff,{roughness:.22,envMap:neonEnv(renderer),envMapIntensity:.25,map:tex(256,206,(x,w,h)=>{f(x);x.fillStyle='#e9e2d2';x.fillRect(0,150,w,56);word(x,a,128,170,'bold 22px sans-serif','#2a2622',240);word(x,b,128,193,'italic 18px serif','#5a5248',200);})}),X_,y,-5.945,g);m.rotation.z=i===1?.06:0;});
    X.curtain(g,2.98,-.1,.72,2.42,0x44587c,1);X.curtain(g,5.02,-.1,.72,2.42,0x44587c,-1);const ryC=[X.curtain(g,9.58,-.1,.44,2.42,0x3a1512,1),X.curtain(g,11.62,-.1,.44,2.42,0x3a1512,-1)];g.userData.ryC=ryC;
    }
  /* ---- the balconies ---- */
  makeBalconies(renderer,g,K,{solid});
  // between them: a drop of three floors
  /* ---- Ryker's: x 8.5 to 16.5 ---- */
  ceil(8.5,16.5,-6,0,3.2,0x241a20);wall('z',8.5,-6,0,3.2,E,rykW);wall('z',16.5,-6,0,3.2,-E,rykW);wall('x',-6,8.5,16.5,3.2,0,rykW,[[14,15,2.15]]);wall('x',0,8.5,16.5,3.2,N,rykW,[[9.6,11.6,2.4]]);frame(10.6,0,2,2.4,'x',0x5a4046);{const q=new THREE.PlaneGeometry(8,6).rotateX(-E),t=q.attributes.uv;for(let i=0;i<4;i++)t.setXY(i,(1-t.getY(i))*6/1.05+.3,t.getX(i)*8/1.7);mesh(q,roomMats(renderer,K).floor,12.5,.001,-3,g);}
  const DR={x:11,z:-3.55};solid(DR.x-1,DR.x+1,DR.z-1.05,DR.z+.55,1.1,0);const ryk=makeRykerRoom(renderer,inB,K,{DR,solid});
  g.add(posters([[7,8.52,1.75,-2.4,E,1.25],[2,12.12,1.84,-5.975,0,1.0],[3,12.92,1.84,-5.975,0,1.0]],.16));
  // two of theirs right behind him, where the opening looks. He has crossed out every one they gave him
  cross(g,8.526,1.75,-2.4,E,1.25,3);cross(g,12.12,1.84,-5.969,0,1.0,5);cross(g,12.92,1.84,-5.969,0,1.0,11);
  // two to find, on the walls the scenes never dwell on. Up only while you are the one walking around in here (night.js)
  const finds=[scrawl(g,'mom',13.55,1.72,-.03,N,.6,.04,{glow:.12}),scrawl(g,'ray',8.53,1.74,-4.6,E,.84,-.06,{glow:.16})];for(const q of finds)q.visible=false;g.userData.finds=finds;
  // the one the night opens on. It hangs from its top edge, so every drum shakes it
  const loud=new THREE.Group();loud.position.set(16.47,2.4,-1.75);loud.rotation.y=-E;loud.add(posters([[1,0,-.55,0,0,1.1]],.2));cross(loud,0,-.55,.006,0,1.1,17);g.add(loud);const poster=(t,h)=>{loud.rotation.set(-.05*h*Math.abs(Math.sin(t*41)),-E,.022*h*Math.sin(t*57));};
  // the end of the wall between the two flats, for when the camera is out front and the front is off: two sheets of plaster, two studs, and whatever keeps the noise out, which it does not
  {const b=(m,w,h,x,y,z=-.06,d=.1)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,g),pl=std(0xe2d9cc,{roughness:.95}),wd=std(0xffffff,{map:grain('#c49a68'),roughness:.85}),wool=std(0xffffff,{roughness:1,map:K.tex(128,1024,(x,w,h)=>{x.fillStyle='#c98a86';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const q=Math.random();x.strokeStyle=q<.5?'rgba(120,60,66,.25)':'rgba(255,214,204,.28)';x.lineWidth=1+q*3;const X=Math.random()*w,Y=Math.random()*h;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+20*(q-.5),Y+14,X+34*(Math.random()-.5),Y+10+22*Math.random());x.stroke();}})});
    for(const x of[8.022,8.478])b(pl,.045,3.2,x,1.6);for(const x of[8.09,8.41])b(wd,.09,3.2,x,1.6,-.065);b(wool,.24,1.36,8.25,.68,-.085);b(wool,.24,1.52,8.25,2.44,-.085);for(const y of[.05,.72,2.3,3.15])b(wd,.24,.09,8.25,y,-.07);
    // somebody lives in it: a gap in the wool with a floor, a ceiling and a back
    for(const y of[1.335,1.705])b(wd,.24,.05,8.25,y,-.135,.24);b(wool,.24,.36,8.25,1.52,-.27);for(const x of[8.128,8.372])b(wd,.012,.36,x,1.52,-.15,.22);}
  const mouse=makeMouse(g,K,8.25,1.36,-.03);
  /* ---- the hallway ---- */
  const H=HALL;ceil(H.x0,H.x1,H.z0,H.z1,3,0x2a2420);wall('x',H.z0,H.x0,H.x1,3,0,halW);wall('x',H.z1,H.x0,H.x1,3,N,halW,[[14,15,2.15]]);wall('z',H.x0,H.z0,H.z1,3,E,halW);wall('z',H.x1,H.z0,H.z1,3,-E,halW,[[-8.7,-7.1,2.3]]);
  const stacks=makeHall(renderer,inC,K,{H,HIDE,SITS,solid});
  {const L=[];[[10.7,1,0],[16.9,-1,5],[25.1,1,2],[33.2,-1,4],[42.3,1,7]].forEach(([x,s,i])=>L.push([i,x,1.75,s>0?H.z0+.03:H.z1-.03,s>0?0:N,1.2]));g.add(posters(L,.16));}
  const ex=mesh(new THREE.PlaneGeometry(1.1,.36),lit(0xffffff,1.3,{map:tex(256,84,(x,w,h)=>{x.fillStyle='#06281a';x.fillRect(0,0,w,h);word(x,'FIRE ESCAPE',128,44,'900 34px sans-serif','#7dffb4',230);})}),H.x1-.04,2.65,-7.9,g);ex.rotation.y=-E;
  const bears=[];const wedge=CONE=>{const v=[0,0,0],c=[1,1,1,.9],ix=[],n=20;for(let i=0;i<=n;i++){const a=-CONE.half+2*CONE.half*i/n;v.push(Math.sin(a)*CONE.L,0,Math.cos(a)*CONE.L);c.push(1,1,1,.12);if(i<n)ix.push(0,i+1,i+2);}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));q.setAttribute('color',new THREE.Float32BufferAttribute(c,4));q.setIndex(ix);return q;};
  const cart=stacks.cart,empty=stacks.empty,blocks=[...stacks.map(b=>new THREE.Vector4(b.x0+.05,b.x1-.05,b.z0,b.z1))]; // the last one is the cart: it moves
  cart.to(CART.from);
  SITS.forEach((q,i)=>{const{x,z}=q,c=mesh(wedge(q),K.signalMat('length(vL.xz)',q.L,5.2,7,.62,false,H.z1+.04,[[0,1,4],[1,4,2],[2,3,4]][i].map(j=>blocks[j])),x,.05,z,g);c.renderOrder=3;bears.push({...q,c,home:x,s_:solid(x-.42,x+.42,i?z-.42:H.z0,z+.42,3,0,{rail:1})});});
  // the third bear with the box over him, or not. at: where the two of them are [x, z, turn]
  const boxed=(on,at)=>{const b=bears[2],s=empty.s;b.out=on;b.c.visible=!on;if(!on)at=[b.home,-7.9,0];const[x,z,r]=at;b.x=x;b.z=z;Object.assign(b.s_,on?{x0:x-.5,x1:x+.5,z0:z-.5,z1:z+.5}:{x0:x-.42,x1:x+.42,z0:z-.42,z1:z+.42});if(b.s){b.s.g.position.set(x,.08,z);b.s.g.rotation.y=b.ry+r;b.s.mast(on?0:1);}if(on){empty.g.position.set(x,0,z);empty.g.rotation.set(0,r,0);s.top=s.y0=-9;}else{empty.g.position.set(EMPTY[0],0,EMPTY[1]);empty.g.rotation.set(0,.12,0);empty.glow(0);Object.assign(s,{x0:EMPTY[0]-.5,x1:EMPTY[0]+.5,z0:EMPTY[1]-.5,z1:EMPTY[1]+.5,top:3,y0:0});}};boxed(false);
  /* ---- the outside of the building ---- */
  const T=8.4,wide=(a,b)=>[(a+b)/2,b-a],piece=(a,b,y0,y1)=>{const[c,w]=wide(a,b);return[c,(y0+y1)/2,w,y1-y0];};
  const F=[piece(-26,END,STREET,-.28),piece(-26,3,-.28,2.4),piece(5,9.6,-.28,2.4),piece(11.6,END,-.28,2.4),piece(-26,END,2.4,T)];const wallF=K.front(F,.03,0,'x',g,{cell:[3,4],base:STREET+.1,ground:STREET,bears:.55});
  K.front([piece(-44,.03,STREET,-.1),piece(-44,-8.7,-.1,2.3),piece(-7.1,.03,-.1,2.3),piece(-44,.03,2.3,T)],END+.02,E,'z',g,{cell:[3,4],base:STREET+.1,ground:STREET,bears:.72});
  k.box(DARK,70.6,.5,.7,0x1c2130,9,T,.05);k.box(DARK,.7,.5,44.3,0x1c2130,END+.1,T,-22);
  // the fire escape. Fox is kept in the middle of whichever flight he is on
  const L1=-9.6,L2=-15.6,A=44.75,B=46.05,esc=makeEscape(renderer,inD,K,{wallX:END+.05}),plate=(x0,x1,z0,z1,y)=>{esc.plate(x0,x1,z0,z1,y);solid(x0,x1,z0,z1,y,y-.2);};
  const flight=(X,z0,z1,a,b)=>{ramps.push({x0:X-.6,x1:X+.6,z0,z1,a,b});esc.flight(X,z0,z1,a,b);};
  plate(44.05,46.7,L1,-6.2,0);flight(A,L2,L1,-4,0);plate(44.05,46.7,-17.8,L2,-4);flight(B,L2,L1,-4,-8);plate(44.05,46.7,L1,-7.2,-8);flight(A,L2,L1,-12,-8);esc.done();
  /* ---- the street, and his car under the lamp ---- */
  const road=asphalt(renderer,K);floor(-40,130,-120,50,road,STREET,9);
  k.box(DARK,6.6,.16,46,0x3c4150,47.3,STREET-.02,-22.6);k.box(DARK,72,.16,4,0x3c4150,8,STREET-.02,2.3);solid(-60,160,-140,60,STREET+.06,STREET-9);{const w=lit(0xb8c0d0,.35,{transparent:true,opacity:.5});for(let z=-90;z<30;z+=6)mesh(new THREE.PlaneGeometry(.16,2.6).rotateX(-E),w,56,STREET+.03,z,g);}
  makeKerb(renderer,g,K,{Y:STREET,wallX:END+.05,solid,X});
  // what you see when you look down from the balconies: a street, not just a dark floor
  {const m=lit(0xaeb7cc,.42,{transparent:true,opacity:.62}),y_=lit(0xd8ac48,.5,{transparent:true,opacity:.7}),L=[],Q=[],put=(A,x,z,w,d)=>A.push(new THREE.PlaneGeometry(w,d).rotateX(-E).translate(x,STREET+.025,z)),one=(A,q)=>{const p=[],n=[];for(const a of A){const b=a.toNonIndexed();p.push(...b.attributes.position.array);n.push(...b.attributes.normal.array);}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));mesh(o,q,0,0,0,g);};
    for(let x=-26;x<42;x+=5)if(x<9||x>15)put(Q,x,10.6,2.4,.16);put(L,-9,4.95,38,.12);put(L,29,4.95,26,.12);for(let i=0;i<9;i++)put(L,13,5.3+i*1.32,3.6,.62);one(L,m);one(Q,y_);
    const low=new THREE.Group();low.position.y=STREET;g.add(low);parkedCars(low,[[4.6,6.0,0x7a2f38,1],[20.5,6.0,0x2f6a78,1]],{white:lit(0x39404e),red:lit(0x4a1016),cyan:DARK,pink:DARK});
    k.box(METAL,.12,6,.12,0x3a4258,16.2,STREET+3,4.0);k.box(METAL,.09,.09,1.9,0x3a4258,16.2,STREET+6,4.9);k.box(DARK,.26,.12,.6,0x2a3040,16.2,STREET+5.98,5.8);pool(0xffb468,11,9,15.6,STREET+.04,6.6,g,.5);flare(0xffc080,1.6,16.2,STREET+5.8,5.8,g,.5);}
  K.block([[74,-52,16,24,20],[74,-28,16,17,20],[75,10,18,28,22],[74,35,16,20,20],[74,-78,16,30,22],[20,26,24,18,18],[48,30,22,26,20],[-8,27,26,22,18],[98,-20,20,20,26],[102,-58,20,36,26],[100,14,20,46,24],[53,-78,22,26,18],[28,-62,26,20,30],[122,-70,18,50,18],[128,-30,18,22,18],[150,-52,20,24,20],[160,-14,20,44,20]].map(a=>[...a,0,STREET]),g,{ground:STREET,bears:.5,shops:1});
  {const L=[];L.push([4,END+.05,STREET+1.9,-20.4,E,1.7],[1,END+.05,STREET+1.9,-31.5,E,1.7]);g.add(posters(L,.45));}
  // the street the night opens on. What a quiet city says to itself: one sign on legs by the kerb, one on the wall on the way up, paper on the bricks, and a sheet of it that got loose
  {const a=notice(0,4.4);a.position.set(9.4,STREET+2.75,3.35);a.rotation.y=-E;g.add(a);k.box(DARK,.1,1.8,4.56,0x2a3040,9.47,STREET+2.75,3.35);for(const z of[1.75,4.95])k.box(METAL,.1,3.6,.1,0x3a4258,9.5,STREET+1.8,z);
    const b=notice(0,5.2);b.position.set(6.6,-5.2,.16);g.add(b);k.box(DARK,5.36,2.1,.1,0x2a3040,6.6,-5.2,.1);
    g.add(posters([[0,-1.5,STREET+2.3,.06,0,1.9],[2,4.5,STREET+2.3,.06,0,1.9],[5,7.5,STREET+2.3,.06,0,1.9],[4,13.5,STREET+2.3,.06,0,1.9],[1,19.5,STREET+2.3,.06,0,1.9]],.3));}
  const big=bigBear(13.5,18);big.g.position.set(65.5,STREET+14.5,9.5);big.g.rotation.y=-E;g.add(big.g);k.box(DARK,.3,18.5,14,0x14161c,66,STREET+14.5,9.5);
  [0,1,2].forEach(i=>{const X=16+i*6,b=banner(i,1.9,5.4);b.position.set(X,-6.1,1.3);b.rotation.y=-E;g.add(b);for(const y of[-3.36,-8.84])k.box(METAL,.07,.07,2.3,0x3a4258,X+.05,y,1.15);});
  {const c=clock13(.78);c.position.set(10,-4.15,.3);g.add(c);k.add(DARK,new THREE.CylinderGeometry(.84,.84,.26,40),0x2a3040,10,-4.15,.15,E);}
  {const X=12.6,Z=3.75,Y=STREET+.06,c=0xc8342a,C=(r,R,h,y,m=PAINT,q=c)=>k.add(m,new THREE.CylinderGeometry(r,R,h,20),q,X,Y+y,Z);C(.2,.22,.08,.04);C(.14,.15,.5,.32);C(.19,.19,.06,.58);k.add(PAINT,new THREE.SphereGeometry(.15,20,10,0,7,0,E),c,X,Y+.6,Z);C(.04,.05,.08,.78,METAL,0xc8b070);for(const s of[-1,1])k.add(METAL,new THREE.CylinderGeometry(.07,.07,.12,14),0xc8b070,X,Y+.42,Z+s*.17,E);k.add(METAL,new THREE.CylinderGeometry(.09,.09,.12,14),0xc8b070,X-.17,Y+.4,Z,0,0,E);
    k.box(METAL,.05,1.15,.05,0x8a93a8,X+.1,Y+.57,Z-.55);const p=mesh(new THREE.PlaneGeometry(.72,.3),lit(0xffffff,.8,{map:tex(384,160,(x,w,h)=>{x.fillStyle='#16243a';x.fillRect(0,0,w,h);x.strokeStyle='#dccfb0';x.lineWidth=8;x.strokeRect(8,8,w-16,h-16);word(x,'RESERVED',192,84,'900 78px "Arial Narrow",sans-serif','#dccfb0',330);})}),X+.06,Y+1.2,Z-.55,g);p.rotation.y=-E;k.box(METAL,.03,.34,.76,0x8a93a8,X+.09,Y+1.2,Z-.55);}
  const sheet_=posters([[7,0,0,0,0,.62]],.25);sheet_.material.side=THREE.DoubleSide;sheet_.visible=false;g.add(sheet_);
  const litter=(t,eye)=>{if(eye)big.look(eye);sheet_.visible=t>0&&t<9;if(sheet_.visible){const h=Math.abs(Math.sin(t*1.15));sheet_.position.set(17-2.3*t+.5*Math.sin(t*1.7),STREET+.12+.5*h*h,8.6+.8*Math.sin(t*.8));sheet_.rotation.set(-E+1.5*h*Math.sin(t*2.1),t*.7,.9*h*Math.sin(t*3.3));}};
  // the walls you bump into
  for(const[x0,x1,z0,z1]of[[-.4,0,-6.2,0],[8,8.5,-6.2,0],[16.5,17,-6.2,0],[-.4,14,-6.2,-6],[15,44.05,-6.2,-6],[-.4,3,-.12,.05],[5,9.6,-.12,.05],[11.6,44.05,-.12,.05],[0,44.05,-10,-9.6],[.6,1,-9.6,-6.2],[43.9,44.05,-9.6,-8.7],[43.9,44.05,-7.1,-6.2]])solid(x0,x1,z0,z1,3.4,-.3,{wall:1});solid(-60,44.05,-60,0,-.3,STREET-1,{wall:1});
  k.build(g);K.sky(g);const tower=K.tower(g,300,STREET-6,-96,1);
  /* ---- who is in it ---- */
  const car=new THREE.Group();car.position.set(CARP.x,STREET+.06,CARP.z);car.rotation.y=E;g.add(car);let wagon=null,ryker=null;const rk=new THREE.Group();g.add(rk);
  solid(CARP.x-1,CARP.x+1,CARP.z-2.6,CARP.z+2.6,STREET+1.9,STREET,{car:1});
  const nobody=()=>({g:new THREE.Group(),look(){},eyes(){}}),gift=nobody(),ryb=nobody();
  const ready=Promise.all([makeWagon(renderer,false,doorSign(),-.36).then(c=>{wagon=c;c.lights(false);car.add(c.root);}),
    makeRyker(renderer,false).then(r=>{ryker=r;rk.add(r.root);const b=r.bones,e=(o,x,y=0,z=0)=>o.quaternion.setFromEuler(new THREE.Euler(x,y,z));r.pose({awake:0});for(const s of['L','R']){const m=s==='L'?-1:1;e(b['leg'+s],-1.5,0,m*.26);e(b['shin'+s],1.45);e(b['foot'+s],0);}e(b.spine,.72);e(b.chest,.5);e(b.head,-.05,.95,.12);b.armL.rotation.x+=-.5;b.armR.rotation.x+=-.45;rk.position.set(DR.x,-.27,DR.z-.86);asleep=Object.values(b).map(o=>[o,o.quaternion.clone(),o.position.clone()]);}),
    K.sitter(g,STAND.x+.02,.78,STAND.z,.95,.36,true).then(b=>Object.assign(gift,b)),K.sitter(g,13.5,.96,-5.5,-.5,.36,true).then(b=>Object.assign(ryb,b)),
    ...bears.map(b=>K.sitter(g,b.x,.08,b.z,b.ry,.5).then(s=>{b.s=s;})),K.sitter(g,7.35,.04,HALL.z1-.5,N,.42).then(s=>{bears.own=s;})]).then(()=>g.updateMatrixWorld(true));
  /* ---- Ryker, earlier the same night, still going. p: where he is in his two bars, in sixteenths (drumPos in sound.js). Everything he does comes from p, so he is always exactly on what you hear:
     one hand on the hi-hat, the other on the snare, a roll down the toms, and the big cymbal to start again. The same steps as KICK, SNARE and ROLL there ---- */
  let asleep=null,plays=false;const KX=DR.x,KZ=DR.z,HAT=[KX-.56,.875,KZ-.32],SN=[KX-.18,.765,KZ-.3],T1=[KX-.18,.975,KZ+.05],T2=[KX+.22,.985,KZ+.05],FLOOR=[KX+.46,.65,KZ-.36],BIG=[KX+.42,1.17,KZ-.16],
    // [step, what, how high the stick goes back before it (radians), how far the hand lifts]
    HITS={R:[[0,BIG,1.25,.2],[4,SN,1.35,.2],[12,SN,1.35,.2],[20,SN,1.35,.2],[24,SN,.8,.1],[26,T1,.75,.03],[28,T2,.75,.03],[30,FLOOR,.9,.14]],L:[...[2,4,6,8,10,12,14,16,18,20,22].map(i=>[i,HAT,i%4?.42:.62,i%4?.03:.06]),[25,SN,.7,.08],[27,T1,.7,.08],[29,T2,.7,.08],[31,FLOOR,1,.16]]},FEET=[0,7,10,16,23],
    
    // a stick points in, as if it came from well outside his shoulder: hands wide, tips together. Point it out from the shoulder and the only way to hold it is palm up
    AIM={L:[KX-.7,KZ-.74],R:[KX+.9,KZ-.74]},GRIP=.35,A3=new THREE.Vector3(),B3=new THREE.Vector3(),H3=new THREE.Vector3(),D3=new THREE.Vector3(),Q3=new THREE.Quaternion(),Q4=new THREE.Quaternion(),PL={L:[-1,-.8,-.25],R:[1,-.8,-.25]},ARM={L:{},R:{}};
  const since=(L,p)=>{let m=32;for(const q of L){const d=(p-(q[0]??q)+32)%32;if(d<m)m=d;}return m;},turnTo=(a,b,k)=>{let d=b-a;d=((d+N)%(2*N)+2*N)%(2*N)-N;return a+d*k;};
  // one arm at p: where the fist is and which way the stick points. Up off the skin at once, hang there, and the hand comes down first and the wrist whips the stick after it
  function strike(s,p){const L=HITS[s];let i=L.findIndex(q=>q[0]>p);const n=L[i<0?0:i],a=L[(i<0?L.length:i||L.length)-1],len=(n[0]-a[0]+32)%32||32,gone_=(p-a[0]+32)%32,o=ARM[s];
    // a long wait: the stick rests just above the skin, and only goes back for the last few steps
    const w=Math.min(len,4),v=cl((gone_-(len-w))/w),rest=len>w?.16*Math.min(1,gone_*1.4)*(1-v):0,u=len>w?v:gone_/len,up=(1-(1-u)**(len>w?2.2:3))*(1-u**4),hu=Math.min(1,u*1.13),lift=(1-(1-hu)**2)*(1-hu**3),k=ease(Math.min(1,gone_/len*1.12));
    const ya=Math.atan2(a[1][0]-AIM[s][0],a[1][2]-AIM[s][1]),yb=Math.atan2(n[1][0]-AIM[s][0],n[1][2]-AIM[s][1]),yaw=turnTo(ya,yb,k),pit=-.2+rest+n[2]*up,c=Math.cos(-.2)*GRIP,far=Math.hypot(n[1][0]-a[1][0],n[1][2]-a[1][2]);
    o.x=mix(a[1][0]-Math.sin(ya)*c,n[1][0]-Math.sin(yb)*c,k);o.z=mix(a[1][2]-Math.cos(ya)*c,n[1][2]-Math.cos(yb)*c,k);o.y=mix(a[1][1],n[1][1],k)+Math.sin(.2)*GRIP+n[3]*lift+.12*far*Math.sin(N*k);o.dx=Math.sin(yaw)*Math.cos(pit);o.dy=Math.sin(pit);o.dz=Math.cos(yaw)*Math.cos(pit);return o;}
  function drummer(on,p=0){if(!ryker||!asleep)return;if(on!==plays){plays=on;ryk.playing(on);ryb.mast(on?0:1);if(!on){for(const h of ryk.swings)h.rotation.set(0,0,0);ryk.kicked(0);ryker.grip(0);ryker.pose({awake:0});for(const[o,q,v]of asleep){o.quaternion.copy(q);o.position.copy(v);}return;}}if(!on)return;
    p=((p%32)+32)%32;const b=ryker.bones,sec=q=>q*.115,L=strike('L',p),R_=strike('R',p),ring=(d,f)=>Math.exp(-sec(d)*f),thump=(d,f)=>ease(Math.min(1,d/.55))*ring(d,f),until=L=>Math.min(...L.map(q=>(q-p+32)%32));
    // his whole weight goes into it: down on every beat, harder on the snare, and he turns to whatever he is hitting
    const beat=(p%4)/4,dip=ease(Math.min(1,beat*6))*Math.exp(-beat*3.2)*(1-beat**4),crack=thump(since([4,12,20,24,26,28,30],p),9),wait_=until([4,12,20]),lead=wait_<2.4?Math.sin(wait_/2.4*N):0,mid=((L.x+L.dx*GRIP)*.45+(R_.x+R_.dx*GRIP)*.55-KX),turn=cl(mid*.75,-.42,.42),sway=Math.sin(p/16*N),roll=ease((p-23)/1.5)*(1-ease((p-31.2)/.8)),big=thump(since([0],p),2.6);
    ryker.pose({awake:.9,blink:roll>.4?0:Math.max(big>.5?.9:0,p>13.2&&p<14.4?1:0)});
    b.spine.quaternion.setFromEuler(EU.set(.17+.07*dip+.05*roll-.13*big-.05*lead,turn*.55,.05*sway));b.chest.quaternion.setFromEuler(EU.set(.1+.05*crack+.05*dip-.1*big-.05*lead,turn*.5+.09*(crack-.4*lead),-.05*sway+.04*crack));
    b.head.quaternion.setFromEuler(EU.set(-.27+.3*dip*(1-.5*roll)+.02*roll-.2*big-.07*lead,turn*.25*roll-turn*.55*(1-roll)+.12*sway,.1*sway+.05*crack));
    // feet: heel up, stomp on the big drum with the right; the left keeps the beat on the hi-hat pedal
    const kd=since(FEET,p),next=Math.min(...FEET.map(q=>(q-p+31.99)%32)),kick=ring(kd,9),raise=Math.exp(-(((next-.9)/.8)**2)),tap=Math.max(0,Math.cos((p-1.6)*N/2));
    for(const s of['L','R']){const m=s==='L'?-1:1,r=s==='R'?raise-.35*kick:.7*tap;b['leg'+s].quaternion.setFromEuler(EU.set(-1.5-.13*r,0,m*.26));b['shin'+s].quaternion.setFromEuler(EU.set(1.45+.1*r,0,0));b['foot'+s].quaternion.setFromEuler(EU.set(.3*Math.max(0,r)-.06*(s==='R'?kick:0),0,0));}
    rk.updateMatrixWorld(true);ryk.kicked(kick*Math.cos(sec(kd)*60));
    ryker.grip(1);
    for(const[s,o,h]of[['L',L,1],['R',R_,0]]){const m=s==='L'?1:-1;D3.set(o.dx,o.dy,o.dz).normalize();H3.set(o.x,o.y,o.z).addScaledVector(D3,-.02);
      // the stick runs through the closed hand and out past the thumb. Turn the hand till that lines up, back of the hand on top, and only then find where the wrist has to be
      PO[0]=-m;PO[1]=-1.2;PO[2]=-1; // elbow low, out and behind him
      SX.set(0,-.38,1).normalize();PX.set(.85*m,-.53,0).addScaledVector(SX,-.188).normalize();DX.set(.3*m,-1,0);
      for(let n=0;n<2;n++){DX.addScaledVector(D3,-DX.dot(D3)).normalize();MA.makeBasis(SX,PX,TX.crossVectors(SX,PX));MB.makeBasis(D3,DX,TX.crossVectors(D3,DX));Q4.setFromRotationMatrix(MB.multiply(MA.transpose()));
        A3.set(GRIP_AT[0]*-m,GRIP_AT[1],GRIP_AT[2]).applyQuaternion(Q4);B3.copy(H3).sub(A3);ryker.reach(s,ryker.root.worldToLocal(B3),1,PO);if(n)break;
        // the arm is there: the fist may roll a little about the stick to ease the wrist, never far: his knuckles stay on top
        const fo=b['fore'+s],ha=b['hand'+s];ha.updateWorldMatrix(true,false);ha.getWorldPosition(A3);fo.getWorldPosition(B3);A3.sub(B3);A3.addScaledVector(D3,-A3.dot(D3)).normalize();
        TX.set(-.53*m,-.85,.18);TX.addScaledVector(SX,-TX.dot(SX)).normalize().applyQuaternion(Q4);const a=Math.atan2(B3.crossVectors(TX,A3).dot(D3),TX.dot(A3));DX.applyAxisAngle(D3,Math.max(-.3,Math.min(.3,a)));}
      const hd=b['hand'+s],fo=hd.parent;fo.updateWorldMatrix(true,false);fo.getWorldQuaternion(Q3);hd.quaternion.copy(Q3.invert().multiply(Q4));
      // a hand does not turn at the wrist, the forearm turns with it. Give the forearm its share, or the wrist wrings like a towel
      A3.copy(hd.position).normalize();let tw=2*Math.atan2(A3.x*hd.quaternion.x+A3.y*hd.quaternion.y+A3.z*hd.quaternion.z,hd.quaternion.w);tw=((tw+N)%(2*N)+2*N)%(2*N)-N;fo.quaternion.multiply(Q3.setFromAxisAngle(A3,tw*.65));
      fo.updateWorldMatrix(false,false);fo.getWorldQuaternion(Q3);hd.quaternion.copy(Q3.invert().multiply(Q4));hd.updateWorldMatrix(false,false);
      const k=ryk.sticks[h];k.position.copy(A3.set(GRIP_AT[0]*-m,GRIP_AT[1],GRIP_AT[2])).applyMatrix4(hd.matrixWorld);k.lookAt(B3.copy(k.position).add(D3));}
    // the metal: it tips away from the stick and swings until it is quiet
    for(const[i,Q,a,f,d]of[[1,[0],.34,11,1.9],[2,HITS.L.filter(q=>q[1]===HAT),.035,24,9]]){const t=sec(since(Q,p));ryk.swings[i].rotation.set(a*Math.exp(-t*d)*Math.sin(t*f+.6),0,-.5*a*Math.exp(-t*d)*Math.sin(t*f*.83+.4));}}
  const PO=[0,0,0],EU=new THREE.Euler(),SX=new THREE.Vector3(),PX=new THREE.Vector3(),DX=new THREE.Vector3(),TX=new THREE.Vector3(),MA=new THREE.Matrix4(),MB=new THREE.Matrix4();
  // the paw that comes out of the fire
  const paw=new THREE.Group();g.add(paw);paw.visible=false;{const q=new Kit(),c=0x17100e;q.add(SOFT,new THREE.CapsuleGeometry(.085,.42,6,12),c,0,0,-.2,E);q.add(SOFT,new THREE.SphereGeometry(.12,16,12),0x1d1412,0,.01,.1,0,0,0,1,.8,1.1);for(let i=0;i<3;i++)q.add(SOFT,new THREE.SphereGeometry(.045,10,8),0x120c0b,-.07+i*.07,-.01,.21);q.build(paw);for(const[a,b,c]of[[.03,.07,-.1],[-.05,.06,.02],[.04,.07,-.3]])flare(0xff5a1c,.07,a,b,c,paw,.9);}
  const turn=t=>{t=((t%ROUND)+ROUND)%ROUND;return t<1.8?-1:t<3.6?mix(-1,1,ease((t-1.8)/1.8)):t<5.4?1:mix(1,-1,ease((t-5.4)/1.8));};
  // can that bear see him? Boxes hide him; so does standing right up against the wall behind one
  function sees(b,f){const dx=f.x-b.x,dz=f.z-b.z,d=Math.hypot(dx,dz);if(b.out||d>b.L||f.y>2.4||f.z>HALL.z1+.1)return false;let a=Math.atan2(dx,dz)-b.yaw;a=((a+N)%(2*N)+2*N)%(2*N)-N;if(Math.abs(a)>b.half)return false;for(const s of solids)if(s.hide)for(let i=1;i<30;i++){const x=b.x+dx*i/30,z=b.z+dz*i/30;if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1)return false;}return true;}
  function update(dt,t,f,lit_=1){inA.visible=f.x<17&&f.y>-3;inB.visible=f.x<30&&f.y>-3;inC.visible=f.x>8.3&&f.y>-9;inD.visible=f.x>16; // rooms he has left behind cost nothing
    if(inA.visible)room.update(t,lit_);
    const p=K.pulse(t,300);tower.userData.tip.scale.setScalar(7+15*p);tower.userData.air.set(t,this.air??1);
    blocks[4].set(cart.s.x0,cart.s.x1,cart.s.z0,cart.s.z1);for(const b of bears){if(b.out){if(b.s){b.s.look(0,.3);b.s.eyes(0);b.s.send(0,0,.4);}continue;}const a=turn(t+b.o)*b.amp;b.yaw=b.ry+a;b.c.rotation.y=b.yaw;if(b.s){b.s.look(a*.92,.06);b.s.eyes(.75+.25*Math.sin(t*3));b.s.send(t+b.o,.55,.42);}}if(bears.own){bears.own.look(.5*Math.sin(t*.4));bears.own.eyes(.4);bears.own.send(t,.4,.4);}ryb.eyes(this.air===0?0:.3+.6*p);}
  return{g,stacks,cart,empty,boxed,front(v){wallF.visible=v;room.front(v);ryk.front(v);},linen:roomMats(renderer,K).cotton,solids,ramps,bears,sees,update,gift,ryb,paw,car,get wagon(){return wagon;},get ryker(){return ryker;},rk,tower,ready,A,B,L1,L2,DR,spread:room.spread,mouse,litter,knock:room.knock,crash:ryk.crash,drummer,poster,blanket:g.getObjectByName('blanket')};}
