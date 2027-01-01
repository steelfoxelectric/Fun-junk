// Fox's yellow earmuffs. He wears them to bed because of the drums next door, so the bears' signal does not get in: that is why he is awake. Volt talks to him through them from Chapter 1 on.
import * as THREE from 'three';
// Somebody is talking in them: the little light on the aerial and a thin line around each cup come up in blue and flicker with the words. Blue is Volt, red is Fuzz Tech. No rings in the air: those are the bears' signal
const BLUE=new THREE.Color(0x5ad8ff),OFF=new THREE.Color(0x1c4252),led=new THREE.MeshBasicMaterial({color:OFF.clone()}),line=new THREE.MeshBasicMaterial({color:BLUE,transparent:true,opacity:0,depthWrite:false}),halo=new THREE.SpriteMaterial({color:BLUE,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
let lit=0,talkT=0;
export function earTalk(on,dt){talkT+=dt;lit+=((on?1:0)-lit)*(1-Math.exp(-(on?16:7)*dt));const v=lit*(.5+.5*Math.abs(Math.sin(talkT*8.3)*Math.sin(talkT*5.1+1)));led.color.copy(OFF).lerp(BLUE,Math.min(1,v*1.4));line.opacity=v;halo.opacity=.26*v;}
export function earmuffs(singed=false){const g=new THREE.Group();g.name='earmuffs';g.userData.keep=true;const S=new THREE.SphereGeometry(1,18,14),L=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o}),add=(q,m,x,y,z,a=1,b=a,c=a)=>{const o=new THREE.Mesh(q,m);o.position.set(x,y,z);o.scale.set(a,b,c);g.add(o);return o;};
  const y=L(0xffb020),d=L(0x20242e),burn=L(0x3a2a16);if(!halo.map){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(.35,'rgba(255,255,255,.28)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64);halo.map=new THREE.CanvasTexture(c);}
  for(const s of[-1,1]){add(S,d,s*.262,.05,0,.05,.135,.135);add(S,y,s*.3,.05,0,.065,.12,.12);{const r=add(new THREE.TorusGeometry(.088,.009,8,30),line,s*.343,.05,0);r.rotation.y=Math.PI/2;r.renderOrder=2;const h=new THREE.Sprite(halo);h.position.set(s*.37,.05,0);h.scale.setScalar(.44);g.add(h);}if(singed)add(S,burn,s*.318,.05+s*.045,-.035,.05,.062,.07);}
  add(new THREE.TorusGeometry(.3,.026,8,22,Math.PI),d,0,.07,0);add(new THREE.CylinderGeometry(.007,.007,.17,8),d,.31,.21,-.02);add(S,led,.31,.3,-.02,.017); // the little aerial Volt gets in on
  return g;}

// Volt's own pair, for work: small, black, a thin blue line round each cup. She had them on by luck the night it started, which is why she is awake
export function headset(){const g=new THREE.Group();g.name='headset';g.userData.keep=true;const d=new THREE.MeshStandardMaterial({color:0x20252f,roughness:.42,metalness:.35}),pad=new THREE.MeshLambertMaterial({color:0x0d0f14}),blue=new THREE.MeshBasicMaterial({color:BLUE}),C=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,28).rotateZ(Math.PI/2),add=(q,m,x,y,z)=>{const o=new THREE.Mesh(q,m);o.position.set(x,y,z);g.add(o);return o;};
  for(const s of[-1,1]){const k=s<0;add(C(.06,.06,.03),pad,s*.2,0,0);add(C(k?.05:.058,k?.058:.05,.028),d,s*.225,0,0);add(new THREE.TorusGeometry(.039,.0045,8,28).rotateY(Math.PI/2),blue,s*.24,0,0).renderOrder=1;}
  add(new THREE.TorusGeometry(.218,.0105,8,32,Math.PI),d,0,.045,0).scale.y=.85;
  return g;}

// the bears' signal closing in on his head. off: the earmuffs are on, so it cannot get in and slides away over the top
export function headRings(parent){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),q=x.createRadialGradient(128,128,96,128,128,127);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.7,'rgba(255,255,255,.45)');q.addColorStop(.85,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,256,256);const T=new THREE.CanvasTexture(c);
  const L=[0,1,2].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T,color:0xff3a2c,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,fog:false}));s.visible=false;s.renderOrder=6;parent.add(s);return s;});
  return{hide(){for(const s of L)s.visible=false;},at(p,t,k,off){L.forEach((o,n)=>{const f=(t/2.4+n/3)%1;o.visible=k>.01;let s=1.9*(1-f),y=0,a=Math.sin(Math.PI*Math.min(1,f*1.12));if(off&&s<.72){const u=(.72-s)/.72;s=.72+.35*u;y=.5*u;a=(1-u)**1.5;}o.position.set(p[0],p[1]+y,p[2]);o.scale.setScalar(Math.max(.01,s));o.material.opacity=.5*k*Math.max(0,a);});}};}
