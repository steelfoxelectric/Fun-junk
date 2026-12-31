// CYBERFOX Chapter 4: the places its cut scenes go that are not in the chapter. The elevator lobby downstairs, the city, one bedroom window, a street, and the stairs.
// They stand a long way off (Z) and only one is ever drawn at a time; while it is, the chapter is not. level4.js plays the shots, frame() moves what is in them.
import * as THREE from 'three';
import {Kit,PAINT,METAL,DARK} from './props.js';
import {makeCar} from './car.js';
import {makeDriver} from './things.js';
import {makeNightKit} from './nightkit.js';
import {makeRanks} from './ranks.js';
import {makeCrowd} from './crowd.js';
import {makeRyker} from './ryker.js';
import {posters} from './signs.js';
import {softShadow} from './soft.js';
import {hush} from './sound.js';
const N=Math.PI,E=N/2,Z=500,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ez=(a,b,t)=>{const k=cl((t-a)/(b-a));return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k;
export function makeFilm({scene,renderer,camera,fox,lights,sfx,chat,wing}){
  const sets={},V3=THREE.Vector3,box=new THREE.BoxGeometry(),lam=c=>new THREE.MeshLambertMaterial({color:c}),lit=c=>new THREE.MeshBasicMaterial({color:c,toneMapped:false});
  let on='',t=0,said=0,hid=null,K=null,tag=null,ash=null,ranks=null,crowd=null,ryker=null,ryb=null,loading=0,ready1=false,ready2=false;const env=[0,0,0,0];
  const put=(p,g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;},bx=(p,m,w,h,d,x,y,z)=>{const o=put(p,box,m,x,y,z);o.scale.set(w,h,d);return o;};
  const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const q=new THREE.CanvasTexture(c);q.colorSpace=THREE.SRGBColorSpace;q.anisotropy=4;return q;};
  const set=n=>{const g=new THREE.Group();g.position.set(0,0,Z);g.visible=false;scene.add(g);sets[n]=g;return g;};
  // a bear with bones: how he stands and walks. fwd: arm up in front, out: away from his side
  function rig(b){const rest={},q=new THREE.Quaternion(),e=new THREE.Euler();for(const s of['L','R'])for(const k of['arm','fore'])rest[k+s]=b[k+s].quaternion.clone();
    const arm=(s,fwd,out=0,bend=.25)=>{b['arm'+s].quaternion.copy(q.setFromEuler(e.set(-fwd,0,s==='L'?out:-out))).multiply(rest['arm'+s]);b['fore'+s].quaternion.copy(rest['arm'+s]).invert().multiply(q.setFromEuler(e.set(-bend,0,0))).multiply(rest['arm'+s]).multiply(rest['fore'+s]);};
    return{b,arm,leg(s,x,k=0,o=0){b['leg'+s].rotation.set(-x,0,o);b['shin'+s].rotation.set(k,0,0);},head(x,y=0,z=0){b.head.rotation.set(x,y,z);},
      walk(a,k){const s=Math.sin(a);this.leg('L',s*.62*k,Math.max(0,Math.cos(a))*.9*k);this.leg('R',-s*.62*k,Math.max(0,-Math.cos(a))*.9*k);return Math.abs(Math.cos(a))*.05*k;}};}
  /* ---- downstairs: the lobby he left from. x < 0 is inside the elevator ---- */
  const L={};
  function lobby(){const g=set('lobby'),k=new Kit(),wall=lam(0x39404e),low=0x1c2430,brass=0x9a7a48;L.car=makeCar(g,-5.1);L.car.floor('2');
    put(g,new THREE.PlaneGeometry(13,15).rotateX(-E),new THREE.MeshLambertMaterial({map:tex(832,960,(x,w,h)=>{for(let i=0;i<13;i++)for(let j=0;j<15;j++){x.fillStyle=(i+j)%2?'#454c58':'#2c323d';x.fillRect(i*64,j*64,64,64);x.strokeStyle='rgba(0,0,0,.35)';x.strokeRect(i*64,j*64,64,64);}})}),6.45,0,0);
    for(const s of[-1,1])bx(g,wall,.3,5,5.9,.05,2.5,s*4.6);bx(g,wall,.3,1.7,3.4,.05,4.15,0);for(const s of[-1,1]){k.box(METAL,.44,3.4,.18,brass,.06,1.7,s*1.72);bx(g,wall,13,5,.3,6.5,2.5,s*7.5);k.box(DARK,13,1.1,.1,low,6.5,.55,s*7.32);k.box(METAL,13,.07,.14,brass,6.5,1.13,s*7.3);k.box(DARK,.1,1.1,5.5,low,.24,.55,s*4.6);k.box(METAL,.14,.07,5.5,brass,.25,1.13,s*4.6);}
    k.box(METAL,.44,.2,3.6,brass,.06,3.4,0);bx(g,wall,.3,5,15,13,2.5,0);bx(g,lam(0x2a303b),13,.2,15,6.5,5.1,0);for(const x of[3,7.5])for(const z of[-3.6,3.6]){k.box(METAL,2.2,.1,.8,0x59636f,x,4.98,z);bx(g,lit(0xffe6c0),2,.04,.6,x,4.92,z);}
    g.add(posters([[2,.22,2.55,-5.3,E,1.9],[4,9,2.6,-7.32,0,2],[0,9,2.6,7.32,N,2]],.5));
    // the call button, and the floors it is passing
    k.box(METAL,.06,.42,.24,0x8a95a2,.24,1.02,-2.35);L.btn=lit(0x4a3a18);{const q=put(g,new THREE.CylinderGeometry(.06,.06,.05,18),L.btn,.28,1.07,-2.35);q.rotation.z=E;}
    L.at='';L.show=tex(256,96,()=>{});L.floor=s=>{if(s===L.at)return;L.at=s;const x=L.show.image.getContext('2d');x.fillStyle='#080a0e';x.fillRect(0,0,256,96);x.fillStyle='#ffb040';x.textAlign='center';x.textBaseline='middle';x.font='900 72px "Arial Narrow",sans-serif';x.fillText(s,s.length>2?150:128,52);if(s!=='2'){x.beginPath();x.moveTo(44,62);x.lineTo(62,30);x.lineTo(80,62);x.fill();}L.show.needsUpdate=true;};L.floor('2');
    k.box(METAL,.1,.52,1.3,0x2a3038,.22,3.85,0);put(g,new THREE.PlaneGeometry(1.16,.42),new THREE.MeshBasicMaterial({map:L.show}),.28,3.85,0).rotation.y=E;
    // the other way up
    {const z=4.35;k.box(PAINT,.12,2.5,1.3,0x55606e,.2,1.25,z);k.box(METAL,.2,2.62,.12,0x8a95a2,.22,1.31,z-.7);k.box(METAL,.2,2.62,.12,0x8a95a2,.22,1.31,z+.7);k.box(METAL,.2,.12,1.52,0x8a95a2,.22,2.62,z);k.box(METAL,.1,.05,.5,0xc8ced6,.31,1.05,z);k.box(DARK,.03,.7,.36,0x0d1420,.27,1.85,z-.28);
      const m=put(g,new THREE.PlaneGeometry(1.7,.85),new THREE.MeshBasicMaterial({map:tex(640,320,(x,w,h)=>{x.fillStyle='#e9e2cf';x.fillRect(0,0,w,h);x.fillStyle='#1a1c20';x.fillRect(0,0,190,h);x.fillStyle='#e9e2cf';for(let i=0;i<5;i++)x.fillRect(26+i*28,236-i*38,28,16+i*38);x.fillStyle='#1a1c20';x.textBaseline='middle';x.font='900 92px "Arial Narrow",sans-serif';x.fillText('STAIRS',218,106);x.font='700 60px "Arial Narrow",sans-serif';x.fillText('58 floors',220,216);x.beginPath();x.moveTo(566,150);x.lineTo(602,206);x.lineTo(530,206);x.fill();x.fillRect(554,204,24,46);})}),.27,3.2,z);m.rotation.y=E;}
    for(const z of[-5.6]){k.box(DARK,1.8,.12,.6,0x4a3a2c,7,.48,-6.7);for(const s of[-.7,.7])k.box(METAL,.08,.44,.5,0x59636f,7+s,.22,-6.7);}
    k.build(g);}
  function lobbyAt(t){const c=L.car;c.doors(1-ez(.45,2.25,t));if(!ash)return;const R=ash.r,g=ash.g;let x,z=.3,ry=-E,y=0;
    ash.g.visible=true;R.head(0);
    if(t<2.2){const k=cl(t/2.2);x=mix(8.4,.86,k);y=R.walk(t*15,1);R.arm('R',1.5,.05,.05);R.arm('L',.5+.7*Math.sin(t*15),.12,.5);R.head(-.1);}
    else{x=.86;const lean=ez(2.15,2.35,t)*(1-ez(3.4,3.9,t));
      const go=ez(4.1,5.1,t),face=ez(4,4.35,t)-ez(5.0,5.4,t);z=mix(.3,-2.25,go);x=mix(.86,.92,go);ry=-E-E*face;y=R.walk(z*7,go>0&&go<1?.8:0);
      const press=ez(5.4,5.75,t)*(1-ez(6.2,6.6,t));R.arm('R',1.5*lean+1.62*press+.1,.05,.1);R.arm('L',.1,.08,.2);
      const up=ez(6.3,6.8,t)*(1-ez(9.1,9.5,t)),side=ez(9.2,9.7,t);R.head(-.55*up+.02+.3*ez(11.9,12.6,t)*(1-ez(12.9,13.3,t)),-.9*side*(1-ez(12.7,13.2,t))-.25*up,0);
      const off=ez(12.7,13.2,t);if(off>0){ry=mix(-E,0,off);const w=cl(t-13,0,9);z=-2.25+w*.95;if(w>0){y=R.walk(w*7,1);R.arm('L',.1+.3*Math.sin(w*7),.08,.3);R.arm('R',.1-.3*Math.sin(w*7),.08,.3);}}}
    g.position.set(x,y,z);g.rotation.y=ry;ash.sh.position.set(x,.02,z);
    L.btn.color.setHex(t>5.75?0xffc040:0x4a3a18);if(t>5.75&&said<1){said=1;sfx('tick',.8);}if(t>2.2&&said<.5){said=.5;sfx('thud',.35);}
    const f=Math.max(0,Math.floor((t-3.4)/.55));L.floor(String(2+Math.min(f,56)));}
  /* ---- the city. The red runs back to the tower and goes out ---- */
  const C={};
  function city(){const g=set('city'),B=[];let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=-6;i<=6;i++)for(let j=-8;j<=4;j++){if(Math.abs(i)<1&&Math.abs(j)<1)continue;const d=Math.hypot(i,j);B.push([i*25+r()*5,j*25+r()*5,15+r()*5,13+r()*(d<4?20:30),15+r()*5,0,0]);}
    for(let i=0;i<5;i++)B.push([-58+i*29,112,20,14+(i*7%9),18,0,0]);
    C.blocks=K.block(B,g,{bears:.85});put(g,new THREE.PlaneGeometry(700,700).rotateX(-E),new THREE.MeshBasicMaterial({color:0x070913}),0,0,0);const st=new THREE.MeshBasicMaterial({color:0x4a3018});for(let i=-6;i<=6;i++){bx(g,st,1.1,.1,330,i*25+15,.1,-40);bx(g,st,330,.1,1.1,0,.1,i*25+15);}
    const sky=K.sky(g);sky.scale.setScalar(.6);C.tower=K.tower(g,0,0,0,.6);
    // the factory, far out past the last of the houses. Nobody notices it until its own light comes on
    const f=C.fac=new THREE.Group(),wl=lam(0x10131f);wl.fog=false;f.position.set(FACT[0],0,FACT[2]);g.add(f);for(const[w,h,d,x]of[[96,30,30,0],[34,44,30,-26],[22,38,30,34]])bx(f,wl,w,h,d,x,h/2,0);for(const x of[-44,-36,20,44]){const c=new THREE.Mesh(new THREE.CylinderGeometry(2,2.9,66,12),wl);c.position.set(x,33,0);f.add(c);}
    bx(f,wl,1.6,FACT[1]-44,1.6,-26,(FACT[1]+44)/2,0);C.lamp=new THREE.MeshBasicMaterial({color:0x241018,fog:false});for(let i=0;i<9;i++)bx(f,C.lamp,4,2.4,.4,-40+i*10,20,15.4);
    C.tip=K.flare(0xff4a34,10,-26,FACT[1],0,f);C.air=K.waves(f,-26,FACT[1],0,{n:4,size:120,every:2.6,over:false,op:.95});C.tip.material.fog=false;C.tip.visible=false;}
  const FACT=[14,92,-235];
  // ...and then the other one comes on, and the red runs back in from the far side
  function backAt(t){const on=ez(.55,.8,t),u=C.tower.userData;u.air.set(t,0,.6);u.tip.visible=false;K.U.uTow.value.set(FACT[0]-26,FACT[1],Z+FACT[2]);K.U.uFog.value.set(120,420);K.U.uT.value=t;K.U.uOn.value=1.8;K.U.uReach.value=t<.8?-12:mix(20,480,Math.pow(cl((t-.8)/2.3),1.25));
    C.tip.visible=on>0;C.tip.scale.setScalar((22+34*Math.exp(-Math.max(0,t-.7)*3))*on*(1+.08*Math.sin(t*5)));C.air.set(t,on,1);C.lamp.color.setHex(on?0xff3a24:0x241018);
    if(t>.55&&said<1){said=1;quiet(false);sfx('up',.8);}if(t>1.2&&said<2){said=2;chat('e10');}}
  function cityAt(t){C.tip.visible=false;C.air.set(t,0,1);C.lamp.color.setHex(0x241018);const out=ez(1.5,3.0,t),u=C.tower.userData;K.U.uTow.value.set(0,90,Z);K.U.uFog.value.set(120,420);K.U.uT.value=t;K.U.uOn.value=1.8;K.U.uReach.value=t<1.4?1e4:mix(230,-12,cl((t-1.4)/1.5));const k=t<2.75?1:0;u.air.set(t,k*(1-out),.6);u.tip.visible=k>0;u.tip.scale.setScalar(10*(1+.3*Math.sin(t*3)));if(t>1.3&&!said){said=1;sfx('down',.6);}if(t>2.75&&said===1){said=2;sfx('settle',.7);}}
  /* ---- one bedroom, seen as shadows on the blind ---- */
  const B={};
  function room(){const g=set('window'),k=new Kit(),brick=new THREE.MeshLambertMaterial({map:tex(1024,768,(x,w,h)=>{x.fillStyle='#231d28';x.fillRect(0,0,w,h);for(let j=0;j<48;j++)for(let i=-1;i<22;i++){const v=(i*7+j*13)%5;x.fillStyle=['#4a3436','#523a3a','#432f34','#573f3c','#4c383c'][v];x.fillRect(i*48+(j%2)*24+2,j*16+2,44,12);}})});
    {const wl=(x0,x1,y0,y1)=>{const q=new THREE.PlaneGeometry(x1-x0,y1-y0),u=q.attributes.uv,p=q.attributes.position,X=(x0+x1)/2,Y=(y0+y1)/2;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+X+6)/5,(p.getY(i)+Y+4)/3.75);put(g,q,brick,X,Y,.13);};brick.map.wrapS=brick.map.wrapT=THREE.RepeatWrapping;wl(-8,-1.2,-5,5);wl(1.2,8,-5,5);wl(-1.2,1.2,.96,5);wl(-1.2,1.2,-5,-.96);}
    B.c=tex(480,384,()=>{});put(g,new THREE.PlaneGeometry(2.4,1.92),new THREE.MeshBasicMaterial({map:B.c,toneMapped:false}),0,0,-.1);
    const w=0x9298a6;for(const s of[-1,1]){k.box(PAINT,.13,2.06,.2,w,s*1.24,0,.06);k.box(PAINT,2.6,.13,.2,w,0,s*.99,.06);}k.box(PAINT,2.36,.05,.08,w,0,.1,.0);k.box(PAINT,2.9,.14,.42,w,0,-1.1,.16);k.box(PAINT,2.84,.2,.26,0x7a8090,0,1.16,.1);
    {k.add(PAINT,new THREE.CylinderGeometry(.1,.075,.17,14),0x7a4a34,-1.2,-.94,.24);for(let i=0;i<7;i++)k.add(DARK,new THREE.SphereGeometry(.05,8,6),0x2f5a38,-1.2+Math.cos(i*2.4)*.06,-.82+i*.018,.24+Math.sin(i*2.4)*.06,0,0,0,.7,1.6,.7);}
    // the speaker on the wall, the kind that is on every corner
    {const x=1.95,y=.62;k.box(METAL,.08,.5,.1,0x59636f,x,y,.16);k.m=new THREE.Matrix4().makeTranslation(x,y,.3).multiply(new THREE.Matrix4().makeRotationY(-.95)).multiply(new THREE.Matrix4().makeTranslation(-x,-y,-.3));k.box(METAL,.06,.06,.4,0x59636f,x,y,.34);k.add(PAINT,new THREE.CylinderGeometry(.34,.1,.44,22,1,true),0x9aa4b0,x,y,.72,E,0,0);k.add(DARK,new THREE.CylinderGeometry(.33,.33,.02,22),0x12151b,x,y,.86,E,0,0);k.add(METAL,new THREE.SphereGeometry(.09,12,8),0x8a95a2,x,y,.86);k.m=null;}
    k.build(g);}
  function blind(t){const x=B.c.image.getContext('2d'),W=480,H=384,a=ez(.8,.95,t);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.fillStyle='#0c1020';x.fillRect(0,0,W,H);
    if(a>0){x.globalAlpha=a;const g=x.createRadialGradient(110,120,20,170,190,360);g.addColorStop(0,'#ffe0a4');g.addColorStop(.45,'#eeb468');g.addColorStop(1,'#a86a34');x.fillStyle=g;x.fillRect(0,0,W,H);{const r=ez(5.25,5.5,t)*(.55+.45*Math.cos(t*4.8));if(r>0){x.fillStyle=`rgba(255,40,20,${.34*r})`;x.fillRect(0,0,W,H);}}x.fillStyle='rgba(120,70,30,.16)';for(let i=0;i<H;i+=16)x.fillRect(0,i,W,2);}else x.globalAlpha=0;
    const ink='#3a1f16',el=(X,Y,p,q,r=0)=>{x.beginPath();x.ellipse(X,Y,p,q,r,0,7);x.fill();},limb=(L,w)=>{x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();L.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();};x.fillStyle=x.strokeStyle=ink;
    // the bed, the covers, a lamp
    el(70,330,16,20);x.fillRect(66,250,8,70);x.beginPath();x.moveTo(44,256);x.lineTo(96,256);x.lineTo(84,214);x.lineTo(56,214);x.fill();x.fillRect(30,340,80,60);
    x.fillRect(118,330,362,60);x.fillRect(118,262,16,90);
    const go=ez(9.4,11.4,t)*190,up=ez(1.5,2.7,t)-.06*Math.sin(cl((t-2.7)/.5)*N),rub=ez(3,3.3,t)*(1-ez(4.9,5.2,t)),nod=ez(5.75,6.6,t),stand=ez(9.1,9.8,t);
    const hx=214+go,hy=330-stand*34,A=mix(-1.45,.06,up)+.12*nod;x.save();
    // covers over the legs
    el(272-stand*40,336,96*(1-stand*.7),26);x.translate(hx,hy);x.rotate(A);
    x.beginPath();x.moveTo(-34,10);x.quadraticCurveTo(-44,-60,-20,-104);x.lineTo(22,-104);x.quadraticCurveTo(44,-54,36,10);x.fill();
    x.save();x.translate(2,-104);x.rotate(.42*nod-.1*rub+(1-up)*.3);el(4,-30,32,35);el(34,-20,15,12);const flop=mix(1.2,.12,up)+.2*Math.sin(t*7)*Math.exp(-Math.max(0,t-2.6)*2)*(t>2.6?1:0)+.75*nod;for(const s of[0,1]){x.save();x.translate(-8+s*16,-58);x.rotate((s?.5:-1)*.16-flop*(s?.75:.9)*-1*.5);el(0,-40,10,44);x.restore();}
    x.restore();
    // arms: up to the eyes, then one out to the bear
    const c=Math.sin(t*9)*5*rub,h1=[mix(26,34,rub),mix(-20,-142,rub)+c],hold=ez(7.2,7.9,t)*(1-0*stand);limb([[16,-86],[mix(34,58,rub),mix(-54,-92,rub)],[mix(h1[0],92,hold),mix(h1[1],-46,hold)]],20);limb([[-10,-86],[mix(22,40,rub),mix(-50,-84,rub)],[mix(18,20,rub),mix(-16,-138,rub)-c]],20);x.restore();
    if(stand>0){x.lineWidth=26;limb([[hx-8,hy],[hx-10+12*Math.sin(t*6),376]],24);limb([[hx+10,hy],[hx+10-12*Math.sin(t*6),376]],24);}
    // the bear: gets down off the shelf, comes along the bed, holds out a paw
    {const down=ez(5.9,6.5,t),w=ez(6.5,7.4,t),X=mix(420,mix(420,372,w),down)+go,Y=mix(196,330,down*down)-stand*0,b=Math.abs(Math.sin(t*8))*5*(w>0&&w<1||go>0&&go<190?1:0),nudge=t>5.3?1:0;x.fillStyle=ink;x.fillRect(372,232,110,9);
      const S=(p,q,r,s)=>el(X+p,Y-b+q,r,s);S(0,-30,27,32);S(0,-78,28,26);for(const s of[-1,1]){S(s*21,-99,10,10);S(s*13,-2,11,9);}limb([[X+16,Y-128-b],[X+13,Y-100-b]],3);el(X+16,Y-130-b,4,4);
      const h=ez(6.9,7.5,t);limb([[X-20,Y-46-b],[X-mix(34,64,h),Y-mix(24,78,h)-b]],15);limb([[X+20,Y-46-b],[X+32,Y-22-b]],15);
      if(nudge&&down<=0){limb([[X-20,Y-46],[X-30,Y-60-6*Math.sin(t*10)]],15);}}
    B.c.needsUpdate=true;if(t>.8&&t<5&&!said){said=1;sfx('tick',.7);}if(t>5.3&&said<2){said=2;chat('e2');}if(t>6.45&&said===2){said=3;sfx('land',.5);}}
  /* ---- a street, every door open ---- */
  const S={doors:[],pairs:[]};const V=.95;
  function street(){const g=set('street'),k=new Kit(),H=[],W=7.5;for(let i=-6;i<=3;i++)for(const s of[-1,1])H.push([i*W,s*10.4,7.44,11+((i*5+s*3+40)%4)*2.4,7.6,0,0]);for(let i=0;i<4;i++)H.push([-58-i*3,-18+i*12,12,20+i*5%13,12.6,0,0]);K.block(H,g,{bears:.6});
    const road=lam(0x232833),pave=lam(0x3a404c);put(g,new THREE.PlaneGeometry(90,8.4).rotateX(-E),road,-18,0,0);for(const s of[-1,1]){bx(g,pave,90,.14,2.4,-18,.07,s*5.4);k.box(DARK,90,.16,.14,0x565d69,-18,.08,s*4.2);}for(let x=-50;x<24;x+=5)k.box(DARK,1.8,.01,.14,0x7a7f88,x,.006,0);
    const warm=lit(0xffc078),n=H.length-4;for(let q=0;q<n;q++){const[x0,z0]=H[q],s=Math.sign(z0),i=q>>1,x=x0+1.3,z=s*6.58,d=new THREE.Group();k.box(PAINT,1.5,2.75,.16,0x6a7280,x,1.55,z);put(g,new THREE.PlaneGeometry(1.14,2.35),warm,x,1.4,z-s*.1).rotation.y=s<0?0:N;
      k.box(PAINT,1.9,.2,.9,0x59606c,x,.18,z-s*.4);k.box(PAINT,1.7,.1,.5,0x656c78,x,.3,z-s*.2);k.box(PAINT,1.8,.1,.55,0x7a8290,x,3.0,z-s*.24);
      const dk=new Kit();dk.box(PAINT,1.14,2.35,.07,[0x7a2f2a,0x2f5a4c,0x35507a,0x7a5a2a][q%4],.57,1.4,0);dk.box(METAL,.06,.06,.16,0xd8b060,1.02,1.35,0);for(const y of[.85,1.95])dk.box(PAINT,.74,.76,.09,[0x8a3a34,0x3a6a5a,0x42608c,0x8a6a34][q%4],.57,y,0);dk.build(d);d.position.set(x-s*-.57*1,0,z-s*.13);d.scale.x=s<0?1:-1;d.position.x=s<0?x-.57:x+.57;g.add(d);
      const t0=.5+((q*7)%9)*.24;S.doors.push({d,s,t0,x,z});K.pool(0xffb060,2.6,3.4,x,.16,z-s*1.9,g,.34);
      if(i>=1&&i<8)S.pairs.push({x,z,s,t0:t0+.25,lane:s*((s>0?3:2.2)+((q*5)%4)*.3),k:S.pairs.length});}
    for(let x=-39,i=0;x<20;x+=11.5,i++){const s=i%2?1:-1,z=s*4.5;k.box(METAL,.12,4.6,.12,0x59636f,x,2.3,z);k.box(METAL,.1,.1,1.1,0x59636f,x,4.55,z-s*.5);bx(g,lit(0xffd8a0),.3,.07,.5,x,4.48,z-s*.9);K.flare(0xffc890,2.1,x,4.4,z-s*.9,g,.5);K.pool(0xffb060,7,7,x,.02,z-s*1.6,g,.3);
      for(const m of[-1,1]){k.add(PAINT,new THREE.CylinderGeometry(.2,.06,.34,16,1,true),0x9aa4b0,x+m*.28,3.6,z,0,0,-m*E);k.add(DARK,new THREE.CylinderGeometry(.19,.19,.02,16),0x12151b,x+m*.38,3.6,z,0,0,E);}}
    const sky=K.sky(g);sky.scale.setScalar(.6);S.boss={x:-4,lane:-.2};k.build(g);}
  const m4=new THREE.Matrix4(),qt=new THREE.Quaternion(),ys=new V3(0,1,0),one=new V3(1,1,1),ps=new V3();
  // somebody and their bear, t seconds after the door opened: out, down the step, up the middle of the road
  function where(p,t){const a=1.55*Math.sign(1),d=Math.abs(p.z-p.lane)-.2,w=t*V,q=p.s;if(w<=0)return{x:p.x,z:p.z+q*.7,ry:q<0?0:N,go:0};if(w<d+.7)return{x:p.x,z:p.z+q*.7-q*w,ry:q<0?0:N,go:1,y:w<1.5?.32*(1-ez(.9,1.5,w)):0};const r=w-d-.7,b=ez(0,1,r);return{x:p.x+r,z:p.lane+q*.0,ry:mix(q<0?0:N,E,b),go:1,y:0};}
  function streetAt(t){for(const q of S.doors)q.d.rotation.y=(q.s<0?1:-1)*-1.75*ez(q.t0,q.t0+.7,t);K.U.uOn.value=1;K.U.uReach.value=-50;K.U.uFog.value.set(30,85);K.U.uT.value=t;
    if(ranks&&crowd){const wave=ez(4.4,4.75,t)*(1-ez(7.0,7.5,t));ranks.U.uWave.value=wave;ranks.U.uT.value=t;ranks.show(true);crowd.show(true);
      S.pairs.forEach((p,i)=>{const w=where(p,t-p.t0-.5),st=t*V*6.2+i,s=Math.sin(w.ry),c=Math.cos(w.ry);const kind=i%2,j=i>>1;m4.compose(ps.set(w.x,w.y||0,Z+w.z),qt.setFromAxisAngle(ys,w.ry),one);crowd.set(kind,j,m4,w.go?Math.sin(st):0);
        const f=.72,l=-.16;ranks.set(i,w.x+s*f+c*l,Z+w.z+c*f-s*l,w.ry,w.go?st*1.35:0,w.go?.9:.05);});for(let i=S.pairs.length;i<14;i++)ranks.set(i,0,-900,0,0,0);ranks.done();crowd.done();}
    if(ryker&&ryb){const x=S.boss.x+t*.62,z=S.boss.lane,st=t*4.6;ryker.root.visible=ryb.g.visible=true;ryker.pose({awake:0,step:st,stride:.42,nod:0});ryker.root.position.set(x,0,z);ryker.root.rotation.y=E;const R=ryb.r;ryb.g.position.set(x+.66,R.walk(st*1.5,.75),z+.2);ryb.g.rotation.y=E;R.arm('L',0,.1,.2);const wv=ez(4.5,4.85,t)*(1-ez(7.1,7.6,t));R.arm('R',mix(.1+.25*Math.sin(st*1.5),2.75,wv),wv*(.25+.25*Math.sin(t*9)),mix(.25,.05,wv));R.arm('L',2.7,.12,.0);R.head(0,.05*Math.sin(t*2),.06*Math.sin(st*1.5));
      ryker.sh.position.set(x,.02,z);ryb.sh.position.set(x+.66,.02,z+.2);}
    if(t>3.4&&!said){said=1;chat('e3');}}
  /* ---- the stairs, all the way down ---- */
  const D={},FL=3.6,FN=15,IN=1.15,TW=1.35,RI=.225,TR=IN*2/4; // floors, half the well, width of a stair, how high a step is and how deep
  // side 0..3 round the well, step 0..3 along it: where the top of that step is
  const step=(f,s,i)=>{const a=-IN+TR*(i+.5),o=IN+TW/2,y=f*FL+(s*4+i+1)*RI;return[[a,y,o,E],[o,y,-a,N],[-a,y,-o,-E],[-o,y,a,0]][s];};
  function stairs(){const g=set('stairs'),k=new Kit(),n=FN*20,M=new THREE.InstancedMesh(box,lam(0x7a828e),n),E_=new THREE.InstancedMesh(box,lam(0xc8921c),FN*16),q=new THREE.Quaternion(),m=new THREE.Matrix4();let c=0,e=0;
    for(let f=0;f<FN;f++)for(let s=0;s<4;s++){for(let i=0;i<4;i++){const[x,y,z]=step(f,s,i),al=s%2;M.setMatrixAt(c++,m.compose(ps.set(x,y-.09,z),q.identity(),new V3(al?TW:TR+.02,.18,al?TR+.02:TW)));const d=[[-1,0],[0,1],[1,0],[0,-1]][s];E_.setMatrixAt(e++,m.compose(ps.set(x+d[0]*TR*.46,y+.004,z+d[1]*TR*.46),q.identity(),new V3(al?TW:.05,.012,al?.05:TW)));}
        const o=IN+TW/2,y=f*FL+(s*4+4)*RI,cn=[[o,o],[o,-o],[-o,-o],[-o,o]][s];M.setMatrixAt(c++,m.compose(ps.set(cn[0],y-.09,cn[1]),q.identity(),new V3(TW,.18,TW)));
        // the rail on the inside of this flight
        const a=[[-IN,IN,1,0],[IN,IN,0,-1],[IN,-IN,-1,0],[-IN,-IN,0,1]][s],len=IN*2,cx=a[0]+a[2]*IN,cz=a[1]+a[3]*IN,ry=-Math.atan2(a[3],a[2]),sl=Math.atan2(4*RI,len);if(f+s)for(const[h,w]of[[.92,.07],[.5,.035]])k.box(METAL,Math.hypot(len,4*RI),w,w,h>.9?0xa03a30:0x59636f,cx,f*FL+(s*4+2)*RI+h,cz,0,ry,sl);for(let i=f+s?0:3;i<4;i++){const[x,y,z]=step(f,s,i),X=s===0||s===2?x:Math.sign(x)*IN,ZZ=s===0||s===2?Math.sign(z)*IN:z;k.box(METAL,.04,.92,.04,0x59636f,X,y+.46,ZZ);}}
    M.frustumCulled=E_.frustumCulled=false;g.add(M,E_);const o=IN+TW,wall=lam(0x565e6c),hh=FN*FL+3;for(const s of[-1,1]){bx(g,wall,.2,hh,o*2+.4,s*(o+.1),hh/2-.2,0);bx(g,wall,o*2+.4,hh,.2,0,hh/2-.2,s*(o+.1));}bx(g,lam(0x2c323d),o*2,.1,o*2,0,-.05,0);
    const lamp=lit(0xffe2b8);for(let f=0;f<FN;f++){const y=f*FL+2.5;bx(g,lamp,.06,.16,.7,-o+.02,y,0);bx(g,lamp,.7,.16,.06,0,y+FL/2,o-.02);k.box(METAL,.05,.26,.8,0x3a434e,-o+.0,y,0);
      if(f<3||f>FN-3){const p=put(g,new THREE.PlaneGeometry(.8,.8),new THREE.MeshBasicMaterial({map:tex(128,128,(x)=>{x.fillStyle='#e9e2cf';x.fillRect(0,0,128,128);x.fillStyle='#1a1c20';x.textAlign='center';x.textBaseline='middle';x.font='900 92px "Arial Narrow",sans-serif';x.fillText(String(f<3?2+f:58-(FN-1-f)),64,70);})}),0,f*FL+1.75,-o+.02);}}
    k.build(g);}
  // one step at a time. u: which step he is on, k: how far through getting up to the next
  function climb(u,k){const R=ash.r,s=step(0,0,u),n=step(0,0,Math.min(3,u+1)),reach=ez(0,.3,k),pull=ez(.32,.7,k),stand=ez(.7,1,k),y=mix(s[1],n[1],pull),x=mix(s[0]-.0,n[0],ez(.45,.95,k));ash.g.position.set(x,y-.0,s[2]);ash.g.rotation.set(0,0,0);ash.g.rotation.order='YXZ';ash.g.rotation.y=E;ash.g.rotation.x=.5*reach*(1-stand);const b=reach*(1-stand);R.arm('L',mix(.1,1.25,b),.1,.3);R.arm('R',mix(.1,1.35,b),.1,.2);R.leg('L',1.25*pull*(1-stand),1.3*pull*(1-stand));R.leg('R',-.25*pull*(1-stand),.2*pull*(1-stand));R.head(-.35*b,0,.05);}
  function stairsAt(t){if(ash){ash.g.visible=true;if(t<6.6)climb(0,cl((t-5.2)/1.3));else if(t<8.1)climb(1,cl((t-6.7)/1.3));else{climb(2,0);ash.r.head(-.85*ez(8.2,8.9,t)*(1-ez(10.4,10.8,t)),0,.1*ez(8.2,8.9,t));const a=ez(10.8,11.2,t);ash.r.arm('R',mix(.1,1.2,a),.1,.2);}ash.sh.position.set(0,-9,0);}
    for(const[a,b]of[[5.25,1],[6.75,2]])if(t>a&&said<b){said=b;sfx('step',1);}}
  /* ---- the elevator is full ---- */
  let end=null;
  function pack(){const w=wing();if(!w)return;quiet(false);if(!end){end=put(scene,new THREE.PlaneGeometry(5,4.3),lam(0x59636f),w.x0-5,2.15,0);end.rotation.y=E;}end.visible=true;if(!ranks)return;ranks.show(true);ranks.U.uWave.value=0;const X=w.x0-1.15;let i=0;for(const[r,L]of[[0,[-1.35,-.45,.45,1.35]],[1,[-1.7,-.85,0,.85,1.7]],[2,[-1.35,-.45,.45,1.35]]])for(const z of L)ranks.set(i++,X-r*.85,z,E+.12*Math.sin(i*2.3),i*1.7,.04);for(;i<14;i++)ranks.set(i,0,-900,0,0,0);ranks.done();}
  const scenes={lobby:lobbyAt,city:cityAt,back:backAt,window:blind,street:streetAt,stairs:stairsAt};
  const LIGHT={lobby:[0xffe6c8,34,[4.6,4.4,-3],0xffe0c0,3,[-3.7,3.3,-.6]],city:[0xffffff,0,[0,0,0],0xffffff,0,[0,0,0]],back:[0xffffff,0,[0,0,0],0xffffff,0,[0,0,0]],window:[0xa8bcff,60,[-3,3.5,8],0xffb070,16,[2.5,-3,6]],street:[0xaac0ff,80,[2,7,1],0xffb870,30,[-6,4,-2]],stairs:[0xffe0b8,11,[.3,2.5,-.2],0xffe0b8,26,[0,51,0]]};
  const BG={lobby:[0x151a24,20,60],city:[0x0b0d22,200,900],back:[0x0b0d22,200,900],window:[0x0a0d1a,20,60],street:[0x0d1024,26,70],stairs:[0x07090e,10,46]};
  // everything of the chapter's goes away while a set is up
  const light=o=>{let q=false;o.traverse(m=>{if(m.isLight)q=true;});return q;};
  function hide(){if(hid)for(const[o,l]of hid){if(!l)o.visible=false;}}
  function stage(n,from=0){t=from;said=0;if(n&&!on){hid=[];env[0]=camera.far;env[1]=scene.fog.near;env[2]=scene.fog.far;for(const o of scene.children)if(!Object.values(sets).includes(o)&&!o.isLight)hid.push([o,light(o)||mine.has(o),o.visible]);camera.far=1000;camera.updateProjectionMatrix();}
    if(!n&&on){for(const[o,l,v]of hid)if(!l)o.visible=v;hid=null;camera.far=env[0];camera.updateProjectionMatrix();scene.fog.near=env[1];scene.fog.far=env[2];}
    if(n==='city')quiet(true);on=n;for(const k in sets)sets[k].visible=k===(n==='back'?'city':n);if(ash&&ash.g.parent!==sets[n]&&(n==='lobby'||n==='stairs')){sets[n].add(ash.g,ash.sh);}
    if(ranks)ranks.show(n==='street');if(crowd)crowd.show(n==='street');if(end)end.visible=false;}
  let still=false;const quiet=q=>{if(q!==still){still=q;hush(q,0);}}; // after the machine goes, nothing plays at all until the other signal comes on
  const mine=new Set();
  const shade=(p,s)=>{const o=put(p,new THREE.PlaneGeometry(1,1).rotateX(-E),softShadow(),0,.02,0);o.scale.setScalar(s);return o;};
  async function load(k){
    if(k===1){if(loading>0)return;loading=1;lobby();K=makeNightKit(renderer,scene);const d=await makeDriver(renderer,false,K.soft),b=d.userData.bones,h=new THREE.Group();for(const n of['legL','legR','shinL','shinR'])b[n].rotation.set(0,0,0);d.children[0].position.y=0;d.rotation.y=0;d.position.set(0,0,0);d.scale.setScalar(.66);h.add(d);sets.lobby.add(h);
      // the sticker they put on him downstairs
      tag=new THREE.Mesh(new THREE.CircleGeometry(.24,32),new THREE.MeshBasicMaterial({map:tex(256,256,(x)=>{x.fillStyle='#d8281c';x.beginPath();x.arc(128,128,126,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(128,128,112,0,7);x.stroke();x.translate(128,128);x.rotate(-.14);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='900 54px "Arial Narrow",sans-serif';x.fillText('REDUCED',0,2,204);}),transparent:true}));b.chest.add(tag);tag.position.set(0,.02,.47);tag.scale.setScalar(1.25);tag.rotation.x=-.08;
      ash={g:h,r:rig(b),sh:shade(sets.lobby,1)};ready1=true;return;}
    if(loading>1||!K)return;loading=2;city();room();street();stairs();const pj=[0x8fb0d8,0xd8a0a8,0xa8c89a,0xd8c08a,0xb8a0d0,0x9ac8c8,0xd8b0a0];
    const[r,c,y,s]=await Promise.all([makeRanks(renderer,scene,14,{tall:1.08,lead:true}),makeCrowd(renderer,scene,['rabbit','beagle'].map((name,q)=>({name,n:7,tint:pj.map((_,i)=>pj[(i*2+q)%7])}))),makeRyker(renderer,false),K.sitter(sets.street,0,0,0,0,.62)]);
    ranks=r;crowd=c;ryker=y;for(const o of scene.children)if(o.isInstancedMesh&&(o.geometry.attributes.aS))mine.add(o);y.root.visible=true;sets.street.add(y.root);y.sh=shade(sets.street,1.3);
    // his slippers
    y.root.updateMatrixWorld(true);for(const q of['L','R']){const f=y.bones['foot'+q],p=f.getWorldPosition(new V3());const w=new THREE.Group();const m=lam(0x7a3a34);const u=new THREE.Mesh(new THREE.SphereGeometry(1,16,10,0,N*2,0,E),m);u.scale.set(.105,.11,.2);u.position.set(0,-p.y+.015,.075);const so=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.03,18),lam(0xd8cbb8));so.scale.set(.11,1,.205);so.position.set(0,-p.y+.012,.075);w.add(u,so);const iq=f.getWorldQuaternion(new THREE.Quaternion()).invert(),sc=f.getWorldScale(new V3());w.quaternion.copy(iq);w.scale.setScalar(1/sc.x);f.add(w);}
    // the bear Fox threw off the balcony. He landed in a tree
    s.g.children[0].position.y=0;for(const n of['legL','legR','shinL','shinR'])s.b[n].rotation.set(0,0,0);s.mast(1);s.droop(.75);s.eyes(0);s.b.head.traverse(m=>{if(m.isMesh&&m.geometry===K.SPH&&m.material.isMeshBasicMaterial)m.material.color.setHex(0x3a1412);}); // nothing is coming in on it any more
    const leaf=new THREE.Shape();leaf.moveTo(0,-.2);leaf.bezierCurveTo(.2,-.1,.16,.14,0,.26);leaf.bezierCurveTo(-.16,.14,-.2,-.1,0,-.2);const lf=new THREE.Mesh(new THREE.ShapeGeometry(leaf,8),new THREE.MeshLambertMaterial({color:0x5c9a3c,side:THREE.DoubleSide}));lf.position.set(.05,.74,.24);lf.rotation.set(-.5,.45,.55);lf.scale.setScalar(1.7);s.b.head.add(lf);const vein=new THREE.Mesh(box,lam(0x3a6a28));vein.scale.set(.014,.5,.012);vein.position.y=.0;lf.add(vein);
    ryb={g:s.g,r:rig(s.b),sh:shade(sets.street,.9)};ranks.show(false);crowd.show(false);ready2=true;
  }
  return{load:k=>load(k).catch(e=>console.warn('film:',e)),get ready1(){return ready1;},get ready2(){return ready2;},stage,pack,get on(){return on;},get t(){return t;},set t(v){t=v;},Z,S,step,
    quiet,
    frame(dt){if(!on)return;t+=dt;scenes[on](t);hide();const[a,b]=lights,[c1,i1,p1,c2,i2,p2]=LIGHT[on];a.color.setHex(c1);a.intensity=i1;a.position.set(p1[0],p1[1],Z+p1[2]);b.color.setHex(c2);b.intensity=i2;b.position.set(p2[0],p2[1],Z+p2[2]);if(on==='street'){const x=S.boss.x+t*.62;b.position.x=x+1.5;a.position.x=x+4;}
      const[c,n,f]=BG[on];scene.background.setHex(c);scene.fog.color.setHex(c);scene.fog.near=n;scene.fog.far=f;}};
}
