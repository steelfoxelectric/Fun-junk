// The same glow and colour finish as visuals.js, on its own, for scenes that have their own world (fall.js). It steps its quality down by itself on a slow phone.
import * as THREE from 'three';
const V='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makeGlow(renderer,scene,camera){
  const RT=(s=0,d=false)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:d}),b1=RT(),b2=RT(),c1=RT(),c2=RT();let main=RT(4,true);
  const S=new THREE.Scene(),C=new THREE.OrthographicCamera(-1,1,1,-1,0,1),Q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));Q.frustumCulled=false;S.add(Q);
  const pass=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false});
  const bright=pass({t:{value:null},px:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 px;varying vec2 vUv;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(max(texture2D(t,vUv+o*px).rgb,vec3(0.)),vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.55,1.3,l),1.);}');
  const blurM=pass({t:{value:null},d:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
  const out=pass({t:{value:null},a:{value:b1.texture},b:{value:c1.texture},uT:{value:0}},`uniform sampler2D t,a,b;uniform float uT;varying vec2 vUv;
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 q=vUv-.5;float r=dot(q,q);vec2 o=q*r*.012;vec3 c=vec3(texture2D(t,vUv+o).r,texture2D(t,vUv).g,texture2D(t,vUv-o).b);
      c+=texture2D(a,vUv).rgb*.55+texture2D(b,vUv).rgb*.75;c*=1.-r*.75;c=aces(c*1.25);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.1);
      c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.99,78.23)))*43758.5)-.5)*.022;gl_FragColor=vec4(c,1.);}`);
  const draw=(m,t)=>{Q.material=m;renderer.setRenderTarget(t);renderer.render(S,C);},base=renderer.getPixelRatio(),sz=new THREE.Vector2();
  let level=Math.min(3,Math.max(0,+(new URLSearchParams(location.search).get('q')||0))),w=0,h=0,slow=0,n=0,last=0;
  const apply=()=>{renderer.setPixelRatio(Math.min(base,[2,1.5,1.2,1][level]));renderer.setSize(innerWidth,innerHeight,false);if(level>=2&&main.samples){main.dispose();main=RT(0,true);}w=0;};if(level)apply();
  const blur=(a,b)=>{blurM.uniforms.t.value=a.texture;blurM.uniforms.d.value.set(1/a.width,0);draw(blurM,b);blurM.uniforms.t.value=b.texture;blurM.uniforms.d.value.set(0,1/a.height);draw(blurM,a);};
  return{get level(){return level;},render(){const now=performance.now(),el=now-last;last=now;n++;if(n>90&&el<250){slow=el>24?slow+1:Math.max(0,slow-.5);if(slow>70&&level<3){level++;slow=0;n=0;apply();}}
    renderer.getDrawingBufferSize(sz);if(sz.x!==w||sz.y!==h){w=sz.x;h=sz.y;main.setSize(w,h);const s=(t,k)=>t.setSize(Math.max(2,w/k|0),Math.max(2,h/k|0));s(b1,4);s(b2,4);s(c1,12);s(c2,12);}
    renderer.setRenderTarget(main);renderer.render(scene,camera);bright.uniforms.t.value=main.texture;bright.uniforms.px.value.set(1/w,1/h);draw(bright,b1);blur(b1,b2);blurM.uniforms.t.value=b1.texture;blurM.uniforms.d.value.set(1/w,1/h);draw(blurM,c1);blur(c1,c2);blur(c1,c2);
    out.uniforms.uT.value=now/1000%3600;out.uniforms.t.value=main.texture;draw(out,null);}};}
