// The stock in the showroom (Chapter 3): bears asleep on their feet with a sleep mask on, and up and walking the moment the signal stops.
// One bear, drawn many times in one go. He is taken from the guard's model with his arms down; the walk, the nod, the arms and the mask are done on the graphics chip.
// plain: awake and no mask, for the ones on the roof. How awake he is only means how much he is walking; U.uNod bows every head.
// set(i, x, z, which way he faces, his step, how awake he is 0 to 1), then done() once a frame.
// lead: the ones at home instead (Chapter 4). No mask, eyes red because the signal has them, one paw up to hold somebody's hand; U.uWave lifts the other.
import * as THREE from 'three';
import {loadModel,neonEnv,dress} from './cast.js';
import {clone} from './vendor/utils/SkeletonUtils.js';
const E=Math.PI/2,f3=v=>`vec2(${v.y.toFixed(4)},${v.z.toFixed(4)})`;
export async function makeRanks(renderer,scene,n,{shadow=false,tall=1.62,lead=false,plain=false}={}){
  const f=await loadModel('guard'),o=clone(f.scene),b={},V=THREE.Vector3;let skin;o.updateMatrixWorld(true);o.traverse(q=>{if(q.isBone)b[q.name]=q;if(q.isSkinnedMesh)skin=q;});
  const at=k=>b[k].getWorldPosition(new V());for(const s of['L','R']){const d=at('fore'+s).sub(at('arm'+s));b['arm'+s].quaternion.setFromAxisAngle(new V(0,0,1),(-E-Math.atan2(d.y,d.x))*.84);}
  o.updateMatrixWorld(true);skin.skeleton.update();
  const src=skin.geometry,a=src.attributes,c=a.position.count,P=new Float32Array(c*3),Q=new Float32Array(c*3),W=new Float32Array(c*4),R=new Float32Array(c),p=new V(),q=new V(),m=new V(),N=skin.skeleton.bones.map(x=>x.name),I=new THREE.Vector4(),K=new THREE.Vector4();
  let lo=9,hi=-9;for(let i=0;i<c;i++){p.fromBufferAttribute(a.position,i);m.fromBufferAttribute(a.normal,i);q.copy(p).addScaledVector(m,.02*(Math.abs(p.x)+Math.abs(p.y)+Math.abs(p.z)+1e-3));skin.applyBoneTransform(i,p).applyMatrix4(skin.matrixWorld);skin.applyBoneTransform(i,q).applyMatrix4(skin.matrixWorld);q.sub(p).normalize();p.toArray(P,i*3);q.toArray(Q,i*3);lo=Math.min(lo,p.y);hi=Math.max(hi,p.y);
    I.fromBufferAttribute(a.skinIndex,i);K.fromBufferAttribute(a.skinWeight,i);for(let j=0;j<4;j++){const k=K.getComponent(j),w=N[I.getComponent(j)]||'';if(/^(leg|shin|foot)L/.test(w))W[i*4]+=k;if(/^(leg|shin|foot)R/.test(w))W[i*4+1]+=k;if(/^(shin|foot)/.test(w))W[i*4+2]+=k;if(w==='head')W[i*4+3]+=k;if(/^(arm|fore|hand)/.test(w))R[i]+=k;}}
  const HIP=at('legL').y,KNEE=at('shinL').y,NECK=at('head'),ARM=at('armL'),head=at('head'),S=tall?tall/(hi-lo):1;
  const X=THREE.DynamicDrawUsage,step=new THREE.InstancedBufferAttribute(new Float32Array(n),1).setUsage(X),wake=new THREE.InstancedBufferAttribute(new Float32Array(n),1).setUsage(X),mats=new THREE.InstancedBufferAttribute(new Float32Array(n*16),16).setUsage(X);
  const U={uT:{value:0},uWave:{value:0},uNod:{value:0},uTip:{value:0}},CODE=`${lead?'uniform float uT,uWave,uTip;':plain?'uniform float uNod;':''}attribute vec4 aW;attribute float aR,aS,aK;
vec2 tx(vec2 p,vec2 h,float a){vec2 d=p-h;float c=cos(a),s=sin(a);return vec2(d.x*c-d.y*s,d.x*s+d.y*c)+h;}
vec3 up(vec3 p,float o){float s=sin(aS)*aK,a=s*.42*(aW.x-aW.y),k=aW.z*max(0.,(aW.x>aW.y?-1.:1.)*cos(aS))*${lead?'(.6+uTip*1.5)':'.6'}*aK;
p.yz=tx(p.yz,o*vec2(${KNEE.toFixed(4)},0.),k);p.yz=tx(p.yz,o*vec2(${HIP.toFixed(4)},0.),-a);
${lead?`{float q=uTip*aK;p.y+=o*q*(.03+.17*abs(cos(aS)));p.yz=tx(p.yz,o*vec2(${HIP.toFixed(4)},0.),q*.24*smoothstep(${(HIP-.05).toFixed(3)},${(HIP+.25).toFixed(3)},p.y*o+(1.-o)*9.));}bool up_=p.x>0.;float hi=up_?1.:uWave;p.yz+=(p.yz-${f3(ARM)})*o*aR*hi*.5;p.yz=tx(p.yz,o*${f3(ARM)},-aR*(up_?2.75:.15+.3*s+uWave*2.45));p.x+=o*aR*max(0.,p.y-${ARM.y.toFixed(3)})*(up_?.12:uWave*(-.35+.6*sin(uT*9.)));`:plain?`p.yz=tx(p.yz,o*${f3(ARM)},-aR*(.06+.42*s*(p.x>0.?1.:-1.)));p.yz=tx(p.yz,o*${f3(NECK)},aW.w*uNod);`:`p.yz=tx(p.yz,o*${f3(ARM)},-aR*(aK*1.12+.1*s*(p.x>0.?1.:-1.)));
p.yz=tx(p.yz,o*${f3(NECK)},aW.w*(1.-aK)*.42);`}
p.y+=o*aK*abs(cos(aS))*.035;return p;}
`;
  const move=(s,lift)=>{Object.assign(s.uniforms,U);s.vertexShader=CODE+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;${lift||''}transformed=up(transformed,1.);`).replace('#include <beginnormal_vertex>','vec3 objectNormal=up(normal,0.);');};
  const all=[];const put=(g,mat,lift,key)=>{g.setAttribute('aS',step);g.setAttribute('aK',wake);const was=mat.onBeforeCompile;mat.onBeforeCompile=(s,r)=>{if(was)was(s,r);move(s,lift);};mat.customProgramCacheKey=()=>'ranks'+lead+plain+key;const u=new THREE.InstancedMesh(g,mat,n);u.instanceMatrix=mats;u.frustumCulled=false;scene.add(u);all.push(u);return u;};
  const g=new THREE.BufferGeometry();g.setIndex(src.index);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Q,3));g.setAttribute('uv',a.uv);g.setAttribute('aW',new THREE.BufferAttribute(W,4));g.setAttribute('aR',new THREE.BufferAttribute(R,1));
  const mt=skin.material.clone();mt.vertexColors=false;mt.envMap=neonEnv(renderer);dress(mt,{value:.35});mt.envMapIntensity=.5;const body=put(g,mt,'','b');
  {const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=s=>move(s);d.customProgramCacheKey=()=>'ranksD'+lead+plain;body.customDepthMaterial=d;body.castShadow=body.receiveShadow=shadow;}
  // what he wears on his head. Everything here turns with it
  const on=(L,w=1)=>{const G=L.map(([q,M])=>{const e=(q.index?q.toNonIndexed():q).applyMatrix4(M);return e;}),r=new THREE.BufferGeometry(),k=G.reduce((s,q)=>s+q.attributes.position.count,0);for(const[t,z]of[['position',3],['normal',3]]){const v=new Float32Array(k*z);let i=0;for(const q of G){v.set(q.attributes[t].array,i);i+=q.attributes[t].array.length;}r.setAttribute(t,new THREE.BufferAttribute(v,z));}
    const v=new Float32Array(k*4);for(let i=0;i<k;i++)v[i*4+3]=w;r.setAttribute('aW',new THREE.BufferAttribute(v,4));r.setAttribute('aR',new THREE.BufferAttribute(new Float32Array(k),1));return r;};
  const M=(x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(new V(head.x+x,head.y+y,head.z+z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V(sx,sy,sz)),SP=()=>new THREE.SphereGeometry(1,16,10);
  put(on([[SP(),M(-.158,.272,.352,.052,.052,.03)],[SP(),M(.158,.272,.352,.052,.052,.03)]]),new THREE.MeshBasicMaterial({color:0xff3a22,toneMapped:false}),lead||plain?'':'transformed.z-=(1.-aK)*.16;','e');
  // the mask lies over his eyes; its strap goes round under his cap
  const mid=-.03,deep=.31,wide=.345,LIFT=`{float m=smoothstep(.2,.9,aK);transformed.y+=m*.2;transformed.xz=(transformed.xz-vec2(${head.x.toFixed(3)},${(head.z+mid).toFixed(3)}))*(1.-.05*m)+vec2(${head.x.toFixed(3)},${(head.z+mid).toFixed(3)});}`;
  const patch=new THREE.SphereGeometry(1,22,8,E-1.02,2.04,E-.36,.72); // the front of a ball: one piece from temple to temple
  if(!lead&&!plain)put(on([[patch,M(0,.27,mid,.43,.4,.455)],[new THREE.TorusGeometry(1,.045,6,36),M(0,.275,mid,wide,deep,.6,E)]]),new THREE.MeshLambertMaterial({color:0x8d86b8,side:THREE.DoubleSide}),LIFT,'m');
  const lash=new THREE.TorusGeometry(.062,.009,5,14,Math.PI);if(!lead&&!plain)put(on([-1,1].map(s=>[lash,M(s*.15,.285,mid+.445,1,1,1,0,s*.35,Math.PI)])),new THREE.MeshBasicMaterial({color:0x1b1830}),LIFT,'l');
  const rod=new THREE.CylinderGeometry(.013,.02,.5,6);put(on([[rod,M(-.3,.8,-.02,1,1,1,0,0,.2)],[SP(),M(-.36,1.07,-.02,.045)]]),new THREE.MeshLambertMaterial({color:0xaab2c0,emissive:0x33070a}),'','a');
  const m4=new THREE.Matrix4(),qt=new THREE.Quaternion(),ys=new V(0,1,0),sc=new V(S,S,S);o.removeFromParent();
  return{set(i,x,z,ry,s,k,lean=0){qt.setFromAxisAngle(ys,ry);if(lean)qt.multiply(new THREE.Quaternion().setFromAxisAngle(new V(0,0,1),lean));m4.compose(p.set(x,-lo*S,z),qt,sc).toArray(mats.array,i*16);step.array[i]=s;wake.array[i]=k;},done(){step.needsUpdate=wake.needsUpdate=mats.needsUpdate=true;},count(k){for(const u of all)u.count=k;},show(v){for(const u of all)u.visible=v;},bones:N,U};
}
