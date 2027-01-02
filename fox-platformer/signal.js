// "It's the tower." In the middle of Volt's call at the end of Chapter 1 the picture leaves the alley: up the tower to its mast, out over the roofs with the signal, along a street of bedrooms, and into one of them.
// The signal is red from the tower to the bear to the bed: one thing, one color. It says the whole plot without a sound, so the music stops for it (hush).
// It is a small world of its own, built when the call starts and only drawn while it is on. radio.js tells it which line has begun (CUES in index.html).
import * as THREE from 'three';
import {clone} from './vendor/utils/SkeletonUtils.js';
import {makeGlow} from './glow.js';
import {loadModel,neonEnv,dress,listens} from './cast.js';
const E=Math.PI/2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=k=>{k=cl(k);return k*k*(3-2*k);};
const RED=new THREE.Color(0xff3020),BLUE=new THREE.Color(0x2f74ff); // a bear's eyes: with the signal, without it
const TOP=150,EVERY=2.1,SPEED=62; // the mast's tip; seconds between waves; how fast one crosses the city
const BED={x:0,y:113,z:262},ROW={x:70,z0:22,n:5,w:20,h:34}; // the bedroom; the street of bedrooms
export function makeSignal({renderer,sfx,hush,lullaby}){
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,1,.05,1400),U={uW:{value:-9},uT:{value:0}};scene.background=new THREE.Color(0x070a1c);
  let glow=null,on=false,shot=-1,t=0,later=0,ratio=1,built=false,bear=null,eyeS=[],bedU=null;
  const mesh=(g,m,x=0,y=0,z=0,p=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;},BOX=new THREE.BoxGeometry(1,1,1),bx=(w,h,d,m,x,y,z,p)=>{const o=mesh(BOX,m,x,y,z,p);o.scale.set(w,h,d);return o;};
  const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const q=new THREE.CanvasTexture(c);q.colorSpace=THREE.SRGBColorSpace;q.anisotropy=8;return q;};
  let seed=23;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);
  // how brightly a wave is passing at distance d, and whether the first one has been
  const WAVE=`uniform float uW;float h21(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}float past(float d){return smoothstep(0.,.35,uW-d/${SPEED}.);}
    float wave(float d){float s=uW-d/${SPEED}.;if(s<0.)return 0.;float p=mod(s,${EVERY});return exp(-p*5.5)*(1.-exp(-p*60.))*(1.-smoothstep(120.,420.,d)*.8);}`;
  const FROM=`vec3(0.,${TOP}.,0.)`,W_='varying vec3 vP,vN;varying float vS;void main(){vec4 w=modelMatrix*';
  const cityM=()=>new THREE.ShaderMaterial({uniforms:U,vertexShader:W_+'instanceMatrix*vec4(position,1.);vP=w.xyz;vN=normal;vS=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.71);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:WAVE+`varying vec3 vP,vN;varying float vS;void main(){vec2 p=vec2(abs(vN.x)>.5?vP.z:vP.x,vP.y),q=p*vec2(.42,.34),id=floor(q),f=fract(q);float r=h21(id+floor(vS*90.)),side=step(abs(vN.y),.5),pane=step(.24,f.x)*step(f.x,.76)*step(.22,f.y)*step(f.y,.8)*side,d=distance(vP,${FROM}),wv=wave(d);
      vec3 c=mix(vec3(.016,.022,.055),vec3(.028,.036,.075),step(.5,vN.y));c+=pane*mix(vec3(.02,.035,.08),vec3(.5,.3,.12)*.5,step(.965,r));
      float b=step(r,.3)*side,e=(1.-smoothstep(.035,.075,length((f-vec2(.41,.42))*vec2(1.,1.2))))+(1.-smoothstep(.035,.075,length((f-vec2(.59,.42))*vec2(1.,1.2))));
      float far=smoothstep(60.,200.,distance(cameraPosition,vP));c+=b*past(d)*(vec3(3.4,.35,.28)*max(e,pane*far*.75)+pane*vec3(.2,.02,.03));
      c+=vec3(1.,.13,.09)*wv*(.28+.72*step(.5,vN.y));c=mix(c,vec3(.05,.045,.13),smoothstep(90.,520.,distance(cameraPosition,vP))*.8);gl_FragColor=vec4(c,1.);}`});
  // rings on a flat sheet: k rings spreading from the middle
  const sheet=(R,flat)=>new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 vUv;void main(){vUv=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:WAVE+`varying vec2 vUv;void main(){float l=length(vUv);if(l>1.)discard;float s=uW-l*${R}./${SPEED}.;float p=mod(s,${EVERY});float a=s<0.?0.:(exp(-p*${flat?'34':'26'}.)*(1.-exp(-p*300.))+exp(-p*5.)*.1)*(1.-smoothstep(.45,1.,l));gl_FragColor=vec4(vec3(1.,.2,.14)*a*${flat?'1.5':'1.1'},1.);}`});
  // what one bear sends out. at: seconds after the tower's first wave it wakes
  const RING=(u,k)=>new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 vUv;void main(){vUv=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uW,uA;varying vec2 vUv;void main(){float s=uW-uA,l=length(vUv);if(s<0.||l>1.)discard;float a=0.;for(int i=0;i<3;i++){float r=fract(s*.42+float(i)/3.);if(s*.42+float(i)/3.<1.&&i>0)continue;a+=smoothstep(.035,0.,abs(l-r))*(1.-r)*(1.-r);}a+=exp(-l*l*14.)*.1*min(1.,s*4.);gl_FragColor=vec4(vec3(1.,.2,.16)*a*${k.toFixed(2)},1.);}`});
  const face=(x,X,Y,s,c,e)=>{x.fillStyle=c;for(const m of[-1,1]){x.beginPath();x.arc(X+m*.74*s,Y-.72*s,.36*s,0,7);x.fill();}x.beginPath();x.ellipse(X,Y,s,.92*s,0,0,7);x.fill();if(!e)return;x.fillStyle=e;x.beginPath();x.ellipse(X,Y+.36*s,.42*s,.32*s,0,0,7);x.fill();for(const m of[-1,1]){x.beginPath();x.arc(X+m*.36*s,Y-.12*s,.12*s,0,7);x.fill();}x.fillStyle=c;x.beginPath();x.ellipse(X,Y+.24*s,.15*s,.1*s,0,0,7);x.fill();};
  const basic=(c,k=1,o={})=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),...o});
  let tip,disc,shell,rows=[];
  function build(){built=true;
    /* ---- the city ---- */
    const L=[];for(let x=-300;x<=300;x+=25)for(let z=-300;z<=330;z+=25){const X=x+rr(-3,3),Z=z+rr(-3,3);if(Math.hypot(X,Z)<30||Math.abs(X)<19&&Z>0||X>18&&X<100&&Z>-5&&Z<150)continue;L.push([X,Z,rr(13,20),rr(9,30)+(rnd()<.12?rr(14,30):0),rr(13,20)]);}
    const city=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),cityM(),L.length),m=new THREE.Matrix4();L.forEach(([x,z,a,h,b],i)=>city.setMatrixAt(i,m.makeScale(a,h,b).setPosition(x,0,z)));city.frustumCulled=false;scene.add(city);
    mesh(new THREE.SphereGeometry(1100,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vD;void main(){float h=normalize(vD).y;vec3 c=mix(vec3(.05,.045,.13),vec3(.006,.009,.03),smoothstep(-.02,.42,h));c+=vec3(.16,.03,.13)*exp(-abs(h+.02)*16.);gl_FragColor=vec4(c,1.);}'})).renderOrder=-2;
    mesh(new THREE.CircleGeometry(1090,48).rotateX(-E),new THREE.ShaderMaterial({uniforms:U,vertexShader:W_+'vec4(position,1.);vP=w.xyz;vN=normal;vS=0.;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:WAVE+`varying vec3 vP,vN;varying float vS;void main(){float d=distance(vP,${FROM});vec2 g=abs(fract(vP.xz/25.+.5)-.5);float st=smoothstep(.12,.04,min(.5-g.x,.5-g.y));vec3 c=vec3(.012,.015,.035)+st*vec3(.05,.03,.035)+vec3(.9,.11,.07)*wave(d)*.45;c=mix(c,vec3(.05,.045,.13),smoothstep(90.,620.,distance(cameraPosition,vP)));gl_FragColor=vec4(c,1.);}`}));
    /* ---- the tower ---- */
    const T=new THREE.Group();scene.add(T);const wall=tex(256,1024,(x,w,h)=>{x.fillStyle='#0a1020';x.fillRect(0,0,w,h);for(let r=0;r<64;r++)for(let c=0;c<8;c++){const k=rnd();x.fillStyle=k<.07?'#d9964e':k<.3?'#27538f':'#15203a';x.fillRect(c*32+4,r*16+3,24,10);}}),name=tex(256,1536,(x,w,h)=>{x.fillStyle='#050d1d';x.fillRect(0,0,w,h);x.strokeStyle='#2f9bff';x.lineWidth=8;x.strokeRect(10,10,w-20,h-20);face(x,128,140,66,'#8fd6ff','#050d1d');x.fillStyle='#8fd6ff';x.textAlign='center';x.textBaseline='middle';x.font='900 150px sans-serif';[...'FUZZTECH'].forEach((c,i)=>x.fillText(c,128,300+i*150+(i>3?40:0)));});
    bx(20,112,20,basic(0xffffff,1.1,{map:wall}),0,56,0,T);bx(15,10,15,basic(0xffffff,.9,{map:wall}),0,117,0,T);for(const y of[112.3,122.3])bx(y<120?20.6:15.6,.5,y<120?20.6:15.6,basic(0x19c8ff,1.7),0,y,0,T);for(const[y,w]of[[112.42,20.2],[122.42,15.2]])bx(w,.5,w,basic(0x10182a),0,y,0,T);for(const a of[-1,1])for(const b of[-1,1])bx(.35,112,.35,basic(0x19c8ff,.9),a*10.1,56,b*10.1,T);
    for(const[x,z,r]of[[0,10.15,0],[10.15,0,E],[-10.15,0,-E]]){const q=mesh(new THREE.PlaneGeometry(9.6,57.6),basic(0xffffff,1.45,{map:name}),x,72,z,T);q.rotation.y=r;}
    const st=basic(0x32405c),dk=basic(0x1a2338);bx(6,2,6,dk,0,123.3,0,T); // the mast: four legs that lean in, braces, a dish or two, and the tip
    {const V=(a,b)=>new THREE.Vector3(...a).lerp(new THREE.Vector3(...b),1),bar=(a,b,r=.12)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),o=mesh(new THREE.CylinderGeometry(r,r,d.length(),6),st,0,0,0,T);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());};
      const w=y=>2.2-(y-124)/22*1.9,C=[[1,1],[-1,1],[-1,-1],[1,-1]];for(let y=124;y<146;y+=3.7){const n=Math.min(146,y+3.7);C.forEach(([a,b],i)=>{const[c,d]=C[(i+1)%4];bar([a*w(y),y,b*w(y)],[a*w(n),n,b*w(n)],.16);bar([a*w(y),y,b*w(y)],[c*w(n),n,d*w(n)],.08);bar([a*w(n),n,b*w(n)],[c*w(n),n,d*w(n)],.09);});}bar([0,146,0],[0,TOP,0],.12);
      for(const[a,y]of[[.6,130],[2.6,134.5],[4.6,131.5]]){const d=mesh(new THREE.SphereGeometry(1.5,18,8,0,6.3,0,1.05),basic(0x54688f,1,{side:THREE.DoubleSide}),Math.sin(a)*2.6,y,Math.cos(a)*2.6,T);d.rotation.set(-E,0,0);d.rotation.order='YXZ';d.rotation.y=a+Math.PI;d.rotation.x=E;}}
    const soft=tex(64,64,x=>{const g=x.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);}),spr=(c,s,x,y,z,p=scene)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));q.position.set(x,y,z);q.scale.setScalar(s);p.add(q);return q;};
    tip=spr(0xff4a34,9,0,TOP,0);mesh(new THREE.SphereGeometry(.45,12,8),basic(0xffb0a0,3),0,TOP,0);
    disc=mesh(new THREE.PlaneGeometry(520,520).rotateX(-E),sheet(260,true),0,TOP,0);shell=mesh(new THREE.PlaneGeometry(150,150),sheet(75,false),0,TOP,0);disc.renderOrder=3;shell.renderOrder=4;
    /* ---- the street of bedrooms: old buildings, a bear on many of the sills ---- */
    const cw=ROW.w/5,ch=5.4,seen=new Set();
    for(let n=0;n<ROW.n;n++){const z=ROW.z0+n*(ROW.w+1.2),kind=['#2a2030','#1d2636','#302420','#20283a','#2a2334'][n],lit=[];
      const pic=tex(1000,1700,(x,w,h)=>{x.fillStyle=kind;x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=`rgba(${rnd()<.6?'0,0,0':'150,160,200'},${.05+rnd()*.07})`;const r=rnd()*68|0;x.fillRect((rnd()*20|0)*50+(r%2?25:0),r*25,48,23);}
        for(let r=0;r<6;r++)for(let c=0;c<5;c++){const X=c*200+42,Y=r*270+46,W=116,H=168,b=rnd();x.fillStyle='#0c0f1a';x.fillRect(X-9,Y-9,W+18,H+18);const g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,'#1b2a4c');g.addColorStop(1,'#0c1326');x.fillStyle=g;x.fillRect(X,Y,W,H);
          x.fillStyle=['#39405e','#4a3548','#33475a'][(r+c+n)%3];x.beginPath();x.moveTo(X,Y);x.lineTo(X+40,Y);x.quadraticCurveTo(X+30,Y+90,X+8,Y+H);x.lineTo(X,Y+H);x.moveTo(X+W,Y);x.lineTo(X+W-40,Y);x.quadraticCurveTo(X+W-30,Y+90,X+W-8,Y+H);x.lineTo(X+W,Y+H);x.fill();
          if(b<.62){x.fillStyle='#05070d';x.beginPath();x.ellipse(X+W/2,Y+H-10,30,34,0,0,7);x.fill();face(x,X+W/2,Y+H-62,29,'#05070d');lit.push([(X+W/2)/w,(Y+H-65)/h]);}
          x.fillStyle='#0c0f1a';x.fillRect(X+W/2-3,Y,6,b<.62?52:H);x.fillStyle='#39425c';x.fillRect(X-16,Y+H+4,W+32,13);}});
      const q=mesh(new THREE.PlaneGeometry(ROW.w,ROW.h),new THREE.ShaderMaterial({uniforms:{...U,m:{value:pic}},vertexShader:'varying vec3 vP;varying vec2 vUv;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:WAVE+`uniform sampler2D m;varying vec3 vP;varying vec2 vUv;void main(){vec3 c=texture2D(m,vUv).rgb;float wv=wave(distance(vP,${FROM}));c*=1.5+vec3(6.5,1.1,.7)*wv*1.4;c.r+=.05*wv;gl_FragColor=vec4(c,1.);}`}),ROW.x,ROW.h/2,z);q.rotation.y=-E;bx(12,ROW.h+.6,ROW.w,basic(0x0d1120),ROW.x+6.05,ROW.h/2+.3,z);
      for(const[a,b]of lit){const y=ROW.h*(1-b),Z=z+(a-.5)*ROW.w,d=Math.hypot(ROW.x,TOP-y,Z),u={uW:U.uW,uA:{value:d/SPEED+.12+rnd()*.25}};const e=[-1,1].map(s=>spr(0xff3426,.5,ROW.x-.12,y,Z+s*.215));rows.push({e,at:u.uA.value});const g=mesh(new THREE.PlaneGeometry(5.2,5.2),RING(u,.7),ROW.x-.16,y,Z);g.rotation.y=-E;g.renderOrder=5;}}
    /* ---- one bedroom, high up, with the tower in its window ---- */
    const R=new THREE.Group();R.position.set(BED.x,BED.y,BED.z);scene.add(R);const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,metalness:0,...o}),wl=std(0x4a5674),fl=std(0x3a2c2a),wood=std(0x5a4034,{roughness:.6}),w0=-1.55,w1=1.75,wy0=1.05,wy1=2.95;
    bx(20,1,20,basic(0x0a0e1c),0,-.56,4,R);bx(9,.1,7,fl,0,-.05,3.1,R);bx(9,wy0,.2,wl,0,wy0/2,-.4,R);bx(9,1.4,.2,wl,0,wy1+.7,-.4,R);bx(4.5+w0,wy1-wy0,.2,wl,(w0-4.5)/2,(wy0+wy1)/2,-.4,R);bx(4.5-w1,wy1-wy0,.2,wl,(w1+4.5)/2,(wy0+wy1)/2,-.4,R);for(const s of[-1,1])bx(.2,4.4,7,wl,s*4.5,2.2,3.1,R);bx(9,.1,7,wl,0,4.3,3.1,R);
    bx(w1-w0+.3,.1,.42,wood,(w0+w1)/2,wy0,-.24,R);bx(w1-w0+.3,.1,.26,wood,(w0+w1)/2,wy1,-.38,R);for(const x of[w0,(w0+w1)/2+.3,w1])bx(.08,wy1-wy0,.16,wood,x,(wy0+wy1)/2,-.4,R);
    {const cur=(x,s)=>{const g=new THREE.PlaneGeometry(1.15,2.7,90,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*21+Math.sin(p.getX(i)*9)*1.4)*.04);g.computeVertexNormals();mesh(g,std(0x6a3f58,{side:THREE.DoubleSide}),x,1.95,-.12,R);};cur(w0-.35);cur(w1+.35);}
    // the bed runs away from the window; the sleeper's head is by the sill, where the bear is
    bx(2.1,.34,3.6,wood,.95,.3,2.15,R);bx(1.95,.3,3.4,std(0xc8cede),.95,.56,2.15,R);bx(2.2,1.15,.14,wood,.95,.6,.3,R);{const p=mesh(new THREE.SphereGeometry(1,24,14),std(0xdfe5f2),.95,.82,.78,R);p.scale.set(.72,.17,.38);const g=new THREE.PlaneGeometry(2.3,2.7,36,36).rotateX(-E),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),b=Math.exp(-x*x*2.6)*(z<.95?1:Math.exp(-3*(z-.95)**2))*.42,o=Math.max(0,Math.abs(x)-1.03);q.setY(i,b-o*2.2+Math.sin(x*7+z*3)*.012+Math.sin(z*9-x*4)*.01);}g.computeVertexNormals();mesh(g,std(0x36589a),.95,.76,2.55,R);bx(2.02,.05,.3,std(0xdfe5f2),.95,.79,1.22,R).visible=false;}
    bx(.9,1,.7,wood,-.75,.5,.32,R);bx(.94,.06,.74,std(0x6a4c3e),-.75,1.02,.32,R);
    scene.add(new THREE.HemisphereLight(0x7f94d8,0x3a3044,1.5));const mo=new THREE.DirectionalLight(0x8fb4ff,1.3);mo.position.set(-1.5,4,-1);R.add(mo,mo.target);mo.target.position.set(0,0,2);const re=new THREE.PointLight(0xff4030,0,4.5,1.6);re.position.set(-.55,1.75,.95);R.add(re);bedU={uW:{value:-9},uA:{value:.9}};
    const ring=mesh(new THREE.PlaneGeometry(4.6,4.6),RING(bedU,.42),-.72,1.52,.5,R);ring.renderOrder=6;const flat=mesh(new THREE.PlaneGeometry(5.6,5.6).rotateX(-E),RING(bedU,.26),-.72,1.46,.4,R);flat.renderOrder=6;R.userData={re,ring};R.name='bedroom';
    const env=neonEnv(renderer),sit=(name,f)=>loadModel(name).then(g=>{const o=clone(g.scene);o.traverse(q=>{if(q.isMesh){q.material=q.material.clone();q.material.vertexColors=false;q.material.envMap=env;q.material.envMapIntensity=.5;dress(q.material,{value:.3});if(name==='guard')eyeS.push(listens(q.material,0,.35));}});f(o);R.add(o);}).catch(e=>console.warn('signal '+name+':',e));
    const size=(o,h)=>{o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o),k=h/(b.max.y-b.min.y);o.scale.multiplyScalar(k);return b.min.y*k;};
    return Promise.all([sit('guard',o=>{o.name='boosterBear';o.updateMatrixWorld(true);const b={},at={};o.traverse(q=>{if(q.isBone){b[q.name]=q;at[q.name]=q.getWorldPosition(new THREE.Vector3());}if(q.isMesh)q.frustumCulled=false;});
        for(const s of['L','R']){const d=at['fore'+s].clone().sub(at['arm'+s]);b['arm'+s].quaternion.setFromAxisAngle(new THREE.Vector3(0,0,1),(-E-Math.atan2(d.y,d.x))*.8);b['leg'+s].rotation.set(-1.42,0,s==='L'?.2:-.2);b['shin'+s].rotation.x=.1;}
        const k=.95/1.9;o.scale.multiplyScalar(k);o.position.set(-.72,1.05-at.hips.y*k+.13,.3);o.rotation.y=.42;bear=o;}),
      sit('beagle',o=>{o.name='sleeper';o.traverse(q=>{if(!q.isMesh)return;q.geometry=q.geometry.clone();const p=q.geometry.attributes.position,v=new THREE.Vector3();o.updateMatrixWorld(true);const m=q.matrixWorld.clone(),n=m.clone().invert();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);if(v.z>.12&&v.y<1.28){v.z=.12;p.setXYZ(i,...v.applyMatrix4(n).toArray());}}p.needsUpdate=true;}); // the model walks in its sleep: lying down, its arms go flat under the blanket
        size(o,1.75);o.rotation.set(-E,0,0);o.position.set(.95,.86,2.38);})]).then(()=>{R.visible=false;});
  }
  /* ---- the shots. from, to: camera; a, b: what it looks at; s: seconds from first to last; w: where the wave is as it starts ---- */
  const SH=[
    {s:4.6,w:-2.7,from:[34,3,64],to:[21,139,47],a:[0,34,0],b:[0,143,0]},
    {s:6,w:-.35,from:[-26,182,-58],to:[-20,176,-46],a:[14,96,60],b:[14,90,70]},
    {s:5,w:.95,from:[44,13,44],to:[47,15,66],a:[70,15,62],b:[70,17,80]},
    {s:6.5,w:3.1,from:[BED.x-1.1,BED.y+2.5,BED.z+4],to:[BED.x-.95,BED.y+2.25,BED.z+2.9],a:[BED.x+.05,BED.y+1.65,BED.z-.3],b:[BED.x-.1,BED.y+1.7,BED.z-.3],up:{from:[BED.x-.25,BED.y+3.5,BED.z+5.3],to:[BED.x-.15,BED.y+3.3,BED.z+4.5],a:[BED.x+.05,BED.y+1.5,BED.z],b:[BED.x+.05,BED.y+1.4,BED.z]}}];
  const P=new THREE.Vector3(),Q=new THREE.Vector3(),V=new THREE.Vector3();
  function cue(n,after=0){if(!built)return;if(n<0){stop();return;}later=after;shot=n;t=-after;if(!on&&!after)start();}
  function start(){on=true;ratio=renderer.getPixelRatio();if(!glow)glow=makeGlow(renderer,scene,camera);hush(true,0);}
  function stop(){shot=-1;later=0;if(!on)return;on=false;lullaby(0);hush(false);renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false);}
  function update(dt){if(shot<0)return;t+=dt;if(t<0)return;if(!on)start();U.uT.value+=dt;const s=SH[shot],k=ease(t/s.s),up=innerWidth<innerHeight,c=up&&s.up||s;U.uW.value=s.w+t;if(bedU)bedU.uW.value=t;
    P.set(...c.from).lerp(V.set(...c.to),k);Q.set(...c.a).lerp(V.set(...c.b),k);camera.position.copy(P);camera.aspect=innerWidth/innerHeight;camera.fov=up?66:48;camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*(shot===0?.04:shot===3?(up?.04:.17):.1),innerWidth,innerHeight);camera.updateProjectionMatrix();camera.lookAt(Q);
    shell.quaternion.copy(camera.quaternion);const b=s.w+t<0?0:Math.exp(-((s.w+t)%EVERY)*3);tip.scale.setScalar(6+13*b);shell.visible=shot===0;disc.visible=shot!==2;
    for(const r of rows){const q=U.uW.value-r.at,a=q<0?0:Math.min(1,q*5)*(.85+.15*Math.sin(q*5));for(const e of r.e){e.material.color.copy(BLUE).lerp(RED,Math.min(1,a*2));e.material.opacity=Math.max(a,.3);}}
    const room=scene.getObjectByName('bedroom'),R=room.userData,q=t-.9,a=q<0?0:Math.min(1,q*3);room.visible=shot===3;R.re.intensity=a*(2.6+.9*Math.sin(q*2.64));R.ring.quaternion.copy(camera.quaternion);for(const u of eyeS){u.on.value=Math.min(1,a*2);u.lit.value=.35+.55*a;}
    if(shot===3&&t>1)lullaby(1,.45);}
  return{prep(){if(built)return ready;return ready=build();},cue,stop,update,render(){glow.render();},get on(){return on;},get shot(){return shot;},get t(){return t;},scene,camera,seek(n,s){cue(n);t=s;update(0);},get bear(){return bear;}};
  }
let ready=null;
