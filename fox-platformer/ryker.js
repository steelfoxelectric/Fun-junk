// Ryker, the man asleep against the back of Fox's car (Chapter 5). One model with bones: arms up while he sleeps, down once he is awake. He is also the customer who phones after Chapter 4.
import * as THREE from 'three';
import {makeActor} from './cast.js';
// His model was made asleep, with sculpted lids and open fingers. Two things are added in its own shader, so they follow the skin exactly:
// EYES: drawn on the closed lids themselves (nothing sticks out of his face). uLid 0 shut .. 1 open
// GRIP: the fingers roll shut round whatever runs through GRIP_AT, and the thumb closes over it. uGrip 0 open .. 1 shut
const LID={value:0},GRIPS={value:0},uH={value:new THREE.Matrix4()},uL={value:new THREE.Matrix4()},uR={value:new THREE.Matrix4()},uLi={value:new THREE.Matrix4()},uRi={value:new THREE.Matrix4()};
export const GRIP_AT=[.026,-.037,.05]; // the middle of the closed hand, from the wrist (the right hand is the mirror image: x turned round)
const CURL=`uniform mat4 uHead,uL,uR,uLi,uRi;uniform float uGrip;varying vec3 vHd;vec3 gP;
void fist(mat4 M,mat4 I,float sd,inout vec3 p,inout vec3 n){vec3 h=(M*vec4(p,1.)).xyz;h.x*=sd;if(h.y>.03||h.x<-.13||h.x>.06||h.z<-.06||h.z>.15||h.y<-.14)return;vec3 m=normalize(mat3(M)*n);m.x*=sd;
  float th=smoothstep(-.014,.002,h.x)*smoothstep(.03,.05,h.z);
  float y0=-.026-.16*(h.z-.04),s=max(0.,y0-h.y)*(1.-th),R=.031,x0=-.056,a=uGrip*s/R;
  if(s>0.){float C=x0+R/max(uGrip,.02),r=C-h.x,c,q;a=min(a,2.75);c=cos(a);q=sin(a);h.x=C-r*c;h.y=y0-r*q;m.xy=vec2(m.x*c-m.y*q,m.x*q+m.y*c);}
  if(th>0.){float b=-.62*th*uGrip*smoothstep(.02,-.015,h.y);vec2 d=h.xy-vec2(.018,.012);float c=cos(b),q=sin(b);h.xy=vec2(.018,.012)+vec2(d.x*c-d.y*q,d.x*q+d.y*c);m.xy=vec2(m.x*c-m.y*q,m.x*q+m.y*c);h.y-=.012*th*uGrip;}
  h.x*=sd;m.x*=sd;p=(I*vec4(h,1.)).xyz;n=normalize(mat3(I)*m);}
`,EYE=`uniform float uLid;varying vec3 vHd;
void rkEye(inout vec3 c,out float a,out vec3 g){a=0.;g=vec3(0.);if(uLid<.02||vHd.z<.12)return;float sd=sign(vHd.x);vec2 k=vec2(abs(vHd.x)-.0632,vHd.z-.186);float u=k.x*.94-k.y*.34,v=vHd.y-.1845-u*.13;
  float t=u/.022;if(abs(t)>1.5||abs(v)>.022)return;float arc=max(0.,1.-t*t),up=-.0016*arc+.0126*pow(arc,.6)*uLid,lo=-.0016*arc-.0062*pow(arc,.75)*min(1.,uLid*1.4);
  float d=min(up-v,v-lo),px=max(fwidth(v),.0002),in_=smoothstep(-px*.5,px*.5,d)*step(abs(t),1.),line=(1.-smoothstep(.0,.0034,-d))*(1.-smoothstep(1.,1.25,abs(t)));
  vec2 q=vec2(u-.0005,v-.002);float r=length(q)/.0118,A=atan(q.y,q.x);vec3 ball=mix(vec3(.13,.1,.085),vec3(.05,.035,.03),smoothstep(.55,1.,abs(t)));
  vec3 iris=mix(vec3(.27,.125,.045),vec3(.085,.034,.013),smoothstep(.45,1.,r))*(.85+.15*sin(A*23.)*sin(A*9.+2.));iris=mix(iris,vec3(.004),1.-smoothstep(.44,.52,r));ball=mix(ball,iris,1.-smoothstep(.95,1.06,r));
  ball*=.3+.7*smoothstep(0.,.0055,up-v);float gl=1.-smoothstep(.0014,.0022,length(vec2(vHd.x-sd*.0632-.0034,v-.0062)));
  c=mix(c,vec3(.012,.009,.008),line*.85);c=mix(c,ball,in_);c=mix(c,vec3(.95),gl*in_);a=in_;g=(iris*(1.-smoothstep(.95,1.06,r))*.22+vec3(gl*.45))*in_;}
`;
function skin(a){const m=a.mat,was=m.onBeforeCompile,M=(u,b)=>{const k=a.skin.skeleton;u.value.multiplyMatrices(k.boneInverses[k.bones.indexOf(a.bones[b])],a.skin.bindMatrix);};
  a.skin.onBeforeRender=()=>{M(uH,'head');M(uL,'handL');M(uR,'handR');uLi.value.copy(uL.value).invert();uRi.value.copy(uR.value).invert();};
  if(m.userData.ryker)return;m.userData.ryker=true;m.onBeforeCompile=(s,r)=>{was(s,r);Object.assign(s.uniforms,{uHead:uH,uL,uR,uLi,uRi,uGrip:GRIPS,uLid:LID});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+CURL).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\ngP=position;vHd=(uHead*vec4(position,1.)).xyz;if(uGrip>.01){fist(uL,uLi,1.,gP,objectNormal);fist(uR,uRi,-1.,gP,objectNormal);}').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=gP;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+EYE).replace('#include <map_fragment>','#include <map_fragment>\nfloat reA;vec3 reG;rkEye(diffuseColor.rgb,reA,reG);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.16,reA);').replace('#include <normal_fragment_maps>','vec3 reN=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,reN,reA));').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=reG;');};
  m.customProgramCacheKey=()=>'castRyker';m.needsUpdate=true;}
// his eyes, his grip and the earmuffs Fox hands him, on a Ryker that has just loaded
export function rykerFace(a){skin(a);LID.value=GRIPS.value=0;
  // the earmuffs Fox hands him
  const g=new THREE.SphereGeometry(1,16,12),muffs=new THREE.Group(),y=new THREE.MeshStandardMaterial({color:0xffb020,roughness:.6}),d=new THREE.MeshStandardMaterial({color:0x20242e,roughness:.8});for(const s of[-1,1]){const m=new THREE.Mesh(g,y);m.scale.set(.045,.075,.075);m.position.set(s*.178,.16,.02);muffs.add(m);}const band=new THREE.Mesh(new THREE.TorusGeometry(.19,.016,6,18,Math.PI),d);band.position.set(0,.17,.02);band.scale.y=1.12;muffs.add(band);a.bones.head.add(muffs);
  return{muffs,look(o){LID.value=o<.02?0:o;}};}
export async function makeRyker(renderer,shadow){
  const parts={},bend={};for(const k of['body','head','armL','armR','legL','legR','tail']){parts[k]=new THREE.Group();bend[k]={value:new THREE.Vector2()};}
  const M={bend,sink:0,sway:0},a=await makeActor('ryker',{renderer,rim:{value:.5},parts,M,hang:.93}),root=new THREE.Group();root.add(a.root);a.mat.envMapIntensity=.5;a.skin.castShadow=a.skin.receiveShadow=!!shadow;
  const {muffs,look}=rykerFace(a);
  // awake 0..1, step = how far through his stride, stride 0..1, look: nod and turn of the head
  function pose({awake=0,step=0,stride=0,nod=0,turn=0,blink=0,ears=false,bump=0}){const s=Math.sin(step),z=1-awake,L=(v,w)=>v*z+w*awake;
    parts.body.rotation.set(.03+bump*.05,0,Math.sin(step*.5)*.05*z);parts.head.rotation.set(L(.22-bump*.12,nod),turn*awake,Math.sin(step*.5)*.08*z);
    parts.armL.rotation.set(L(-1.42+.04*s,-.12+s*.3*stride),0,L(.06,.1));parts.armR.rotation.set(L(-1.34-.04*s,-.12-s*.3*stride),0,L(-.06,-.1));bend.armL.value.x=L(-.1,-.25);bend.armR.value.x=L(-.18,-.25);
    for(const[k,q]of[['legL',s],['legR',-s]]){parts[k].rotation.x=-q*.42*stride;bend[k].value.x=Math.max(0,Math.cos(step+(k==='legL'?0:Math.PI)))*.7*stride;}
    parts.tail.rotation.set(.1,Math.sin(step*.5)*.12,0);look(Math.max(0,Math.min(1,(awake-.25)*2))*(1-blink));muffs.visible=ears;a.update();}
  pose({});return{root,pose,bones:a.bones,reach:a.reach,grip(k){GRIPS.value=k;}};}
