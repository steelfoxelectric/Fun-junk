// Two small looks every chapter shares.
import * as THREE from 'three';
// a column of light: bright down the middle, gone at the edges, so it reads as light and not as a yellow pipe
export function softBeam(m){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBn,vBp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBn=normalize(normalMatrix*normal);vBp=-(modelViewMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBn,vBp;').replace('#include <color_fragment>','#include <color_fragment>\nvec2 bn=normalize(vBn.xz+1e-5),bp=normalize(vBp.xz+1e-5);float bk=abs(dot(bn,bp));diffuseColor.a*=bk*bk*bk;');};m.customProgramCacheKey=()=>'beam';return m;}
// the shadow on the floor under somebody: dark in the middle, fading out
let tex;export function softShadow(){if(!tex){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.45,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);tex=new THREE.CanvasTexture(c);}
  return new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:.6,depthWrite:false});}
// three draws a see-through, two-sided surface twice and looks its shader up again each time. For light that is added on, once looks the same
export function onePass(scene){scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material))if(m.transparent&&m.side===THREE.DoubleSide&&m.blending===THREE.AdditiveBlending)m.forceSinglePass=true;});}
