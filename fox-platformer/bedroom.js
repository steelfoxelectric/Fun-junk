// Fox's room, furnished. Every piece has rounded edges and a material you can recognize up close: grained wood, woven cloth, brick, brass. The room itself (size, what you bump into) is in flat.js.
import * as THREE from 'three';
import {neonEnv} from './cast.js';
const N=Math.PI,E=N/2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=k=>{k=cl(k);return k*k*(3-2*k);};
/* ---- shapes. rb: a box with round edges. m: extra rows across the flat part, b: how far the top is stuffed ---- */
export function rb(w,h,d,r=.015,s=2,m=1,b=0){r=Math.min(r,w/2-1e-4,h/2-1e-4,d/2-1e-4);if(!b&&m===1){if(r<=.0045)return new THREE.BoxGeometry(w,h,d);if(r<=.0165)s=1;}const k=2*s+m,g=new THREE.BoxGeometry(1,1,1,k,k,k),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2],v=[0,0,0],q=[0,0,0];
  const at=(c,l)=>{const i=Math.round((c+.5)*k),f=l-r;return i<=s?-l+r*i/s:i>=s+m?l-r*(k-i)/s:-f+2*f*(i-s)/m;};
  for(let i=0;i<p.count;i++){let L=0;for(let a=0;a<3;a++){const c=at(p.getComponent(i,a),H[a]),f=H[a]-r;v[a]=cl(c,-f,f);q[a]=c-v[a];L+=q[a]*q[a];}L=Math.sqrt(L)||1;for(let a=0;a<3;a++){n.setComponent(i,a,q[a]/L);p.setComponent(i,a,v[a]+q[a]/L*r);}
    if(b){const X=p.getX(i)/H[0],Z=p.getZ(i)/H[2];p.setY(i,p.getY(i)+Math.sign(p.getY(i))*b*(1-X*X)*(1-Z*Z));}}
  if(b)g.computeVertexNormals();return g;}
export const lathe=(L,n=24)=>new THREE.LatheGeometry(L.map(a=>new THREE.Vector2(...a)),n),cyl=(a,b,h,n=18)=>new THREE.CylinderGeometry(a,b,h,n),ball=(r,n=16)=>new THREE.SphereGeometry(r,n,n*.75|0);
const e3=new THREE.Euler(),q4=new THREE.Quaternion(),m4=new THREE.Matrix4(),one=new THREE.Vector3(1,1,1),v3=new THREE.Vector3(),col=new THREE.Color();
// collects pieces by material and joins them, so the whole room is a handful of things to draw. The picture on a piece runs along its longest side, like grain does; `world` lays it in the room instead (brick)
// `M` (a Matrix4) moves everything added after it, for a thing built upright and then tilted
export class Set_{constructor(){this.b=new Map();this.i=0;this.M=null;}
  add(mat,g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){g=g.index?g.toNonIndexed():g.clone();const u=mat.userData,p=g.attributes.position,n=p.count,uv=new Float32Array(n*2),C=new Float32Array(n*3);m4.compose(v3.set(x,y,z),q4.setFromEuler(e3.set(rx,ry,rz)),one);if(this.M)m4.premultiply(this.M);if(u.world)g.applyMatrix4(m4);
    g.computeBoundingBox();const S=g.boundingBox.getSize(v3).toArray(),L=u.world?1:S.indexOf(Math.max(...S)),s=u.size||1,o=u.world?0:(this.i++*.37)%1,P=p.array;
    for(let i=0;i<n;i+=3){const a=i*3,U=[0,1,2].map(k=>P[a+3+k]-P[a+k]),V=[0,1,2].map(k=>P[a+6+k]-P[a+k]),F=[Math.abs(U[1]*V[2]-U[2]*V[1]),Math.abs(U[2]*V[0]-U[0]*V[2]),Math.abs(U[0]*V[1]-U[1]*V[0])],D=F.indexOf(Math.max(...F));let A,B;if(D===L){A=(L+1)%3;B=(L+2)%3;}else{B=L;A=3-L-D;}for(let k=0;k<3;k++){uv[(i+k)*2]=P[a+k*3+A]/s+o;uv[(i+k)*2+1]=P[a+k*3+B]/s+o*.7;}}
    if(!u.world)g.applyMatrix4(m4);col.set(c??0xffffff);for(let i=0;i<n;i++){C[i*3]=col.r;C[i*3+1]=col.g;C[i*3+2]=col.b;}let k=this.b.get(mat);if(!k)this.b.set(mat,k={p:[],n:[],u:[],c:[]});k.p.push(g.attributes.position.array);k.n.push(g.attributes.normal.array);k.u.push(uv);k.c.push(C);return this;}
  build(to){for(const[mat,k]of this.b){const g=new THREE.BufferGeometry(),j=(L,n)=>{const o=new Float32Array(L.reduce((s,a)=>s+a.length,0));let i=0;for(const a of L){o.set(a,i);i+=a.length;}return new THREE.BufferAttribute(o,n);};g.setAttribute('position',j(k.p,3));g.setAttribute('normal',j(k.n,3));g.setAttribute('uv',j(k.u,2));g.setAttribute('color',j(k.c,3));to.add(new THREE.Mesh(g,mat));}}}

// fine grain seen edge-on can give one absurdly bright dot, and the glow turns that into a flash. No surface may be brighter than this
export const calm=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=min(max(outgoingLight,vec3(0.)),vec3(3.));\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>'calm';return m;};
// copies of one shape (or part of it: which face groups) joined into one thing to draw. L: [geometry, Matrix4]
export function fuse(L,mat,groups){const P=[],Q=[],U=[];for(const[g,m]of L){const G=g.toNonIndexed().applyMatrix4(m),R=groups?g.groups.filter((_,i)=>groups.includes(i)):[{start:0,count:G.attributes.position.count}];for(const{start:s,count:c}of R){P.push(...G.attributes.position.array.subarray(s*3,(s+c)*3));Q.push(...G.attributes.normal.array.subarray(s*3,(s+c)*3));U.push(...G.attributes.uv.array.subarray(s*2,(s+c)*2));}}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return new THREE.Mesh(o,mat);}
let MATS;export function roomMats(renderer,K){if(MATS)return MATS;const env=neonEnv(renderer),{tex,rnd}=K,T=new THREE.TextureLoader(),pic=(n,srgb)=>{const t=T.load(new URL(`./assets/tex/${n}.jpg`,import.meta.url).href);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;};
  const flat=t=>{const c=t.clone();c.colorSpace=THREE.NoColorSpace;c.needsUpdate=true;return c;},M=(o,size,world)=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,...o});m.userData={size,world};return calm(m);},still=(...L)=>{for(const m of L)m.userData.noShadow=true;};
  // grain, upright: long wandering lines, a few eyes
  const grain=tex(512,512,(x,w,h)=>{x.fillStyle='#d6cec6';x.fillRect(0,0,w,h);for(let i=0;i<420;i++){const X=rnd()*w,a=rnd()*.17,d=rnd()<.72;x.strokeStyle=d?`rgba(40,22,12,${a})`:`rgba(255,248,236,${a})`;x.lineWidth=.6+rnd()*2.2;const f=1+(rnd()*2|0),s=2+rnd()*7,q=rnd()*7;for(const o of[-w,0,w]){x.beginPath();for(let y=0;y<=h;y+=16)x.lineTo(X+o+Math.sin(y/h*2*N*f+q)*s,y);x.stroke();}}
    for(let i=0;i<5;i++){const X=60+rnd()*390,Y=60+rnd()*390;for(let r=1;r<8;r++){x.strokeStyle=`rgba(36,18,10,${.3-r*.03})`;x.lineWidth=1.4;x.beginPath();x.ellipse(X,Y,r*2.1,r*6.5,0,0,7);x.stroke();}}},true);
  const weave=tex(256,256,(x,w,h)=>{x.fillStyle='#cfcfcf';x.fillRect(0,0,w,h);for(let j=0;j<32;j++)for(let i=0;i<32;i++){const o=(i+j)%2,v=170+rnd()*60|0;x.fillStyle=`rgb(${v},${v},${v})`;o?x.fillRect(i*8,j*8+1,8,6):x.fillRect(i*8+1,j*8,6,8);x.fillStyle='rgba(0,0,0,.16)';o?x.fillRect(i*8,j*8+6,8,2):x.fillRect(i*8+6,j*8,2,8);}},true);
  // washed cotton: soft creases
  const linen=tex(512,512,(x,w,h)=>{x.fillStyle='#e6e6e6';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){const X=rnd()*w,Y=rnd()*h,a=rnd()*N,l=40+rnd()*130;for(const[o,c]of[[0,'rgba(0,0,0,.045)'],[3,'rgba(255,255,255,.3)']]){x.strokeStyle=c;x.lineWidth=2+rnd()*3;for(const ox of[-w,0,w])for(const oy of[-h,0,h]){x.beginPath();x.moveTo(X+ox+o,Y+oy+o);x.quadraticCurveTo(X+ox+Math.cos(a)*l*.5+rnd()*2,Y+oy+Math.sin(a)*l*.5+14,X+ox+Math.cos(a)*l,Y+oy+Math.sin(a)*l);x.stroke();}}}},true);
  const bark=tex(256,512,(x,w,h)=>{x.fillStyle='#241510';x.fillRect(0,0,w,h);for(let i=0;i<620;i++){x.fillStyle=rnd()<.5?`rgba(0,0,0,${rnd()*.6})`:`rgba(120,82,58,${rnd()*.4})`;x.fillRect(rnd()*w,rnd()*h,2+rnd()*5,12+rnd()*46);}},true),glowT=tex(256,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){let X=rnd()*w,Y=rnd()*h;x.strokeStyle=['#ff4a08','#ff7a18','#c02a04'][i%3];x.lineWidth=1+rnd()*3;x.beginPath();x.moveTo(X,Y);for(let k=0;k<5;k++)x.lineTo(X+=(rnd()-.5)*26,Y+=8+rnd()*22);x.stroke();}},true);
  const stoneN=pic('concrete_n');
  const spark=tex(512,512,(x,w,h)=>{x.fillStyle='#8f8f8f';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=rnd();x.fillStyle=v<.5?`rgba(0,0,0,${rnd()*.5})`:`rgba(255,255,255,${rnd()*.9})`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2);}},true);
  MATS={env,grain,linen,weave,
    lacquer:M({map:spark,roughness:.2,envMap:env,envMapIntensity:1.1},.4),chrome:M({roughness:.14,metalness:1,envMap:env,envMapIntensity:1.5}),
    wood:M({map:grain,bumpMap:flat(grain),bumpScale:.6,roughness:.42,envMap:env,envMapIntensity:.45},.9),
    wood1:calm(new THREE.MeshStandardMaterial({color:0x3a2418,map:grain,roughness:.4,envMap:env,envMapIntensity:.45})),
    paint:M({roughness:.86,envMap:env,envMapIntensity:.18},.9),
    cloth:M({map:weave,bumpMap:flat(weave),bumpScale:1.2,roughness:1},.16),
    cotton:M({map:linen,bumpMap:flat(linen),bumpScale:2,roughness:.95},1.1),
    bronze:M({roughness:.36,metalness:.55,envMap:env,envMapIntensity:1}),
    brass:M({roughness:.28,metalness:.95,envMap:env,envMapIntensity:1.3}),iron:M({roughness:.55,metalness:.7,envMap:env,envMapIntensity:.6}),
    glaze:M({roughness:.16,envMap:env,envMapIntensity:.8}),
    brick:M({map:pic('brick',true),normalMap:pic('brick_n'),roughness:.85},3,true),
    stone:M({map:pic('concrete',true),normalMap:stoneN,normalScale:new THREE.Vector2(.6,.6),roughness:.75,envMap:env,envMapIntensity:.25},1.2),
    log:M({map:bark,bumpMap:flat(bark),bumpScale:3,roughness:1,emissive:0xffffff,emissiveMap:glowT,emissiveIntensity:1.5},.42),bark:M({map:bark,bumpMap:flat(bark),bumpScale:3,roughness:1},.42),
    coal:new THREE.MeshBasicMaterial({vertexColors:true}),
    floor:calm(new THREE.MeshStandardMaterial({color:0xb49a90,map:pic('plank',true),normalMap:pic('plank_n'),normalScale:new THREE.Vector2(.5,.5),roughness:.4,envMap:env,envMapIntensity:.4}))};
  still(MATS.brass,MATS.chrome,MATS.paint,MATS.bronze,MATS.glaze,MATS.brick,MATS.coal);return MATS;}

// skirting, raised panels and a rail along a wall (run), a molding under the ceiling (crown). out: which way the room is
export function trims(mat,S,trim,panel,top,fine=2,up=3.2){
  // len along the wall, centre c; put(set, geometry(len,h,d), offset along, height, depth out)
  const run=(axis,at,a,b,out,set=S)=>{const put=(w,h,d,r,c,u,y,o,s=fine)=>axis==='x'?set.add(mat,rb(w,h,d,r,s),c,u,y,at+out*o):set.add(mat,rb(d,h,w,r,s),c,at+out*o,y,u),L=b-a,m=(a+b)/2,n=Math.max(1,Math.round(L/.78)),w=L/n;
    put(L,.17,.036,.012,trim,m,.085,.018);put(L,.03,.05,.012,trim,m,.018,.022);put(L,.055,.07,.02,trim,m,1.03,.035);put(L,.07,.026,.008,trim,m,.965,.013);put(L,.06,.022,.006,trim,m,.2,.011);
    for(let i=0;i<=n;i++)put(.075,.76,.022,.006,trim,cl(a+i*w,a+.0375,b-.0375),.585,.011);if(w>.3)for(let i=0;i<n;i++)put(w-.17,.62,.03,.02,panel,a+(i+.5)*w,.585,.004);};
  const crown=(axis,at,a,b,out,set=S)=>{const L=b-a,m=(a+b)/2;for(const[h,d,y]of[[.05,.13,up-.025],[.06,.085,up-.07],[.035,.04,up-.125]])axis==='x'?set.add(mat,rb(L,h,d,.015,fine),top,m,y,at+out*d/2):set.add(mat,rb(d,h,L,.015,fine),top,at+out*d/2,y,m);};
  return{run,crown};}
/* wallpaper over a dark band (the panels cover it): stripes with a printed leaf in every other one */
export const wallpaper=(K,P=['#33466c','#3a4f79','#2f4165','160,184,224','140,168,214','120,148,198'])=>new THREE.MeshStandardMaterial({roughness:.88,map:K.tex(1024,1365,(x,w,h)=>{x.fillStyle=P[0];x.fillRect(0,0,w,h);const n=8,s=w/n;for(let i=0;i<n;i++){const X=i*s;x.fillStyle=i%2?P[1]:P[2];x.fillRect(X,0,s,h);x.fillStyle=`rgba(${P[3]},.22)`;x.fillRect(X+3,0,1.5,h);x.fillRect(X+s-5,0,1.5,h);
    for(let Y=(i%2?0:85);Y<h;Y+=170){x.save();x.translate(X+s/2,Y);x.strokeStyle=x.fillStyle=i%2?`rgba(${P[4]},.30)`:`rgba(${P[5]},.24)`;x.lineWidth=2;x.beginPath();x.moveTo(0,-58);x.quadraticCurveTo(8,-22,26,0);x.quadraticCurveTo(8,22,0,58);x.quadraticCurveTo(-8,22,-26,0);x.quadraticCurveTo(-8,-22,0,-58);x.stroke();x.beginPath();x.moveTo(0,-30);x.lineTo(9,0);x.lineTo(0,30);x.lineTo(-9,0);x.fill();for(const m of[-1,1]){x.beginPath();x.arc(m*33,-12,8,0,5);x.stroke();x.beginPath();x.arc(m*33,12,8,1.3,6.2);x.stroke();x.beginPath();x.arc(0,m*68,4,0,7);x.fill();}x.restore();}}
  for(let i=0;i<2600;i++){x.fillStyle=`rgba(${K.rnd()<.5?'0,0,0':'255,255,255'},${K.rnd()*.045})`;x.fillRect(K.rnd()*w,K.rnd()*h,1,3+K.rnd()*9);}
  const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(4,6,16,.55)');q.addColorStop(.16,'rgba(4,6,16,.1)');q.addColorStop(.5,'rgba(4,6,16,0)');q.addColorStop(.68,'rgba(4,6,16,.28)');x.fillStyle=q;x.fillRect(0,0,w,h);},true)});

const FIRE_F=`varying vec2 vUv;uniform float uT,uS,uL;float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+3.)*.28+n(p*4.3+7.)*.17;}
void main(){vec2 u=vUv;float t=uT;float sw=(fbm(vec2(u.x*2.5+uS,u.y*1.6-t*1.1))-.5)*.34*u.y;float x=(u.x-.5+sw)*2.;
  float tongues=.52+.48*fbm(vec2(u.x*4.2+uS*3.,t*.75));float f=fbm(vec2(x*3.2+uS,u.y*2.6-t*2.3)),body=1.-smoothstep(0.,1.,u.y/tongues+pow(abs(x),2.4)*.9);
  float k=body*1.45-(1.-f)*(.35+u.y*.95);k=clamp(k,0.,1.);k*=smoothstep(1.,.7,abs(x))*smoothstep(0.,.05,u.y);
  vec3 c=mix(vec3(.55,.05,.0),vec3(1.,.33,.03),smoothstep(.0,.32,k));c=mix(c,vec3(1.,.74,.24),smoothstep(.3,.62,k));c=mix(c,vec3(1.,.93,.66),smoothstep(.66,1.,k));
  gl_FragColor=vec4(c*smoothstep(0.,.2,k)*.8*uL,1.);}`;

export function makeBedroom(renderer,g,K,{BED,FIRE,STAND,solid,front}){
  const R=roomMats(renderer,K),{wood,paint,cloth,cotton,brass,iron,glaze,brick,stone,log,coal}=R,{tex,word,mesh,flare,pool,lit,std,rnd}=K,S=new Set_(),F=new Set_();
  const OAK=0x8a5636,DARKW=0x5c3724,TRIM=0x33456a,BR=0xe0b060,IR=0x2a2c33;
  /* ---- walls: skirting, raised panels, a rail, a molding round the ceiling ---- */
  const{run,crown}=trims(paint,S,TRIM,0x2c3d60,0x46587c);
  run('z',0,-6,0,1);run('z',8,-6,0,-1);run('x',-6,0,4.32,1);run('x',0,0,2.86,-1,F);run('x',0,5.14,8,-1,F);crown('z',0,-6,0,1);crown('z',8,-6,0,-1);crown('x',-6,0,4.32,1);crown('x',-6,6.48,8,1);crown('x',0,0,8,-1,F);
  S.add(paint,lathe([[0,0],[.1,0],[.13,.012],[.2,.02],[.24,.045],[.26,.05]].reverse(),32),0x46587c,2.9,3.15,-2.6);

  /* ---- the bed ---- */
  const X=BED.x+1.05,Z=BED.z;for(const s of[-1,1]){const z=Z+s*.83;
    S.add(wood,rb(.1,1.28,.1,.02),DARKW,.13,.64,z).add(wood,lathe([[.0,.0],[.045,.0],[.05,.02],[.03,.035],[.03,.05],[.052,.085],[.045,.13],[.02,.155],[0,.16]],18),OAK,.13,1.28,z);
    S.add(wood,rb(.1,.82,.1,.02),DARKW,3.66,.41,z).add(wood,lathe([[.0,.0],[.045,.0],[.05,.02],[.03,.035],[.03,.05],[.052,.085],[.045,.13],[.02,.155],[0,.16]],18),OAK,3.66,.82,z);
    S.add(wood,rb(3.46,.2,.045,.012),OAK,1.9,.36,Z+s*.785);}
  const arch=(h,up,t)=>{const s=new THREE.Shape();s.moveTo(-.79,0);s.lineTo(.79,0);s.lineTo(.79,h);s.quadraticCurveTo(0,h+up*2,-.79,h);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:16}).translate(0,0,-t/2).rotateY(E);};
  S.add(wood,arch(.78,.11,.03),OAK,.13,.38,Z);for(const z of[-.5,0,.5])S.add(wood,rb(.03,z?.5:.58,.42,.014),DARKW,.158,.86+(z?0:.03),Z+z);S.add(wood,arch(.36,.06,.03),OAK,3.66,.3,Z);for(const z of[-.5,0,.5])S.add(wood,rb(.03,.24,.42,.014),DARKW,3.685,.5,Z+z);
  S.add(cotton,rb(3.4,.27,1.53,.09,4,5,.012),0xd3d9e8,1.92,.5,Z);
  // the other pillow, propped on the headboard
  S.add(cotton,rb(.62,.2,.74,.09,4,5,.05),0xb8c4de,.36,.9,Z-.3,0,0,-1.12);

  /* the blanket: quilted, with the sheet folded back over the top edge */
  const quilt=tex(1024,1024,(x,w,h)=>{x.fillStyle='#35578f';x.fillRect(0,0,w,h);const n=12,s=w/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=(i+j)%2;x.fillStyle=v?'#2f4f86':'#3b609b';x.fillRect(i*s,j*s,s,s);const q=x.createRadialGradient((i+.5)*s,(j+.5)*s,4,(i+.5)*s,(j+.5)*s,s*.7);q.addColorStop(0,'rgba(190,214,255,.20)');q.addColorStop(.6,'rgba(120,150,210,.04)');q.addColorStop(1,'rgba(4,10,30,.42)');x.fillStyle=q;x.fillRect(i*s,j*s,s,s);}
      x.strokeStyle='rgba(196,212,242,.32)';x.lineWidth=2;x.setLineDash([9,7]);for(let i=0;i<=n;i++){x.beginPath();x.moveTo(i*s,0);x.lineTo(i*s,h);x.moveTo(0,i*s);x.lineTo(w,i*s);x.stroke();}x.setLineDash([]);for(let i=0;i<7000;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,20':'220,230,255'},${rnd()*.07})`;x.fillRect(rnd()*w,rnd()*h,3,1);}
      const c=x.createLinearGradient(0,0,104,0);c.addColorStop(0,'#c9d2e6');c.addColorStop(.5,'#e4e9f4');c.addColorStop(.9,'#b4c0da');c.addColorStop(1,'#5d6d92');x.fillStyle=c;x.fillRect(0,0,104,h);x.fillStyle='#7f95c4';x.fillRect(74,0,3,h);x.fillRect(82,0,2,h);}),
    qb=tex(512,512,(x,w,h)=>{const n=12,s=w/n;x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=x.createRadialGradient((i+.5)*s,(j+.5)*s,1,(i+.5)*s,(j+.5)*s,s*.68);q.addColorStop(0,'#fff');q.addColorStop(.6,'#c4c4c4');q.addColorStop(1,'#000');x.fillStyle=q;x.fillRect(i*s,j*s,s,s);}x.fillStyle='#fff';x.fillRect(0,0,50,h);});qb.colorSpace=THREE.NoColorSpace;
  const q=new THREE.PlaneGeometry(2.6,2.1,72,52).rotateX(-E),p=q.attributes.position,X0=p.array.slice();let was=-1;
  // off: 0 over him up to the chest, 1 thrown back in a heap at the foot of the bed
  const spread=off=>{if(off===was)return;was=off;for(let i=0;i<p.count;i++){const u=(X0[i*3]+1.3)/2.6,z=X0[i*3+2],x=-1.18+2.62*(off*.5+u*(1-off*.5)),b=x-.13,o=Math.max(0,Math.abs(z)-.72),sg=Math.sign(z)||1,him=Math.exp(-z*z*4.2)*(.46-.1*ease((b+.2)/.9)+.07*Math.exp(-((b-.72)**2)*30))*(x<-.9?ease((x+1.25)/.35)*.35+.65:1),end=Math.max(0,x-1.2);
      const pull=.018*Math.sin(x*7+z*9)*Math.exp(-z*z*2)+.012*Math.sin(z*11+x*4)+.010*Math.sin(x*13-z*6);
      p.setXYZ(i,x-end*.6,him*(1-off)+off*(.07+.2*Math.exp(-((u-.12)**2)*60)+.09*Math.exp(-((u-.42)**2)*90)+.05*Math.sin(u*17+z*3)+.03*Math.sin(z*13+u*5))*(o?Math.exp(-o*4):1)-o*1.55-end*.9+pull+(u<.04?.012:0),z-sg*o+sg*(.15*(1-Math.exp(-o*22))+.02*Math.min(1,o*6)*Math.sin(x*12+sg)));}p.needsUpdate=true;q.computeVertexNormals();};
  const bl=mesh(q,calm(new THREE.MeshStandardMaterial({map:quilt,bumpMap:qb,bumpScale:5,roughness:.96,side:THREE.DoubleSide})),BED.x+1.42,.695,Z,g);bl.frustumCulled=false;bl.name='blanket';spread(0);
  solid(0,3.7,Z-.86,Z+.86,.72,0);

  /* ---- the nightstand ---- */
  {const x=STAND.x,z=STAND.z;S.add(wood,rb(.76,.05,.7,.02,3),DARKW,x,.755,z).add(wood,rb(.68,.54,.6,.018),OAK,x,.46,z).add(wood,rb(.72,.05,.64,.016),DARKW,x,.2,z);for(const a of[-1,1])for(const b of[-1,1])S.add(wood,cyl(.032,.02,.19,12),DARKW,x+a*.3,.095,z+b*.25);
    for(const y of[.6,.35]){S.add(wood,rb(.6,.215,.024,.01),DARKW,x,y,z+.305).add(wood,rb(.54,.16,.02,.012),OAK,x,y,z+.317);for(const s of[-1,1])S.add(brass,ball(.017,12),BR,x+s*.13,y,z+.352).add(brass,cyl(.022,.022,.006,14),BR,x+s*.13,y,z+.33,E);}
    solid(x-.42,x+.43,z-.36,z+.38,.8,0);
    // a glass of water, a book he is not reading
    S.add(cloth,rb(.2,.035,.15,.008),0x7a2c30,x+.22,.80,z-.2,0,.35).add(paint,rb(.19,.026,.14,.004),0xe6dfca,x+.224,.80,z-.196,0,.35).add(cloth,rb(.18,.03,.135,.008),0x2c5a50,x+.21,.832,z-.21,0,.1);
    const gl=new THREE.MeshStandardMaterial({color:0xcfe4ff,transparent:true,opacity:.26,roughness:.05,envMap:R.env,envMapIntensity:1.6,side:THREE.DoubleSide,depthWrite:false});mesh(lathe([[0,.004],[.03,.004],[.037,.11]],22),gl,x-.26,.78,z-.2,g);mesh(cyl(.034,.03,.07,20),gl,x-.26,.822,z-.2,g);}

  /* ---- the fireplace ---- */
  const X_=FIRE.x,bk=0x9a8880,box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  S.add(brick,box(.5,1.3,.62),bk,X_-.8,.65,-5.7).add(brick,box(.5,1.3,.62),bk,X_+.8,.65,-5.7).add(brick,box(2.1,1.9,.56),bk,X_,2.25,-5.73).add(brick,box(1.12,1.3,.04),0x3a2c28,X_,.65,-5.96);for(const s of[-1,1])S.add(brick,box(.02,1.3,.5),0x4a3832,X_+s*.555,.65,-5.72);
  // stone lintel with a keystone, stone feet, a hearth of three slabs
  for(const[x,w,r]of[[-.4,.36,-.05],[.4,.36,.05]])S.add(stone,rb(w+.02,.2,.12,.02),0xb8b4ae,X_+x,1.17,-5.38);S.add(stone,rb(.24,.27,.16,.025),0xd0cbc2,X_,1.18,-5.37);for(const s of[-1,1])S.add(stone,rb(.56,.16,.1,.02),0xa8a49e,X_+s*.8,.17,-5.38);for(const i of[-1,0,1])S.add(stone,rb(.74,.1,.52,.02),i?0x9a9aa2:0xa6a4a4,X_+i*.745,.05,-5.2+(i?0:.005));S.add(stone,rb(1.1,.03,.6,.01),0x2c2624,X_,.03,-5.68);
  S.add(wood,rb(2.56,.07,.52,.025,3),DARKW,X_,1.39,-5.46).add(wood,rb(2.44,.05,.42,.02),OAK,X_,1.335,-5.49).add(wood,rb(2.3,.05,.34,.015),DARKW,X_,1.29,-5.53);for(const s of[-1,1])S.add(wood,rb(.13,.22,.17,.035,3),OAK,X_+s*.98,1.18,-5.33).add(wood,rb(.09,.1,.1,.03,3),DARKW,X_+s*.98,1.03,-5.35);
  // the grate, the logs in it, the coals under them
  for(let i=0;i<7;i++)S.add(iron,rb(.016,.016,.42,.004,1),IR,X_-.33+i*.11,.13,-5.66);for(const s of[-1,1])S.add(iron,cyl(.014,.016,.42,8),IR,X_+s*.4,.27,-5.43).add(iron,ball(.032,12),0x3a3c44,X_+s*.4,.49,-5.43).add(iron,rb(.02,.1,.02,.004,1),IR,X_+s*.4,.08,-5.84);S.add(iron,rb(.82,.018,.018,.004,1),IR,X_,.2,-5.43).add(iron,rb(.82,.018,.018,.004,1),IR,X_,.13,-5.43);
  for(const[a,y,z,r,l,t]of[[.08,.21,-5.76,.075,.8,0],[-.1,.205,-5.57,.07,.76,0],[.02,.31,-5.67,.062,.7,.05],[.62,.4,-5.69,.045,.5,.16]]){S.add(log,cyl(r,r*1.06,l,14),0xffffff,X_+(t>.1?.05:0),y,z,0,a,E+t);for(const s of[-1,1])S.add(cotton,cyl(r*.96,r*.96,.006,14),0x6a4a34,X_+(t>.1?.05:0)+s*(l/2+.002)*Math.cos(a)*Math.cos(t),y+s*l/2*Math.sin(t),z-s*(l/2+.002)*Math.sin(a),0,a,E+t);}
  const ico=new THREE.IcosahedronGeometry(1,0);for(let i=0;i<46;i++){const r=.018+rnd()*.026;S.add(coal,ico.clone().scale(r,r*.8,r),[0xff5a10,0xff8a20,0x9a2404,0x3a1008,0xffb040][i%5],X_-.36+rnd()*.72,.06+rnd()*.05,-5.86+rnd()*.42,rnd()*6,rnd()*6);}
  const flames=[[1.02,1.0,-5.8,0,1],[.86,.82,-5.6,2.7,.85],[.6,.52,-5.47,5.1,.7]].map(([w,h,z,s,l])=>{const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uS:{value:s},uL:{value:l}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FIRE_F,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const o=mesh(new THREE.PlaneGeometry(w,h),m,X_,.12+h/2,z,g);o.renderOrder=3;return{m,l};});
  const aura=flare(0xff6a20,2.6,X_,.55,-5.45,g,.2),hearth=pool(0xff7a30,4.4,3.4,X_,.03,-4.3,g,.35);
  solid(X_-1.1,X_+1.1,-6,-5.35,3,0);solid(X_-1.1,X_+1.1,-5.35,-4.95,.1,0);
  // on the mantel: a cactus, a clock that is right twice a day, candles, a photo
  S.add(glaze,lathe([[0,0],[.07,0],[.085,.02],[.1,.13],[.108,.14],[.1,.15],[.09,.14],[0,.135]],24),0xb4552e,X_+.82,1.425,-5.46);S.add(cloth,new THREE.CapsuleGeometry(.05,.14,6,14),0x4c7a44,X_+.82,1.66,-5.46);for(const s of[-1,1])S.add(cloth,new THREE.CapsuleGeometry(.024,.05,5,10),0x568650,X_+.82+s*.075,1.67+s*.02,-5.46,0,0,-s*.35);
  for(const[x,h]of[[-1.02,.2],[-.9,.13]]){S.add(brass,lathe([[0,0],[.05,0],[.052,.012],[.016,.022],[.013,.07],[.03,.085],[.028,.1],[0,.1]],18),BR,X_+x,1.425,-5.44).add(cotton,cyl(.016,.017,h,12),0xe9dfc4,X_+x,1.52+h/2,-5.44);}
  S.add(wood,rb(.24,.3,.12,.05,4),DARKW,X_+.16,1.575,-5.5).add(brass,cyl(.088,.088,.014,28),BR,X_+.16,1.6,-5.438,E);{const t=tex(128,128,x=>{x.fillStyle='#efe6d0';x.beginPath();x.arc(64,64,62,0,7);x.fill();x.strokeStyle='#2a2018';for(let i=0;i<12;i++){x.lineWidth=i%3?2:5;x.beginPath();x.moveTo(64+48*Math.sin(i*N/6),64-48*Math.cos(i*N/6));x.lineTo(64+57*Math.sin(i*N/6),64-57*Math.cos(i*N/6));x.stroke();}x.lineWidth=5;x.beginPath();x.moveTo(64,64);x.lineTo(38,64);x.stroke();x.lineWidth=3;x.beginPath();x.moveTo(64,64);x.lineTo(64,20);x.stroke();});mesh(new THREE.CircleGeometry(.078,28),std(0x8a8a8a,{map:t,roughness:.3}),X_+.16,1.6,-5.43,g);}
  S.add(wood,rb(.34,.27,.025,.01),0x3a2820,X_-.42,1.55,-5.56,-.14);mesh(new THREE.PlaneGeometry(.28,.21),std(0xffffff,{roughness:.25,map:tex(256,192,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#f0a868');q.addColorStop(1,'#7a5a78');x.fillStyle=q;x.fillRect(0,0,w,h);x.fillStyle='#2a2438';x.fillRect(0,142,w,50);for(const[X,H]of[[92,92],[160,74]]){x.beginPath();x.moveTo(X-22,192);x.quadraticCurveTo(X-24,192-H*.6,X,192-H*.62);x.quadraticCurveTo(X+24,192-H*.6,X+22,192);x.fill();x.beginPath();x.arc(X,192-H*.82,17,0,7);x.fill();for(const s of[-1,1]){x.beginPath();x.moveTo(X+s*4,192-H*.95);x.lineTo(X+s*16,192-H*1.22);x.lineTo(X+s*17,192-H*.86);x.fill();}}})}),X_-.42,1.552,-5.545,g).rotation.x=-.14;
  // poker and shovel on their stand; the basket the logs come from
  {const x=X_+1.27,z=-5.55;S.add(iron,cyl(.1,.11,.025,20),IR,x,.013,z).add(iron,cyl(.011,.011,.74,8),IR,x,.38,z).add(brass,ball(.026,12),BR,x,.77,z).add(iron,rb(.2,.014,.014,.004,1),IR,x,.66,z);for(const s of[-1,1])S.add(iron,cyl(.008,.008,.56,8),IR,x+s*.09,.4,z).add(brass,cyl(.014,.011,.1,10),BR,x+s*.09,.71,z);S.add(iron,rb(.085,.13,.012,.004,1),IR,x+.09,.12,z);
    const bx=X_-1.36,bz=-5.52;S.add(cloth,lathe([[0,.01],[.17,.01],[.2,.12],[.215,.26],[.225,.27],[.215,.28],[.2,.26],[.17,.05]],22),0x9a7044,bx,0,bz);for(const[a,b,r]of[[-.07,.04,.055],[.07,.02,.06],[0,-.07,.05]])S.add(R.bark,cyl(r,r,.44,12),0xffffff,bx+a,.3,bz+b,.14*(a?1:-1),0,.18*Math.sign(a)).add(cotton,cyl(r*.94,r*.94,.006,12),0xb88a5c,bx+a-.18*Math.sign(a)*.22,.518,bz+b+.03*(a?1:-1),.14*(a?1:-1),0,.18*Math.sign(a));}

  /* ---- his chair, by the fire ---- */
  {const a=new Set_(),A=0x9c4a38,G=new THREE.Group();G.position.set(6.92,0,-3.55);G.rotation.y=-2.35;g.add(G);a.add(cloth,rb(.9,.2,.82,.05,3),0x7c382c,0,.27,0).add(cloth,rb(.62,.17,.66,.07,4,5,.03),A,0,.44,.05).add(cloth,rb(.8,.72,.19,.08,4,5),A,0,.74,-.34,-.16).add(cloth,rb(.56,.46,.14,.06,4,5),0xae5a44,0,.74,-.23,-.18);
    for(const s of[-1,1]){a.add(cloth,rb(.17,.4,.8,.06,3),0x8c4030,s*.41,.44,.0).add(cloth,cyl(.095,.095,.8,18),A,s*.41,.63,0,E);for(const z of[-.32,.34])a.add(wood,cyl(.03,.018,.18,10),DARKW,s*.36,.09,z);for(const y of[.36,.46,.56])a.add(brass,ball(.009,8),BR,s*.41,y,.403);}
    a.add(cloth,rb(.36,.32,.12,.05,4,5,.0),0x3c5686,.12,.68,-.08,-.3,.12,.1);a.build(G);solid(6.48,7.36,-3.98,-3.12,.9,0);}
  // the rug
  {const n=1024,t=tex(n,n,x=>{x.clearRect(0,0,n,n);x.translate(512,512);for(let i=0;i<460;i++){const a=i/460*2*N;x.strokeStyle=i%3?'#cdb88c':'#a8946c';x.lineWidth=3;x.beginPath();x.moveTo(468*Math.cos(a),468*Math.sin(a));x.lineTo((500+rnd()*10)*Math.cos(a+(rnd()-.5)*.02),(500+rnd()*10)*Math.sin(a+(rnd()-.5)*.02));x.stroke();}
      for(const[r,c]of[[474,'#5c2c38'],[436,'#c4b080'],[424,'#33466a'],[338,'#c4b080'],[328,'#5c2c38'],[214,'#c4b080'],[204,'#33466a'],[92,'#c4b080'],[84,'#5c2c38']]){x.fillStyle=c;x.beginPath();x.arc(0,0,r,0,7);x.fill();}
      const ring=(k,r,f)=>{for(let i=0;i<k;i++){x.save();x.rotate(i/k*2*N);x.translate(0,-r);f(i);x.restore();}},dia=(a,b,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,-b);x.lineTo(a,0);x.lineTo(0,b);x.lineTo(-a,0);x.fill();};
      ring(40,455,i=>dia(12,9,i%2?'#c4b080':'#8a4a50'));ring(20,381,i=>{dia(32,34,'#c4b080');dia(24,26,'#7a3440');dia(10,11,'#e0d0a4');});ring(20,381,i=>{x.rotate(N/20);});ring(28,271,i=>{x.fillStyle=i%2?'#c4b080':'#4a6090';x.beginPath();x.ellipse(0,0,9,36,0,0,7);x.fill();});ring(12,150,i=>{dia(20,40,'#c4b080');dia(12,28,'#5c2c38');});ring(8,42,()=>{x.fillStyle='#c4b080';x.beginPath();x.ellipse(0,0,8,26,0,0,7);x.fill();});
      x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';for(let y=0;y<n;y+=4){x.fillStyle=`rgba(0,0,0,${.1+rnd()*.1})`;x.fillRect(0,y,n,1.6);}for(let i=0;i<16000;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,240,210'},${rnd()*.14})`;x.fillRect(rnd()*n,rnd()*n,1.6,4);}});
    const m=calm(new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:2,roughness:1,alphaTest:.4}));mesh(new THREE.PlaneGeometry(2.9,2.9).rotateX(-E),m,X_,.017,-3.2,g);}

  /* ---- the kitchen wall. Ryker is on the other side of it: whatever is loose jumps when he plays (knock) ---- */
  let tiles;const L=[],loose=(x,y,z,f)=>{const o=new THREE.Group(),i=new THREE.Group(),q=new Set_();o.position.set(x,y,z);i.position.set(-x,-y,-z);f(q);q.build(i);o.add(i);g.add(o);L.push({o,y});return i;};
  {const c=0x4c5c7c,d=0x5a6c90;S.add(paint,rb(.62,.8,2.6,.012),0x2e3a54,7.67,.5,-1.6).add(paint,rb(.54,.1,2.56,.01),0x181c28,7.7,.05,-1.6).add(stone,rb(.72,.05,2.72,.016,3),0xb9b4ae,7.63,.925,-1.6);
    for(let i=0;i<4;i++){const z=-2.575+i*.65;S.add(paint,rb(.022,.5,.6,.008),c,7.352,.38,z).add(paint,rb(.02,.36,.46,.014),d,7.344,.38,z).add(paint,rb(.022,.14,.6,.008),c,7.352,.755,z).add(brass,rb(.02,.02,.16,.008),BR,7.322,.755,z).add(brass,rb(.02,.12,.02,.008),BR,7.322,.52,z+(i%2?-.24:.24));
      loose(7.473,2.1,-2.5+i*.6+(i%2?.285:-.285),q=>q.add(paint,rb(.022,.62,.57,.008),c,7.462,2.1,-2.5+i*.6).add(paint,rb(.02,.46,.42,.014),d,7.454,2.1,-2.5+i*.6).add(brass,rb(.02,.1,.02,.008),BR,7.434,1.88,-2.5+i*.6+(i%2?-.22:.22)));}
    S.add(paint,rb(.5,.7,2.4,.012),0x2e3a54,7.72,2.1,-1.6).add(paint,rb(.56,.05,2.5,.015),c,7.7,2.475,-1.6);
    tiles=mesh(new THREE.PlaneGeometry(2.7,.8),std(0xffffff,{roughness:.2,envMap:R.env,envMapIntensity:.5,map:tex(1024,304,(x,w,h)=>{x.fillStyle='#8f9ab0';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=-1;i<14;i++){const v=rnd()*14|0;x.fillStyle=`rgb(${196+v},${204+v},${220+v})`;x.fillRect(i*76+(j%2)*38+2,j*76+2,72,72);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(i*76+(j%2)*38+4,j*76+4,66,4);x.fillStyle='rgba(20,30,60,.18)';x.fillRect(i*76+(j%2)*38+4,j*76+66,66,6);}})}),7.985,1.35,-1.6,g);tiles.rotation.y=-E;
    // sink and tap, two rings to cook on, a kettle, a mug, the letters he does not answer
    S.add(iron,rb(.44,.012,.62,.005,1),0xaab2be,7.62,.952,-.95).add(iron,rb(.36,.01,.52,.004,1),0x14161c,7.62,.957,-.95).add(iron,cyl(.016,.02,.24,12),0xc8d0da,7.86,1.07,-.95).add(iron,new THREE.TorusGeometry(.075,.013,10,18,N),0xc8d0da,7.785,1.19,-.95).add(iron,cyl(.013,.013,.05,10),0xc8d0da,7.71,1.168,-.95);
    S.add(glaze,rb(.5,.014,.6,.006,1),0x0c0d11,7.62,.954,-1.9);for(const z of[-2.05,-1.75])S.add(iron,new THREE.TorusGeometry(.09,.006,8,28),0x54585f,7.62,.963,z,E).add(iron,new THREE.TorusGeometry(.05,.005,8,24),0x54585f,7.62,.963,z,E);
    loose(7.62,.965,-2.05,q=>q.add(glaze,lathe([[0,0],[.095,0],[.108,.02],[.1,.1],[.062,.15],[.05,.155],[0,.16]],26),0xb5402e,7.62,.965,-2.05).add(iron,ball(.014,10),0x15161a,7.62,1.135,-2.05).add(iron,new THREE.TorusGeometry(.07,.009,8,18,N),0x15161a,7.62,1.09,-2.05,0,E).add(glaze,cyl(.012,.02,.1,10),0xb5402e,7.62,1.06,-1.93,1));
    loose(7.5,.95,-1.42,q=>q.add(glaze,lathe([[0,0],[.036,0],[.04,.01],[.04,.09],[.035,.09],[.034,.012],[0,.012]],20),0xe8e2d4,7.5,.95,-1.42).add(glaze,new THREE.TorusGeometry(.024,.006,8,14),0xe8e2d4,7.5,.995,-1.375,0,E));
    for(let i=0;i<5;i++)S.add(cotton,rb(.24,.004,.15,.0015,1),i%2?0xe8e2d2:0xcfc8b8,7.5+((i*7)%5)*.05-.1,.953+i*.0045,-2.72+((i*3)%4)*.04,0,i*.7);solid(7.2,8,-3,-.2,.96,0);}
  // the front door: panels, a proper knob, a chain, a spyhole
  for(const[x,y,w,h]of[[-.21,1.6,.32,.72],[.21,1.6,.32,.72],[-.21,.55,.32,.62],[.21,.55,.32,.62]])S.add(wood,rb(w,h,.03,.014),0x6a4030,7.35+x,y,-5.925);S.add(brass,cyl(.034,.034,.012,20),BR,7.73,1.02,-5.915,E).add(brass,ball(.032,16),BR,7.73,1.02,-5.87).add(brass,cyl(.012,.012,.02,12),BR,7.35,1.62,-5.905,E).add(brass,rb(.12,.022,.014,.005),BR,7.75,1.3,-5.905);
  // his good suit on its hook
  {const s=new THREE.Shape();s.moveTo(-.05,.4);s.quadraticCurveTo(-.2,.37,-.25,.31);s.lineTo(-.24,-.36);s.quadraticCurveTo(0,-.4,.24,-.36);s.lineTo(.25,.31);s.quadraticCurveTo(.2,.37,.05,.4);s.closePath();const x=6.56,y=1.52;S.add(cloth,new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:4}),0x23273a,x,y,-5.95);
    for(const m of[-1,1]){S.add(cloth,new THREE.CapsuleGeometry(.055,.54,5,12),0x202436,x+m*.275,y-.03,-5.9,0,0,m*.07);const l=new THREE.Shape();l.moveTo(m*.02,.4);l.lineTo(m*.1,.32);l.lineTo(m*.13,.16);l.lineTo(m*.015,-.08);l.closePath();S.add(cloth,new THREE.ExtrudeGeometry(l,{depth:.008,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1}),0x343a54,x,y,-5.868);}
    const w=new THREE.Shape();w.moveTo(-.05,.41);w.lineTo(.05,.41);w.lineTo(.012,-.02);w.lineTo(-.012,-.02);w.closePath();S.add(cotton,new THREE.ExtrudeGeometry(w,{depth:.004,bevelEnabled:false}),0xeceef4,x,y,-5.866);for(const m of[-1,1])S.add(cloth,rb(.055,.045,.02,.01),0xa02a30,x+m*.032,y+.34,-5.852,0,0,m*.25);S.add(cloth,ball(.013,10),0xa02a30,x,y+.34,-5.845);for(const Y of[-.14,-.24])S.add(brass,ball(.01,8),0x6a6e7c,x,y+Y,-5.862);
    S.add(brass,cyl(.022,.022,.02,14),BR,x,2.02,-5.98,E).add(brass,new THREE.TorusGeometry(.024,.005,8,14,N*1.3),BR,x,1.985,-5.95,0,0,2.6);}
  // slippers, and the lamp over the middle of the room
  for(const[x,z,r]of[[1.7,-3.62,.3],[1.95,-3.55,.1]])S.add(cloth,rb(.1,.022,.27,.01,3,3),0x5a2628,x,.013,z,0,r).add(cloth,new THREE.SphereGeometry(1,16,8,0,2*N,0,E).scale(.052,.062,.085),0x8c3c3e,x+.075*Math.sin(r),.02,z+.075*Math.cos(r),0,r);
  const hang=loose(2.9,3.18,-2.6,q=>q.add(iron,cyl(.008,.008,.6,8),IR,2.9,2.88,-2.6).add(brass,cyl(.04,.05,.05,18),BR,2.9,2.6,-2.6));const sh=mesh(lathe([[.075,.13],[.13,.09],[.25,-.02],[.31,-.12],[.318,-.125]],36),new THREE.MeshStandardMaterial({color:0xd8ae6c,roughness:.7,side:THREE.DoubleSide,emissive:0xff9a40,emissiveIntensity:.12,map:R.linen}),2.9,2.48,-2.6,hang);sh.name='shade';mesh(ball(.06),lit(0xffdca0,2.2),2.9,2.46,-2.6,hang);flare(0xffc070,.55,2.9,2.44,-2.6,hang,.35);

  const inF=new THREE.Group();g.add(inF);S.build(g);F.build(inF);
  // h: how hard the drum has just hit; k: how much is moving at all
  const knock=(t,h,k)=>{for(const[i,{o,y}]of L.entries()){const w=Math.sin(t*71+i*2.1);if(i<4)o.rotation.y=(i%2?1:-1)*k*h*(.17+.06*w);else if(i<6){o.position.y=y+k*h*(.028+.012*w);o.rotation.set(.12*k*h*w,0,.09*k*h*Math.cos(t*63+i));}else o.rotation.set(.045*k*Math.sin(t*2.5),0,.03*k*Math.sin(t*2.1+1));}};
  return{spread,knock,tiles,front(v){inF.visible=v;},update(t,k){for(const f of flames){f.m.uniforms.uT.value=t;f.m.uniforms.uL.value=f.l*k;}log.emissiveIntensity=(1.3+.35*Math.sin(t*3.1)+.2*Math.sin(t*7.7))*k;coal.color.setScalar((1.25+.25*Math.sin(t*2.3)+.12*Math.sin(t*9.1))*Math.max(.25,k));aura.material.opacity=(.17+.03*Math.sin(t*11)+.02*Math.sin(t*17))*k;hearth.material.opacity=(.3+.05*Math.sin(t*11)+.03*Math.sin(t*17))*k;}};
}
