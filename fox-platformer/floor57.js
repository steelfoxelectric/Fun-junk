// The 57th Floor: between Chapter 4 and the roof you play Volt. The roof door is locked, and only her old badge opens it. Fox is in her ear and can see nothing. Script: the owner's, Jan 1.
// Until she gets to her desk she has no weapon. What she kept in the drawer is in gear.js. A light switch makes no sound, and a bear will always walk over to put the light back on. Her badge opens doors, and the building says hello to her out loud.
// set57.js is the place; this is who is in it. New lines are words on screen until they are recorded.
import * as THREE from 'three';
import {makeGlow} from './glow.js';
import {makeVolt,makeActor,sharpen,lighten,blink} from './cast.js';
import {initMotion,strideRate} from './motion.js';
import {makeFloor,LIFT,PANEL,STAIR,DESK,H} from './set57.js';
import {makeCam} from './cam.js';
import {makeRanks} from './ranks.js';
import {makeDriver,rig,reduced} from './things.js';
import {fluff} from './fur.js';
import {canSkip,noSkip} from './skip.js';
import {sfx,bark,spoken,mood,hush,isMuted,setMuted,musicOff,setMusicOff,setPlaying} from './sound.js';
import {titleMenu,winMenu,pauseMenu,againMenu,arrive} from './menu.js';
import {D} from './hard.js';
import {makeGear,reelMesh,throwerMesh,ballMesh} from './gear.js';
const N=Math.PI,E=N/2,$=i=>document.getElementById(i),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=k=>{k=cl(k);return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),NOCUT=/[?&]nocut\b/.test(location.search);
const RUN=4.6,FR=.34,JUMP=7.3,G=24,STEP=1.15,SEE=7.5,DARK_SEE=1.9;
const canvas=$('c'),renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.toneMapping=THREE.NoToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(60,1,.1,90);scene.background=new THREE.Color(0x05060f);
const hemi=new THREE.HemisphereLight(0x7d90c0,0x2a2430,.8),sun=new THREE.DirectionalLight(0xe8eeff,1),blue=new THREE.PointLight(0x6fc4ff,1.6,4,1.8);scene.add(hemi,sun,sun.target,blue);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;{const c=sun.shadow.camera;c.left=c.bottom=-8;c.right=c.top=8;c.near=3.35;c.far=16;}
const F=makeFloor(renderer,scene),eye=makeCam();$('bView').style.display='none';
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};
const softT=tex(64,64,x=>{const g=x.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(.5,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);}),blobM=new THREE.MeshBasicMaterial({map:softT,transparent:true,depthWrite:false}),blob=(s,p=scene)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s).rotateX(-E),blobM);m.position.y=.015;m.renderOrder=1;p.add(m);return m;};

/* ---------- state ---------- */
const S={mode:'title',paused:true,cp:0,t:0,time:0,caught:0,noticed:0,desk:false,lob:0,lt:0,act:0,wait:0,greeted:0,shake:0,lock:false,moved:false};
const fox={x:3.2,y:0,z:0,vx:0,vy:0,vz:0,ry:E,grounded:true,coyote:0,anim:0,arm:0};
// where she starts again: x, z, facing
const CPS=[[3.3,.3,E],[28.6,0,E],[55.2,1.8,E]];
const KEYS=matchMedia('(pointer:fine)').matches;let yaw=E,pitch=.36,held=0,toastT=0,objNow='';

/* ---------- people ---------- */
const limbs=L=>Object.fromEntries(L.map(k=>[k,new THREE.Group()])),FOXP=['body','head','armL','armR','legL','legR','tail'],BEARP=['head','armL','armR','legL','legR'];
const holder=new THREE.Group();scene.add(holder);const herBlob=blob(.8);let volt=null,fur=null,ranks=null,burnt=null,ash=null,card=null;const bears=[];
const markT=s=>new THREE.SpriteMaterial({map:tex(64,64,x=>{x.font='900 54px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=8;x.strokeStyle='#14060a';x.strokeText(s,32,34);x.fillStyle=s==='?'?'#ffd24a':'#ff5a4a';x.fillText(s,32,34);}),transparent:true,depthTest:false}),ASK=markT('?'),TOLD=markT('!');
// where each of them walks when nothing is happening: x, z, seconds he waits there, which way he looks meanwhile
const ROUTES=[[[22.6,-2.3,2.4,-E],[22.6,2.3,2.4,-E]],[[38.75,-8.9,2.2,-E],[38.75,8.9,2.2,-E]],[[51.7,-3.4,2.6,-E],[51.7,4.2,2.4,N]],[[45.25,8.95,2.3,N],[45.25,-8.95,2.6,N]]];
// after the elevator has gone, two of them come out of the room under the roof to see who pressed for it
const LATE={1:[[55.6,-3.3,2.6,-E],[65.4,-3.3,2.2,E]],2:[[55.6,1.7,2.4,-E],[65.4,1.7,2.4,E]]};
const ready=Promise.all([(async()=>{const parts=limbs(FOXP),m=initMotion({foxG:new THREE.Group(),fox:parts,gg:new THREE.Group(),bear:limbs(BEARP)}),v=await makeVolt(renderer,{parts,M:m});v.motion=m;m.her=1;v.root.position.y=-.8;holder.add(v.root);v.root.traverse(o=>{o.frustumCulled=false;});v.actor.skin.castShadow=v.actor.skin.receiveShadow=true;
    card=new THREE.Mesh(new THREE.BoxGeometry(.105,.07,.006),new THREE.MeshStandardMaterial({color:0xe9f3ff,emissive:0x2f8fd0,emissiveIntensity:.4,roughness:.4}));card.visible=false;v.actor.bones.handR.add(card);card.position.set(0,-.07,.02);volt=v;})(),
  ...ROUTES.map(async(route,i)=>{const p=limbs(BEARP),r=new THREE.Group(),m=initMotion({foxG:new THREE.Group(),fox:limbs(FOXP),gg:r,bear:p}),a=await makeActor('guard',{renderer,rim:{value:.5},parts:p,M:m,pre:'b',hang:.3});m.soft=true;r.add(a.root);a.skin.castShadow=a.skin.receiveShadow=true;a.skin.frustumCulled=false;scene.add(r);
    const eyeM=new THREE.MeshBasicMaterial({color:new THREE.Color(0xff3040).multiplyScalar(2)});for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),eyeM);e.position.set(s*.158,.272,.352);e.scale.set(.056,.056,.024);a.bones.head.add(e);}
    const n=22,g=new THREE.BufferGeometry(),P=new Float32Array((n+2)*3),C=new Float32Array((n+2)*4),I=[];for(let k=0;k<=n;k++){C.set([1,.16,.2,0],(k+1)*4);if(k<n)I.push(0,k+1,k+2);}C.set([1,.2,.24,.5],0);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,4));g.setIndex(I);const cone=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));cone.frustumCulled=false;cone.position.y=.03+i*.004;scene.add(cone);
    const q=new THREE.Sprite(ASK);q.scale.setScalar(.6);q.visible=false;q.renderOrder=9;scene.add(q);bears[i]={i,r,p,m,a,eyeM,out:null,cone,n,q,route,blob:blob(1.4),s:{x:0,z:0,h:0,t:i*1.7,anim:i*2,state:'patrol',phase:'',pause:0,timer:0},k:0,wait:0,see:0,task:null,path:[],paw:0};home(bears[i]);})
  ,makeRanks(renderer,scene,8,{shadow:true,plain:true,tall:0}).then(r=>{ranks=r;r.show(false);}),
  makeDriver(renderer,true,softT).then(d=>{const b=d.userData.bones,g=new THREE.Group();for(const n of['legL','legR','shinL','shinR'])b[n].rotation.set(0,0,0);d.children[0].position.y=0;d.rotation.y=0;d.position.set(0,0,0);d.scale.setScalar(.66);g.add(d);g.visible=false;scene.add(g);burnt=g;ash=rig(b);const s=reduced();b.chest.add(s);s.position.set(0,.02,.45);s.scale.setScalar(1.25);s.rotation.x=-.08;})])
  .then(()=>{sharpen(['guard']);fur=fluff(volt,matchMedia('(pointer:coarse)').matches?9:0);}).catch(e=>console.warn('floor57 models:',e));
function home(g){const r=g.route[0];Object.assign(g.s,{x:r[0],z:r[1],h:r[3],state:'patrol',pause:0});g.k=0;g.wait=r[2];g.task=null;g.path=[];g.see=0;g.paw=0;g.out=null;g.s.face=0;g.m.reset();}

/* ---------- walls, and what can be seen past what ---------- */
const inBox=(x,z,r,low)=>{for(const s of F.solids)if(s.top>low&&!(s.y0>1.2)&&x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r)return s;return null;};
// what stops her feet, and what is under them: she can hop on anything up to STEP high (a desk, a chair), and over nothing taller
const block=(x,z,r,y)=>{for(const s of F.solids)if(!(s.y0>1.2)&&s.top>(s.top>STEP?0:y+.2)&&x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r)return s;return null;};
const under=(x,z,y)=>{let h=0;for(const s of F.solids)if(!(s.y0>1.2)&&s.top<=STEP&&s.top<=y+.2&&s.top>h&&x>s.x0-.2&&x<s.x1+.2&&z>s.z0-.2&&z<s.z1+.2)h=s.top;return h;};
// how far along a line (0 to 1) the first thing taller than y is; 1 when nothing is in the way. Exact, so a thin wall counts
const wallAt=(x,z,X,Z,y)=>{const dx=X-x,dz=Z-z;let best=1;for(const s of F.solids){if(s.top<=y||s.y0>1.2)continue;let a=0,b=best;if(Math.abs(dx)<1e-6){if(x<s.x0||x>s.x1)continue;}else{const p=(s.x0-x)/dx,q=(s.x1-x)/dx;a=Math.max(a,Math.min(p,q));b=Math.min(b,Math.max(p,q));}if(a>=b)continue;if(Math.abs(dz)<1e-6){if(z<s.z0||z>s.z1)continue;}else{const p=(s.z0-z)/dz,q=(s.z1-z)/dz;a=Math.max(a,Math.min(p,q));b=Math.min(b,Math.max(p,q));}if(a<b)best=a;}return best;};
const ray=(x,z,a,L)=>{const dx=Math.sin(a),dz=Math.cos(a),m=Math.max(.2,L*wallAt(x,z,x+dx*L,z+dz*L,1.25));for(let d=DARK_SEE;d<m;d+=.22)if(!F.lit(x+dx*d))return d;return m;};
const clear=(x,z,X,Z,y=1.25)=>wallAt(x,z,X,Z,y)>=1;
// up on a desk, or in the middle of a jump, her head shows over things
function sees(x,z,h,half=.52,L=SEE){if(fox.x<5.2&&x>5.2)return 0;const dx=fox.x-x,dz=fox.z-z,d=Math.hypot(dx,dz);if(d>(F.lit(fox.x)?L:DARK_SEE))return 0;if(d>.8&&Math.abs(wrap(Math.atan2(dx,dz)-h))>half)return 0;return clear(x,z,fox.x,fox.z,1.25+fox.y*.9)?d||.1:0;}
// how a bear gets from one place to another: the aisles cross at these spots
const NODES=[];for(const x of[7.5,22.6])for(const z of[-2.4,2.4])NODES.push([x,z]);NODES.push([25.4,0]);for(const x of[30.5,38.75,45.25,51.7])for(const z of[-8.95,-3.2,3.2,8.95])NODES.push([x,z]);for(const x of[55.2,60.2,65.6])for(const z of[-5,-2,1.7])NODES.push([x,z]);NODES.push([68,-2]);
const walkable=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.3);for(let i=1;i<n;i++)if(inBox(mix(a[0],b[0],i/n),mix(a[1],b[1],i/n),.4,.2))return false;return true;};
function route(a,b){if(walkable(a,b))return[b];const P=[a,...NODES,b],n=P.length,D_=P.map(()=>1e9),from=[],done=new Set();D_[0]=0;for(;;){let i=-1;for(let k=0;k<n;k++)if(!done.has(k)&&D_[k]<1e9&&(i<0||D_[k]<D_[i]))i=k;if(i<0)return[b];if(i===n-1)break;done.add(i);for(let k=0;k<n;k++){if(done.has(k))continue;const d=D_[i]+Math.hypot(P[i][0]-P[k][0],P[i][1]-P[k][1]);if(d<D_[k]&&walkable(P[i],P[k])){D_[k]=d;from[k]=i;}}}
  const L=[];for(let k=n-1;k;k=from[k])L.unshift(P[k]);return L;}

/* ---------- the bears ---------- */
// job: {x, z, h: which way he faces once there, at: what happens when he arrives, stay}
const send=(g,job)=>{g.task=job;g.path=route([g.s.x,g.s.z],[job.x,job.z]);g.wait=0;};
function think(g,dt){if(gear.down(g,dt))return;const s=g.s;s.t+=dt;let v=0,want=s.h;const d=S.mode==='play'&&g.r.visible?sees(s.x,s.z,s.h):0;
  if(d){if(!g.see)S.noticed++;g.see+=dt*D.see*(d<2.6?3:d<4.6?1.5:.95);want=Math.atan2(fox.x-s.x,fox.z-s.z);g.last=[fox.x,fox.z];if(g.see>=1){caught(g);return;}}else if(g.see>0){g.see-=dt*.55;if(g.see<=0){g.see=0;if(!g.task&&g.last)send(g,{x:g.s.x,z:g.s.z,h:s.h,stay:.6});}}
  if(!d||g.see<.25){if(g.task){if(g.path.length)v=2.1;else{want=g.task.h;g.wait+=dt;if(g.task.at&&Math.abs(wrap(want-s.h))<.25){if(g.wait>.25)g.paw=Math.min(1,g.paw+dt*4);if(g.wait>.7){const f=g.task.at;g.task.at=null;g.wait=0;f();}}else if(!g.task.at){g.paw=Math.max(0,g.paw-dt*3);if(g.wait>(g.task.stay||1)){g.task=null;g.paw=0;g.wait=0;let b=0,m=1e9;g.route.forEach((r,i)=>{const q=Math.hypot(r[0]-s.x,r[1]-s.z);if(q<m){m=q;b=i;}});g.k=b;g.path=route([s.x,s.z],g.route[b]);}}}}
    else if(g.path.length)v=1.35;else{const r=g.route[g.k];want=r[3];g.wait+=dt;if(g.wait>r[2]*(D.gap||1)){g.k=(g.k+1)%g.route.length;g.wait=0;g.path=route([s.x,s.z],g.route[g.k]);}}}
  s.pause=v?0:1;
  if(v&&g.path.length){const[x,z]=g.path[0],e=Math.hypot(x-s.x,z-s.z);want=Math.atan2(x-s.x,z-s.z);const off=Math.abs(wrap(want-s.h)),go=v*cl(1.3-off);if(e<=go*dt+.03){s.x=x;s.z=z;g.path.shift();}else{s.x+=Math.sin(want)*go*dt;s.z+=Math.cos(want)*go*dt;}v=go;}
  const t=wrap(want-s.h);s.h+=cl(t,-3.2*dt,3.2*dt);if(v){const a=Math.floor(s.anim/N);s.anim+=strideRate(v,true)*dt;}s.state=d&&g.see>.25?'alert':'patrol';s.timer=.5;}
const P1=new THREE.Vector3();
function show(g,dt,t){g.m.bearPose(dt,g.s,{wakeLeft:0});g.r.updateMatrixWorld(true);g.a.update();if(g.paw>.02)g.a.reach('R',P1.set(.3,1.3,.72),ease(g.paw));g.blob.position.set(g.s.x,.015,g.s.z);g.blob.visible=g.r.visible;
  const on=g.r.visible&&S.mode==='play'&&!g.out;g.eyeM.color.setRGB(...(g.out&&g.s.state!=='wake'?(g.out.t<.45&&Math.sin(g.out.t*70)>0?[2,.3,.4]:[.12,.03,.04]):[2,.06,.1]));g.cone.visible=on;if(on){g.cone.position.x=g.s.x;g.cone.position.z=g.s.z;const p=g.cone.geometry.attributes.position;for(let i=0;i<=g.n;i++){const a=g.s.h-.52+1.04*i/g.n,d=ray(g.s.x,g.s.z,a,SEE);p.setXYZ(i+1,Math.sin(a)*d,0,Math.cos(a)*d);}p.needsUpdate=true;}
  g.q.visible=on&&g.see>0;if(g.q.visible){g.q.material=g.see>.75?TOLD:ASK;g.q.position.set(g.s.x,2.25+.04*Math.sin(t*5),g.s.z);}}

/* ---------- talk: one line at a time, while the game runs ---------- */
let queue=[],lineT=0,after=null,now=null;const quiet=()=>{lineT=0;$('sub').style.opacity=0;},say=(w,s)=>{$('sub').className=w==='VOLT'?'volt':'';$('sub').firstChild.textContent=w;$('sub').lastChild.textContent=s;$('sub').style.opacity=1;if(w==='BEAR'){if(spoken(s))bark(s);else sfx('talk',.7);}else if(w==='SPEAKER')sfx('radio',.7);};
const len=s=>1.15+s.length*.058,talk=(L,then)=>{queue=L.slice();lineT=0;after=then||null;},hushUp=()=>{queue=[];after=null;quiet();};
function chatter(dt){if(lineT>0){if((lineT-=dt)>0)return;quiet();lineT=-.18;return;}if(lineT<0){lineT=Math.min(0,lineT+dt);return;}if(queue.length){const[w,s]=queue.shift();say(w,s);lineT=len(s);now={w,s};}else if(after){const f=after;after=null;f();}}
// the whistle makes no sound at all. Whoever is on the speaker stops in the middle of a word, for about a second
function cutIn(){hush(true,0);setTimeout_(1.1,()=>hush(false));if(now&&now.w==='SPEAKER'&&lineT>.3){const p=$('sub').lastChild,k=1-lineT/len(now.s);p.textContent=now.s.slice(0,Math.max(3,Math.round(now.s.length*k)))+'\u2014';const rest=queue;queue=[];lineT=1.5;if(rest.length)setTimeout_(2.1,()=>{if(!queue.length)talk(rest);});}}
const AIR=[['Floor fifty-seven. Somebody has left a light on. Somebody else has turned it off. Please decide.'],['It is late. Bears who are standing up are reminded how late it is.'],['Floor fifty-seven. Please walk on the carpet. The floor underneath it is asleep.']];
const toast=(s,n=2)=>{$('toast').textContent=s;$('toast').style.opacity=1;toastT=n;},obj=(a,b='')=>{if(objNow===a+b)return;objNow=a+b;$('obj').innerHTML=a+(b?'<small>'+b+'</small>':'');};
function goal(){if(S.cp===0)obj(fox.x<5?'Leave the closet':'Get to the office door',fox.x<5?'':'Turn off a light and a bear will come to turn it on');else if(S.cp===1){const u=S.used||0;if(!S.gear&&fox.x<38)obj('Open the desk drawer');else obj('Get to the elevators',!S.gear||u===3?'Her badge opens doors. The building will say hello':u&1?'Throw the ball and they go to look'+(KEYS?' (Q)':''):'Clip a bear with the reel, then pull'+(KEYS?' (F)':''));}else if(S.lob<3)obj(S.lob<2?'Get to the roof':'Hide',S.lob<2?'':'Stay behind the plants');else if(S.lob===3)obj('Press a button for them');else obj('Open the roof door');}

/* ---------- starting, and starting again ---------- */
function begin(k){S.mode='play';S.cp=k;const[x,z,r]=CPS[k];Object.assign(fox,{x,z,y:0,vx:0,vy:0,vz:0,ry:r,grounded:true,coyote:0});jumpT=0;lift=0;yaw=r;pitch=.36;eye.reset();snap=true;S.act=0;S.chair=0;cut=null;hushUp();document.body.classList.remove('cine');noSkip(skip);$('dark').style.opacity=0;F.seat.position.set(DESK.x+2.95,0,DESK.z);F.seat.rotation.y=E;
  for(const z of F.zone)z.on=true;for(const d of F.doors)d.to=0;for(const d of F.doors)d.open=0;if(k===1)F.doors[1].k=0;F.lockM.color.setHex(0xff5a30);F.gate(0);if(card)card.visible=false;gear.reset();F.pull(S.gear?1:0);for(const g of bears)if(g){g.route=ROUTES[g.i];home(g);g.r.visible=k<2;}
  S.lob=0;S.lt=0;F.lift.to=F.lift.k=0;F.floorTo('57');F.btnM.color.setHex(0x6a5020);if(ranks)ranks.show(false);if(burnt)burnt.visible=false;climb.u=.2;climb.stop=0;hush(false);mood(true,.15);if(fur)fur.on=false;if(k===2)lobby();goal();}
function reset(){Object.assign(S,{time:0,caught:0,noticed:0,desk:false,moved:false,gear:false,whistle:false,used:0,amb:0});$('ovS').textContent='';for(const d of F.doors)d.k=0;begin(0);if(!NOCUT)play(CLOSET,()=>begin(0));}
function caught(g){if(S.mode!=='play')return;S.caught++;hushUp();sfx('alert',.5);const back=S.cp;for(const b of bears)b.see=0;
  if(back===1&&!NOCUT){play(WALKED(g),()=>{begin(1);Object.assign(fox,{x:34.6,z:DESK.z+.9,ry:-E});yaw=E;snap=true;S.desk=true;});return;}
  S.mode='lost';S.t=0;say('BEAR','Volt. You are expected.');}

/* ---------- what she can use ---------- */
let useNow=null,reachAt=null,reachK=0;
function near(){if(S.act>0||gear.flying||fox.y>.05)return null;for(const q of F.sw){const s=q.ry?-1:1;if(F.zone[q.zone].on&&Math.hypot(fox.x-q.x,fox.z-(q.z+s*.7))<1.25)return{t:'LIGHTS',at:[q.x,1.3,q.z],f:()=>dark(q)};}
  for(const d of F.doors)if(d.card&&!d.to&&d.k<.05&&Math.hypot(fox.x-d.read[0]+(d.along==='x'?.6:0),fox.z-d.read[1]+(d.along==='x'?0:.6))<1.35&&(d.along==='x'?fox.x<d.x:fox.z<d.z))return{t:'BADGE',at:[d.read[0],1.3,d.read[1]],badge:1,f:()=>hello(d)};
  if(S.cp===1){if(!S.gear&&Math.hypot(fox.x-36.1,fox.z-.3)<1.25)return{t:'DRAWER',f:drawer,now:1};if(S.gear&&!S.whistle&&Math.hypot(fox.x-37.1,fox.z-.95)<.7)return{t:'POCKET',at:[37.16,.78,.9],f:()=>{S.whistle=true;S.amb=1.4;sfx('pick',.4);toast('A whistle'+(KEYS?' (T)':''),2.6);}};}
  if(S.lob===3&&Math.hypot(fox.x-PANEL[0]-.25,fox.z-PANEL[1]-.8)<1.4)return{t:'PRESS',f:press,now:1};
  if(S.lob>=4&&!S.lock&&Math.hypot(fox.x-F.LOCK[0],fox.z-F.LOCK[1])<1.3)return{t:'BADGE',f:unlock,now:1};return null;}
function use(){if(S.mode!=='play'||S.act>0||!fox.grounded)return;const u=near();if(!u)return;if(u.now){u.f();return;}S.act=.75;S.did=false;S.do=u.f;reachAt=u.at;card.visible=!!u.badge;fox.vx=fox.vz=0;S.want=Math.atan2(u.at[0]-fox.x,u.at[2]-fox.z);}
// a switch makes no sound. The nearest bear cannot leave it like that
function dark(q){const s=q.ry?-1:1;F.zone[q.zone].on=false;const first=bears[q.who],g=first&&!first.out?first:bears.filter(b=>b.i&&b.r.visible&&!b.out).sort((a,b)=>Math.hypot(a.s.x-q.x,a.s.z-q.z)-Math.hypot(b.s.x-q.x,b.s.z-q.z))[0];if(!g||!g.r.visible)return;q.wait=0;setTimeout_(.7,()=>{if(F.zone[q.zone].on||g.out)return;if(!queue.length&&lineT<=0)talk([['BEAR','It is dark.']]);send(g,{x:q.x,z:q.z+s*.95,h:q.ry?0:N,stay:1.1,light:q.zone,at:()=>{F.zone[q.zone].on=true;}});});}
// if the one who was going to put it back on has ended up on the floor, somebody else goes
function lights(dt){for(const q of F.sw){if(F.zone[q.zone].on||bears.some(b=>b.r.visible&&b.task&&b.task.light===q.zone)){q.wait=0;continue;}if((q.wait=(q.wait||0)+dt)>4)dark(q);}}
// the badge works. So does the greeting
const HELLO=['Good evening, Volt. You are late.','Volt. You are still late.','Good evening, Volt.'];
function hello(d){d.to=1;d.open=0;sfx('door',.55);const w=d.i===1?HELLO[0]:d.i===2?HELLO[1]:HELLO[2];hushUp();talk([['SPEAKER',w]]);setTimeout_(.9,()=>{for(const g of bears)if(g.r.visible&&(d.i===1?g.i===0:g.i>0)&&Math.hypot(g.s.x-d.x,g.s.z-d.z)<17){const x=d.along==='x'?d.x-1.3:d.x+(g.i-1.5)*1.5,z=d.along==='x'?d.z+(d.i===2?(g.i-2)*.95:0):d.z-1.2;if(g.out)continue;send(g,{x,z,h:d.along==='x'?E:0,stay:3.2});}});}
const timers=[],setTimeout_=(t,f)=>timers.push({t,f,c:S.cp});

/* ---------- the elevator lobby ---------- */
const climb={u:0,stop:0,s:0,k:0},STOPS=[.31,.47,.64,.82],file=Array.from({length:8},(_,i)=>({x:0,z:0,h:E,a:0,k:0}));
function lobby(){S.lob=1;S.lt=0;if(burnt)burnt.visible=true;for(const g of bears)if(g)g.r.visible=false;talk([['FOX','Somebody\u2019s coming up the stairs.'],['VOLT','How many?'],['FOX','One. He keeps stopping.']],()=>{if(S.lob!==1)return;S.lob=2;S.lt=0;F.lift.to=1;sfx('door',.5);F.doors[2].to=1;ranks.show(true);goal();});}
const SLOT=i=>[LIFT.x+[-1.55,-.52,.52,1.55][i%4],LIFT.z-(i<4?3.35:1.75)],WAY=i=>{const[x,z]=SLOT(i);return[[50.9-i*.05,-6.4],[56.4,-6.35],[LIFT.x+(x-LIFT.x)*.45,-6.5],[x*.5+LIFT.x*.5,LIFT.z-.2],[x,z]];};
function filing(dt){const t=S.lt;let inn=0;file.forEach((b,i)=>{const L=WAY(i);let d=(t-i*1.05)*1.9,k=0,walk=0;if(d<0){b.x=L[0][0];b.z=-60;}else{for(let j=0;j<4;j++){const q=Math.hypot(L[j+1][0]-L[j][0],L[j+1][1]-L[j][1]);if(d<q){const u=d/q;b.x=mix(L[j][0],L[j+1][0],u);b.z=mix(L[j][1],L[j+1][1],u);k=Math.atan2(L[j+1][0]-L[j][0],L[j+1][1]-L[j][1]);walk=1;break;}d-=q;}if(!walk){[b.x,b.z]=L[4];k=0;inn++;}b.h+=cl(wrap(k-b.h),-4*dt,4*dt);}
    b.k+=(walk-b.k)*(1-Math.exp(-8*dt));b.a+=strideRate(1.9,true)*dt*(walk?1:0);ranks.set(i,b.x,b.z,b.h,b.a,b.k);if(S.mode==='play'&&walk&&b.x>52.5&&b.z>-7){const q=sees(b.x,b.z,b.h,.6,7.5);if(q){b.see=(b.see||0)+dt*D.see*(q<3?3:1.4);S.peek=true;if(b.see>1)caught(null);}else b.see=0;}});ranks.done();return inn;}
function press(){S.lob=4;hushUp();F.btnM.color.setHex(0xffb040);const down=()=>{F.lift.to=0;sfx('door',.5);S.down=0;};if(NOCUT){down();goal();after_();return;}play(BUTTON,()=>{down();F.lift.k=Math.min(F.lift.k,.02);S.down=9;begin_();after_();});}
const begin_=()=>{S.mode='play';Object.assign(fox,{x:PANEL[0]+.25,z:PANEL[1]+.95,y:0,vx:0,vy:0,vz:0,ry:.6,grounded:true});yaw=E*.7;snap=true;eye.reset();goal();};
function after_(){setTimeout_(1.3,()=>{if(S.lob!==4)return;for(const i of[1,2]){const g=bears[i];g.route=LATE[i];home(g);Object.assign(g.s,{x:i===1?69.3:70.5,z:-2,h:-E});g.m.reset();g.path=route([g.s.x,g.s.z],[65.9,-2]).concat(route([65.9,-2],g.route[0]));g.r.visible=true;}S.late=true;setTimeout_(1.5,()=>talk([['BEAR','Did you press it?'],['BEAR','No.']]));});}
const FLOORS=['57','44','31','18','5','GIFT SHOP'];
function upstairs(dt){if(!ash||!burnt.visible)return;if(climb.stop>0){climb.stop-=dt;}else{const was=climb.u;climb.u+=dt*.052;for(const s of STOPS)if(was<s&&climb.u>=s)climb.stop=2.6;}
  const go=climb.stop<=0&&climb.u<1;climb.k+=((go?1:0)-climb.k)*(1-Math.exp(-7*dt));climb.s+=dt*6.2*climb.k;const x=mix(56.3,64.2,climb.u),y=-1.75+.17*Math.floor((x-56.02)/.34)+.1;climb.y=climb.y===undefined||Math.abs(climb.y-y)>1?y:climb.y+(y-climb.y)*(1-Math.exp(-12*dt));burnt.position.set(x,climb.y+ash.walk(climb.s,climb.k),5.9);const look=ease(cl(climb.stop)*(climb.stop<2.3?1:0));climb.l=(climb.l||0)+(look-(climb.l||0))*(1-Math.exp(-4*dt));burnt.rotation.set(0,E+.5*climb.l,climb.k*.06*Math.sin(climb.s),'YXZ');const w=Math.sin(climb.s)*.4*climb.k;ash.arm('L',.08+w,.12);ash.arm('R',mix(.08-w,.5,climb.l),.12);ash.head(.2*climb.l,.75*climb.l,0);if(climb.u>=1)burnt.visible=false;}
function unlock(){S.lock=true;hushUp();if(NOCUT){done();return;}play(LOCKED,done);}

/* ---------- walking ---------- */
const keys={};let sv=[0,0],stick=null,look=null,lx=0,ly=0;const wish=()=>{let x=sv[0]+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y=sv[1]+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);const l=Math.hypot(x,y);return l>1?[x/l,y/l]:[x,y];};
let jumpT=0,lift=0;const jump=()=>{if(S.mode==='play'&&!S.act)jumpT=.14;};
function walk(dt){if(gear.fly(dt)){S.gy=0;lift+=(fox.y*.5-lift)*(1-Math.exp(-7*dt));return;}const[ix,iy]=wish(),s=Math.sin(yaw),c=Math.cos(yaw);let wx=(-iy*s-ix*c)*RUN,wz=(-iy*c+ix*s)*RUN;if(S.act>0){S.act-=dt;wx=wz=0;fox.ry+=wrap(S.want-fox.ry)*(1-Math.exp(-12*dt));if(!S.did&&S.act<.4){S.did=true;S.do();}if(S.act<=0){S.act=0;card.visible=false;}}
  const a=1-Math.exp(-(fox.grounded?Math.hypot(wx,wz)>.1?10:14:4)*dt);fox.vx+=(wx-fox.vx)*a;fox.vz+=(wz-fox.vz)*a;const sp=Math.hypot(fox.vx,fox.vz);if(sp>.4&&!S.act){S.moved=true;fox.ry+=wrap(Math.atan2(fox.vx,fox.vz)-fox.ry)*(1-Math.exp(-12*dt));}
  let x=fox.x+fox.vx*dt,z=fox.z;let q=block(x,z,FR,fox.y);if(q){x=fox.x<(q.x0+q.x1)/2?Math.min(x,q.x0-FR):Math.max(x,q.x1+FR);if(Math.abs(x-fox.x)>.12)x=fox.x;if(block(x,z,FR-.01,fox.y))x=fox.x;fox.vx=(x-fox.x)/Math.max(dt,.001);}fox.x=x;z=fox.z+fox.vz*dt;q=block(fox.x,z,FR,fox.y);if(q){z=fox.z<(q.z0+q.z1)/2?Math.min(z,q.z0-FR):Math.max(z,q.z1+FR);if(Math.abs(z-fox.z)>.12)z=fox.z;if(block(fox.x,z,FR-.01,fox.y))z=fox.z;fox.vz=(z-fox.z)/Math.max(dt,.001);}fox.z=z;
  // up and down. A press just before she lands still counts, and so does one just after she steps off something
  jumpT=Math.max(0,jumpT-dt);fox.coyote=fox.grounded?.1:Math.max(0,fox.coyote-dt);if(jumpT>0&&fox.coyote>0){fox.vy=JUMP;fox.grounded=false;fox.coyote=jumpT=0;S.moved=true;sfx('jump',.6);}
  {const g=under(fox.x,fox.z,fox.y);if(fox.grounded){if(fox.y>g+.02){fox.grounded=false;fox.vy=0;}}if(!fox.grounded){fox.vy-=G*dt;fox.y+=fox.vy*dt;if(fox.vy<=0&&fox.y<=g){fox.y=g;if(fox.vy<-3)sfx('land',.45);fox.vy=0;fox.grounded=true;}}S.gy=g;if(fox.grounded||fox.y<lift)lift+=(fox.y-lift)*(1-Math.exp(-8*dt));}
  if(S.lob>=2&&S.lob<4){fox.z=Math.max(fox.z,LIFT.z+FR+.02);}{const b=Math.floor(fox.anim/N);fox.anim+=strideRate(sp)*dt;if(sp>1.5&&fox.grounded&&Math.floor(fox.anim/N)!==b)sfx('step',.35);}}
function update(dt){S.time+=dt;walk(dt);gear.update(dt);lights(dt);if(S.whistle&&S.cp===1&&(S.amb-=dt)<0){if(queue.length||lineT>0)S.amb=3;else{S.amb=26;S.air=((S.air??-1)+1)%AIR.length;talk([['SPEAKER',AIR[S.air][0]]]);}}if(S.cp===1&&bears[0])bears[0].r.visible=fox.x<33;for(let i=timers.length;i--;){const t=timers[i];if(t.c!==S.cp){timers.splice(i,1);continue;}if((t.t-=dt)<=0){timers.splice(i,1);t.f();}}
  for(const g of bears)if(g&&S.mode==='play'&&g.r.visible)think(g,dt);if(S.mode!=='play')return;
  for(const d of F.doors){if(d.auto){if(d.i===0){const a=fox.x<10.5&&(d.to||fox.x>3.2&&Math.abs(fox.z)<1.4)?1:0;if(a&&!d.to)sfx('door',.3);d.to=a;}else{const a=S.lob>=4&&(Math.hypot(fox.x-d.x,fox.z-d.z)<2.4||bears.some(g=>g.r.visible&&Math.hypot(g.s.x-d.x,g.s.z-d.z)<2))?1:0;if(a&&!d.to)sfx('door',.35);if(S.lob>=4)d.to=a;}}else if(d.to&&!(d.i===2&&S.lob===2)){d.open+=dt;const past=d.along==='x'?fox.x>d.x+.75:false,inWay=d.along==='x'&&Math.abs(fox.x-d.x)<.7&&Math.abs(fox.z-d.z)<1;if((past||d.open>6)&&!inWay){d.to=0;sfx('door',.18);}}}
  if(S.cp===0&&fox.x>27.9){S.cp=1;timers.length=0;goal();}
  if(S.cp===1&&!S.desk&&fox.x>31.2&&fox.x<37&&Math.abs(fox.z)<1.7){S.desk=true;talk([['FOX','Why did you stop?'],['VOLT','This was my desk.'],['FOX','What did you do here?'],['VOLT','Long hours.']]);}
  if(S.cp===1&&fox.x>53.9&&fox.z<4){S.cp=2;timers.length=0;hushUp();setTimeout_(.9,()=>lobby());for(const g of bears)g.r.visible=Math.hypot(g.s.x-fox.x,g.s.z-fox.z)<0;goal();}
  if(S.lob===2||S.lob===3){S.lt+=dt;const n=filing(dt);if(S.lob===2&&n===8){S.lob=3;S.nod=0;F.doors[2].to=0;talk([['BEAR','Going up.']]);goal();}if(S.lob===3)ranks.U.uNod.value+=(-.42-ranks.U.uNod.value)*(1-Math.exp(-2*dt));else ranks.U.uNod.value=0;}
  if(S.lob===4){const was=Math.floor(S.down/1.1);S.down+=dt;const i=Math.floor(S.down/1.1);if(i!==was||!S.fl){S.fl=1;F.floorTo(FLOORS[Math.min(5,i)]);}if(F.lift.k<.02)ranks.show(false);}
  goal();useNow=near();const b=$('bUse');b.style.display=useNow?'flex':'none';if(useNow)b.textContent=useNow.t;b.classList.toggle('hot',!!useNow);buttons();
  let hot=0;for(const g of bears)if(g&&g.r.visible)hot=Math.max(hot,g.see,cl(1-Math.hypot(g.s.x-fox.x,g.s.z-fox.z)/9)*.6);mood(true,hot);}
const armed=()=>!(S.lob>1&&S.lob<4);let shown='';function buttons(){const g=S.gear&&!(S.lob>1&&S.lob<4),t=[g,gear.label,!!gear.aim,gear.ball.st==='cup',S.whistle&&g].join();if(t===shown)return;shown=t;$('bReel').style.display=$('bBall').style.display=g?'flex':'none';$('bWh').style.display=S.whistle&&g?'flex':'none';$('bReel').textContent=gear.label;$('bReel').classList.toggle('aim',!!gear.aim||gear.label==='PULL');$('bBall').classList.toggle('out',gear.ball.st!=='cup');}
function done(){S.mode='win';quiet();document.body.classList.remove('cine');winMenu('volt');sfx('win');let best=0;try{best=+localStorage.getItem('foxTime_volt')||0;if(!best||S.time<best)localStorage.setItem('foxTime_volt',S.time.toFixed(2));if(!localStorage.getItem('foxBest_chvolt'))localStorage.setItem('foxBest_chvolt',S.time.toFixed(2));}catch(_){}
  const a=!S.caught,b=a&&!S.noticed,n=1+a+b;$('ovT').textContent='The roof is open';$('ovT').style.color='';$('ovS').innerHTML=[0,1,2].map(i=>'<span class="'+(i<n?'':'no')+'" style="animation-delay:'+(.15+i*.22)+'s">'+(i<n?'\u2605':'\u2606')+'</span>').join('');$('ovA').textContent='The 57th Floor \u00B7 '+S.time.toFixed(1)+'s'+(!best||S.time<best?' \u00B7 new best':' \u00B7 best '+best.toFixed(1)+'s');
  $('ovB').innerHTML=[[1,'Opened the roof','done'],[a,'Never back at her desk',a?'done':S.caught+(S.caught===1?' time':' times')],[b,'Nobody looked twice',b?'done':S.noticed+' did']].map(([y,t,v])=>'<span class="r'+(y?' y':'')+'"><span><b>\u2605</b>'+t+'</span><span>'+v+'</span></span>').join('');$('ov').style.display='flex';}

/* ---------- scenes: p camera, l what it looks at (q, m: phone upright), say: [when, who, words] ---------- */
let cut=null;const her=(dt,x,z,ry,o={})=>{const y=o.y||0,d=dt>0?Math.hypot(x-fox.x,z-fox.z)/dt:0,v=o.walk&&d<5?d:0;Object.assign(fox,{x,y,z,ry,vy:0,grounded:true,vx:v*Math.sin(ry),vz:v*Math.cos(ry)});fox.anim+=strideRate(v)*dt;pose(dt,o);};
function pose(dt,o={}){if(!volt)return;const q=volt.parts,B=volt.bend;
  // low when it is dark or a bear is close. She blinks
  let bear=9;if(!cut&&S.mode!=='title')for(const g of bears)if(g&&g.r.visible)bear=Math.min(bear,Math.hypot(g.s.x-fox.x,g.s.z-fox.z));volt.motion.sneak=cut||S.mode==='title'?0:Math.max(F.lit(fox.x)||S.lob?0:.8,S.lob===2||S.lob===3?.6:0,cl((8.5-bear)/2));{const b=(clock+.7)%3.7;blink(b<.19?Math.sin(b/.19*N):0);}
  volt.motion.foxPose(dt,fox,RUN);q.head.rotation.y+=o.turn||0;q.head.rotation.x+=o.nod||0;q.head.rotation.z+=o.tilt||0;let dy=0;
  if(o.sit){const k=o.sit;for(const s of['L','R']){q['leg'+s].rotation.x=mix(q['leg'+s].rotation.x,-1.45,k);B['leg'+s].value.x=mix(B['leg'+s].value.x,1.4,k);q['arm'+s].rotation.x=mix(q['arm'+s].rotation.x,-.45,k);B['arm'+s].value.x=mix(B['arm'+s].value.x,-.7,k);}q.tail.rotation.y+=.9*k;dy=-.2*k;}
  holder.position.set(fox.x,fox.y+.8+dy,fox.z);holder.rotation.set(0,fox.ry,0,'YXZ');holder.updateMatrixWorld(true);volt.update();
  for(const[s,p,k]of o.hands||[]){if(k<=0)continue;P1.set(...p);volt.actor.root.updateMatrixWorld(true);volt.actor.root.worldToLocal(P1);volt.actor.reach(s,P1,k);}if(volt.motion.rest>.02&&!o.hands&&!cut){const R=volt.actor.root,h=volt.actor.bones.hips;R.updateMatrixWorld(true);R.worldToLocal(h.localToWorld(P1.set(.15,.075,-.01)));volt.actor.reach('R',P1,ease(volt.motion.rest),[1,-.15,-.55]);}
  {const g=cut?fox.y:S.gy||0;herBlob.position.set(fox.x,g+.016,fox.z);herBlob.scale.setScalar(1-.35*cl((fox.y-g)/1.1));}}
const CLOSET=[
  {s:5.2,p:[4.55,1.5,-.95],l:[1.5,1.05,1.0],p2:[4.3,1.45,-.8],l2:[1.4,1.0,1.1],q:[4.6,1.7,-1.25],q2:[4.4,1.6,-1.1],m:[1.4,1.2,1.15],m2:[1.35,1.15,1.15],f:(t,dt)=>her(dt,1.3,1.36,2.0,{sit:1,nod:.12-.1*ease((t-1)/.5),turn:.25*ease((t-2.6)/.6)}),say:[[1.0,'FOX','Where are you?'],[2.6,'VOLT','Supply closet. Fifty-seven.']]},
  {s:5.4,fov:30,p:[3.5,1.42,.25],l:[1.3,1.18,1.36],q:[3.7,1.5,.1],m:[1.3,1.1,1.36],f:(t,dt)=>her(dt,1.3,1.36,2.0,{sit:1,nod:.02+.1*ease((t-2.4)/.4)*(1-ease((t-4.2)/.6)),turn:-.3*ease((t-2.3)/.5)*(1-ease((t-4.4)/.5))}),say:[[.4,'FOX','How long have you been in there?'],[2.8,'VOLT','Since Tuesday.']]},
  {s:8.2,p:[3.9,1.75,-1.35],l:[1.6,1.1,.9],p2:[3.7,1.72,-1.25],l2:[1.8,1.15,.7],q:[4.3,1.8,-1.35],q2:[4.2,1.75,-1.3],m:[1.5,1.15,1.1],m2:[1.7,1.2,.9],f:(t,dt)=>{const u=ease((t-.9)/.9);her(dt,mix(1.3,1.62,u),mix(1.36,1.0,u),2.0,{sit:1-u,turn:-.15*ease((t-4)/.5)});},say:[[.3,'FOX','The roof door\u2019s locked. What\u2019s up there?'],[3.0,'VOLT','Parachutes.'],[4.9,'FOX','How many?'],[6.5,'VOLT','Plenty.']]},
  {s:6.0,fov:34,p:[3.9,1.55,.15],l:[1.7,1.36,.98],q:[4.2,1.6,.05],m:[1.7,1.3,.98],f:(t,dt)=>her(dt,1.62,1.0,1.95,{turn:.5*ease((t-1.9)/.35)*(1-ease((t-2.7)/.4)),tilt:-.1*ease((t-3.2)/.4)}),say:[[.5,'FOX','Okay. Turn left.'],[3.1,'VOLT','I\u2019m in a closet.']]}];
// he is very polite about it
const WALKED=g=>{g=g||bears[1];return[{s:5.4,p:[32.0,1.75,1.7],l:[35.5,1.0,-.5],p2:[32.5,1.7,1.5],l2:[35.7,1.0,-.5],q:[31.0,2.0,1.9],q2:[31.5,1.95,1.7],m:[35.4,1.05,-.4],m2:[35.6,1.05,-.4],do(){for(const z of F.zone)z.on=true;for(const d of F.doors)d.to=d.k=0;g.r.visible=true;g.m.reset();g.s.x=33.3;g.s.z=DESK.z-.2;g.s.h=E;},f:(t,dt)=>{const a=ease(t/1.9),b=ease((t-3.3)/.9),c=ease((t-1.9)/.9);F.seat.position.set(DESK.x+2.95-.5*c+.25*b,0,DESK.z);F.seat.rotation.y=E;her(dt,mix(33.9,35.9,a),DESK.z+mix(1.1,.8,a)-.8*b,mix(E,E,b),{walk:t<1.9,sit:b,nod:.1*b,turn:.35*ease((t-1.9)/.4)*(1-b),x:0});if(b>0){holder.position.x-=.12*b;holder.updateMatrixWorld(true);}
      const s=g.s,x=mix(32.9,34.45,a),v=dt>0?Math.abs(x-s.x)/dt:0;s.x=x;s.z=DESK.z-.1;s.h=E;s.t+=dt;s.state='patrol';s.pause=0;if(v<4)s.anim+=strideRate(v,true)*dt;g.paw=0;show(g,dt,clock);if(c>0&&t<4.6)for(const q of['L','R'])g.a.reach(q,P1.set(q==='L'?-.24:.24,1.0,.62),ease(c*3));},say:[[.5,'BEAR','Volt. You are expected.']]}];};
const BUTTON=[
  {s:2.6,fov:36,p:[62.1,1.7,-6.5],l:[63.1,1.3,-8],p2:[62.3,1.62,-6.7],l2:[63.1,1.22,-8],q:[62.0,1.75,-6.2],q2:[62.2,1.65,-6.4],m:[63.1,1.3,-8],m2:[63.1,1.2,-8],f:(t,dt)=>{her(dt,63.35,-7.3,N+.3,{nod:.12,hands:[['R',[62.94,1.09,-7.93],ease((t-.5)/.5)*(1-ease((t-1.7)/.5))]]});F.btnM.color.setHex(t>1.1?0xffb040:0x6a5020);if(t>1.15&&!S.clk){S.clk=1;sfx('beep',.4);}},do(){S.clk=0;}},
  {s:5.2,fov:44,p:[60,1.9,-2.6],l:[60,1.75,-8.4],p2:[60,2.0,-3.1],l2:[60,2.0,-8.4],q:[60,2.0,-1.2],q2:[60,2.1,-1.8],m:[60,1.75,-8.4],m2:[60,2.0,-8.4],do(){F.lift.to=0;S.fl=-1;sfx('door',.5);},f:(t,dt)=>{her(dt,64.2,-6.6,-1,{turn:-.3});const i=Math.floor((t-1.6)/.62);if(i!==S.fl){S.fl=i;F.floorTo(FLOORS[cl(i,0,5)]);}}}];
// what she kept. She doesn't say what it was for
const gearIn=(()=>{const g=new THREE.Group(),a=reelMesh(),b=throwerMesh(),c=ballMesh();a.position.set(.14,-.03,-.12);a.rotation.set(0,0,E);b.scale.setScalar(.6);b.position.set(.34,-.045,.2);b.rotation.set(-E,0,0);c.position.set(.15,-.005,.13);g.add(a,b,c);F.drawer.add(g);return g;})();
const DRAWER=[{s:3.1,fov:40,p:[35.62,1.72,-.62],l:[36.34,.66,.08],p2:[35.72,1.62,-.5],l2:[36.34,.64,.08],q:[35.5,1.85,-.75],q2:[35.6,1.75,-.62],m:[36.34,.7,.08],m2:[36.34,.68,.08],do(){F.seat.position.set(35.2,0,-1.0);sfx('settle',.6);},f:(t,dt)=>{const u=ease((t-.5)/.8);F.pull(u);her(dt,35.78,.62,E+.5,{nod:.3,turn:.1,hands:[['R',[36.5-.43*u,.66,.2],ease(t/.4)*(1-ease((t-1.5)/.4))],['L',[36.26,.68,-.02],ease((t-1.9)/.6)]]});}},
  {s:3.0,fov:34,p:[34.3,1.5,.95],l:[35.75,1.14,.3],p2:[34.5,1.46,.9],l2:[35.75,1.16,.3],q:[33.9,1.6,1.05],q2:[34.1,1.55,1.0],m:[35.75,1.1,.3],m2:[35.75,1.12,.3],do(){S.gear=true;gearIn.visible=false;sfx('pick',.4);},f:(t,dt)=>{const u=ease((t-.9)/.18)*(1-ease((t-1.25)/.2));S.show=u;if(t>.9&&!S.clk){S.clk=1;sfx('unlock',.35);}her(dt,35.75,.3,-E+.35,{nod:.16*(1-ease((t-1.6)/.4)),turn:-.12,hands:[['L',[35.42,1.08,.2],ease(t/.35)*(1-ease((t-2.2)/.5))]]});}}];
function drawer(){S.clk=0;const end=()=>{S.gear=true;gearIn.visible=false;F.pull(1);F.seat.position.set(35.2,0,-1.0);Object.assign(fox,{x:35.6,z:.5,ry:-E,vx:0,vz:0});hushUp();goal();};if(NOCUT){end();return;}play(DRAWER,()=>{S.mode='play';$('dark').style.opacity=0;end();snap=true;eye.reset();yaw=E;});}
const LOCKED=[
  {s:4.6,fov:38,p:[69.7,1.75,-2.3],l:[70.85,1.05,-3.95],p2:[69.85,1.66,-2.45],l2:[70.88,1.02,-3.95],q:[69.3,1.85,-1.8],q2:[69.5,1.75,-2.0],m:[71.0,1.05,-3.9],m2:[71.0,1.0,-3.9],do(){card.visible=true;},f:(t,dt)=>{const k=ease((t-.3)/.6)*(1-ease((t-1.6)/.5));her(dt,71.02,-3.42,N+.2,{nod:.18,hands:[['R',[70.9,1.07,-3.9],k]]});if(t>1.35&&card.visible){card.visible=false;sfx('unlock',.6);F.lockM.color.setHex(0x50ff90);}},say:[[1.7,'SPEAKER','Thank you, Volt. You may go home.']]},
  {s:5.2,fov:32,p:[72.3,1.75,-1.05],l:[70.95,1.38,-2.9],q:[72.5,1.85,-.75],m:[70.95,1.3,-2.9],do(){card.visible=false;},f:(t,dt)=>{F.gate(ease((t-.2)/1.4));her(dt,71.0,-3.0,1.1,{turn:.2*ease((t-2.2)/.5),nod:-.04,tilt:-.06*ease((t-2.4)/.4)});},say:[[.5,'FOX','It\u2019s open.'],[2.5,'VOLT','Count to ten.']]},
  {s:3.4,fov:46,p:[68.2,1.7,-1.1],l:[72.6,1.55,-2],q:[67.7,1.9,-1.2],m:[72.6,1.5,-2],f:(t,dt)=>{F.gate(1);const x=70.2+t*1.35;her(dt,x,mix(-2.7,-2,ease(t/.9)),mix(1.25,E,ease(t/.8)),{walk:1,y:cl((x-70.95)/.34*.17,0,.68)});}}];
function play(list,then){cut={list,i:0,t:0,age:0,then,out:0,said:0};S.mode='cut';hushUp();document.body.classList.add('cine');$('bUse').style.display='none';for(const i of['bReel','bBall','bWh'])$(i).style.display='none';shown='';canSkip(skip);for(const g of bears)if(g){g.cone.visible=g.q.visible=false;}if(list===CLOSET){$('dark').style.opacity=1;for(const g of bears)if(g)g.r.visible=false;}shotIn();}
const shotIn=()=>{const s=cut.list[cut.i];cut.t=0;cut.said=0;quiet();if(s.do)s.do();};
function endCut(){const f=cut.then;cut=null;if(fur)fur.on=false;quiet();noSkip(skip);document.body.classList.remove('cine');$('dark').style.opacity=0;f();}
const skip=()=>{if(cut&&cut.age>.2&&!cut.out&&!S.paused){noSkip(skip);cut.out=.3;$('dark').style.opacity=1;}};
let loaded=false;ready.then(()=>{loaded=true;});
function runCut(dt){const c=cut;if(!loaded&&(c.hold=(c.hold||0)+dt)<8)return;c.age+=dt;c.t+=dt;if(c.out){if((c.out-=dt)<=0)endCut();return;}const s=c.list[c.i],last=c.i===c.list.length-1;$('dark').style.opacity=c.i===0&&(c.list===CLOSET||c.list[0].say&&c.list.length===1)?1-ease(c.t/.7):c.list===LOCKED&&last?ease((c.t-s.s+.9)/.8):0;s.f(c.t,dt);if(fur){fur.on=c.list!==BUTTON;fur.update();}
  const w=s.say&&s.say[c.said];if(w&&c.t>w[0]){c.said++;say(w[1],w[2]);c.off=c.t+len(w[2])+.35;}if(c.off&&c.t>c.off){c.off=0;quiet();}if(c.t>=s.s){c.off=0;if(!last){c.i++;shotIn();}else endCut();}}

/* ---------- the camera ---------- */
const cp=new THREE.Vector3(),lk=new THREE.Vector3(),T1=new THREE.Vector3(),aim={x:3,z:0};let snap=true,arm=1,lead=[0,0],far=4;
function free(y,c,s,px=0,pz=0){const n=Math.ceil(c/.14),dx=-Math.sin(y)*c,dz=-Math.cos(y)*c,TALL=F.solids.filter(w=>w.cam),bad=k=>{const X=aim.x+px+dx*k,Z=aim.z+pz+dz*k,Y=1.15+s*k;for(const w of TALL)if(X>w.x0-.2&&X<w.x1+.2&&Z>w.z0-.2&&Z<w.z1+.2&&Y<w.top+.12&&Y>(w.y0||0)-.2)return true;return false;};
  for(let i=1;i<=n;i++)if(bad(i/n)){let a=(i-1)/n,b=i/n;for(let q=0;q<6;q++){const m=(a+b)/2;if(bad(m))b=m;else a=m;}return Math.max(.06,a);}return 1;}
// where she and the camera are about to be: it starts to come in before the wall is there
let yaw0=0,spin=0;const soon=(dt,y,c,s)=>{const d=dt?cl(wrap(y-yaw0)/dt,-3,3):0;yaw0=y;spin+=(d-spin)*.25;let m=free(y,c,s);for(const t of[.1,.2,.32,.45]){if(inBox(fox.x+fox.vx*t,fox.z+fox.vz*t,.3,.2))break;m=Math.min(m,free(y+spin*t,c,s,fox.vx*t,fox.vz*t)+t*.5);}return m;};
function film(dt){const up=innerWidth<innerHeight;let fov=up?64:54;
  if(S.mode==='title'){const t=clock*.03;camera.position.set(30.2+.5*Math.sin(t),1.75,-1.6);lk.set(36.4,1.15,.5);}
  else if(cut){const s=cut.list[cut.i];cp.set(...(up?s.q:s.p));lk.set(...(up?s.m:s.l));if(s.p2){const k=ease(cut.t/s.s);cp.lerp(T1.set(...(up?s.q2:s.p2)),k);lk.lerp(T1.set(...(up?s.m2:s.l2)),k);}else cp.lerp(T1.copy(lk),.025*cut.t/s.s);camera.position.copy(cp);fov=(s.fov||46)*(up?1.3:1);}
  else{held=look!==null?1.2:Math.max(0,held-dt);const[ix,iy]=wish(),sp=Math.hypot(fox.vx,fox.vz),tight=fox.x<5,lane=fox.x<26.5,dist=(tight?3.2:5.0)*(up?1.15:innerHeight<520?.8:.95);if(!held)pitch+=((tight?.3:.44)-pitch)*(1-Math.exp(-2*dt));
    yaw=eye.steer(dt,{yaw,fox,ry:fox.ry,inX:ix,inY:iy,sp,run:RUN,turn:1.7,held:held>0,axis:tight||lane||fox.x>67.3||fox.x>64.6&&Math.abs(fox.z+2)<1.6?E:undefined,flip:tight,bears:bears.filter(g=>g&&g.r.visible).map(g=>({x:g.s.x,z:g.s.z,hot:g.see>0})),clear:y=>free(y,Math.cos(pitch)*dist,Math.sin(pitch)*dist)});
    const a=snap?1:1-Math.exp(-11*dt);aim.x+=(fox.x-aim.x)*a;aim.z+=(fox.z-aim.z)*a;const l=1-Math.exp(-3*dt);lead[0]+=(fox.vx*.2-lead[0])*l;lead[1]+=(fox.vz*.2-lead[1])*l;far=snap?dist:far+(dist-far)*(1-Math.exp(-4*dt));
    const c0=Math.cos(pitch)*far,s0=Math.min(Math.sin(pitch)*far*(1+.15*eye.back),H-.35-1.15-lift),now=free(yaw,c0,s0),fit=Math.min(now,soon(dt,yaw,c0,s0));arm=snap?now:Math.min(now,arm+(fit-arm)*(1-Math.exp(-(fit<arm?9:3.5)*dt)));snap=false;const c=c0*arm,s=mix(.62,s0,Math.min(1,arm*1.25)),fx=Math.sin(yaw),fz=Math.cos(yaw);camera.position.set(aim.x-fx*c,1.15+lift+s,aim.z-fz*c);{const j=1.3+2.4*(1-arm);lk.set(aim.x+fx*j+lead[0],1.02+lift+.25*(1-arm),aim.z+fz*j+lead[1]);};}
  if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}camera.lookAt(lk);}

/* ---------- each frame ---------- */
const vis=makeGlow(renderer,scene,camera);let clock=0;
function draw(dt){const play_=S.mode==='play'||S.mode==='lost';
  if(S.mode==='title'){Object.assign(fox,{x:35.5,z:.6,ry:1.2,vx:0,vz:0});pose(dt,{turn:.15*Math.sin(clock*.4),nod:.1});}else if(!cut&&S.mode!=='win'){const k=S.act>0?ease((.75-S.act)/.25)*ease(S.act/.25):0;pose(dt,{hands:reachAt&&k>0?[['R',reachAt,k]]:gear.hands()});}gear.show(S.mode==='play');gearIn.visible=!S.gear;
  if(!cut)for(const g of bears)if(g)show(g,S.mode==='title'?0:dt,clock);if(S.cp===2||S.lob)upstairs(dt);
  if(ranks&&cut&&S.lob===4)ranks.done();
  const px=cut?lk.x:fox.x;F.update(dt,S.mode==='title'?36:px,clock);const lit=F.lit(px)?1:0;L_+=(lit-L_)*(1-Math.exp(-10*dt));hemi.intensity=.5+.65*L_;sun.intensity=.1+1.15*L_;sun.target.position.set(px,0,cut?lk.z:fox.z);sun.position.set(px-1.1,7,(cut?lk.z:fox.z)+1.2);blue.position.set(fox.x+Math.sin(fox.ry)*.9,1.7,fox.z+Math.cos(fox.ry)*.9);blue.intensity=mix(3.2,.9,L_);
  film(dt);if(toastT>0&&(toastT-=dt)<=0)$('toast').style.opacity=0;const h=$('hint'),s=S.mode==='play'&&!S.moved?'Push the stick to move':'';h.textContent=s||h.textContent;h.style.opacity=s?1:0;}
let L_=1;
const gear=makeGear({scene,fox,S,F,bears,sfx,step:STEP,volt:()=>volt,yaw:()=>yaw,clear,send,solid:(x,z,r)=>inBox(x,z,r,.3),talk:L=>talk(L),idle:()=>!queue.length&&lineT<=0,cutIn});
// wall things that are always there are worth a second when somebody is standing in the dark: caught in the hall or the lobby just goes dark and starts that room again
function lost(dt){S.t+=dt;if(S.t>1.5)$('dark').style.opacity=ease((S.t-1.5)/.5);if(S.t>2.2){const l=S.lob>=4&&S.cp===2;begin(S.cp);if(l){hushUp();S.lob=4;S.down=9;if(burnt)burnt.visible=false;timers.length=0;begin_();after_();}}}

/* ---------- buttons, keys, pause ---------- */
const st=$('stick'),knob=$('knob'),stickSet=e=>{const r=st.getBoundingClientRect(),q=r.width*.4;let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const d=Math.hypot(x,y);if(d>q){x*=q/d;y*=q/d;}sv=[x/q,y/q];knob.style.transform='translate('+x+'px,'+y+'px)';},wipe=()=>{sv=[0,0];stick=look=null;knob.style.transform='';for(const k in keys)keys[k]=false;};
st.addEventListener('pointerdown',e=>{e.preventDefault();if(stick!==null)return;stick=e.pointerId;try{st.setPointerCapture(stick);}catch(_){}stickSet(e);});st.addEventListener('pointermove',e=>{if(e.pointerId===stick)stickSet(e);});for(const n of['pointerup','pointercancel'])st.addEventListener(n,e=>{if(e.pointerId!==stick)return;stick=null;sv=[0,0];knob.style.transform='';});
canvas.addEventListener('pointerdown',e=>{if(look!==null||S.mode!=='play')return;e.preventDefault();look=e.pointerId;lx=e.clientX;ly=e.clientY;try{canvas.setPointerCapture(look);}catch(_){}});canvas.addEventListener('pointermove',e=>{if(e.pointerId!==look)return;const k=2.6/Math.min(innerWidth,innerHeight);yaw-=(e.clientX-lx)*k;pitch=cl(pitch+(e.clientY-ly)*k*.6,.1,.8);lx=e.clientX;ly=e.clientY;});for(const n of['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,e=>{if(e.pointerId===look)look=null;});
$('bJump').addEventListener('pointerdown',e=>{e.preventDefault();jump();});$('bUse').addEventListener('pointerdown',e=>{e.preventDefault();use();});$('bReel').addEventListener('pointerdown',e=>{e.preventDefault();gear.useReel();});$('bBall').addEventListener('pointerdown',e=>{e.preventDefault();gear.useBall();});$('bWh').addEventListener('pointerdown',e=>{e.preventDefault();gear.blow();});$('bPause').addEventListener('pointerdown',e=>{e.preventDefault();pause();});
for(const n of['gesturestart','gesturechange','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest||!e.target.closest('#ovP'))e.preventDefault();},{passive:false});
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.toLowerCase();if(k===' '||k.startsWith('arrow'))e.preventDefault();if($('ov').style.display==='flex'&&$('ov').classList.contains('title')){if((k===' '||k==='enter')&&e.target.tagName!=='BUTTON')($('ovNext').style.display==='none'?$('ovBtn'):$('ovNext')).click();return;}
  if(k==='p'||k==='escape'){S.paused?resume():pause();return;}if(S.paused||cut)return;keys[k]=true;if(k===' ')jump();if(k==='e'||k==='enter')use();if(armed()){if(k==='f')gear.useReel();if(k==='q')gear.useBall();if(k==='t')gear.blow();}if(k==='r'&&S.mode==='play')begin(S.cp);});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});addEventListener('blur',wipe);
function pause(){if(S.paused||S.mode==='win'||S.mode==='title')return;S.paused=true;$('ovT').textContent='Paused';$('ovT').style.color='#e8f6ff';$('ovA').textContent=$('ovB').textContent=$('ovS').textContent='';pauseMenu();$('ov').style.display='flex';setPlaying(false);wipe();}
function resume(){S.paused=false;$('ov').classList.remove('title');setPlaying(true);wipe();$('ovBtn2').style.display='none';againMenu();$('ov').style.display='none';last=performance.now();}
$('ovBtn').addEventListener('click',()=>{const first=S.mode==='title'||S.mode==='win';resume();if(first){S.lock=false;reset();}});$('ovBtn2').addEventListener('click',()=>{resume();cut=null;S.lock=false;reset();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});addEventListener('pagehide',pause);
const drawMute=()=>{$('ovMute').innerHTML='Sound<span>'+(isMuted()?'Off':'On')+'</span>';$('ovMus').innerHTML='Music<span>'+(musicOff()?'Off':'On')+'</span>';$('ovMus').style.display=isMuted()?'none':'';};drawMute();$('ovMus').addEventListener('click',()=>{setMusicOff(!musicOff());drawMute();});$('ovMute').addEventListener('click',()=>{setMuted(!isMuted());drawMute();});
const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();};addEventListener('resize',resize);addEventListener('orientationchange',resize);resize();
let last=performance.now();
function tick(dt){clock+=dt;if(cut)runCut(dt);else if(S.mode==='play')update(dt);else if(S.mode==='lost')lost(dt);if(!cut&&S.mode==='play'){chatter(dt);}draw(dt);}
function frame(){const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;if(!S.paused||S.mode==='title')tick(dt);vis.render();if(vis.level>1)lighten();}
$('ovT').textContent='CYBERFOX';titleMenu('volt');$('ovBtn').disabled=false;$('ov').style.display='flex';arrive(()=>ready);
window.__foxOK=true;$('err').style.display='none';renderer.setAnimationLoop(frame);
window.__fox={S,F,fox,bears,begin,play,use,near,tick,reset,caught,camera,scene,renderer,ready,keys,climb,route,gear,SCENES:{CLOSET,WALKED,BUTTON,DRAWER,LOCKED},jump,get yaw(){return yaw;},set yaw(v){yaw=v;},get cut(){return cut;},get volt(){return volt;},get ranks(){return ranks;},get burnt(){return burnt;},get state(){return S.mode;}};
