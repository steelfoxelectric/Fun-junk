// Puts Volt together from volt-model.js: skin, painted face, jacket print and visor. Returns a group with the parts that move.
import * as THREE from 'three';
import {SCALE,PARTS,DECALS} from './volt-model.js';
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
// Corners that meet gently share a normal and shade (fur, leather); sharp ones stay crisp (buckles).
function solid({n,p,c,m}){const q=new Int16Array(bytes(p).buffer),col=bytes(c),mat=bytes(m),P=new Float32Array(n*9),C=new Float32Array(n*9),M=new Float32Array(n*9),A=new Float32Array(n*3),F=new Float32Array(n*3),L=new Float32Array(n),at=new Map(),k=new THREE.Color();
  for(let i=0;i<q.length;i++)P[i]=q[i]/SCALE;
  for(let i=0;i<n;i++){const o=i*9,ax=P[o+3]-P[o],ay=P[o+4]-P[o+1],az=P[o+5]-P[o+2],bx=P[o+6]-P[o],by=P[o+7]-P[o+1],bz=P[o+8]-P[o+2];F[i*3]=ay*bz-az*by;F[i*3+1]=az*bx-ax*bz;F[i*3+2]=ax*by-ay*bx;L[i]=Math.hypot(F[i*3],F[i*3+1],F[i*3+2])||1e-12;
    for(let j=0;j<3;j++){const w=o+j*3,h=(q[w]+32768)*4294967296+(q[w+1]+32768)*65536+q[w+2]+32768,l=at.get(h);if(l)l.push(i);else at.set(h,[i]);}}
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){const w=i*9+j*3;let x=0,y=0,z=0,r=0,g=0,b=0,t=0;
    for(const o of at.get((q[w]+32768)*4294967296+(q[w+1]+32768)*65536+q[w+2]+32768)){if((F[i*3]*F[o*3]+F[i*3+1]*F[o*3+1]+F[i*3+2]*F[o*3+2])/(L[i]*L[o])<.5)continue;x+=F[o*3];y+=F[o*3+1];z+=F[o*3+2];if(mat[o]===mat[i]){r+=col[o*3];g+=col[o*3+1];b+=col[o*3+2];t++;}}
    const l=Math.hypot(x,y,z)||1;M[w]=x/l;M[w+1]=y/l;M[w+2]=z/l;k.setRGB(r/t/255,g/t/255,b/t/255,THREE.SRGBColorSpace);C[w]=k.r;C[w+1]=k.g;C[w+2]=k.b;A[i*3+j]=mat[i];}
  const g=new THREE.BufferGeometry();for(const[t,a,s]of[['position',P,3],['color',C,3],['normal',M,3],['aMat',A,1]])g.setAttribute(t,new THREE.BufferAttribute(a,s));return g;}
function plain(p){const q=new Int16Array(bytes(p).buffer);if(!q.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(q,v=>v/SCALE),3));g.computeVertexNormals();return g;}
function skin(rim){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.uRim=rim;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aMat;varying float vM;varying vec3 vO;').replace('#include <begin_vertex>','vM=aMat;vO=position;\n#include <begin_vertex>');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      uniform float uRim;varying float vM;varying vec3 vO;
      float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
      float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      float near=smoothstep(11.,3.,length(vViewPosition));vec3 fp=vO+.02*vec3(n3(vO*22.),n3(vO*22.+7.),n3(vO*22.+13.));
      float hair=n3(fp*vec3(230.,42.,170.))*.6+n3(fp*vec3(420.,75.,320.))*.4,clump=n3(fp*vec3(40.,13.,34.)),grain=n3(vO*300.),crease=n3(vO*vec3(26.,44.,26.));
      if(vM<.5)diffuseColor.rgb*=(1.+(hair-.5)*1.15*near)*(.78+.44*clump);
      else if(vM<2.5)diffuseColor.rgb*=(1.+(grain-.5)*.5*near)*(.72+.56*crease);`)
    .replace('#include <opaque_fragment>',`vec3 V_=normalize(vViewPosition);float nv=abs(dot(V_,normal)),rim=pow(max(1.-nv,0.),2.4);vec3 rf=reflect(-V_,normal);
      outgoingLight+=diffuseColor.rgb*(.3+.3*max(normal.y,0.));
      // wet alley neon caught by the leather, suit and metal
      float gl=vM<.5?0.:vM<1.5?.05:vM<2.5?.15:vM<3.5?.34:1.;float tight=vM<2.5?1.4+crease*.5:3.;
      vec3 env=vec3(.16,.42,.85)*pow(max(dot(rf,normalize(vec3(-.75,.35,.45))),0.),5.*tight)*1.5+vec3(.75,.2,.55)*pow(max(dot(rf,normalize(vec3(.85,.15,.35))),0.),6.*tight)*.8+vec3(.55,.68,.85)*pow(max(dot(rf,normalize(vec3(.15,.9,.4))),0.),9.*tight)*1.2;
      outgoingLight+=env*gl*(.55+.45*uRim);
      outgoingLight+=rim*(normal.x>0.?vec3(.45,.12,.42):vec3(.08,.42,.9))*(vM<.5?.4+diffuseColor.rgb:vec3(.34))*uRim;
      #include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'volt';return m;}
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
function face(g){const X=x=>512+x*4571,Y=y=>(.1-y)*4571;
  for(const s of[-1,1]){g.save();g.translate(X(s*.051),Y(.0275));g.scale(s*1.14,1.2);g.rotate(-.2); // draws her outer corner to the right, tilted up
    const eye=()=>{g.beginPath();g.moveTo(-108,30);g.bezierCurveTo(-66,-24,18,-52,112,-34);g.bezierCurveTo(92,20,36,52,-24,50);g.bezierCurveTo(-60,48,-86,42,-108,30);g.closePath();};
    let r=g.createRadialGradient(0,0,40,0,0,185);r.addColorStop(0,'rgba(20,22,30,.85)');r.addColorStop(1,'rgba(20,22,30,0)');g.fillStyle=r;g.scale(1,.62);g.beginPath();g.arc(0,0,185,0,7);g.fill();g.scale(1,1/.62);
    eye();r=g.createLinearGradient(0,-50,0,50);r.addColorStop(0,'#7d93a8');r.addColorStop(.6,'#dfeaf2');g.fillStyle=r;g.fill();g.save();eye();g.clip();
    r=g.createRadialGradient(4,6,4,4,0,52);r.addColorStop(0,'#c9f3ff');r.addColorStop(.35,'#4cc4ff');r.addColorStop(.8,'#1478d8');r.addColorStop(1,'#082c5c');g.fillStyle=r;g.beginPath();g.arc(4,0,52,0,7);g.fill();
    g.strokeStyle='rgba(210,245,255,.5)';g.lineWidth=2;for(let i=0;i<26;i++){const a=i*.2417;g.beginPath();g.moveTo(4+Math.cos(a)*18,Math.sin(a)*18);g.lineTo(4+Math.cos(a)*44,Math.sin(a)*44);g.stroke();}
    g.fillStyle='#04070d';g.beginPath();g.ellipse(4,2,11,34,0,0,7);g.fill();g.fillStyle='rgba(5,10,20,.45)';g.fillRect(-120,-70,250,50);
    g.fillStyle='#fff';g.beginPath();g.ellipse(s*20+4,-14,10,8,0,0,7);g.fill();g.restore();
    g.fillStyle='#090b11';g.beginPath();g.moveTo(-124,40);g.bezierCurveTo(-76,-40,16,-72,146,-58);g.bezierCurveTo(128,-40,118,-34,112,-30);g.bezierCurveTo(20,-46,-60,-18,-108,30);g.closePath();g.fill(); // heavy upper lid with a flick
    g.lineWidth=7;g.strokeStyle='#090b11';g.beginPath();g.moveTo(-108,30);g.bezierCurveTo(-60,60,60,60,112,-32);g.stroke();
    g.restore();
    g.save();g.translate(X(s*.052),Y(.0275)-(s>0?152:116));g.scale(s,1);g.rotate(s>0?-.34:-.1);g.fillStyle='#15171e';g.beginPath();g.moveTo(-112,30);g.quadraticCurveTo(-10,-42,150,-34);g.quadraticCurveTo(14,2,-96,62);g.closePath();g.fill();g.restore();}}
function print(g){g.textAlign='center';g.fillStyle='#ccd4de';g.font='800 118px "Arial Narrow",Arial,sans-serif';g.save();g.translate(256,150);g.scale(.86,1.1);g.fillText('VOLT//9',0,0);g.restore();g.font='700 46px "Arial Narrow",Arial,sans-serif';g.fillStyle='#8f98a4';g.fillText('STEALTH SYS',256,222);
  g.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.5})`;g.fillRect(Math.random()*512,Math.random()*380,1+Math.random()*5,1+Math.random()*2);}}
export function makeVolt(rim={value:.9}){
  const root=new THREE.Group(),parts={},sk=skin(rim),glow=new THREE.MeshBasicMaterial({color:new THREE.Color('#2f9dff').multiplyScalar(1.7),side:THREE.DoubleSide});
  const glass=new THREE.MeshBasicMaterial({color:new THREE.Color('#1f86e8'),transparent:true,opacity:.09,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});
  for(const[n,p]of Object.entries(PARTS)){const g=new THREE.Group();g.position.set(...p.at);g.add(new THREE.Mesh(solid(p),sk));for(const[k,m]of[['g',glow],['v',glass]]){const q=plain(p[k]);if(q)g.add(new THREE.Mesh(q,m));}root.add(g);parts[n]=g;}
  // head, arms and tail ride on the torso
  for(const n of['head','armL','armR','tail']){parts[n].position.sub(parts.body.position);parts.body.add(parts[n]);}
  for(const[n,[part,v]]of Object.entries(DECALS)){const g=new THREE.BufferGeometry(),P=[],T=[];for(const a of v){P.push(a[0],a[1],a[2]);T.push(a[3],a[4]);}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.computeVertexNormals();
    const t=n==='face'?tex(1024,585,face):tex(512,380,print),m=n==='face'?new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide}):new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.5});
    if(n==='face')m.color.setScalar(.8);const q=new THREE.Mesh(g,m);q.renderOrder=1;parts[part].add(q);}
  root.scale.setScalar(.74);parts.head.scale.setScalar(1.3); // slender, but clearly shorter than him
  return {root,parts};}
