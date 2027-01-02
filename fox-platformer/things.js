// The owner's own sculpted things (assets/rifle.glb, wagon.glb): how they are dressed and set into the game. The simple shapes in props.js stand in until they have loaded, or if they can't.
import * as THREE from 'three';
import {clone} from './vendor/utils/SkeletonUtils.js';
import {loadModel,wagonFile,neonEnv,dress,enlist,scorch,listens} from './cast.js';
import {makeCabin} from './cabin.js';
// what is painted on his doors, and the sign where he parks
const card=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';draw(x);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;},line=(x,s,X,y,f,c,w)=>{x.font=f;x.fillStyle=c;x.fillText(s,X,y,w);};
export const doorSign=()=>card(768,208,x=>{line(x,'STEEL FOX',384,70,'bold 112px sans-serif','#ff7a35');line(x,'EV & ELECTRIC',384,164,'bold 68px sans-serif','#eef2f7');});
export const parkSign=()=>card(512,384,x=>{x.fillStyle='#e4e8ee';x.fillRect(0,0,512,384);x.strokeStyle='#1c4f8a';x.lineWidth=14;x.strokeRect(16,16,480,352);x.fillStyle='#1c4f8a';x.fillRect(44,48,128,128);line(x,'P',108,116,'bold 116px sans-serif','#fff');line(x,'4 HOURS',334,114,'bold 72px sans-serif','#1c4f8a',290);line(x,'Please park quietly.',256,242,'bold 46px sans-serif','#15181e',440);line(x,'FUZZ TECH INDUSTRIES',256,318,'30px sans-serif','#4a5260',440);});
const meshes=g=>{const L=[];g.traverse(m=>{if(m.isMesh)L.push(m);});return L;},E=Math.PI/2;
// the Micro Chip Rifle goes into every group given; what was in there goes
export const dressRifle=(renderer,groups)=>loadModel('rifle').then(g=>{const t=meshes(g.scene)[0].material;t.envMap=neonEnv(renderer);t.envMapIntensity=1.5;t.emissive.set(0x8fe6ff);t.emissiveIntensity=2;dress(t,{value:.35});
  for(const q of groups){const o=g.scene.clone();while(q.children.length)q.remove(q.children[0]);q.add(o);for(const m of meshes(o))enlist('rifle',m);}}).catch(e=>console.warn('rifle:',e));
// the bear Fox burned, sitting at the wheel. Origin where the simple one had it: about his chest, nose along +x
// He is the very bear that went into the fire: the same model as the gift bears, sat the same way, scorched
export const makeDriver=(renderer,shadow,glow)=>loadModel('guard').then(f=>{const o=clone(f.scene),k=new THREE.Group(),b={},at={},mats=[],eyes_=[],E_=Math.PI/2;o.updateMatrixWorld(true);
  o.traverse(m=>{if(m.isBone){b[m.name]=m;at[m.name]=m.getWorldPosition(new THREE.Vector3());}if(!m.isMesh)return;const t=m.material=m.material.clone();t.vertexColors=false;t.envMap=neonEnv(renderer);dress(t,{value:.4});scorch(t).value=.84;t.userData.ember.value=.1;eyes_.push(listens(t,0,.45));t.envMapIntensity=1.1;m.frustumCulled=false;m.castShadow=m.receiveShadow=!!shadow;mats.push(t);if(m.isSkinnedMesh)enlist('guard',m);});
  for(const s of['L','R']){const d=at['fore'+s].clone().sub(at['arm'+s]);b['arm'+s].quaternion.setFromAxisAngle(new THREE.Vector3(0,0,1),(-E_-Math.atan2(d.y,d.x))*.8);b['leg'+s].rotation.set(-1.42,0,s==='L'?.2:-.2);b['shin'+s].rotation.x=.1;}
  // his eyes are blue: whatever listens in there, the fire broke it
  // his antenna: the fire melted it. A bent stub and a drip, no light, in the same hole in his cap. He is the one bear nobody is talking to
  {const m=new THREE.MeshLambertMaterial({color:0x8d939b}),a=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,0,0],[.005,.1,0],[.03,.17,.01],[.1,.185,.03],[.135,.12,.045]].map(p=>new THREE.Vector3(...p))),24,.012,8),m),q=new THREE.Mesh(new THREE.SphereGeometry(.024,12,10),new THREE.MeshLambertMaterial({color:0x2a1512}));q.scale.y=1.5;q.position.set(.137,.095,.045);a.add(q);a.name='antenna';a.scale.setScalar(1.7);a.position.set(-.3,.58,-.02);b.head.add(a);}
  const eye=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0x2f74ff,transparent:true,opacity:.15,blending:THREE.AdditiveBlending,depthWrite:false}));eye.position.set(.21,.32,.34);eye.scale.setScalar(.26);b.head.add(eye);
  o.position.y=-at.hips.y+.27;k.add(o);k.rotation.y=E;k.scale.setScalar(.6);k.position.y=-.51;k.userData.mats=mats;k.userData.bones=b;k.userData.eyes=v=>{for(const u of eyes_)u.lit.value=.45*v;eye.material.opacity=.15*v;};return k;});
// Fox's wagon. lid = the hatch on its hinge; lights(on) = lamps
export const makeWagon=(renderer,shadow,sign,wheelZ)=>loadModel(wagonFile()).then(g=>{const root=new THREE.Group(),P={},all=meshes(g.scene);for(const m of all){let q=m;while(q&&!/^(wagon|lining|glass|lid|sign[LR]|lamp[FR])$/.test(q.name))q=q.parent;P[q.name]=m;}
  const paint=P.wagon.material;paint.envMap=neonEnv(renderer);paint.envMapIntensity=1.5;dress(paint,{value:.12});root.add(g.scene);
  // the wheels are part of the body: take them out so they can roll and steer
  const wheels=[];{g.scene.updateMatrixWorld(true);const m=P.wagon,G=m.geometry,p=G.attributes.position,ix=G.index,v=new THREE.Vector3(),at=[[1.537,1],[1.537,-1],[-1.558,1],[-1.558,-1]],R=.378,own=new Int8Array(p.count),L=at.map(()=>[]),rest=[];
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);own[i]=at.findIndex(([x,s])=>v.z*s>.7&&Math.hypot(v.x-x,v.y-R)<.392);}
    for(let i=0;i<ix.count;i+=3){const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2),w=own[a];(w>=0&&own[b]===w&&own[c]===w?L[w]:rest).push(a,b,c);}
    const part=l=>{const q=new THREE.BufferGeometry();for(const n in G.attributes)q.setAttribute(n,G.attributes[n]);q.setIndex(l);return q;};
    at.forEach(([x,s],i)=>{const steer=new THREE.Group(),spin=new THREE.Group(),q=new THREE.Mesh(part(L[i]),m.material);steer.position.set(x,R,s*.9);q.applyMatrix4(new THREE.Matrix4().makeTranslation(-x,-R,-s*.9).multiply(m.matrixWorld));q.castShadow=q.receiveShadow=!!shadow;spin.add(q);steer.add(spin);root.add(steer);wheels.push({steer,spin});});m.geometry=part(rest);}
  const inside=new THREE.MeshBasicMaterial({color:0x10131a,side:THREE.BackSide}),line=m=>{const q=new THREE.Mesh(m.geometry,inside);q.position.copy(m.position);q.quaternion.copy(m.quaternion);q.scale.copy(m.scale);m.parent.add(q);};
  {const m=P.lining,G=m.geometry,p=G.attributes.position,ix=G.index,v=[0,1,2].map(()=>new THREE.Vector3()),keep=[],e=new THREE.Vector3(),f=new THREE.Vector3();g.scene.updateMatrixWorld(true); // slimming folded a few of its triangles over at the doors: they lay on the paint as a black sliver
    for(let i=0;i<ix.count;i+=3){v.forEach((w,k)=>w.fromBufferAttribute(p,ix.getX(i+k)).applyMatrix4(m.matrixWorld));e.subVectors(v[1],v[0]).cross(f.subVectors(v[2],v[0])).normalize();const z=(v[0].z+v[1].z+v[2].z)/3,x=(v[0].x+v[1].x+v[2].x)/3;if(!(Math.abs(z)>.75&&x>-1&&x<1.3&&e.z*Math.sign(z)<-.2))keep.push(ix.getX(i),ix.getX(i+1),ix.getX(i+2));}
    m.userData.cut=ix.count/3-keep.length/3;G.setIndex(keep);}
  P.lining.material=inside;line(P.lid);P.lining.castShadow=P.lid.castShadow=P.wagon.receiveShadow=P.lid.receiveShadow=!!shadow;
  P.glass.material=new THREE.MeshStandardMaterial({color:0x0c141c,roughness:.08,metalness:.2,transparent:true,opacity:.2,depthWrite:false,envMap:neonEnv(renderer),envMapIntensity:1.4});
  // pictures made here have to follow the packed file's own numbering of the skin
  const fit=t=>{t.flipY=false;t.repeat.copy(paint.map.repeat);t.offset.copy(paint.map.offset);return t;};
  const sm=new THREE.MeshLambertMaterial({map:fit(sign),transparent:true,emissive:0xffffff,emissiveMap:sign,emissiveIntensity:.18,polygonOffset:true,polygonOffsetFactor:-2});P.signL.material=P.signR.material=sm;
  const lamp=c=>new THREE.MeshBasicMaterial({map:paint.map,color:new THREE.Color(c).multiplyScalar(2.4),toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2});P.lampF.material=lamp(0xfff0cc);P.lampR.material=lamp(0xff3038);
  const lid=new THREE.Group();lid.position.set(-2.16,1.53,0);root.add(lid);root.updateMatrixWorld(true);for(const q of P.lid.parent.children.filter(q=>q.geometry===P.lid.geometry))lid.attach(q);
  makeCabin(root,wheelZ);
  // how far it has gone, which way the front wheels point, how much further the back ones have spun
  const roll=(d,turn=0,extra=0)=>wheels.forEach((w,i)=>{w.spin.rotation.z=-(d+(i>1?extra:0))/.378;w.steer.rotation.y=i<2?turn:0;});
  return{root,lid,roll,rear:k=>P.lampR.material.color.setHex(0xff3038).multiplyScalar(k),lights:on=>{P.lampF.visible=P.lampR.visible=on;}};});
// a bear with bones: how he stands and walks. fwd: arm up in front, out: away from his side
export function rig(b){const rest={},q=new THREE.Quaternion(),e=new THREE.Euler();for(const s of['L','R'])for(const k of['arm','fore'])rest[k+s]=b[k+s].quaternion.clone();
    const arm=(s,fwd,out=0,bend=.25)=>{b['arm'+s].quaternion.copy(q.setFromEuler(e.set(-fwd,0,s==='L'?out:-out))).multiply(rest['arm'+s]);b['fore'+s].quaternion.copy(rest['arm'+s]).invert().multiply(q.setFromEuler(e.set(-bend,0,0))).multiply(rest['arm'+s]).multiply(rest['fore'+s]);};
    return{b,arm,leg(s,x,k=0,o=0){b['leg'+s].rotation.set(-x,0,o);b['shin'+s].rotation.set(k,0,0);},head(x,y=0,z=0){b.head.rotation.set(x,y,z);},
      walk(a,k){const s=Math.sin(a);this.leg('L',s*.62*k,Math.max(0,Math.cos(a))*.9*k);this.leg('R',-s*.62*k,Math.max(0,-Math.cos(a))*.9*k);return Math.abs(Math.cos(a))*.05*k;}};}
// the sticker they put on him downstairs
export function reduced(){const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const q=new THREE.CanvasTexture(c);q.colorSpace=THREE.SRGBColorSpace;q.anisotropy=4;return q;};return new THREE.Mesh(new THREE.CircleGeometry(.24,32),new THREE.MeshBasicMaterial({map:tex(256,256,(x)=>{x.fillStyle='#d8281c';x.beginPath();x.arc(128,128,126,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(128,128,112,0,7);x.stroke();x.translate(128,128);x.rotate(-.14);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='900 54px "Arial Narrow",sans-serif';x.fillText('REDUCED',0,2,204);}),transparent:true}));}
