// The bear Fox burned, on his way into the car (Chapter 1): off the roof, up to the open window, stuck in it, through it, into the passenger seat, belt on.
// Everything here is in the car's own space: nose along +x, the driver's side is -z. The bear faces his own +x.
import * as THREE from 'three';
const N=Math.PI,E=N/2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=k=>{k=cl(k);return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k,V=(...a)=>new THREE.Vector3(...a);
const SEAT=[.2,1.265,.38],ROOF=[-.75,2.45,.1],G=[.27,.53,-1.42],HANG=[.27,.95,-1.14],ANCHOR0=V(),ANCHOR=V(-.34,.17,.46),HOME=V(-.08,.0,.44),BUCKLE=V(.1,-.3,-.25);
const WORN=[[-.13,.115,.31],[-.02,.115,.285],[.1,.085,.25],[.155,.03,.18],[.235,-.04,.09],[.235,-.11,.0],[.205,-.17,-.09],[.175,-.24,-.17],[.1,-.3,-.25]].map(p=>V(...p)); // how the strap lies on him once it is done up
export function makeStowaway(bear,tk){
  let b=null,rest=null;const n=31,geo=new THREE.PlaneGeometry(1,1,n-1,1),mat=new THREE.MeshLambertMaterial({color:0x8b93a2,side:THREE.DoubleSide}),strap=new THREE.Mesh(geo,mat),clip=new THREE.Group();strap.frustumCulled=false;
  // it lies on fur, and fur is lumpy: wherever it is within 6 cm of his surface it is drawn on top of him, never half in and half out
  const near={value:.06};mat.onBeforeCompile=q=>{q.uniforms.uN=near;q.vertexShader='uniform float uN;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 nearer=projectionMatrix*vec4(mvPosition.xyz*(1.-uN/length(mvPosition.xyz)),1.);gl_Position.z=nearer.z/nearer.w*gl_Position.w;');};
  {const m=new THREE.MeshLambertMaterial({color:0xc8d0d8}),a=new THREE.Mesh(new THREE.BoxGeometry(.02,.075,.055),m),c=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.065),new THREE.MeshLambertMaterial({color:0x1a1d24}));a.position.y=-.02;c.position.y=.025;clip.add(a,c);}bear.add(strap,clip);
  const way=new THREE.CatmullRomCurve3([HOME,V(.2,.07,.34),V(.33,-.02,.08),V(.3,-.2,-.14),BUCKLE]),paw=V(),pts=WORN.map(()=>V()),line=new THREE.CatmullRomCurve3([ANCHOR,...pts]),a=V(),T=V(),A=V(),F=V(),H=V(),d=V(),u=V(),e=V(),q=new THREE.Quaternion(),p=new THREE.Quaternion();
  const load=B=>{b=B;rest={};for(const k in b)if(b[k].isBone)rest[k]=b[k].quaternion.clone();};
  const relax=()=>{if(b)for(const k in rest)b[k].quaternion.copy(rest[k]);};
  const turn=(k,x,y=0,z=0)=>{if(b)b[k].quaternion.multiply(q.setFromEuler(new THREE.Euler(x,y,z)));};
  const spin=(o,from,to)=>{q.setFromUnitVectors(from.normalize(),to.normalize());o.parent.getWorldQuaternion(p);o.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));o.updateWorldMatrix(false,true);};
  // a paw on a point (in his own space), elbow towards pole. k: how far he has got with it
  function reach(s,to,k,pole){if(!b||k<.01)return;bear.updateWorldMatrix(true,true);const o=b['arm'+s],f=b['fore'+s],h=b['hand'+s];o.getWorldPosition(A);f.getWorldPosition(F);h.getWorldPosition(H);T.copy(to);bear.localToWorld(T);T.lerp(H,1-k);const la=A.distanceTo(F),lf=F.distanceTo(H),D=Math.min(A.distanceTo(T),(la+lf)*.99);d.subVectors(T,A).normalize();const ca=cl((la*la+D*D-lf*lf)/(2*la*D),-1,1);
    u.set(...pole).transformDirection(bear.matrixWorld);u.addScaledVector(d,-u.dot(d)).normalize();e.copy(d).multiplyScalar(ca).addScaledVector(u,Math.sqrt(1-ca*ca));spin(o,F.sub(A),e);f.getWorldPosition(F);h.getWorldPosition(H);T.copy(A).addScaledVector(d,D);spin(f,H.sub(F),T.sub(F));}
  // on his feet; k bends his knees
  const legs=(k,l=0,r=0)=>{if(!b)return;for(const[s,x]of[['L',l],['R',r]]){b['leg'+s].rotation.set(-k-x,0,0);b['shin'+s].rotation.set(k*1.5+Math.max(0,x)*.9,0,0);}};
  const put=(x,y,z,s=.8)=>{bear.position.set(x,y,z);bear.scale.setScalar(s);bear.rotation.set(0,0,0);bear.visible=true;strap.visible=clip.visible=false;relax();};
  // the strap, from the pillar to wherever the end of it is (v: 0 hanging on the pillar, 1 done up)
  const round=p=>{for(const[y,rx,ry,rz]of[[-.12,.25,.34,.35],[.3,.27,.25,.27]]){const k=Math.hypot(p.x/rx,(p.y-y)/ry,p.z/rz);if(k<1){const w=Math.sqrt(Math.max(0,1-((p.y-y)/ry)**2)),m=w/Math.max(.05,Math.hypot(p.x/rx,p.z/rz));p.x*=m;p.z*=m;}}return p;}; // it goes round him, not through him
  const tan=V(),out=V(),side=V();
  function belt(v){strap.visible=clip.visible=true;way.getPoint(v,paw);const w=ease((v-.35)/.5);near.value=.012+.05*w;for(let i=0;i<pts.length;i++)round(pts[i].lerpVectors(ANCHOR,paw,(i+1)/pts.length)).lerp(WORN[i],w);if(w>=1)paw.lerp(BUCKLE,ease((v-.85)/.15));pts[pts.length-1].copy(paw);line.updateArcLengths();
    lay(line);clip.position.copy(paw);}
  const LINE2=new THREE.CatmullRomCurve3([ANCHOR0,...pts]);
  function lay(line){const P=geo.attributes.position;for(let i=0;i<n;i++){const k=i/(n-1);line.getPoint(k,a);line.getTangent(k,tan);out.set(Math.max(.12,a.x),.0,a.z*.6).normalize();side.crossVectors(tan,out).normalize().multiplyScalar(.036);for(const r of[0,1]){const m=r?1:-1;P.setXYZ(i+r*n,a.x+m*side.x,a.y+m*side.y,a.z+m*side.z);}}P.needsUpdate=true;geo.computeVertexNormals();}
  // the same strap when he is trying to get out of it: both ends stay with the car while he moves, and the middle goes round him
  const SEATED=()=>{put(SEAT[0]-.04,SEAT[1]-.17,SEAT[2]-.02,.94);bear.updateMatrix();},home=new THREE.Matrix4(),inv=new THREE.Matrix4();
  function tight(slack=0){strap.visible=clip.visible=true;near.value=.062;bear.updateMatrix();inv.copy(bear.matrix).invert();const fix=v=>v.applyMatrix4(home).applyMatrix4(inv);
    ANCHOR0.copy(ANCHOR);fix(ANCHOR0);paw.copy(BUCKLE);fix(paw);for(let i=0;i<pts.length;i++)pts[i].copy(WORN[i]);for(let i=0;i<pts.length;i++){const k=i/(pts.length-1),e=Math.max(0,k*2-1.1);pts[i].lerp(paw,e*e*1.2>1?1:e*e*1.2);round(pts[i]);pts[i].x+=slack*Math.sin(N*k);}pts[pts.length-1].copy(paw);LINE2.updateArcLengths();lay(LINE2);clip.position.copy(paw);}
  return{load,
    // 0..12.8, and round again: he is parked, he wants to get out, and the belt has him. For the security camera in Chapter 2 (tools/film_monitor.txt)
    stuck(t){SEATED();home.copy(bear.matrix);const on=(a,b,r=.25)=>ease((t-a)/r)*(1-ease((t-b)/r)),jerk=x=>t>x?Math.exp(-(t-x)*7)*Math.sin((t-x)*26):0;
      const pull=on(.5,.75,.12)+on(1.25,1.5,.12)+on(1.9,2.5,.12),look=on(2.7,3.7),go=ease((t-4)/.5)*(1-ease((t-6.7)/.13)),strain=go*(t>4.6&&t<6.7?Math.sin(t*22):0),snap=jerk(6.75),reel=ease((t-9.5)/.12)*(1-ease((t-12.1)/.6)),slump=ease((t-10.2)/.5)*(1-ease((t-12.2)/.5)),cam=on(10.9,12,.3);
      bear.position.y+=.03*pull+.07*go-.03*reel-.04*slump;bear.position.z+=-.3*go+.03*snap;bear.position.x+=.04*pull-.05*reel+.03*go;bear.rotation.set(-.62*go-.03*strain+.2*snap,.25*go,-.12*pull+.14*reel);
      legs(1.25,.25*strain,-.25*strain);turn('spine',.1*slump,0,0);turn('chest',.08*slump);
      turn('head',.34*look+.3*on(7.4,9.9)+.42*slump*(1-cam)-.42*cam-.25*pull,-.45*go+.32*look+.25*on(7.4,9.9)-.12*cam,.05*snap+.05*strain);
      tight(.0);
      const L=[-.2,-1,.8],R=[-.2,-1,-.8];if(go>.02){bear.updateMatrix();inv.copy(bear.matrix).invert();a.set(.4,1.27,-.52).applyMatrix4(inv);reach('R',a,go,R);a.set(.48,1.22,-.34).applyMatrix4(inv);reach('L',a,go*.9,L);}
      else{const k=Math.max(ease((t-.05)/.3)*(1-ease((t-3.8)/.2)),on(7.7,9.55));if(k>.02){a.copy(paw);a.x+=.05+.05*pull;a.y+=.05*pull;reach('R',a,k,R);a.set(.26+.14*pull,-.02+.06*pull,.02);reach('L',a,k*(t<4?1:0),L);}}},
    roof(y){put(...ROOF);bear.rotation.y=y;},
    // 0..3.1: sits, slides off, lands on his feet, looks one way and then the other
    down(t){const k=cl((t-1.45)/.55),g=t-2,land=g>0?Math.exp(-g*5)*Math.cos(g*13):0;put(mix(ROOF[0],G[0]-.5,k),mix(ROOF[1],G[1],k)+4*.26*k*(1-k)-.1*land*(g>0),mix(ROOF[2],G[2],k));bear.rotation.y=mix(.25*ease((t-1.2)/.3),E,ease((t-1.3)/.35))*(1-ease((t-1.95)/.3));
      if(k>0)legs(g>0?.75*Math.max(0,land)+.05:mix(1.2,.1,ease(k*1.3)));const up=Math.sin(N*k);if(k>0&&k<1){turn('armL',-.5*up,0,-1.4*up);turn('armR',-.5*up,0,1.4*up);}turn('chest',.35*Math.max(0,land));
      turn('head',0,.95*ease((t-2.3)/.16)-1.9*ease((t-2.68)/.2));if(b&&t<1.45)turn('head',.12*ease((t-.7)/.3));return 0;},
    // 0..5.2: his first go at the window. Paws on the sill, he hangs there and kicks, one paw goes, then the other, and he is flat on his back. He looks at it, and gets up
    slip(t0){const HOLD=1.3,w=cl(t0-1.05,0,HOLD),t=t0-w,hang=ease(w/.12)*(1-ease((t-1.1)/.1)),tire=ease((w-.75)/.5),kick=hang*(1-.35*tire),j=cl((t-.75)/.3),off=ease((t-1.12)/.3),f=cl((t-1.32)/.4),fall=f*f,g=t-1.72,land=g>0?Math.exp(-g*6)*Math.cos(g*15):0,up=ease((t-2.75)/.75),lie=fall*(1-up);
      const top=mix(G[1],HANG[1]-.03,Math.sin(E*j)),y=mix(top-.16*off,.27,fall)-.09*ease((t-.35)/.3)*(1-ease((t-.72)/.1));
      put(G[0],mix(y,G[1],up)+.035*kick*Math.abs(Math.sin(w*9.5))-.05*tire*hang+.05*Math.max(0,land)*lie+.1*Math.sin(N*up),mix(mix(mix(G[2],HANG[2],j),-1.98,ease(f)),G[2],up));
      bear.rotation.set(.09*kick*Math.sin(w*9.5),-E,1.38*lie+.1*land*lie+.1*tire*hang);
      const cr=ease((t-.35)/.3)*(1-ease((t-.74)/.1)),run=(t>1.05&&t<1.75?1:0)*Math.sin(t*24)+1.15*kick*Math.sin(w*19),sit=ease((t-1.72)/.15)*(1-ease((t-2.75)/.4));legs(.95*cr+.08+.75*sit+.6*Math.sin(N*up),.6*run+.16*land*sit,-.6*run-.12*land*sit);
      turn('head',-.5*ease((t-.1)/.25)*(1-ease((t-1.3)/.2))-.45*ease((t-3.3)/.3),.35*ease((t-2.0)/.2)*(1-ease((t-2.6)/.2)));
      const sw=ease((t-1.35)/.15)*(1-ease((t-2.7)/.3));turn('armL',-.3*sw,0,-1.1*sw);turn('armR',-.3*sw,0,1.1*sw);
      const h=ease((t-.7)/.2)*(1-ease((t-1.3)/.08));if(h>0)for(const[s,z]of[['L',.19],['R',-.19]]){const o=s==='L'?.6*ease((w-.7)/.12)*(1-ease((w-.95)/.12)):0;/* a paw comes off, and goes back */T.set(G[0]-z*.8,1.27-.14*off-.22*o,-.93-.08*off-.12*o);tk.localToWorld(T);bear.updateWorldMatrix(true,false);bear.worldToLocal(T);reach(s,a.copy(T),h,[-.6,-.5,z>0?1:-1]);}
      return t0>1.05&&t0<3?.01*Math.exp(-(t0-1.05)*6)*Math.sin((t0-1.05)*20)+.005*kick*Math.sin(w*19):0;},
    // 0..5: the window. Returns how much the car rocks
    window(t){const j=cl((t-.75)/.36),slip=.07*ease((t-1.62)/.1)*(1-ease((t-1.9)/.25)),h=ease((t-2.15)/.65),kick=ease((t-2.6)/.3)*(1-ease((t-4)/.15)),in_=cl((t-3.95)/.42),gone=in_*in_,sway=t>1.1&&t<2.2?.05*Math.sin((t-1.1)*11):0;
      put(G[0],mix(mix(G[1],HANG[1],Math.sin(E*j)),1.4,h)-slip-.52*gone-.09*ease((t-.35)/.3)*(1-ease((t-.72)/.1)),mix(mix(G[2],HANG[2],j),-.98,h)+.07*ease((t-2.8)/1.1)+.95*gone);
      bear.rotation.set(0,-E+.05*kick*Math.sin(t*15),-1.42*h-.7*gone+sway*.3);bear.scale.set(mix(.8,.64,h),.8,mix(.8,.74+.02*kick*Math.sin(t*21),h));bear.visible=in_<1;
      const cr=ease((t-.35)/.3)*(1-ease((t-.74)/.1)),run=(t>1.1&&t<2.75?1:0)*Math.sin(t*19);legs(.95*cr+.08,.62*run+.75*kick*Math.sin(t*17),-.62*run-.75*kick*Math.sin(t*17));
      turn('head',-.5*ease((t-.1)/.25)*(1-ease((t-2.1)/.3)));
      const g=ease((t-.72)/.2)*(1-ease((t-2.75)/.2));if(g>0&&t<3)for(const[s,z]of[['L',.19],['R',-.19]]){T.set(G[0]-z*.8,1.27,-.9);tk.localToWorld(T);bear.updateWorldMatrix(true,false);bear.worldToLocal(T);reach(s,a.copy(T),g,[-.6,-.5,z>0?1:-1]);}
      const r=t-4.3;return(r>0?.03*Math.exp(-r*3.4)*Math.sin(r*15):0)+.006*kick*Math.sin(t*17)+(t>1.1&&t<1.6?.012*Math.exp(-(t-1.1)*6)*Math.sin((t-1.1)*20):0);},
    // 0..8.6: he comes over from the driver's side, sorts himself out, and does up his belt. It locks twice when he yanks at it
    seat(t){const k=cl(t/.75),r=t-.75,b_=r>0?Math.exp(-r*4.5)*Math.cos(r*14):0;put(mix(.12,SEAT[0],k),mix(1.02,SEAT[1],k)+.34*k*(1-k)-.05*b_*(r>0),mix(-.62,SEAT[2],ease(k)),1);bear.rotation.x=-2.7*(1-ease(k*1.05))+.09*b_*(r>0);
      const jerk=x=>t>x?Math.exp(-(t-x)*9)*Math.sin((t-x)*34):0,y1=ease((t-2.5)/.12)*(1-ease((t-2.8)/.3)),y2=ease((t-3.3)/.12)*(1-ease((t-3.65)/.45)),slow=ease((t-4.9)/2.1),v=slow>0?slow:.26*(y1+y2),done=ease((t-7.1)/.35);belt(v);
      const look=ease((t-1.35)/.35)*(1-ease((t-5.1)/.9)),j=jerk(2.62)+jerk(3.42);turn('spine',.05*slow*(1-done),-.32*ease((t-1.5)/.4)*(1-ease((t-5)/.8))+.22*ease((t-5.7)/.7)*(1-done)+.12*j,.05*j);turn('head',.12*look+.42*ease((t-4)/.3)*(1-done)-.06*done,-.5*look+.3*ease((t-5.8)/.6)*(1-done),.05*j);
      reach('L',paw,ease((t-1.75)/.45)*(1-ease((t-6.05)/.4)),[-.2,-1,.8]);reach('R',paw,ease((t-5.75)/.35)*(1-ease((t-7.3)/.4)),[-.2,-1,-.8]);}};
}
