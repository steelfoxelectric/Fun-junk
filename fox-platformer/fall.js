// The Long Way Down: between Chapters 4 and 5 you play Volt. She is on the tower roof looking for whoever copied her song, two guards come out for her, and she leaves over the edge.
// She falls beside the tower. The tower's own things are in the way, one kind at a time: its signs, its window cleaners, its deliveries. Then a delivery parachute, and a soft landing.
// Every kind starts at a checkpoint (STEPS). d is how far she has fallen, in metres; she is at y = -d. The tower's face is z = 0 and she keeps outside it. New lines are words on screen until they are recorded.
import * as THREE from 'three';
import {makeGlow} from './glow.js';
import {makeVolt,makeActor} from './cast.js';
import {makeCrowd} from './crowd.js';
import {sfx,mood,hush,wind,isMuted,setMuted,musicOff,setMusicOff,setPlaying} from './sound.js';
import {titleMenu,winMenu,pauseMenu,againMenu,arrive} from './menu.js';
import {posters} from './signs.js';
import {D,pips} from './hard.js';
const N=Math.PI,E=N/2,$=i=>document.getElementById(i),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>{k=cl(k,0,1);return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k,NOCUT=/[?&]nocut\b/.test(location.search);
const SPEED=26,STEPS=[0,350,680,985],PULL=[1040,1122],GROUND=1180,XR=8,ZR=[1.7,10.6],PAD={x:-3.5,z:7};
const canvas=$('c'),renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(60,1,.1,2600);scene.background=new THREE.Color(0x0a0d22);scene.fog=new THREE.Fog(0x10143a,50,230);
const hemi=new THREE.HemisphereLight(0x8fa4ff,0x3a2030,1.5),moon=new THREE.DirectionalLight(0xbfd0ff,1.7),glowL=new THREE.PointLight(0x9fdcff,26,14,1.8),doorL=new THREE.PointLight(0xffc890,60,16,1.7);moon.position.set(-4,9,7);scene.add(hemi,moon,glowL,doorL,moon.target);doorL.position.set(4.4,2.4,-6.4);
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.6,metalness:.3,...o}),lit=(c,k=1)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)});
const M={steel:std(0x3a4354),dark:std(0x161a24),deck:std(0x2b3040,{metalness:.5}),amber:lit(0xffa030,2.2),red:lit(0xff3040,2.2),cyan:lit(0x19c8ff,1.8),white:lit(0xdfe8ff,1.3),fur:std(0x8a5a34,{roughness:1,metalness:0}),box:std(0x9a7446,{roughness:.9,metalness:0})},BOX=new THREE.BoxGeometry(1,1,1),SPH=new THREE.SphereGeometry(1,14,10);
const mesh=(g,m,x,y,z,p=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;},bx=(w,h,l,m,x,y,z,p)=>{const o=mesh(BOX,m,x,y,z,p);o.scale.set(w,h,l);return o;};
const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
const word=(x,t,X,Y,f,c,w)=>{x.font=f;x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.fillText(t,X,Y,w);};
const bearFace=(x,X,Y,s,c,e)=>{x.fillStyle=c;for(const m of[-1,1]){x.beginPath();x.arc(X+m*.74*s,Y-.72*s,.36*s,0,7);x.fill();}x.beginPath();x.ellipse(X,Y,s,.92*s,0,0,7);x.fill();x.fillStyle=e;x.beginPath();x.ellipse(X,Y+.36*s,.42*s,.32*s,0,0,7);x.fill();for(const m of[-1,1]){x.beginPath();x.arc(X+m*.36*s,Y-.12*s,.12*s,0,7);x.fill();}x.fillStyle=c;x.beginPath();x.ellipse(X,Y+.24*s,.15*s,.1*s,0,0,7);x.fill();};
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const softT=tex(64,64,x=>{const g=x.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
const flare=(c,s,x,y,z,p=scene,o=.9)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:softT,color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending}));q.position.set(x,y,z);q.scale.setScalar(s);p.add(q);return q;};

/* ---------- the tower's face: it repeats every 64 m, so it only has to keep up with her ---------- */
const face=new THREE.Group();scene.add(face);const FH=512;
{const paint=on=>(x,w,h)=>{seed=5;x.fillStyle=on?'#000':'#1a2338';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let c=0;c<8;c++){const X=c*64+5,Y=r*64+7,k=rnd(),a=rnd();if(on){if(k<.2){x.fillStyle=k<.05?'#ffb765':k<.08?'#ff5a70':a<.5?'#3c79c8':'#29508e';x.fillRect(X,Y,54,46);x.fillStyle='rgba(0,0,0,.45)';if(a<.6)x.fillRect(X,Y,54,8+a*26);}}else{const g=x.createLinearGradient(0,Y,0,Y+46);g.addColorStop(0,'#2d3f63');g.addColorStop(1,'#141c30');x.fillStyle=g;x.fillRect(X,Y,54,46);}}};
  const a=tex(512,1024,paint(false),true),b=tex(512,1024,paint(true),true);for(const t of[a,b])t.repeat.set(1,FH/64);
  const wall=mesh(new THREE.PlaneGeometry(34,FH),new THREE.MeshStandardMaterial({map:a,emissive:0xffffff,emissiveMap:b,emissiveIntensity:.95,roughness:.35,metalness:.4}),0,0,0,face);wall.name='wall';
  const n=FH/8,l=new THREE.InstancedMesh(BOX,M.steel,n+9),m=new THREE.Matrix4();for(let i=0;i<n;i++)l.setMatrixAt(i,m.makeScale(34.4,.35,.7).setPosition(0,-FH/2+i*8+4,.2));for(let i=0;i<9;i++)l.setMatrixAt(n+i,m.makeScale(.3,FH,.55).setPosition(-17+i*4.25,0,.15));l.frustumCulled=false;face.add(l);
  for(const s of[-1,1])bx(.18,FH,.18,M.cyan,s*17.1,0,.4,face);}
// the company's name down the building, twice
{const t=tex(256,1536,(x,w,h)=>{x.fillStyle='#061226';x.fillRect(0,0,w,h);x.strokeStyle='#2f9bff';x.lineWidth=8;x.strokeRect(10,10,w-20,h-20);bearFace(x,128,140,66,'#8fd6ff','#061226');[...'FUZZTECH'].forEach((c,i)=>word(x,c,128,300+i*150+(i>3?40:0),'900 150px sans-serif','#8fd6ff'));});
  for(const d of[300,930])mesh(new THREE.PlaneGeometry(9,54),new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(1.5,1.5,1.5)}),0,-d,.62);}
{const L=[];for(let i=0;i<14;i++)L.push([i%8,i%2?-12.6:12.6,-(60+i*78),.64,0,7]);scene.add(posters(L,.75));}

/* ---------- the city underneath ---------- */
const city=new THREE.Group();scene.add(city);
{const w=tex(256,256,(x,W,H)=>{x.fillStyle='#070a16';x.fillRect(0,0,W,H);for(let r=0;r<16;r++)for(let c=0;c<16;c++){const k=rnd();if(k<.3){x.fillStyle=k<.09?'#d99a58':k<.11?'#b8506a':'#2c456f';x.fillRect(c*16+3,r*16+4,9,7);}}},true),mat=new THREE.MeshBasicMaterial({map:w,fog:false}),roof=new THREE.MeshBasicMaterial({color:0x0b1022,fog:false}),L=[];
  for(let i=-9;i<=9;i++)for(let j=-3;j<=15;j++){const x=i*46+rnd()*8,z=34+j*46+rnd()*8;if(z<52&&Math.abs(x)<62)continue;L.push([x,z,20+rnd()*14,18+rnd()*(j>2?95:50),20+rnd()*14]);}
  const o=new THREE.InstancedMesh(BOX,[mat,mat,roof,roof,mat,mat],L.length),m=new THREE.Matrix4();L.forEach(([x,z,a,h,b],i)=>{o.setMatrixAt(i,m.makeScale(a,h,b).setPosition(x,-GROUND-34+h/2,z));});o.frustumCulled=false;city.add(o);
  const g=tex(1024,1024,(x,W)=>{x.fillStyle='#060810';x.fillRect(0,0,W,W);x.globalCompositeOperation='lighter';for(let i=0;i<8;i++)for(const v of[0,1]){const big=(i+v*3)%4===0,p=i*128+18,R=(a,b,c,d)=>v?x.fillRect(b,a,d,c):x.fillRect(a,b,c,d);for(const[k,a]of big?[[40,.07],[20,.13],[9,.2]]:[[22,.04],[7,.09]]){x.fillStyle='rgba(255,150,80,'+a+')';R(p-k/2,0,k,W);}
      for(let q=8;q<W;q+=big?26:42){const h=x.createRadialGradient(0,0,0,0,0,11);h.addColorStop(0,'rgba(255,196,130,.75)');h.addColorStop(1,'rgba(255,150,80,0)');x.save();v?x.translate(q,p+(q%4?6:-6)):x.translate(p+(q%4?6:-6),q);x.fillStyle=h;x.fillRect(-11,-11,22,22);x.restore();}
      }},true);g.repeat.set(4.35,4.35);
  mesh(new THREE.PlaneGeometry(1600,1600).rotateX(-E),new THREE.MeshBasicMaterial({map:g,fog:false}),0,-GROUND-34,330,city);
  const hz=tex(256,256,x=>{const q=x.createRadialGradient(128,60,10,128,60,150);q.addColorStop(0,'rgba(10,13,34,0)');q.addColorStop(.35,'rgba(10,13,34,.25)');q.addColorStop(1,'rgba(10,13,34,1)');x.fillStyle=q;x.fillRect(0,0,256,256);});hz.flipY=false;const q=mesh(new THREE.PlaneGeometry(1700,1700).rotateX(-E),new THREE.MeshBasicMaterial({map:hz,transparent:true,depthWrite:false,fog:false}),0,-GROUND+96,300,city);q.renderOrder=-1;q.name='haze';}

/* ---------- where she lands: a low roof at the tower's foot, with a pad for deliveries that come down by parachute ---------- */
{const g=new THREE.Group();g.position.y=-GROUND;scene.add(g);bx(62,34,30,M.dark,0,-17,15,g);const t=tex(1024,512,(x,w,h)=>{x.fillStyle='#232a38';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'160,180,220'},${.03+rnd()*.06})`;x.fillRect(rnd()*w,rnd()*h,10+rnd()*90,2+rnd()*20);}x.strokeStyle='#141924';x.lineWidth=3;for(let i=1;i<8;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke();}});
  mesh(new THREE.PlaneGeometry(62,30).rotateX(-E),std(0xffffff,{map:t,roughness:.45}),0,.01,15,g);
  const p=tex(512,512,(x,w)=>{x.clearRect(0,0,w,w);x.lineWidth=26;x.strokeStyle='#ffb040';x.beginPath();x.arc(256,256,236,0,7);x.stroke();x.lineWidth=8;x.beginPath();x.arc(256,256,196,0,7);x.stroke();bearFace(x,256,236,78,'#ffb040','#1d2330');word(x,'DELIVERIES',256,372,'900 46px sans-serif','#ffb040',300);});mesh(new THREE.PlaneGeometry(6,6).rotateX(-E),new THREE.MeshBasicMaterial({map:p,transparent:true,color:new THREE.Color(1.3,1.3,1.3)}),PAD.x,.03,PAD.z,g);
  for(const[a,b,x,z]of[[62,.5,0,29.7],[.5,30,-30.8,15],[.5,30,30.8,15]])bx(a,.9,b,M.steel,x,.45,z,g);for(let i=0;i<9;i++)bx(.3,.14,.3,M.red,-28+i*7,1,29.7,g);
  for(const[x,z,w,h]of[[10,5,3,1.6],[14.5,6,2,1.2],[-15,20,4,1.8],[17,20,3,2.4]]){bx(w,h,w*.8,M.steel,x,h/2,z,g);bx(w*.8,.08,w*.6,M.dark,x,h+.05,z,g);}for(const[x,z]of[[PAD.x-3.6,PAD.z-3.6],[PAD.x+3.6,PAD.z-3.6],[PAD.x-3.6,PAD.z+3.6],[PAD.x+3.6,PAD.z+3.6]]){bx(.14,.5,.14,M.steel,x,.25,z,g);bx(.2,.12,.2,M.amber,x,.55,z,g);flare(0xffa040,1.6,x,.6,z,g,.5);}}
// the people under the song, on the street beyond the roof, all going one way
const walkers=(()=>{const N3=[26,26],G=new THREE.Group(),m=new THREE.Matrix4(),q=new THREE.Matrix4();scene.add(G);let C=null;
  const rt=tex(512,64,(x,w,h)=>{x.fillStyle='#2a3044';x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'150,170,210'},${rnd()*.1})`;x.fillRect(rnd()*w,rnd()*h,2+rnd()*20,1+rnd()*2);}x.fillStyle='rgba(220,225,235,.5)';for(let i=0;i<8;i++)x.fillRect(i*64+12,31,34,2);},true);rt.repeat.set(5,1);
  const road=mesh(new THREE.PlaneGeometry(150,15).rotateX(-E),std(0xffffff,{map:rt,roughness:.4,fog:false}),0,-GROUND-22,43.5,G);for(const z of[35.4,51.6])bx(150,.3,1.6,M.steel,0,-GROUND-21.95,z,G);
  for(let i=-4;i<=4;i++){mesh(new THREE.PlaneGeometry(14,11).rotateX(-E),new THREE.MeshBasicMaterial({map:softT,color:0xffa860,transparent:true,opacity:.42,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),i*13,-GROUND-21.94,43.5,G);bx(.12,6,.12,M.dark,i*13,-GROUND-19,51.2,G);bx(.12,.12,2,M.dark,i*13,-GROUND-16,50.3,G);bx(.3,.1,.7,M.white,i*13,-GROUND-16.1,49.5,G);}
  return{load:()=>makeCrowd(renderer,G,[['rabbit',N3[0],[0xffffff,0xffe2e8,0xdce8ff]],['beagle',N3[1],[0xffffff,0xffe9d0]]].map(([name,n,t])=>({name,n,tint:Array.from({length:n},(_,i)=>t[i%t.length])}))).then(c=>{C=c;}),show(on){G.visible=on;},
    set(t){if(!C)return;let k=0;for(let a=0;a<2;a++)for(let i=0;i<N3[a];i++,k++){const n=(i*2+a),r=n%4,x=((n>>2)*3.7+r*.9+t*1.05+300)%48-24;q.makeRotationY(E);m.makeScale(1.25,1.25,1.25).premultiply(q).setPosition(x,-GROUND-22+.03*Math.abs(Math.sin(t*3.2)),40+r*1.9);C.set(a,i,m,Math.sin(t*3.2));}C.done();}};})();walkers.show(false);

/* ---------- the roof she leaves from ---------- */
const roof=new THREE.Group();scene.add(roof);let door,screen;
{bx(34.4,1,18,M.dark,0,-.5,-9,roof);bx(34.4,.32,.7,M.steel,0,.16,-.35,roof);bx(34.4,.06,.1,M.cyan,0,.35,-.03,roof);
  bx(5,3.4,3,M.steel,5.5,1.7,-10,roof);door=bx(1.8,2.5,.12,lit(0xffc890,1.6),5.5,1.25,-8.44,roof);bx(2.3,.2,.4,M.red,5.5,2.85,-8.4,roof);
  // the transmitter mast
  for(const[x,z]of[[-6.6,-7.6],[-5,-7.6],[-6.6,-6],[-5,-6]])bx(.16,17,.16,M.steel,x,8.5,z,roof);for(let i=0;i<9;i++)bx(1.8,.1,1.8,M.steel,-5.8,1+i*1.9,-6.8,roof);for(const y of[8,17])flare(0xff3040,3,-5.8,y,-6.8,roof);bx(.3,.3,.3,M.red,-5.8,17.1,-6.8,roof);
  // its box, open: the copy went out from here
  bx(1.3,1.5,.7,M.steel,-2.6,.75,-4.6,roof);const s=tex(256,192,(x,w,h)=>{x.fillStyle='#04121c';x.fillRect(0,0,w,h);word(x,'LULLABY 02',128,44,'bold 30px monospace','#7fe0ff');word(x,'COPIED 02:14',128,92,'bold 26px monospace','#cfefff');word(x,'USER: VOLT',128,142,'bold 34px monospace','#ff5a60');});screen=mesh(new THREE.PlaneGeometry(1.05,.78),new THREE.MeshBasicMaterial({map:s,color:new THREE.Color(1.4,1.4,1.4)}),-2.6,1.06,-4.23,roof);
  // parachutes for the deliveries
  const K=new THREE.Group();K.position.set(-8.6,0,-2.7);roof.add(K);for(const y of[.35,1.15])bx(2.6,.08,.7,M.steel,0,y,0,K);for(const x of[-1.25,1.25])bx(.08,2,.7,M.steel,x,1,0,K);for(let i=0;i<8;i++)if(i!==7)bx(.44,.5,.42,std(0x2563a8,{roughness:.9}),-.9+(i%4)*.6,i<4?.64:1.44,0,K);
  const q=tex(512,128,(x,w,h)=>{x.fillStyle='#d9b233';x.fillRect(0,0,w,h);word(x,'DELIVERY PARACHUTES',256,46,'900 40px sans-serif','#14151a',480);word(x,'One per bear.',256,94,'bold 30px sans-serif','#14151a');});mesh(new THREE.PlaneGeometry(2.5,.62),new THREE.MeshBasicMaterial({map:q,color:0x8c8c8c}),0,2.1,.36,K);
  for(const[x,z,w]of[[-12,-6,2.6],[12,-5,2],[10.5,-13,3]])bx(w,1.3,w,M.steel,x,.65,z,roof);}

/* ---------- things in the way ---------- */
const things=[];const put=(d,g,o)=>{g.position.y=-d;g.visible=false;scene.add(g);things.push({d,g,...o});};
// 1. sign platforms: a flat top with lit edges, and the sign hangs under it, facing the city
const adT=tex(512,192,(x,w,h)=>{x.fillStyle='#0a2747';x.fillRect(0,0,w,h);bearFace(x,92,104,52,'#9fe0ff','#0a2747');word(x,'WE HOLD YOU',330,72,'900 52px sans-serif','#e6f6ff',330);word(x,'CLOSE',330,132,'900 60px sans-serif','#e6f6ff',330);});const adM=new THREE.MeshBasicMaterial({map:adT,color:new THREE.Color(1.4,1.4,1.4)});
const hazT=tex(128,128,x=>{x.fillStyle='#c9961f';x.fillRect(0,0,128,128);x.fillStyle='#1a191d';for(const k of[-128,0,128]){x.beginPath();x.moveTo(k,128);x.lineTo(k+64,128);x.lineTo(k+192,0);x.lineTo(k+128,0);x.fill();}},true);
const slab=(g,[x0,x1,z0,z1],edge)=>{const w=x1-x0,l=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;bx(w,.5,l,M.deck,x,-.25,z,g);const t=hazT.clone();t.repeat.set(w/1.6,.5);t.needsUpdate=true;for(const s of[-1,1]){const q=mesh(new THREE.PlaneGeometry(w,.8).rotateX(-E),new THREE.MeshBasicMaterial({map:t}),x,.02,z+s*(l/2-.45),g);q.userData.own=t;bx(w+.2,.16,.16,edge,x,.02,z+s*l/2,g);bx(.16,.16,l+.2,edge,x+s*w/2,.02,z,g);}for(let i=1;i<w/2.4;i++)bx(.06,.04,l-1.8,M.steel,x0+i*2.4,.02,z,g);};
const sign=(d,...R)=>{const g=new THREE.Group();for(const r of R){slab(g,r,M.amber);const w=Math.min(8.4,r[1]-r[0]);mesh(new THREE.PlaneGeometry(w,w*.375),adM,(r[0]+r[1])/2,-.6-w*.19,r[3]+.02,g);if(r[2]>1)for(const x of[-9.6,9.6])bx(.3,.3,r[3],M.steel,x,-.2,r[3]/2,g);}put(d,g,{boxes:()=>R,h:.6});};
sign(110,[-9.6,.6,0,12]);sign(158,[-.6,9.6,0,12]);sign(202,[-9.6,9.6,0,6]);sign(244,[-9.6,9.6,5.4,12]);sign(284,[-9.6,-2.7,0,12],[2.7,9.6,0,12]);sign(320,[-4.6,4.6,0,12]);
// 2. window cleaners: the cradle runs from side to side, so go where it has just been
const bear=(g,x,y,z)=>{const b=new THREE.Group();b.position.set(x,y,z);g.add(b);for(const[X,Y,Z,r]of[[0,.5,0,.5],[0,1.25,0,.42],[-.34,1.6,0,.16],[.34,1.6,0,.16],[-.5,.9,-.25,.18],[.5,.9,-.25,.18]])mesh(SPH,M.fur,X,Y,Z,b).scale.setScalar(r);mesh(SPH,M.cyan,0,1.72,0,b).scale.set(.3,.12,.3);return b;};
const cradle=(d,ph,W=8.6,sp=1.22)=>{const g=new THREE.Group(),c=new THREE.Group();g.add(c);slab(c,[-W/2,W/2,.6,12],M.cyan);const crew=[bear(c,-1.8,0,1.6),bear(c,1.8,0,1.6)];for(const x of[-W/2+.4,W/2-.4])bx(.05,70,.05,M.steel,x,35,.7,c);for(const x of[-3,0,3])bx(.5,.5,.5,M.white,x,.25,2.2,c);bx(20,.3,.4,M.steel,0,-.3,.5,g);let X=0;
  put(d,g,{h:.6,move(t){X=5.3*Math.sin(t*sp/Math.max(.9,D.gap)+ph);c.position.x=X;crew.forEach((b,i)=>{b.rotation.z=.12*Math.sin(t*5+i);b.position.x=(i?1.8:-1.8)+.3*Math.sin(t*2.5+i*2);});},boxes:()=>[[X-W/2,X+W/2,.6,12]]});};
cradle(430,0);cradle(486,2.2);cradle(540,4.1);cradle(592,.9,8.6,1.5);cradle(642,3.3,8.6,1.5);
// 3. deliveries: drones leave the tower in lanes. A lane in use has a red line down it; find the one that is empty
const LANES=[-7,-3.5,0,3.5,7],lines=[];
const rows=[[760,[1,2]],[806,[0]],[850,[2]],[892,[4]],[934,[3]],[974,[1]]],DR={n:0,L:[]};
for(const[d,free]of rows){const g=new THREE.Group(),busy=LANES.map((x,i)=>i).filter(i=>!free.includes(i));bx(19,2.6,.5,M.dark,0,0,.3,g);for(const[i,x]of LANES.entries()){const on=busy.includes(i);bx(2.6,1.9,.1,on?lit(0xff9a50,1.2):M.dark,x,0,.6,g);if(on){const l=bx(.1,.05,30,M.red,x,-.72,15.5,g);lines.push(l);}else{bx(.08,.05,30,lit(0x30ff90,.9),x-1.5,-.72,15.5,g);bx(.08,.05,30,lit(0x30ff90,.9),x+1.5,-.72,15.5,g);}}
  const mine=[];for(const i of busy)for(let k=0;k<6;k++){const q={d,x:LANES[i],k,z:0,o:(i*1.7)%5};DR.L.push(q);mine.push(q);}put(d,g,{h:1.5,boxes:()=>mine.map(q=>[q.x-1.15,q.x+1.15,q.z-1,q.z+1])});}
{const n=DR.L.length,I=(geo,m,k=1)=>{const o=new THREE.InstancedMesh(geo,m,n*k);o.frustumCulled=false;scene.add(o);return o;};DR.box=I(BOX,new THREE.MeshStandardMaterial({map:tex(128,128,x=>{x.fillStyle='#b98a52';x.fillRect(0,0,128,128);x.fillStyle='#d8b27a';x.fillRect(52,0,24,128);x.strokeStyle='#6d4a24';x.lineWidth=5;x.strokeRect(2,2,124,124);bearFace(x,30,66,15,'#5a3512','#b98a52');bearFace(x,98,66,15,'#5a3512','#b98a52');}),roughness:.9,metalness:0,emissive:0x6a4420,emissiveIntensity:.5}));DR.top=I(BOX,M.dark);DR.arm=I(BOX,M.steel,2);DR.lamp=I(BOX,M.red);DR.rot=I(new THREE.CylinderGeometry(.52,.52,.03,12),new THREE.MeshBasicMaterial({color:0x8fb0e0,transparent:true,opacity:.1,depthWrite:false}),4);}
const dm=new THREE.Matrix4(),dr=new THREE.Matrix4();
function drones(t,d){const on=d>560&&d<1060;for(const o of[DR.box,DR.top,DR.arm,DR.lamp,DR.rot])o.visible=on;for(const q of DR.L)q.z=(t*6.4+q.k*5.1+q.o)%30.6+.3;if(!on)return;
  DR.L.forEach((q,i)=>{const y=-q.d+.06*Math.sin(t*4+i),k=Math.min(1,q.z/2);const S=(o,j,w,h,l,X,Y,Z)=>o.setMatrixAt(j,dm.makeScale(w*k,h*k,l*k).setPosition(q.x+X,y+Y,q.z+Z));S(DR.box,i,1.5,1,1.5,0,-.4,0);S(DR.top,i,.5,.22,1.2,0,.22,0);S(DR.lamp,i,.2,.1,.2,0,.38,0);
    for(let j=0;j<2;j++){dr.makeRotationY(j?.785:-.785);DR.arm.setMatrixAt(i*2+j,dm.makeScale(2.3*k,.08,.1).premultiply(dr).setPosition(q.x,y+.3,q.z));}for(let j=0;j<4;j++)DR.rot.setMatrixAt(i*4+j,dm.makeScale(k,1,k).setPosition(q.x+(j%2?.8:-.8),y+.4,q.z+(j<2?.8:-.8)));});
  for(const o of[DR.box,DR.top,DR.arm,DR.lamp,DR.rot])o.instanceMatrix.needsUpdate=true;}

/* ---------- Volt, the guards, the parachute ---------- */
const holder=new THREE.Group();scene.add(holder);let volt=null;const guards=[];
{const f=mesh(SPH,std(0x49a8d8),0,-.1,0,holder);f.scale.set(.25,.6,.2);f.name='stand';}
const pack=bx(.25,.3,.13,std(0x2563a8,{roughness:.9}),0,.26,-.2,holder);
const chute=new THREE.Group();scene.add(chute);{const t=tex(1024,512,(x,w,h)=>{for(let i=0;i<12;i++){x.fillStyle=i%2?'#1f5fae':'#dfe9f5';x.fillRect(i*w/12,0,w/12+1,h);}for(const X of[256,768]){x.fillStyle='#1f5fae';x.beginPath();x.arc(X,250,150,0,7);x.fill();bearFace(x,X,236,78,'#e9f3ff','#1f5fae');word(x,'SLEEP TIGHT',X,366,'900 34px sans-serif','#e9f3ff',240);}});
  const c=mesh(new THREE.SphereGeometry(3.1,32,14,0,N*2,0,N*.44),std(0xffffff,{map:t,side:THREE.DoubleSide,roughness:.9,metalness:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.22}),0,2,0,chute);c.scale.y=.72;c.rotation.y=0;const P=[];for(let i=0;i<12;i++){const a=i*N/6;P.push(0,-.1,0,Math.cos(a)*3.04,2.4,Math.sin(a)*3.04);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));chute.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xc8d4e6})));}
const blank=()=>{const parts={},bend={};for(const k of['body','head','armL','armR','legL','legR','tail']){parts[k]=new THREE.Group();bend[k]={value:new THREE.Vector2()};}return{parts,bend};};
const ready=Promise.all([makeVolt(renderer).then(v=>{volt=v;holder.getObjectByName('stand').removeFromParent();v.root.position.y=-.8;holder.add(v.root);v.root.traverse(o=>{o.frustumCulled=false;});}),
  ...[0,1].map(async i=>{const b=blank(),a=await makeActor('guard',{renderer,rim:{value:.8},parts:b.parts,M:{bend:b.bend,sink:0,sway:0},hang:.3}),r=new THREE.Group();r.add(a.root);for(const s of[-1,1]){const e=mesh(SPH,M.red,s*.158,.272,.352,a.bones.head);e.scale.set(.056,.056,.024);}r.visible=false;scene.add(r);guards[i]={r,b,a};})]).catch(e=>console.warn('fall models:',e));

// rain, falling slower than she is
const rain=(()=>{const n=170,g=new THREE.BufferGeometry(),p=new Float32Array(n*6),s=[];for(let i=0;i<n;i++)s.push([(Math.random()-.5)*34,Math.random()*60,(Math.random())*26-3]);g.setAttribute('position',new THREE.BufferAttribute(p,3));const o=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x9fc0ff,transparent:true,opacity:.28}));o.frustumCulled=false;scene.add(o);
  return(dt,v,cx,cy,cz)=>{const len=.35+Math.max(0,v-9)*.09;s.forEach((q,i)=>{q[1]=((q[1]+(v-9)*dt)%60+60)%60;const x=cx+q[0],y=cy+q[1]-48,z=Math.max(.3,cz+q[2]-10);p.set([x,y,z,x,y+len,z],i*6);});g.attributes.position.needsUpdate=true;};})();
const bits=[];const bitM=new THREE.SpriteMaterial({map:softT,color:0xffd090,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});for(let i=0;i<26;i++){const s=new THREE.Sprite(bitM.clone());s.visible=false;scene.add(s);bits.push({s,t:0,v:new THREE.Vector3()});}
const sparks=(x,y,z,c=0xffd090)=>{for(const b of bits){b.t=.4+Math.random()*.4;b.s.material.color.setHex(c);b.s.position.set(x,y,z);b.s.scale.setScalar(.2+Math.random()*.3);b.v.set((Math.random()-.5)*14,Math.random()*16,(Math.random()-.5)*14);b.s.visible=true;}};

/* ---------- state ---------- */
const S={mode:'title',paused:true,x:0,z:5,d:0,v:0,vx:0,vz:0,hp:3,max:3,inv:0,cp:0,t:0,time:0,hits:0,pull:0,open:0,shake:0,near:0,roll:0,spin:0,land:0,on:false,tries:0};
const vis=makeGlow(renderer,scene,camera);let toastT=0,objNow='';
const toast=(s,n=1.8)=>{$('toast').textContent=s;$('toast').style.opacity=1;toastT=n;},obj=(a,b)=>{if(objNow===a+b)return;objNow=a+b;$('obj').innerHTML=a+(b?'<small>'+b+'</small>':'');},drawHP=()=>{$('hp').innerHTML=pips(S.hp,S.max);document.body.classList.toggle('low',S.hp===1&&S.mode==='fall');};
const GOALS=['Steer round the signs','The cleaners run side to side. Go where they have just been','Deliveries. Find the empty lane','Wait for the pad, then pull'];
let sent=false;function begin(k){if(!sent){sent=true;setTimeout(()=>walkers.load().catch(e=>console.warn('crowd:',e)),NOCUT?0:6000);}S.mode='fall';S.cp=k;S.d=STEPS[k];S.x=0;S.z=6;S.vx=S.vz=0;S.v=k?SPEED*.8:5;S.inv=1.2;S.max=S.hp=D.hp;S.open=0;S.pull=0;S.shake=0;S.roll=0;S.spin=0;$('dark').style.opacity=0;$('bUse').style.display='none';$('bar').style.display='none';roof.visible=k===0;for(const g of guards)if(g)g.r.visible=false;walkers.show(false);hush(false);mood(true,.3);cut=null;quiet();document.body.classList.remove('cine');$('skip').style.display='none';drawHP();}
function reset(){S.time=0;S.hits=0;S.tries=0;S.late=S.on=false;$('ovS').textContent='';if(NOCUT)begin(0);else play(ROOF,()=>begin(0));}
function hurt(x,y,z){if(S.inv>0)return;S.hits++;S.hp--;S.inv=1.5;S.shake=.6;S.v=11;S.spin=1;sfx('thud');sfx('hurt');sparks(x,y,z);if(navigator.vibrate)try{navigator.vibrate(60);}catch(_){}drawHP();if(S.hp<=0)lose('She hit too much on the way down');}
function lose(s){S.mode='lost';S.t=0;S.tries++;document.body.classList.remove('low');toast(s,2);sfx('ko');$('bUse').style.display='none';$('bar').style.display='none';}
const inPull=()=>S.mode==='fall'&&S.d>=PULL[0]&&S.d<PULL[1];
function pull(){if(!inPull()||S.pull)return;S.pull=S.d;S.late=S.d>mix(PULL[0],PULL[1],.6);S.mode='chute';sfx('pop');sfx('steam',.8);S.shake=.35;$('bUse').style.display='none';$('bar').style.display='none';mood(true,0);}

/* ---------- playing ---------- */
const keys={};let sv=[0,0],stick=null;
function update(dt){
  let X=sv[0]+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),Z=sv[1]+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);const L=Math.hypot(X,Z);if(L>1){X/=L;Z/=L;}
  if(S.mode==='fall'||S.mode==='chute')S.time+=dt;S.inv=Math.max(0,S.inv-dt);S.spin=Math.max(0,S.spin-dt*1.4);
  const air=S.mode==='chute',top=air?6:12;if(S.mode==='lost')X=Z=0;S.vx+=(X*top-S.vx)*(1-Math.exp(-(air?2.4:7)*dt));S.vz+=(Z*top-S.vz)*(1-Math.exp(-(air?2.4:7)*dt));
  S.x=cl(S.x+S.vx*dt,-XR-(air?4:0),XR+(air?4:0));S.z=cl(S.z+S.vz*dt,ZR[0],ZR[1]+(air?8:0));
  if(S.mode==='lost'){S.t+=dt;S.v+=(SPEED-S.v)*dt*2;S.d+=S.v*dt*.5;$('dark').style.opacity=ease((S.t-.7)/.5);if(S.t>1.4)begin(S.cp);return;}
  if(S.mode==='fall'){
    S.v+=(SPEED-S.v)*(1-Math.exp(-1.7*dt));const d0=S.d;S.d+=S.v*dt;
    for(const o of things){if(S.d+.5<o.d-.2||d0-.5>o.d+o.h)continue;for(const[x0,x1,z0,z1]of o.boxes())if(S.x>x0-.42&&S.x<x1+.42&&S.z>z0-.42&&S.z<z1+.42){hurt(S.x,-o.d,S.z);break;}if(S.mode!=='fall')return;}
    for(const o of things)if(!o.passed&&d0<o.d+1&&S.d>=o.d+1&&S.inv<=0)sfx('throw',.35);
    const k=STEPS.findLastIndex(s=>S.d>=s-(s?18:0));if(k>S.cp){S.cp=k;toast('Checkpoint',1.2);sfx('pick',.6);}
    obj(S.cp===3?'Pull the parachute':'Get down to the street',GOALS[S.cp]);$('ammo').textContent=Math.max(0,Math.round(GROUND-S.d))+' m';
    const p=inPull();$('bUse').style.display=p?'flex':'none';$('bUse').classList.toggle('hot',p);$('bar').style.display=p?'block':'none';if(p){$('barI').style.width=100*(1-(S.d-PULL[0])/(PULL[1]-PULL[0]))+'%';if(!S.near){S.near=1;sfx('beep');toast('Pull it',1.4);}}else S.near=0;
    if(S.d>=PULL[1])lose('Too late for the parachute');
  }else if(S.mode==='chute'){S.open=Math.min(1,S.open+dt*2.2);S.v+=(6-S.v)*(1-Math.exp(-2.6*dt));S.d+=S.v*dt;obj('Land on the roof','The lit pad is for deliveries');$('ammo').textContent=Math.max(0,Math.round(GROUND-S.d))+' m';
    if(S.d>=GROUND){S.d=GROUND;S.on=Math.hypot(S.x-PAD.x,S.z-PAD.z)<3;S.mode='land';sfx('land');S.vx=S.vz=0;S.lx=S.x;S.lz=S.z;if(NOCUT)done();else play(LAND,done);}}
}
function done(){S.mode='win';quiet();document.body.classList.remove('cine');winMenu('fall');sfx('win');let best=0;try{best=+localStorage.getItem('foxTime_fall')||0;if(!best||S.time<best)localStorage.setItem('foxTime_fall',S.time.toFixed(2));if(!localStorage.getItem('foxBest_chfall'))localStorage.setItem('foxBest_chfall',S.time.toFixed(2));}catch(_){}
  const ok=!S.hits&&!S.tries,n=1+S.on+ok;$('ovT').textContent='OUT OF THE TOWER';$('ovT').style.color='';$('ovS').innerHTML=[0,1,2].map(i=>'<span class="'+(i<n?'':'no')+'" style="animation-delay:'+(.15+i*.22)+'s">'+(i<n?'\u2605':'\u2606')+'</span>').join('');$('ovA').textContent='THE LONG WAY DOWN \u00B7 '+S.time.toFixed(1)+'s'+(!best||S.time<best?' \u00B7 NEW BEST':' \u00B7 best '+best.toFixed(1)+'s');
  $('ovB').innerHTML=[[1,'Got down','done'],[S.on,'Landed on the pad',S.on?'done':'missed'],[ok,'No damage',ok?'done':S.hits+' hit'+(S.hits===1?'':'s')]].map(([y,a,b])=>'<span class="r'+(y?' y':'')+'"><span><b>\u2605</b>'+a+'</span><span>'+b+'</span></span>').join('');$('ov').style.display='flex';}

/* ---------- scenes: a list of shots. p: camera, l: what it looks at (q, m: phone upright). say: [when, who, words] ---------- */
let cut=null;const quiet=()=>{$('sub').style.opacity=0;},say=(w,s)=>{$('sub').firstChild.textContent=w;$('sub').lastChild.textContent=s;$('sub').style.opacity=1;};
const stand=(x,y,z,ry,o={})=>{holder.position.set(x,y+.8,z);holder.rotation.set(0,ry,0,'YXZ');pose({still:true,...o});},guardsAt=(k)=>guards.forEach((g,i)=>{if(!g)return;g.r.visible=k>=0;const z=mix(-8.2,-4.4,k),x=5.1+i*1.5-2.6*k;g.r.position.set(x,0,z);g.r.rotation.y=Math.atan2(-6-x,-1-z);const s=k>0&&k<1?Math.sin(S.t*7+i*2):0,P=g.b.parts;P.body.rotation.z=s*.05;P.legL.rotation.x=s*.45;P.legR.rotation.x=-s*.45;P.armL.rotation.x=-s*.3;P.armR.rotation.x=s*.3;P.head.rotation.x=.08;g.a.update();});
const EX=-6.3; // where she steps off, beside the parachutes
const ROOF=[
  {s:5.4,p:[1.6,2.1,1.8],l:[-5.2,3.1,-6],q:[.4,1.9,2.2],m:[-4,3.6,-6],f:()=>{stand(-2.55,0,-3.5,N,{work:1});guardsAt(-1);},say:[[.8,'VOLT','The copy went out from up here.']]},
  {s:3.4,p:[-1.1,1.75,-2.55],l:[-2.75,1.0,-4.4],q:[-1.6,1.8,-1.9],m:[-2.75,1.1,-4.4],f:()=>{stand(-3.05,0,-3.55,N-.25,{work:1});},say:[[.5,'VOLT','With my name on it.']]},
  {s:3.6,p:[.9,1.5,-4.1],l:[5.1,1.3,-8.2],q:[.5,1.5,-3.4],m:[4.7,1.35,-8.2],f:t=>{stand(-2.6,0,-3,1.9);guardsAt(ease((t-.3)/3)*.62);},do(){sfx('door');},say:[[1.1,'GUARD','Please come back inside.']]},
  {s:3.2,p:[-1.6,1.35,-1.3],l:[-3.9,1.05,-2.3],q:[-1.3,1.4,-1],m:[-3.9,1.05,-2.3],f:()=>{stand(-3.9,0,-2.2,1.6);guardsAt(.7);},say:[[.4,'VOLT','You already let me go.']]},
  {s:2.9,p:[-1.3,1.3,-1.5],l:[3,1.05,-5.4],q:[-1.9,1.35,-1.1],m:[2.9,1.1,-5.4],f:t=>{stand(EX,0,-1,2.2);guardsAt(mix(.7,1,ease(t/2.6)));},say:[[.4,'GUARD','You are being loud.']]},
  {s:3.6,p:[EX+2,1.7,3.6],l:[EX-.2,1.15,-1],q:[EX+1.5,1.9,4.6],m:[EX-.3,1.25,-1],f:t=>{const k=ease((t-2.6)/1);holder.position.set(EX,1.13-k*1.2,-.35+k*1.5);holder.rotation.set(-k*1.2,.5,0,'YXZ');pose({still:k<.05,k});guardsAt(1);},say:[[.5,'VOLT','Then I\u2019ll see myself out.']]},
  {s:1.5,p:[EX+.6,1.6,4],l:[EX,-12,2],q:[EX+.6,4,4.8],m:[EX,-16,1.6],f:t=>{const y=-.4-4*t-9*t*t;holder.position.set(EX,y,2+t*1.2);holder.rotation.set(mix(-1.2,E,ease(t/1.1)),mix(.5,N,ease(t)),0,'YXZ');pose({fall:1});guardsAt(1);},do(){sfx('throw');}}];
const LAND=[
  {s:3.2,p:[0,0,0],l:[0,0,0],rel:[[-3.2,1.7,5],[.3,.9,0],[-2.6,1.8,6],[.2,1,0]],f:t=>{S.open=Math.max(0,1-t*1.1);chute.position.set(S.lx,-GROUND+1.1,S.lz);chute.rotation.x=-1.3*ease(t*1.1);stand(S.lx,-GROUND,S.lz,mix(N,.35,ease((t-.6)/1.4)),{crouch:1-ease((t-.3)/.8)});}},
  {s:4.4,p:[-2.3,-GROUND+3.6,27.6],l:[.4,-GROUND-9,36],q:[-1.2,-GROUND+4,27.1],m:[.1,-GROUND-10,36],f:()=>{stand(-.2,-GROUND,29.1,.1);walkers.show(true);walkers.set(clock);},say:[[1.1,'VOLT','Fox. Don\u2019t go home yet.']]},
  {s:4.2,p:[7,-GROUND-18.6,36.5],l:[-3,-GROUND-21,44],q:[6.5,-GROUND-18.4,37],m:[-3,-GROUND-21,43.5],f:()=>{stand(-.2,-GROUND,29.1,.1);walkers.set(clock);},say:[[.6,'VOLT','Look at the street.']]}];
function play(list,then){cut={list,i:0,t:0,age:0,then,out:0,said:0};S.mode=list===ROOF?'intro':'land';document.body.classList.add('cine');$('skip').style.display='block';$('bUse').style.display='none';if(list===ROOF){hush(true);roof.visible=true;S.open=0;walkers.show(false);$('dark').style.opacity=1;}$('ammo').textContent='';shotIn();}
const shotIn=()=>{const s=cut.list[cut.i];cut.t=0;cut.said=0;quiet();if(s.do)s.do();};
function endCut(){const f=cut.then;cut=null;quiet();$('skip').style.display='none';document.body.classList.remove('cine');$('dark').style.opacity=0;f();}
const skip=()=>{if(cut&&cut.age>.7&&!cut.out&&!S.paused){cut.out=.3;$('dark').style.opacity=1;}};addEventListener('pointerdown',skip);
function runCut(dt){const c=cut;c.age+=dt;c.t+=dt;S.t+=dt;if(c.out&&(c.out-=dt)<=0){endCut();return;}const s=c.list[c.i];if(!c.out)$('dark').style.opacity=c.i===0&&c.list===ROOF?1-ease(c.t/.9):0;if(!c.out)s.f(c.t);const w=s.say&&s.say[c.said];if(w&&c.t>w[0]){c.said++;say(w[1],w[2]);}
  if(c.t>=s.s){if(++c.i<c.list.length)shotIn();else endCut();}}

/* ---------- how she looks ---------- */
let clock=0;
function pose(o){if(!volt)return;const P=volt.parts,B=volt.bend,t=clock,s=Math.sin;for(const k in P)P[k].rotation.set(0,0,0);for(const k in B)B[k].value.set(0,0);
  if(o.still||o.k!==undefined&&o.k<.05){P.body.rotation.x=.02*s(t*2);P.armL.rotation.set(.05,0,.1);P.armR.rotation.set(.05,0,-.1);B.armL.value.x=B.armR.value.x=-.35;P.tail.rotation.y=.25*s(t*1.4);P.head.rotation.y=.12*s(t*.7);
    if(o.work){P.armR.rotation.set(-1.05,0,.1);B.armR.value.x=-.5;P.armL.rotation.set(-.9,0,-.05);B.armL.value.x=-.7+.1*s(t*9);P.head.rotation.x=.25;}
    if(o.crouch){const k=o.crouch;P.legL.rotation.x=P.legR.rotation.x=-1.1*k;B.legL.value.x=B.legR.value.x=1.9*k;P.body.rotation.x=.5*k;holder.position.y-=.3*k;}}
  else if(o.hang){P.armL.rotation.set(-.2,0,2.7);P.armR.rotation.set(-.2,0,-2.7);B.armL.value.x=B.armR.value.x=-.3;P.legL.rotation.x=-.25+.12*s(t*2);P.legR.rotation.x=.1-.12*s(t*2);B.legL.value.x=.5;B.legR.value.x=.35;P.tail.rotation.set(-.3,.3*s(t*1.7),0);P.head.rotation.x=.3;}
  else{const f=s(t*13)*.05,r=S.roll,z=cl(S.vz/12,-1,1);P.armL.rotation.set(.35+f,0,1.75-r*.35);P.armR.rotation.set(.35-f,0,-1.75-r*.35);B.armL.value.x=B.armR.value.x=-.55;P.legL.rotation.set(.12+z*.2+f,0,.24);P.legR.rotation.set(.12+z*.2-f,0,-.24);B.legL.value.x=.75+f*2;B.legR.value.x=.75-f*2;P.head.rotation.set(-.55,-r*.4,0);P.body.rotation.x=-.12;P.tail.rotation.set(.5+f*2,.3*s(t*7),0);}
  volt.update();}
const cp=new THREE.Vector3(0,3,5),lk=new THREE.Vector3(),T1=new THREE.Vector3(),T2=new THREE.Vector3();
function film(dt){const up=innerWidth<innerHeight;
  if(cut){const s=cut.list[cut.i];if(s.rel){const[a,b,c,d]=s.rel,A=up?c:a,B=up?d:b;cp.set(S.lx+A[0],-GROUND+A[1],S.lz+A[2]);lk.set(S.lx+B[0],-GROUND+B[1],S.lz+B[2]);}else{cp.set(...(up?s.q:s.p));lk.set(...(up?s.m:s.l));}cp.lerp(T1.copy(lk),.02*cut.t/s.s);}
  else{const y=-S.d,air=S.mode==='chute'?ease(S.open):0;T1.set(S.x*.9,y+(up?6.9:5.4),S.z*.8+(up?3.3:2.9));T2.set(S.x*.9,y-15,S.z*.8-.9);if(air){T1.lerp(new THREE.Vector3(S.x,y+(up?12:9.5),S.z+(up?12.5:11)),air);T2.lerp(new THREE.Vector3(S.x*.96,y-(up?2.5:3),S.z-1.5),air);}
    if(S.d-S.cd>30||S.d<S.cd-1||S.cd===undefined){cp.copy(T1);lk.copy(T2);}else{const k=1-Math.exp(-9*dt);cp.x+=(T1.x-cp.x)*k;cp.z+=(T1.z-cp.z)*k;lk.x+=(T2.x-lk.x)*k;lk.z+=(T2.z-lk.z)*k;cp.y=T1.y;lk.y=T2.y;}S.cd=S.d;}
  camera.position.copy(cp);if(S.shake>0){S.shake=Math.max(0,S.shake-dt*1.6);const k=S.shake*.35;camera.position.x+=(Math.random()-.5)*k;camera.position.z+=(Math.random()-.5)*k;}camera.lookAt(lk);}
function draw(dt){
  const y=cut||S.mode==='title'?(cut&&cut.list===LAND?-GROUND:0):-S.d;drones(clock,-y);for(const o of things){const e=o.d+y;o.g.visible=e>-14&&e<235;if(o.g.visible&&o.move)o.move(clock);}
  if(!cut){S.roll+=(cl(S.vx/12,-1,1)-S.roll)*(1-Math.exp(-8*dt));if(S.mode==='chute'){holder.position.set(S.x,y,S.z);const k=ease(S.open);holder.rotation.set(mix(E,-S.vz*.03,k),N,mix(0,S.vx*.045,k),'YXZ');pose({hang:1});}
    else if(S.mode==='title'){stand(-6.3,.32,-.5,.5);roof.visible=true;}else if(S.mode==='fall'||S.mode==='lost'){holder.position.set(S.x,y,S.z);holder.rotation.set(E-S.vz*.02,N,-S.roll*.5+Math.sin(S.spin*N)*S.spin*2.4,'YXZ');pose({fall:1});}}
  holder.visible=!(S.inv>0&&S.mode==='fall'&&S.hits&&Math.floor(S.inv*12)%2);
  if(cut&&cut.list===LAND){chute.visible=S.open>.02;}else{chute.visible=S.mode==='chute'&&S.open>.01;chute.position.set(S.x,y+.6,S.z);chute.rotation.set(-S.vz*.03,0,-S.vx*.045);}{const k=ease(S.open);chute.scale.set(.25+.75*k,.5+.5*k,.25+.75*k);}pack.visible=S.mode!=='chute'&&S.mode!=='land'&&!(cut&&cut.list===ROOF&&cut.i<4);
  face.position.y=Math.min(-FH/2,-Math.floor((-y+110)/64)*64);roof.visible=roof.visible&&-y<60||!!cut&&cut.list===ROOF;
  glowL.intensity=cut?9:26;glowL.position.set(holder.position.x,holder.position.y+2.4,holder.position.z+2.2);
  for(const b of bits)if(b.s.visible){b.t-=dt;b.s.position.addScaledVector(b.v,dt);b.s.material.opacity=Math.max(0,b.t*2);if(b.t<=0)b.s.visible=false;}
  film(dt);rain(dt,S.mode==='fall'||S.mode==='lost'?S.v:0,camera.position.x,camera.position.y-(S.mode==='fall'?6:0),camera.position.z);
  wind(S.paused?0:S.mode==='fall'||S.mode==='lost'?.25+.75*S.v/SPEED:S.mode==='chute'?.35:.12);
  if(toastT>0&&(toastT-=dt)<=0)$('toast').style.opacity=0;}

/* ---------- buttons, keys, pause ---------- */
const st=$('stick'),knob=$('knob'),stickSet=e=>{const r=st.getBoundingClientRect(),R=r.width*.4;let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const d=Math.hypot(x,y);if(d>R){x*=R/d;y*=R/d;}sv=[x/R,y/R];knob.style.transform='translate('+x+'px,'+y+'px)';},clear=()=>{sv=[0,0];stick=null;knob.style.transform='';for(const k in keys)keys[k]=false;};
st.addEventListener('pointerdown',e=>{e.preventDefault();if(stick!==null)return;stick=e.pointerId;try{st.setPointerCapture(stick);}catch(_){}stickSet(e);});st.addEventListener('pointermove',e=>{if(e.pointerId===stick)stickSet(e);});for(const n of['pointerup','pointercancel'])st.addEventListener(n,e=>{if(e.pointerId!==stick)return;stick=null;sv=[0,0];knob.style.transform='';});
$('bUse').addEventListener('pointerdown',e=>{e.preventDefault();pull();});$('bPause').addEventListener('pointerdown',e=>{e.preventDefault();pause();});
for(const n of['gesturestart','gesturechange','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.toLowerCase();if(k===' '||k.startsWith('arrow'))e.preventDefault();if($('ov').style.display==='flex'&&$('ov').classList.contains('title')){if((k===' '||k==='enter')&&e.target.tagName!=='BUTTON')($('ovNext').style.display==='none'?$('ovBtn'):$('ovNext')).click();return;}
  if(k==='p'||k==='escape'){S.paused?resume():pause();return;}if(S.paused)return;if(cut){skip();return;}keys[k]=true;if(k===' '||k==='e')pull();if(k==='r'&&S.mode!=='win')begin(S.cp);});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});addEventListener('blur',clear);
function pause(){if(S.paused||S.mode==='win'||S.mode==='title')return;S.paused=true;$('ovT').textContent='PAUSED';$('ovT').style.color='#e8f6ff';$('ovA').textContent=$('ovB').textContent=$('ovS').textContent='';pauseMenu();$('ov').style.display='flex';setPlaying(false);clear();}
function resume(){S.paused=false;$('ov').classList.remove('title');setPlaying(true);clear();$('ovBtn2').style.display='none';againMenu();$('ov').style.display='none';last=performance.now();}
$('ovBtn').addEventListener('click',()=>{const first=S.mode==='title'||S.mode==='win';resume();if(first)reset();});$('ovBtn2').addEventListener('click',()=>{resume();cut=null;reset();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});addEventListener('pagehide',pause);
const drawMute=()=>{$('ovMute').textContent=isMuted()?'SOUND: OFF':'SOUND: ON';$('ovMus').textContent=musicOff()?'MUSIC: OFF':'MUSIC: ON';$('ovMus').style.display=isMuted()?'none':'';};drawMute();$('ovMus').addEventListener('click',()=>{setMusicOff(!musicOff());drawMute();});$('ovMute').addEventListener('click',()=>{setMuted(!isMuted());drawMute();});
const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?68:58;camera.updateProjectionMatrix();};addEventListener('resize',resize);addEventListener('orientationchange',resize);resize();
let last=performance.now();
function frame(){const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;if(!S.paused||S.mode==='title'){clock+=dt;if(cut)runCut(dt);else if(S.mode!=='title'&&S.mode!=='win'&&S.mode!=='land')update(dt);draw(dt);}else wind(0);vis.render();}
$('ovT').textContent='CYBERFOX';titleMenu('fall');$('ovBtn').disabled=false;$('ov').style.display='flex';drawHP();$('hp').innerHTML='';arrive(()=>ready);
window.__foxOK=true;$('err').style.display='none';renderer.setAnimationLoop(frame);
window.__fox={S,things,begin,pull,LANES,rows,D,STEPS,PULL,GROUND,PAD,camera,scene,renderer,get cut(){return cut;},get volt(){return volt;},guards,ready,get state(){return S.mode;}};
