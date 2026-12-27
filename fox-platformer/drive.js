// Quiet Night, the drive: Fox's car through the sleeping city to the tower. You steer; it rolls along by itself.
// Everything is placed along the road: s = metres from the start, o = metres right of the middle line. The road bends, the sums don't.
// One kind of thing at a time: parked delivery vans, then vans on the move, then the bears on the gantries who are looking for anybody awake.
import * as THREE from 'three';
import {Kit,PAINT,METAL,DARK,GLASS} from './props.js';
import {posters} from './signs.js';
import {softShadow} from './soft.js';
import {N,E,cl,ease,mix} from './nightkit.js';
export const STARTS=[0,232,424],LONG=612,EDGE=5.3,CRUISE=11.5;
const BENDS=[[70,0],[46,.0125],[40,0],[52,-.0165],[70,0],[44,.015],[60,0],[50,-.012],[60,0],[40,.0085],[190,0]];
export function makeDrive(renderer,scene,K,X){
  const g=new THREE.Group();g.name='drive';g.visible=false;scene.add(g);const{mesh,bx,tex,word,face,std,lit,flare,pool,rnd}=K;
  /* ---- the line of the road, a point every metre ---- */
  const P=[];{let x=0,z=0,h=0;for(const[l,c]of BENDS)for(let i=0;i<l;i++){P.push([x,z,h,c]);h+=c;x+=Math.cos(h);z+=Math.sin(h);}}
  const at=s=>{s=cl(s,0,P.length-1.001);const i=s|0,f=s-i,a=P[i],b=P[i+1];return[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f),a[3]];};
  const put=(q,s,o,y=0,turn=0)=>{const[x,z,h]=at(s);q.position.set(x-Math.sin(h)*o,y,z+Math.cos(h)*o);q.rotation.y=-(h+turn);return q;};
  const spot=(s,o)=>{const[x,z,h]=at(s);return[x-Math.sin(h)*o,z+Math.cos(h)*o,h];};
  const ribbon=(o0,o1,y0,y1,m,rep,from=-0,to=P.length-2)=>{const v=[],u=[],ix=[],n=Math.ceil((to-from)/2);for(let i=0;i<=n;i++){const s=from+(to-from)*i/n;for(const[o,y,t]of[[o0,y0,0],[o1,y1,1]]){const[x,z]=spot(s,o);v.push(x,y,z);u.push(t,s/rep);}if(i<n){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.setIndex(ix);q.computeVertexNormals();if(q.attributes.normal.getY(0)<-.5){q.index.array.reverse();q.computeVertexNormals();}const o=mesh(q,m,0,0,0,g);o.frustumCulled=false;return o;};
  const road=tex(512,512,(x,w,h)=>{x.fillStyle='#1d212d';x.fillRect(0,0,w,h);for(let i=0;i<3000;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'150,170,210'},${rnd()*.1})`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*4,3+rnd()*26);}for(const X of[118,394]){const q=x.createLinearGradient(X-46,0,X+46,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,'rgba(0,0,0,.25)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(X-46,0,92,h);}x.fillStyle='rgba(226,186,90,.85)';x.fillRect(w/2-5,0,10,h*.5);x.fillStyle='rgba(205,215,230,.6)';x.fillRect(14,0,7,h);x.fillRect(w-21,0,7,h);},true);
  ribbon(-6.2,6.2,0,0,std(0xffffff,{map:road,roughness:.3,metalness:.3}),9);const walk=std(0x3a4052,{roughness:.7});for(const s of[-1,1]){ribbon(s*6.2,s*9.6,.16,.16,walk,4);ribbon(s*6.2,s*6.22,0,.17,lit(0x59637c,.8),4);}
  {const c=at(330);mesh(new THREE.CircleGeometry(900,32).rotateX(-E),std(0x0b0e1a),c[0],-.08,c[1],g);}
  /* ---- buildings, lamps, signs ---- */
  const L=[];for(const s of[-1,1])for(let d=-24;d<P.length-60;){const w=12+rnd()*8,h=13+rnd()*22+(rnd()<.15?18:0),q=13+rnd()*5,[x,z,a]=spot(Math.max(0,d+w/2),s*(9.8+q/2));L.push([d<0?x+d+w/2:x,z,w,h,q,-a,0]);d+=w+(rnd()<.12?4:.4);}
  for(let i=0;i<46;i++){const d=rnd()*P.length,s=rnd()<.5?-1:1,[x,z]=spot(d,s*(44+rnd()*60));let ok=true;for(let k=0;k<P.length;k+=12)if(Math.hypot(P[k][0]-x,P[k][1]-z)<34)ok=false;if(ok)L.push([x,z,18,26+rnd()*44,18,0,0]);}
  K.block(L,g,{ground:0,bears:.6,shops:1});
  const k=new Kit(),lampM=lit(0xffd8a0,2);for(let s=14,i=0;s<P.length-90;s+=30,i++){const q=i%2?1:-1,[x,z,h]=spot(s,q*6.9),m=new THREE.Matrix4().makeRotationY(-h).setPosition(x,0,z);k.m=m;k.box(METAL,.14,6.4,.14,0x2a3040,0,3.2,0);k.box(METAL,.12,.1,2,0x2a3040,0,6.35,-q*.95);k.m=null;const[a,b,c]=spot(s,q*5.1),t=bx(.24,.07,.7,lampM,a,6.28,b,g);t.rotation.y=-c;flare(0xffc080,2.6,a,6.2,b,g,.5);X.shine(g,[a,6.2,b],0xffb468,.62,1.3);pool(0xffb468,13,13,...((u)=>[u[0],.03,u[1]])(spot(s,q*3.2)),g,.36);}
  {const M=[];for(let s=40,i=0;s<580;s+=47,i++){const q=i%2?1:-1,[x,z,h]=spot(s,q*9.74);M.push([i%8,x,2.6,z,-h+(q>0?N:0),2.2]);}g.add(posters(M,.5));}
  /* ---- the vans ---- */
  const side=tex(512,256,(x,w,h)=>{x.fillStyle='#dfe7f2';x.fillRect(0,0,w,h);x.fillStyle='#1f5fae';x.fillRect(0,196,w,60);face(x,104,108,60,'#1f5fae','#dfe7f2');word(x,'FUZZ TECH',330,78,'900 62px "Arial Narrow",sans-serif','#1f5fae',310);word(x,'delivering a good night',330,136,'italic 30px sans-serif','#40597c',320);word(x,'NOBODY SIGNED FOR IT',256,228,'bold 27px sans-serif','#dfe7f2',480);}),back=tex(256,256,(x,w,h)=>{x.fillStyle='#d5deea';x.fillRect(0,0,w,h);x.fillStyle='rgba(20,30,50,.5)';x.fillRect(126,0,4,h);face(x,128,100,52,'#1f5fae','#d5deea');word(x,'DO NOT WAKE',128,206,'900 30px "Arial Narrow",sans-serif','#1f5fae',210);});
  const vanK=new Kit(),vanG=new THREE.Group();{const w=0xd5deea;vanK.box(PAINT,4.1,2.1,2.1,w,-.55,1.55,0);vanK.box(PAINT,1.35,1.25,2.02,w,2.1,1.1,0);vanK.box(PAINT,.7,.75,1.9,w,1.75,2.05,0,0,0,-.5);vanK.box(GLASS,.04,.78,1.7,0,2.3,1.98,0,0,0,.62);vanK.box(DARK,5.3,.22,2.12,0x15181f,.1,.5,0);vanK.box(DARK,.1,.4,1.9,0x15181f,2.8,.62,0);const t=new THREE.CylinderGeometry(.38,.38,.26,20);for(const x of[-1.75,1.85])for(const s of[-1,1]){vanK.add(DARK,t,0x0d0e12,x,.38,s*.95,E);vanK.add(METAL,new THREE.CylinderGeometry(.2,.2,.28,14),0x8a94a4,x,.38,s*.95,E);}
    vanK.box(DARK,.6,.12,1.2,0x15181f,-.4,2.66,0);vanK.build(vanG);const sm=std(0xffffff,{map:side,roughness:.4,emissive:0xffffff,emissiveMap:side,emissiveIntensity:.16});for(const s of[-1,1]){const q=mesh(new THREE.PlaneGeometry(3.9,1.95),sm,-.55,1.6,s*1.062,vanG);q.rotation.y=s>0?0:N;}const q=mesh(new THREE.PlaneGeometry(1.95,1.95),std(0xffffff,{map:back,emissive:0xffffff,emissiveMap:back,emissiveIntensity:.16}),-2.61,1.6,0,vanG);q.rotation.y=-E;}
  // [s, o, speed (0: parked, minus: coming at you)]
  const VANS=[[62,2.7,0],[104,-2.7,0],[140,2.7,0],[172,2.7,0],[206,-2.7,0], [292,2.6,4.2],[330,-2.6,-5],[356,2.6,4.2],[392,-2.6,-5]];
  const w3=new THREE.Vector3(),at_=(q,x,y,z)=>{w3.set(x,y,z).applyAxisAngle(up_,q.rotation.y).add(q.position);return[w3.x,w3.y,w3.z];},up_=new THREE.Vector3(0,1,0);
  const vans=VANS.map(([s,o,v],i)=>{const q=vanG.clone();q.traverse(m=>{m.matrixAutoUpdate=true;});g.add(q);const back_=v>=0,am=[-1,1].map(m=>flare(0xffa020,.8,back_?-2.66:2.86,.95,m*.88,q,0)),hd=[-1,1].map(m=>flare(v<0?0xfff0d0:0xff2030,v<0?1.5:.7,v<0?2.9:-2.66,v<0?.75:.7,m*.72,q,v?.9:0));if(v<0)pool(0xffe0b0,8,4,6.2,.06,0,q,.4);const sh=mesh(new THREE.PlaneGeometry(7,3.6).rotateX(-E),softShadow(),0,.03,0,q);sh.renderOrder=1;const V_={s0:s,s,o,v,g:q,am,hd,zone:v?1:0};if(v)for(const m of[-1,1])X.shine(g,()=>q.visible&&at_(q,v<0?2.9:-2.66,.8,m*.72),v<0?0xfff0d0:0xff2030,v<0?.2:.5,.7);return V_;});
  /* ---- the gantries: one bear on each, with a light ---- */
  const GAN=[[474,0,1.05],[518,2,1.25],[562,4,1.25]],gan=GAN.map(([s,p,w])=>{const q=new THREE.Group();put(q,s,0);g.add(q);const kk=new Kit();for(const m of[-1,1])kk.box(METAL,.3,6.4,.3,0x3a4458,0,3.2,m*6.9);kk.box(METAL,.4,.5,14.1,0x3a4458,0,6.4,0);kk.box(DARK,1.1,.12,1.6,0x20283a,-.2,6.7,0);kk.build(q);const m=mesh(new THREE.PlaneGeometry(6.6,.9),lit(0xffffff,1.15,{map:tex(720,98,(x,W,h)=>{x.fillStyle='#07140f';x.fillRect(0,0,W,h);word(x,'DRIVERS SHOULD BE ASLEEP',W/2,52,'900 48px "Arial Narrow",sans-serif','#ffb84a',680);})}),-.24,6.4,0,q);m.rotation.y=-E;
    const disc=mesh(new THREE.CircleGeometry(2.5,32).rotateX(-E),K.signalMat('length(vL.xz)',6,7,7,.62),-9,.05,0,q);disc.renderOrder=3;const c=new THREE.ConeGeometry(1,1,28,1,true).translate(0,-.5,0),cone=mesh(c,K.signalMat('-vL.y',1.6,34,8,.13,true),-.9,7.4,0,q);cone.frustumCulled=false;return{s,p,w,g:q,disc,cone,o:0,bear:null};});
  for(let s=26,i=0;s<590;s+=41,i++){const q=i%2?-1:1,[x,z,h]=spot(s,q*8.7),n=X.neon(g,i,x,4.6+(i%3)*.9,z,-h-E,.82);k.box(METAL,.08,.08,.08,0x2a3040,x,4.6,z);X.shine(g,[n[1],n[2],n[3]],n[0],.42,1.7);}
  for(const[s,o]of[[34,-1.4],[88,3.6],[160,-3.4],[222,1.2],[300,.3],[372,-.4],[446,3.8],[498,-3.9],[545,.4],[590,3]]){const[x,z]=spot(s,o);X.steam(g,x,0,z);}
  for(let s=8,i=0;s<600;s+=13+rnd()*17,i++){const q=rnd()<.5?-1:1,[x,z,h]=spot(s,q*(7.4+rnd()*1.6)),m=new THREE.Matrix4().makeRotationY(-h+rnd()*.4).setPosition(x,.16,z);k.m=m;const t=i%4;if(t===0){k.box(DARK,.62,.95,.62,0x2f4a44,0,.48,0);k.box(DARK,.7,.08,.7,0x3c5a54,0,.99,0,0,0,.06);}else if(t===1){k.add(METAL,new THREE.CylinderGeometry(.13,.16,.62,10),0xa03428,0,.31,0);k.add(METAL,new THREE.SphereGeometry(.15,10,8),0xa03428,0,.64,0);k.box(METAL,.44,.12,.12,0xa03428,0,.42,0);}else if(t===2){for(const[a,b,c]of[[0,0,.34],[.5,.1,.28],[.2,.4,.3]])k.add(DARK,new THREE.SphereGeometry(c,10,8),0x181b24,a,c*.8,b,0,0,0,1,.85,1);}else{k.box(PAINT,.5,1.05,.4,0x24507e,0,.62,0);k.box(DARK,.4,.3,.02,0x0c1018,0,.8,.21);}k.m=null;}
  k.build(g);const end=at(P.length-1),tw=K.tower(g,end[0]+Math.cos(end[2])*170,0,end[1]+Math.sin(end[2])*170,2.2);
  const ready=Promise.all(gan.map(q=>K.sitter(q.g,-.3,6.78,0,-E,.62).then(b=>{q.bear=b;})));
  /* ---- the car ---- */
  const C={s:0,o:2.6,a:0,v:0,steer:0,gone:0,x:0,z:0,h:0};let zt=0;
  function begin(i){C.s=STARTS[i]+8;C.o=2.6;C.a=0;C.v=i?8:3;C.steer=0;zt=0;for(const v of vans)v.s=v.s0;for(const q of gan)q.seen=false;}
  // X: -1 left to 1 right, Z: 1 = pulling back. Returns what happened: 'bump' (hard), 'rub', or ''. zone: which stretch he is on
  const zone=()=>C.s>=STARTS[2]?2:C.s>=STARTS[1]?1:0;
  function step(dt,X,Z){let hit='';const i=zone(),was=zt;zt=was+dt;
    const top=Z>.3?mix(CRUISE,3,cl((Z-.3)/.6)):CRUISE*(Z<-.4?1.16:1);C.v+=(top-C.v)*(1-Math.exp(-(Z>.3?2.2:.9)*dt));
    C.steer+=(X-C.steer)*(1-Math.exp(-9*dt));const want=C.steer*.36;C.a+=(want-C.a)*(1-Math.exp(-4.6*dt)); // let go and it straightens up by itself
    C.s+=C.v*Math.cos(C.a)*dt;C.o+=C.v*Math.sin(C.a)*dt;C.gone+=C.v*dt;
    if(Math.abs(C.o)>EDGE-.95){const s=Math.sign(C.o);if(C.a*s>.08&&C.v>6)hit='rub';C.o=s*(EDGE-.95);if(C.a*s>0)C.a*=1-Math.min(1,dt*9);C.v-=C.v*.5*dt;}
    for(const v of vans){if(v.v&&(i>=1||C.s>STARTS[1]-20))v.s+=v.v*dt;const ds=v.s-C.s,d=v.o-C.o;if(Math.abs(ds)<4.9&&Math.abs(d)<1.95){const px=1.95-Math.abs(d),ps=4.9-Math.abs(ds);if(px<ps*.7){C.o-=Math.sign(d)*px;C.a*=.3;hit=hit||(C.v>6?'bump':'rub');}else if(ds>0){const r=C.v-v.v;C.s=v.s-4.92;C.v=Math.min(C.v,Math.max(-1.5,-1.5+v.v*.4));if(r>4)hit='bump';}C.o=cl(C.o,-EDGE+.95,EDGE-.95);}}
    return hit;}
  // is he in one of the lights?
  const lit_=()=>{for(const q of gan){const ds=C.s-(q.s-9),d=C.o-q.o;if(Math.hypot(Math.max(0,Math.abs(ds)-1.6),Math.max(0,Math.abs(d)-.7))<2.35)return true;}return false;};
  const v3=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),q4=new THREE.Quaternion();
  function draw(dt,t){const p=K.pulse(t,60);tw.userData.tip.scale.setScalar(8+17*p);tw.userData.air.set(t,1);for(const v of vans){v.g.visible=Math.abs(v.s-C.s)<150&&v.s>1&&v.s<P.length-2;if(!v.g.visible)continue;put(v.g,v.s,v.o,v.v?.012*Math.sin(t*9+v.s0):0,v.v<0?N:0);const on=!v.v&&(t*1.3+v.s0)%1<.5?1:0;for(const a of v.am)a.material.opacity=on;}
    for(const q of gan){q.o=2.75*Math.sin(t*q.w+q.p);q.disc.position.z=q.o;v3.set(-8.1,-7.35,q.o);const l=v3.length();q.cone.scale.set(2.5,l,2.5);q.cone.quaternion.copy(q4.setFromUnitVectors(up,v3.clone().normalize().negate()));if(q.bear){q.bear.look(-q.o*.16,.35);q.bear.eyes(1);q.bear.send(t,.7,.7);}}
    const[x,z,h]=at(C.s);C.x=x-Math.sin(h)*C.o;C.z=z+Math.cos(h)*C.o;C.h=h+C.a;}
  return{g,C,begin,step,lit:lit_,draw,zone,at,spot,vans,gan,ready,tower:tw,len:P.length};}
