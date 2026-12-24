// The Chipper, the parked cars and Fox's van. Each is built here from bevelled shapes and glued into one piece per material, so the phone draws very little.
import * as THREE from 'three';
const std=(o)=>new THREE.MeshStandardMaterial({vertexColors:true,...o});
// visuals.js gives these the neon street to reflect
export const PAINT=std({metalness:.5,roughness:.3}),METAL=std({metalness:.75,roughness:.42}),DARK=std({metalness:.1,roughness:.75}),GLASS=new THREE.MeshStandardMaterial({color:0x0b1420,metalness:.6,roughness:.08}),SHIELD=new THREE.MeshStandardMaterial({color:0x9fc4e0,metalness:.3,roughness:.08,transparent:true,opacity:.22,depthWrite:false});
export const PROPS=[PAINT,METAL,DARK,GLASS,SHIELD];
const E=Math.PI/2,col=new THREE.Color(),v3=new THREE.Vector3(),n3=new THREE.Vector3(),m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e3=new THREE.Euler();
// round over small angles, keep real edges sharp
function crease(g,deg=36){g=g.index?g.toNonIndexed():g;g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,by=new Map(),c=Math.cos(deg*Math.PI/180),o=new Float32Array(n.array.length);
  const key=i=>Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);
  for(let i=0;i<p.count;i++){const k=key(i),l=by.get(k);l?l.push(i):by.set(k,[i]);}
  for(const l of by.values())for(const i of l){let x=0,y=0,z=0;const a=n.getX(i),b=n.getY(i),d=n.getZ(i);for(const j of l){const u=n.getX(j),v=n.getY(j),w=n.getZ(j);if(a*u+b*v+d*w>c){x+=u;y+=v;z+=w;}}const s=1/Math.hypot(x,y,z);o[i*3]=x*s;o[i*3+1]=y*s;o[i*3+2]=z*s;}
  g.setAttribute('normal',new THREE.BufferAttribute(o,3));return g;}
class Kit{constructor(){this.b=new Map();}
  add(mat,g,c=0xffffff,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){g=g.index?g.toNonIndexed():g;m4.compose(v3.set(x,y,z),q4.setFromEuler(e3.set(rx,ry,rz)),n3.set(sx,sy,sz));g=g.clone().applyMatrix4(m4);let k=this.b.get(mat);if(!k)this.b.set(mat,k={p:[],n:[],c:[]});
    const m=this.m;if(m)g.applyMatrix4(m);k.p.push(g.attributes.position.array);k.n.push(g.attributes.normal.array);col.set(c);const a=new Float32Array(g.attributes.position.array.length);for(let i=0;i<a.length;i+=3){a[i]=col.r;a[i+1]=col.g;a[i+2]=col.b;}k.c.push(a);return this;}
  box(mat,w,h,d,c,x,y,z,rx,ry,rz){return this.add(mat,BOX,c,x,y,z,rx,ry,rz,w,h,d);}
  build(parent){for(const[mat,k]of this.b){const g=new THREE.BufferGeometry(),j=L=>{const o=new Float32Array(L.reduce((s,a)=>s+a.length,0));let i=0;for(const a of L){o.set(a,i);i+=a.length;}return new THREE.BufferAttribute(o,3);};g.setAttribute('position',j(k.p));g.setAttribute('normal',j(k.n));g.setAttribute('color',j(k.c));const o=new THREE.Mesh(g,mat);o.userData.prop=true;parent.add(o);}return parent;}}
const BOX=new THREE.BoxGeometry(),tube=(r,l,s=18,r2=r)=>crease(new THREE.CylinderGeometry(r2,r,l,s,1));
// a side view pushed out sideways with soft edges; in() pulls the sides in as they rise
function side(draw,w,bev=.05,seg=2,lean){const s=new THREE.Shape();draw(s);const g=new THREE.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:bev>0,bevelSize:bev,bevelOffset:-bev,bevelThickness:bev,bevelSegments:seg,curveSegments:8});g.translate(0,0,-(w-bev*2)/2);
  if(lean){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*lean(p.getY(i),p.getX(i)));}return crease(g);}
const poly=L=>s=>L.forEach((a,i)=>i?a.length>2?s.quadraticCurveTo(...a):s.lineTo(...a):s.moveTo(...a));
/* ---- wheels ---- */
const W={tyre:null};function wheel(k,x,z,r,s,w=.24){if(!W.tyre){const pts=[[.6,-.5],[.86,-.5],[.97,-.4],[1,-.22],[1,.22],[.97,.4],[.86,.5],[.6,.5]].map(a=>new THREE.Vector2(a[0],a[1]));W.tyre=crease(new THREE.LatheGeometry(pts,22),50);W.rim=tube(.66,.1,22);W.lip=crease(new THREE.TorusGeometry(.63,.035,6,22),60);W.hub=tube(.13,.1,10);W.spoke=side(poly([[.05,-.1],[.62,-.055],[.62,.055],[.05,.1]]),.1,.02,1);}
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
/* ---- Fox's van, nose along +x: a cargo box, and a cab you can see into ---- */
export function van(tk){const k=new Kit(),w=0xd3d7dd,o=0xd2691e,g=0x15171d,R=.42,A=[-1.55,1.6];
  const arch=(s,x)=>{s.lineTo(x-.52,.32);s.absarc(x,R,.53,Math.PI+.2,-.2,true);s.lineTo(x+.52,.32);};
  const lean=y=>1-Math.max(0,y-1.25)*.055;
  k.add(PAINT,side(s=>{s.moveTo(-2.5,.42);s.lineTo(-2.4,.32);arch(s,A[0]);s.lineTo(.78,.32);s.lineTo(.78,2.42);s.quadraticCurveTo(.5,2.5,0,2.5);s.lineTo(-2.3,2.48);s.quadraticCurveTo(-2.5,2.46,-2.5,2.25);s.lineTo(-2.5,.42);},2,.07,3,lean),w);
  k.add(PAINT,side(s=>{s.moveTo(.7,.32);arch(s,A[1]);s.lineTo(2.4,.32);s.lineTo(2.55,.45);s.quadraticCurveTo(2.6,.85,2.48,1);s.quadraticCurveTo(2.35,1.16,1.95,1.28);s.lineTo(.7,1.28);s.lineTo(.7,.32);},1.98,.08,3,(y,x)=>1-Math.max(0,x-1.9)*.16),w);
  k.add(PAINT,side(poly([[.6,2.28],[1.28,2.2],[1.3,2.27],[1,2.4,.6,2.46]]),1.84,.03,2),w);
  k.box(DARK,1.15,.03,1.7,g,1.25,1.285,0);k.box(DARK,.05,1.1,1.75,0x0b0c10,.79,1.75,0);k.box(DARK,.3,.12,1.7,0x1c1f27,1.78,1.34,0); // floor of the cab, wall behind the driver, dash
  k.add(DARK,crease(new THREE.TorusGeometry(.17,.02,6,18),60),g,1.62,1.46,.0,0,E,.0);
  k.box(DARK,4.7,.62,1.66,0x08090c,0,.66,0); // the dark behind the wheels
  const wl=Math.hypot(.68,.92),wa=Math.atan2(.68,.92);k.box(SHIELD,.012,wl,1.72,0,1.62,1.74,0,0,0,wa);
  for(const s of[-1,1]){for(const a of A){wheel(k,a,s*.86,R,s,.28);k.add(DARK,crease(new THREE.TorusGeometry(.535,.04,5,20,Math.PI+.3),60),g,a,R,s*.98,0,0,-.15);}
    k.box(PAINT,.07,wl+.03,.07,w,1.62,1.74,s*.89,0,0,wa);k.box(PAINT,.09,1,.07,w,.83,1.78,s*.925,s*-.05);k.add(SHIELD,side(poly([[.87,1.3],[1.93,1.3],[1.27,2.2],[.87,2.24]]),.02,0,1),0,0,0,s*.92);
    k.box(DARK,.014,.86,.012,0x23262e,.8,.86,s*.992);k.box(DARK,.014,.42,.012,0x23262e,1.98,1.02,s*.98);k.box(METAL,.2,.035,.035,0x9aa5b4,1,1.12,s*1.0);k.box(DARK,1.9,.1,.05,g,.02,.36,s*.99);
    k.box(PAINT,1.98,.13,.02,o,.01,.6,s*.998);k.box(PAINT,.42,.13,.02,o,-2.24,.6,s*.998);k.box(DARK,.014,1.75,.012,0x9ba0a8,.55,1.5,s*.99,s*-.02);k.box(DARK,2.6,.02,.02,0x7d838d,-.8,2.02,s*.985);
    k.add(DARK,side.vm||(side.vm=side(poly([[-.06,-.17],[.07,-.17],[.08,.16],[-.04,.18]]),.13,.025,1)),g,1.86,1.56,s*1.1);k.box(DARK,.04,.04,.18,g,1.84,1.44,s*1);
    k.box(DARK,.05,.34,.4,0x0b0c10,2.515,.93,s*.64);k.box(METAL,.03,1.5,.014,0x8b95a3,-2.51,1.5,s*.03);k.box(GLASS,.02,.5,.62,0,-2.505,1.95,s*.44);k.box(METAL,.05,.05,.16,0x8b95a3,-2.53,1.3,s*.16);for(const y of[.9,1.5,2.15])k.box(METAL,.06,.12,.04,0x6c7684,-2.5,y,s*.9);
    k.box(METAL,3,.05,.05,0x8b95a3,-.85,2.7,s*.72);}
  k.box(DARK,.12,.2,1.9,g,2.53,.42,0);k.box(DARK,.05,.24,.8,0x0a0b0e,2.54,.76,0);for(let i=0;i<4;i++)k.box(METAL,.03,.016,.78,0x8b95a3,2.57,.68+i*.055,0);k.box(DARK,.14,.14,1.9,g,-2.55,.4,0);k.box(METAL,.02,.13,.46,0xd8dde4,-2.52,.72,0);k.box(PAINT,.02,.13,.98,o,2.585,.56,0);
  for(const x of[-2.2,-1.3,-.4,.5]){k.box(METAL,.05,.05,1.5,0x8b95a3,x,2.67,0);for(const s of[-1,1])k.box(METAL,.05,.2,.05,0x6c7684,x,2.58,s*.72);}
  for(const z of[.1,.5])k.box(METAL,3.3,.07,.035,0xc98a2e,-.8,2.76,z);for(let i=0;i<10;i++)k.box(METAL,.035,.035,.4,0xc98a2e,-2.3+i*.33,2.76,.3); // the ladder
  k.add(DARK,tube(.09,2.6,12),0xd9d4c6,-.8,2.78,-.4,0,0,E); // a length of conduit
  k.build(tk);return tk;}
/* ---- the Chipper, muzzle along +z ---- */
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
