// The Micro Chip Rifle, breaker boxes, the parked cars and Fox's wagon. Each is built here from bevelled shapes and glued into one piece per material, so the phone draws very little.
import * as THREE from 'three';
const std=(o)=>new THREE.MeshStandardMaterial({vertexColors:true,...o});
// visuals.js gives these the neon street to reflect
export const PAINT=std({metalness:.5,roughness:.3}),METAL=std({metalness:.75,roughness:.42}),DARK=std({metalness:.1,roughness:.75}),GLASS=new THREE.MeshStandardMaterial({color:0x0b1420,metalness:.6,roughness:.08}),SHIELD=new THREE.MeshStandardMaterial({color:0x9fc4e0,metalness:.3,roughness:.08,transparent:true,opacity:.22,depthWrite:false});
export const PROPS=[PAINT,METAL,DARK,GLASS,SHIELD];
const E=Math.PI/2,col=new THREE.Color(),v3=new THREE.Vector3(),n3=new THREE.Vector3(),m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e3=new THREE.Euler();
// round over small angles, keep real edges sharp
export function crease(g,deg=36){g=g.index?g.toNonIndexed():g;g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,by=new Map(),c=Math.cos(deg*Math.PI/180),o=new Float32Array(n.array.length);
  const key=i=>Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);
  for(let i=0;i<p.count;i++){const k=key(i),l=by.get(k);l?l.push(i):by.set(k,[i]);}
  for(const l of by.values())for(const i of l){let x=0,y=0,z=0;const a=n.getX(i),b=n.getY(i),d=n.getZ(i);for(const j of l){const u=n.getX(j),v=n.getY(j),w=n.getZ(j);if(a*u+b*v+d*w>c){x+=u;y+=v;z+=w;}}const s=1/Math.hypot(x,y,z);o[i*3]=x*s;o[i*3+1]=y*s;o[i*3+2]=z*s;}
  g.setAttribute('normal',new THREE.BufferAttribute(o,3));return g;}
export class Kit{constructor(){this.b=new Map();}
  add(mat,g,c=0xffffff,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){g=g.index?g.toNonIndexed():g;m4.compose(v3.set(x,y,z),q4.setFromEuler(e3.set(rx,ry,rz)),n3.set(sx,sy,sz));g=g.clone().applyMatrix4(m4);let k=this.b.get(mat);if(!k)this.b.set(mat,k={p:[],n:[],c:[]});
    const m=this.m;if(m)g.applyMatrix4(m);k.p.push(g.attributes.position.array);k.n.push(g.attributes.normal.array);col.set(c);const a=new Float32Array(g.attributes.position.array.length);for(let i=0;i<a.length;i+=3){a[i]=col.r;a[i+1]=col.g;a[i+2]=col.b;}k.c.push(a);return this;}
  box(mat,w,h,d,c,x,y,z,rx,ry,rz){return this.add(mat,BOX,c,x,y,z,rx,ry,rz,w,h,d);}
  build(parent){for(const[mat,k]of this.b){const g=new THREE.BufferGeometry(),j=L=>{const o=new Float32Array(L.reduce((s,a)=>s+a.length,0));let i=0;for(const a of L){o.set(a,i);i+=a.length;}return new THREE.BufferAttribute(o,3);};g.setAttribute('position',j(k.p));g.setAttribute('normal',j(k.n));g.setAttribute('color',j(k.c));const o=new THREE.Mesh(g,mat);o.userData.prop=true;parent.add(o);}return parent;}}
const BOX=new THREE.BoxGeometry(),tube=(r,l,s=18,r2=r)=>crease(new THREE.CylinderGeometry(r2,r,l,s,1));
// a side view pushed out sideways with soft edges; in() pulls the sides in as they rise
export function side(draw,w,bev=.05,seg=2,lean){const s=new THREE.Shape();draw(s);const g=new THREE.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:bev>0,bevelSize:bev,bevelOffset:-bev,bevelThickness:bev,bevelSegments:seg,curveSegments:8});g.translate(0,0,-(w-bev*2)/2);
  if(lean){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*lean(p.getY(i),p.getX(i)));}return crease(g);}
export const poly=L=>s=>L.forEach((a,i)=>i?a.length>2?s.quadraticCurveTo(...a):s.lineTo(...a):s.moveTo(...a));
/* ---- wheels ---- */
const W={tyre:null};export function wheel(k,x,z,r,s,w=.24){if(!W.tyre){const pts=[[.6,-.5],[.86,-.5],[.97,-.4],[1,-.22],[1,.22],[.97,.4],[.86,.5],[.6,.5]].map(a=>new THREE.Vector2(a[0],a[1]));W.tyre=crease(new THREE.LatheGeometry(pts,22),50);W.rim=tube(.66,.1,22);W.lip=crease(new THREE.TorusGeometry(.63,.035,6,22),60);W.hub=tube(.13,.1,10);W.spoke=side(poly([[.05,-.1],[.62,-.055],[.62,.055],[.05,.1]]),.1,.02,1);}
  k.add(DARK,W.tyre,0x0d0e12,x,r,z,E,0,0,r,w,r);k.add(DARK,W.rim,0x14161c,x,r,z+s*w*.18,E,0,0,r,1,r);k.add(METAL,W.lip,0xb9c2cf,x,r,z+s*w*.42,0,0,0,r,r,r);k.add(METAL,W.hub,0xd6dde6,x,r,z+s*w*.42,E,0,0,r,1,r);for(let i=0;i<5;i++)k.add(METAL,W.spoke,0x9aa5b4,x,r,z+s*w*.38,0,0,i*Math.PI*.4+.3,r,r,.6);}
/* ---- a parked car, nose along +x ---- */
const AX=[-1.24,1.26],WR=.35;let CAR=null;
function carParts(){const arch=(s,x)=>{s.lineTo(x-.43,.2);s.absarc(x,WR,.44,Math.PI+.35,-.35,true);s.lineTo(x+.43,.2);};
  CAR={body:side(s=>{s.moveTo(-1.98,.26);s.lineTo(-1.8,.2);arch(s,AX[0]);arch(s,AX[1]);s.lineTo(1.9,.2);s.lineTo(2.03,.3);s.quadraticCurveTo(2.08,.52,1.98,.62);s.quadraticCurveTo(1.6,.8,.95,.87);s.lineTo(-1.5,.92);s.quadraticCurveTo(-1.92,.93,-2,.86);s.quadraticCurveTo(-2.06,.6,-1.98,.26);},1.78,.09,3,(y,x)=>1-Math.max(0,y-.6)*.16-Math.max(0,Math.abs(x)-1.62)*.2),
  cab:side(poly([[-1.62,.88],[1,.84],[.98,.88,.3,1.32],[.12,1.4,-.2,1.4],[-.72,1.4],[-1.0,1.38,-1.62,.92]]),1.5,.06,2,y=>1-Math.max(0,y-.88)*.42),
  roof:side(poly([[-.98,1.33],[.2,1.33],[.12,1.41,-.2,1.42],[-.7,1.42],[-.88,1.42,-.98,1.33]]),1.2,.03,2),
  arch:crease(new THREE.TorusGeometry(.445,.035,5,18,Math.PI+.5),60)};}
function car(k,c,lights,tone){if(!CAR)carParts();const c2=new THREE.Color(c).multiplyScalar(.45);
  k.add(PAINT,CAR.body,c).add(GLASS,CAR.cab).add(PAINT,CAR.roof,c);
  k.box(DARK,3.4,.34,1.5,0x08090c,0,.42,0); // the dark behind the wheels
  for(const s of[-1,1]){for(const a of AX){wheel(k,a,s*.76,WR,s);k.add(DARK,CAR.arch,0x14161c,a,WR,s*.865,0,0,-.25);}
    k.box(DARK,1.66,.1,.05,0x101218,.01,.25,s*.885);k.box(lights.sill,1.5,.018,.02,0,.01,.3,s*.915);
    for(const x of[-.72,.18,.92])k.box(DARK,.014,.5,.012,0x05060a,x,.58,s*.886,s*.05); // door gaps
    k.box(DARK,2.4,.014,.012,0x05060a,.05,.82,s*.868);for(const x of[-.5,.42])k.box(METAL,.17,.028,.03,0xc4ccd8,x,.74,s*.885);
    k.add(PAINT,side.mirror||(side.mirror=side(poly([[-.1,-.05],[.08,-.06],[.12,.02],[-.06,.07]]),.16,.02,1)),c,.72,.98,s*.84);k.box(DARK,.05,.04,.12,0x101218,.72,.94,s*.74);
    k.add(PAINT,CAR.post||(CAR.post=side(poly([[-.045,0],[.045,0],[.03,.5],[-.03,.5]]),.03,.006,1)),c,-.3,.88,s*.748,s*-.3); // the post between the windows
    k.box(lights.white,.05,.035,.5,0,2.0,.63,s*.45,0,s*.1);k.box(lights.red,.05,.05,.42,0,-2.02,.76,s*.5,0,s*-.13);}
  k.box(lights.white,.03,.014,1,0,2.035,.6,0);k.box(lights.red,.04,.018,1.1,0,-2.045,.76,0);
  k.box(DARK,.06,.17,1,0x07080b,2.02,.4,0);for(let i=0;i<4;i++)k.box(METAL,.03,.012,.92,0x5b6472,2.045,.345+i*.036,0);k.box(DARK,.08,.16,1.3,0x0c0d11,-2.0,.36,0);k.box(METAL,.02,.11,.42,0xaeb7c4,-2.045,.55,0);
  for(const s of[-1,1])k.box(DARK,.75,.012,.014,c2,1.42,.808,s*.42,0,0,-.17);for(const s of[-1,1])k.add(METAL,CAR.pipe||(CAR.pipe=tube(.045,.1,10)),0x8b95a3,-2.05,.3,s*.45,0,0,E);
  k.box(DARK,.02,.012,1.1,0x05060a,-1.6,.925,0);if(tone)k.box(PAINT,.34,.02,1.2,c,-1.88,1.02,0,0,0,.1),k.box(DARK,.05,.1,.06,0x101218,-1.86,.96,.4),k.box(DARK,.05,.1,.06,0x101218,-1.86,.96,-.4);}
export function parkedCars(scene,list,lights){const k=new Kit();list.forEach(([x,z,c,d],i)=>{k.m=new THREE.Matrix4().makeRotationY(d>0?0:Math.PI).setPosition(x,0,z);car(k,c,{...lights,sill:i%3===1?lights.cyan:i%3===2?lights.pink:DARK},i%3===2);});return k.build(scene);}
/* ---- Fox's wagon, nose along +x: modelled on the owner's own car, ladder and all. No badges, a blank plate. Tinted in the back, clear in the front so you can see who is driving ---- */
export const WAGON={paint:0x4a4c53,hinge:[-2.06,1.80],lid:[[-2.56,.74],[-2.57,1.16],[-2.06,1.80]]};
export function wagon(tk){const k=new Kit(),w=WAGON.paint,g=0x15171d,R=.4,A=[-1.5,1.62],lean=y=>1-Math.max(0,y-1.1)*.27-Math.max(0,.55-y)*.12;
  const arch=(s,x)=>{s.lineTo(x-.48,.27);s.absarc(x,R,.49,Math.PI+.27,-.27,true);s.lineTo(x+.48,.27);};
  k.add(PAINT,side(s=>{s.moveTo(-2.52,.42);s.lineTo(-2.36,.27);arch(s,A[0]);arch(s,A[1]);s.lineTo(2.32,.27);s.lineTo(2.5,.38);s.quadraticCurveTo(2.6,.66,2.46,.84);s.quadraticCurveTo(2.26,1.03,1.62,1.15);s.lineTo(-2.3,1.2);s.quadraticCurveTo(-2.56,1.2,-2.56,1.02);s.lineTo(-2.52,.42);},1.94,.1,4,(y,x)=>lean(y)*(1-Math.max(0,x-1.75)*.2-Math.max(0,-x-2.1)*.22)),w);
  k.box(DARK,4.5,.5,1.56,0x08090c,0,.56,0); // the dark behind the wheels
  k.add(GLASS,side(poly([[-2.5,1.14],[.06,1.14],[.16,1.80],[-1.9,1.78],[-2.02,1.76,-2.5,1.14]]),1.8,.04,2,lean)); // everything behind the front seats
  k.add(PAINT,side(poly([[-2.16,1.74],[-1.9,1.76],[.62,1.79],[.86,1.71],[.6,1.86,.1,1.885],[-1.2,1.90],[-1.9,1.88,-2.3,1.80]]),1.80,.03,3,lean),w); // roof, running out into the lip over the back glass
  k.box(DARK,.05,.62,1.6,0x0b0c10,.1,1.44,0);k.box(DARK,.34,.1,1.62,0x1c1f27,1.5,1.18,0,0,0,-.12);k.add(DARK,crease(new THREE.TorusGeometry(.16,.02,6,18),60),g,1.26,1.27,.36,0,E,0,1,1,1);
  const wl=Math.hypot(.92,.58),wa=Math.atan2(.92,.58);k.box(SHIELD,.012,wl,1.56,0,1.26,1.44,0,0,0,wa);
  for(const s of[-1,1]){for(const a of A){wheel(k,a,s*.83,R,s,.23);k.add(DARK,crease(new THREE.TorusGeometry(.49,.03,5,20,Math.PI+.4),60),0x0e0f13,a,R,s*.945,0,0,-.2);}
    k.box(PAINT,.06,wl+.02,.06,w,1.26,1.44,s*.80,s*-.13,0,wa);k.box(PAINT,.07,.62,.05,w,.09,1.46,s*.865,s*-.26);k.box(DARK,.035,.6,.02,0x0a0b0f,-1.02,1.46,s*.868,s*-.26); // windscreen post, door posts
    k.add(SHIELD,side(poly([[.14,1.18],[1.52,1.18],[.74,1.72],[.18,1.76]]),.015,0,1),0,0,0,s*.85,s*-.13);
    for(const x of[-1.02,.1,1.2])k.box(DARK,.014,.74,.012,0x101116,x,.76,s*.968);k.box(DARK,2.24,.014,.012,0x101116,.1,.4,s*.955);k.box(DARK,3.9,.02,.02,0x0c0d11,-.36,1.165,s*.95); // door gaps, the line under the windows
    for(const x of[-.8,.32])k.box(METAL,.2,.035,.035,0x8b919c,x,1.0,s*.98);k.box(DARK,2.1,.08,.05,0x0e0f13,.06,.29,s*.93);
    k.add(DARK,side.wm||(side.wm=side(poly([[-.09,-.06],[.08,-.08],[.1,.06],[-.05,.1]]),.17,.025,1)),0x202228,1.18,1.27,s*1.03);k.box(DARK,.05,.04,.16,g,1.2,1.2,s*.94);
    k.box(DARK,.05,.19,.4,0x0b0c10,2.44,.82,s*.64,0,s*-.42,.25);k.box(DARK,.03,.13,.03,0x5a1018,-2.55,.48,s*.72);
    k.box(DARK,.16,.13,.1,0x101116,-1.2,1.93,s*.68);k.box(DARK,.16,.13,.1,0x101116,.2,1.92,s*.68);}
  for(const x of[-1.2,.2])k.box(DARK,.09,.045,1.6,0x17181d,x,2.0,0); // the rack
  // the stepladder, folded: blue rails, metal steps, black feet at the back, yellow cap at the front
  const B=0x1f86c4;for(const s of[-1,1]){k.box(PAINT,3.3,.1,.03,B,-.62,2.08,s*.27);k.box(PAINT,3.16,.08,.03,B,-.6,2.19,s*.2);k.box(DARK,.09,.13,.06,0x0d0e12,-2.29,2.08,s*.27);k.box(DARK,.08,.1,.05,0x0d0e12,-2.18,2.19,s*.2);for(const x of[-.2,.55])k.box(METAL,.5,.018,.012,0xc4ccd6,x,2.14,s*.25,0,0,s*.04);}
  for(let i=0;i<8;i++)k.box(METAL,.075,.02,.52,0xaab3bf,-2.02+i*.385,2.09,0);for(let i=0;i<4;i++)k.box(METAL,.03,.03,.38,0x98a2af,-1.9+i*.8,2.19,0);k.box(PAINT,.13,.2,.62,0xf2c41c,1.06,2.12,0);
  for(const x of[-1.2,-.55,.2]){k.box(DARK,.05,.012,.6,0x08090b,x,2.24,0);for(const s of[-1,1])k.box(DARK,.05,.24,.012,0x08090b,x,2.12,s*.3);}
  k.box(DARK,.03,.1,.96,0x0a0b0e,2.52,.5,0);k.box(DARK,.03,.03,1.1,0x0a0b0e,2.53,.72,0);k.box(METAL,.02,.022,.9,0x9aa2ae,2.55,.75,0);k.box(DARK,.1,.07,1.5,0x1a1b20,-2.56,.66,0);
  k.box(METAL,.02,.14,.36,0xd8dde4,-2.575,.9,0);k.box(DARK,.016,.03,.42,0x0a0b0e,-2.49,1.24,-.1,.04,0,-.67);k.add(DARK,tube(.007,.34,6),0x0a0b0e,-1.86,2.02,.0,0,0,.55); // plate, wiper, aerial
  k.build(tk);return tk;}
/* ---- the Micro Chip Rifle, muzzle along +z ---- */
export function chipper(g,glow){const k=new Kit(),a=0x353c49,b=0x6b7686,d=0x15181f,o=0xe08a2c,rz=(draw,w,bev,seg)=>side(draw,w,bev,seg).rotateY(-E),q=(mat,l,w,c,x=0,bev=.008)=>k.add(mat,rz(poly(l),w,bev,1),c,x);
  q(METAL,[[-.2,-.05],[.2,-.055],[.27,-.03],[.27,.055],[.2,.075],[-.2,.075],[-.24,.05],[-.24,-.02]],.078,a,0,.014); // receiver
  q(METAL,[[-.24,.05],[-.34,.055],[-.5,.05],[-.53,.03],[-.53,-.13],[-.5,-.145],[-.45,-.12],[-.4,-.05],[-.3,-.03],[-.24,-.025]],.052,b,0,.012);q(DARK,[[-.53,.045],[-.555,.04],[-.555,-.14],[-.53,-.14]],.058,d); // stock and butt pad
  q(DARK,[[-.44,.075],[-.3,.075],[-.32,.052],[-.46,.05]],.046,d);
  q(DARK,[[-.155,-.05],[-.075,-.05],[-.1,-.19],[-.125,-.205],[-.185,-.195]],.046,d,0,.012); // grip
  q(METAL,[[-.07,-.05],[.05,-.05],[.05,-.062],[-.01,-.105],[-.06,-.105],[-.082,-.09],[-.075,-.08],[-.055,-.09],[-.015,-.09],[.03,-.06],[-.07,-.06]],.02,b,0,.003);q(METAL,[[-.045,-.055],[-.03,-.055],[-.032,-.082],[-.042,-.084]],.012,o,0,.002); // guard, trigger
  q(METAL,[[.06,-.05],[.16,-.055],[.175,-.15],[.085,-.145]],.05,d,0,.008); // the box of chips, with a lit window
  k.box(glow,.054,.05,.03,0,0,-.1,.125);for(let i=0;i<3;i++)k.box(DARK,.057,.005,.034,d,0,-.114+i*.014,.125);
  q(DARK,[[.2,-.035],[.5,-.03],[.5,.0],[.2,.0]],.062,d,0,.01);for(let i=0;i<5;i++)k.box(METAL,.066,.012,.014,b,0,-.026,.25+i*.05);
  const T=(r,l,z,c,m=METAL,r2=r,s=14)=>k.add(m,tube(r,l,s,r2),c,0,.02,z,E);T(.019,.52,.5,b);for(let i=0;i<4;i++){T(.036,.03,.31+i*.075,a);T(.03,.012,.3475+i*.075,0,glow);}T(.034,.05,.6,a);T(.024,.07,.66,d);T(.036,.1,.745,a,METAL,.031);T(.022,.012,.797,0,glow);for(const s of[-1,1])for(const z of[.72,.755])k.box(DARK,.012,.02,.016,0x05060a,s*.034,.02,z);
  for(const s of[-1,1]){k.box(METAL,.008,.012,.3,b,s*.037,.045,.4);k.box(METAL,.006,.05,.13,b,s*.04,.02,.12);k.box(glow,.008,.008,.22,0,s*.0405,.052,-.02);k.box(PAINT,.006,.022,.05,o,s*.04,-.012,-.15);for(const z of[-.19,.17])k.add(METAL,tube(.007,.006,8),0xaab4c2,s*.04,-.03,z,0,0,E);}
  k.box(METAL,.03,.014,.44,d,0,.08,.02);for(let i=0;i<14;i++)k.box(METAL,.036,.01,.014,b,0,.09,-.18+i*.031);
  const S=(r,l,z,c,m=METAL,r2=r)=>k.add(m,tube(r,l,18,r2),c,0,.148,z,E);S(.027,.2,.02,a);S(.027,.05,.145,a,METAL,.04);S(.04,.05,.19,a);S(.034,.008,.214,0,glow);S(.034,.05,-.1,a,METAL,.027);S(.035,.03,-.14,d,DARK);S(.027,.008,-.156,0x0b1420,METAL);S(.029,.03,.02,d,DARK);k.add(METAL,tube(.014,.03,12),b,0,.182,.02);k.add(METAL,tube(.014,.03,12),b,.034,.148,.02,0,0,E);for(const z of[-.045,.085])k.box(METAL,.03,.04,.026,d,0,.11,z);
  return k.build(g);}
/* ---- a breaker box, front along +z, about 1.1 x 1.8 m, its middle at 0,0 and its back at z -.14. set(1) = main on, set(0) = main off ---- */
let boxPic=null;const CARD=['BEARS','BEARS','BEARS','REAR DOOR','SIGN','SIGN','STREET LIGHTS','NOODLES','MUSIC BOX','DO NOT TOUCH','SPARE','???'];
function boxTex(){if(boxPic)return boxPic;const c=document.createElement('canvas');c.width=1024;c.height=870;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
  // left half: what is printed on the steel cover
  x.fillStyle='#1c2126';x.font='bold 30px sans-serif';x.fillText('MAIN  200 A',256,44);x.font='bold 21px sans-serif';for(let i=0;i<9;i++)for(const s of[0,1])x.fillText(i*2+1+s,s?424:88,318+i*46);
  x.strokeStyle='rgba(20,24,30,.55)';x.lineWidth=3;x.strokeRect(6,6,500,858);for(const[a,b]of[[24,24],[488,24],[24,846],[488,846]]){x.beginPath();x.arc(a,b,8,0,7);x.fillStyle='#3a4148';x.fill();}
  x.fillStyle='#e8a21a';x.fillRect(70,746,372,92);x.fillStyle='#14120c';x.beginPath();x.moveTo(116,758);x.lineTo(152,826);x.lineTo(80,826);x.fill();x.fillStyle='#e8a21a';x.beginPath();x.moveTo(120,776);x.lineTo(106,802);x.lineTo(115,802);x.lineTo(110,820);x.lineTo(128,794);x.lineTo(118,794);x.fill();x.fillStyle='#14120c';x.font='bold 34px sans-serif';x.fillText('DANGER',298,774);x.font='bold 19px sans-serif';x.fillText('ARC FLASH. SHOCK.',298,810);
  // right half: the card inside the door, filled in by hand
  x.fillStyle='#a39c86';x.fillRect(560,60,416,740);x.fillStyle='#2a3038';x.font='bold 30px sans-serif';x.fillText('CIRCUIT DIRECTORY',768,98);x.textAlign='left';CARD.forEach((t,i)=>{const y=156+i*52;x.strokeStyle='#6c6856';x.lineWidth=2;x.beginPath();x.moveTo(580,y+24);x.lineTo(956,y+24);x.stroke();x.fillStyle='#4a4e54';x.font='bold 24px sans-serif';x.fillText(i+1,586,y);x.fillStyle=t==='DO NOT TOUCH'?'#a81c1c':'#1c3a7a';x.font='italic 30px cursive,serif';x.save();x.translate(636,y);x.rotate((i%3-1)*.012);x.fillText(t,0,0,310);x.restore();});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return boxPic=new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.6,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.12,polygonOffset:true,polygonOffsetFactor:-2});}
export function breakerBox(led,{pipes=1,ground=true}={}){const g=new THREE.Group(),k=new Kit(),W=1.1,H=1.8,C=0x4c555c,pic=(u,w,h,x,y,z,p=g)=>{const q=new THREE.PlaneGeometry(w,h),a=q.attributes.uv;for(let i=0;i<4;i++)a.setX(i,u+a.getX(i)*.5);const m=new THREE.Mesh(q,boxTex());m.position.set(x,y,z);p.add(m);return m;};
  k.box(PAINT,W,H,.03,C,0,0,-.125);for(const s of[-1,1]){k.box(PAINT,.035,H,.27,C,s*(W/2-.017),0,0);k.box(PAINT,W,.035,.27,C,0,s*(H/2-.017),0);k.box(METAL,.02,H-.06,.02,0xa8b2ba,s*(W/2-.05),0,.105);}
  k.box(PAINT,W-.08,H-.08,.02,0x6e777e,0,0,.07);pic(0,W-.09,H-.09,0,0,.0815); // the steel cover
  k.box(DARK,.56,.98,.02,0x15181c,0,-.13,.076);k.box(METAL,.6,.02,.03,0xc0c8ce,0,.37,.08);k.box(METAL,.6,.02,.03,0xc0c8ce,0,-.63,.08);
  for(let i=0;i<9;i++)for(const s of[-1,1]){const y=.285-i*.0965,off=i===6&&s>0;k.box(DARK,.25,.088,.06,0x1e2127,s*.133,y,.105);k.box(DARK,.1,.05,.02,0x0a0b0d,s*.075,y,.13);k.box(DARK,.045,.032,.05,off?0xd8581c:0xd4d8da,s*(off?.1:.052),y,.145);if((i*3+(s>0))%4===0)k.box(DARK,.022,.022,.02,i%2?0x2a6ad8:0xe8d23a,s*.2,y,.138);} // one has tripped
  k.box(DARK,.44,.27,.09,0x17191e,0,.575,.12);k.box(METAL,.16,.24,.02,0x3a4046,0,.575,.168);for(const s of[-1,1])k.add(METAL,tube(.02,.03,10),0xb8a070,s*.17,.655,.17,E); // the main
  // the door, swung right back to the right: he comes from the left with the camera behind him, and it must not stand in front of him. With the list of circuits inside it
  const D=new THREE.Matrix4().makeRotationY(2.55).setPosition(W/2,0,.13);k.m=D;k.box(PAINT,W,H,.025,C,-W/2,0,0);for(const s of[-1,1]){k.box(PAINT,W,.03,.05,C,-W/2,s*(H/2-.015),-.02);k.box(PAINT,.03,H,.05,C,s>0?.015-W:-.015,0,-.02);}k.box(METAL,.05,.16,.03,0xd0d6da,.08-W,0,-.03);for(const s of[-.6,.6])k.add(METAL,tube(.022,.18,8),0xb0b8be,0,s,0);k.m=null;
  const dg=new THREE.Group();dg.applyMatrix4(D);g.add(dg);const card=pic(.5,.92,1.56,-.52,0,-.028,dg);card.rotation.y=Math.PI;
  // pipes out of the top into a wiring trough; one big pipe leaves that and turns back into the wall. A bare copper ground out of the bottom
  if(pipes){const T=H/2+pipes,R=T+.24,y=T+.12;k.box(PAINT,1.16,.24,.2,0x59636a,0,y,-.04);k.box(PAINT,1.1,.18,.02,0x6e777e,0,y,.066);for(const x of[-.5,.5])for(const s of[-.06,.06])k.add(METAL,tube(.014,.02,8),0xc8d0d6,x,y+s,.08,E);
    k.add(METAL,tube(.07,.34,12),0x474f56,.36,R+.17,-.03);k.add(METAL,tube(.095,.07,10),0x6a737a,.36,R+.035,-.03);k.add(METAL,tube(.095,.07,10),0x6a737a,.36,R+.32,-.03);
    k.box(METAL,.19,.36,.19,0x5c656c,.36,R+.5,-.03);k.box(METAL,.14,.29,.02,0x7a848c,.36,R+.5,.072);for(const s of[-.115,.115])k.add(METAL,tube(.012,.02,8),0xc8d0d6,.36,R+.5+s,.084,E);k.add(METAL,tube(.13,.03,14),0x7a848c,.36,R+.57,-.12,E);}
  if(pipes)for(const[x,r]of[[-.33,.05],[-.12,.036],[.1,.036],[.34,.05]]){k.add(METAL,tube(r*1.45,.07,8),0x6a737a,x,H/2+pipes-.035,-.03);k.add(METAL,tube(r,pipes,10),0x474f56,x,H/2+pipes/2,-.03);k.add(METAL,tube(r*1.45,.09,8),0x6a737a,x,H/2+.045,-.03);k.add(METAL,tube(r*1.25,.1,10),0x5c656c,x,H/2+pipes*.62,-.03);k.box(METAL,r*3.6,.05,.02,0x7a848c,x,H/2+pipes*.4,-.03+r);}
  if(ground){k.add(METAL,tube(.014,.66,8),0xd0783a,.4,-H/2-.33,-.06);k.add(METAL,tube(.03,.05,10),0xc4ccd2,.4,-H/2-.025,-.06);k.add(METAL,tube(.035,.36,10),0x98a2aa,-.3,-H/2-.18,-.05);}
  k.build(g);
  const lever=new THREE.Group();lever.position.set(0,.575,.17);const lk=new Kit();lk.box(PAINT,.1,.26,.05,0xd8241c,0,.11,.04).box(PAINT,.15,.06,.07,0xe83a2c,0,.235,.045);lk.build(lever);g.add(lever);
  const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.05,14),led);lamp.rotation.x=E;lamp.position.set(.36,.6,.1);g.add(lamp);
  let v=1;const turnTo=()=>{lever.rotation.x=v>.5?.15:0;lever.rotation.z=(1-v)*Math.PI;};g.userData.hold=null;/* 0 to 1 while somebody has hold of it */g.userData.set=(on,dt=1)=>{const h=g.userData.hold;if(h==null)v+=((on?1:0)-v)*Math.min(1,dt*16);else v=h;turnTo();};g.userData.knob=q=>{if(g.userData.hold!=null)v=g.userData.hold;turnTo();lever.updateMatrixWorld(true);return q.set(0,.235,.07).applyMatrix4(lever.matrixWorld);};g.userData.set(1);return g;}
// What is behind the back door: a short service corridor, lit by strips along the ceiling. Origin: middle of the doorway, at the floor; it runs along +x. set(true): lights on. set(false): the red emergency ones
export function serviceHall(len=9){const g=new THREE.Group(),W=1.55,H=3.62,uni={uC:{value:new THREE.Color()},uL:{value:len}},cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
  // every surface is lit the same way: brightest under each strip, fading to the floor
  const mat=(map,k)=>new THREE.ShaderMaterial({uniforms:{...uni,m:{value:map},k:{value:k}},side:THREE.DoubleSide,vertexShader:'varying vec3 p;varying vec2 q;void main(){p=position;q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 uC;uniform sampler2D m;uniform float k;varying vec3 p;varying vec2 q;void main(){float a=abs(fract(p.x/3.)-.5)*3.,d=length(vec2(a,${H.toFixed(2)}-p.y));gl_FragColor=vec4(texture2D(m,q).rgb*uC*k*(.16+1.5/(1.+d*d*.55)),1.);}`});
  const quad=(o,u,v,m)=>{const b=new THREE.BufferGeometry(),P=[o,[o[0]+u[0],o[1]+u[1],o[2]+u[2]],[o[0]+u[0]+v[0],o[1]+u[1]+v[1],o[2]+u[2]+v[2]],[o[0]+v[0],o[1]+v[1],o[2]+v[2]]];b.setAttribute('position',new THREE.Float32BufferAttribute(P.flat(),3));b.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));b.setIndex([0,1,2,0,2,3]);const q=new THREE.Mesh(b,m);g.add(q);return q;};
  const wall=cv(1024,410,(x,w,h)=>{x.fillStyle='#5d6976';x.fillRect(0,0,w,h);x.fillStyle='#3c4650';x.fillRect(0,h*.62,w,h*.38);x.fillStyle='#d8a020';x.fillRect(0,h*.6,w,6);for(let i=0;i<=8;i++){x.fillStyle='rgba(8,10,14,.75)';x.fillRect(i*128-2,0,4,h);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(i*128+2,0,2,h);for(const y of[20,h*.55,h*.68,h-18])for(const s of[-14,14]){x.fillStyle='#8d99a5';x.beginPath();x.arc(i*128+s,y,3,0,7);x.fill();}}x.fillStyle='#8a4a38';x.fillRect(0,38,w,12);x.fillStyle='#7c8894';x.fillRect(0,58,w,8);});
  const floor=cv(1024,350,(x,w,h)=>{x.fillStyle='#39414a';x.fillRect(0,0,w,h);x.strokeStyle='#59636e';x.lineWidth=3;for(let i=0;i<64;i++)for(let j=0;j<22;j++){const X=i*16+8,Y=j*16+8,s=(i+j)%2?1:-1;x.beginPath();x.moveTo(X-4,Y-4*s);x.lineTo(X+4,Y+4*s);x.stroke();}x.fillStyle='rgba(8,10,14,.6)';for(let i=0;i<=4;i++)x.fillRect(i*256-2,0,4,h);});
  const end=cv(512,600,(x,w,h)=>{x.fillStyle='#4a5560';x.fillRect(0,0,w,h);x.fillStyle='#2b333c';x.fillRect(96,120,320,480);x.fillStyle='#6b7783';x.fillRect(110,134,300,466);x.fillStyle='#2b333c';x.fillRect(258,134,4,466);x.fillStyle='#e6edf4';x.textAlign='center';x.font='900 58px sans-serif';x.fillText('FUZZ TECH',260,84);x.font='bold 24px sans-serif';x.fillText('Please keep your voice down.',260,250,270);x.fillStyle='#c4ccd4';for(const s of[-1,1])x.fillRect(260+s*22-5,360,10,70);});
  quad([0,0,-W],[len,0,0],[0,H,0],mat(wall,1));quad([0,0,W],[len,0,0],[0,H,0],mat(wall,1));quad([0,.07,-W],[len,0,0],[0,0,2*W],mat(floor,1.5));quad([0,H,-W],[len,0,0],[0,0,2*W],mat(floor,.35));quad([len,0,-W],[0,0,2*W],[0,H,0],mat(end,1.1));
  const strip=new THREE.MeshBasicMaterial();for(let x=1.5;x<len;x+=3){const q=new THREE.Mesh(new THREE.BoxGeometry(1.5,.05,.3),strip);q.position.set(x,H-.06,0);g.add(q);}
  g.userData.set=(on,k=1)=>{uni.uC.value.set(on?0xd4e6ff:0xff3a28).multiplyScalar((on?1.05:1.15)*k);strip.color.set(on?0xdcebff:0xff4030).multiplyScalar((on?2.2:1.3)*k);};g.userData.set(true);return g;}
