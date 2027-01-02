// The sleepwalkers of Chapter 5: a rabbit, a beagle and Ryker. The arms-out pose is baked into the models; each kind is drawn in one go and the legs are swung on the graphics chip.
import * as THREE from 'three';
import {loadModel,neonEnv,dress} from './cast.js';
const HIP='.745',KNEE='.40';
const HEAD=`attribute vec4 aW;attribute float aS;
vec2 turnX(vec2 p,float h,float a){vec2 d=vec2(p.x-h,p.y);float c=cos(a),s=sin(a);return vec2(d.x*c+d.y*s+h,d.y*c-d.x*s);}
vec3 stepX(vec3 p,vec4 w,float s,float o){float a=s*.40*(w.y-w.x),k=w.z*max(0.,(w.y>w.x?-s:s))*.55;p.yz=turnX(p.yz,o*${KNEE},-k);p.yz=turnX(p.yz,o*${HIP},a);return p;}
`;
const walk=(s,normal)=>{s.vertexShader=HEAD+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=stepX(position,aW,aS,1.);');if(normal)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=stepX(normal,aW,aS,0.);').replace('#include <color_vertex>','vColor=mix(vec3(1.),instanceColor,aW.w);');};
/* list: [{name, n, tint:[colours]}]. Returns set(kind, i, matrix, step) and done(). */
export async function makeCrowd(renderer,scene,list,shadow){const kinds=[];
  for(const q of list){const g=await loadModel(q.name);g.scene.updateMatrixWorld(true);let src;g.scene.traverse(o=>{if(o.isMesh)src=o;});const geo=new THREE.BufferGeometry(),a=src.geometry.attributes,p=a.position,P=new Float32Array(p.count*3),v=new THREE.Vector3();
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(src.matrixWorld);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;}
    geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',a.normal);geo.setAttribute('uv',a.uv);geo.setAttribute('aW',a.color);geo.setIndex(src.geometry.index);const S=new THREE.InstancedBufferAttribute(new Float32Array(q.n),1);S.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('aS',S);
    const m=src.material;m.vertexColors=false;m.envMap=neonEnv(renderer);dress(m,{value:.35});m.envMapIntensity=.4;for(const t of[m.map,m.normalMap])if(t)t.anisotropy=4;const lit=m.onBeforeCompile;m.onBeforeCompile=s=>{lit(s);walk(s,true);};m.customProgramCacheKey=()=>'crowd';
    const o=new THREE.InstancedMesh(geo,m,q.n);o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.tint.forEach((c,i)=>o.setColorAt(i,new THREE.Color(c)));
    const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=s=>walk(s,false);d.customProgramCacheKey=()=>'crowdD';o.customDepthMaterial=d;o.castShadow=o.receiveShadow=!!shadow;scene.add(o);kinds.push(o);}
  return{set(k,i,m,s){kinds[k].setMatrixAt(i,m);kinds[k].geometry.attributes.aS.array[i]=s;},show(v){for(const o of kinds)o.visible=v;},done(){for(const o of kinds){o.instanceMatrix.needsUpdate=true;o.geometry.attributes.aS.needsUpdate=true;}}};}
