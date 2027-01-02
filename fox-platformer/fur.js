// Real fur and whiskers for a close look at Volt. Thin copies of her head and tail are drawn one outside the other, each showing only the hairs that reach that far.
// The hairs grow from fixed spots on her skin (uRest, from cast.js), lie back along the head and down the tail, and are shorter on the muzzle and ears. Only for scenes: fluff(volt) once, then .on to show it.
import * as THREE from 'three';
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
// where the hairs are: a small block of random points, worked out once and repeated. red = how near the closest hair is, green = that hair's own random number
let hairs;function hairT(){if(hairs)return hairs;const C=12,R=5,N=C*R,D=new Uint8Array(N*N*N*4),J=new Float32Array(C*C*C*4);for(let i=0;i<J.length;i++)J[i]=Math.random();const at=(x,y,z)=>(((z+C)%C)*C*C+((y+C)%C)*C+(x+C)%C)*4;
  for(let z=0,n=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,n+=4){const X=(x+.5)/R,Y=(y+.5)/R,Z=(z+.5)/R,a=Math.floor(X-.5),b=Math.floor(Y-.5),c=Math.floor(Z-.5);let d=9,g=0;for(let k=0;k<8;k++){const p=a+(k&1),q=b+(k>>1&1),r=c+(k>>2&1),o=at(p,q,r),e=(X-p-.2-.6*J[o])**2+(Y-q-.2-.6*J[o+1])**2+(Z-r-.2-.6*J[o+2])**2;if(e<d){d=e;g=J[o+3];}}
    D[n]=Math.min(1,Math.sqrt(d))*255;D[n+1]=g*255;D[n+3]=255;}
  hairs=new THREE.Data3DTexture(D,N,N,N);hairs.wrapS=hairs.wrapT=hairs.wrapR=THREE.RepeatWrapping;hairs.minFilter=hairs.magFilter=THREE.LinearFilter;hairs.unpackAlignment=1;hairs.needsUpdate=true;return hairs;}
export function fluff(volt,layers){
  const {skin,bones}=volt.actor,V=new THREE.Vector3(),W=new THREE.Vector3();let made=null,mats=[],shells=[],on=false;
  const tail=new THREE.Vector3(0,-.85,-.5).normalize();
  function lengths(G){ // how long the hair is at every corner of the model, and which way it lies
    const P=G.attributes.position,I=G.attributes.skinIndex,w=G.attributes.skinWeight,N=skin.skeleton.bones.map(b=>b.name),inv=skin.skeleton.boneInverses,h=N.indexOf('head'),S=1/inv[h].getMaxScaleOnAxis(),nr=G.attributes.normal,A=new Float32Array(P.count*4);
    for(let i=0;i<P.count;i++){let hw=0,tw=0;for(let j=0;j<4;j++){const n=N[I.getComponent(i,j)],k=w.getComponent(i,j);if(n==='head')hw+=k;else if(n.startsWith('tail'))tw+=k;}if(hw+tw<.5)continue;let L,lie;
      if(tw>hw){L=.03*sm(.5,1,tw);lie=W.copy(tail).multiplyScalar(1.15);}
      else{V.fromBufferAttribute(P,i).applyMatrix4(inv[h]);const x=V.x/1.449,y=V.y/1.449+.905,z=V.z/1.449+.03,X=Math.abs(x),ear=sm(1.035,1.05,y)*sm(.035,.05,X);L=.008+.006*sm(.07,.0,z);L*=(1-.7*ear)*(1-.75*sm(.07,.115,z))*sm(.016,.027,Math.hypot((X-.036)*.85,y-.979))*sm(.5,.9,hw)*(1-sm(.137,.143,z))*sm(.918,.925,y);lie=W.set(x*3,y>1.03?.35:-.45,-.9).normalize().multiplyScalar(1.1);}
      V.fromBufferAttribute(nr,i).normalize();lie.addScaledVector(V,-lie.dot(V));A.set([lie.x*L*S,lie.y*L*S,lie.z*L*S,L*S],i*4);}
    return A;}
  function build(){for(const m of shells)m.removeFromParent();if(made)made.g.dispose();shells=[];const G=skin.geometry,A=lengths(G),g=new THREE.BufferGeometry();for(const k in G.attributes)g.setAttribute(k,G.attributes[k]);g.setAttribute('aFur',new THREE.BufferAttribute(A,4));const ix=G.index.array,out=[];for(let i=0;i<ix.length;i+=3)if(A[ix[i]*4+3]||A[ix[i+1]*4+3]||A[ix[i+2]*4+3])out.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(out);made={from:G,g,tris:out.length/3};
    const n=layers||(out.length>30000?14:9),base=skin.material;for(let i=1;i<=n;i++){let m=mats[i-1];if(m){m.userData.H.value=i/n;for(const k of['map','normalMap','roughnessMap','emissiveMap'])m[k]=base[k];}else{const H={value:i/n};m=mats[i-1]=new THREE.MeshStandardMaterial().copy(base);m.userData={H};m.metalness=0;m.metalnessMap=null;m.onBeforeCompile=s=>{base.onBeforeCompile(s);s.uniforms.uH=H;s.uniforms.uHair={value:hairT()};
        s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aFur;uniform float uH;varying float vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=aFur.w;transformed+=normalize(normal)*aFur.w*uH*(1.-.35*uH)+aFur.xyz*uH*uH;');
        s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uH;uniform highp sampler3D uHair;varying float vL;float vStrand;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
          if(vL<=0.)discard;
          // on her face the hairs run back from the nose: fine and short by it, longer and coarser over the cheeks
          vec3 hp=vRest.xyz/.0408,fp=vHead-vec3(0.,.06,.185);if(vHead.y>.01&&abs(vRest.x)<.2){float fr=length(fp);hp=fp/fr*(5.2+13.*fr)+vec3(fr*11.);}
          vec4 hr=texture(uHair,hp);vStrand=hr.g;float tuft=texture(uHair,vRest.xyz/.31).r;if(hr.r>.62*(1.-uH*.86)||uH>.38+.62*hr.g*(1.1-.7*tuft))discard;`)
          .replace('#include <opaque_fragment>','outgoingLight*=mix(.62,1.38,uH)*(.84+.32*vStrand);\n#include <opaque_fragment>');};
      m.customProgramCacheKey=()=>'fur';}const o=new THREE.SkinnedMesh(g,m);o.position.copy(skin.position);o.quaternion.copy(skin.quaternion);o.scale.copy(skin.scale);o.updateMatrix();o.bind(skin.skeleton,skin.bindMatrix);o.frustumCulled=false;o.receiveShadow=true;o.visible=on;o.renderOrder=-i;skin.parent.add(o);shells.push(o);}}
  // whiskers: four a side, from the muzzle
  const wm=new THREE.MeshStandardMaterial({color:0xc4ccd6,roughness:.5,transparent:true,opacity:.75}),ws=new THREE.Group();for(const m of[-1,1])for(let i=0;i<4;i++){const y=.040+i*.005,z=.128-i*.008,a=new THREE.Vector3(m*(.036+i*.0018),y,z),L=.075+.012*(i%3),c=new THREE.QuadraticBezierCurve3(a,a.clone().add(new THREE.Vector3(m*L*.6,.006+i*.005,-L*.12)),a.clone().add(new THREE.Vector3(m*L,-.012+i*.007,-L*.55)));ws.add(new THREE.Mesh(new THREE.TubeGeometry(c,8,.00042,4),wm));}
  bones.head.add(ws);ws.visible=false;
  return{get tris(){return made&&made.tris*shells.length;},update(){if(on&&(!made||made.from!==skin.geometry))build();},
    set on(v){on=v;ws.visible=v;if(v&&(!made||made.from!==skin.geometry))build();for(const s of shells)s.visible=v;}};}
