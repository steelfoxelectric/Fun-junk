// The yellow staff earmuffs. They keep the tower's signal out, and Volt talks to him through them. Fox puts them on in the car at the start of Chapter 1 and never takes them off again.
import * as THREE from 'three';
export function earmuffs(singed=true){const g=new THREE.Group();g.name='earmuffs';g.userData.keep=true;const S=new THREE.SphereGeometry(1,18,14),L=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o}),add=(q,m,x,y,z,a=1,b=a,c=a)=>{const o=new THREE.Mesh(q,m);o.position.set(x,y,z);o.scale.set(a,b,c);g.add(o);return o;};
  const y=L(0xffb020),d=L(0x20242e),burn=L(0x3a2a16),led=new THREE.MeshBasicMaterial({color:0x5ad8ff});
  for(const s of[-1,1]){add(S,d,s*.262,.05,0,.05,.135,.135);add(S,y,s*.3,.05,0,.065,.12,.12);if(singed)add(S,burn,s*.318,.05+s*.045,-.035,.05,.062,.07);}
  add(new THREE.TorusGeometry(.3,.026,8,22,Math.PI),d,0,.07,0);add(new THREE.CylinderGeometry(.007,.007,.17,8),d,.31,.21,-.02);add(S,led,.31,.3,-.02,.017); // the little aerial Volt gets in on
  return g;}
