// CYBERFOX Chapter 3, either side of the showroom. Everything here runs on the lullaby (squad.js):
// West: the toy hall. While the song plays the carousels turn; when it stops the boxes open. Trains do not care. Then beds to bounce on.
// East: the sleep trial, real customers in real beds. While the song plays the speakers send waves along the floor; when it stops the two night nurses are up.
// Then the elevator lobby, where the last stand is. Every stretch is a checkpoint. Add ?room to the address for the showroom alone, as it was.
import * as THREE from 'three';
import {Kit,PAINT,METAL,DARK} from './props.js';
import {posters,notice} from './signs.js';
import {makeTurret} from './turret.js';
import {D} from './hard.js';
const N=Math.PI,E=N/2;
export const X0=-85,LIFTX=66,HW=5,PW=7,LIFT=18;                    // west end, elevator door, half widths, seconds until it comes
const DW=-20.2,DE=20.1,GATE=48,TOP=[7,6.6];
export const CP=[[-82,0],[-69.2,0],[-46.4,0],[-38.9,0],[-17.6,0],[22.4,0],[50.6,0]]; // where he starts again; from 5 on the three locks are open
const ROWS=[-78,-74.6,-71.2,-24.4],RIDES=[[-63.4,1.1,3],[-52.4,-1.35,2]],ARM=4.9,BAR=.45;
const TRAINS=[[-45,1,0],[-40.4,-1,2.1]],TP=4.6,TV=7,TL=5.4;
const BEDS=[[-37.6,-35,.55],[-33.7,-32.2,2.7],[-31.4,-29.4,.55],[-28.6,-27.1,3.3]],SPRING=12.2;
const POPS=[[-14.2,-6.6],[3.1,-8.4],[8.3,7.6],[56.6,-4.6],[62.4,-4.4]],PR=1.95;
const SPK=[28.2,36.2,43.8],WP=2.5,WV=4.4,WR=5.4,LEVER=[47.2,5.6];
export function makeWings(o){
  const{scene,solids,fox,emit,sfx,toast,hurt,camera,cine,lights,resolid,sign}=o;
  const W=new THREE.Group(),P=new THREE.Group(),R=new THREE.Group();scene.add(W,P,R);
  const add=(geo,m,p,x=0,y=0,z=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);p.add(q);return q;},BOX=new THREE.BoxGeometry(),CY=new THREE.CylinderGeometry(1,1,1,18),S=new THREE.SphereGeometry(1,14,10);
  const box=(p,m,w,h,d,x,y,z)=>{const q=add(BOX,m,p,x,y,z);q.scale.set(w,h,d);return q;};
  const block=(x0,x1,z0,z1,top,thin)=>{const s={x0,x1,z0,z1,top,thin};solids.push(s);return s;};
  const lam=c=>new THREE.MeshLambertMaterial({color:c}),glow=(c,a)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:a,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
  const warm=new THREE.MeshBasicMaterial({color:0xffc890}),cold=new THREE.MeshBasicMaterial({color:0xc4dcff}),cue=new THREE.MeshBasicMaterial({color:0x2f7bff,toneMapped:false});
  const wall=o.wallM,ward=lam(0x5d7480),lk=new Kit(),pk=new Kit(),rk=new Kit(),wood=0x4a2c1e,brass=0xa87a34,COL=[0x3d73c4,0xb2445a,0x3d8a5e,0xb98a2e,0x7a4aa0];
  /* ---- walls that hold everything in ---- */
  for(const s of[-1,1]){const z=(a,b)=>s<0?[-b,-a]:[a,b];block(X0-2,DW-.3,...z(HW,13),9);block(DE+.5,LIFTX+3,...z(PW,13),9);block(DW-.5,DW+.32,...z(1.5,13),9);block(DE-.5,DE+.5,...z(1.5,13),9);block(LIFTX-.2,LIFTX+3,...z(1.5,13),9);}
  block(X0-2,X0+.6,-HW,HW,9,true);
  const roofs=[],over=[]; // things overhead: out of the way once they are between the camera and Fox
  const shell=(p,k,a,b,w,h,lamp,wall=o.wallM,wood=0x4a2c1e)=>{const L=b-a,m=(a+b)/2;for(const s of[-1,1]){box(p,wall,L,h,.3,m,h/2,s*(w+.15));k.box(DARK,L,1.1,.08,wood,m,.55,s*(w-.03));k.box(METAL,L,.07,.12,brass,m,1.13,s*(w-.04));box(p,cue,L,.06,.05,m,.1,s*(w-.09));k.box(DARK,L,.26,.2,wood,m,h-.14,s*(w-.1));}
    box(p,wall,L,.3,w*2+.6,m,h+.15,0);for(let x=a+3;x<b-1;x+=6){k.box(DARK,.3,h,.2,wood,x,h/2,w-.08);k.box(DARK,.3,h,.2,wood,x,h/2,-w+.08);k.box(DARK,.3,.3,w*2,wood,x,h-.15,0);for(const z of[-w*.45,w*.45]){k.box(METAL,1.5,.1,.5,brass,x+3,h-.34,z);box(p,lamp,1.3,.05,.32,x+3,h-.41,z);}}};
  shell(W,lk,X0+.4,DW-.2,HW,TOP[0],warm);shell(P,pk,DE+.5,GATE,PW,TOP[1],cold,ward,0x8fa3ac);shell(P,pk,GATE,LIFTX+.1,PW,TOP[1],warm);over.push([box(W,wall,.4,TOP[0],HW*2+.6,X0+.5,TOP[0]/2,0),X0+.5]);add(new THREE.PlaneGeometry(8,11).rotateX(-E),new THREE.MeshBasicMaterial({color:0x05060b}),W,X0-3.6,-.02,0);
  for(const[p,x,w,h,m=wall]of[[W,DW-.45,HW,TOP[0]],[P,DE+.45,PW,TOP[1],ward],[P,LIFTX+.15,PW,TOP[1]]]){over.push([box(p,m,.12,h-3.7,3.2,x,(h+3.7)/2,0),x]);for(const s of[-1,1])box(p,m,.12,h,w-1.5,x,h/2,s*(w+1.5)/2);}
  for(const[k,x,s]of[[lk,DW-.55,-1],[pk,DE+.55,1],[pk,LIFTX+.02,-1]]){for(const q of[-1,1])k.box(METAL,.2,3.7,.22,brass,x,1.85,q*1.6);k.box(METAL,.2,.22,3.4,brass,x,3.75,0);}
  W.add(posters([[1,-80.6,2.7,-HW+.02,0,2.2],[4,-76,2.7,HW-.02,N,2.2],[6,-67.4,2.7,-HW+.02,0,2.2],[2,-57.8,2.7,HW-.02,N,2.2],[5,-46.9,2.7,-HW+.02,0,2.2],[7,-25.8,4.6,HW-.02,N,2]],.3));
  P.add(posters([[5,22.2,2.9,-PW+.02,0,2.2],[1,33.9,3.1,PW-.02,N,2.2],[2,41.9,3.1,-PW+.02,0,2.2],[0,51.6,2.9,-PW+.02,0,2.4],[3,56,2.9,PW-.02,N,2.4],[4,64,2.9,-PW+.02,0,2.2]],.3));
  const plate=(p,w,h,x,y,z,ry,a,b,bg='#2c1712',fg='#ffe3bd')=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d'),H=c.height;g.fillStyle=bg;g.fillRect(0,0,512,H);g.strokeStyle='#c08a3c';g.lineWidth=H*.05;g.strokeRect(0,0,512,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.32}px sans-serif`;g.fillText(a,256,H*.38,470);g.font=`${H*.17}px sans-serif`;g.fillText(b,256,H*.74,470);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),p,x,y,z);m.rotation.y=ry;return m;};
  const hang=(p,k,x,h,a,b)=>{over.push([plate(p,4.4,1.25,x,h-1.15,0,-E,a,b),x]);for(const z of[-1.8,1.8])k.box(METAL,.05,.6,.05,brass,x+.05,h-.4,z);};
  hang(W,lk,-80,TOP[0],'TOY HALL','They wake up when the music stops.');hang(W,lk,-68,TOP[0],'RIDES','For quiet children.');hang(W,lk,-46.2,TOP[0],'TRAINS','They will not stop for you.');hang(W,lk,-38.6,TOP[0],'BEDS','Please try one.');
  hang(P,pk,24.6,TOP[1],'SLEEP TRIAL 4','Real customers. Please do not wake them.');hang(P,pk,GATE+2.6,TOP[1],'ELEVATORS','Control room: top floor.');
  /* ---- a stuffed bear's head, for the boxes ---- */
  const headK=(k,x,y,z,s,c)=>{const e=0xd6b48a;k.add(DARK,S,c,x,y,z,0,0,0,.46*s,.43*s,.42*s);for(const q of[-1,1]){k.add(DARK,S,c,x+q*.36*s,y+.36*s,z-.02,0,0,0,.17*s,.17*s,.1*s);k.add(DARK,S,0xff3a20,x+q*.16*s,y+.08*s,z+.38*s,0,0,0,.065*s,.075*s,.05*s);}k.add(DARK,S,e,x,y-.12*s,z+.33*s,0,0,0,.22*s,.17*s,.17*s);k.add(DARK,S,0x14100e,x,y-.04*s,z+.49*s,0,0,0,.07*s,.05*s,.04*s);};
  const coil=(r,len,n)=>{const c=[];for(let i=0;i<=n*10;i++)c.push(new THREE.Vector3(Math.cos(i*N/5)*r,Math.sin(i*N/5)*r,i/(n*10)*len));return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),n*12,.045,5);};
  /* ---- the boxes along the walls ---- */
  const coilG=coil(.24,1,7),steel=new THREE.MeshStandardMaterial({color:0xcfd6dd,metalness:.8,roughness:.35});
  const jacks=ROWS.map((x,i)=>[-1,1].map(s=>{const c=COL[(i*2+(s>0?1:0))%5];lk.box(PAINT,1.3,1.7,1,c,x,.95,s*(HW-.5));lk.box(METAL,1.4,.1,1.1,brass,x,.12,s*(HW-.5));lk.box(METAL,1.4,.1,1.1,brass,x,1.8,s*(HW-.5));lk.box(DARK,.9,1.1,.04,0x0c0a10,x,1,s*(HW-1.01));
    lk.box(DARK,1.1,.02,HW*2-2,i%2?0x7a2430:0x6a2030,x,.012,0);const g=new THREE.Group(),k=new Kit();headK(k,0,0,0,1.15,c===0xb98a2e?0x8a5a3a:0x6e4a34);k.build(g);const sp=add(coilG,steel,W);g.position.set(x,1.05,s*(HW-1.2));g.rotation.y=s>0?N:0;W.add(g);sp.position.set(x,1.05,s*(HW-1));sp.rotation.y=s>0?N:0;return{g,sp,s};}));
  /* ---- the rides ---- */
  const rides=RIDES.map(([x,w,n],i)=>{block(x-.5,x+.5,-.5,.5,3);const g=new THREE.Group(),k=new Kit();g.position.x=x;W.add(g);k.add(PAINT,CY,COL[i],0,1.4,0,0,0,0,.42,2.8,.42);k.add(METAL,CY,brass,0,.2,0,0,0,0,.62,.4,.62);
    for(let q=0;q<n;q++){const a=q*N*2/n,c=Math.cos(a),s=Math.sin(a);k.box(METAL,ARM,.12,.14,0xd8c08a,c*ARM/2,BAR,-s*ARM/2,0,a,0);for(const r of[2.6,4.3]){const X=c*r,Z=-s*r;k.add(PAINT,S,q%2?0xe8dcc8:0xc7a98a,X,BAR+.12,Z,0,a,0,.2,.24,.42);k.add(PAINT,S,q%2?0xe8dcc8:0xc7a98a,X-s*.4*Math.sign(w),BAR+.36,Z-c*.4*Math.sign(w),0,a,0,.15,.17,.17);}}
    k.build(g);const top=new THREE.Group(),tk=new Kit();g.add(top);roofs.push([top,x]);tk.add(PAINT,new THREE.ConeGeometry(1,1,12),COL[i+1],0,3.7,0,0,0,0,2.2,.9,2.2);for(let q=0;q<12;q++)tk.add(PAINT,S,q%2?0xffe2b0:COL[i+1],Math.cos(q*N/6)*2.1,3.2,Math.sin(q*N/6)*2.1,0,0,0,.12,.12,.12);tk.build(top);
    const ring=add(new THREE.RingGeometry(ARM-.12,ARM,48).rotateX(-E),glow(0xffb060,.35),W,x,.03,0);return{g,x,w,n,a:i,ring,v:0};});
  /* ---- the trains ---- */
  const bulbs=[];
  const trains=TRAINS.map(([x,d,off],i)=>{for(const s of[-1,1]){lk.box(METAL,.08,.07,HW*2,0x9aa4ae,x+s*.5,.05,0);lk.add(DARK,CY,0x050406,x,1,s*(HW-.06),E,0,0,1.15,.1,1.15);lk.box(DARK,2.3,1,.1,0x050406,x,.5,s*(HW-.06));lk.add(METAL,new THREE.TorusGeometry(1.2,.09,6,20,N),brass,x,1,s*(HW-.12));}for(let z=-4.6;z<5;z+=.7)lk.box(DARK,1.5,.05,.24,0x5a3a26,x,.025,z);
    for(const s of[-1,1]){lk.box(METAL,.09,1.9,.09,0x59636f,x-1.35,.95,s*3.6);const m=new THREE.MeshBasicMaterial({color:0x401008});add(S,m,W,x-1.35,2,s*3.6).scale.setScalar(.15);bulbs.push([m,i]);}
    const g=new THREE.Group(),k=new Kit();k.box(PAINT,1.1,.75,1.5,COL[i],0,.72,-.85);k.add(PAINT,CY,COL[i+1],0,.95,-.55,E,0,0,.42,1,.42);k.box(PAINT,1.05,1.1,.6,COL[i],0,1.15,-1.35);k.box(PAINT,1.25,.1,.8,brass,0,1.74,-1.35);k.add(DARK,CY,0x20242e,0,1.5,-.3,0,0,0,.13,.5,.13);k.add(METAL,CY,0xffe2a0,0,1,-.02,E,0,0,.16,.06,.16);
    for(let c=0;c<2;c++){const z=-2.75-c*1.75;k.box(PAINT,1.1,.55,1.5,COL[(i+2+c)%5],0,.6,z);headK(k,-.2,1.2,z-.2,.8,0x8a5a3a);headK(k,.25,1.15,z+.35,.7,0x6e4a34);}
    for(let z=-.4;z>-5.3;z-=.75)for(const s of[-1,1])k.add(METAL,CY,0x2c343e,s*.52,.22,z,0,0,E,.2,.1,.2);k.build(g);g.rotation.y=d>0?0:N;g.position.x=x;W.add(g);return{g,x,d,off,f:99};});
  /* ---- beds to bounce on ---- */
  const bedM=[0x2f6fd0,0xa04a86,0x3d8a5e,0x2f6fd0].map(lam),sheets=[];
  BEDS.forEach(([a,b,y],i)=>{const x=(a+b)/2,w=b-a;block(a,b,-HW,HW,y);if(y>1){lk.box(PAINT,w-.04,y-.3,HW*2,wood,x,(y-.3)/2,0);for(let z=-4;z<5;z+=2){lk.box(PAINT,.05,y-1,1.6,0x6a4028,a+.01,y/2-.1,z);lk.box(PAINT,.05,y-1,1.6,0x6a4028,b-.01,y/2-.1,z);}}
    const m=box(W,bedM[i],w,.34,HW*2,x,y-.17,0);sheets.push({m,y,k:0});lk.box(PAINT,w+.04,.1,HW*2,0xe8dcc8,x,y-.3,0);if(y<1)for(const z of[-3.3,0,3.3]){lk.box(PAINT,.5,.14,1.3,0xe8dcc8,a+.35,y+.06,z);lk.box(DARK,w,.02,.05,0x1c2430,x,y+.005,z+1.65);}});
  for(let z=-3.6;z<4;z+=2.4)for(const x of[-36.2,-30.4])for(let i=0;i<3;i++)add(new THREE.ConeGeometry(.24,.3,3),glow(0x9fd0ff,.32),W,x,1.3+i*.5,z);
  /* ---- boxes standing in the open: keep off the ring while they are up ---- */
  const pops=POPS.map(([x,z],i)=>{const p=x>DE?P:R,k=x>DE?pk:rk;block(x-.45,x+.45,z-.45,z+.45,.95);k.box(PAINT,.9,.85,.9,COL[i%5],x,.45,z);k.box(METAL,1,.08,1,brass,x,.9,z);const g=new THREE.Group(),h=new THREE.Group(),kk=new Kit();headK(kk,0,0,0,1,0x7a4e34);kk.build(h);g.position.set(x,.95,z);p.add(g);const sp=add(coilG,steel,g);sp.rotation.x=-E;g.add(h);
    const rm=glow(0xff4030,.5),r=add(new THREE.RingGeometry(PR-.09,PR,40).rotateX(-E),rm,p,x,.035,z);return{x,z,g,h,sp,r,rm,k:0};});
  /* ---- the sleep trial ---- */
  const skin=[0xd8a07c,0x8a5a3c,0xe2b894,0xb47a54],hair=[0x2a1c14,0x6a3a20,0xb0b0b0,0xc08a40];let n=0;
  for(const s of[-1,1])for(let i=0;i<6;i++){const x=24.2+i*3.9,z=s*5.35;block(x-.95,x+.95,z-1.55,z+1.55,.78);n++;
    pk.box(METAL,1.9,.12,3.1,0xaeb8c4,x,.4,z);for(const a of[-1,1])for(const b of[-1,1])pk.box(METAL,.08,.4,.08,0x59636f,x+a*.88,.2,z+b*1.48);pk.box(PAINT,1.8,.26,3,0xe8e4dc,x,.58,z);pk.box(METAL,1.9,1,.08,0xaeb8c4,x,.95,s*6.88);pk.box(PAINT,1.3,.18,.6,0xf6f2ea,x,.78,s*6.4);
    pk.add(PAINT,S,skin[n%4],x+.05,.98,s*6.25,0,0,0,.24,.22,.26);pk.add(PAINT,S,hair[(n*3)%4],x+.05,1.03,s*6.38,0,0,0,.27,.24,.24);for(const q of[-1,1])pk.add(PAINT,S,0x3aa0ff,x+.05+q*.25,.98,s*6.24,0,0,0,.07,.12,.12);
    pk.add(DARK,S,COL[n%5],x,.78,s*5.2,0,0,0,.62,.36,1.1);pk.box(DARK,1.84,.1,2.1,COL[n%5],x,.75,s*4.9);headK(pk,x-.5,1.1,s*5.75,.42,0x8a5a3a);
    box(P,cold,.5,.3,.05,x,2,s*6.93);pk.box(DARK,.62,.42,.06,0x11151c,x,2,s*6.97);}
  const face=plate(P,3.6,1.5,34,4.2,-PW+.05,0,'11 OF 12 DID NOT WAKE','Number 7 opened one eye. It has been noted.','#07131f','#9fe0ff');{const q=notice(3,4);q.position.set(34,4.6,PW-.05);q.rotation.y=N;P.add(q);const h=notice(3,3.8);h.position.set(-53,TOP[0]-1.25,0);h.rotation.y=-E;W.add(h);over.push([h,-53]);for(const z of[-1.7,1.7])lk.box(METAL,.05,.6,.05,brass,-52.95,TOP[0]-.4,z);}
  const spk=SPK.map((x,i)=>{const sl=block(x-.55,x+.55,-.55,.55,2.4),k=new Kit(),g=new THREE.Group();k.box(PAINT,1,2.3,1,0x2a3038,0,1.15,0);k.box(METAL,1.12,.1,1.12,brass,0,2.34,0);k.box(DARK,1.2,.14,1.2,0x11151c,0,.07,0);for(let q=0;q<4;q++)for(const y of[.75,1.6]){const a=q*E;k.add(METAL,new THREE.TorusGeometry(.32,.05,6,18),0xaeb8c4,Math.sin(a)*.52,y,Math.cos(a)*.52,0,a,0);k.add(DARK,S,0x0a0c10,Math.sin(a)*.47,y,Math.cos(a)*.47,0,0,0,.24,.24,.24);}k.build(g);g.position.x=x;P.add(g);
    const wm=glow(0x6fb8ff,.8),w=add(new THREE.RingGeometry(.9,1,56).rotateX(-E),wm,P,x,.09,0),wall=add(new THREE.CylinderGeometry(1,1,.34,56,1,true),glow(0x4f9cff,.4),P,x,.18,0);return{x,g,w,wm,wall,on:true,o:i*.8,sl};});
  // the door to the lobby and its lever
  const gate=new THREE.Group();{const k=new Kit();k.box(PAINT,.3,4,3,0x39434f,0,2,0);k.box(METAL,.34,.12,2.6,brass,0,2.6,0);k.box(METAL,.34,.12,2.6,brass,0,1.2,0);k.build(gate);gate.position.set(GATE,0,0);P.add(gate);}
  const gateS={x0:GATE-.25,x1:GATE+.25,z0:-1.5,z1:1.5,top:9};for(const s of[-1,1]){block(GATE-.25,GATE+.25,s<0?-PW:1.5,s<0?-1.5:PW,9);box(P,wall,.2,TOP[1],PW-1.5,GATE+.12,TOP[1]/2,s*(PW+1.5)/2);box(P,ward,.2,TOP[1],PW-1.5,GATE-.12,TOP[1]/2,s*(PW+1.5)/2);pk.box(METAL,.5,4,.2,brass,GATE,2,s*1.55);}for(const[m,d]of[[wall,.12],[ward,-.12]])over.push([box(P,m,.2,TOP[1]-4,3,GATE+d,(TOP[1]+4)/2,0),GATE]);
  const lev=new THREE.MeshBasicMaterial({color:0xff4030});pk.box(PAINT,.16,1.1,.8,0x39434f,GATE-.28,1.4,LEVER[1]);pk.box(METAL,.1,.4,.12,0xc22a1c,GATE-.42,1.25,LEVER[1]+.18);box(P,lev,.05,.22,.22,GATE-.38,1.6,LEVER[1]-.18);const beaconL=add(new THREE.CylinderGeometry(.45,.45,3.2,18,1,true),glow(0xff5040,.13),P,GATE-.9,1.6,LEVER[1]);
  // the way out of the showroom
  const slab=new THREE.Group();{const k=new Kit();k.box(PAINT,.24,3.6,3,0x4a3a34,0,1.8,0);k.box(METAL,.28,.1,2.6,brass,0,2.5,0);k.box(METAL,.28,.1,2.6,brass,0,1.1,0);k.build(slab);slab.position.set(DE,0,0);R.add(slab);}const outS={x0:DE-.5,x1:DE+.5,z0:-1.5,z1:1.5,top:9};
  /* ---- the lobby ---- */
  for(const s of[-1,1]){block(53.2,54.6,s*3.4-.7,s*3.4+.7,9);pk.box(DARK,1.4,TOP[1],1.4,wood,53.9,TOP[1]/2,s*3.4);pk.box(METAL,1.5,.1,1.5,brass,53.9,1.2,s*3.4);pk.box(METAL,1.5,.1,1.5,brass,53.9,3.2,s*3.4);}
  for(const[x,z,y,s,c,t]of[[61.2,3.7,0,1.5,0x3d73c4,'Z'],[58.6,4.2,0,1.5,0xb98a2e,'Z'],[63.9,4.3,0,1.5,0x3d8a5e,'Z'],[57,4.2,0,1.5,0x7a4aa0,'Z'],[57,4.2,1.5,1.3,0xb2445a,'!']] /* clear of the wall, so a bear can walk all the way round them: nowhere here is safe to stand and wait */ /* the sentry sees over all of them but the one behind the ! */){block(x-s/2,x+s/2,z-s/2,z+s/2,y+s);const cv=document.createElement('canvas');cv.width=cv.height=128;const q=cv.getContext('2d');q.fillStyle='#'+c.toString(16).padStart(6,'0');q.fillRect(0,0,128,128);q.lineWidth=12;q.strokeStyle='#f4ead8';q.strokeRect(8,8,112,112);q.fillStyle='#f4ead8';q.font='bold 84px sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(t,64,70);const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;box(P,new THREE.MeshLambertMaterial({map:tx}),s,s,s,x,y+s/2,z);}
  const sentry=makeTurret({g:P,fox,solids,emit,sfx,camera,hurt:(x,z)=>hurt(fox.x-x,fox.z-z,'dart'),at:[GATE+.9,4.9,0],dir:1,lead:.6,aim:.9,forget:1});
  lk.build(W);pk.build(P);rk.build(R);
  /* ---- state ---- */
  let pt=0,js=0,cp=0,outOpen=false,outK=0,gateOpen=false,gk=0,hold=false,hk=0,onBed=-1,far=false,wt=0;
  const put=(s,on)=>{const i=solids.indexOf(s);if(on&&i<0)solids.push(s);else if(!on&&i>=0)solids.splice(i,1);else return;resolid();};
  const zap=(x,z,why)=>hurt(x,z,why),song=()=>o.song();
  // how far out a row's bears are, 0 to 1. One second's grace when the song stops, then a shake before each lunge
  const cyc=i=>js<.9?-1:(js-.9+i*.6)%2.1,ext=i=>{const k=cyc(i);return song()||k<0?0:k<.45?0:k<.6?(k-.45)/.15:k<1.1?1:k<1.4?1-(k-1.1)/.3:0;};
  const front=q=>-HW-1+TV*((pt+q.off)%TP); // the engine's nose, along its own way
  const wave=q=>{const k=(wt+q.o)%WP;return k*WV+.6;};
  function reset(full){hold=false;hk=0;pt=0;wt=0;js=0;onBed=-1;if(full){cp=0;gateOpen=false;sentry.repair();for(const q of spk){q.on=true;}}if(cp<6)gateOpen=false;gk=gateOpen?1:0;outOpen=o.locks()===3&&cp>=5;outK=outOpen?1:0;put(gateS,!gateOpen);put(outS,!outOpen);if(sentry.alive)sentry.sleep();}
  function checkpoint(){for(let i=CP.length-1;i>cp;i--)if(fox.x>CP[i][0]&&fox.grounded&&fox.y<.3&&(i<5||outOpen)){cp=i;toast('CHECKPOINT');return;}}
  const nearLever=()=>!gateOpen&&fox.x<GATE&&Math.hypot(fox.x-LEVER[0],fox.z-LEVER[1])<1.7;
  function update(dt){const f=fox,on=song(),lift=o.lift();pt+=dt;checkpoint();js=on?0:js+dt;if(on)wt+=dt;
    if(outOpen)outK=Math.min(1,outK+dt/1.1);if(gateOpen)gk=Math.min(1,gk+dt/1.1);
    const hit=()=>f.inv<=0&&!o.away();
    // beds: a jump off one goes twice as high
    const b=f.grounded?BEDS.findIndex(q=>f.x>q[0]-.35&&f.x<q[1]+.35&&Math.abs(f.y-q[2])<.05):-1;if(!f.grounded&&onBed>=0&&f.vy>6&&f.vy<9){f.vy=SPRING;sheets[onBed].k=1;sfx('jump');onBed=-1;}else if(f.grounded){if(b>=0&&onBed!==b)sheets[b].k=.7;onBed=b;}else if(f.vy<=0)onBed=-1;
    for(const q of rides){const go=on?q.w*(D.see>1?1.15:1):0;q.v+=(go-q.v)*Math.min(1,dt*2.5);q.a+=q.v*dt;const d=Math.hypot(f.x-q.x,f.z);if(Math.abs(q.v)>.3&&d<ARM+.1&&f.y<BAR&&hit()){const a=Math.atan2(-f.z,f.x-q.x),w=N*2/q.n,r=((a-q.a)%w+w)%w,e=Math.min(r,w-r)*d;if(e<.3){const k=Math.sign(q.v);zap(f.x+k*f.z/d,f.z-k*(f.x-q.x)/d,'ride');}}}
    ROWS.forEach((x,i)=>{const e=ext(i),q=jacks[i];if(e>.1&&!q.s){q.s=true;if(Math.abs(f.x-x)<14)sfx('pop',.5);}else if(!e)q.s=false;if(e>.15&&f.y<1.9&&Math.abs(f.x-x)<.62&&Math.abs(f.z)>HW-1-e*(HW-1)-.3&&hit())zap(x+(f.x<x?1:-1),f.z,'jack');});
    for(const q of trains){const z=front(q)*q.d,a=q.d>0?z-TL:z,c=q.d>0?z:z+TL,was=q.f;q.f=(pt+q.off)%TP;if(q.f<was&&Math.abs(f.x-q.x)<12)sfx('beep',.5);if(Math.abs(f.x-q.x)<.95&&f.z>a-.3&&f.z<c+.3&&f.y<1.7&&hit())zap(q.x+(f.x<q.x?1:-1),f.z,'train');}
    for(const q of pops){const up=!on&&js>.9;q.k+=((up?1:0)-q.k)*Math.min(1,dt*9);if(up&&q.k>.6&&f.y<1.4&&Math.hypot(f.x-q.x,f.z-q.z)<PR&&hit()){zap(q.x,q.z,'jack');sfx('pop',.6);}}
    if(on&&f.x>DE)for(const q of spk){if(!q.on)continue;const r=wave(q);if(r<WR&&f.y<.3&&Math.abs(Math.hypot(f.x-q.x,f.z)-r)<.26&&hit())zap(q.x,0,'wave');}
    const near=lift>0&&lift<LIFT-8&&f.x>GATE+1;if(near&&sentry.mode==='sleep')sentry.wake(.6);else if(!near&&sentry.alive&&sentry.mode!=='sleep')sentry.nap();
    const a=pt*1.7;sentry.update(dt,{x:Math.max(51.5,f.x-.6+2*Math.sin(a)),z:f.z*.7+2*Math.sin(a*.63),range:20,fast:4});
    if(hold){if(!nearLever()){hold=false;hk=0;}else if((hk+=dt/1.6)>=1){hold=false;hk=0;gateOpen=true;sfx('unlock');cine.play('lobby',[{p:[42.6,3.2,1.8],l:[GATE,2,0],s:1,do(){put(gateS,false);sfx('door');toast('The door is open');}}]);}}
  }
  function openOut(){if(outOpen)return;outOpen=true;put(outS,false);sfx('door');}
  function draw(T,f){const c=camera.position;W.visible=c.x<DW+2||fox.x<DW+4;P.visible=c.x>DE-7||outOpen&&c.x>0;R.visible=c.x>-26&&c.x<24;const on=song(),warn=on&&o.songT()>8.4&&Math.sin(T*14)>0;cue.color.setHex(!on||warn?0xff3048:0x2f7bff);
    for(const[m,x]of over)m.visible=!(c.x<x+.6&&fox.x>x-.3||c.x>x-.6&&fox.x<x+.3);for(const[m,x]of roofs)m.visible=Math.abs(c.x-x)>3.2&&!(c.x<x+2.6&&fox.x>x-2.6); // a ride's roof is wide
    outS.thin=fox.x>DE+.5;gateS.thin=fox.x>GATE+.25;slab.visible=!(c.x<DE+.6&&fox.x>DE-.3||outK>.5&&c.x>DE-.6&&fox.x<DE+.3);gate.visible=!(c.x<GATE+.6&&fox.x>GATE-.3||gk>.5&&c.x>GATE-.6&&fox.x<GATE+.3); // past a door, the camera may stay on the other side of it
   slab.position.y=outK*3.65;gate.position.y=gk*4.05;
    if(W.visible){rides.forEach(q=>{q.g.rotation.y=q.a;q.ring.material.opacity=Math.abs(q.v)>.3?.45:.12;q.ring.material.color.setHex(Math.abs(q.v)>.3?0xff5a40:0x6fb8ff);});
      ROWS.forEach((x,i)=>{const e=ext(i),k=cyc(i),sh=!on&&k>=0&&k<.45?Math.sin(T*60)*.05:0;for(const q of jacks[i]){const L=.2+e*(HW-1.35);q.g.position.z=q.s*(HW-1-L);q.g.position.x=x+sh;q.g.visible=e>0||sh!==0;q.sp.visible=e>0;q.sp.scale.set(1,1,L);q.g.rotation.z=Math.sin(T*9)*.12*e;}});
      for(const q of trains){q.g.position.z=front(q)*q.d;}for(const[m,i]of bulbs){const k=(pt+TRAINS[i][2])%TP;m.color.setHex((k<2.3||k>TP-.8)&&Math.sin(T*16)>0?0xff4020:0x401008);}
      for(const s of sheets){s.k*=.9;s.m.position.y=s.y-.17-s.k*.16;}}
    for(const q of pops){const k=q.k,a=T*4+q.x;q.h.position.set(Math.sin(a)*1.25*k,.15+.55*k,Math.cos(a)*1.25*k);q.h.rotation.y=a;q.h.visible=q.sp.visible=k>.05;q.sp.lookAt(q.g.localToWorld(v.copy(q.h.position)));q.sp.scale.set(1,1,Math.max(.1,q.h.position.length()));q.rm.opacity=.1+.5*k;q.rm.color.setHex(k>.3||warn?0xff4030:0x6fb8ff);}
    if(P.visible){for(const q of spk){const r=wave(q),s=on&&q.on&&r<WR;q.w.visible=q.wall.visible=s;if(s){q.w.scale.set(r,1,r);q.wall.scale.set(r,1,r);const k=1-Math.max(0,r-WR+1.2)/1.2;q.wm.opacity=.85*k;q.wall.material.opacity=.4*k;}q.g.scale.setScalar(1+(s?.02*Math.max(0,Math.sin(T*12)):0));}
      lev.color.setHex(gateOpen?0x30ff80:0xff4030);beaconL.visible=!gateOpen;}
    sentry.draw(P.visible&&c.x>GATE-1,T);
    const[a,b]=lights;if(fox.x<DW-1.5){a.color.setHex(0xffb070);a.position.set(fox.x+5,5,-1.5);b.color.setHex(0xff8a60);b.position.set(fox.x-6,4.6,2);}else if(fox.x>DE+1.5){a.color.setHex(0xa8c8ff);a.position.set(fox.x+5,4.8,-2.5);b.color.setHex(0xffb070);b.position.set(fox.x-7,4.6,3);}else o.home();if(fox.x<DW-1.5||fox.x>DE+1.5){a.intensity=60*f;b.intensity=44*f;}
  }
  const v=new THREE.Vector3();
  function goal(){const x=fox.x,on=song();
    if(x<-69.6)return on?['t1a','Through the toy hall','The boxes are shut while the lullaby plays']:['t1b','The boxes are awake','Watch for the shake. Go after they pull back'];
    if(x<-46.8)return on?['t2a','Get past the rides','Jump the bars. They only turn while it plays']:['t2b','The rides have stopped','Go now'];
    if(x<-39.4)return['t3','Cross the tracks','You can wait between them'];
    if(x<-26.8)return['t4','Over the beds','Jump off a bed and you go twice as high'];
    if(x<DW-.2)return['t5','Into the showroom',''];
    if(o.locks()===3&&!outOpen)return x>DE-4?['d0','Open the door','']:['d1','All three locks are open','Far end of the hall'];
    if(x>DE+.5&&x<GATE&&!gateOpen)return on?['w1','Get to the red switch','Jump the sound, or get up on a bed']:['w2','The nurses are up','Stay out of sight. The speakers are off'];
    if(outOpen&&x<GATE)return['w3','To the elevators',''];
    return null;}
  const nearOut=()=>!outOpen&&fox.x>DE-3.6&&fox.x<DE&&Math.abs(fox.z)<2.8;
  reset(true);
  return{reset,update,draw,goal,sentry,CP,wind:0,bar:0,rides,trains,spk,pops,ROWS,BEDS,TRAINS,ext,front,wave,cyc,get cp(){return cp;},set cp(q){cp=q;},get inOpen(){return true;},get outOpen(){return outOpen;},get gateOpen(){return gateOpen;},set gateOpen(q){gateOpen=q;gk=q?1:0;put(gateS,!q);},openOut,
    get bar(){return hold?hk:-1;},hall:()=>fox.x<DW-1||fox.x>DE+1,axis:()=>fox.x<DW-1||fox.x>DE+1?E:undefined,
    dorm:g=>g.i<4?fox.x<-40:!outOpen,blast(x,z){if(sentry.hit(x,z))toast('Sentry down');for(const q of spk)if(q.on&&Math.hypot(q.x-x,z)<2.8){q.on=false;toast('Speaker down');sfx('down');for(let i=0;i<20;i++)emit('elec',q.x,1.6,0,(Math.random()-.5)*6,Math.random()*4,(Math.random()-.5)*6,.6,.12,9);}},
    WHY:{jack:'You woke the toys',ride:'The ride got you',train:'The train got you',wave:'You dozed off',dart:'You dozed off',blast:'That was your own grenade',burn:'You caught fire'},
    use(){if(nearLever()){if(!hold){hold=true;hk=0;sfx('fuse');}return true;}if(nearOut()){const n=o.locks();if(n===3)openOut();else{toast(n+' of 3 locks open');sfx('deny');}return true;}return false;},
    prompt(){if(hold)return['',false];if(nearLever())return['USE: open the lobby',true];if(nearOut()){const n=o.locks();return[n===3?'USE: open the door':n+' of 3 locks open',n===3];}return null;}};
}
