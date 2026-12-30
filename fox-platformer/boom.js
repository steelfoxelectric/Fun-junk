// Explosions: rolling fire that burns out into smoke, a dust ring, streaking embers, bouncing wreckage, a scorch mark.
// All puffs are one draw call, moved by the graphics chip. index.html decides where, when and who gets hurt.
import * as THREE from 'three';
const N=260,R=Math.random;
export function initBooms(scene){
  const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));q.setIndex([0,1,2,0,2,3]);q.instanceCount=N;
  const at=(n,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*s),s);a.setUsage(THREE.DynamicDrawUsage);q.setAttribute(n,a);return a;};
  const aP=at('aP',3),aV=at('aV',3),aT=at('aT',4),aK=at('aK',4); // aT: start, life, size from, size to   aK: kind, drag, lift, seed
  const uT={value:0};for(let i=0;i<N;i++)aT.setXYZW(i,-99,.01,0,0);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,uniforms:{uT},
    vertexShader:`attribute vec3 aP,aV;attribute vec4 aT,aK;uniform float uT;varying vec2 vQ;varying float vA,vK,vS,vY;
      void main(){float t=uT-aT.x,a=t/aT.y;vQ=position.xy;vA=a;vK=aK.x;vS=aK.w;vY=1.;
        if(a<0.||a>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
        float d=max(aK.y,.01);vec3 p=aP+aV*(1.-exp(-d*t))/d;p.y+=aK.z*t*t;
        float s=mix(aT.z,aT.w,1.-pow(max(1.-a,0.),2.6));vec4 v;
        if(vK>3.5&&vK<4.5){vec3 q=p;if(q.y<.03)q.y=abs(q.y-.03)*.3+.03;v=viewMatrix*vec4(q,1.);vec3 w=aV*exp(-d*t);w.y+=2.*aK.z*t;if(p.y<.03)w.y*=-.3;vec2 u=(viewMatrix*vec4(w,0.)).xy;float l=length(u);u=l>.01?u/l:vec2(0.,1.);
          v.xy+=u*position.y*s*(1.+l*.32)+vec2(-u.y,u.x)*position.x*s;}
        else{v=viewMatrix*vec4(p,1.);float r=aK.w*6.28+t*(aK.w-.5)*1.6,c=cos(r),n=sin(r);v.xy+=mat2(c,n,-n,c)*position.xy*s;v.z+=min(s*.5,1.);vY=p.y+(mat2(c,n,-n,c)*position.xy).y*s;}
        gl_Position=projectionMatrix*v;}`,
    fragmentShader:`varying vec2 vQ;varying float vA,vK,vS,vY;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float r=length(vQ);
        if(vK<.5){float g=pow(max(0.,1.-r),2.2);gl_FragColor=vec4(vec3(1.,.82,.55)*g*1.5*(1.-vA),0.);return;}
        if(vK>3.5&&vK<4.5){float g=(1.-abs(vQ.x))*smoothstep(1.,.2,abs(vQ.y));gl_FragColor=vec4(mix(vec3(1.,.25,.04),vec3(1.,.85,.5),1.-vA)*g*3.6*(1.-vA*vA),0.);return;}
        if(r>1.)discard;
        vec2 p=vQ*1.7+vS*37.;float f=n(p+vec2(0.,-vA*1.4))*.55+n(p*2.3-vA)*.3+n(p*5.1)*.15;
        float body=(1.-r*r)*1.15+f*.85-.62,soft=smoothstep(0.,.35,vY+.12);
        if(vK<1.5){ // fire that cools into soot
          float heat=clamp(body*1.25+.3-vA*1.9,0.,1.),a=smoothstep(.05,.45,body-vA*vA*.75)*soft;
          vec3 c=mix(vec3(.9,.09,.01),vec3(1.,.36,.035),smoothstep(.12,.6,heat));c=mix(c,vec3(1.,.82,.4),smoothstep(.68,1.,heat));
          vec3 soot=vec3(.035,.03,.05)*(1.+vQ.y*.6);c=mix(soot,c*(.8+heat*.65),smoothstep(0.,.22,heat));gl_FragColor=vec4(c*a,a*mix(.92,.5,heat));return;}
        float a=smoothstep(.05,.7,body-vA*.5)*(1.-vA)*soft;
        vec3 c=vK<2.5?mix(vec3(.045,.04,.075),vec3(.12,.09,.17),clamp(vQ.y*.5+f*.6,0.,1.))+vec3(.9,.28,.05)*max(0.,.3-vA)*f:vK<3.5?vec3(.2,.19,.27)*(.6+f*.6):vec3(.95,.85,.68)*(.55+.5*f);
        a*=vK<2.5?.62:vK<3.5?.42:.95;gl_FragColor=vec4(c*a,a);}`});
  const puffs=new THREE.Mesh(q,m);puffs.frustumCulled=false;puffs.renderOrder=6;puffs.visible=false;scene.add(puffs);
  let k=0,until=-1,dirty=false;
  function puff(kind,x,y,z,vx,vy,vz,life,s0,s1,drag=2,lift=0,delay=0){aP.setXYZ(k,x,y,z);aV.setXYZ(k,vx,vy,vz);aT.setXYZW(k,uT.value+delay,life,s0,s1);aK.setXYZW(k,kind,drag,lift,R());k=(k+1)%N;until=Math.max(until,uT.value+delay+life);dirty=true;}

  const D=36,box=new THREE.BoxGeometry(1,1,1),chunks=new THREE.InstancedMesh(box,new THREE.MeshLambertMaterial({color:0xffffff}),D);chunks.frustumCulled=false;chunks.visible=false;scene.add(chunks);
  const bits=[],o3=new THREE.Object3D(),col=new THREE.Color();for(let i=0;i<D;i++){bits.push({t:0});chunks.setColorAt(i,col.set(0xffffff));o3.scale.setScalar(0);o3.updateMatrix();chunks.setMatrixAt(i,o3.matrix);}
  let bi=0;
  function chunk(x,y,z,vx,vy,vz,s,c){const i=bi++%D;bits[i]={t:1.5+R()*.8,x,y,z,vx,vy,vz,s:[s*(.5+R()),s*(.25+R()*.4),s*(.5+R())],r:[R()*6,R()*6,0],w:[(R()-.5)*22,(R()-.5)*22,(R()-.5)*22]};chunks.setColorAt(i,col.set(c));chunks.instanceColor.needsUpdate=true;chunks.visible=true;}

  // ground: a fast hot ring, and a scorch mark that cools and fades
  const ground=[];for(let i=0;i<4;i++){const g=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{t:{value:9},s:{value:i*3.7}},
    vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform float t,s;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float r=length(v);if(r>1.)discard;float R=1.-exp(-t*9.),ring=smoothstep(.13,0.,abs(r-R*.93))*max(0.,1.-t*2.6);
        float e=n(v*7.+s)*.5+n(v*17.)*.25,a=smoothstep(.42,.08,r+e*.22-.05)*.78*smoothstep(6.,3.5,t)*smoothstep(0.,.08,t);float hot=smoothstep(.55,.8,n(v*15.+s)+.3-r*.7)*a*exp(-t*1.5);
        gl_FragColor=vec4(vec3(1.,.5,.16)*ring*.8+vec3(1.,.25,.03)*hot*2.2,a);}`}));
    g.rotation.x=-Math.PI/2;g.visible=false;scene.add(g);ground.push(g);}
  let gi=0;
  function boom(x,y,z,big=1,colours=[0x39393f,0x55565e,0xc9a21a,0x2f6a2f]){
    const y0=Math.max(.35,y+.3);puff(0,x,y0+.3,z,0,0,0,.12,2.2*big,3.6*big);puff(0,x,y0+.3,z,0,0,0,.3,1.4*big,2.3*big);
    for(let i=0;i<15;i++){const a=R()*6.28,u=.15+R()*.95,s=(5+R()*7)*big;puff(1,x,y0,z,Math.cos(a)*Math.cos(u)*s,Math.sin(u)*s*.95,Math.sin(a)*Math.cos(u)*s,.55+R()*.5,.45*big,(1.15+R()*.75)*big,6,.5,R()*.04);}
    for(let i=0;i<11;i++){const a=R()*6.28,s=(1.5+R()*3)*big;puff(2,x+Math.cos(a)*.5,y0+.3+R()*.7,z+Math.sin(a)*.5,Math.cos(a)*s,1.6+R()*2.6,Math.sin(a)*s,1.5+R()*1.3,.6*big,(1.7+R())*big,1.9,.12,.12+R()*.2);}
    for(let i=0;i<16;i++){const a=(i+R())/16*6.28,s=13*big;puff(3,x,.3,z,Math.cos(a)*s,.5,Math.sin(a)*s,.6+R()*.35,.3,1.25*big,4.4,0,.02);}
    for(let i=0;i<30;i++){const a=R()*6.28,s=(4+R()*11)*big;puff(4,x,y0,z,Math.cos(a)*s,2.5+R()*9,Math.sin(a)*s,.45+R()*.75,.035+R()*.03,.02,.9,-8);}
    for(let i=0;i<9;i++){const a=R()*6.28,s=3+R()*6;chunk(x,y0,z,Math.cos(a)*s,5+R()*6,Math.sin(a)*s,.13+R()*.14,colours[R()*colours.length|0]);}
    const g=ground[gi++%4];g.position.set(x,Math.max(0,y-.2)+.05+gi%4*.002,z);g.scale.setScalar(5.2*big);g.material.uniforms.t.value=0;g.visible=y<.8;}
  function fluff(x,y,z){for(let i=0;i<20;i++){const a=R()*6.28,s=1.5+R()*3.5;puff(5,x,y,z,Math.cos(a)*s,2+R()*4,Math.sin(a)*s,1.4+R()*1.2,.1,.13+R()*.13,2.4,-.5,R()*.1);}}
  function update(dt){uT.value+=dt;puffs.visible=uT.value<until;
    if(dirty){dirty=false;for(const a of[aP,aV,aT,aK])a.needsUpdate=true;}
    for(const g of ground)if(g.visible){const u=g.material.uniforms.t;u.value+=dt;if(u.value>6)g.visible=false;}
    if(chunks.visible&&dt>0){let on=false;for(let i=0;i<D;i++){const b=bits[i];if(b.t<=0)continue;b.t-=dt;on=on||b.t>0;b.vy-=22*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
      if(b.y<.06&&b.vy<0){b.y=.06;b.vy*=-.38;b.vx*=.6;b.vz*=.6;for(let j=0;j<3;j++)b.w[j]*=.55;}
      o3.position.set(b.x,b.y,b.z);for(let j=0;j<3;j++)b.r[j]+=b.w[j]*dt;o3.rotation.set(...b.r);const s=Math.max(0,Math.min(1,b.t*3));o3.scale.set(b.s[0]*s,b.s[1]*s,b.s[2]*s);o3.updateMatrix();chunks.setMatrixAt(i,o3.matrix);}
      chunks.instanceMatrix.needsUpdate=true;chunks.visible=on;}}
  function clear(){until=-1;for(let i=0;i<N;i++)aT.setXYZW(i,-99,.01,0,0);dirty=true;for(const g of ground)g.visible=false;for(const b of bits)b.t=0;chunks.visible=false;}
  return {boom,fluff,puff,update,clear};
}
