// How the alley of Chapter 1 looks: brick houses with people asleep in them, a noodle bar, crates, a dumpster, and at the far end the back of the Fuzz Tech building.
// Looks only. The things you bump into are in index.html and rooftop.js; whatever they mark `userData.flat` is hidden here and drawn properly instead (add ?plain to see the originals).
import * as THREE from 'three';
import {neonEnv} from './cast.js';
import {posters,watcher} from './signs.js';
import {Kit,METAL,DARK,PAINT,GLASS} from './props.js';
const E=Math.PI/2,N=Math.PI;
let seed=23;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;},rr=(a,b)=>a+(b-a)*rnd();
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
/* boxes and panels with their picture laid on at real size, joined into one piece per surface */
class Lay{constructor(){this.b=new Map();}
  // a flat panel: corner, the two sides it runs along, colour, how many metres one picture covers, or its own corner of the picture [u0,v0,u1,v1]
  quad(m,o,a,b,c=0xffffff,s=1,uv){let k=this.b.get(m);if(!k)this.b.set(m,k={p:[],n:[],u:[],c:[]});const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),O=new THREE.Vector3(...o),n=A.clone().cross(B).normalize(),w=A.length()/s,h=B.length()/s,q=new THREE.Color(c),off=uv?0:(O.x*.37+O.z*.61)%1,vo=uv?0:O.y/s;
    const P=[O,O.clone().add(A),O.clone().add(A).add(B),O.clone().add(B)],U=uv?[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]]:[[off,vo],[off+w,vo],[off+w,vo+h],[off,vo+h]];
    for(const i of[0,1,2,0,2,3]){k.p.push(P[i].x,P[i].y,P[i].z);k.n.push(n.x,n.y,n.z);k.u.push(...U[i]);k.c.push(q.r,q.g,q.b);}return this;}
  box(m,w,h,d,x,y,z,c,s){const X=w/2,Y=h/2,Z=d/2;this.quad(m,[x-X,y-Y,z+Z],[w,0,0],[0,h,0],c,s);this.quad(m,[x+X,y-Y,z-Z],[-w,0,0],[0,h,0],c,s);this.quad(m,[x+X,y-Y,z+Z],[0,0,-d],[0,h,0],c,s);this.quad(m,[x-X,y-Y,z-Z],[0,0,d],[0,h,0],c,s);this.quad(m,[x-X,y+Y,z+Z],[w,0,0],[0,0,-d],c,s);return this;}
  build(p){for(const[m,k]of this.b){const g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',k.p,3],['normal',k.n,3],['uv',k.u,2],['color',k.c,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));const o=new THREE.Mesh(g,m);o.userData.alley=1;p.add(o);}return p;}}

/* what is behind the windows: 4 x 2 pictures. Somebody asleep in every one, and a bear awake in some */
const windowTex=()=>canvas(1024,1024,(x)=>{const cell=(i,f)=>{x.save();x.translate(i%4*256,(i>>2)*512);x.beginPath();x.rect(0,0,256,512);x.clip();f();x.restore();},room=(a,b)=>{const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,256,512);},
    curt=(c,d,w)=>{for(const s of[0,1])for(let i=0;i<5;i++){const X=s?256-w+i*w/5:i*w/5;const g=x.createLinearGradient(X,0,X+w/5,0);g.addColorStop(0,d);g.addColorStop(.5,c);g.addColorStop(1,d);x.fillStyle=g;x.fillRect(X,0,w/5+1,512);}},
    bear=(X,Y,s)=>{x.fillStyle='#0a0608';for(const m of[-1,1]){x.beginPath();x.arc(X+m*.7*s,Y-.75*s,.36*s,0,7);x.fill();}x.beginPath();x.arc(X,Y,s,0,7);x.fill();x.beginPath();x.ellipse(X,Y+2*s,1.25*s,1.5*s,0,0,7);x.fill();x.fillStyle='#ff4a30';x.beginPath();x.arc(X+.36*s,Y-.1*s,.13*s,0,7);x.fill();};
  cell(0,()=>{room('#0b1220','#05070d');x.fillStyle='rgba(120,160,220,.10)';x.beginPath();x.moveTo(30,0);x.lineTo(120,0);x.lineTo(10,512);x.lineTo(-80,512);x.fill();});
  cell(1,()=>{room('#ffc877','#b9682c');x.fillStyle='#ffe9b8';x.beginPath();x.moveTo(100,190);x.lineTo(156,190);x.lineTo(172,250);x.lineTo(84,250);x.fill();x.fillStyle='#5a2c14';x.fillRect(124,250,8,110);x.fillRect(0,360,256,152);curt('#b8542c','#6e2a18',58);});
  cell(2,()=>{room('#7fb6c8','#33586a');for(let y=0;y<512;y+=17){x.fillStyle='rgba(12,22,32,.62)';x.fillRect(0,y,256,10);}});
  cell(3,()=>{room('#ffb65c','#8c4a1e');x.fillStyle='#4a2412';x.fillRect(0,420,256,92);bear(128,300,46);curt('#8c5a34','#4c2c18',40);});
  cell(4,()=>{room('#4066c8','#141c46');x.fillStyle='#a9c8ff';x.fillRect(60,300,120,74);x.fillStyle='#0a0e1e';x.fillRect(0,392,256,120);curt('#2a3560','#141a34',46);});
  cell(5,()=>{room('#d9a05e','#7c4a26');for(let i=0;i<7;i++){x.strokeStyle='#1d3a1c';x.lineWidth=9;x.beginPath();x.moveTo(128,430);x.quadraticCurveTo(128+(i-3)*20,330,128+(i-3)*34,280+Math.abs(i-3)*24);x.stroke();}x.fillStyle='#7a3a22';x.fillRect(92,425,72,87);});
  cell(6,()=>{room('#8c3a58','#4a1a30');curt('#a84a68','#5e2238',128);});
  cell(7,()=>{room('#070a12','#04050a');curt('#1c2230','#0c1018',90);});});
/* inside the noodle bar */
const barTex=()=>canvas(1024,320,(x,w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5c2a12');g.addColorStop(.5,'#c8742c');g.addColorStop(1,'#3a1a0c');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<30;i++){x.fillStyle='rgba(60,24,8,.35)';x.fillRect(i*36,0,2,h);}
  for(const y of[120,190]){x.fillStyle='#2a1208';x.fillRect(40,y,560,9);for(let i=0;i<21;i++){const X=52+i*26,H=rr(20,46),c=['#e8d8b8','#a83224','#2f6a5a','#d8a23c','#6a3018'][i*7%5];x.fillStyle=c;x.beginPath();x.roundRect(X,y-H,rr(12,20),H,3);x.fill();x.fillStyle='rgba(255,240,200,.35)';x.fillRect(X+2,y-H+3,2,H-6);}}
  for(let i=0;i<6;i++){const X=640+i*58;x.fillStyle='#f0dcae';x.fillRect(X,22,42,128);x.fillStyle='#7a1c12';x.font='bold 19px serif';x.textAlign='center';['MISO','SHIO','UDON','SOBA','GYOZA','SAKE'][i].split('').forEach((c,j)=>x.fillText(c,X+21,46+j*23));}
  for(const X of[120,330,540,800]){g=x.createRadialGradient(X,30,4,X,60,190);g.addColorStop(0,'rgba(255,236,180,.95)');g.addColorStop(.25,'rgba(255,190,96,.45)');g.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=g;x.fillRect(X-200,0,400,h);x.fillStyle='#2a120a';x.beginPath();x.moveTo(X-8,0);x.lineTo(X+8,0);x.lineTo(X+34,34);x.lineTo(X-34,34);x.fill();}
  x.fillStyle='#1c0c08';x.beginPath();x.arc(705,212,27,0,7);x.fill();x.fillRect(676,236,58,90);x.fillStyle='#e9e0cc';x.beginPath();x.roundRect(680,170,50,26,8);x.fill(); // the cook, asleep on their feet
  x.fillStyle='#2c140a';x.fillRect(0,268,w,52);x.fillStyle='#9a5a2a';x.fillRect(0,264,w,8);for(let i=0;i<9;i++){const X=70+i*110;x.fillStyle=i%2?'#c8d0d0':'#a83224';x.beginPath();x.ellipse(X,250,25,16,0,0,N);x.fill();x.fillStyle='rgba(255,240,210,.8)';x.fillRect(X-25,247,50,4);}});
const shutterTex=()=>canvas(512,512,(x,w,h)=>{for(let y=0;y<h;y+=32){const g=x.createLinearGradient(0,y,0,y+32);g.addColorStop(0,'#1a2027');g.addColorStop(.2,'#66727c');g.addColorStop(.7,'#454f59');g.addColorStop(1,'#12161b');x.fillStyle=g;x.fillRect(0,y,w,32);}
  for(let i=0;i<24;i++){const X=rr(0,w),Y=rr(0,h),L=rr(40,160),g=x.createLinearGradient(0,Y,0,Y+L);g.addColorStop(0,'rgba(140,62,24,.5)');g.addColorStop(1,'rgba(120,50,20,0)');x.fillStyle=g;x.fillRect(X,Y,rr(3,14),L);}
  x.globalAlpha=.72;x.strokeStyle='#19b8c8';x.lineWidth=17;x.lineCap='round';x.beginPath();x.arc(256,268,118,0,7);x.moveTo(190,150);x.arc(160,160,36,0,7);x.moveTo(388,160);x.arc(352,160,36,0,7);x.stroke();x.strokeStyle='#e0e6ea';x.lineWidth=11;for(const X of[212,300]){x.beginPath();x.moveTo(X-22,250);x.quadraticCurveTo(X,272,X+22,250);x.stroke();}x.fillStyle='#e0e6ea';x.font='bold 56px sans-serif';x.textAlign='center';x.fillText('SLEEP WELL',256,464);});
/* the Fuzz Tech wall: black glass and steel, clean, not a scratch on it */
const corpTex=()=>canvas(512,512,(x,w,h)=>{x.fillStyle='#1a2130';x.fillRect(0,0,w,h);for(let i=0;i<2;i++)for(let j=0;j<4;j++){const g=x.createLinearGradient(i*256,j*128,i*256+256,j*128+128);g.addColorStop(0,'#273247');g.addColorStop(.5,'#1b2333');g.addColorStop(1,'#141a27');x.fillStyle=g;x.fillRect(i*256+3,j*128+3,250,122);x.fillStyle='rgba(150,190,255,.22)';x.fillRect(i*256+3,j*128+3,250,1.5);}});

// the lane you come in by: how far west it runs, its two sides, the height of the wall at its end, and what stands in it [x, z, width, depth, top]
export const LANE_IN={x0:-147,z0:.5,z1:5.5,wall:3.3,start:-142,truck:-130,steam:[{x:-119,t:0,per:3.1,on:1.2},{x:-114.5,t:2.1,per:3.1,on:1.2},{x:-110,t:1.1,per:3.1,on:1.2}],water:{x0:-106,x1:-89.4},pads:[[-103.6,2.3],[-100,3.6],[-96.4,2.4],[-92.8,3.6]],shut:-73,boxes:[[-57.5],[-37]],gate:-53,drop:[-23.45,3.3],hang:3.1,pup:[-54.6,4.75],steps:[[-132.35,4.35,1.6,1.8,1],[-130,2.1,2.3,3.2,2.6],[-130,4.6,2.3,1.8,1.9],[-103.6,2.3,2,2,.6],[-100,3.6,2,2,.6],[-96.4,2.4,2,2,.6],[-92.8,3.6,2,2,.6],[-66.5,3,.7,5,.75],[-54.6,4.75,1,1,.7],[-46.5,3.9,1.6,3.2,1.05],[-46.5,1.4,1.7,1.7,1],[-21.55,3.7,1.9,2,2.2]]};
const westPanes=()=>[-144,-140.6,-134.5,-131,-126,-123.4,-117.5,-112,-107,-99.4,-95.5,-90,-84,-80.5].flatMap((a,i)=>[['a',a,5+(i%3)*.2,[0,7,1,0,4,7,3,0,5,7,0,2,1,0][i]],['b',-a+(i%2?1.3:-.6),5.1,[7,0,0,3,7,1,0,6,0,1,7,0,4,7][i]]].concat(i%3?[]:[['a',a+1,7.6,i%2?6:0]]));
const LINES={brick:3.2,cobble:4,plank:1.6,concrete:2.6};
export function dressAlley({scene,own,renderer,U,bulbs,wireBear,noRefl,camera,soft}){
  scene.traverse(m=>{if(m.userData.flat)m.visible=false;});
  const T=new THREE.TextureLoader(),env=neonEnv(renderer),pic=(n,srgb)=>{const t=T.load(new URL(`./assets/tex/${n}.jpg`,import.meta.url).href);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;};
  const surf=(n,rough,bump=1,k=.8)=>new THREE.MeshStandardMaterial({map:pic(n,true),normalMap:pic(n+'_n'),normalScale:new THREE.Vector2(bump,bump),roughness:rough,metalness:0,envMap:env,envMapIntensity:k,vertexColors:true});
  const brick=surf('brick',.72,1.1),conc=surf('concrete',.7,.8),wood=surf('plank',.62,.9),std=(o)=>new THREE.MeshStandardMaterial({envMap:env,envMapIntensity:.6,vertexColors:true,...o});
  const corpT=corpTex();corpT.wrapS=corpT.wrapT=THREE.RepeatWrapping;const corp=std({map:corpT,roughness:.24,metalness:.55,envMapIntensity:1.15});
  const shut=std({map:shutterTex(),roughness:.5,metalness:.35}),wt=windowTex(),win=std({map:wt,emissive:0xffffff,emissiveMap:wt,emissiveIntensity:.95,roughness:.12,envMapIntensity:.7});
  const L=new Lay(),K=new Kit(),B=LINES.brick,C=LINES.concrete,P=LINES.plank;

  /* ---- the houses. at(along, up, out) turns a spot on a wall into a spot in the world ---- */
  const face={n:(a,y,o)=>[a,y,-12+o],s:(a,y,o)=>[-a,y,12-o],w:(a,y,o)=>[-20.2+o,y,-a],a:(a,y,o)=>[a,y,.5+o],b:(a,y,o)=>[-a,y,5.5-o],m:(a,y,o)=>[LANE_IN.x0-9+o,y,-a]},run={n:[1,0,0],s:[-1,0,0],w:[0,0,-1],a:[1,0,0],b:[-1,0,0],m:[0,0,-1]},turn={n:0,s:N,w:E,a:0,b:N,m:E};
  const slab=(f,m,a0,a1,y0,y1,out,c,s)=>{const w=a1-a0,d=run[f].map(v=>v*w),q=face[f](a0,y0,out);L.quad(m,q,d,[0,y1-y0,0],c,s);
    if(out>.02){const o0=face[f](a0,y0,0),dn=q.map((v,i)=>v-o0[i]);L.quad(m,o0,dn,[0,y1-y0,0],c,s);const e=face[f](a1,y0,out);L.quad(m,e,dn.map(v=>-v),[0,y1-y0,0],c,s);L.quad(m,face[f](a0,y1,out),d,dn.map(v=>-v),c,s);L.quad(m,face[f](a0,y0,0),d,dn,c,s);}};
  const house=(f,a0,a1,h,c,trim)=>{slab(f,brick,a0,a1,.9,h,.01,c,B);slab(f,conc,a0,a1,0,.9,.07,0x8d8a88,C);for(const a of[a0,a1-.5])slab(f,brick,a,a+.5,.9,h,.12,c,B);slab(f,conc,a0,a1,3.18,3.36,.1,trim,C);slab(f,conc,a0,a1,h-.5,h-.28,.16,trim,C);slab(f,conc,a0-.02,a1+.02,h-.12,h+.12,.3,trim,C);};
  const pane=(f,a,y,w,h,i,trim=0x9a938c)=>{const u=i%4/4,v=i>>2?0:.5;slab(f,conc,a-w/2-.16,a+w/2+.16,y+h/2,y+h/2+.24,.13,trim,C);slab(f,conc,a-w/2-.2,a+w/2+.2,y-h/2-.14,y-h/2,.2,trim,C);
    L.quad(win,face[f](a-w/2,y-h/2,.03),run[f].map(q=>q*w),[0,h,0],0xffffff,1,[u+.004,v+.004,u+.246,v+.496]);const r=turn[f],bar=(da,dy,W,H)=>{const[x,Y,z]=face[f](a+da,y+dy,.06);K.box(DARK,W,H,.07,0x20242c,x,Y,z,0,r,0);};
    bar(0,0,.05,h);bar(0,h*.06,w,.05);bar(-w/2,0,.07,h);bar(w/2,0,.07,h);bar(0,h/2,w,.07);bar(0,-h/2,w,.07);};
  house('n',-20.2,-6.9,11,0xd8b8b0,0x9a8f88);house('n',-6.9,8.3,9.4,0x8fa0b4,0x8a939c);house('n',8.3,19.8,10.6,0xe0c09a,0xa0948a);
  house('w',-12,-5.5,10.2,0xb0a0a8,0x908a90);house('w',-.5,12,9,0xe0b8a0,0x9c9088);house('s',-19.8,-6.4,9.6,0xa8a4b4,0x8e8c94);house('s',-6.4,7.6,9,0xd8b0a4,0x988e88);house('s',7.6,20.2,10,0x98a8b0,0x8a9098);
  for(const[a,y,i]of[[-18.6,4.35,1],[-16,4.35,7],[-13.9,4.35,4],[-8.3,4.35,6],[-18.6,8,0],[-16,8,2],[-11.4,8,3],[-8.6,8,1],[-5.6,4.4,5],[-3.4,4.4,0],[-1.2,4.4,3],[6.7,4.4,2],[-5.6,7.6,7],[-3.2,7.6,1],[-.8,7.6,4],[1.6,7.6,0],[4,7.6,6],[6.4,7.6,5],[9.7,4.5,6],[17.6,4.5,0],[9.7,8,1],[12,8,7],[14.6,8,3],[17.4,8,2]])pane('n',a,y,1.25,1.75,i);
  for(const[a,y,i]of[[-10.4,4.7,2],[-7.9,4.7,1],[3.2,5.3,4],[5.6,5.3,1],[8,5.3,7],[10.2,5.3,5]])pane('w',a,y,1.25,1.7,i);
  for(const[a,y,i]of[[-14.4,6.3,1],[-12,6.3,0],[-9.4,6.3,4],[-7.6,6.3,7],[-4.6,5.6,3],[-1.8,5.6,6],[.8,5.6,1],[5.6,5.6,2],[9.4,4.6,5],[12,4.6,7],[14.6,4.6,1],[17.6,4.6,0],[9.4,7.6,0],[12,7.6,6],[14.6,7.6,2],[17.6,7.6,1]])pane('s',a,y,1.25,1.7,i);

  /* ---- fire escapes ---- */
  const near=[],part=(x0,x1,y0,y1,z0,z1)=>{const k=new Kit(),g=new THREE.Group();own.add(g);near.push({k,g,b:[x0-.5,x1+.5,y0-.4,y1+.4,z0-.5,z1+.5]});return k;}; // these step out of the way when the camera is inside them
  const escape=(f,a,w,ys)=>{const p=face[f](a,ys[0],0),q=face[f](a,ys[0],1.05),k=f==='w'?part(p[0],q[0],2.2,8.2,p[2]-w/2,p[2]+w/2):part(p[0]-w/2,p[0]+w/2,2.2,8,p[2],q[2]);const put=(da,y,o,W,H,D,rz=0)=>{const[x,Y,z]=face[f](a+da,y,o);k.box(METAL,W,H,D,0x5a4a44,x,Y,z,0,turn[f],rz);};
    ys.forEach((y,n)=>{put(0,y,.55,w,.05,1);for(let i=0;i<=6;i++)put(-w/2+i*w/6,y+.45,1.02,.035,.9,.035);for(const s of[-1,1])for(const o of[.3,.65])put(s*w/2,y+.45,o,.035,.9,.035);for(const h of[.45,.9]){put(0,y+h,1.02,w,.04,.04);for(const s of[-1,1])put(s*w/2,y+h,.55,.04,.04,1);}for(const s of[-1,1])put(s*w*.4,y-.22,.4,.05,.05,.95);
      if(n<ys.length-1){const h=ys[n+1]-y,l=Math.hypot(h,w*.62),r=Math.atan2(h,w*.62);for(const o of[.28,.72])put(0,y+h/2,o,l,.11,.04,r);for(let i=1;i<10;i++)put((i/10-.5)*w*.62,y+h*i/10,.5,.2,.025,.46);}});
    for(const s of[-.2,.2])put(-w/2+.5+s,ys[0]-.75,1,.035,1.5,.035);for(let i=0;i<5;i++)put(-w/2+.5,ys[0]-.2-i*.28,1,.4,.03,.03);};
  escape('n',13.6,4.6,[3.75,6.6]);escape('w',6.6,3.4,[4.2,7]);

  /* ---- the back of the Fuzz Tech building ---- */
  const EX=19.78,H=13;for(const[z0,z1,y0]of[[-12,-1.55,0],[1.55,12,0],[-1.55,1.55,3.62]])L.quad(corp,[EX,y0,z0],[0,0,z1-z0],[0,H-y0,0],0xffffff,4);
  for(const z of[-11.8,-7.6,-2.3,2.3,7.6,11.8])K.box(METAL,.1,H,.14,0x2a3344,EX,H/2,z);for(const y of[4.1,9.6,H])K.box(METAL,.12,.12,24,0x3a465a,EX,y,0);
  const cool=new THREE.MeshBasicMaterial({color:0xcfe4ff});cool.userData.c=new THREE.Color(0xcfe4ff).multiplyScalar(1.7);bulbs.push(cool);
  const glow=(w,h,d,x,y,z,m=cool)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);own.add(q);return q;};
  // a porch over the door, lit from under
  K.box(PAINT,1.5,.16,5.2,0x232c3c,EX-.72,4.02,0);K.box(METAL,.06,.2,5.24,0x8fa4c0,EX-1.47,4.02,0);glow(1,.03,4.4,EX-.75,3.925,0);
  for(const z of[-9.7,-5,5,9.7])glow(.03,8.4,.05,EX-.03,5.2,z);for(const s of[-1,1])glow(.03,.05,9.8,EX-.03,.3,s*6.8); // thin cold lines: nothing else in the alley is this tidy
  const name=canvas(2048,512,(x,w,h)=>{x.fillStyle='#fff';x.strokeStyle='#fff';wireBear(x,250,268,190,6);x.textAlign='left';x.textBaseline='middle';x.font='bold 224px sans-serif';x.fillText('FUZZ TECH',500,178,1500);x.font='bold 112px sans-serif';x.fillText('I N D U S T R I E S',508,362,1484);});
  const signM=new THREE.MeshBasicMaterial({map:name,transparent:true,depthWrite:false,color:0xbfe0ff});signM.fog=false;signM.userData.c=new THREE.Color(0x9fd0ff).multiplyScalar(2.1);bulbs.push(signM);
  const board=new THREE.Mesh(new THREE.PlaneGeometry(16.4,4.1),signM);board.position.set(EX-.14,7.5,0);board.rotation.y=-E;own.add(board);
  const small=(txt,sub,z,c)=>{const t=canvas(512,256,(x,w,h)=>{x.fillStyle='#0c111a';x.fillRect(0,0,w,h);x.fillStyle=c;x.fillRect(0,0,w,14);x.fillStyle='#e8eef6';x.textAlign='center';x.font='bold 66px sans-serif';x.fillText(txt,w/2,120,470);x.font='34px sans-serif';x.fillStyle='#a8b4c4';x.fillText(sub,w/2,188,470);});const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.95),new THREE.MeshBasicMaterial({map:t,color:0xb8b8b8}));m.position.set(EX-.03,2.35,z);m.rotation.y=-E;own.add(m);};
  small('STAFF ONLY','Fuzz Tech rear entrance',2.75,'#19a0ff');small('DELIVERIES','Ring once. Be quiet.',6,'#19a0ff');small('NO ENTRY','This area is watched',-9.7,'#ff3d5e');
  // the tower: this wall is its foot. It goes straight up from here, and the lane and the wall are laid out so you look up at it
  {const T0=H,T1=64,D=18,Z=2.8,t=canvas(1024,2048,(x,w,h)=>{x.fillStyle='#070b14';x.fillRect(0,0,w,h);for(let j=0;j<68;j++){const dark=j%17===16;for(let i=0;i<32;i++){const r=rnd(),X=i*32,Y=j*30.1;x.globalAlpha=1;x.fillStyle='#101a2c';x.fillRect(X+2,Y+3,28,23);if(dark)continue;if(r>.5){x.fillStyle=r>.95?'#ffd9a0':r>.72?'#79b4f2':'#28508c';x.globalAlpha=rr(.35,1);x.fillRect(X+2,Y+3,28,23);x.globalAlpha=.35;x.fillStyle='#02040a';x.fillRect(X+2,Y+18,28,8);}}}x.globalAlpha=1;}),m=new THREE.MeshBasicMaterial({map:t,color:0x9fb2d8,fog:false}),side=new THREE.MeshBasicMaterial({color:0x0a101c,fog:false}),q=new THREE.Mesh(new THREE.BoxGeometry(16,T1-T0,D),[side,m,side,side,m,m]);q.position.set(EX+8.25,(T0+T1)/2,Z);own.add(q);
    const fin=new THREE.MeshBasicMaterial({fog:false});fin.color.set(0x8fc8ff).multiplyScalar(1.35);const fins=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),fin,8),M=new THREE.Matrix4(),put=(i,w,h,d,x,y,z)=>fins.setMatrixAt(i,M.makeScale(w,h,d).setPosition(x,y,z));for(const[i,z]of[[0,Z-D/2],[1,Z+D/2],[2,Z-4.6],[3,Z+4.6]])put(i,.12,T1-T0,.12,EX+.2,(T0+T1)/2,z);put(4,.1,.12,D,EX+.2,T1,Z);put(5,.1,.14,24,EX-.04,T0+.06,0);put(6,.1,.1,D,EX+.2,T0+18.5,Z);put(7,.12,9,.12,EX+8,T1+4.5,Z);fins.frustumCulled=false;own.add(fins);
    const red=new THREE.Mesh(new THREE.SphereGeometry(.5,10,8),new THREE.MeshBasicMaterial({color:0xff3020,fog:false}));red.position.set(EX+8,T1+9.2,Z);own.add(red);
    const dk=new THREE.Mesh(new THREE.PlaneGeometry(9,12.5),new THREE.MeshBasicMaterial({color:0x060a12,fog:false}));dk.position.set(EX+.14,23.6,Z);dk.rotation.y=-E;own.add(dk);
    const lt=canvas(512,700,(x)=>{x.strokeStyle=x.fillStyle='#fff';wireBear(x,256,280,205,8);x.textAlign='center';x.font='bold 84px sans-serif';x.fillText('FUZZ TECH',256,590,480);x.font='bold 46px sans-serif';x.fillText('T O W E R',256,658);}),lm=new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false,fog:false,color:new THREE.Color(0x6cc0ff).multiplyScalar(1.7)}),l=new THREE.Mesh(new THREE.PlaneGeometry(8.7,11.9),lm);l.position.set(EX+.08,23.6,Z);l.rotation.y=-E;own.add(l);}

  /* ---- noodle bar: the front of the first roof ---- */
  L.box(wood,8.02,3.2,3.2,1,1.602,10.61,0x9a7a66,P);L.box(conc,8.1,.12,3.3,1,3.15,10.6,0x6a6a70,C);
  const barM=std({map:barTex(),roughness:.6});barM.emissive.set(0xffffff);barM.emissiveMap=barM.map;barM.emissiveIntensity=.6;L.quad(barM,[4.1,1.05,8.985],[-5.4,0,0],[0,1.45,0],0xffffff,1,[0,0,1,1]);
  for(const x of[4.16,-1.36])L.box(wood,.14,1.7,.16,x,1.75,8.95,0x6a4a38,P);L.box(wood,5.7,.1,.5,1.4,1.03,8.76,0xc09a78,P);L.box(wood,5.6,.95,.1,1.4,.5,8.95,0x7a4a38,P);
  const aw=part(-1.4,4.2,1.9,2.9,8,9);for(let i=0;i<7;i++){const x=-1.0+i*.8,c=i%2?0x8c8274:0x7a201c;aw.box(DARK,.79,.05,.95,c,x,2.52,8.55,.32);aw.box(DARK,.79,.2,.02,c,x,2.26,8.1);}
  const ST=new THREE.CylinderGeometry(1,1,1,16);for(const x of[-.6,.6,1.8,3]){K.add(DARK,ST,0x8c2420,x,.62,8.42,0,0,0,.17,.07,.17);K.add(METAL,ST,0x8a94a0,x,.32,8.42,0,0,0,.025,.6,.025);K.add(METAL,ST,0x5a626c,x,.02,8.42,0,0,0,.15,.03,.15);}
  const lan=new THREE.MeshBasicMaterial({color:0xff5a2a});lan.userData.c=new THREE.Color(0xff4a1c).multiplyScalar(1.5);bulbs.push(lan);
  const bulbM=new THREE.MeshBasicMaterial({color:0xffd08a});bulbM.userData.c=new THREE.Color(0xffc878).multiplyScalar(1.9);bulbs.push(bulbM);
  const spots=[],lamps=[];for(const x of[-2.2,-1.7,4.6])lamps.push([x,2.1,8.8,.15]);
  // strings of lights over the alley
  const line=(a,b,sag,n,list,r)=>{const c=new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a),new THREE.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2-sag*2,(a[2]+b[2])/2),new THREE.Vector3(...b));own.add(new THREE.Mesh(new THREE.TubeGeometry(c,18,.015,4),new THREE.MeshBasicMaterial({color:0x07080c})));for(let i=1;i<n;i++){const p=c.getPoint(i/n);list.push([p.x,p.y-r*1.2,p.z,r]);}};
  line([-7.2,6.7,-11.9],[-4.4,6.4,11.9],.55,13,spots,.06);line([6.2,7,-11.9],[7.6,6.6,11.9],.6,13,spots,.06);line([-1.6,6.2,-11.9],[1.6,5.7,11.9],.5,8,lamps,.24);
  const inst=(g,m,l,sy=1)=>{const q=new THREE.InstancedMesh(g,m,l.length),M=new THREE.Matrix4();l.forEach(([x,y,z,r],i)=>q.setMatrixAt(i,M.makeScale(r,r*sy,r).setPosition(x,y,z)));q.frustumCulled=false;own.add(q);};
  inst(new THREE.SphereGeometry(1,8,6),bulbM,spots,1.2);inst(new THREE.SphereGeometry(1,14,10),lan,lamps,1.1);for(const[x,y,z,r]of lamps)for(const s of[-1,1])K.add(DARK,ST,0x140c0a,x,y+s*r*1.08,z,0,0,0,r*.45,r*.2,r*.45);
  const warm=new THREE.PointLight(0xff9a48,17,13,2);warm.position.set(1.4,3.7,7.5);own.add(warm);
  const dock=new THREE.PointLight(0xc8d8ff,30,15,2);dock.position.set(-14,4.4,7.6);own.add(dock);
  const steam=[0,1,2].map(i=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:0xffc890,transparent:true,opacity:0,depthWrite:false}));own.add(noRefl(m));return m;});

  /* ---- the toy repair shop: the front of the second roof ---- */
  L.box(conc,6.02,3.9,3.2,10.4,1.952,10.61,0x8898a4,C);L.box(conc,6.12,.14,3.3,10.4,3.84,10.6,0x70747c,C);L.quad(shut,[10.6,.05,8.97],[-3,0,0],[0,2.6,0],0xffffff,1,[0,0,1,1]);for(const x of[10.68,7.52])K.box(METAL,.14,2.7,.14,0x454e58,x,1.35,8.95);K.box(METAL,3.3,.26,.22,0x454e58,9.1,2.74,8.93);

  /* ---- loading dock, dumpster, crates, barriers ---- */
  L.box(conc,6,1.98,2.4,-11.5,.99,9.8,0x9a9a98,C);K.box(METAL,6.04,.12,.08,0x6a7480,-11.5,1.94,8.58);for(const x of[-13.9,-12.3,-10.7,-9.1])K.box(DARK,.36,.7,.1,0x0c0d10,x,1.45,8.56);L.quad(shut,[-9.4,2,11.86],[-4.2,0,0],[0,2.3,0],0xb8c0c8,1,[0,.1,.9,.9]);for(const x of[-9.35,-13.65])K.box(METAL,.12,2.4,.1,0x454e58,x,3.2,11.84);
  {const x=-5.75,z=9.9,g=0x24503f;K.box(PAINT,4.3,.78,1.7,g,x,.5,z);for(let i=0;i<8;i++)K.box(PAINT,.1,.76,1.8,0x1c4032,x-2+i*.571,.5,z);K.box(METAL,4.4,.07,1.8,0x2c5a48,x,.87,z);for(const s of[-1,1])K.box(DARK,2.14,.09,1.74,0x14181a,x+s*1.08,.955,z);for(const s of[-1,1])for(const t of[-1,1])K.add(DARK,ST,0x0a0a0c,x+s*1.8,.09,z+t*.65,E,0,0,.09,.07,.09);}
  const crates=[[-8.2,-6.3,2,2,1],[-14,-5.6,1.8,1.8,1],[-6.4,7.6,1.6,1.6,1],[-2.5,6,2,2,1],[.2,6.6,1.6,1.6,1],[-1.5,3.7,1.4,1.4,.8]],sten=canvas(512,256,(x,w,h)=>{x.fillStyle=x.strokeStyle='#14100c';wireBear(x,110,130,82,5);x.font='bold 62px sans-serif';x.fillText('FUZZ TECH',210,112,290);x.font='bold 34px sans-serif';x.fillText('KEEP ASLEEP',212,166,280);}),stenM=new THREE.MeshStandardMaterial({map:sten,transparent:true,opacity:.85,depthWrite:false,roughness:.8});
  crates.push([-132.35,4.35,1.6,1.8,1],...LANE_IN.pads.map(([x,z])=>[x,z,2,2,.6]),[-21.55,3.7,1.9,2,1.1],[-21.55,3.7,1.9,2,1.1,1.1],[-46.5,1.4,1.7,1.7,1],[-54.6,4.75,1,1,.7]);const crate=(L,[x,z,w,d,h,yb=0],i)=>{const c=[0xffffff,0xe0d0c0,0xd8d8d0][i%3],e=.1,t=.05;L.box(wood,w-t*2,h-.06,d-t*2,x,yb+h/2-.01,z,c,P);
    const bar=(W,H,D,X,Y,Z)=>L.box(wood,W,H,D,x+X,yb+Y,z+Z,0xb89a80,P*1.7);for(const s of[-1,1]){for(const q of[e/2,h-e/2]){bar(w,e,t,0,q,s*(d/2-t/2));bar(t,e,d-t*2,s*(w/2-t/2),q,0);}for(const q of[-1,1]){bar(e,h-e*2,t,q*(w/2-e/2),h/2,s*(d/2-t/2));bar(t,h-e*2,e,s*(w/2-t/2),h/2,q*(d/2-e/2-t));}bar(w,.05,e,0,h-.025,s*(d/2-e/2));bar(e,.05,d-e*2,s*(w/2-e/2),h-.025,0);}
    {const X=w/2-t+.006,Z=d/2-t+.006,y=yb+h/2-.275,A=1.1,U=[0,0,1,1],up=[0,.55,0];L.quad(stenM,[x-X,y,z-A/2],[0,0,A],up,0xffffff,1,U).quad(stenM,[x+X,y,z+A/2],[0,0,-A],up,0xffffff,1,U).quad(stenM,[x+A/2,y,z-Z],[-A,0,0],up,0xffffff,1,U).quad(stenM,[x-A/2,y,z+Z],[A,0,0],up,0xffffff,1,U);}};crates.forEach((c,i)=>crate(L,c,i));{const l=new Lay(),g=scene.getObjectByName('drop');crate(l,[0,0,1.9,2,1.1],1);l.build(g);const k=new Kit();for(const q of[-.6,.6])k.box(METAL,.09,1.14,2.03,0x4a525a,q,.55,0);k.box(METAL,1.3,.06,1.3,0x5a636c,0,1.12,0);k.build(g);}
  // the lane to the door: a steel fence on one side, concrete blocks on the other
  for(let i=0;i<4;i++){L.box(conc,2.94,.62,.4,9.5+i*3,.69,3.1,0xb8b8b4,C);L.box(conc,2.94,.4,.62,9.5+i*3,.2,3.1,0xa8a8a4,C);for(let j=0;j<4;j++)K.box(DARK,.34,.12,.012,j%2?0x16161a:0xc8921c,8.55+i*3+j*.62,.82,2.89,0,0,0);}
  // steel cabinets that feed the building
  for(let i=0;i<5;i++){const x=-1.5+i*2.1;K.box(PAINT,1.46,2.9,.92,0x3c4a4e,x,1.5,-11);K.box(METAL,1.5,.1,1,0x59666c,x,2.95,-11);K.box(DARK,1.4,.1,.9,0x121417,x,.05,-11);for(const s of[-1,1]){K.box(PAINT,.68,2.6,.05,0x465558,x+s*.355,1.5,-10.53);K.box(METAL,.03,.22,.05,0xa8b4bc,x+s*.07,1.5,-10.48);for(let j=0;j<5;j++)K.box(DARK,.46,.025,.03,0x14181a,x+s*.355,.45+j*.07,-10.5);}}
  const warnT=canvas(128,128,x=>{x.fillStyle='#e0a81c';x.beginPath();x.moveTo(64,8);x.lineTo(122,114);x.lineTo(6,114);x.fill();x.fillStyle='#14120c';x.beginPath();x.moveTo(70,34);x.lineTo(48,76);x.lineTo(62,76);x.lineTo(54,106);x.lineTo(82,64);x.lineTo(67,64);x.fill();}),warnM=new THREE.MeshStandardMaterial({map:warnT,transparent:true,roughness:.6});for(let i=0;i<5;i++)L.quad(warnM,[-2.03+i*2.1,1.88,-10.49],[.34,0,0],[0,.34,0],0xffffff,1,[0,0,1,1]);

  /* ---- the small stuff ---- */
  const bagG=new THREE.SphereGeometry(1,14,10);{const p=bagG.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i),k=1+.07*Math.sin(a*5+y*3)+.05*Math.sin(a*9-y*7);p.setXYZ(i,p.getX(i)*k,y>.7?y+(y-.7)*1.5:y,p.getZ(i)*k);}bagG.computeVertexNormals();}
  const bag=(x,z,r,c=0x0e1014,y=0)=>K.add(METAL,bagG,c,x,y+r*.72,z,rr(-.2,.2),rr(0,6),rr(-.2,.2),r,r*.8,r);
  for(const[x,z]of PILES){bag(x-.35,z-.1,.42);bag(x+.4,z+.15,.38,0x14161c);bag(x+.05,z-.35*Math.sign(z),.33,0x101216);bag(x,z+.1,.34,0x0c0e12,.42);}
  const ac=(f,a,y)=>{const q=(da,dy,o,W,H,D,m,c)=>{const[x,Y,z]=face[f](a+da,y+dy,o);K.box(m,W,H,D,c,x,Y,z,0,turn[f],0);};q(0,0,.32,1.05,.7,.5,PAINT,0x8d9498);q(-.15,0,.575,.6,.56,.02,DARK,0x15181c);for(let i=0;i<6;i++)q(-.15,-.22+i*.088,.59,.62,.02,.02,METAL,0x7c868c);q(0,-.4,.3,1.1,.06,.55,METAL,0x3a4046);};
  for(const[f,a,y]of[['n',2.8,4.2],['n',7.9,6],['s',-10.7,5],['s',.1,4.2],['s',11,6.2],['s',16.2,6.2]])ac(f,a,y);
  const paper=new THREE.MeshStandardMaterial({color:0x8a8478,roughness:.9,side:THREE.DoubleSide}),pg=new THREE.PlaneGeometry(.3,.22).rotateX(-E),pq=new THREE.InstancedMesh(pg,paper,26),M4=new THREE.Matrix4();for(let i=0;i<26;i++)pq.setMatrixAt(i,M4.makeRotationY(rr(0,6)).setPosition(rr(-19,18),.03,rnd()<.5?rr(-11,-7):rr(4,8)));own.add(noRefl(pq));

  /* ---- the dark lane you come in by. Its own pieces, so the phone can skip it once you are over the wall ---- */
  const mag=new THREE.Group(),crane=new THREE.Group(),laneG=new THREE.Group();own.add(laneG);L.build(own);K.build(own);L.b.clear();K.b.clear();
  house('a',-86,-69,9.4,0x84706c,0x74706e);house('a',-69,-52,10.4,0x74707c,0x68666e);house('a',-52,-36,10,0x7a7480,0x6a6870);house('a',-36,-20.5,8.6,0x8a7468,0x76706c);house('b',20.5,33,9.2,0x74707c,0x68666e);house('b',33,52,10.4,0x84706c,0x74706e);house('b',52,66,8.8,0x8a7468,0x76706c);house('b',66,86,10.2,0x7a7480,0x6a6870);house('a',-103,-86,10.6,0x7a7480,0x6a6870);house('a',-121,-103,9.2,0x8a7468,0x76706c);house('a',-138,-121,10.8,0x74707c,0x68666e);house('a',-154,-138,9.6,0x84706c,0x74706e);house('b',86,102,9,0x84706c,0x74706e);house('b',102,120,10.6,0x74707c,0x68666e);house('b',120,137,9.4,0x8a7468,0x76706c);house('b',137,154,10.4,0x7a7480,0x6a6870);house('m',-16,12,11,0x5a5a6a,0x55555f);
  for(const[f,a,y,i]of[['a',-72.5,4.9,3],['a',-69.8,7.4,0],['a',-64.4,4.9,7],['a',-61.8,5.2,0],['a',-49.6,4.9,1],['a',-46.8,4.9,0],['a',-42.4,5.2,7],['a',-31,4.9,0],['a',-28.4,4.9,3],['a',-24.6,4.9,7],['a',-31,7.2,6],['b',24.5,5.1,0],['b',29,5.1,7],['b',36,5.1,1],['b',41,5.1,0],['b',29,7.4,2],['b',47,5.1,3],['b',56.5,5,0],['b',60,5,4],...westPanes(),['b',69,5.1,7],['b',73,5.1,0],['m',-6,4.8,1],['m',-2.6,4.8,0],['m',-4.3,8,6]])pane(f,a,y,1.15,1.6,i);
  {const H=LANE_IN.wall;L.box(brick,.66,H-.16,5.02,-20.24,(H-.16)/2,3,0xa08888,B);L.box(conc,.86,.16,5.02,-20.24,H-.08,3,0x9a968f,C);} // the wall, stone along the top
  for(let i=0;i<2;i++){const X=-66.5,z=1.76+i*2.5;L.box(conc,.62,.34,2.44,X,.17,z,0x9a9a96,C);L.box(conc,.36,.42,2.44,X,.54,z,0xb0b0aa,C);for(const s of[-1,1])for(let j=0;j<5;j++)K.box(DARK,.012,.12,.3,j%2?0x16161a:0xc8921c,X+s*.186,.6,z-.9+j*.45);}
  {const x=-46.5,z=3.88,g=0x2a3f58;K.box(PAINT,1.5,.8,3.1,g,x,.52,z);for(let i=0;i<7;i++)K.box(PAINT,1.58,.78,.1,0x20324a,x,.52,z-1.44+i*.48);K.box(METAL,1.6,.07,3.2,0x34506e,x,.92,z);for(const s of[-1,1])K.box(DARK,1.54,.09,1.56,0x14181a,x,1.005,z+s*.79);}
  bag(-30.6,5.05,.4);bag(-29.9,5.1,.32,0x14161c);bag(-44.6,5,.42);bag(-44.9,4.3,.3);bag(-71,.95,.36,0x101216);bag(-62.8,5.05,.42);bag(-62,5.1,.3,0x14161c);bag(-50.6,.95,.34);ac('a',-66.6,3.95);ac('a',-33.4,3.95);ac('b',32,4.1);ac('a',-22.8,6.7);ac('b',50,4.4);ac('b',64.4,4.1);
  for(const[x,z]of[[-76,5.38],[-68.6,.62],[-59.8,.62],[-60.8,5.38],[-49,5.38],[-41.2,.62],[-33.8,5.38],[-27,.62]]){K.add(METAL,ST,0x2c323a,x,4.2,z,0,0,0,.09,8.4,.09);for(const y of[1.4,3.8,6.2])K.box(METAL,.28,.08,.16,0x20252c,x,y,z);}
  // the gate's posts, and the cable that feeds it and the little one's charger from the first box
  for(const s of[-1,1])K.box(METAL,.2,3.4,.2,0x4a545c,LANE_IN.gate,1.7,3+s*2.42);K.box(METAL,.2,.16,5,0x4a545c,LANE_IN.gate,3.42,3);
  const tube=(pts,r,c)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),pts.length*7,r,6);K.add(DARK,g,c);};
  tube([[-57.1,.75,.75],[-57,.05,1],[-56,.05,1.6],[-55.4,.05,3],[-55.2,.05,4.2],[-55.05,.4,4.6],[-54.9,.72,4.75]],.03,0x5a1810);K.add(METAL,ST,0x6a737a,-56.88,3.62,.75,0,0,E,.1,.1,.1);tube([[-56.93,3.62,.75],[-56.5,3.6,.72],[-55,3.42,.62],[-53.6,3.5,.65],[-53,3.45,.8]],.035,0x15181c);
  // the fallen cable in the water, and the magnet on its arm over the crate
  tube([[-34.4,6,.62],[-34.6,3,.8],[-34.9,.1,1.4],[-35.6,.05,2.4],[-36.4,.05,2.9]],.045,0x5a1810);K.add(METAL,ST,0x6a737a,-36.38,3.62,.75,0,0,E,.1,.1,.1);tube([[-36.43,3.62,.75],[-35.8,3.66,.72],[-33,5.4,.62],[-28,6.4,.62],[-23.6,6.9,1.2],[-23.45,6.95,2.6]],.04,0x15181c);
  {const[x,z]=LANE_IN.drop,y=LANE_IN.hang+1.15;const a=new Kit();a.box(METAL,.3,.34,4.9,0x7a6414,x,8.3,3);for(const s of[-2.3,2.3])a.box(METAL,.5,.5,.12,0x4a525a,x,8.3,3+s);a.box(METAL,.5,.3,.5,0x3a424a,x,8.05,z);a.build(crane);laneG.add(crane);
    const k=new Kit();k.add(METAL,ST,0x15181c,0,2.1,0,0,0,0,.03,3.7,.03);k.add(METAL,ST,0x4a525a,0,.13,0,0,0,0,.62,.26,.62);k.add(DARK,ST,0x8a6414,0,.2,0,0,0,0,.64,.06,.64);k.build(mag);mag.position.set(x,y,z);crane.add(mag);}
  // the first half: the truck, the steam pipes, the cable in the water, the shutter's frame
  {const K=new Kit(),L=new Lay(),tr=new THREE.Group();tr.name='truck';laneG.add(tr);const X=LANE_IN.truck,w=0xb9c2cc,b=0x23324a,dk=0x0c0e12;K.box(PAINT,2.24,1.95,3.16,w,X,1.62,2.1);for(const s of[-1,1]){K.box(METAL,.05,.1,3.2,0x6a7684,X+s*1.12,.68,2.1);K.box(METAL,.05,.08,3.2,0x6a7684,X+s*1.12,2.56,2.1);for(const z of[.56,3.64])K.box(METAL,.06,1.95,.08,0x6a7684,X+s*1.12,1.62,z);
      for(const z of[1.35,4.75]){K.add(DARK,ST,dk,X+s*.92,.42,z,0,0,E,.42,.28,.42);K.add(METAL,ST,0x8a95a2,X+s*1.05,.42,z,0,0,E,.2,.06,.2);}K.box(DARK,.03,.5,.75,0x101a28,X+s*1.09,1.45,4.55);K.box(METAL,.05,.04,.2,0xaab4c0,X+s*1.12,1.08,4.25);K.box(DARK,.16,.3,.1,dk,X+s*1.18,1.42,5.2);K.box(DARK,.012,1.1,.012,dk,X+s*1.115,1.2,4.1);}
    K.box(PAINT,2.16,1.45,1.72,b,X,1.15,4.6);K.box(PAINT,2.1,.08,1.74,b,X,1.86,4.6);K.box(DARK,1.7,.3,4.8,dk,X,.5,3);K.box(DARK,1.9,.6,.03,0x101a28,X,1.45,5.47);
    const t=canvas(768,384,(x,w,h)=>{x.fillStyle=x.strokeStyle='#22324c';wireBear(x,150,200,112,7);x.textAlign='left';x.font='bold 92px sans-serif';x.fillText('FUZZ TECH',290,190,440);x.font='bold 40px sans-serif';x.fillText('Free with every order.',292,250,430);}),m=new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2});for(const s of[-1,1])L.quad(m,[X+s*1.126,.95,2.1-s*-1.4],[0,0,s*-2.8],[0,1.4,0],0xffffff,1,[0,0,1,1]);K.build(tr);L.build(tr);}
  for(const q of LANE_IN.steam)for(const s of[-1,1]){const z=3+s*2.36;K.add(METAL,ST,0x6a4a38,q.x+.32,2.1,z,0,0,0,.1,4.2,.1);K.add(METAL,ST,0x8a5a3a,q.x+.32,1.15,z,0,0,0,.15,.3,.15);K.add(METAL,ST,0x7a5240,q.x+.1,1.15,z,0,0,E,.07,.5,.07);K.add(DARK,ST,0x120c0a,q.x,1.15,z-s*.1,E,0,0,.09,.16,.09);K.add(METAL,new THREE.TorusGeometry(.17,.025,6,16),0xa02818,q.x+.32,1.75,z-s*.16);
    L.quad(warnM,[q.x-1.0,1.5,3+s*2.42],[s<0?.55:-.55,0,0],[0,.55,0],0xffffff,1,[0,0,1,1]);}
  tube([[-101.4,6.2,.62],[-101.6,3,.8],[-101.9,.2,1.6],[-101.2,.06,3.2],[-98.2,.06,1.2],[-97.6,.05,3.6]],.05,0x5a1810);
  for(const x of[LANE_IN.water.x0,LANE_IN.water.x1])for(let i=0;i<8;i++)K.box(DARK,.18,.03,.6,i%2?0x16161a:0xc8921c,x,.02,.82+i*.62);
  const top=new THREE.Group();top.name='shutTop';laneG.add(top); // everything over the shutter: lane.js hides it while it is between the camera and Fox
  {const X=LANE_IN.shut;for(const s of[-1,1])K.box(METAL,.34,3.5,.24,0x4a545c,X,1.75,3+s*2.4);const k=new Kit();k.box(PAINT,.6,.62,5,0x39434e,X,3.5,3);k.box(METAL,.5,.12,.12,0x8a95a2,X-.3,4.0,3);k.box(METAL,.1,.55,.1,0x8a95a2,X-.5,4.12,3);k.box(DARK,.2,2.14,3.68,0x0c0e12,X-.22,5.75,3);for(const s of[-1,1])k.box(METAL,.12,1.2,.12,0x4a545c,X-.1,4.3,3+s*1.6);k.build(top);
    const t=canvas(512,160,(x,w,h)=>{x.fillStyle='#0c111a';x.fillRect(0,0,w,h);x.fillStyle='#ff3d5e';x.fillRect(0,0,w,10);x.fillStyle='#e8eef6';x.textAlign='center';x.font='bold 60px sans-serif';x.fillText('AREA WATCHED',w/2,82,470);x.font='32px sans-serif';x.fillStyle='#a8b4c4';x.fillText('Fuzz Tech Industries',w/2,130,470);});const q=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.47),new THREE.MeshBasicMaterial({map:t,color:0xb8c4d4}));q.position.set(X-.32,3.55,1.5);q.rotation.y=-E;top.add(q);}
  bag(-145.4,1.1,.45);bag(-145.1,4.9,.4,0x14161c);bag(-137.4,.98,.36);bag(-126.6,5,.42);bag(-126,4.9,.3,0x14161c);bag(-86.6,.95,.34);bag(-79.4,5.05,.38);ac('a',-137.6,3.95);ac('b',128.6,4.2);ac('a',-103.4,4);ac('b',86.8,4.1);ac('a',-87,4.2);
  for(const[x,z]of[[-143.4,.62],[-136,5.38],[-127.6,.62],[-121.6,5.38],[-107.6,.62],[-88,5.38],[-81.6,.62]]){K.add(METAL,ST,0x2c323a,x,4.2,z,0,0,0,.09,8.4,.09);for(const y of[1.4,3.8,6.2])K.box(METAL,.28,.08,.16,0x20252c,x,y,z);}
  // Fuzz Tech on the walls: posters flat on the brick, lit ones hung out over the lane, and a screen that watches
  const flatP=[[1,-139,1.95],[4,-126.6,2],[2,-122.6,1.95],[6,-105.2,2],[0,-93.4,2.1],[3,-85.4,1.95],[5,-78.4,2],[7,-69.6,1.95],[2,-62.6,1.95],[4,-48.6,2],[1,-42.8,1.95],[6,-29.4,2]],flatQ=[[3,-138.4,2],[5,-123.6,2],[0,-108,2],[1,-86,2],[2,-81.4,1.95],[4,-71,2],[6,-58.6,2],[3,-42.4,2],[0,-31.6,2.1]];
  const hung=[[0,-126.2],[3,-113],[1,-104.4],[2,-88.6],[7,-64],[5,-49.8],[4,-33.6]];
  laneG.add(posters([...flatP.map(([i,x,y])=>[i,x,y,.535,0,2]),...flatQ.map(([i,x,y])=>[i,x,y,5.465,N,2])],.22));
  const hang=hung.map(([i,x])=>{const g=new THREE.Group(),K=new Kit();laneG.add(g);g.add(posters([[i,x-.07,5.15,4.62,-E,2.1]],.5));K.box(DARK,.12,2.22,1.52,0x14161c,x,5.15,4.62);for(const y of[4.4,5.9])K.box(METAL,.06,.06,.3,0x4a545c,x,y,5.42);K.box(METAL,.2,.05,1.52,0x4a545c,x-.03,6.28,4.62);K.build(g);return[g,x];});
  own.add(posters([[2,-9.6,2.2,-11.93,0,2.1],[0,7.4,2.3,-11.93,0,2.2],[1,-16.4,2.2,-11.93,0,2.1],[5,-20.13,2.2,-8.6,E,2.1],[3,-20.13,2.2,9.2,E,2.1],[7,4.95,2.1,11.93,N,2],[4,-17,2.1,11.93,N,2],[6,16.6,2.2,11.93,N,2.1],[0,14.4,2.3,-11.93,0,2.2]],.26));
  const eyes=watcher(3.5,1.97);eyes.g.position.set(LANE_IN.shut-.34,5.75,3);eyes.g.rotation.y=-E;top.add(eyes.g);
  // lamps that still work
  const lampM=new THREE.MeshBasicMaterial({color:0xffc27a});lampM.userData.c=new THREE.Color(0xffb866).multiplyScalar(2.2);bulbs.push(lampM);for(const x of[-23,-37,-57.5,-76.5,-89.5,-109,-124,-139.5]){K.box(METAL,.06,.06,.7,0x2a3038,x,4.62,.75);K.add(METAL,new THREE.ConeGeometry(1,1,14,1,true),0x39424c,x,4.5,1.05,0,0,0,.3,.24,.3);const q=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),lampM);q.position.set(x,4.4,1.05);laneG.add(q);}
  L.build(laneG);K.build(laneG);for(const q of near)q.k.build(q.g);const cp=camera.position;
  // two lamps do the work of five: each jumps to the next place while the camera can't see where it was
  const spot=(l,L,f)=>{let i=0;while(cp.x>L[i][0])i++;const[to,x,y,z,c,k]=L[i],from=i?L[i-1][0]:-1e9;l.position.set(x,y,z);l.color.setHex(c);l.intensity=k*f*Math.min(1,(to-cp.x)/2.5,(cp.x-from)/2.5);};
  // from deep in the lane the wall hides everything low in the yard: don't draw it
  let far=false,cn=0,off=[];const low=new THREE.Box3(),dropG=scene.getObjectByName('drop');
  const skip=()=>{scene.updateMatrixWorld();scene.traverse(m=>{if(!(m.isMesh||m.isSprite)||!m.visible||!m.layers.mask||m.isInstancedMesh)return;if(m.isSkinnedMesh||m.isSprite){low.min.setFromMatrixPosition(m.matrixWorld);low.max.copy(low.min);}else{if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();low.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);}if(low.min.x>-19.7&&low.max.y<3.4){off.push([m,m.layers.mask]);m.layers.mask=0;}});};
  const cull=()=>{const y=cp.x>-14;laneG.visible=!y;crane.visible=cp.x<-30.5;const n=cp.x<-38;if(n&&(!far||++cn%90===0))skip();if(!n&&far){for(const[m,k]of off)m.layers.mask=k;off=[];}far=n;};
  return{update(t,f){cull();if(laneG.visible){eyes.look(cp.x,cp.y-1,cp.z,t);for(const[g,x]of hang)g.visible=x-cp.x>(cp.y>3?5:2.5)&&x-cp.x<60;}mag.position.y+=((dropG.position.y<LANE_IN.hang-.6?7.2:LANE_IN.hang+1.15)-mag.position.y)*.05;for(const{g,b}of near)g.visible=!(cp.x>b[0]&&cp.x<b[1]&&cp.y>b[2]&&cp.y<b[3]&&cp.z>b[4]&&cp.z<b[5]);spot(dock,[[-116,-124,4.2,2.6,0xffb060,30],[-83,-89.5,4.2,2.6,0xffb060,30],[-52,-57.3,4.2,3.3,0xffb060,30],[-24,-24.6,4.2,2,0xffb060,36],[1e9,-14,4.4,7.6,0xc8d8ff,30]],f);spot(warm,[[-132,-139.5,3.9,2.4,0xffa050,26],[-99,-109,4.2,2.6,0xffb060,28],[-64,-75.5,3.8,2.2,0xffa050,22],[-31,-37,4.2,3.4,0xffb060,30],[1e9,1.4,3.7,7.5,0xff9a48,17]],f);win.emissiveIntensity=.55+.4*f;barM.emissiveIntensity=.08+.52*f;steam.forEach((m,i)=>{const k=(t*.22+i/3)%1;m.position.set(.2+i*1.1+Math.sin(t*.6+i)*.15,1.4+k*1.9,8.5);m.scale.setScalar(.5+k*1.3);m.material.opacity=.16*Math.sin(k*N)*f;});}};
}
// bags of trash in the corners. index.html makes them solid
export const PILES=[[-19.2,11],[18.9,-11.1],[6.2,11.3],[-19.2,-11]];
