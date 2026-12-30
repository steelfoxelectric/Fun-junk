// Light you can see in wet air, and water with current in it. Shared by the lane and the yard in Chapter 1 and by every sentry.
import * as THREE from 'three';
// soft noise read from a small ready-made picture: far lighter on a phone than working it out for every dot
export const noiseTex=(()=>{const n=64,d=new Uint8Array(n*n);let k=11;for(let i=0;i<d.length;i++){k=(k*16807)%2147483647;d[i]=k>>8&255;}const t=new THREE.DataTexture(d,n,n,THREE.RedFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return{value:t};})();
export const NOISE=`uniform sampler2D uNz;
  float vn(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(uNz,(i+f*f*(3.-2.*f)+.5)/64.).r;}
`;
// a cone of light for a CylinderGeometry that is open at both ends: bright by the lamp, gone at the rim, no hard edge anywhere. `opacity` and `color` work as on any other material
export function coneMat(color,opacity,{fall=1.3,floor=.12,wall}={}){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uNz:noiseTex,uC:{value:new THREE.Color(color)},uO:{value:opacity},uT:{value:0}},
  vertexShader:`varying vec3 vN,vV;varying float vL;varying vec3 vW;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
    #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    #endif
    vL=uv.y;vW=(modelMatrix*p).xyz;vec4 v=modelViewMatrix*p;vN=normalMatrix*n;vV=-v.xyz;gl_Position=projectionMatrix*v;}`,
  fragmentShader:NOISE+`uniform vec3 uC;uniform float uO,uT;varying vec3 vN,vV;varying float vL;varying vec3 vW;void main(){float e=abs(dot(normalize(vN),normalize(vV)));float a=e*e*(1.6-.6*e)*mix(${floor.toFixed(3)},1.,pow(vL,${fall.toFixed(2)}));
    a*=.72+.56*vn(vec2(vW.x+vW.z,vW.y*1.4-uT*.25)*1.3);a*=smoothstep(.6,4.,length(vV));${wall===undefined?'':`a*=smoothstep(${wall.toFixed(2)},${(wall+1.1).toFixed(2)},vW.z);`}gl_FragColor=vec4(uC*uO*a,1.);}`});
  m.color=m.uniforms.uC.value;m.opacity=opacity;return m;}
// call before drawing: copies `opacity` and the time over
export const coneTick=(m,t)=>{m.uniforms.uO.value=m.opacity;m.uniforms.uT.value=t;m.uniformsNeedUpdate=true;};
/* a sheet of standing water. w x d, round or not. `opacity` says how live it is, the way the flat ones did: .5 and up = current all through it, .1 = only wet */
export function liveWater(w,d,round,pad=.5){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uNz:noiseTex,uT:{value:0},uL:{value:0},uH:{value:new THREE.Vector2(w/2,d/2)},uF:{value:round?1:0}},
  vertexShader:'varying vec2 vP;varying vec3 vW;void main(){vP=position.xz;vec4 q=modelMatrix*vec4(position,1.);vW=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:NOISE+`uniform float uT,uL,uF;uniform vec2 uH;varying vec2 vP;varying vec3 vW;
    float arc(vec2 p,float s,float w){vec2 q=p*s+2.2*vec2(vn(p*1.7+uT*.5),vn(p*1.7+9.-uT*.4));return smoothstep(w,0.,abs(vn(q)-.5));}
    void main(){vec2 p=vW.xz;float n=vn(p*1.3)*.6+vn(p*3.1)*.4;float d=uF>.5?uH.x-length(vP):uH.x-abs(vP.x);d+=(n-.5)*.55;float a=smoothstep(0.,.22,d);if(a<=0.)discard;
    // little waves, and what the light does on them
    vec2 g=vec2(vn(p*3.+uT*.7)-vn(p*3.+vec2(.2,0.)+uT*.7),vn(p*3.4-uT*.6)-vn(p*3.4+vec2(0.,.2)-uT*.6))*2.4+vec2(vn(p*9.+uT)-.5,vn(p*9.+7.-uT)-.5)*.25;vec3 V=normalize(cameraPosition-vW),N=normalize(vec3(g.x,1.,g.y));float fr=pow(1.-max(dot(V,N),0.),3.);
    vec3 R=reflect(-V,N);vec3 c=vec3(.006,.014,.026)+fr*vec3(.05,.08,.15)+vec3(1.,.62,.28)*pow(max(dot(R,normalize(vec3(.35,.8,-.45))),0.),30.)*.13+vec3(.3,.5,1.)*pow(max(dot(R,normalize(vec3(.7,.55,.3))),0.),20.)*.10;
    c+=vec3(.10,.16,.24)*smoothstep(.16,.0,d)*a*.8; // the edge catches the light
    float k=smoothstep(.2,.55,uL),tick=floor(uT*13.);float on=smoothstep(.35,.7,vn(p*.55+vec2(tick*3.7,tick*1.3))),slow=smoothstep(.45,.8,vn(p*.4+uT*.8));
    float A=arc(p,.8,.034)*(.25+on),B=arc(p+31.,1.5,.03)*on;vec3 e=vec3(.16,.42,1.)*(A*1.5+B)+vec3(.75,.93,1.)*(pow(A,6.)*1.5+pow(B,6.));
    e+=vec3(.03,.12,.42)*(.10+.3*slow+.4*arc(p,.8,.2)*on); // the glow under it
    c+=e*k*a*(.75+.25*sin(uT*39.)*sin(uT*7.));c+=vec3(.05,.2,.5)*smoothstep(.02,.1,uL)*(1.-k)*arc(p,1.1,.05)*on*.6*a;
    gl_FragColor=vec4(c*a,a*(.5+.2*k));}`});m.opacity=0;
  const o=new THREE.Mesh(new THREE.PlaneGeometry(w+(round?pad*2:0),d+(round?pad*2:0)).rotateX(-Math.PI/2),m);o.onBeforeRender=()=>{m.uniforms.uL.value=m.opacity;m.uniforms.uT.value=performance.now()/1000%1000;m.uniformsNeedUpdate=true;};return o;}
