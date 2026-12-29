// Ryker, the man asleep against the back of Fox's car (Chapter 5). One model with bones: arms up while he sleeps, down once he is awake. He is also the customer who phones after Chapter 4.
import * as THREE from 'three';
import {makeActor} from './cast.js';
// eyes that open and shut, and the earmuffs Fox hands him, on a Ryker that has just loaded
export function rykerFace(a){
  // his eyes: shallow, set into the sockets, with a lid that slides down over the top third (all the way when he sleeps or blinks)
  const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.fillStyle='#120d0c';x.fillRect(0,0,128,64);const disc=(r,f)=>{x.fillStyle=f;x.beginPath();x.arc(32,32,r,0,7);x.fill();};disc(24,'#a89d8e');disc(18,'#2a1606');disc(15,'#b06a1c');disc(8.5,'#0a0705');x.fillStyle='#fff';x.beginPath();x.arc(37,26,3,0,7);x.fill();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const em=new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.16,roughness:.25}),lm=new THREE.MeshStandardMaterial({color:0x1d1a1a,roughness:1}),g=new THREE.SphereGeometry(1,16,12),lid=new THREE.SphereGeometry(1.12,14,6,0,Math.PI*2,0,Math.PI/2),eyes=[];
  for(const s of[-1,1]){const e=new THREE.Group(),b=new THREE.Mesh(g,em),l=new THREE.Mesh(lid,lm);e.position.set(s*.074,.186,.189);e.scale.set(.027,.021,.009);e.add(b,l);e.rotation.y=s*.55;a.bones.head.add(e);eyes.push({e,l});}
  // the earmuffs Fox hands him
  const muffs=new THREE.Group(),y=new THREE.MeshStandardMaterial({color:0xffb020,roughness:.6}),d=new THREE.MeshStandardMaterial({color:0x20242e,roughness:.8});for(const s of[-1,1]){const m=new THREE.Mesh(g,y);m.scale.set(.045,.075,.075);m.position.set(s*.178,.16,.02);muffs.add(m);}const band=new THREE.Mesh(new THREE.TorusGeometry(.19,.016,6,18,Math.PI),d);band.position.set(0,.17,.02);band.scale.y=1.12;muffs.add(band);a.bones.head.add(muffs);
  return{eyes,muffs,look(o){for(const q of eyes){q.e.visible=o>.02;q.l.rotation.x=1.2-1.6*o;}}};}
export async function makeRyker(renderer,shadow){
  const parts={},bend={};for(const k of['body','head','armL','armR','legL','legR','tail']){parts[k]=new THREE.Group();bend[k]={value:new THREE.Vector2()};}
  const M={bend,sink:0,sway:0},a=await makeActor('ryker',{renderer,rim:{value:.5},parts,M,hang:.93}),root=new THREE.Group();root.add(a.root);a.mat.envMapIntensity=.5;a.skin.castShadow=a.skin.receiveShadow=!!shadow;
  const {eyes,muffs}=rykerFace(a);
  // awake 0..1, step = how far through his stride, stride 0..1, look: nod and turn of the head
  function pose({awake=0,step=0,stride=0,nod=0,turn=0,blink=0,ears=false,bump=0}){const s=Math.sin(step),z=1-awake,L=(v,w)=>v*z+w*awake;
    parts.body.rotation.set(.03+bump*.05,0,Math.sin(step*.5)*.05*z);parts.head.rotation.set(L(.22-bump*.12,nod),turn*awake,Math.sin(step*.5)*.08*z);
    parts.armL.rotation.set(L(-1.42+.04*s,-.12+s*.3*stride),0,L(.06,.1));parts.armR.rotation.set(L(-1.34-.04*s,-.12-s*.3*stride),0,L(-.06,-.1));bend.armL.value.x=L(-.1,-.25);bend.armR.value.x=L(-.18,-.25);
    for(const[k,q]of[['legL',s],['legR',-s]]){parts[k].rotation.x=-q*.42*stride;bend[k].value.x=Math.max(0,Math.cos(step+(k==='legL'?0:Math.PI)))*.7*stride;}
    parts.tail.rotation.set(.1,Math.sin(step*.5)*.12,0);const o=Math.max(0,Math.min(1,(awake-.25)*2))*(1-blink);for(const q of eyes){q.e.visible=o>.02;q.l.rotation.x=1.2-1.6*o;}muffs.visible=ears;a.update();}
  pose({});return{root,pose,bones:a.bones,reach:a.reach};}
