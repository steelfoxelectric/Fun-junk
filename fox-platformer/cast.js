// Characters made as real 3D models (assets/*.glb). Each has bones, and every frame its bones copy the pose motion.js gave the game's own moving parts.
import * as THREE from 'three';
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
const SHARP=['fox','one','ryker','volt','burnt','rifle',...(touch&&ask!=='1'?[]:['guard','bear'])]; // a phone has less memory for pictures: its guards stay light
const strong=!navigator.connection?.saveData&&(!touch||(navigator.deviceMemory?navigator.deviceMemory>=6:ios&&devicePixelRatio>=3)),sharpFiles={};
export const sharp={want:ask==='1'||ask!=='0'&&strong,force:ask==='1',on:false,done:[]};
const bound=k=>{k.updateMatrix();k.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.9).applyMatrix4(m1.copy(k.matrix).invert());};
const look=o=>({geo:o.geometry,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone(),inv:o.isSkinnedMesh&&o.skeleton.boneInverses,names:o.isSkinnedMesh&&o.skeleton.bones.map(b=>b.name),maps:MAPS.map(k=>o.material[k])});
function wear(o,L){o.geometry=L.geo;o.position.copy(L.p);o.quaternion.copy(L.q);o.scale.copy(L.s);if(o.isSkinnedMesh){const B={};for(const b of o.skeleton.bones)B[b.name]=b;o.skeleton.dispose();o.bind(new THREE.Skeleton(L.names.map(n=>B[n]),L.inv),new THREE.Matrix4());bound(o);}
  MAPS.forEach((k,i)=>{if(o.material[k]&&L.maps[i])o.material[k]=L.maps[i];});}
export function enlist(name,mesh){const c={name,mesh,light:look(mesh)};cast.push(c);if(sharp.on)dressUp([name]);}
async function dressUp(names){for(const n of names){if(!sharp.on)return;try{const L=await(sharpFiles[n]||=load('hd/'+n).then(g=>{let m;g.scene.traverse(o=>{if(o.isMesh)m=o;});for(const k of MAPS)if(m.material[k])m.material[k].anisotropy=8;return look(m);}));if(!sharp.on)return;
    for(const c of cast)if(c.name===n&&c.mesh.geometry!==L.geo)wear(c.mesh,L);if(!sharp.done.includes(n))sharp.done.push(n);await new Promise(r=>setTimeout(r,250));}catch(e){console.warn('sharp model:',e);}}}
export function sharpen(more=[]){if(sharp.on||!sharp.want)return;sharp.on=true;dressUp([...new Set([...SHARP,...more])].filter(n=>cast.some(c=>c.name===n)));}
export function lighten(){if(!sharp.on||sharp.force)return;sharp.on=sharp.want=false;for(const c of cast)if(c.mesh.geometry!==c.light.geo)wear(c.mesh,c.light);for(const n in sharpFiles)sharpFiles[n].then(L=>{L.geo.dispose();for(const t of L.maps)if(t)t.dispose();}).catch(()=>{});sharp.done=[];}
/* What leather and metal reflect: a dark alley with neon on both sides and a cold sky. */
let env;
export function neonEnv(renderer){if(env)return env;const s=new THREE.Scene(),p=new THREE.PMREMGenerator(renderer),box=new THREE.BoxGeometry();s.background=new THREE.Color(0x0a0e1c);
  for(const[c,k,x,y,z,a,b,d]of[[0x2f9dff,5,-6,1.5,1,.2,4,5],[0xff3aa8,3.2,6,1,1.5,.2,3,4],[0xbfd4ff,2.6,0,7,2,6,.2,4],[0xffa860,1.6,1,.6,7,5,1.2,.2],[0x3a5cff,1.6,-1,2,-7,7,3,.2]]){const m=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.scale.set(a,b,d);s.add(m);}
  env=p.fromScene(s,.03).texture;p.dispose();return env;}
export function dress(m,rim,tone){m.envMapIntensity=1;m.onBeforeCompile=s=>{s.uniforms.uRim=rim;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uRim;').replace('#include <opaque_fragment>',`${tone?'vec3 rA=vec3(.02,.2,.62),rB=vec3(.05,.26,.6);':'vec3 rA=vec3(.42,.12,.36),rB=vec3(.07,.36,.75);'}float rm=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6);
    outgoingLight+=diffuseColor.rgb*(.16+.16*max(normal.y,0.))+rm*uRim*(normal.x>0.?rA:rB)*(.35+diffuseColor.rgb);
    #include <opaque_fragment>`);if(tone){s.uniforms.uRest=REST;s.uniforms.uHead=HEAD;s.uniforms.uBlink=BLINK;s.uniforms.uName={value:nameT()};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uRest,uHead;varying vec4 vRest;varying vec3 vHead;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHead=(uHead*vec4(position,1.)).xyz;vRest=vec4((uRest*vec4(position,1.)).xyz,normalize(mat3(uRest)*normal).z);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uName;uniform float uBlink;varying vec4 vRest;varying vec3 vHead;\n'+CLOSE).replace('#include <map_fragment>','#include <map_fragment>\n'+tone).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+WET).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=mix(totalEmissiveRadiance,eyeC*.5,eyeA);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,eyeA);');}};m.customProgramCacheKey=()=>'cast'+(tone?1:0);}
// Volt's own colours: the pictures on her model are right, but bright light bleaches grey fur to white. This holds the greys down and leaves the pale muzzle and the blues
const VOLT=`float vl=dot(diffuseColor.rgb,vec3(.3,.59,.11));if(diffuseColor.b<diffuseColor.r*1.25)diffuseColor.rgb=mix(diffuseColor.rgb,vl*vec3(.95,.99,1.08),.7);diffuseColor.rgb*=clamp(1.12*pow(max(vl,.001),.72),.3,.9);
  vec2 nu=vec2(.5-vRest.x/.23,(vRest.y-.088)/.054+.5);if(vRest.w<-.2&&vRest.z<0.&&nu.x>0.&&nu.x<1.&&nu.y>0.&&nu.y<1.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.46,.5),texture2D(uName,nu).a*.9);
  float cloth=(1.-smoothstep(.06,.12,vl))*(1.-smoothstep(-.02,.03,vHead.y));vec3 eyeC=vec3(0.);float eyeA=0.;eye(diffuseColor.rgb,eyeC,eyeA);`;
// her eyes, drawn in code because the model's own are a smear up close: iris, pupil, dark rim, a catchlight, and a lid that comes down (blink)
const HEAD={value:new THREE.Matrix4()},BLINK={value:0};export const blink=k=>{BLINK.value=k;};
const CLOSE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void eye(inout vec3 c,out vec3 g,out float a){g=vec3(0.);a=0.;vec3 e=vec3(abs(vHead.x)-.0505,vHead.y-.1305,vHead.z-.149);if(dot(e,e)>.0007)return;vec2 p=vec2(e.x*1.08,e.y);float r=length(p)/.0098,A=atan(p.y,p.x);
  float lid=.0082*(1.-1.9*uBlink)-p.x*p.x*34.,open=smoothstep(-.0006,.0006,lid-p.y)*smoothstep(-.0006,.0006,p.y+.0086-p.x*p.x*30.);float in_=1.-smoothstep(.93,1.02,r);
  vec3 iris=mix(vec3(.1,.5,.95),vec3(.01,.1,.36),smoothstep(.35,.95,r))*(.75+.5*n3(vec3(A*7.,r*2.,3.)));iris=mix(iris,vec3(.002),1.-smoothstep(.34,.42,r));iris*=1.-.85*smoothstep(.8,.98,r);iris*=.6+.4*smoothstep(.007,-.002,p.y);
  float glint=1.-smoothstep(.0011,.0019,length(p-vec2(.0026*sign(vHead.x)-.001,.0038)));iris=mix(iris,vec3(1.),glint);a=in_*open;c=mix(c,iris,a);g=iris*(.35+glint*2.);
  float near=1.-smoothstep(.95,1.5,length(p/vec2(.0125,.0095)));c=mix(c,vec3(.17,.175,.19),near*(1.-open)*step(lid,p.y)*smoothstep(.02,.12,uBlink));c=mix(c,vec3(.006),near*(1.-smoothstep(.0005,.0014,abs(p.y-lid)))*.9);}`;
// rain on leather: a fine grain, and drops that sit on it
const WET=`if(cloth>.01&&vViewPosition.z<4.){vec3 w=vRest.xyz,G=vec3(0.);float near=1.-smoothstep(1.1,2.6,vViewPosition.z),dr=0.;vec3 q=w/.0125,c=floor(q);float rr=.1+.15*h3(c+21.);vec3 d=q-c-.3-.4*vec3(h3(c),h3(c+7.),h3(c+13.));
  if(h3(c+31.)>.55&&dot(d,d)<rr*rr){dr=1.;G=-d/rr*.9;}else{vec3 k=w*520.;float n=n3(k);G=(vec3(n3(k+vec3(.4,0,0)),n3(k+vec3(0,.4,0)),n3(k+vec3(0,0,.4)))-n)*.55;}G*=cloth*near;
  vec3 vp=-vViewPosition,sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);if(abs(dt)>1e-12)normal=normalize(normal-(dot(G,dFdx(w))*r1+dot(G,dFdy(w))*r2)/dt);roughnessFactor=mix(roughnessFactor,mix(max(roughnessFactor,.34),.1,dr),cloth*near);}`;
// the name on the back of her jacket. uRest takes a point of the model to where it sits from her chest bone, so the name is part of the jacket and folds with it
const REST={value:new THREE.Matrix4()};let nameTex;const nameT=()=>{if(nameTex)return nameTex;const c=document.createElement('canvas');c.width=512;c.height=116;const x=c.getContext('2d');x.font='bold 104px "Arial Narrow",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText('VOLT',168,62,300);x.fillText('9',468,62);x.lineWidth=13;x.strokeStyle='#fff';for(const X of[336,384]){x.beginPath();x.moveTo(X,98);x.lineTo(X+44,22);x.stroke();}nameTex=new THREE.CanvasTexture(c);nameTex.anisotropy=8;nameTex.generateMipmaps=true;nameTex.minFilter=THREE.LinearMipmapLinearFilter;return nameTex;};
/* parts: the game's moving groups (body, head, armL...). M: what initMotion returned. */
export async function makeActor(name,{renderer,rim,parts,M,head=1,pre='',hang=.86}){
  const g=await load(name),root=clone(g.scene),b={};let skin;root.traverse(o=>{if(o.isBone)b[o.name]=o;if(o.isSkinnedMesh)skin=o;});
  const mt=skin.material;if(!mt.envMap){mt.envMap=neonEnv(renderer);dress(mt,rim,name==='volt'?VOLT:'');}for(const t of[mt.map,mt.normalMap])if(t)t.anisotropy=4;bound(skin);b.head.scale.setScalar(head);
  root.updateMatrixWorld(true);const at={},rest={};for(const k in b)at[k]=b[k].getWorldPosition(new THREE.Vector3());const hip0=b.hips.position.clone();
  // the model was made with its arms held out; this turns them to hang, which is where every move starts from
  const len={};for(const s of['L','R']){const d=at['fore'+s].clone().sub(at['arm'+s]);rest[s]=new THREE.Quaternion().setFromAxisAngle(Z,(-Math.PI/2-Math.atan2(d.y,d.x))*hang);rest['i'+s]=rest[s].clone().invert();len['a'+s]=d.length();len['f'+s]=at['hand'+s].distanceTo(at['fore'+s]);}
  const thigh=at.legR.distanceTo(at.shinR),shin=at.shinR.distanceTo(at.footR);
  if(M.leg&&!pre){M.leg.L=(thigh+shin)/2;M.leg.H=(thigh+shin)*.992;}
  const tail=b.tail1&&{r:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(at.tail3.x-at.tail1.x,at.tail1.z-at.tail3.z)*.85)};
  function update(){const P=parts,B=M.bend,body=P.body;if(name==='volt'){const k=skin.skeleton;REST.value.multiplyMatrices(k.boneInverses[k.bones.indexOf(b.chest)],skin.bindMatrix);HEAD.value.multiplyMatrices(k.boneInverses[k.bones.indexOf(b.head)],skin.bindMatrix);}
    b.hips.position.set(hip0.x+(M.sway||0),hip0.y+(M.sink||0),hip0.z);if(body)root.scale.copy(body.scale);
    b.spine.quaternion.copy(ID);if(body)b.spine.quaternion.slerp(body.quaternion,.5);b.chest.quaternion.copy(b.spine.quaternion);b.head.quaternion.copy(P.head.quaternion);
    for(const s of['L','R']){b['arm'+s].quaternion.copy(P['arm'+s].quaternion).multiply(rest[s]);
      b['fore'+s].quaternion.copy(rest['i'+s]).multiply(q1.setFromEuler(e1.set(B[pre+'arm'+s].value.x,B[pre+'arm'+s].value.y,0))).multiply(rest[s]);
      const L=P['leg'+s],k=B[pre+'leg'+s].value.x;b['leg'+s].quaternion.copy(L.quaternion);b['shin'+s].rotation.set(k,0,0);const toe=M.toe?M.toe[s]:0;b['foot'+s].rotation.set(-(L.rotation.x+k)*.8*(1-Math.min(1,toe*1.4))+toe,0,-L.rotation.z);}
    if(tail){const t=P.tail.rotation,v=B.tail.value;b.tail1.quaternion.setFromEuler(e1.set(t.x*.8-v.x*.25+.25,t.y+v.y*.3,0)).multiply(tail.r);for(const k of['tail2','tail3'])b[k].quaternion.copy(q1.copy(tail.r).invert()).multiply(q2.setFromEuler(e1.set(-v.x*.4+.16,v.y*.42,0))).multiply(tail.r);}}
  // put a hand on something (a point in the actor's own space): turn the shoulder, bend the elbow out to the side
  function reach(s,p,k){const A=b['arm'+s],F=b['fore'+s],a=len['a'+s],f=len['f'+s];root.updateMatrixWorld(true);A.getWorldPosition(v1);v2.copy(p);root.localToWorld(v2);b.chest.worldToLocal(v1);b.chest.worldToLocal(v2);v2.sub(v1);
    const d=Math.min(v2.length(),(a+f)*.995);v2.normalize();const ca=(a*a+d*d-f*f)/(2*a*d),sa=Math.sqrt(Math.max(0,1-ca*ca));
    v3.set(s==='L'?-.75:.75,-1,-.1).addScaledVector(v2,-v3.dot(v2)).normalize();v4.copy(v2).multiplyScalar(ca).addScaledVector(v3,sa); // upper arm direction
    const u=v1.copy(at['fore'+s]).sub(at['arm'+s]).normalize();q1.setFromUnitVectors(u,v4);A.quaternion.slerp(q1,k);
    v3.copy(v2).multiplyScalar(d).addScaledVector(v4,-a).normalize().applyQuaternion(q2.copy(q1).invert());u.copy(at['hand'+s]).sub(at['fore'+s]).normalize();F.quaternion.slerp(q2.setFromUnitVectors(u,v3),k);}
  enlist(name,skin);update();return {root,skin,bones:b,update,reach,mat:mt};}
// Volt, standing. Turn her parts like the old model's, then call update().
export async function makeVolt(renderer,own){const parts=own?own.parts:{},bend=own?own.M.bend:{};if(!own)for(const k of['body','head','armL','armR','legL','legR','tail']){parts[k]=new THREE.Group();bend[k]={value:new THREE.Vector2()};}
  bend.armL.value.x=-.35;bend.armR.value.x=-.35;const a=await makeActor('volt',{renderer,rim:{value:.9},parts,M:own?own.M:{bend},head:1.12});a.mat.emissive.set(0x5cc4ff);a.mat.emissiveIntensity=1.5;a.mat.envMapIntensity=.45;
  const root=new THREE.Group();root.add(a.root);return {root,parts,bend,update:a.update,actor:a};}
