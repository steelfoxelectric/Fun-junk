// Characters made as real 3D models (assets/*.glb). Each has bones, and every frame its bones copy the pose motion.js gave the game's own moving parts.
import * as THREE from 'three';
import {headset} from './earmuffs.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {clone} from './vendor/utils/SkeletonUtils.js';
import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';
const Z=new THREE.Vector3(0,0,1),DOWN=new THREE.Vector3(0,-1,0),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),ID=new THREE.Quaternion(),e1=new THREE.Euler(),v1=new THREE.Vector3(),v2=new THREE.Vector3(),v3=new THREE.Vector3(),v4=new THREE.Vector3(),m1=new THREE.Matrix4();
let loader;const files={};
const load=n=>files[n]||=(loader||=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)).loadAsync(new URL(`./assets/${n}.glb`,import.meta.url).href);
export const loadModel=load;
/* The sharp versions (assets/hd): same bones, 3 to 5 times the triangles, pictures twice as big. The light ones always load first and play right away.
   Once the game has run smoothly for a few seconds these take over, one character at a time; if it ever slows down the light ones come back. ?hd=1 forces them, ?hd=0 keeps them off. */
const cast=[],MAPS=['map','normalMap','roughnessMap','metalnessMap','emissiveMap'],ask=new URLSearchParams(location.search).get('hd'),touch=matchMedia('(pointer:coarse)').matches,ios=touch&&/iP(hone|ad|od)|Mac/.test(navigator.userAgent);
const SHARP=['fox','one','ryker','volt','rifle',...(touch&&ask!=='1'?[]:['guard','bear'])]; // a phone has less memory for pictures: its guards stay light
const strong=!navigator.connection?.saveData&&(!touch||(navigator.deviceMemory?navigator.deviceMemory>=6:ios&&devicePixelRatio>=3)),sharpFiles={};
export const sharp={want:ask==='1'||ask!=='0'&&strong,force:ask==='1',on:false,done:[]};
// the wagon's two versions have the same shape and differ only in the size of their pictures, so the right one is picked before it loads
export const wagonFile=()=>sharp.want?'hd/wagon':'wagon';
const bound=k=>{k.updateMatrix();k.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.9).applyMatrix4(m1.copy(k.matrix).invert());};
const look=o=>({geo:o.geometry,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone(),inv:o.isSkinnedMesh&&o.skeleton.boneInverses,names:o.isSkinnedMesh&&o.skeleton.bones.map(b=>b.name),maps:MAPS.map(k=>o.material[k])});
function wear(o,L){o.geometry=L.geo;o.position.copy(L.p);o.quaternion.copy(L.q);o.scale.copy(L.s);if(o.isSkinnedMesh){const B={};for(const b of o.skeleton.bones)B[b.name]=b;o.skeleton.dispose();o.bind(new THREE.Skeleton(L.names.map(n=>B[n]),L.inv),new THREE.Matrix4());bound(o);}
  MAPS.forEach((k,i)=>{if(o.material[k]&&L.maps[i])o.material[k]=L.maps[i];});}
let voltLight;export function enlist(name,mesh){const c={name,mesh,light:look(mesh)};if(name==='volt'){if(!voltLight)voltLight=shapeVolt(c.light).geo;c.light.geo=voltLight;mesh.geometry=voltLight;}cast.push(c);if(sharp.on)dressUp([name]);}
async function dressUp(names){for(const n of names){if(!sharp.on)return;try{const L=await(sharpFiles[n]||=load('hd/'+n).then(g=>{let m;g.scene.traverse(o=>{if(o.isMesh)m=o;});for(const k of MAPS)if(m.material[k])m.material[k].anisotropy=8;return n==='volt'?shapeVolt(look(m)):look(m);}));if(!sharp.on)return;
    for(const c of cast)if(c.name===n&&c.mesh.geometry!==L.geo)wear(c.mesh,L);if(!sharp.done.includes(n))sharp.done.push(n);await new Promise(r=>setTimeout(r,250));}catch(e){console.warn('sharp model:',e);}}}
export function sharpen(more=[]){if(sharp.on||!sharp.want)return;sharp.on=true;dressUp([...new Set([...SHARP,...more])].filter(n=>cast.some(c=>c.name===n)));}
export function lighten(){if(!sharp.on||sharp.force)return;sharp.on=sharp.want=false;for(const c of cast)if(c.mesh.geometry!==c.light.geo)wear(c.mesh,c.light);for(const n in sharpFiles)sharpFiles[n].then(L=>{L.geo.dispose();for(const t of L.maps)if(t)t.dispose();}).catch(()=>{});sharp.done=[];}
/* What leather and metal reflect: a dark alley with neon on both sides and a cold sky. */
let env;
export function neonEnv(renderer){if(env)return env;const s=new THREE.Scene(),p=new THREE.PMREMGenerator(renderer),box=new THREE.BoxGeometry();s.background=new THREE.Color(0x0a0e1c);
  for(const[c,k,x,y,z,a,b,d]of[[0x2f9dff,5,-6,1.5,1,.2,4,5],[0xff3aa8,3.2,6,1,1.5,.2,3,4],[0xbfd4ff,2.6,0,7,2,6,.2,4],[0xffa860,1.6,1,.6,7,5,1.2,.2],[0x3a5cff,1.6,-1,2,-7,7,3,.2]]){const m=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.scale.set(a,b,d);s.add(m);}
  env=p.fromScene(s,.03).texture;p.dispose();return env;}
// Volt's head, reshaped once when her model loads, to fit her drawing: her snout is smoothed, then made long and slim with a nearly flat bridge and a small nose (a short one was tried and turned down),
// her ears taller and leaning back, the top and back of her head a little smaller. aRest keeps where each corner was, which is what her markings are painted by
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
function shapeVolt(L){const g=L.geo;if(g.attributes.aRest)return L;const M=L.inv[L.names.indexOf('head')],B=M.clone().invert(),p=g.attributes.position,n=p.count,v=new THREE.Vector3(),H=new Float32Array(n*3),A=new Float32Array(n*3),I=g.index.array;
  const ids={},to=new Int32Array(n),W=[];for(let i=0;i<n;i++){v.fromBufferAttribute(p,i);const k=v.x.toFixed(4)+v.y.toFixed(4)+v.z.toFixed(4);v.applyMatrix4(M).toArray(H,i*3);let w=ids[k];if(w===undefined){w=ids[k]=W.length;W.push({i,p:v.clone(),q:new THREE.Vector3(),m:0,nb:new Set(),n:new THREE.Vector3()});}to[i]=w;}A.set(H);
  const nose=q=>Math.hypot(q.x/.025,(q.y-.07)/.022,(q.z-.262)/.026);
  for(let t=0;t<I.length;t+=3)for(let k=0;k<3;k++){const a=to[I[t+k]],b=to[I[t+(k+1)%3]];W[a].nb.add(b);W[b].nb.add(a);}
  for(const w of W)w.m=ss(.140,.185,w.p.z)*ss(.0,.014,w.p.y)*ss(.95,1.35,nose(w.p));const S=W.filter(w=>w.m>0);
  for(let r=0;r<28;r++){const f=r%2?-.52:.5;for(const w of S){w.q.set(0,0,0);for(const b of w.nb)w.q.add(W[b].p);w.q.divideScalar(w.nb.size).sub(w.p).multiplyScalar(f*w.m);}for(const w of S)w.p.add(w.q);}
  for(const w of W){const o=w.p,h=o.clone(),x=Math.abs(o.x),s=Math.sign(o.x)||1;
    const nk=.84+.16*ss(.8,2.3,nose(o));h.set(h.x*nk,.07+(h.y-.07)*nk,.262+(h.z-.262)*nk);
    const zf=Math.max(0,h.z-.15),t=ss(0,.09,zf),zd=(h.z-.190)/.024;h.y-=.019*Math.exp(-zd*zd)*ss(.066,.100,h.y)*ss(.050,.022,Math.abs(h.x));h.z+=.11*zf*ss(0,.035,zf);h.x*=1-.24*t;h.y=.055+(h.y-.055)*(1-.06*t)+.018*t-.0095*ss(.155,.215,o.z)*(1-ss(.040,.058,o.y));
    const e=ss(.03,.07,x),k=Math.max(0,o.y-.215)*e,tp=1+(-.65*ss(.27,.345,o.y))*e;h.x=s*.118*e+(h.x-s*.118*e)*tp;h.z=(.095)*e+(h.z-.095*e)*tp;h.y+=k*.46;h.z-=ss(.19,.25,o.y)*e*.028+k*.80;
    if(h.y>.172)h.y=.172+(h.y-.172)*.88;if(h.z<.05&&o.y>.02)h.z=.05+(h.z-.05)*(1-.08*ss(.02,.08,o.y));w.h=h;}
  const a=new THREE.Vector3(),b=new THREE.Vector3();for(let t=0;t<I.length;t+=3){const[x,y,z]=[0,1,2].map(k=>W[to[I[t+k]]]);a.subVectors(y.h,x.h);b.subVectors(z.h,x.h);a.cross(b);x.n.add(a);y.n.add(a);z.n.add(a);}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),on=g.attributes.normal;for(let i=0;i<n;i++){const w=W[to[i]],d=ss(.0002,.0012,w.h.distanceTo(v.fromArray(H,i*3)));if(d>0||w.m>0)v.copy(w.h).applyMatrix4(B).toArray(P,i*3);else v.fromBufferAttribute(p,i).toArray(P,i*3);a.fromBufferAttribute(on,i);if(d>0)a.lerp(b.copy(w.n).transformDirection(B),d);a.normalize().toArray(N,i*3);}
  const G=new THREE.BufferGeometry();for(const k in g.attributes)G.setAttribute(k,g.attributes[k]);G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('aRest',new THREE.BufferAttribute(A,3));G.setIndex(g.index);L.geo=G;return L;}
// her lashes: three a side, from the outer end of the top lid, up and out
function lashes(){const P=[],I=[],a=new THREE.Vector3(),t=new THREE.Vector3(),w=new THREE.Vector3(),F=new THREE.Vector3(0,0,1);for(const s of[1,-1])for(const[x,y,dx,dy,L]of[[.0158,.0040,1,.50,.0135],[.0140,.0060,.85,.80,.0145],[.0112,.0079,.60,.95,.0125]]){const k=EYE[3]/.0178,z=Math.sqrt(Math.max(0,.0178**2-x*x-y*y)),p=new THREE.Vector3(EYE[0]+x*k,EYE[1]+y*k*EYE[4],EYE[2]+z*k+.0008),d=new THREE.Vector3(dx,dy*.55,.5).normalize(),c=new THREE.QuadraticBezierCurve3(p,p.clone().addScaledVector(d,L*.55),p.clone().addScaledVector(d,L*.9).add(new THREE.Vector3(0,L*.42,0))),o=P.length/3,S=7;
    for(let i=0;i<=S;i++){c.getPoint(i/S,a);c.getTangent(i/S,t);w.crossVectors(t,F).normalize().multiplyScalar(.00125*(1-(i/S)**1.6)+.0001);P.push(s*(a.x+w.x),a.y+w.y,a.z+w.z,s*(a.x-w.x),a.y-w.y,a.z-w.z);if(i){const A=o+i*2-2;I.push(A,A+1,A+2,A+1,A+3,A+2);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x07080c,side:THREE.DoubleSide}));m.name='lashes';return m;}
// the light tuft that falls over her forehead, as in the drawing: thin locks that leave the fur at the crown, swept a little to one side, all different
function forelock(){const P=[],N=[],C=[],I=[],a=new THREE.Vector3(),b=new THREE.Vector3(),t=new THREE.Vector3(),n=new THREE.Vector3(),R=i=>{const v=Math.sin(i*91.7+4.1)*437.58;return v-Math.floor(v);};
  for(let l=0;l<26;l++){const u=R(l)*2-1,d=R(l+40),L=(.030+.022*R(l+80))*(1-.3*Math.abs(u)),x=u*.028,sw=.006+.008*R(l+120),z0=.066+.036*d,up=.010+.004*R(l+160),top=z=>z<.08?.262:.262-.11*(z-.08)-9.2*(z-.08)**2*(z<.15?1:.96); // top: how high her head is that far forward
    const c=new THREE.CatmullRomCurve3([0,.25,.5,.75,1].map(k=>new THREE.Vector3(x*(1+.25*k)+sw*k*k,(top(z0+L*k)-.172)*.88+.169+up*Math.sin(Math.PI*Math.min(1,k*.95)**.7*.62),z0+L*k))),S=9,o=P.length/3,v=.8+.4*R(l+200);
    for(let i=0;i<=S;i++){const k=i/S;c.getPoint(k,a);c.getTangent(k,t);b.set(1,0,0).addScaledVector(t,-t.x).normalize();n.crossVectors(t,b).normalize();const W=.0042*(.35+.65*Math.min(1,k*3))*Math.max(0,1-k**2.4),s=(.16+.26*k)*v;for(const[e,f]of[[-1,0],[0,-.5],[1,0],[0,.5]]){P.push(a.x+b.x*e*W+n.x*f*W,a.y+b.y*e*W+n.y*f*W,a.z+b.z*e*W+n.z*f*W);N.push(b.x*e*.7-n.x*.5,b.y*e*.7-n.y*.5+.3,b.z*e*.7-n.z*.5);C.push(s,s*1.02,s*1.12);}
      if(i)for(let j=0;j<4;j++){const A=o+(i-1)*4+j,B=o+(i-1)*4+(j+1)%4;I.push(A,A+4,B,B,A+4,B+4);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide}));m.name='forelock';return m;}
export function dress(m,rim,tone){m.envMapIntensity=1;m.onBeforeCompile=s=>{s.uniforms.uRim=rim;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uRim;').replace('#include <opaque_fragment>',`${tone?'vec3 rA=vec3(.02,.2,.62),rB=vec3(.05,.26,.6);':'vec3 rA=vec3(.42,.12,.36),rB=vec3(.07,.36,.75);'}float rm=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6);
    ${tone?'rm=min(rm,pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),2.6)*1.25)*(1.-sock);outgoingLight*=(1.-.88*ink)*(1.-.06*dim);':''}
    outgoingLight+=diffuseColor.rgb*(.16+.16*max(normal.y,0.))+rm*uRim*(normal.x>0.?rA:rB)*(.35+diffuseColor.rgb);
    #include <opaque_fragment>`);if(tone){s.uniforms.uRest=REST;s.uniforms.uHead=HEAD;s.uniforms.uBlink=BLINK;s.uniforms.uName={value:nameT()};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uRest,uHead;attribute vec3 aRest;varying vec4 vRest;varying vec3 vHead,vShape;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvHead=aRest;vShape=(uHead*vec4(position,1.)).xyz;vRest=vec4((uRest*vec4(position,1.)).xyz,normalize(mat3(uRest)*normal).z);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uName;uniform float uBlink;varying vec4 vRest;varying vec3 vHead,vShape;\n'+CLOSE+GEAR).replace('#include <map_fragment>','#include <map_fragment>\n'+tone).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+WET).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-smoothstep(.02,.05,vHead.y)*step(0.,vHead.z);totalEmissiveRadiance=mix(totalEmissiveRadiance,eyeC*.5,eyeA);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,eyeA);');}};m.customProgramCacheKey=()=>'cast'+(tone?1:0);}
// Been in a fire. Returns {value: 0..1}. Fur chars in patches that spread until they meet, the edges of them still glow a little, and what is left between is singed
export function scorch(m){const burn={value:0},ember={value:.35},was=m.onBeforeCompile;m.userData={...m.userData,burn,ember};m.onBeforeCompile=(s,r)=>{was(s,r);s.uniforms.uBurn=burn;s.uniforms.uEmber=ember; // the models store their points as whole numbers up to 16383; key: or it would share the clean bear's shader
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBurn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBurn=position*(2./16383.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uBurn,uEmber;varying vec3 vBurn;float bH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
float bN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(bH(i),bH(i+vec3(1,0,0)),f.x),mix(bH(i+vec3(0,1,0)),bH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bH(i+vec3(0,0,1)),bH(i+vec3(1,0,1)),f.x),mix(bH(i+vec3(0,1,1)),bH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bAmt(){vec3 p=vBurn;return bN(p*4.6)*.5+bN(p*13.)*.32+bN(p*41.)*.18;}`).replace('#include <map_fragment>',`#include <map_fragment>
float bA=bAmt(),bC=smoothstep(-.04,.09,uBurn*.62-bA);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.46,.42),uBurn);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.015,.016)+diffuseColor.rgb*.1,bC);`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=vec3(1.,.2,.03)*uEmber*smoothstep(.035,.0,abs(uBurn*.62-bA-.01))*step(.01,uBurn);`);};m.customProgramCacheKey=()=>'castBurn';return burn;}
// Volt's own colours: the pictures on her model are right, but bright light bleaches grey fur to white. This holds the greys down and leaves the pale muzzle and the blues
const VOLT=`float sock=0.,ink=0.,dim=0.;float vl=dot(diffuseColor.rgb,vec3(.3,.59,.11));if(diffuseColor.b<diffuseColor.r*1.25)diffuseColor.rgb=mix(diffuseColor.rgb,vl*vec3(.95,.99,1.08),.7);diffuseColor.rgb*=clamp(1.12*pow(max(vl,.001),.72),.3,.9);
  vec2 nu=vec2(.5-vRest.x/.23,(vRest.y-.088)/.054+.5);if(vRest.w<-.2&&vRest.z<0.&&nu.x>0.&&nu.x<1.&&nu.y>0.&&nu.y<1.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.46,.5),texture2D(uName,nu).a*.9);
  float cloth=(1.-smoothstep(.06,.12,vl))*(1.-smoothstep(-.02,.03,vHead.y));vec4 kit=vec4(0.);if(cloth>.01&&vRest.y<-.2&&abs(vRest.x)<.26&&vViewPosition.z<9.){kit=gear(vRest.xyz);diffuseColor.rgb=mix(diffuseColor.rgb*1.7+vec3(.004,.006,.01),kit.y>1.5?vec3(.34,.37,.42):kit.y>.5?vec3(.034,.042,.058):vec3(.012,.014,.02),kit.z);}{vec3 h=vec3(abs(vHead.x),vHead.y,vHead.z);float on=smoothstep(-.03,.01,h.y)*smoothstep(.17,.13,h.x)*smoothstep(-.02,.03,h.z),front=step(.08,h.z)*on;
  float st=n3(vec3(vHead.x*230.,vHead.y*70.,vHead.z*60.)),j=(st-.5)*.006+(n3(vec3(vHead.x*90.,vHead.y*38.,vHead.z*30.))-.5)*.01;
  // the sculpt came with a frown painted over her eyes: fill it with plain fur
  float calm=smoothstep(.145,.160,h.y)*smoothstep(.235,.205,h.y)*smoothstep(.115,.090,h.x)*front;float inn=smoothstep(.052,.038,h.x)*smoothstep(.010,.024,h.x)*smoothstep(.100,.115,h.y)*smoothstep(.165,.150,h.y)*front;calm=max(calm,inn);vec3 f=diffuseColor.rgb;f=mix(f,max(f,vec3(.27,.28,.31)*(.92+.16*st)),calm);
  // dark gray from the crown down through her eyes and the bridge of her nose, white below: the line runs from the nose back under the eye and out over the cheek
  float ln=mix(h.y+j-.100+h.x*.10,h.y+j*.5-.100+.58*(h.z-.200)-smoothstep(.006,.020,h.x)*.022,smoothstep(.180,.205,h.z)),gray=smoothstep(-.012,.014,ln)*smoothstep(.275,.215,h.y)*on,pale=(1.-smoothstep(-.022,.004,ln))*smoothstep(.0,.03,h.y)*on;
  float fl=dot(f,vec3(.3,.59,.11));f=mix(f,vec3(.122,.125,.142)*(.55+.9*smoothstep(.02,.6,fl))*(.9+.2*st)*mix(1.,.72,smoothstep(.17,.24,h.y)),gray);dim=gray;f=mix(f,clamp(f*1.35+.05,vec3(.46,.455,.46)*(.85+.3*st)*smoothstep(.06,.13,vl)*smoothstep(.0,.02,h.z),vec3(.86,.85,.86)),pale);{float er=smoothstep(.215,.245,h.y)*smoothstep(.05,.075,h.x);f=mix(f,mix(vec3(.020,.024,.036),vec3(.50,.49,.50),smoothstep(.10,.30,fl)),er);}
  // a thin brow, high and arched, and two lashes at the outer corner
  vec2 q=vec2(h.x-.0570,h.y-.1345);float bx=(h.x-.058)/.026,brow=smoothstep(.0042,.0008,abs(h.y-.1835+bx*bx*.006-bx*.0026)+abs(bx)*.0008)*smoothstep(1.05,.8,abs(bx));
  float al=length(vec2((q.x+.002)/.0322,q.y/(q.y>0.?.0296:.0300)));sock=max(calm,smoothstep(1.9,1.1,al)*front);ink=max(brow*.6,smoothstep(1.10,.98,al)*.45*smoothstep(-.012,.004,q.y)*smoothstep(-.030,-.010,q.x))*front;
  // her mouth: the smudges round it go, and one neat line follows the lips up at the sides
  float snt=smoothstep(.165,.195,h.z)*on;sock=max(sock,snt*.9);float lip=smoothstep(.125,.150,h.z)*smoothstep(.060,.048,h.x);f=mix(f,max(f,vec3(.80,.80,.82)),lip*smoothstep(.014,.024,h.y)*smoothstep(.060,.050,h.y)*smoothstep(.0255,.029,length(vec3(h.x,h.y-.07,h.z-.262))));
  float mx=abs(vShape.x),mu=clamp((.250-vShape.z)/.078,0.,1.3),my=.0445+.0165*mu*mu+.0060*smoothstep(.72,1.,mu)+.0050*smoothstep(.003,.022,mx)+.0016*exp(-mx*mx/.000016),mw=.0016*(1.-.5*smoothstep(.6,1.05,mu)),mouth=smoothstep(mw,mw*.35,abs(vShape.y-my))*smoothstep(.174,.183,vShape.z)*smoothstep(.0,.02,h.y);ink=max(ink,mouth*.72);
  diffuseColor.rgb=mix(mix(diffuseColor.rgb,f,on),vec3(.014,.015,.022),ink);}vec3 eyeC=vec3(0.);float eyeA=0.;eye(diffuseColor.rgb,eyeC,eyeA);`;
const HEAD={value:new THREE.Matrix4()},BLINK={value:0};export const blink=k=>{BLINK.value=k;};
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const CLOSE=NOISE+`void eye(inout vec3 c,out vec3 g,out float a){g=vec3(0.);a=0.;
  vec3 k=(vHead-vec3(0.,.07,.262))/vec3(.025,.022,.026);k.y*=k.y<0.?1.7:1.;float ns=1.-smoothstep(.8,1.1,length(k));if(ns>0.){float pb=n3(vHead*1500.);c=mix(c,vec3(.018,.019,.024)*(.6+.8*pb),ns);a=ns*.75;}
  vec3 e=vec3(abs(vHead.x)-.0505,vHead.y-.1305,vHead.z-.149);if(dot(e,e)>.0011)return;vec2 p=vec2(e.x*1.08,e.y);
  float near=1.-smoothstep(.9,1.35,length(p/vec2(.0165,.0125)));c=mix(c,vec3(.03,.032,.04),near);a=max(a,near*.5);} // only the dark skin round the eye; the eye itself is EYES
`;
// rain on leather: a fine grain, and drops that sit on it
// what is sewn on her trousers, worked out from how far down and how far round the leg a point is: thigh panels with stitching, ribbed knee pads, a strap with a buckle, shin plates, creases behind the knee and at the ankle, boot soles
// gives x: how far it stands out, y: which material (0 dark, 1 pad, 2 metal or thread), z: how much of it
const GEAR=`float bnd(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x));}
vec4 gear(vec3 w){float sd=sign(w.x),y=w.y,ax=.087+(-.231-y)*.104,X=abs(w.x)-ax,Z=w.z+.006+.05*smoothstep(-.55,-.8,y),A=atan(X,Z),a=abs(A),h=0.,m=0.,k=0.;if(y<-.9){ // boots
    float so=bnd(y,-1.02,-.985,.0015);h=so*.002+so*.0012*step(.5,fract(w.z*70.));return vec4(h,1.,so*.75,0.);}
  float s1=abs(A-(1.15+(y+.4)*1.6)),up=bnd(y,-.47,-.25,.004);float sm=(1.-smoothstep(.012,.035,s1))*up;h-=sm*.0016;
  float th=(1.-smoothstep(.008,.018,abs(s1-.075)))*up*step(.42,fract(y*95.));if(th>k){k=th*.8;m=2.;}
  float kn=bnd(y,-.665+.05*A*A,-.495-.045*A*A,.003)*(1.-smoothstep(.86,.9,a));float rib=.5+.5*cos((y+.58)*330.);h+=kn*(.005+.0034*rib*bnd(y,-.645,-.515,.004)*(1.-smoothstep(.55,.62,a)));if(kn>k){k=kn;m=1.;}
  float sh=bnd(y,-.835,-.69-.03*a,.003)*(1.-smoothstep(.62,.66,a));h+=sh*.0045-sh*.003*(1.-smoothstep(.012,.03,a));if(sh>k){k=sh;m=1.;}
  if(sd>0.){float st=bnd(y,-.418,-.388,.0012);h+=st*.0032;if(st>k){k=st*.95;m=0.;}float bk=bnd(y,-.424,-.382,.001)*bnd(A,.1,.42,.01),hole=bnd(y,-.416,-.39,.001)*bnd(A,.17,.35,.01);bk*=1.-hole;h+=bk*.003;if(bk>.3){k=bk;m=2.;}}
  float cr=(bnd(y,-.67,-.5,.03)*smoothstep(1.5,2.2,a)+bnd(y,-.88,-.84,.012)+.35*bnd(y,-.31,-.24,.02))*(1.-k);h+=cr*.0022*sin(y*260.+3.*sin(A*2.+y*30.)+sd);return vec4(h,m,k,0.);}
`;
const WET=`if(sock>0.)normal=normalize(mix(normal,normalize(vNormal),sock*.85));if(cloth>.01&&vViewPosition.z<7.){vec3 w=vRest.xyz,G=vec3(0.);float near=1.-smoothstep(1.1,2.6,vViewPosition.z),dr=0.;vec3 q=w/.0125,c=floor(q);float rr=.1+.15*h3(c+21.);vec3 d=q-c-.3-.4*vec3(h3(c),h3(c+7.),h3(c+13.));
  if(h3(c+31.)>.55&&dot(d,d)<rr*rr){dr=1.;G=-d/rr*.9;}else{vec3 k=w*520.;float n=n3(k);G=(vec3(n3(k+vec3(.4,0,0)),n3(k+vec3(0,.4,0)),n3(k+vec3(0,0,.4)))-n)*.55;}G*=cloth*near;
  vec3 vp=-vViewPosition,sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);if(abs(dt)>1e-12){if(w.y<-.2&&abs(w.x)<.26&&vViewPosition.z<7.){const float e=.0007;G+=(vec3(gear(w+vec3(e,0,0)).x,gear(w+vec3(0,e,0)).x,gear(w+vec3(0,0,e)).x)-kit.x)/e*cloth*(1.-smoothstep(3.5,7.,vViewPosition.z));}normal=normalize(normal-(dot(G,dFdx(w))*r1+dot(G,dFdy(w))*r2)/dt);}roughnessFactor=mix(roughnessFactor,mix(max(roughnessFactor,.34),.1,dr),cloth*near);if(kit.z>0.)roughnessFactor=mix(roughnessFactor,kit.y>1.5?.3:.5,kit.z*cloth);}`;
// her eyes. Real balls set in the sockets, each with a lid shell just outside it: painted on her face they folded over the lower lid when seen from the side.
// Drawn in code: iris, pupil, dark rim, a catchlight, and a lid that comes down (blink). One mesh, in the head bone's own space
const EYE=[.0550,.1335,.1290,.0312,1.12]; // x, y, z of the left one, radius, how much taller than wide
let eyeG,eyeM;function eyes(src){
  if(!eyeG){const P=[],N=[],I=[],v=new THREE.Vector3();for(const s of[1,-1])for(const r of[EYE[3],EYE[3]+.0011]){const g=new THREE.SphereGeometry(1,28,20,0,Math.PI*2,0,Math.PI*.5),o=P.length/3,p=g.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.set(v.x,-v.z,v.y);N.push(v.x,v.y,v.z);P.push(s*EYE[0]+v.x*r,EYE[1]+v.y*r*EYE[4],EYE[2]+v.z*r);}for(const i of g.index.array)I.push(i+o);}
    eyeG=new THREE.BufferGeometry();eyeG.setAttribute('position',new THREE.Float32BufferAttribute(P,3));eyeG.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));eyeG.setIndex(I);}
  if(!eyeM){eyeM=new THREE.MeshStandardMaterial({roughness:.12,metalness:0,envMap:src.envMap,envMapIntensity:.45});eyeM.name='voltEyes';eyeM.onBeforeCompile=s=>{s.uniforms.uBlink=BLINK;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vE;').replace('#include <begin_vertex>','#include <begin_vertex>\nvE=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uBlink;varying vec3 vE;\n'+NOISE).replace('#include <map_fragment>',`#include <map_fragment>
  float sd=sign(vE.x);vec3 e=vE-vec3(sd*${EYE[0]},${EYE[1]},${EYE[2]});e.y/=${EYE[4]};float shell=step(${EYE[3]+.0005},length(e));e=normalize(e)*.0178; // the numbers below are for an eye of this size
  float out_=e.x*sd-.002,lid=.0092*(1.-2.35*uBlink)+out_*.14-out_*out_*38.,low=e.y+.0112-out_*.10-out_*out_*34.;
  if(shell>.5&&e.y<lid&&low>0.)discard;
  vec3 g=vec3(e.x*.9888-sd*e.z*.1495,e.y+.0006,e.z);vec2 p=g.xy;float r=length(p*vec2(1.06,1.))/.0118,A=atan(p.y,p.x),in_=1.-smoothstep(.94,1.02,r);
  float fib=n3(vec3(A*9.,r*1.6,3.))*.6+n3(vec3(A*21.,r*3.,9.))*.4;fib=mix(fib,.5,smoothstep(.06,.2,fwidth(r)));vec3 iris=mix(vec3(.07,.42,.66),vec3(.015,.17,.34),smoothstep(.5,.95,r))*(.55+1.1*fib);iris=mix(iris,vec3(.5,.85,1.),(1.-smoothstep(.0,.09,abs(r-.66)))*.06*fib);
  iris=mix(iris,vec3(.002),1.-smoothstep(.54,.62,r));iris*=1.-.86*smoothstep(.8,.99,r);
  float glint=1.-smoothstep(.0027,.0033,length(p-vec2(-.0036,.0042))),g2=(1.-smoothstep(.0010,.0016,length(p-vec2(.0038,-.0044))))*.7;iris*=vec3(.62,.72,.85)*(1.-p.y*85.);iris+=vec3(.05,.20,.26)*smoothstep(.002,-.008,p.y)*smoothstep(.55,.75,r)*smoothstep(1.,.85,r);
  vec3 ball=mix(vec3(.70,.75,.82)*(1.-.45*smoothstep(.010,.0165,abs(e.x))),iris,in_);ball*=.22+.78*smoothstep(-.0005,.0055,lid-e.y);ball=mix(ball,vec3(.9,.97,1.),max(glint,g2));ball=mix(ball,vec3(.3,.42,.5),(1.-smoothstep(.0002,.0008,abs(low-.0004)))*.3);
  float edge=e.y>-.002+lid*.5?e.y-lid:-low,hair=n3(vec3(e.x*900.+e.y*500.,e.y*2600.,e.z*900.))*.6+n3(vec3(e.x*2200.,e.y*5200.,e.z*2200.))*.4;
  vec3 skin=e.y>-.002+lid*.5?mix(vec3(.008,.008,.012),vec3(.088,.090,.102)*(.7+.6*hair),smoothstep(.0020,.0036,edge)):mix(vec3(.05,.05,.06),vec3(.20,.205,.225)*(.7+.6*hair),smoothstep(.0003,.0012,edge)); // short fur, with a dark line along the edge
  diffuseColor.rgb=mix(ball,skin,shell);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,1.,shell);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=(1.-shell)*(iris*in_*.24+vec3((glint+g2)*.5));');};}
  const m=new THREE.Mesh(eyeG,eyeM);m.name='voltEyes';m.frustumCulled=false;return m;}
// the name on the back of her jacket. uRest takes a point of the model to where it sits from her chest bone, so the name is part of the jacket and folds with it
const REST={value:new THREE.Matrix4()};let nameTex;const nameT=()=>{if(nameTex)return nameTex;const c=document.createElement('canvas');c.width=512;c.height=116;const x=c.getContext('2d');x.font='bold 104px "Arial Narrow",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText('VOLT',168,62,300);x.fillText('9',468,62);x.lineWidth=13;x.strokeStyle='#fff';for(const X of[336,384]){x.beginPath();x.moveTo(X,98);x.lineTo(X+44,22);x.stroke();}nameTex=new THREE.CanvasTexture(c);nameTex.anisotropy=8;nameTex.generateMipmaps=true;nameTex.minFilter=THREE.LinearMipmapLinearFilter;return nameTex;};
/* parts: the game's moving groups (body, head, armL...). M: what initMotion returned. */
// Fox's eyes are painted on, so his lids are two half shells in front of them. He blinks by himself; close(k) shuts them for a scene
function lids(head){const g=new THREE.Group();g.position.set(0,.11,-.03);g.scale.setScalar(.62);head.add(g);const G=new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2),m=new THREE.MeshLambertMaterial({color:0x96622c}),L=[-1,1].map(s=>{const q=new THREE.Mesh(G,m);q.position.set(s*.1,.022,.262);q.scale.set(.05,.042,.034);q.rotation.order='YXZ';q.rotation.y=s*.45;q.visible=false;g.add(q);return q;});
  let want=0,next=0,at=-1;return{close(k){want=k;},update(){const t=performance.now()/1000;if(t>next){at=t;next=t+(Math.random()<.18?.32:2.2+Math.random()*3.4);}const u=(t-at)/.17,b=u>0&&u<1?Math.sin(Math.PI*Math.min(1,u*1.15)):0,k=Math.max(want,b);for(const q of L){q.visible=k>.05;q.rotation.x=-1.3+2.2*k;}}};}
export async function makeActor(name,{renderer,rim,parts,M,head=1,pre='',hang=.86}){
  const g=await load(name),root=clone(g.scene),b={};let skin;root.traverse(o=>{if(o.isBone)b[o.name]=o;if(o.isSkinnedMesh)skin=o;});
  const mt=skin.material;if(!mt.envMap){mt.envMap=neonEnv(renderer);dress(mt,rim,name==='volt'?VOLT:'');}for(const t of[mt.map,mt.normalMap])if(t)t.anisotropy=4;bound(skin);b.head.scale.setScalar(head);if(name==='volt')b.head.add(eyes(mt));
  root.updateMatrixWorld(true);const at={},rest={};for(const k in b)at[k]=b[k].getWorldPosition(new THREE.Vector3());const hip0=b.hips.position.clone();
  // the model was made with its arms held out; this turns them to hang, which is where every move starts from
  const len={};for(const s of['L','R']){const d=at['fore'+s].clone().sub(at['arm'+s]);rest[s]=new THREE.Quaternion().setFromAxisAngle(Z,(-Math.PI/2-Math.atan2(d.y,d.x))*hang);rest['i'+s]=rest[s].clone().invert();len['a'+s]=d.length();len['f'+s]=at['hand'+s].distanceTo(at['fore'+s]);}
  const thigh=at.legR.distanceTo(at.shinR),shin=at.shinR.distanceTo(at.footR);
  if(M.leg&&!pre){M.leg.L=(thigh+shin)/2;M.leg.H=(thigh+shin)*.992;}
  const tail=b.tail1&&{r:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(at.tail3.x-at.tail1.x,at.tail1.z-at.tail3.z)*.85)};
  const earP=new THREE.Vector3(at.head.x+(at.armR.x<0?-.22:.22),at.head.y+.0,at.head.z+.12),earT=new THREE.Vector3(),earQ=new THREE.Vector3(),lid=name==='fox'?lids(b.head):null;
  function update(){if(lid)lid.update();const P=parts,B=M.bend,body=P.body;if(name==='volt'){const k=skin.skeleton;REST.value.multiplyMatrices(k.boneInverses[k.bones.indexOf(b.chest)],skin.bindMatrix);HEAD.value.multiplyMatrices(k.boneInverses[k.bones.indexOf(b.head)],skin.bindMatrix);}
    b.hips.position.set(hip0.x+(M.sway||0),hip0.y+(M.sink||0),hip0.z);if(body)root.scale.copy(body.scale);
    b.spine.quaternion.copy(ID);if(body)b.spine.quaternion.slerp(body.quaternion,.5);b.chest.quaternion.copy(b.spine.quaternion);b.head.quaternion.copy(P.head.quaternion);
    for(const s of['L','R']){b['arm'+s].quaternion.copy(P['arm'+s].quaternion).multiply(rest[s]);
      b['fore'+s].quaternion.copy(rest['i'+s]).multiply(q1.setFromEuler(e1.set(B[pre+'arm'+s].value.x,B[pre+'arm'+s].value.y,0))).multiply(rest[s]);
      const L=P['leg'+s],k=B[pre+'leg'+s].value.x;b['leg'+s].quaternion.copy(L.quaternion);b['shin'+s].rotation.set(k,0,0);const toe=M.toe?M.toe[s]:0;b['foot'+s].rotation.set(-(L.rotation.x+k)*.8*(1-Math.min(1,toe*1.4))+toe,0,-L.rotation.z);}
    if(tail){const t=P.tail.rotation,v=B.tail.value;b.tail1.quaternion.setFromEuler(e1.set(t.x*.8-v.x*.25+.25,t.y+v.y*.3,0)).multiply(tail.r);for(const k of['tail2','tail3'])b[k].quaternion.copy(q1.copy(tail.r).invert()).multiply(q2.setFromEuler(e1.set(-v.x*.4+.16,v.y*.42,0))).multiply(tail.r);}
    if(!pre&&M.ear>.02&&name==='fox'){const e=Math.min(1,M.ear);root.updateMatrixWorld(true);if(M.hold){earQ.set(.275,.05,.05);root.worldToLocal(b.head.localToWorld(earQ));}else earQ.copy(earP);/* in a scene his hand finds the cup itself, whichever way he is looking */root.worldToLocal(b.handR.getWorldPosition(earT));earT.lerp(earQ,e);earT.z+=.16*Math.sin(Math.PI*e);reach('R',earT,Math.min(1,e*5));}
    if(!pre&&M.grab&&name==='fox')for(const s of['L','R']){const h=M.grab[s];if(h.k>.01){root.updateMatrixWorld(true);reach(s,root.worldToLocal(earT.copy(h.p)),h.k);}}}
  // put a hand on something (a point in the actor's own space): turn the shoulder, bend the elbow out to the side
  function reach(s,p,k,pole){const A=b['arm'+s],F=b['fore'+s],a=len['a'+s],f=len['f'+s];root.updateMatrixWorld(true);A.getWorldPosition(v1);v2.copy(p);root.localToWorld(v2);b.chest.worldToLocal(v1);b.chest.worldToLocal(v2);v2.sub(v1);
    const d=Math.min(v2.length(),(a+f)*.995);v2.normalize();const ca=(a*a+d*d-f*f)/(2*a*d),sa=Math.sqrt(Math.max(0,1-ca*ca));
    (pole?v3.set(...pole):v3.set(s==='L'?-.75:.75,-1,-.1)).addScaledVector(v2,-v3.dot(v2)).normalize();v4.copy(v2).multiplyScalar(ca).addScaledVector(v3,sa); // upper arm direction
    const u=v1.copy(at['fore'+s]).sub(at['arm'+s]).normalize();q1.setFromUnitVectors(u,v4);A.quaternion.slerp(q1,k);
    v3.copy(v2).multiplyScalar(d).addScaledVector(v4,-a).normalize().applyQuaternion(q2.copy(q1).invert());u.copy(at['hand'+s]).sub(at['fore'+s]).normalize();F.quaternion.slerp(q2.setFromUnitVectors(u,v3),k);}

  enlist(name,skin);update();return {root,skin,bones:b,update,reach,lid,mat:mt};
}
// Volt, standing. Turn her parts like the old model's, then call update().
export async function makeVolt(renderer,own){const parts=own?own.parts:{},bend=own?own.M.bend:{};if(!own)for(const k of['body','head','armL','armR','legL','legR','tail']){parts[k]=new THREE.Group();bend[k]={value:new THREE.Vector2()};}
  bend.armL.value.x=-.35;bend.armR.value.x=-.35;const a=await makeActor('volt',{renderer,rim:{value:.9},parts,M:own?own.M:{bend},head:1.12});a.mat.emissive.set(0x5cc4ff);a.mat.emissiveIntensity=1.5;a.mat.envMapIntensity=1.1;
  const lash=lashes(),up=a.update;a.update=()=>{up();const k=BLINK.value;lash.position.set(0,-.030*k,.005*Math.sin(Math.PI*Math.min(1,k)*.6));}; // they come down with the lid
  {const h=headset();h.position.set(0,.068,.016);h.scale.set(.63,.50,.50);a.bones.head.add(h);a.bones.head.add(forelock(),lash);}
  const root=new THREE.Group();root.add(a.root);return {root,parts,bend,update:a.update,actor:a};}
