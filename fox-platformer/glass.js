// Anything tall in the middle of a room turns to glass while it is between Fox and the camera, and the camera takes no notice of it (thin, in solids).
import * as THREE from 'three';
export function makeGlass(scene,camera){const L=[];return{
  // o: {x, z, w, d, h, g: what is hidden, s: its entry in solids, if:() => whether it may}
  add(o){const m=new THREE.MeshBasicMaterial({color:o.c||0x5c3a2c,transparent:true,opacity:0,depthWrite:false}),e=new THREE.LineBasicMaterial({color:o.e||0xe0b080,transparent:true,opacity:0,depthWrite:false}),b=new THREE.BoxGeometry(o.w,o.h,o.d),ghost=new THREE.Group();for(const q of[new THREE.Mesh(b,m),new THREE.LineSegments(new THREE.EdgesGeometry(b),e)]){q.layers.set(1);ghost.add(q);}ghost.position.set(o.x,o.h/2,o.z);ghost.visible=false;scene.add(ghost);if(o.s)o.s.thin=true;L.push({...o,ghost,m,e,a:0});},
  update(f){const c=camera.position;for(const q of L){let hit=false;const w=q.w/2+.12,d=q.d/2+.12;if(Math.abs(f.x-q.x)<14)for(let i=0;i<=15&&!hit;i++){const u=i/15;hit=Math.abs(f.x+(c.x-f.x)*u-q.x)<w&&Math.abs(f.z+(c.z-f.z)*u-q.z)<d&&f.y+.5+(c.y-f.y-.5)*u<q.h+.15&&!(f.y>=q.h-.1&&u<.12);}
    q.a+=((hit?1:0)-q.a)*.2;if(!hit&&q.a<.01)q.a=0;const on=q.a>.5,k=on?1-(q.a-.5)*2:q.a*2;q.ghost.visible=q.a>0;q.g.visible=!on;q.m.opacity=on?.12+.5*k:.62*k;q.e.opacity=on?.5:.5*k;}}};}
