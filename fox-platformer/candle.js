// The Roman candle (Chapters 3, 4 and 5): the messy weapon. Hold to light it, and then it goes until it is empty: eight fireballs, wherever Fox is looking.
// A bear that is hit runs about on fire and lights whoever he runs into. When it has burned out he sits down and smokes, his antenna melted, and that is him done: fire kills the radio.
// The price is the noise. Everybody near comes to look, and in Chapter 3 it drowns out the signal. squad.js owns the bears; this owns the fire.
import * as THREE from 'three';
import {dress,neonEnv,scorch,listens} from './cast.js';
import {softBeam} from './soft.js';
const LIGHT=.45,FUSE=.65,SHOTS=8,EVERY=.58,SPEED=17,RUNT=3.4,R=Math.random,E=Math.PI/2;
const HUES=[0xffb040,0xff5a24,0xffb040,0x7dff6a]; // the glow round each one; the ball itself is always fire
export function makeCandles(o){
  const{scene,fox,foxG,bears,solids,barrels,BOOM,emit,sfx,toast,renderer,spots,area}=o;
  const lam=c=>new THREE.MeshLambertMaterial({color:c}),paper=(()=>{const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');x.fillStyle='#b3262c';x.fillRect(0,0,128,128);x.fillStyle='#f0c860';for(let i=-2;i<5;i++){x.beginPath();x.moveTo(i*42,128);x.lineTo(i*42+64,0);x.lineTo(i*42+78,0);x.lineTo(i*42+14,128);x.fill();}x.fillStyle='#22315c';x.fillRect(0,0,128,16);x.fillRect(0,112,128,16);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial({map:t});})(),dark=lam(0x15120f),stringM=lam(0xc9b48a);
  const CY=new THREE.CylinderGeometry(1,1,1,16,1),SP=new THREE.SphereGeometry(1,12,9);
  const put=(p,g,m,x,y,z,a,b,c)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.scale.set(a,b,c);p.add(q);return q;};
  // the tube, along +z, held near its back end
  const tube=()=>{const g=new THREE.Group(),k=new THREE.Group();k.rotation.x=E;g.add(k);put(k,CY,paper,0,.34,0,.046,.78,.046);put(k,CY,dark,0,.735,0,.034,.012,.034);put(k,CY,dark,0,-.055,0,.048,.02,.048);const f=put(k,CY,stringM,.012,.775,0,.006,.09,.006);f.rotation.z=-.3;g.userData.string=f;return g;};
  const held=tube();held.visible=false;foxG.add(held);
  const spent=tube();spent.visible=false;scene.add(spent);const sv={t:0,x:0,y:0,z:0};
  // where more of them are: in the bin for things people were not allowed to keep
  const label=(()=>{const c=document.createElement('canvas');c.width=512;c.height=192;const x=c.getContext('2d');x.fillStyle='#e8c23a';x.fillRect(0,0,512,192);x.fillStyle='#17181d';x.fillRect(10,10,492,172);x.fillStyle='#e8c23a';x.textAlign='center';x.font='800 62px sans-serif';x.fillText('CONFISCATED',256,92,460);x.font='600 38px sans-serif';x.fillText('LOUD ITEMS',256,150,460);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.MeshBasicMaterial({map:t,color:0xbdbdbd});})();
  const binM=lam(0x3a4250),edgeM=lam(0x59636f),BX=new THREE.BoxGeometry();
  const bins=spots.map(([x,z,ry=0])=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);put(g,BX,binM,0,.05,0,.92,.1,.62);for(const s of[-1,1]){put(g,BX,binM,s*.44,.33,0,.05,.6,.62);put(g,BX,binM,0,.33,s*.29,.92,.6,.05);put(g,BX,edgeM,s*.44,.64,0,.09,.05,.7);put(g,BX,edgeM,0,.64,s*.31,.96,.05,.09);const l=new THREE.Mesh(new THREE.PlaneGeometry(.78,.3),label);l.position.set(0,.36,s*.322);l.rotation.y=s<0?Math.PI:0;g.add(l);}
    const what=[[lam(0x9a4a2e),-.27,.5,.1,.13,.3],[lam(0x2c6a74),-.1,.46,-.13,.1,.4]].map(([m,a,b,c,r,h])=>{const q=put(g,CY,m,a,b,c,r,h,r);q.rotation.z=.25;return q;});const t=tube();t.position.set(.2,.5,.02);t.rotation.set(-E+.22,0,-.2,'ZXY');t.scale.setScalar(1.15);g.add(t);
    const glow=new THREE.Mesh(new THREE.CylinderGeometry(.55,.32,2.6,20,1,true),softBeam(new THREE.MeshBasicMaterial({color:0xffa050,transparent:true,opacity:.13,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})));glow.position.y=1.7;g.add(glow);solids.push({x0:x-.5,x1:x+.5,z0:z-.45,z1:z+.45,top:.66});return{x,z,t,glow,full:true,what};});
  // the area they stand in: a board on two posts behind each bin
  const areaM=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=288;const x=c.getContext('2d');x.fillStyle='#17181d';x.fillRect(0,0,1024,288);x.strokeStyle='#e8c23a';x.lineWidth=12;x.strokeRect(14,14,996,260);x.fillStyle='#e8c23a';x.textAlign='center';x.font='800 100px sans-serif';x.fillText('CONFISCATION AREA',512,142,930);x.fillStyle='#d8dbe2';x.font='500 50px sans-serif';x.fillText('Items will not be returned. Thank you.',512,222,930);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.MeshBasicMaterial({map:t,color:0xc4c4c4});})();
  for(const[x,z,ry=0]of spots){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);for(const s of[-1,1])put(g,CY,edgeM,s*.72,1.05,-.4,.028,2.1,.028);put(g,BX,binM,0,1.84,-.4,1.72,.52,.05);for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(1.64,.461),areaM);q.position.set(0,1.84,-.4+s*.028);q.rotation.y=s<0?Math.PI:0;g.add(q);}}
  // the fireballs
  // each one is a burning ball with a ragged tail. Drawn as a flat piece that always faces the camera and reaches from the ball back along where it has been
  const BG=new THREE.PlaneGeometry(1,1),balls=[];
  for(let i=0;i<8;i++){const u={t:{value:i*3.1},c:{value:new THREE.Color()},d:{value:new THREE.Vector3()},r:{value:.2}},core=new THREE.Mesh(BG,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,
    vertexShader:`uniform vec3 d;uniform float r;varying vec2 v;varying float L;void main(){vec4 a=modelViewMatrix*vec4(0.,0.,0.,1.);vec2 q=(viewMatrix*vec4(d,0.)).xy;L=length(q);vec2 x=L>.001?q/L:vec2(0.,-1.),y=vec2(-x.y,x.x);
      v=vec2(mix(-2.6*r,L+2.6*r,position.x+.5),position.y*5.2*r);a.xy+=x*v.x+y*v.y;gl_Position=projectionMatrix*a;}`,
    fragmentShader:`uniform float t,r;uniform vec3 c;varying vec2 v;varying float L;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float k=clamp(v.x/max(L,.001),0.,1.),w=r*mix(1.,.22,k);vec2 p=vec2(v.x-k*L,v.y);vec2 q=vec2(v.x-t*7.,v.y)/r;
        float a=n(q*1.5+t*2.)*.6+n(q*3.4-t*3.)*.4,e=length(p)/w+(a-.5)*(1.1+1.3*k);
        float f=(1.-smoothstep(.55,1.35,e))*(1.-k*.75),hot=(1.-smoothstep(.1,.75,e))*(1.-smoothstep(0.,.45,k));
        float g=exp(-dot(p,p)/(r*r)*1.1)*(1.-k*.8)*.5*smoothstep(2.6,1.6,length(p)/r);
        vec3 o=mix(vec3(.9,.13,.02),vec3(1.,.5,.08),smoothstep(.15,.75,f));o=mix(o,vec3(1.,.95,.78),hot);
        gl_FragColor=vec4(o*f*1.25+c*g,f*.75);}`}));core.frustumCulled=false;core.renderOrder=6;core.visible=false;scene.add(core);balls.push({m:core,u,on:false,p:core.position,v:new THREE.Vector3(),c:0,t:0});}
  const tip=new THREE.Vector3(),tmp=new THREE.Vector3();
  let n=0,hold=-1,lit=0,shots=0,next=0,kick=0,told=false,steered=false,bi=0,flare=0;
  const can=()=>o.ready()&&!lit;
  function start(){if(!can()||hold>=0)return;if(n<=0)return;hold=0;sfx('candleFuse',.5);}
  function stop(){hold=-1;}
  function fire(yaw){
    held.updateWorldMatrix(true,false);held.localToWorld(tip.set(0,0,.74));const b=balls[bi++%balls.length];b.on=true;b.t=0;b.m.visible=true;b.p.copy(tip);b.c=HUES[shots%HUES.length];b.u.c.value.setHex(b.c);b.u.d.value.set(0,0,0);
    // whoever is close to where he is looking. It is a firework: it leans their way, it does not promise
    let best=null,bd=.3,a=yaw+(R()-.5)*.07,vy=.7;for(const g of o.targets()){const dx=g.x-fox.x,dz=g.z-fox.z,d=Math.hypot(dx,dz);if(d>17||d<.4)continue;const q=Math.abs(o.ang(yaw,Math.atan2(dx,dz)));if(q<bd+Math.min(.5,.7/d)&&!o.segHit(fox.x,fox.z,g.x,g.z)){bd=q;best=g;}}
    if(best){const T=Math.hypot(best.x-tip.x,best.z-tip.z)/SPEED,x=best.x+best.vx*T,z=best.z+best.vz*T;a=Math.atan2(x-tip.x,z-tip.z)+(R()-.5)*.05;vy=(1.05-tip.y)/Math.max(.08,T)+2*T;}
    b.v.set(Math.sin(a)*SPEED,Math.max(-14,Math.min(5,vy)),Math.cos(a)*SPEED);shots++;kick=1;sfx('candle',.9);o.flash(tmp.copy(tip).setY(tip.y+.5),b.c,16);o.shake(.16);
    BOOM.puff(0,tip.x,tip.y,tip.z,0,0,0,.09,.25,.45);for(let i=0;i<9;i++){const q=.12+R()*.4;BOOM.puff(1,tip.x,tip.y,tip.z,b.v.x*q+(R()-.5)*1.6,b.v.y*q+(R()-.5)*1.6,b.v.z*q+(R()-.5)*1.6,.14+R()*.16,.1,.24,5,.4);}for(let i=0;i<12;i++)BOOM.puff(4,tip.x,tip.y,tip.z,b.v.x*.3+(R()-.5)*4,1+R()*3,b.v.z*.3+(R()-.5)*4,.3+R()*.3,.022,.012,1,-7);
    for(let i=0;i<4;i++)BOOM.puff(3,tip.x,tip.y,tip.z,b.v.x*.05*i+(R()-.5)*.5,.4,b.v.z*.05*i+(R()-.5)*.5,.9+R()*.5,.12,.55,2.4,.12);o.noise(fox.x,fox.z,17);o.loud();
  }
  function burst(b,x,y,z){b.on=false;b.m.visible=false;BOOM.puff(0,x,y,z,0,0,0,.14,.45,.85);for(let i=0;i<16;i++){const a=R()*6.28,s=2+R()*5;BOOM.puff(4,x,y,z,Math.cos(a)*s,1+R()*4,Math.sin(a)*s,.35+R()*.4,.026,.014,1.2,-7);}BOOM.puff(1,x,y,z,0,.6,0,.4,.25,.6,3,.4);sfx('candleHit',o.near(x,z));o.flash(tmp.set(x,y,z),b.c,30);}
  // ---- a bear on fire ----
  // sheets of flame: tongues that climb out of him, thin where he is so you can still see who it is. Each one always faces the camera
  const FG=new THREE.PlaneGeometry(1,1).translate(0,.5,0),fires=[];
  for(let i=0;i<4;i++){const u={t:{value:0},k:{value:0},s:{value:i*7.3},w:{value:new THREE.Vector2()}},m=new THREE.Mesh(FG,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,
    vertexShader:`uniform float s;uniform vec2 w;varying vec2 v;void main(){v=vec2(position.x*2.,position.y);vec4 c=modelMatrix*vec4(0.,0.,0.,1.);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),f=normalize(vec3(cameraPosition.x-c.x,0.,cameraPosition.z-c.z));
      vec3 p=c.xyz+r*position.x*2.1+vec3(0.,position.y*3.,0.)+f*.62*(1.-position.y*.5)-vec3(w.x,0.,w.y)*position.y*position.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float t,k,s;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float y=v.y,sway=(n(vec2(y*2.2-t*1.7,s))-.5)*.55*y;float x=v.x+sway;
        float a=n(vec2(x*3.4+s,y*2.1-t*3.1))*.55+n(vec2(x*7.5-s,y*4.2-t*5.2))*.3+n(vec2(x*15.,y*8.-t*8.))*.15;
        float side=mix(.72,.16,smoothstep(.1,1.,y)),edge=1.-smoothstep(side*.55,side+.16,abs(x));
        float f=edge*(1.05-y*.84)+(a-.5)*1.7-.42;f*=smoothstep(0.,.07,y);
        float in_=(1.-smoothstep(.1,.5,abs(x)))*(1.-smoothstep(.42,.72,y));f-=in_*.42; // he shows through
        float q=clamp(f*1.7,0.,1.)*k;if(q<.02)discard;
        vec3 c=mix(vec3(.75,.07,.01),vec3(1.,.34,.03),smoothstep(.05,.45,q));c=mix(c,vec3(1.,.78,.3),smoothstep(.5,.95,q));gl_FragColor=vec4(c*q*.95,q*.5);}`}));m.frustumCulled=false;m.visible=false;m.renderOrder=5;m.userData.u=u;scene.add(m);fires.push(m);}
  function sheet(g,dt,k){let m=fires.find(q=>q.userData.g===g);if(k<=0){if(m){m.visible=false;m.userData.g=null;}return;}m||=fires.find(q=>!q.userData.g);if(!m)return;const u=m.userData.u;if(m.userData.g!==g){m.userData.g=g;u.k.value=0;u.w.value.set(g.vx,g.vz).multiplyScalar(.16);}m.visible=true;m.position.set(g.x,.02,g.z);u.t.value+=dt;u.k.value+=(k-u.k.value)*Math.min(1,6*dt);u.w.value.lerp(tmp2.set(g.vx*.17,g.vz*.17),Math.min(1,5*dt));}
  const tmp2=new THREE.Vector2();
  const looks=new Map();
  function skinOf(g){let s=null;g.root.traverse(m=>{if(m.isSkinnedMesh)s=m;});return s;}
  const sootM=lam(0x17130f);
  function blacken(g){if(looks.has(g))return;const L={old:[]},s=skinOf(g);
    if(s){const m=s.material.clone();m.envMap=neonEnv(renderer);dress(m,{value:.3});L.burn=scorch(m);if(g.parts.model==='guard')L.eye=listens(m);m.emissiveMap=m.map;m.emissive=new THREE.Color(0xff4a10);m.emissiveIntensity=0;m.needsUpdate=true;L.old.push([s,s.material]);s.material=m;L.mat=m;L.from=m.color.clone();}
    g.root.traverse(q=>{if(q.isMesh&&!q.isSkinnedMesh&&q.visible&&!q.material.transparent&&q.material!==g.eyeM&&q!==g.cone&&!L.caps?.includes(q))(L.caps||=[]).push(q);});looks.set(g,L);}
  function soot(g,k,ember){const L=looks.get(g);if(!L)return;if(L.mat){L.burn.value=k;L.mat.userData.ember.value=.07+3*ember;L.mat.emissiveIntensity=ember*.6;if(L.eye){L.eye.on.value=k<.6?1:0;L.eye.lit.value=k<1?.5:.6;}}
    if(k>.5&&!L.sooty){L.sooty=true;if(g.parts.baton){L.baton=g.parts.baton.visible;g.parts.baton.visible=false;}for(const q of L.caps||[]){L.old.push([q,q.material]);q.material=sootM;}
      // what is left of his antenna: a bent stub and a drip
      const m=lam(0x8d939b),a=new THREE.Group();a.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,0,0],[.005,.12,0],[.035,.2,.01],[.12,.215,.03],[.16,.14,.045]].map(p=>new THREE.Vector3(...p))),20,.015,8),m));put(a,SP,m,.16,.125,.045,.032,.042,.032);(g.chipG.parent||g.parts.head).add(a);a.position.set(.12,.26,0);L.stub=a;}}
  function clean(g){sheet(g,0,0);const L=looks.get(g);if(!L)return;for(const[q,m]of L.old)q.material=m;if(L.mat)L.mat.dispose();if(L.stub)L.stub.removeFromParent();if(L.baton)g.parts.baton.visible=true;looks.delete(g);}
  function ignite(g,x,z){if(!o.burns(g))return false;o.release(g);blacken(g);Object.assign(g,{state:'burn',timer:RUNT+R()*.8,fire:0,chip:0,meter:0,mate:null,way:null,turnT:0,hunt:false,woke:false,jolt:0,sp:3.5});sfx('candleBurn',o.near(g.x,g.z));g.fx=x;g.fz=z;BOOM.fluff(g.x,1.2,g.z);return true;}
  // called from his own update while he is in state 'burn'. Returns how fast he is going
  function burn(g,dt,face,goTo){
    g.fire+=dt;g.timer-=dt;const u=Math.min(1,g.fire/RUNT);
    if((g.turnT-=dt)<=0){g.turnT=.55+R()*.5;let a=Math.atan2(g.x-fox.x,g.z-fox.z);if(Math.hypot(g.x-fox.x,g.z-fox.z)>5)a=g.h;a+=(R()-.5)*2.6;const c=o.open(g.x+Math.sin(a)*6,g.z+Math.cos(a)*6);g.tx=c[0];g.tz=c[1];g.way=null;}
    const v=goTo(g,g.tx,g.tz,6.4*(1-.35*u),dt,face,'burn'+g.tx+g.tz);flames(g,dt,1);soot(g,u,.24+.14*Math.sin(g.t*23)*Math.sin(g.t*13));
    for(const m of bears)if(m!==g&&Math.hypot(m.x-g.x,m.z-g.z)<1.35)ignite(m,g.x,g.z);
    const d=Math.hypot(fox.x-g.x,fox.z-g.z);if(d<1.15&&fox.y<1.3&&g.fire>.4)o.hurt(g.x,g.z,'burn');
    if(g.timer<=0){g.vx=g.vz=g.sp=0;g.ash=0;g.charred=true;soot(g,1,.2);sfx('candleOut',o.near(g.x,g.z));o.done(g);}
    return v;}
  function flames(g,dt,k){sheet(g,dt,Math.min(1,k*1.3));g.fl=(g.fl||0)+dt*12*k;while(g.fl>1){g.fl--;const a=R()*6.28,y=.25+R()*1.65,q=(y<1.2?.46:.34)*(.75+R()*.35);BOOM.puff(1,g.x+Math.cos(a)*q,y,g.z+Math.sin(a)*q,g.vx*.92+(R()-.5)*.4,1.3+R()*1.5,g.vz*.92+(R()-.5)*.4,.3+R()*.26,.13,.04+R()*.05*k,.7,1.2);if(R()<.4)BOOM.puff(2,g.x,1.7,g.z,g.vx*.3,1.6,g.vz*.3,1.1,.25,.8,1.6,.15);if(R()<.9)BOOM.puff(4,g.x+Math.cos(a)*q,y,g.z+Math.sin(a)*q,(R()-.5)*2,2+R()*3,(R()-.5)*2,.5+R()*.4,.02,.01,1,.4);}}
  // and afterwards: sitting there, smoking
  function smoulder(g,dt){g.ash+=dt;g.t+=dt;const k=Math.max(0,1-g.ash/1.2);if(k>0)flames(g,dt,k*.7);else sheet(g,dt,0);soot(g,1,.2*Math.max(0,1-g.ash/3)*(.7+.3*Math.sin(g.t*6)));const d=Math.hypot(g.x-fox.x,g.z-fox.z);if(d<26&&(g.sm=(g.sm||0)-dt)<=0){g.sm=g.ash<8?.16:.42;BOOM.puff(3,g.x+(R()-.5)*.3,1.35,g.z+(R()-.5)*.3,(R()-.5)*.2,.55,(R()-.5)*.2,1.8,.1,.55,.8,.06);}
    // Fox can't walk through him, unless that would shut a doorway
    if(d<.8&&d>.001&&fox.y<.9){const x=fox.x+(fox.x-g.x)/d*(.8-d),z=fox.z+(fox.z-g.z)/d*(.8-d);if(!o.blocked(x,z,fox.y)&&x>area.x0&&x<area.x1&&z>area.z0&&z<area.z1){fox.x=x;fox.z=z;}}
    if(d<34)o.draw(g,dt);}
  return {get n(){return n;},get lit(){return lit>0;},get up(){return lit>0||hold>=0;},get hold(){return hold<0?0:hold/LIGHT;},get shots(){return shots;},balls,bins,start,stop,ignite,burn,charred:g=>looks.has(g),
    set n(v){n=v;},
    reset(k){hold=-1;lit=shots=0;held.visible=spent.visible=false;for(const b of balls){b.on=false;b.m.visible=false;}for(const g of bears){clean(g);g.charred=false;}n=k?k.n:o.first;steered=!!k&&!k.bins[0];bins.forEach((b,i)=>{b.full=k?k.bins[i]:true;b.t.visible=b.glow.visible=b.full;});},
    keep:()=>({n:n,bins:bins.map(b=>b.full),char:bears.filter(g=>g.charred).map(g=>[g.i,g.x,g.z,g.h])}),
    restore(k){for(const[i,x,z,h]of k.char){const g=bears[i];Object.assign(g,{x,z,h,charred:true,ash:9,vx:0,vz:0});g.root.visible=g.sh.visible=true;blacken(g);soot(g,1,0);}},
    drop(){hold=-1;lit=0;held.visible=false;},
    update(dt,yaw){
      for(const b of bins)if(b.full&&Math.hypot(fox.x-b.x,fox.z-b.z)<1.35&&fox.y<1.6){b.full=false;b.t.visible=b.glow.visible=false;n++;sfx('pick');toast('Roman candle');o.hud();}
      if(!steered&&o.steer&&bins[0].full&&fox.x>bins[0].x-5&&o.steer())steered=true;
      if(!told&&n>0&&o.quiet()){told=true;o.tip('Hold ROMAN CANDLE to light it. It won\u2019t stop until it\u2019s empty');}
      if(hold>=0){if(!o.ready())hold=-1;else if((hold+=dt)>=LIGHT){hold=-1;n--;lit=1e-6;shots=0;next=FUSE;sfx('candleFuse');o.hud();o.dropped&&o.dropped();}}
      kick*=Math.exp(-11*dt);
      if(lit>0){lit+=dt;if((next-=dt)<=0){if(shots<SHOTS){fire(yaw);next=shots<SHOTS?EVERY:.55;}else{lit=0;held.updateWorldMatrix(true,false);held.getWorldPosition(spent.position);held.getWorldQuaternion(spent.quaternion);spent.visible=true;Object.assign(sv,{t:3.5,y:2.2,x:Math.cos(yaw)*-1.2,z:Math.sin(yaw)*1.2});sfx('settle',.7);o.hud();}}
        if(lit>0&&shots<SHOTS&&R()<dt*50){held.updateWorldMatrix(true,false);held.localToWorld(tip.set(0,0,.78));BOOM.puff(4,tip.x,tip.y,tip.z,(R()-.5)*3+Math.sin(yaw)*2,R()*2,(R()-.5)*3+Math.cos(yaw)*2,.25+R()*.2,.016,.008,1,-5);}}
      if(sv.t>0){sv.t-=dt;sv.y-=14*dt;const p=spent.position;p.x+=sv.x*dt;p.z+=sv.z*dt;p.y+=sv.y*dt;const f=o.floor(p.x,p.z,p.y+.3)+.05;if(p.y<f){p.y=f;sv.y*=-.3;sv.x*=.5;sv.z*=.5;spent.rotation.x*=.5;}else spent.rotateY(dt*5);if(R()<dt*7)BOOM.puff(3,p.x,p.y+.05,p.z,0,.5,0,1.1,.06,.3,1,.05);if(sv.t<=0)spent.visible=false;}
      for(const b of balls){if(!b.on)continue;b.t+=dt;const s=Math.ceil(SPEED*dt/.25)||1;
        for(let i=0;i<s&&b.on;i++){const h=dt/s;b.v.y-=4*h;b.p.addScaledVector(b.v,h);const p=b.p;
          for(const g of o.all()){if(Math.hypot(g.x-p.x,g.z-p.z)<(g===o.big?1.7:.72)&&p.y<(g===o.big?5:2.4)){burst(b,p.x,p.y,p.z);if(g===o.big)o.onBig();else ignite(g,p.x,p.z);break;}}
          if(!b.on)break;for(const q of barrels)if(q.live&&Math.hypot(q.x-p.x,q.z-p.z)<.75&&p.y<1.4){burst(b,p.x,p.y,p.z);o.barrel(q);break;}
          if(!b.on)break;let hit=p.y<.08||b.t>1.6||p.x<area.x0-.6||p.x>area.x1+.6||p.z<area.z0-.6||p.z>area.z1+.6;if(!hit)for(const q of solids)if(p.y<q.top&&p.x>q.x0&&p.x<q.x1&&p.z>q.z0&&p.z<q.z1){hit=true;break;}if(hit){p.y=Math.max(.12,p.y);burst(b,p.x,p.y,p.z);}}
        if(b.on){b.u.t.value+=dt;b.u.r.value=.2*Math.min(1,.5+b.t*6)*(1+.1*Math.sin(b.t*47));b.u.d.value.copy(b.v).multiplyScalar(-Math.min(b.t,.07));
          // sparks that drop off it and hang in the air, a lick of flame, a thread of smoke
          b.tr=(b.tr||0)+dt*70;while(b.tr>1){b.tr--;const q=R()*dt;BOOM.puff(4,b.p.x-b.v.x*q,b.p.y-b.v.y*q,b.p.z-b.v.z*q,b.v.x*.12+(R()-.5)*1.1,(R()-.5)*1.1,b.v.z*.12+(R()-.5)*1.1,.4+R()*.55,.02,.008,1.6,-2.6);if(R()<.3)BOOM.puff(1,b.p.x,b.p.y,b.p.z,b.v.x*.25,b.v.y*.25,b.v.z*.25,.12+R()*.12,.12,.03,2,.5);if(R()<.1)BOOM.puff(3,b.p.x,b.p.y,b.p.z,0,.3,0,.9,.06,.3,1,.05);}}}
      let near=null,nd=1e9;for(const g of bears){if(g.state==='burn'){const d=Math.hypot(g.x-fox.x,g.z-fox.z);if(d<nd){nd=d;near=g;}}else if(g.charred)smoulder(g,dt);else if(looks.has(g))clean(g);}
      if(near)o.glow(near.x,1.7,near.z,26+10*Math.sin((flare+=dt)*31)*Math.sin(flare*17));
    },
    // in his hands: he swings it up as he lights it, and each ball knocks it back
    k:0,pose(dt){const want=lit>0||hold>=0?1:0;this.k+=(want-this.k)*(1-Math.exp(-(want?14:9)*dt));const k=this.k;held.visible=k>.05&&(lit>0||hold>=0);held.position.set(.09,.84+.3*k+.03*kick,.2+.08*k-.1*kick);held.rotation.set(-.1-.55*(1-k)-.16*kick,-.05,0);const s=held.userData.string;s.visible=shots===0;return k;},
    hands(a){const k=this.k;if(k<.03)return;held.updateMatrix();a.reach('R',tip.set(.02,-.05,.0).applyMatrix4(held.matrix),k);a.reach('L',tmp.set(-.045,hold>=0?.02:-.05,hold>=0?.62:.17).applyMatrix4(held.matrix),k);},
    show(t){for(const b of bins)if(b.full){b.glow.material.opacity=.1+.04*Math.sin(t*3+b.x);b.t.position.y=.52+.02*Math.sin(t*2);}}
  };
}
