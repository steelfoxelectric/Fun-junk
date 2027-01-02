// CYBERFOX Chapter 4: the control room, top of Fuzz Tech Tower. The room, the signal, the three switches and Number One, the first bear.
// Movement, camera, rifle and the ordinary bears are in squad.js; everything special to this chapter is here.
import {D} from './hard.js';
import {notice} from './signs.js';
import {makeFilm} from './film4.js';
const N=Math.PI,E=Math.PI/2,S_=0,W=-Math.PI/2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const ID=4,TITLE='The Control Room',BLURB='Chapter 4. Whatever you do, stay awake.',CALL=[],GOAL='Shut off the signal',INTRO=null;
export const WINGS=!/[?&]control\b/.test(location.search); // product testing in, the roof out: wings4.js
export const FLOOR=WINGS?{cx:-40.8,w:122,d:25}:undefined;
export const START=WINGS?{x:-98,z:0}:{x:-14.4,z:0},CASE=null,SPARE=[-17.6,2.7,10.2];
export const CHIPS=WINGS?4:3;
export const CANDLES=[[-16.6,-6.2,1.57],[2.2,-9.4]];
export const BARRELS=[[18.9,-10.6],[5.6,9]];
export const LOCKS=[{x:0,z:-10.9},{x:17.9,z:5.4},WINGS?{x:59.6,z:0}:{x:0,z:10.9}]; // the switches, in order. The third is out on the roof, at the foot of the mast
export const BOOTHS=[[-9.5,-1],[9.5,-1],[-9.5,1],[9.5,1]];
export const SQUAD=[ // each with a headset of his own: the signal never leaves them
  {boss:true,round:[[5,0,E,1.6],[5,-5],[-5,-5,W,1.4],[-5,5],[5,5,S_,1.2]]},
  {round:[[14.8,-5,N,1.6],[14.8,4.6,S_,1.8]]},
  {round:[[-5.4,7.4,W,1.6],[5,7.4,E,1.6]]},
  ...(WINGS?[{round:[[-29.4,-1.7,W,1.2],[-29.4,3.2],[-34.2,3.2],[-35.4,1.4],[-35.4,-1.8,W,1]]},{round:[[-24.2,3,W,1.6],[-24.2,-3,W,1.6]]},{round:[[57.6,2.9,W,1.5],[57.6,-2.9,W,1.5]]}]:[])]; // two in the hall, one on the roof
export const POOLS=[[-6,0,11,'90,120,210',.35],[9,0,11,'90,120,210',.35],[0,0,9,'255,110,50',.65],[-15,0,8,'70,120,255',.5],[0,-9,5,'60,220,255',.3],[0,9,5,'60,220,255',.3],[16,4,6,'60,220,255',.3],[-9.5,-8,4,'90,255,190',.3],[9.5,-8,4,'90,255,190',.3],[-9.5,8,4,'90,255,190',.3],[9.5,8,4,'90,255,190',.3]];
export const HOLOS=[];
export const LIGHTS=[[0xff7a3a,0,5.4,0],[0x4f8cff,12,4.6,3]];
export const LOOK={glass:true,floor:2,hemi:0x6f86c0,sun:0x9fb6ff};
// how the song and the boss are tuned
export const SONG=9,QUIET=11,WARN=3,SLEEPY=7,FLIP=2.4,NOD=1.8,HITS=3;
const M=2.2,R=1.35; // half the machine, and how wide Number One is

export function build({THREE,scene,mat,neonMat,mesh,bx,cyl,sph,solid,board,T,face,sign,metal,crateM,crateTop,cyanN,BOXG,camera}){
  const cue=neonMat(0xff2a1c,1.5),dark=mat(0x1a1f2b),steel=mat(0x39424f),brass=mat(0x9a6e2c),brassD=mat(0x5f431a);
  // the city, far outside the glass, so it slides past as you move
  let k=11;const r=()=>(k=(k*16807)%2147483647)/2147483647;
  const city=(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a1330');g.addColorStop(.36,'#2c4a8a');g.addColorStop(.52,'#b06a8a');g.addColorStop(1,'#20264a');x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let L=0;L<4;L++)for(let i=-20;i<w;){const bw=22+r()*(26+L*16),bh=h*(.66-L*.13+(r()-.5)*(.34-L*.05));x.fillStyle=['#33447a','#1f2d58','#131c3a','#0a0f22'][L];x.fillRect(i,h-bh,bw,bh);if(r()<.2)x.fillRect(i+bw/2-1,h-bh-24,2,24);const c=['#ffcf8a','#ffe2b0','#9fd0ff'][r()*3|0];x.fillStyle=c;for(let a=i+5;a<i+bw-6;a+=9)for(let b=h-bh+8;b<h;b+=12)if(r()<.17+L*.05){x.globalAlpha=.4+r()*.6;x.fillRect(a,b,5,6);}x.globalAlpha=1;i+=bw+1+r()*5;}
    for(let i=0;i<9;i++){const X=r()*w,Y=h*(.5+r()*.4);x.fillStyle=['#ff5a8a','#4fc8ff','#ffb050'][i%3];x.globalAlpha=.75;x.fillRect(X,Y,8+r()*10,26+r()*30);}x.globalAlpha=1;};
  const seen=[];let turn=0;const far=(w,x,z,ry)=>{let t=seen[turn++%2];if(!t){const c=document.createElement('canvas');c.width=2048;c.height=768;city(c.getContext('2d'),2048,768);t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;seen.push(t);}const o=mesh(new THREE.PlaneGeometry(w,w*.375),new THREE.MeshBasicMaterial({map:t,fog:false,transparent:true,depthWrite:false}),x,-1.5,z);o.rotation.y=ry;o.renderOrder=-3;};
  far(92,0,-30,0);far(92,0,30,N);if(!WINGS)far(74,-42,0,E);else{for(const x of[-91.8,91.8]){far(92,x,-30,0);far(92,x,30,N);}far(92,104,0,W);far(120,-108,0,E); // and all the way round, for the roof
    const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#070a16';x.fillRect(0,0,1024,512);for(let i=0;i<260;i++){x.fillStyle=['#101a38','#0c142c','#16224a'][i%3];x.fillRect(r()*1024,r()*512,20+r()*50,16+r()*40);}for(let i=0;i<14;i++){x.fillStyle='rgba(255,170,80,.5)';if(i<9)x.fillRect(i*120+10,0,5,512);else x.fillRect(0,(i-9)*110+30,1024,5);}for(let i=0;i<700;i++){x.fillStyle=['#ffcf8a','#ff6a5a','#dfeaff'][i%3];x.globalAlpha=.3+r()*.7;const v=i%2;x.fillRect(v?((r()*9|0)*120+8+r()*8):r()*1024,v?r()*512:((r()*5|0)*110+28+r()*8),3,3);}x.globalAlpha=1;
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const o=mesh(new THREE.PlaneGeometry(130,64),new THREE.MeshBasicMaterial({map:t,fog:false,transparent:true,depthWrite:false}),84,-18,0);o.rotation.x=-E;o.renderOrder=-4;}
  // rain running past the windows
  const rc=document.createElement('canvas');rc.width=rc.height=256;{const x=rc.getContext('2d');x.lineCap='round';for(let i=0;i<46;i++){x.strokeStyle='rgba(190,215,255,'+(.08+r()*.3)+')';x.lineWidth=1+r();const a=r()*256,b=r()*256;x.beginPath();x.moveTo(a,b);x.lineTo(a-2,b+14+r()*36);x.stroke();}}
  const rt=new THREE.CanvasTexture(rc);rt.wrapS=rt.wrapT=THREE.RepeatWrapping;rt.repeat.set(9,2);const rm=new THREE.MeshBasicMaterial({map:rt,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.7,fog:false});
  for(const[w,x,z,ry]of[[41,0,-12.5,0],[41,0,12.5,N],...(WINGS?[]:[[25,-20.7,0,E]])]){const o=mesh(new THREE.PlaneGeometry(w,8),rm,x,4,z);o.rotation.y=ry;}
  // window frames
  const frame=mat(0x0d0f15);for(const s of[-1,1]){bx(41,.45,.5,frame,0,.22,s*12.1);bx(41,.12,.2,frame,0,4.6,s*12.1);bx(41,.6,.5,frame,0,7.7,s*12.1);bx(41,.05,.52,brass,0,.47,s*12.1);for(let i=0;i<9;i++)bx(.16,8,.3,frame,-20+i*5,4,s*12.1);}
  if(!WINGS){bx(.5,.45,25,frame,-20.3,.22,0);bx(.2,.12,25,frame,-20.3,4.6,0);bx(.5,.6,25,frame,-20.3,7.7,0);bx(.52,.05,25,brass,-20.3,.47,0);for(let i=0;i<6;i++)bx(.3,8,.16,frame,-20.3,4,-12+i*4.8);}
  // wall of sleepers: what the signal is for
  for(const s of[-1,1])board(5,2,0,4.6,s*11.78,s<0?0:N,(x,w,h)=>{x.fillStyle='#04101f';x.fillRect(0,0,w,h);T(x,'BEARS LISTENING: ALL',w/2,42,'bold 34px sans-serif','#8fe6ff');for(let i=0;i<8;i++)for(let j=0;j<3;j++){const X=70+i*(w-140)/7,Y=88+j*62;x.fillStyle='#0d2a4c';x.fillRect(X-36,Y-26,72,50);x.fillStyle=(i*3+j)%7?'#5cc0ff':'#ffd070';x.beginPath();x.arc(X-10,Y+2,12,0,7);x.fill();T(x,'z',X+14,Y-2,'bold 20px sans-serif','#cfeaff');}T(x,'99.2% QUIET',w/2,h-14,'bold 28px sans-serif','#cfe6ff');},700);
  for(const s of[-1,1]){const q=notice(4,3.4);q.position.set(-9.5,5.2,s*11.78);q.rotation.y=s<0?0:Math.PI;scene.add(q);}
  // control desks along the walls
  const desk=(x,z,w,ry)=>{const s=Math.abs(ry)===E;solid(x,z,s?1:w,s?w:1,.9,dark);for(let i=0;i<w/1.1-1;i++){const o=(i+.5)*1.1-w/2+.3;bx(s?.06:.7,.4,s?.7:.06,neonMat([0xffc27a,0xe8ecef,0x6fae8c][i%3],1.1),s?x:x+o,1.15,s?z+o:z);}};
  desk(-4.6,-11.2,4,0);desk(4.6,-11.2,4,0);desk(-4.6,11.2,3.4,0);desk(18.9,-5.4,5,E);
  // quiet booths: open toward the middle of the room
  const glass=new THREE.MeshBasicMaterial({color:0x9fe8d8,transparent:true,opacity:.055,depthWrite:false,side:THREE.DoubleSide}),mint=neonMat(0x40ffb0,1.8),foam=mat(0x2b4a48),doors=[];let lastT=0;
  for(const[x,s]of BOOTHS){for(const m of[-1,1]){solid(x+m*1.4,s*9.8,.16,3.4,2.6,foam,false);bx(.06,2.3,3.3,glass,x+m*1.4,1.35,s*9.8);bx(.16,.24,3.4,foam,x+m*1.4,.12,s*9.8);bx(.2,2.7,.2,foam,x+m*1.4,1.35,s*8.1);bx(.05,2.6,.05,mint,x+m*1.4,1.35,s*7.98);}
    bx(2.7,2.6,.12,foam,x,1.3,s*11.5);for(let i=0;i<4;i++)for(let j=0;j<4;j++)bx(.5,.5,.1,i+j&1?dark:foam,x-.95+i*.63,.45+j*.62,s*11.42);bx(2.5,.04,3,mat(0x1d5a4c),x,.03,s*9.8);
    {const d=new THREE.Group();d.position.set(x,0,s*8);scene.add(d);bx(2.64,2.5,.06,new THREE.MeshBasicMaterial({color:0x8fffe0,transparent:true,opacity:.2,depthWrite:false}),0,1.27,0,d);bx(2.64,.07,.09,mint,0,.06,0,d);bx(2.64,.07,.09,mint,0,1.3,0,d);const lid=new THREE.Group();scene.add(lid);bx(3.1,.16,3.7,dark,x,2.7,s*9.75,lid);doors.push({d,x,s,k:0,lid});}
    sign('QUIET BOOTH','#7dffd0',2.6,.5,x,3.1,s*7.95,s<0?0:N);}
  // stacked crates: a way up to the spare chip
  solid(-17.6,8.2,1.7,1.7,1,crateM);bx(1.76,.06,1.76,crateTop,-17.6,1,8.2);solid(-17.6,10.2,1.9,1.9,2,crateM);bx(1.96,.06,1.96,crateTop,-17.6,2,10.2);
  // the switches: big levers, each under a column of light when it is next
  const sw=LOCKS.map((L,i)=>{solid(L.x,L.z,1,.8,1,steel);const g=new THREE.Group();g.position.set(L.x,1,L.z);g.rotation.y=WINGS&&i===2?W:[0,W,N][i];scene.add(g);const m=new THREE.MeshBasicMaterial({color:0xff4058,toneMapped:false});bx(.7,.08,.5,dark,0,.04,0,g);const a=new THREE.Group();a.position.y=.08;g.add(a);bx(.09,.75,.09,brass,0,.36,0,a);const b=mesh(new THREE.SphereGeometry(.15,12,9),m,0,.78,0,a);
    const col=mesh(new THREE.CylinderGeometry(.75,.75,7,20,1,true),new THREE.MeshBasicMaterial({color:0x35d6ff,transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),L.x,3.5,L.z);return{m,a,col};});
  const racks=[];
  // the machine: a broadcast tower of server racks, with a red core in copper coils behind glass in the middle of it. That is where the signal comes from
  solid(0,0,M*2,M*2,7,dark,false);
  const lac=mat(0x141a26),white=mat(0x7d8896),glow=neonMat(0xff4a24,1.3),led=neonMat(0xffc27a,1.1),core=neonMat(0xff2a1c,2),copper=mat(0xb0683a),box=new THREE.Group();scene.add(box);
  bx(M*2+.3,.3,M*2+.3,lac,0,.15,0,box);bx(M*2+.36,.06,M*2+.36,steel,0,.32,0,box);bx(M*2-.1,1.7,M*2-.1,lac,0,1.15,0,box);bx(M*2+.2,.16,M*2+.2,white,0,2.05,0,box);
  for(const s of[-1,1]){bx(M*1.9,.06,.06,cue,0,.42,s*(M+.12),box);bx(.06,.06,M*1.9,cue,s*(M+.12),.42,0,box);}
  // each side: a screen with the bear on it, and racks either side of that
  {const c=document.createElement('canvas');c.width=512;c.height=384;const x=c.getContext('2d');x.fillStyle='#05101e';x.fillRect(0,0,512,384);x.strokeStyle='#48c8ff';x.lineWidth=5;const o=(a,b,p,q)=>{x.beginPath();x.ellipse(a,b,p,q,0,0,7);x.stroke();};o(256,150,92,86);o(256,182,42,32);for(const s of[-1,1]){o(256+s*78,78,32,32);o(256+s*34,134,9,11);}o(256,166,13,9);x.lineWidth=2;for(const k of[.35,.7])o(256,150,92*k,86);x.fillStyle='#bfe8ff';x.textAlign='center';x.font='bold 44px sans-serif';x.fillText('FUZZ TECH',256,300);x.font='26px sans-serif';x.fillText('SENDING TO EVERY BEDROOM',256,346,480);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sm=new THREE.MeshBasicMaterial({map:t});
    for(let f=0;f<4;f++){const side=new THREE.Group();side.rotation.y=f*E;box.add(side);bx(1.9,1.44,.08,steel,0,1.2,M+.02,side);mesh(new THREE.PlaneGeometry(1.78,1.33),sm,0,1.2,M+.07,side);for(const s of[-1,1])for(let j=0;j<7;j++){bx(.86,.15,.06,j%2?dark:steel,s*1.5,.56+j*.2,M,side);bx(.05,.05,.03,j%3?led:glow,s*1.5+.32,.56+j*.2,M+.04,side);bx(.05,.05,.03,led,s*1.5+.22,.56+j*.2,M+.04,side);}
      const g=new THREE.Group();g.add(...side.children.filter(o=>o.material!==sm));side.add(g);racks.push(g);}}
  // the open middle: posts, and the coil
  for(const a of[-1,1])for(const b of[-1,1]){bx(.34,2.1,.34,white,a*(M-.25),3.15,b*(M-.25),box);bx(.38,.1,.38,led,a*(M-.25),2.3,b*(M-.25),box);bx(.38,.1,.38,led,a*(M-.25),4,b*(M-.25),box);}
  for(const s of[-1,1]){bx(M*2-.8,1.9,.04,glass,0,3.15,s*(M-.2),box);bx(.04,1.9,M*2-.8,glass,s*(M-.2),3.15,0,box);}
  bx(2.6,.1,2.6,glow,0,2.16,0,box);
  const works=new THREE.Group();box.add(works);const drum=new THREE.Group();drum.position.set(0,3.15,0);works.add(drum);mesh(new THREE.CylinderGeometry(.3,.3,1.9,24),core,0,0,0,drum);
  for(let i=0;i<9;i++){const q=mesh(new THREE.TorusGeometry(.62+.12*Math.sin(i*.4),.055,8,32),copper,0,-.84+i*.21,0,drum);q.rotation.x=E+.07;}for(let i=0;i<4;i++){const a=i*E;bx(.07,1.9,.07,brassD,Math.cos(a)*.84,0,Math.sin(a)*.84,drum);}for(const y of[-.93,.93])mesh(new THREE.CylinderGeometry(.92,.92,.08,28),brass,0,y,0,drum);
  // the top: four banks of loudspeakers aimed at the city, and a mast
  const lid=new THREE.Group();lid.position.set(0,4.35,0);box.add(lid);bx(M*2+.1,.34,M*2+.1,lac,0,0,0,lid);bx(M*2+.24,.08,M*2+.24,white,0,.19,0,lid);bx(M*2+.24,.08,M*2+.24,steel,0,-.17,0,lid);
  const horns=[];for(let i=0;i<4;i++){const h=new THREE.Group();h.rotation.y=i*E;lid.add(h);const g=new THREE.Group();g.position.set(0,1.02,1.5);g.rotation.x=-.12;h.add(g);bx(2.7,1.5,.7,white,0,0,0,g);bx(2.56,1.36,.06,dark,0,0,.35,g);for(const a of[-1,1]){const q=mesh(new THREE.TorusGeometry(.5,.05,8,28),cue,a*.62,0,.4,g);q.castShadow=false;const k=mesh(new THREE.CylinderGeometry(.44,.16,.12,24),lac,a*.62,0,.36,g);k.rotation.x=E;const c=mesh(new THREE.SphereGeometry(.15,12,8),steel,a*.62,0,.38,g);c.scale.z=.6;}horns.push(h);}
  const dancer=new THREE.Group();dancer.position.y=.3;lid.add(dancer);bx(.22,2.6,.22,steel,0,1.3,0,dancer);for(let i=0;i<3;i++)bx(1.5-i*.35,.07,.07,white,0,1.9+i*.32,0,dancer);bx(.14,.14,.14,glow,0,2.7,0,dancer);
  const crackM=new THREE.MeshBasicMaterial({color:0xffd27a,toneMapped:false}),cracks=[0,1,2].map(i=>{const g=new THREE.Group();box.add(g);for(let j=0;j<4;j++)for(let q=0;q<7;q++){const s=j%2?1:-1,ax=j<2,t=(q-3)*.3+(i-1)*1.2,y=.5+q*.21,z=s*(M+.15),b=bx(ax?.36:.03,.045,ax?.03:.36,crackM,ax?t:z,y,ax?z:t,g);b.rotation[ax?'z':'x']=(q%2?1.1:-.3)*(ax?1:-1);}return g;});
  // one piece per material
  const glue=(g,skip=[])=>{const by=new Map();for(const m of[...g.children])if(m.isMesh&&!m.isInstancedMesh&&!m.material.transparent&&m.geometry.index&&!m.children.length&&!skip.includes(m)){const l=by.get(m.material);l?l.push(m):by.set(m.material,[m]);}
    for(const[mt,L]of by){if(L.length<2)continue;const P=[],Q=[],U=[],I=[];let n=0;for(const m of L){m.updateMatrix();const q=m.geometry.clone().applyMatrix4(m.matrix),a=q.attributes;for(const v of a.position.array)P.push(v);for(const v of a.normal.array)Q.push(v);for(const v of a.uv.array)U.push(v);for(const i of q.index.array)I.push(i+n);n+=a.position.count;g.remove(m);}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setIndex(I);const o=new THREE.Mesh(q,mt);o.userData.merged=true;g.add(o);}};
  for(const g of racks)glue(g);for(const h of horns)glue(h.children[0]);for(const g of[box,works,drum,lid,dancer,...cracks])glue(g);
  const noExit=sign('NO EXIT','#ff6a7a',2.4,.6,19.7,4.4,0,W);
  return {box,noExit,animate(t,o){const v=o.v||{};box.visible=!WINGS||!camera||camera.position.x>-32;const dt=clamp(t-lastT,0,.1);lastT=t;
    for(const q of doors){const f=o.fox,shut=f&&Math.abs(f.x-q.x)<1.35&&f.z*q.s>8.5;q.k+=((shut?1:0)-q.k)*(1-Math.exp(-14*dt));q.d.position.y=(1-q.k)*-2.7;q.d.visible=q.k>.02;q.lid.visible=!shut;} // the glass comes up behind him
    const on=v.song,b=v.broken;
    rt.offset.y=(t*1.7)%1;if(on){drum.rotation.y=t*.9;dancer.rotation.y=t*.8;}glow.emissiveIntensity=b?.1:on?1.3+.3*Math.sin(t*5):.45;cue.emissive.setHex(b?0x1c1210:on?(v.left<2.4&&!v.boss&&Math.sin(t*14)>0?0xffdca0:0xff2a1c):v.warn&&Math.sin(t*16)>0?0xff7a20:0xffdca0);cue.emissiveIntensity=on?1.5:1;core.emissive.setHex(b?0x140605:on?0xff2a1c:0x5a1a12);core.emissiveIntensity=on?1.7+.7*Math.sin(t*2.9):1;
    const w=(v.boss?.03:0)+(v.hit||0)*.12;box.rotation.z=b?.09:Math.sin(t*31)*w;box.rotation.x=b?-.06:Math.sin(t*27+1)*w;box.position.y=b?-.25:0;lid.rotation.z=b?.5:(v.cracks||0)*.07;lid.position.y=b?3.2:4.35;lid.position.x=b?.9:0;drum.position.y=b?2.75:3.15;
    horns.forEach((h,i)=>{h.visible=i>=(v.cracks||0);h.scale.setScalar(on?1+.035*Math.sin(t*8+i):1);});dancer.visible=!b;cracks.forEach((c,i)=>c.visible=i<(v.cracks||0));crackM.color.setHex(Math.sin(t*9)>0?0xffd27a:0xff7a3a);
    sw.forEach((s,i)=>{const done=i<v.step,cur=i===v.step&&!v.boss;s.m.color.setHex(done?0x40ff90:cur?0xffe45e:0x5a2030);s.a.rotation.x=done?.9:cur?-.7+1.6*(v.flip||0):-.7;s.col.visible=cur&&!v.flip;s.col.material.opacity=.13+.05*Math.sin(t*4);});}};
}

// The rules of this chapter. `a` is what squad.js lends it: the fox, the bears, sounds, messages and a few actions
export function play(a){
  const{fox,bears,big,sfx,lullaby,toast,chat,say,setObj,fluff,boom,hurtFox,pop,gone,release,fx,win,THREE,mesh,bx,sph,cyl,mat,doze:el,sprite}=a;
  const V={song:true,left:0,step:0,flip:0,cracks:0,boss:false,broken:false,hit:0};let t=-10,doze=0,nod=0,flipping=false,endT=0,tick=0,hud='';
  const film=makeFilm({scene:a.scene,renderer:a.renderer,camera:a.camera,fox,lights:a.lights,sfx,chat,wing:()=>WINGS?a.wing():null});let fresh=false,told=0,openT=0;film.load(1);
  const zz=sprite('Z','#dfe6f2',1);
  // Number One's looks: a wind-up key, a bow tie and a medal
  const key=new THREE.Group();
  a.dress(()=>{const gold=mat(0xd9a53a),red=mat(0xa52438),h=big.parts.head,r=big.root;key.position.set(0,.95,-.5);r.add(key);const s=mesh(new THREE.CylinderGeometry(.05,.05,.4,8),gold,0,0,-.18,key);s.rotation.x=E;for(const m of[-1,1]){const q=mesh(new THREE.TorusGeometry(.17,.055,8,16),gold,m*.2,0,-.42,key);q.scale.y=.8;}
    for(const m of[-1,1]){const q=mesh(new THREE.ConeGeometry(.15,.26,8),red,m*.15,1.2,.5,r);q.rotation.z=m*E;}sph(.07,.07,.07,gold,0,1.2,.54,r);const md=mesh(new THREE.CylinderGeometry(.15,.15,.04,18),gold,.27,.92,.53,r);md.rotation.x=E;bx(.035,.16,.03,mat(0x3a2408),.27,.92,.56,r);
    const b=mat(0xb8d8e8),st=mat(0x24303a);const e=mesh(new THREE.CylinderGeometry(.11,.11,.05,16),b,.18,.09,.4,h);e.rotation.x=E;for(const x of[-1,1])for(const y of[-1,1])sph(.018,.018,.02,st,.18+x*.035,.09+y*.035,.43,h);big.baton&&(big.baton.visible=false);});
  const wing=()=>WINGS?a.wing():null,zone=()=>{const w=wing();return w?w.zone():'';};let where='';
  // the hall: short bursts of the signal, and it works faster
  const beat=()=>['pre','hall'].includes(zone())?{song:5,quiet:7*D.gap,sleepy:2.9}:{song:SONG,quiet:QUIET*D.gap,sleepy:SLEEPY};
  const inBooth=()=>!!wing()&&wing().nook()||BOOTHS.some(([x,s])=>Math.abs(fox.x-x)<1.35&&fox.z*s>8.05);
  const B={st:'off',tm:0,cd:0,v:0,run:0,drop:0,dir:1};
  const speed=()=>1-.35*doze;
  const show=y=>{big.root.visible=big.sh.visible=y;};
  function begin(from){V.boss=true;V.step=3;B.st='wait';B.tm=from?1.2:6.5;show(false);}
  function wind(){B.st='wind';B.tm=[1.15,1,.85][V.cracks]||.85;sfx('thud',.5);sfx('creak',.2);}
  const through=()=>{let x0=big.x,z0=big.z,dx=fox.x-x0,dz=fox.z-z0,t0=0,t1=1;for(const[p,q]of[[x0,dx],[z0,dz]]){if(Math.abs(q)<1e-6){if(Math.abs(p)>M)return false;}else{let u=(-M-p)/q,w=(M-p)/q;if(u>w)[u,w]=[w,u];t0=Math.max(t0,u);t1=Math.min(t1,w);}}return t0<t1;};
  // what his round body runs into at a spot: 'box' the machine, 'wall' anything else
  function bump(x,z){const c=(x0,x1,z0,z1)=>{const px=clamp(x,x0,x1),pz=clamp(z,z0,z1);return Math.hypot(x-px,z-pz)<R;};if(c(-M,M,-M,M))return'box';if(Math.abs(x)>19.3-R||Math.abs(z)>11.3-R)return'wall';for(const s of a.solids)if(s.top>.6&&!(s.x0===-M&&s.z0===-M)&&c(s.x0,s.x1,s.z0,s.z1))return'wall';return'';}
  function move(vx,vz,dt){let ok=false;if(!bump(big.x+vx*dt,big.z)){big.x+=vx*dt;ok=true;}if(!bump(big.x,big.z+vz*dt)){big.z+=vz*dt;ok=true;}return ok;}
  const turn=(to,w,dt)=>{let d=(to-big.h)%(2*N);if(d>N)d-=2*N;if(d<-N)d+=2*N;big.h+=d*Math.min(1,w*dt);};
  function hug(){B.st='gloat';B.tm=1.9;B.cd=1.4;hurtFox(big.x,big.z,'big');sfx('thud',.8);say(big,'bighug',2);}
  function crack(){V.cracks++;V.hit=1;B.st='hugbox';B.tm=2.3;fx({shake:1,stop:.09,kick:1,x:0,y:1.6,z:0});sfx('clang',.5);sfx('boom',.55);for(let i=0;i<4;i++)fluff(big.x*.6,1+i*.5,big.z*.6);a.sparks(big.x*.55,1.8,big.z*.55,26);lullaby(0);
    if(V.cracks>=HITS){finish();return;}t=SONG+3.5;toast(V.cracks===1?'Cracked. Two more':'Cracked. One more');say(big,'bigbox',2.2);}
  function finish(){V.broken=true;a.endChat();a.hud(hud='');endT=3.6;B.st='gone';fox.inv=99;boom(0,1.4,0,1.5);boom(big.x*.7,1.2,big.z*.7,1.1);sfx('boom');sfx('pop');sfx('down');fx({shake:1.15,stop:.12,slow:1.3,kick:1.2,x:0,y:1.6,z:0});for(let i=0;i<9;i++)fluff(big.x+(Math.random()-.5)*2,.8+Math.random()*2.4,big.z+(Math.random()-.5)*2);show(false);
    for(const g of bears)if(!gone(g)){release(g);g.state='sleep';g.timer=1e9;g.chip=0;g.hunt=false;g.vx=g.vz=0;}}
  function updBig(dt){B.cd-=dt;B.tm-=dt;const dx=fox.x-big.x,dz=fox.z-big.z,d=Math.hypot(dx,dz)||.01,to=Math.atan2(dx,dz);big.t+=dt;let pose='alert',sp=0;
    if(B.st==='wait'&&wing()&&!wing().home){B.tm=Math.max(B.tm,1.3);return;}
    if(B.st==='wait'){if(B.tm<=0){B.st='drop';B.hold=0;B.drop=10;B.v=0;big.x=fox.x>0?-8.5:8.5;big.z=0;big.h=fox.x>0?E:W;big.motion.reset();show(true);sfx('alarm',.22);if(a.show('big',[{p:[big.x*.9,2.1,7.1],l:[big.x,2.3,0],s:2.6}],{live:true}))B.hold=.75;}return;}
    if(B.st==='off'||B.st==='gone')return;
    if(B.st==='drop'){if(B.hold>0){B.hold-=dt;return;}B.v+=26*dt;B.drop=Math.max(0,B.drop-B.v*dt);if(!B.drop){B.st='roar';B.tm=3.4;fx({shake:1.15,kick:.8,stop:.05,x:big.x,y:.4,z:big.z});sfx('thud');sfx('boom',.5);for(let i=0;i<4;i++)fluff(big.x,.4,big.z);chat('b3','b4','b5');for(const g of bears)if(!gone(g)&&Math.hypot(g.x-big.x,g.z-big.z)<2){release(g);pop(g);}}}
    else if(B.st==='roar'){turn(to,3,dt);if(B.tm<2.4)pose='open'; // he has never seen anybody he did not want to hug
      if(B.tm<=0){B.st='walk';B.cd=1.2;}}
    else if(B.st==='walk'){pose='patrol';turn(to,4,dt);const v=[2.6,3,3.4][V.cracks]||3.4,hid=through(),md=Math.hypot(big.x,big.z);
      if(hid&&V.cracks){ // he has learned: he comes round the machine after you, so you have to keep it between you
        const q=Math.max(.01,md),v2=v*1.15,k=clamp((6.3-md)*1.2,-1,1);if(move((-big.z/q*B.dir+big.x/q*k)*v2,(big.x/q*B.dir+big.z/q*k)*v2,dt))sp=v2;else B.dir*=-1;}
      else if(!hid&&d>1.6){if(move(dx/d*v,dz/d*v,dt))sp=v;}else if(hid&&md<7.2){const q=Math.max(.01,md);if(move(big.x/q*v,big.z/q*v,dt))sp=v;} // the machine is in the way: he backs up for a run at it
      if(B.cd<=0&&(!hid||md>(V.cracks?5.4:6.6)||B.cd<-1.6)&&(d<17||B.cd<-2.5))wind();}
    else if(B.st==='wind'){pose='wind';if(B.tm>.32)turn(to,9,dt);if(B.tm<=0){B.st='charge';B.tm=2;B.run=0;big.cx=Math.sin(big.h);big.cz=Math.cos(big.h);sfx('alert',.45);say(big,'bigrun',1.2);}}
    else if(B.st==='charge'){pose='chase';const v=Math.min(12.5,5+B.run*3);sp=v;const n=Math.ceil(v*dt/.12);let hit='';for(let i=0;i<n&&!hit;i++){const s=v*dt/n,x=big.x+big.cx*s,z=big.z+big.cz*s;hit=bump(x,z);if(!hit){big.x=x;big.z=z;B.run+=s;}}
      for(const g of bears)if(!gone(g)&&Math.hypot(g.x-big.x,g.z-big.z)<1.9){release(g);const m=g.mate;if(m&&m.mate===g&&!gone(m))pop(m);pop(g);toast('Number One crushed his own guard');}
      if(hit==='box'){if(B.run>1.9)crack();else{B.st='daze';B.tm=1;sfx('thud');sfx('clang',.25);toast('Too close. He needs a run-up');}}
      else if(hit||B.tm<=0){B.st='daze';B.tm=1.5;if(hit){fx({shake:.7,x:big.x,y:1,z:big.z});sfx('thud');fluff(big.x+big.cx,1.6,big.z+big.cz);say(big,'bigwall',1.8);}}}
    else if(B.st==='hugbox'){pose='hug';if(B.tm<=0){B.st='daze';B.tm=1.2;}}
    else if(B.st==='daze'){pose='cower';if(B.tm<=0){B.st='walk';B.cd=[1.6,3.6,4.6][V.cracks]||4;B.dir=Math.random()<.5?1:-1;}}
    else if(B.st==='gloat'){pose='alert';if(B.tm<=0){B.st='walk';B.cd=1.2;}}
    if((B.st==='charge'&&d<2.1||B.st==='walk'&&d<1.75)&&fox.y<3&&fox.inv<=0&&!inBooth())hug();
    const f0=Math.floor(big.anim/N);big.anim+=a.stride(sp,true)*dt*.72;if(sp&&Math.floor(big.anim/N)!==f0){const q=clamp(1.3-d/16,.25,1);sfx('stomp',q);fx({shake:.34*q});}
    big.pose=pose;big.sp=sp;
  }
  function pose(dt){if(!big.root.visible)return;const p=big.P||(big.P=Object.create(big)),st=big.pose||'alert';p.state=st==='wind'?'alert':st==='open'?'chase':st==='cower'?'flee':st;p.phase='cower';p.timer=1;big.motion.bearPose(dt,p,{wakeLeft:1});
    big.root.scale.multiplyScalar(2.35);big.root.position.y=big.root.position.y*2.2+B.drop;if(st==='wind'){big.root.rotation.x-=.22;big.root.position.x+=Math.sin(big.t*60)*.05;}big.root.updateMatrixWorld();
    key.rotation.z=big.t*(B.st==='wind'?14:B.st==='charge'?9:1.5);big.sh.position.set(big.x,.03,big.z);big.sh.scale.setScalar(3*(1-B.drop*.06));big.eyeM.color.setHex(B.st==='daze'||B.st==='hugbox'?0xffc040:0xff3020);}
  const at=(x,z,ry)=>{Object.assign(fox,{x,z,ry,y:0,vx:0,vy:0,vz:0,grounded:true});};
  // How it opens: the doors shut on Fox, somebody small does not make it, and then the top floor
  function opening(){fresh=false;const w=wing();if(!w)return;const A=w.x0-5.1,F=film.Z,far=true,cut=true,up=innerWidth<innerHeight,s=(p,l,s,o={})=>({p:[p[0],p[1],F+p[2]],l:[l[0],l[1],F+l[2]],s,cut,far,...o});
    const hp=[up?A+.7:A+.45,2.15,.75],hl=[A+5,up?1.9:1.75,.1];if(up){hp[0]=hl[0]+(hp[0]-hl[0])/1.22;hp[2]=hl[2]+(hp[2]-hl[2])/1.22;}
    const down=film.ready1?[s(up?[-4.6,1.8,.15]:[-4.2,1.75,-1.35],up?[1.6,1.1,.5]:[1.6,1.12,.45],2.3,{do(){film.stage('lobby');film.frame(0);at(-1.25,F+1.25,.85);}}),s([2.3,1.05,3.3],[.45,.85,.05],1.95),s([3.05,1.3,-4.7],up?[1.1,1.3,-2]:[1.5,1.32,-2],5.3),s([3.1,1.9,2.2],[.1,2.35,4.75],1.7),s([3.3,1.0,1.4],[.6,1.05,-1.6],2.9)]:[];
    const ok=a.show('up',[...down,{p:hp,l:hl,s:.8,cut,do(){film.stage('');at(A+1.9,-.5,E);w.lift(0);}},{p:hp,l:hl,s:1.5,do(){w.lift(1);}},{p:hp,l:hl,s:1.15,live:true,do(){w.walkIn=true;}},
      {p:[w.x0+2.5,1.62,1.35],l:[w.x0+4.4,1.7,6.5],s:4.9,cut,live:true,do(){w.walkIn=false;at(w.x0+3.9,3.7,.1);w.lift(0);chat('u1','u2');}}]);
    if(!ok){a.endChat();film.stage('');at(START.x,START.z,E);}}
  // How it ends: he wins, for about ten seconds. Then the factory's signal comes on and everything starts up again
  function ending(){const w=wing();if(!w||!film.ready2){win();return;}const F=film.Z,cut=true,far=true,S=film.S,up=innerWidth<innerHeight,s=(p,l,s,o={})=>({p:[p[0],p[1],F+p[2]],l:[l[0],l[1],F+l[2]],s,cut,far,...o}),X=w.x0;
    const go=(n,o)=>({do(){film.stage(n);film.frame(0);},...o}),slide=(p,l,d,k)=>({at:t=>({p:[p[0]+d[0]*t*k,p[1]+d[1]*t*k,F+p[2]+d[2]*t*k],l:[l[0],l[1],F+l[2]]})});
    const R=t=>S.boss.x+t*.62,tl=7.1; // he has been walking since the street came up
    a.show('end',[s([-56,46,112],[0,48,0],5,go('city',{...slide([-56,46,112],[0,48,0],[-.5,.1,-.6],1.6)})),
      {p:[-6.4,1.7,4.7],l:[-3.5,1.35,1.6],s:1.2,cut,do(){film.stage('');at(-4.1,2.5,-.75);}},{p:[-6.4,1.7,4.7],l:[-3.5,1.35,1.6],s:4.6,do(){chat('e1');}},
      s([.5,-.15,4.5],[.3,-.28,0],5.25,go('window',slide([.5,-.15,4.5],[.3,-.28,0],[-.02,0,-.11],1))),
      s([-64,50,118],[up?-26:-6,46,0],5.2,go('back',slide([-64,50,118],[up?-26:-6,46,0],[.4,.1,-.8],1))),
      s([.4,-.15,3.9],[.3,-.28,0],6.2,{...slide([.4,-.15,3.9],[.3,-.28,0],[-.02,0,-.09],1),do(){film.stage('window',5.25);film.frame(0);}}),
      s([15.6,2.5,-.6],[5,.85,-.1],tl,go('street',slide([15.6,2.5,-.6],[5,.85,-.1],[-.17,-.1,0],1))),
      s([R(tl)+2,1.15,2],[R(tl)+.4,.85,0],4.6,{at:t=>({p:[R(tl+t)+2,1.15,F+2],l:[R(tl+t)+.36,.8,F]})}),
      {p:[4.9,1.85,8.3],l:[2.4,1.25,11.6],s:6.6,cut,do(){film.stage('');at(2.5,10.5,.1);chat('e4','e5');}},
      {p:[X+4.9,1.5,-1.0],l:[X-.2,.72,up?-.05:.25],s:4.7,cut,do(){at(X+3.6,0,-E);film.pack();w.lift(0);sfx('ding',.5);w.lift(1);chat('e6','e7');}},
      {p:[X+1.35,1.45,-1.5],l:[X+3.6,1.32,0],s:6.6,cut,do(){chat('e8','e9');}},
      s([.25,52,-.2],[.75,46,.35],10.6,go('stairs',{at(t){const k=clamp((t-.7)/4.3,0,1),q=k*k*(3-2*k),y=52+(1.25-52)*q,b=clamp((t-3.6)/1.6,0,1),e=b*b*(3-2*b);return{p:[.25+.7*e,y,F-.2-.2*e],l:[.75+(-.28-.75)*e,y-6+(.95-1.25+6)*e,F+.35+(1.6-.35)*e]};}})),
      {p:[0,0,0],l:[0,0,1],s:0,far,do:win}].map((q,i,L)=>i===L.length-1?{...L[i-1],do:win,s:0,cut:false,at:undefined,p:[.95,1.25,F-.4],l:[-.28,.95,F+1.6]}:q));}
  return {V,B,film,get doze(){return doze},set doze(v){doze=v},get nod(){return nod},get t(){return t},set t(v){t=v},begin,inBooth,crack,
    reset(keep){film.stage('');film.quiet(false);if(!keep){fresh=true;told=0;}const s=V.step,c=V.cracks,b=V.boss;where='';Object.assign(V,{step:0,flip:0,cracks:0,boss:false,broken:false,hit:0});doze=nod=endT=0;flipping=false;hud='';B.st='off';B.drop=0;big.x=0;big.z=40;big.anim=0;show(false);t=-10;zz.visible=false;if(keep){V.step=s;if(b){V.cracks=c;begin(true);}}},
    speed,frozen:()=>nod>0||V.broken,
    update(dt){if(fresh)opening();if(WINGS&&(V.step||V.boss))film.load(2);if(told<1&&zone()==='pre'&&!a.cine.on&&fox.x>-95.6&&fox.x<-80&&!a.chatNow()){told=1;chat('u3','u4');}if(told<2&&!zone()&&!V.step&&!V.boss&&!a.chatNow()){told=2;chat('o1','o2');}
      if(V.broken){lullaby(0);V.song=false;V.flip=0;doze=Math.max(0,doze-dt);fox.inv=9;if(endT>0&&(endT-=dt)<=0)ending();return;}
      const Z=zone();if(Z!==where){if(where==='hall'&&!Z)t=SONG;where=Z;}const S=beat(),L=S.song+S.quiet,pre=Z==='pre',out=Z==='out'||pre;if(pre)t=S.song+S.quiet-4.5;t+=dt;if(t>=L)t=t>L+1?0:t-L;const on=t<S.song&&t>=0&&!out,was=V.song;V.song=on;V.left=on?S.song-t:t<0?-t:L-t;V.hit=Math.max(0,V.hit-dt*1.4);if(was&&!on&&!V.boss)sfx('settle',.8);
      const booth=inBooth();
      // once the three switches are off, the signal only goes out to the bears: it can't make him sleepy during the fight
      if(V.boss){V.song=true;V.warn=false;lullaby(0);doze=Math.max(0,doze-dt*2);nod=0;}else{lullaby(on?(t>S.song-2.6?2:1):0,booth?.22:1);
      const warn=!on&&!out&&V.left<=WARN;if(warn&&!V.warn){sfx('creak',.35);}if(warn&&Math.ceil(V.left)!==tick){tick=Math.ceil(V.left);sfx('tick',.7);}if(!warn)tick=0;V.warn=warn;
      if(nod>0){nod-=dt;if(nod<=0){doze=.25;if(Z){hurtFox(fox.x+.5,fox.z,out?'beam':'signal');}else toast('You\u2019re awake');}}
      else{doze=clamp(doze+(booth?-dt/.8:out?(!pre&&wing().beam?dt/.46:-dt/1.6):on?dt/S.sleepy:-dt/2.2),0,1);if(doze>=1){nod=NOD;flipping=false;a.dropAim();sfx('down');toast('You passed out');}}}
      if(flipping){if(nearSwitch()&&nod<=0){V.flip+=dt/FLIP;if(V.flip>=1){flipping=false;V.flip=1;sfx('clang');fx({shake:.35});const n=V.step,q=[[[13.3,3.6,2.6],[17.9,1.7,5.4]],WINGS?[[13.4,3.2,-2.2],[20,2.3,0]]:[[-2.8,3.7,5.4],[0,1.7,10.9]],[[8.6,5,6.8],[0,3,0]]][n];a.show('switch'+n,[{p:q[0],l:q[1],s:1.3,do(){V.flip=0;V.step++;sfx('unlock');toast('SWITCH '+V.step+' OF 3');if(V.step<3){if(V.step===2&&wing()){chat('p1','p2','p3','p4');wing().openOut();}}else{chat('b1','b2');begin(false);}}}]);}}else if(!nearSwitch()){flipping=false;V.flip=0;}}
      updBig(dt);
      if(pre&&!V.boss){if(hud)a.hud(hud='');return;}const n=Math.max(1,Math.ceil(V.left)),aw=Math.round((1-doze)*25)*4,h=V.boss?'':(out?'':'<span style="color:'+(on?'#ff7a66':V.warn?'#ffb84d':'#b9c2c9')+'">'+(on?'SIGNAL  ':'SIGNAL IN  ')+n+'</span>')+'<div class="awk'+(aw<50?' lo':'')+'"><i style="width:'+aw+'%"></i></div><small>'+(booth?'SAFE':out&&wing().beam?'IN THE BEAM':'AWAKE')+'</small>';if(h!==hud)a.hud(hud=h);},
    use(){if(nearSwitch()&&!flipping){flipping=true;V.flip=.001;sfx('fuse');}},
    prompt:()=>nearSwitch()&&!flipping&&nod<=0?['USE: pull the switch',true]:['',false],
    bar:()=>flipping?V.flip:-1,
    targets:()=>V.boss&&big.root.visible&&B.st!=='drop'&&B.st!=='gone'?[big]:[],
    blast(x,z){if(!V.boss||!['walk','wind','roar','gloat','charge'].includes(B.st)||Math.hypot(x-big.x,z-big.z)>4.4)return;B.st='daze';B.tm=2.2;say(big,'bigwall',1.8);toast('That only slowed him down');},
    bounce(){sfx('thud',.5);toast('It bounced off. Chips don\u2019t work on him');},
    objective(common){if(V.broken){setObj('end','The signal is off','');return;}if(nod>0){setObj('nod','Zzz...','');return;}
      if(!V.boss&&inBooth()){setObj('in'+V.song,'You\u2019re safe in here',V.song?'Go when the red goes out':'The signal is off. Go');return;}
      if(zone()==='out'&&!V.boss&&doze>.4&&!flipping){setObj('beam','You\u2019re falling asleep','Get out of the beam');return;}
      if(!V.boss&&V.song&&!inBooth()){setObj(doze>.45?'doze2':'doze',doze>.45?'You\u2019re falling asleep':'The signal is on','Get in a green booth');return;}if(common())return;
      if(V.warn&&!inBooth()&&!flipping){setObj('warn','The signal is about to start','Get to a green booth');return;}
      if(flipping){setObj('f'+(V.flip*10|0),'Pulling the switch \u2014 '+(V.flip*100|0)+'%','Stay close');return;}
      const g=wing()&&wing().goal();if(g){setObj(...g);return;}
      if(!V.boss)setObj('s'+V.step+(inBooth()&&V.song?'b':''),inBooth()&&V.song?'Safe in here, from the signal and the guards':'Pull the lit switch \u2014 '+V.step+' of 3 done',inBooth()&&V.song?'Go when the red goes out':'In the column of light. All three, and the signal can\u2019t touch you');
      else if(B.st==='wait'||B.st==='drop')setObj('bw','What was that?','');
      else if(B.st==='wind')setObj('bwind','He\u2019s about to charge','Get behind the machine');
      else if(B.st==='charge')setObj('bch','Move','');
      else setObj('b'+V.cracks,'Make him charge into the machine',(V.cracks?'He\u2019s coming around it. Stay on the far side. ':'Keep it between you and him. ')+(HITS-V.cracks)+' to go');},
    animate(dt,time){pose(dt);const k=nod>0?1:doze;el.style.setProperty('--d',(a.playing()?k:0).toFixed(3));el.style.setProperty('--l',(a.playing()?(nod>0?.42:Math.max(0,k-.35)*.26*(1+.35*Math.sin(time*2.2))):0).toFixed(3));
      if(nod>0){fox.body.rotation.x+=.35;fox.head.rotation.x+=.6+.1*Math.sin(time*3);}zz.visible=nod>0;if(nod>0)zz.position.set(fox.x,fox.y+2.1+Math.sin(time*2)*.12,fox.z);film.frame(dt);}
  };
  function nearSwitch(){if(V.boss||V.step>2)return false;const L=LOCKS[V.step];return Math.hypot(fox.x-L.x,fox.z-L.z)<1.95&&fox.y<1.5;}
}
