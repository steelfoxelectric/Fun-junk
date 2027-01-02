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
export function enlist(name,mesh){cast.push({name,mesh,light:look(mesh)});if(sharp.on)dressUp([name]);}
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
    ${tone?'rm=min(rm,pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),2.6)*1.25)*(1.-sock);outgoingLight*=(1.-.88*ink)*(1.-.06*dim);':''}
    outgoingLight+=diffuseColor.rgb*(.16+.16*max(normal.y,0.))+rm*uRim*(normal.x>0.?rA:rB)*(.35+diffuseColor.rgb);
    #include <opaque_fragment>`);if(tone){s.uniforms.uRest=REST;s.uniforms.uHead=HEAD;s.uniforms.uBlink=BLINK;s.uniforms.uName={value:nameT()};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uRest,uHead;varying vec4 vRest;varying vec3 vHead;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvHead=(uHead*vec4(position,1.)).xyz;vRest=vec4((uRest*vec4(position,1.)).xyz,normalize(mat3(uRest)*normal).z);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uName;uniform float uBlink;varying vec4 vRest;varying vec3 vHead;\n'+NOISE).replace('#include <map_fragment>','#include <map_fragment>\n'+tone).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+WET).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=mix(mix(totalEmissiveRadiance,vec3(.02,.5,1.1)*aln,arm),eyeC*.16,eyeA);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,max(roughnessFactor,.7),step(.9,H.y)*(1.-cloth)),.2,eyeA);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=cloth;');}};m.customProgramCacheKey=()=>'cast'+(tone?1:0);}
// Been in a fire. Returns {value: 0..1}. Fur chars in patches that spread until they meet, the edges of them still glow a little, and what is left between is singed
export function scorch(m){const burn={value:0},ember={value:.35},was=m.onBeforeCompile,key=m.customProgramCacheKey();m.userData={...m.userData,burn,ember};m.onBeforeCompile=(s,r)=>{was(s,r);s.uniforms.uBurn=burn;s.uniforms.uEmber=ember; // the models store their points as whole numbers up to 16383; key: or it would share the clean bear's shader
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBurn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBurn=position*(2./16383.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uBurn,uEmber;varying vec3 vBurn;float bH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
float bN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(bH(i),bH(i+vec3(1,0,0)),f.x),mix(bH(i+vec3(0,1,0)),bH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bH(i+vec3(0,0,1)),bH(i+vec3(1,0,1)),f.x),mix(bH(i+vec3(0,1,1)),bH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bAmt(){vec3 p=vBurn;return bN(p*4.6)*.5+bN(p*13.)*.32+bN(p*41.)*.18;}`).replace('#include <map_fragment>',`#include <map_fragment>
float bA=bAmt(),bC=smoothstep(-.04,.09,uBurn*.62-bA);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.46,.42),uBurn);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.015,.016)+diffuseColor.rgb*.1,bC);`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=vec3(1.,.2,.03)*uEmber*smoothstep(.035,.0,abs(uBurn*.62-bA-.01))*step(.01,uBurn);`);};m.customProgramCacheKey=()=>key+'Burn';return burn;}
// A bear's eyes say who he belongs to (owner, Jan 2): red while the signal has him, blue when nobody is talking to him. Call it last, after dress() and scorch().
// on: 1 the signal has him .. 0 it doesn't. lit: how brightly they shine, 0 = out. Places are in the guard model's own measure, his camera eye and then the button; the button only turns red
export function listens(m,on=1,lit=.5,each=''){const U={on:{value:on},lit:{value:lit}},was=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{was(s,r);s.uniforms.uOnAir=U.on;s.uniforms.uEyeLit=U.lit;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vEye;'+(each?'varying float vOnAir;attribute vec3 aE;':'')).replace('#include <begin_vertex>',()=>'#include <begin_vertex>\nvEye='+(each?'aE;vOnAir='+each+';':'position*(2./16383.);')); // each: many bears in one go, each with a say of his own
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+(each?'':'uniform float uOnAir;')+'uniform float uEyeLit;varying vec3 vEye;'+(each?'varying float vOnAir;\n#define uOnAir vOnAir\n':'')).replace('#include <color_fragment>',`#include <color_fragment>
vec3 eT=texture2D(map,vMapUv).rgb;float eF=step(.74,vEye.z),eA=eF*smoothstep(.15,.12,length(vEye.xy-vec2(.967,1.608)))*smoothstep(.0,.05,eT.r-1.7*max(eT.g,eT.b)),eB=eF*smoothstep(.12,.10,length(vEye.xy-vec2(.645,1.585)))*smoothstep(.02,.12,eT.b-1.7*eT.r);
vec3 eC=mix(vec3(.06,.30,1.)*(eA*eT.r+eB*eT.b*1.2),vec3(1.,.012,.008)*(eA*eT.r+eB*eT.b*1.6),uOnAir);float eM_=max(eA,eB);diffuseColor.rgb=mix(diffuseColor.rgb,eC*mix(min(1.,.25+uEyeLit),.1,uOnAir),eM_);`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=mix(totalEmissiveRadiance,eC*uEyeLit*mix(2.2,1.5,uOnAir),eM_);');};m.customProgramCacheKey=()=>key+'Eye'+each;return U;}
// The big one's yellow cups, made into a headset of his own: dark, with a red lamp on each side; and his button eye red like the other one. Yellow earmuffs keep the signal out, and those are Fox's; this one keeps it in
export function ownSet(m){const was=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{was(s,r);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSet;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSet=position*.001;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSet;').replace('#include <color_fragment>',`#include <color_fragment>
float sX=abs(vSet.x-6.63),sA=step(11.5,vSet.y)*smoothstep(2.3,2.6,sX),sY=sA*smoothstep(.36,.46,diffuseColor.g/max(diffuseColor.r,.02))*smoothstep(.12,.3,diffuseColor.r)*(1.-smoothstep(.3,.5,diffuseColor.b/max(diffuseColor.r,.02)));float sL=sA*step(3.3,sX)*smoothstep(.42,.3,length(vSet.yz-vec2(12.95,4.4)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.022,.032)+.05*diffuseColor.r,sY);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.01,.01),sL);
float sB=step(11.5,vSet.y)*step(6.,vSet.z)*smoothstep(1.5,2.2,diffuseColor.b/max(diffuseColor.r,.004));vec3 sC=vec3(1.,.02,.012)*diffuseColor.b*1.6;diffuseColor.rgb=mix(diffuseColor.rgb,sC*.4,sB);`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.3,.03,.02)*sL+sC*sB*.8;');};m.customProgramCacheKey=()=>key+'Set';}
// Volt's face and name, drawn in code over her pictures so they stay sharp up close. Places are in the sculpture's own measure: H on her head, C on her jacket (x to her left, y up, z to the front)
const VOLT=`float sock=0.,ink=0.,dim=0.,eyeA=0.,arm=0.,aln=0.;vec3 eyeC=vec3(0.),H=vHead/1.449+vec3(0.,.905,.03),C=vRest.xyz/1.449+vec3(0.,.745,.04);float vl=dot(diffuseColor.rgb,vec3(.3,.59,.11)),hx=abs(H.x),isH=smoothstep(.898,.902,H.y)*step(.03,H.z);
  {float fur=smoothstep(.02,.06,vl)*(1.-smoothstep(1.5,2.1,diffuseColor.b/max(diffuseColor.r,.001)));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(vl),diffuseColor.rgb,.34)*clamp(1.25*pow(max(vl,.001),.5),.45,1.15),fur);}
  float cloth=(1.-smoothstep(.04,.09,vl))*(1.-smoothstep(.90,.93,H.y));diffuseColor.rgb+=vec3(.004,.005,.008)*cloth;
  // one clean line down each forearm, front and back, over the smeared ones in the picture
  {float ax=abs(C.x),t=clamp((.720-C.y)/.120,0.,1.),in_=smoothstep(.586,.592,C.y)*smoothstep(.722,.712,C.y)*step(.125,ax);arm=in_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.019,.026),in_*smoothstep(1.25,1.6,diffuseColor.b/max(diffuseColor.r,.002)));
    vec2 o=vec2(ax-mix(.150,.196,t),C.z-mix(.020,.042,t));float ln=(o.x-abs(o.y))*.707+.0030*(smoothstep(.36,.40,t)-smoothstep(.62,.66,t));float fw=min(.006,fwidth(ln));aln=smoothstep(.0013+fw,.0007,abs(ln))*step(.006,o.x)*in_*smoothstep(.0,.03,t)*smoothstep(1.,.95,t);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.45,.85),aln);}
  if(C.y>.78&&C.y<.90){vec2 u=vec2(.5-C.x/.112,(C.y-.836)/.0262+.5);float back=step(C.z,.02)*step(vRest.w,-.2);vec2 v=vec2((C.x-.036)/.040,(C.y-.843)/.0098+.5);float chest=step(.05,C.z)*step(.2,vRest.w);
    if(back>0.&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.54,.58),texture2D(uName,u).a*.92);
    if(chest>0.&&v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.59,.63),texture2D(uName,vec2(v.x*.83,v.y)).a*.92);}
  if(isH>0.){vec3 f=diffuseColor.rgb;
  // pale inside her ears and over her lower cheeks, and a soft full brow
  f*=1.+.9*smoothstep(1.015,1.03,H.y)*smoothstep(.045,.055,hx)*smoothstep(.10,.28,vl);f*=1.+.55*smoothstep(.966,.955,H.y)*smoothstep(.16,.34,vl)*step(.91,H.y);
  {float b=(hx-.037)/.0165,by=1.0085-.0075*b*b*(b<0.?1.:.42),bw=.0021*(1.-.55*smoothstep(-.2,1.1,b));f=mix(f,vec3(.030,.032,.042),.9*smoothstep(bw+.0009,bw-.0003,abs(H.y-by))*smoothstep(1.08,.9,abs(b))*step(.05,H.z));}
  // her nose, all of it dark and a little wet, and the white of her muzzle clean below it
  float mz=smoothstep(.085,.115,H.z)*smoothstep(.9575,.945,H.y)*smoothstep(.904,.912,H.y)*max(smoothstep(.914,.918,H.y),smoothstep(.05,.15,vl));f=mix(f,max(f,vec3(.56,.56,.585)*(.93+.14*n3(vec3(vHead.x*190.,vHead.y*80.,vHead.z*50.)))),mz);
  {float sp=smoothstep(.0062,.0040,length(vec2(hx-.0500,H.y-.9525)));f=mix(f,max(f,vec3(.47,.47,.49)),sp);sock=max(sock,sp);} // a speck on her cheek
  float nw=H.y>.944?.0170*sqrt(max(0.,1.-pow((H.y-.944)/.0112,2.))):mix(.0028,.0170,smoothstep(.9330,.9440,H.y));float ns=smoothstep(.0008,-.0006,hx-nw)*smoothstep(.9325,.9335,H.y)*smoothstep(.1425,.1445,H.z);
  f=mix(f,vec3(.016,.017,.022)*(.7+.6*n3(vHead*1100.)),ns);
  // one neat line: down from the nose, then along the lips and up at the corners
  float mu=clamp((.1400-H.z)/.040,0.,1.),my=.9205+.0016*smoothstep(.008,.0,hx)+.0150*pow(mu,1.35),lip=smoothstep(.00125,.0004,abs(H.y-my))*smoothstep(.0985,.103,H.z)*(1.-ns);lip=max(lip,smoothstep(.0009,.0003,hx)*smoothstep(.921,.9222,H.y)*smoothstep(.9345,.9335,H.y)*step(.12,H.z));ink=lip*.8;
  // her eyes: blue nearly all the way across, a round pupil, a little white at the sides, a small shine. The lids are the sculpture's; blinking brings a painted one down over the ball
  vec2 e=vec2(hx,H.y);float k=clamp((e.x-.0213)/.0317,0.,1.),top=.9662+.0208*pow(sin(1.5708*min(1.,k*2.1)),.75)-.0062*pow(max(0.,(k-.48)/.52),1.8),low=.9658-.0008*sin(3.1416*min(1.,k*1.8))+.0150*pow(k,3.);
  float near=step(.0155,e.x)*step(e.x,.062)*step(.957,e.y)*step(e.y,.998)*step(.07,H.z),aa=max(fwidth(e.y),.00018);
  if(near>0.){float lid=mix(top-.0021,low+.0006,uBlink),in_=smoothstep(-aa,aa,top-e.y)*smoothstep(-aa,aa,e.y-low)*smoothstep(.0209,.0216,e.x)*smoothstep(.0531,.0526,e.x),open=in_*smoothstep(-aa,aa,lid-e.y);
    vec2 p=e-vec2(.0352,.9766);float rr=length(p),R=.0102,q=rr/R,A=atan(p.y,p.x),fib=n3(vec3(A*9.,q*1.6,3.))*.6+n3(vec3(A*21.,q*3.,9.))*.4;fib=mix(fib,.5,smoothstep(.06,.2,fwidth(q)));
    vec3 iris=mix(vec3(.035,.27,.62),vec3(.008,.10,.33),smoothstep(.5,.98,q))*(.6+.8*fib);iris+=vec3(.02,.14,.20)*smoothstep(.001,-.007,p.y)*smoothstep(.45,.7,q);iris*=1.-.82*smoothstep(.82,1.,q);iris=mix(iris,vec3(.002),1.-smoothstep(.42,.48,q));
    float sh=clamp(H.x<0.?1.:-1.,-1.,1.);vec2 g=p-vec2(.0026*sh,.0034);float glint=1.-smoothstep(.0013,.0018,length(g)),g2=0.;
    float on=1.-smoothstep(.97,1.03,q);vec3 ball=mix(vec3(.66,.69,.74)*(.5+.5*smoothstep(.0,.007,min(e.x-.0195,.0545-e.x))),iris,on);ball*=.28+.72*smoothstep(.0,.0045,lid-e.y);ball=mix(ball,vec3(.95,.98,1.),max(glint,g2));
    vec3 skin=mix(vec3(.010,.010,.014),vec3(.085,.088,.100),smoothstep(.0008,.0026,e.y-lid));
    // round the eye: dark along the top, drawn out to a point at the outer corner; a thin dark line below
    float rim=smoothstep(.0105,.0070,e.y-top)*smoothstep(-.0012,.0,e.y-top)*smoothstep(.0190,.0225,e.x)*smoothstep(.0610,.054,e.x),und=smoothstep(.0024,.0006,low-e.y)*step(e.y,low+.0008)*step(.021,e.x)*step(e.x,.0535);
    f=mix(f,vec3(.014,.015,.021),max(rim*.55*smoothstep(.0085,.004,e.y-top),und*.85)*(1.-in_));
    f=mix(f,vec3(.030,.033,.045),smoothstep(1.35,1.8,f.b/max(f.r,.002))*smoothstep(.012,.006,abs(e.y-.976))*(1.-in_));f=mix(f,skin,in_);f=mix(f,ball,open);eyeA=open;eyeC=iris*on+vec3(glint+g2)*.5;sock=max(sock,in_);ink*=1.-in_;}
  sock=max(sock,mz*.5);diffuseColor.rgb=mix(f,vec3(.014,.015,.022),ink);eyeA=max(eyeA,ns*.75);eyeC*=step(ns,.5);}`;
// f: a place on Fox's face, measured from his head bone (x to his left, y up, z to the front)
const FACE={value:new THREE.Matrix4()},LID={value:0},FOXLID=`float shut_=0.;{float x=abs(vFace.x),y=vFace.y;if(uLid>.02&&vFace.z>.06&&x>.02&&x<.11&&y>.11&&y<.165){
  // k: 0 at the inner corner, 1 at the outer. The lid comes down from top to low, and ends in a dark line of lashes
  float k=(x-.033)/.056,q=clamp(k,0.,1.),low=.1254+.010*q-.0050*sin(3.1416*q),top=.1290+.0100*q+.0185*pow(sin(3.1416*q),.7),edge=mix(top,low,min(1.,uLid)),in_=smoothstep(-.05,.10,k)*smoothstep(1.05,.90,k);
  float lid=in_*smoothstep(-.0006,.0006,y-edge)*smoothstep(.0035,-.0010,y-top),st=.86+.28*fract(sin(dot(floor(vec2(x*900.+y*260.,y*130.)),vec2(12.99,78.23)))*43758.5);
  shut_=lid;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.40,.145,.040),vec3(.25,.08,.024),smoothstep(.006,.022,y-low))*mix(1.,st,.35),lid);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.010,.008),in_*smoothstep(.0018,.0008,abs(y-edge+.0006))*smoothstep(.02,.2,uLid));}}`;
function eyelids(m){const was=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{was(s,r);s.uniforms.uFace=FACE;s.uniforms.uLid=LID;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uFace;varying vec3 vFace;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=(uFace*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uLid;varying vec3 vFace;').replace('#include <map_fragment>','#include <map_fragment>\n'+FOXLID).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize(vNormal),shut_));').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.85,shut_);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-shut_;');};m.customProgramCacheKey=()=>'castF';}
const HEAD={value:new THREE.Matrix4()},BLINK={value:0};export const blink=k=>{BLINK.value=k;};
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// rain on leather: a fine grain, and drops that sit on it
const WET=`if(sock>0.)normal=normalize(mix(normal,normalize(vNormal),sock*.85));if(cloth>.01&&vViewPosition.z<2.6){vec3 w=vRest.xyz,G=vec3(0.);float near=1.-smoothstep(1.1,2.6,vViewPosition.z),dr=0.;vec3 q=w/.0125,c=floor(q);float rr=.1+.15*h3(c+21.);vec3 d=q-c-.3-.4*vec3(h3(c),h3(c+7.),h3(c+13.));
  if(h3(c+31.)>.55&&dot(d,d)<rr*rr){dr=1.;G=-d/rr*.9;}else{vec3 k=w*520.;float n=n3(k);G=(vec3(n3(k+vec3(.4,0,0)),n3(k+vec3(0,.4,0)),n3(k+vec3(0,0,.4)))-n)*.55;}G*=cloth*near;
  vec3 vp=-vViewPosition,sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);if(abs(dt)>1e-12)normal=normalize(normal-(dot(G,dFdx(w))*r1+dot(G,dFdy(w))*r2)/dt);roughnessFactor=mix(roughnessFactor,mix(max(roughnessFactor,.34),.1,dr),cloth*near);}`;
// the name on the back of her jacket and, without the 9, on her chest. uRest takes a point of the model to where it sits from her chest bone, so the name is part of the jacket and folds with it
const REST={value:new THREE.Matrix4()};let nameTex;const nameT=()=>{if(nameTex)return nameTex;const c=document.createElement('canvas');c.width=512;c.height=116;const x=c.getContext('2d');x.font='bold 104px "Arial Narrow",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText('VOLT',168,62,300);x.fillText('9',468,62);x.lineWidth=13;x.strokeStyle='#fff';for(const X of[336,384]){x.beginPath();x.moveTo(X,98);x.lineTo(X+44,22);x.stroke();}nameTex=new THREE.CanvasTexture(c);nameTex.anisotropy=8;nameTex.generateMipmaps=true;nameTex.minFilter=THREE.LinearMipmapLinearFilter;return nameTex;};
/* parts: the game's moving groups (body, head, armL...). M: what initMotion returned. */
// Fox's eyes are painted on, so his lids are drawn over them on his own face (FOXLID). He blinks by himself; close(k) shuts them for a scene
function lids(){let want=0,next=0,at=-1;return{close(k){want=k;},update(){const t=performance.now()/1000;if(t>next){at=t;next=t+(Math.random()<.18?.32:2.2+Math.random()*3.4);}const u=(t-at)/.17,b=u>0&&u<1?Math.sin(Math.PI*Math.min(1,u*1.15)):0;LID.value=Math.max(want,b);}};}
export async function makeActor(name,{renderer,rim,parts,M,head=1,pre='',hang=.86}){
  const g=await load(name),root=clone(g.scene),b={};let skin;root.traverse(o=>{if(o.isBone)b[o.name]=o;if(o.isSkinnedMesh)skin=o;});
  const mt=skin.material;if(!mt.envMap){mt.envMap=neonEnv(renderer);dress(mt,rim,name==='volt'?VOLT:'');if(name==='fox')eyelids(mt);}for(const t of[mt.map,mt.normalMap])if(t)t.anisotropy=4;bound(skin);b.head.scale.setScalar(head);
  root.updateMatrixWorld(true);const at={},rest={};for(const k in b)at[k]=b[k].getWorldPosition(new THREE.Vector3());const hip0=b.hips.position.clone();
  // the model was made with its arms held out; this turns them to hang, which is where every move starts from
  const len={};for(const s of['L','R']){const d=at['fore'+s].clone().sub(at['arm'+s]);rest[s]=new THREE.Quaternion().setFromAxisAngle(Z,(-Math.PI/2-Math.atan2(d.y,d.x))*hang);rest['i'+s]=rest[s].clone().invert();len['a'+s]=d.length();len['f'+s]=at['hand'+s].distanceTo(at['fore'+s]);}
  const thigh=at.legR.distanceTo(at.shinR),shin=at.shinR.distanceTo(at.footR);
  if(M.leg&&!pre){M.leg.L=(thigh+shin)/2;M.leg.H=(thigh+shin)*.992;}
  const tail=b.tail1&&{r:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(at.tail3.x-at.tail1.x,at.tail1.z-at.tail3.z)*.85)};
  const earP=new THREE.Vector3(at.head.x+(at.armR.x<0?-.22:.22),at.head.y+.0,at.head.z+.12),earT=new THREE.Vector3(),earQ=new THREE.Vector3(),lid=name==='fox'?lids():null;
  function update(){if(lid){lid.update();const k=skin.skeleton;FACE.value.multiplyMatrices(k.boneInverses[k.bones.indexOf(b.head)],skin.bindMatrix);}const P=parts,B=M.bend,body=P.body;if(name==='volt'){const k=skin.skeleton;REST.value.multiplyMatrices(k.boneInverses[k.bones.indexOf(b.chest)],skin.bindMatrix);HEAD.value.multiplyMatrices(k.boneInverses[k.bones.indexOf(b.head)],skin.bindMatrix);}
    b.hips.position.set(hip0.x+(M.sway||0),hip0.y+(M.sink||0),hip0.z);if(body)root.scale.copy(body.scale);
    b.spine.quaternion.copy(ID);if(body)b.spine.quaternion.slerp(body.quaternion,.5);b.chest.quaternion.copy(b.spine.quaternion);b.head.quaternion.copy(P.head.quaternion);
    // her hips swing under her: everything hanging from them turns back by as much, so the feet stay where they were put
    const tip=M.hip||0;if(name==='volt'){b.hips.quaternion.setFromAxisAngle(Z,tip);b.spine.quaternion.premultiply(q1.setFromAxisAngle(Z,-tip));}
    for(const s of['L','R']){b['arm'+s].quaternion.copy(P['arm'+s].quaternion).multiply(rest[s]);
      b['fore'+s].quaternion.copy(rest['i'+s]).multiply(q1.setFromEuler(e1.set(B[pre+'arm'+s].value.x,B[pre+'arm'+s].value.y,0))).multiply(rest[s]);
      const L=P['leg'+s],k=B[pre+'leg'+s].value.x;b['leg'+s].quaternion.copy(L.quaternion);if(tip)b['leg'+s].quaternion.premultiply(q1.setFromAxisAngle(Z,-tip));b['shin'+s].rotation.set(k,0,0);const toe=M.toe?M.toe[s]:0;b['foot'+s].rotation.set(-(L.rotation.x+k)*.8*(1-Math.min(1,toe*1.4))+toe,0,-L.rotation.z);}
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
  bend.armL.value.x=-.35;bend.armR.value.x=-.35;const a=await makeActor('volt',{renderer,rim:{value:.9},parts,M:own?own.M:{bend}});a.mat.emissive.set(0x5cc4ff);a.mat.emissiveIntensity=1.5;a.mat.envMapIntensity=1.1;
  {const h=headset();h.position.set(0,.058,-.012);h.scale.set(.585,.42,.42);a.bones.head.add(h);}
  const root=new THREE.Group();root.add(a.root);return {root,parts,bend,update:a.update,actor:a};}
