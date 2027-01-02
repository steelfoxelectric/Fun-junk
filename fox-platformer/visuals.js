// Everything about how the game LOOKS lives here (and in models.js). Gameplay lives in index.html.
// index.html calls initVisuals() once and vis.render() each frame; nothing here changes game state.
// Add ?plain to the address to see the game without it.
import * as THREE from 'three';
import {onePass} from './soft.js';
import {makeActor,neonEnv,dress,listens,ownSet,sharp,sharpen,lighten} from './cast.js';
import {PROPS} from './props.js';
import {dressAlley} from './alley.js';

const BLUE=0x0090ff,PINK=0xff2fa8,CYAN=0x19e0ff,AMBER=0xffa030;
const ROOM={cx:-2.8,w:47,d:25};               // floor area, same as the floor slab in index.html
const col=c=>new THREE.Color(c);
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const rr=(a,b)=>a+(b-a)*rnd();

/* ---------- canvas textures ---------- */
function canvas(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function grime(x,w,h,n,dark=.3){for(let i=0;i<n;i++){const a=rr(0,w),b=rr(0,h),r=rr(8,w*.16),g=x.createRadialGradient(a,b,0,a,b,r),k=rnd()<.6?'0,0,0':'255,240,220';
  g.addColorStop(0,'rgba('+k+','+rr(.02,dark*(k[0]==='0'?1:.2))+')');g.addColorStop(1,'rgba('+k+',0)');x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2);}}
function rust(x,px,py,len,a=.5){const w=rr(3,12),g=x.createLinearGradient(0,py,0,py+len);g.addColorStop(0,'rgba(150,66,24,'+a+')');g.addColorStop(1,'rgba(110,44,18,0)');x.fillStyle=g;x.fillRect(px,py,w,len);}
function hazard(x,X,Y,W,H,s=16){x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.fillStyle='#d29a1c';x.fillRect(X,Y,W,H);x.fillStyle='#16151a';for(let i=-H;i<W+H;i+=s*2){x.beginPath();x.moveTo(X+i,Y+H);x.lineTo(X+i+s,Y+H);x.lineTo(X+i+s+H,Y);x.lineTo(X+i+H,Y);x.fill();}x.restore();}
const wallTex=()=>canvas(512,512,(x,w,h)=>{ // 6 x 6 units: ribbed container steel over concrete footing
  x.fillStyle='#56616e';x.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=32){const g=x.createLinearGradient(i,0,i+32,0);g.addColorStop(0,'#3a434f');g.addColorStop(.2,'#76838f');g.addColorStop(.5,'#66727f');g.addColorStop(.75,'#333b46');g.addColorStop(1,'#3a434f');x.fillStyle=g;x.fillRect(i,0,32,h);}
  for(const y of[0,250]){x.fillStyle='#2c333d';x.fillRect(0,y,w,20);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(0,y,w,2);}
  for(let i=0;i<34;i++)rust(x,rr(0,w),rnd()<.5?18:268,rr(30,190),rr(.2,.75));grime(x,w,h,60);
  for(let i=16;i<w;i+=64)for(const y of[10,260]){x.fillStyle='#8b98a4';x.beginPath();x.arc(i,y,3,0,7);x.fill();}});
const laneTex=()=>canvas(512,512,(x,w,h)=>{x.fillStyle='#4a5360';x.fillRect(0,0,w,h);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=rr(-8,8)|0;x.fillStyle='rgb('+(74+v)+','+(84+v)+','+(97+v)+')';x.fillRect(i*128+3,j*128+3,122,122);x.strokeStyle='rgba(255,255,255,.12)';x.strokeRect(i*128+4,j*128+4,120,120);
    for(const[a,b]of[[12,12],[116,12],[12,116],[116,116]]){x.fillStyle='#8a95a1';x.beginPath();x.arc(i*128+a,j*128+b,3,0,7);x.fill();}if(rnd()<.6)rust(x,i*128+rr(10,110),j*128+14,rr(40,110),.6);}
  grime(x,w,h,50);});
const crateTex=()=>canvas(256,256,(x,w,h)=>{x.fillStyle='#4f5c40';x.fillRect(0,0,w,h);x.fillStyle='#3d4832';x.fillRect(26,26,204,204);x.strokeStyle='#6d7c59';x.lineWidth=5;x.strokeRect(28,28,200,200);
  x.strokeStyle='#5d6b4b';x.lineWidth=16;x.beginPath();x.moveTo(36,36);x.lineTo(220,220);x.moveTo(220,36);x.lineTo(36,220);x.stroke();
  x.fillStyle='#6d7c59';for(const[a,b]of[[0,0],[216,0],[0,216],[216,216]])x.fillRect(a,b,40,40);x.fillStyle='#23291c';for(const a of[12,244])for(const b of[12,244]){x.beginPath();x.arc(a,b,5,0,7);x.fill();}
  x.fillStyle='#d2601f';x.fillRect(84,108,88,40);x.fillStyle='#16151a';x.font='900 17px sans-serif';x.textAlign='center';x.fillText('FUZZ',128,126),x.fillText('TECH',128,143);grime(x,w,h,30,.4);for(let i=0;i<7;i++)rust(x,rr(0,w),rr(0,120),rr(30,90),.4);});
const barrelTex=()=>canvas(256,128,(x,w,h)=>{x.fillStyle='#8f4520';x.fillRect(0,0,w,h);for(const y of[0,38,82,120]){x.fillStyle='#5a2c18';x.fillRect(0,y,w,8);x.fillStyle='rgba(255,220,180,.25)';x.fillRect(0,y,w,2);}hazard(x,0,50,w,26,12);grime(x,w,h,40,.5);});
const doorTex=()=>canvas(512,614,(x,w,h)=>{x.fillStyle='#6b5a50';x.fillRect(0,0,w,h);grime(x,w,h,60,.4);for(let i=0;i<40;i++)rust(x,rr(0,w),rr(0,h*.6),rr(60,260),rr(.3,.8));
  x.strokeStyle='#2d2622';x.lineWidth=10;x.strokeRect(8,8,w-16,h-16);x.strokeRect(46,60,w-92,180);x.strokeRect(46,380,w-92,150);x.strokeStyle='rgba(255,230,200,.2)';x.lineWidth=2;x.strokeRect(53,67,w-106,166);x.strokeRect(53,387,w-106,136);
  for(let i=24;i<w;i+=42)for(const y of[24,h-24]){x.fillStyle='#a79a8e';x.beginPath();x.arc(i,y,6,0,7);x.fill();}hazard(x,14,560,w-28,40,22);
  x.fillStyle='#e0b431';x.fillRect(166,80,180,150);x.fillStyle='#16151a';x.fillRect(172,86,168,32);x.fillStyle='#e0b431';x.font='bold 25px sans-serif';x.textAlign='center';x.fillText('WARNING',256,111);
  x.fillStyle='#16151a';x.beginPath();x.moveTo(264,124);x.lineTo(234,170);x.lineTo(252,170);x.lineTo(242,204);x.lineTo(280,154);x.lineTo(260,154);x.closePath();x.fill();x.font='bold 17px sans-serif';x.fillText('HIGH VOLTAGE',256,224);});
const hazTex=()=>canvas(128,128,(x,w,h)=>{x.fillStyle='#c9961f';x.fillRect(0,0,w,h);x.fillStyle='#1a191d';for(const k of[-128,0,128]){x.beginPath();x.moveTo(k,128);x.lineTo(k+64,128);x.lineTo(k+192,0);x.lineTo(k+128,0);x.fill();}grime(x,w,h,14,.35);});
const softTex=()=>canvas(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);},false);
function foxLogo(x,cx,cy,s){x.beginPath();[[-1,-1],[-.45,-.45],[.45,-.45],[1,-1],[.95,.15],[0,1],[-.95,.15]].forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](cx+a*s,cy+b*s));x.fill();
  x.globalCompositeOperation='destination-out';for(const m of[1,-1]){x.beginPath();x.moveTo(cx+m*.65*s,cy-.05*s);x.lineTo(cx+m*.15*s,cy+.15*s);x.lineTo(cx+m*.5*s,cy+.25*s);x.fill();}x.beginPath();x.moveTo(cx-.15*s,cy+.72*s);x.lineTo(cx+.15*s,cy+.72*s);x.lineTo(cx,cy+.92*s);x.fill();x.globalCompositeOperation='source-over';}
// Fuzz Tech Industries' logo: a teddy bear's head drawn as a glowing wire net (from the owner's concept art)
export function wireBear(x,cx,cy,s,lw=2.2){x.save();x.translate(cx,cy);x.rotate(-.05);x.lineCap='round';
  const E=(a,b,rx,ry,w,al)=>{x.globalAlpha=al;x.lineWidth=w;x.beginPath();x.ellipse(a*s,b*s,rx*s,ry*s,0,0,7);x.stroke();};
  const net=(a,b,rx,ry,n,al)=>{x.save();x.beginPath();x.ellipse(a*s,b*s,rx*s,ry*s,0,0,7);x.clip();x.globalAlpha=al;x.lineWidth=lw*.62;
    for(let i=1;i<n;i++){const k=Math.sin((i/n-.5)*Math.PI);x.beginPath();x.ellipse(a*s,b*s,Math.abs(k)*rx*s,ry*s,0,k<0?Math.PI/2:-Math.PI/2,k<0?Math.PI*1.5:Math.PI/2);x.stroke();x.beginPath();x.ellipse(a*s,(b+k*ry*.94)*s,Math.sqrt(1-k*k)*rx*s,ry*.13*s,0,0,Math.PI);x.stroke();}x.restore();};
  for(const m of[-1,1]){net(m*.74,-.74,.36,.36,6,.5);E(m*.74,-.74,.36,.36,lw*1.9,1);E(m*.74,-.74,.2,.2,lw,.9);}
  x.globalCompositeOperation='destination-out';x.globalAlpha=1;x.beginPath();x.ellipse(0,0,.94*s,.98*s,0,0,7);x.fill();x.globalCompositeOperation='source-over';
  net(0,0,.94,.98,13,.55);E(0,0,.94,.98,lw*2,1);
  for(const m of[-1,1]){x.globalCompositeOperation='destination-out';x.globalAlpha=1;x.beginPath();x.ellipse(m*.35*s,-.02*s,.11*s,.14*s,0,0,7);x.fill();x.globalCompositeOperation='source-over';E(m*.35,-.02,.11,.14,lw*1.6,1);E(m*.35,0,.055,.08,lw,1);}
  x.globalCompositeOperation='destination-out';x.globalAlpha=1;x.beginPath();x.ellipse(0,.46*s,.42*s,.36*s,0,0,7);x.fill();x.globalCompositeOperation='source-over';net(0,.46,.42,.36,8,.45);E(0,.46,.42,.36,lw*1.5,1);
  x.globalAlpha=1;x.beginPath();x.ellipse(0,.33*s,.17*s,.12*s,0,0,7);x.fill();x.lineWidth=lw*1.5;x.beginPath();x.moveTo(0,.45*s);x.lineTo(0,.56*s);x.moveTo(-.17*s,.56*s);x.quadraticCurveTo(-.08*s,.68*s,0,.56*s);x.quadraticCurveTo(.08*s,.68*s,.17*s,.56*s);x.stroke();x.restore();x.globalAlpha=1;}
const ads={
  den:()=>canvas(384,512,(x,w,h)=>{x.fillStyle=x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);foxLogo(x,w/2,130,88);x.textAlign='center';x.font='bold 92px sans-serif';x.fillText('NEON',w/2,330);x.font='bold 116px sans-serif';x.fillText('DEN',w/2,434);x.font='bold 27px sans-serif';x.fillText('OPEN ALL NIGHT',w/2,482);}),
  corp:()=>canvas(1024,384,(x,w,h)=>{x.fillStyle=x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(8,8,w-16,h-16);wireBear(x,192,206,132,3);
    x.font='bold 124px sans-serif';x.fillText('FUZZ TECH',362,190,620);x.fillText('INDUSTRIES',362,312,620);}),
  corpT:()=>canvas(640,832,(x,w,h)=>{x.fillStyle=x.strokeStyle='#fff';x.lineWidth=6;x.beginPath();x.moveTo(50,10);x.lineTo(w-10,10);x.lineTo(w-10,h-50);x.lineTo(w-50,h-10);x.lineTo(10,h-10);x.lineTo(10,50);x.closePath();x.stroke();wireBear(x,w/2,290,208,3.6);
    x.textAlign='center';x.font='bold 46px sans-serif';x.fillText('POWERED BY',w/2,582);x.font='bold 104px sans-serif';x.fillText('FUZZ TECH',w/2,684,560);x.fillText('INDUSTRIES',w/2,784,560);}),
  bear:()=>canvas(512,384,(x,w,h)=>{x.fillStyle=x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);for(const m of[-1,1]){x.beginPath();x.arc(140+m*58,100,30,0,7);x.fill();}x.beginPath();x.arc(140,155,82,0,7);x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(172,140,16,0,7);x.fill();x.lineWidth=9;x.beginPath();x.moveTo(94,126);x.lineTo(120,154);x.moveTo(120,126);x.lineTo(94,154);x.stroke();x.beginPath();x.ellipse(140,185,26,16,0,0,7);x.fill();x.globalCompositeOperation='source-over';
    x.font='bold 62px sans-serif';x.fillText('RECALL',246,140,240);x.font='bold 34px sans-serif';x.fillText('HUGBOT 3000',246,192,240);x.textAlign='center';x.font='bold 40px sans-serif';x.fillText('DO NOT REACTIVATE',w/2,320,450);})
};

// the showroom's wallpaper: stripes and small bears. Cozy, and there are far too many eyes
const paperTex=()=>canvas(384,384,(x,w,h)=>{x.fillStyle='#4d3a37';x.fillRect(0,0,w,h);for(let i=0;i<6;i++){x.fillStyle=i%2?'#574240':'#463330';x.fillRect(i*64,0,64,h);x.fillStyle='#7a5b4a';x.fillRect(i*64,0,2,h);}
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){const X=i*64+32,Y=j*96+(i%2?72:24);x.fillStyle='#8f6c56';for(const m of[-1,1]){x.beginPath();x.arc(X+m*10,Y-9,5,0,7);x.fill();}x.beginPath();x.arc(X,Y,13,0,7);x.fill();x.fillStyle='#1c1210';for(const m of[-1,1]){x.beginPath();x.arc(X+m*5,Y-2,1.9,0,7);x.fill();}}});

/* ---------- shaders ---------- */
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}`;
const V_UV='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const V_FS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';

// texture painted on by world position, so stretched boxes keep an even pattern
function worldTex(m,tex,size,tint=0xffffff){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;m.color.set(tint);
  m.onBeforeCompile=s=>{s.uniforms.uWT={value:tex};s.uniforms.uWS={value:1/size};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;').replace('#include <fog_vertex>','#include <fog_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=mat3(modelMatrix)*objectNormal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform sampler2D uWT;uniform float uWS;')
      .replace('#include <map_fragment>','vec3 an=abs(normalize(vWN));vec2 wuv=an.y>.5?vWP.xz:(an.x>.5?vWP.zy:vWP.xy);diffuseColor.rgb*=texture2D(uWT,wuv*uWS).rgb;diffuseColor.rgb*=.5+.5*smoothstep(0.,1.1,vWP.y);');};
  m.customProgramCacheKey=()=>'wt';m.needsUpdate=true;}

// one small block of ready-made noise, looked up instead of worked out per pixel: much lighter on a phone
const noiseBlock=(()=>{const d=new Uint8Array(32768);let k=7;for(let i=0;i<d.length;i++){k=(k*16807)%2147483647;d[i]=k>>8&255;}const t=new THREE.Data3DTexture(d,32,32,32);t.format=THREE.RedFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return {value:t};})();
const N3=`uniform mediump sampler3D uNB;
      float n3(vec3 p){return texture(uNB,p*.03125).r;}`;
const RIM=`outgoingLight+=diffuseColor.rgb*(.16+.2*max(normal.y,0.));
      outgoingLight+=rim*(normal.x>0.?vec3(.05,.55,.8):vec3(.8,.1,.45))*(.25+diffuseColor.rgb)*uRim;`;
// aMat: 0 hair, 1 plush, 2 cloth, 3 leather/rubber, 4 metal, 5 camo cloth, 6 smooth paint
// what shiny things outdoors mirror: a made-up street with lamps overhead and lit windows down both sides, worked out from where the thing stands, so highlights slide as it moves
let STREET=false;
const ENV=`vec3 streetEnv(vec3 P,vec3 d){vec3 c=mix(vec3(.008,.01,.016),vec3(.008,.01,.03),smoothstep(-.1,.3,d.y));c+=vec3(.13,.03,.12)*exp(-abs(d.y)*12.)*smoothstep(.3,1.,abs(d.x));
  if(d.y>.05){vec3 q=P+d*((5.3-P.y)/d.y);float w=.9;vec2 a=vec2((fract((q.x+42.)/26.4+.5)-.5)*26.4,q.z+4.5),b=vec2((fract((q.x+28.)/25.8+.5)-.5)*25.8,q.z-4.5);c+=vec3(1.9,1.15,.55)*exp(-dot(a,a)*w)+vec3(.65,1.05,1.9)*exp(-dot(b,b)*w);}
  if(abs(d.z)>.06){float k=(sign(d.z)*13.-P.z)/d.z;vec3 q=P+d*k;vec2 u=q.xy/vec2(2.5,2.5),i=floor(u),f=fract(u);float r=fract(sin(dot(i,vec2(12.99,78.23))+sign(d.z)*3.)*4375.5);float on=step(.62,r)*step(0.,q.y)*step(q.y,14.)*smoothstep(.12,.2,f.x)*smoothstep(.88,.8,f.x)*smoothstep(.12,.2,f.y)*smoothstep(.88,.8,f.y);c+=on*smoothstep(60.,20.,k)*(r>.9?vec3(1.1,.2,.75):r>.76?vec3(1.1,.62,.25):vec3(.2,.6,1.2))*.8;}
  return c;}`;
function shine(m,k){m.onBeforeCompile=s=>{s.uniforms.uK={value:k};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uK;\n'+ENV)
  .replace('#include <opaque_fragment>',`{vec3 V_=normalize(vViewPosition);float fr=.2+.8*pow(1.-max(dot(V_,normal),0.),4.);outgoingLight+=uK*fr*streetEnv(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,inverseTransformDirection(reflect(-V_,normal),viewMatrix));}
  #include <opaque_fragment>`);};m.customProgramCacheKey=()=>'shine';m.needsUpdate=true;}
function charMat(uRim,bend,kind){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.uRim=uRim;s.uniforms.uNB=noiseBlock;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aMat;varying float vM;varying vec3 vO;').replace('#include <begin_vertex>','vM=aMat;vO=position;\n#include <begin_vertex>');
    if(bend)soften(s,bend,kind);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      uniform float uRim;varying float vM;varying vec3 vO;
      ${STREET?ENV:''}
      ${N3}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      float fade=smoothstep(11.,3.,length(vViewPosition)); // fine detail only close up, so it never shimmers at a distance
      float hgt=0.,gloss=0.;
      if(vM<.5){vec3 fp=vO+.05*vec3(n3(vO*9.),n3(vO*9.+7.),n3(vO*9.+13.));
        float hair=n3(fp*vec3(85.,17.,60.))*.6+n3(fp*vec3(150.,30.,110.))*.4,clump=n3(fp*vec3(16.,5.,13.));diffuseColor.rgb*=(1.+(hair-.5)*1.05*fade)*(.8+.4*clump);}
      else if(vM<1.5){float a=n3(vO*60.),b=n3(vO*120.),c=n3(vO*13.);diffuseColor.rgb*=(1.+(a*.55+b*.45-.5)*1.1*fade)*(.78+.42*c);}
      else if(vM<2.5||vM>4.5&&vM<5.5){vec3 w=vO*420.;float fold=n3(vO*vec3(9.,17.,9.)),knit=.5+.25*sin(w.x+w.z)+.25*sin(w.y*1.1);
        if(vM>4.5){float c1=smoothstep(.5,.56,n3(vO*11.+3.)),c2=smoothstep(.57,.62,n3(vO*15.+21.));diffuseColor.rgb*=mix(1.,.55,c1);diffuseColor.rgb*=mix(vec3(1.),vec3(1.75,1.5,1.25),c2*.8);}
        diffuseColor.rgb*=(1.+(knit-.5)*.4*smoothstep(3.2,1.5,length(vViewPosition)))*(.8+.36*fold)*(1.-.35*smoothstep(.58,.8,n3(vO*6.+40.)));hgt=fold*.03*fade;gloss=.03;}
      else if(vM<3.5){float g=n3(vO*150.),c=n3(vO*vec3(24.,38.,24.)),wear=smoothstep(.62,.85,n3(vO*32.+5.));diffuseColor.rgb*=.75+.5*c;diffuseColor.rgb+=wear*vec3(.045,.036,.03);hgt=(g*.0009+c*.006)*fade;gloss=.085;}
      else if(vM<4.5){float sc=smoothstep(.6,.75,n3(vO*vec3(16.,210.,70.))),d=n3(vO*20.+9.),ru=smoothstep(.56,.74,n3(vO*27.+31.));diffuseColor.rgb*=(.68+.5*d)*(1.+sc*.55*fade);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.055,.02),ru*.6);hgt=(sc*.0009+ru*.001)*fade;gloss=.75*(1.-ru*.8);}
      else gloss=.12;`)
    .replace('#include <lights_lambert_pars_fragment>',`#include <lights_lambert_pars_fragment>
      vec3 bump(vec3 n,float h){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);return normalize(abs(d)*n-sign(d)*(dFdx(h)*r1+dFdy(h)*r2));}`)
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(vM>1.5&&vM<5.5)normal=bump(normal,hgt);')
    .replace('#include <opaque_fragment>',`vec3 V_=normalize(vViewPosition);float rim=pow(max(1.-abs(dot(V_,normal)),0.),2.2)*(vM>2.5&&vM<4.5?.4:1.);
      if(gloss>0.){vec3 rf=reflect(-V_,normal);outgoingLight+=gloss*(.55+.45*uRim)*(vec3(.16,.42,.85)*pow(max(dot(rf,normalize(vec3(-.75,.35,.45))),0.),7.)*1.4+vec3(.75,.2,.55)*pow(max(dot(rf,normalize(vec3(.85,.15,.35))),0.),8.)*.8+vec3(.6,.68,.8)*pow(max(dot(rf,normalize(vec3(.15,.9,.4))),0.),14.)*1.3);
        ${STREET?'outgoingLight+=gloss*1.1*(.3+.7*pow(1.-max(dot(V_,normal),0.),3.))*streetEnv(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,inverseTransformDirection(rf,viewMatrix));':''}} // wet alley neon
      ${RIM}
      #include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'char'+(bend?kind:'');
  return m;}
// Fuzz that really sticks out: the furry surface is drawn a few more times, each a little further out and with thinner hairs.
const SHELLS=7;
function furGeo(g,len){const m=g.attributes.aMat.array,n=m.length,keep=[];for(let i=0;i<n;i+=3)if(m[i]<1.5)keep.push(i,i+1,i+2);if(!keep.length)return null;
  const q=new THREE.InstancedBufferGeometry(),take=(a,k)=>{const o=new Float32Array(keep.length*k);keep.forEach((v,i)=>{for(let j=0;j<k;j++)o[i*k+j]=a.array[v*k+j];});return new THREE.BufferAttribute(o,k);};
  for(const[k,z]of[['position',3],['color',3],['normal',3],['aMat',1]])q.setAttribute(k,take(g.attributes[k],z));
  const P=q.attributes.position,L=new Float32Array(keep.length);for(let i=0;i<L.length;i++)L[i]=len(P.getX(i),P.getY(i),P.getZ(i));q.setAttribute('aLen',new THREE.BufferAttribute(L,1));
  // tallest layer first, so hidden ones behind it are skipped
  q.instanceCount=SHELLS;return q;}
function furMat(uRim,bend,kind){const m=new THREE.MeshLambertMaterial({vertexColors:true}),uC=m.userData.uC={value:SHELLS};
  m.onBeforeCompile=s=>{s.uniforms.uRim=uRim;s.uniforms.uNB=noiseBlock;s.uniforms.uC=uC;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aMat,aLen;uniform float uC;varying float vM,vS;varying vec3 vO;').replace('#include <begin_vertex>','vM=aMat;vO=position;float aS=1.-float(gl_InstanceID)/uC;vS=aS;\n#include <begin_vertex>')
      .replace('#include <project_vertex>','float near_=smoothstep(15.,8.,length((modelViewMatrix*vec4(transformed,1.)).xyz));transformed+=(objectNormal+vec3(0.,-.5,0.)*aS*step(aMat,.5))*aLen*aS*near_;\n#include <project_vertex>');
    if(bend)soften(s,bend,kind);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      uniform float uRim;varying float vM,vS;varying vec3 vO;
      ${N3}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      float strand;if(vM<.5)strand=n3(vO*vec3(230.,120.,230.))*.72+n3(vO*vec3(40.,16.,36.))*.28;else strand=n3(vO*170.+1.2*n3(vO*30.))*.72+n3(vO*24.)*.28;
      if(strand<.36+vS*.34)discard;
      diffuseColor.rgb*=(.62+.55*vS)*(.75+.5*strand);`)
    .replace('#include <opaque_fragment>',`float rim=pow(max(1.-abs(dot(normalize(vViewPosition),normal)),0.),2.2)*(.5+vS);
      ${RIM}
      #include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'fur'+(bend?kind:'');return m;}
// knees and elbows bend in one smooth curve; the tail curls along its whole length
const JOINT={arm:'.21,.1',leg:'.2,.09',barm:'.24,.13',bleg:'.25,.12'};
function soften(s,bend,kind){const rot='mat3 bendM(vec3 p,vec2 b){'+(kind==='tail'
    ?'float k=clamp(length(p)/1.15,0.,1.);vec2 a=b*k*k;float c=cos(a.x),n=sin(a.x),d=cos(a.y),e=sin(a.y);return mat3(d,0.,-e,0.,1.,0.,e,0.,d)*mat3(1.,0.,0.,0.,c,n,0.,-n,c);}'
    :'vec2 J=vec2('+JOINT[kind]+');float a=b.x*smoothstep(-J.y,J.y,-p.y-J.x),c=cos(a),n=sin(a);return mat3(1.,0.,0.,0.,c,n,0.,-n,c);}'),J=kind==='tail'?'0.':JOINT[kind].split(',')[0];
  s.uniforms.uB=bend;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec2 uB;\n'+rot)
  .replace('#include <beginnormal_vertex>','mat3 bM=bendM(position,uB);vec3 objectNormal=bM*normal;')
  .replace('#include <begin_vertex>','vec3 transformed=bM*(position+vec3(0.,'+J+',0.))-vec3(0.,'+J+',0.);');}
// the same bend for the shadow they throw
function bendShadow(bend,kind){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.onBeforeCompile=s=>{soften(s,bend,kind);s.vertexShader=s.vertexShader.replace('vec3 transformed=bM*','vec3 transformed=bendM(position,uB)*').replace('mat3 bM=bendM(position,uB);vec3 objectNormal=bM*normal;','#include <beginnormal_vertex>');};m.customProgramCacheKey=()=>'bs'+kind;return m;}
let SCALE=8000;
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
// Triangles arrive loose. Corners that meet gently share a normal and colour (soft fur, cloth); sharp ones stay crisp (gear).
function partGeo([n,ix,p,c,mt]){const I=new Uint16Array(bytes(ix).buffer),q0=new Int16Array(bytes(p).buffer),q=new Int16Array(n*9),mat=bytes(mt);for(let i=0;i<n*3;i++)for(let j=0;j<3;j++)q[i*3+j]=q0[I[i]*3+j];
  const P=new Float32Array(q.length),src=bytes(c),C=new Float32Array(n*9),M=new Float32Array(n*9),A=new Float32Array(n*3),F=new Float32Array(n*3),at=new Map(),k=new THREE.Color();
  for(let i=0;i<q.length;i++)P[i]=q[i]/SCALE;
  const e=(a,b,j)=>P[b*3+j]-P[a*3+j];
  for(let i=0;i<n;i++){const v=i*3,a=[e(v,v+1,0),e(v,v+1,1),e(v,v+1,2)],b=[e(v,v+2,0),e(v,v+2,1),e(v,v+2,2)];
    F[v]=a[1]*b[2]-a[2]*b[1];F[v+1]=a[2]*b[0]-a[0]*b[2];F[v+2]=a[0]*b[1]-a[1]*b[0];
    for(let j=0;j<3;j++){const w=(v+j)*3,key=q[w]+','+q[w+1]+','+q[w+2],l=at.get(key);if(l)l.push(i);else at.set(key,[i]);}}
  const len=i=>Math.hypot(F[i*3],F[i*3+1],F[i*3+2])||1e-9;
  for(let i=0;i<n;i++){const L=len(i),r=src[i*3],g=src[i*3+1],b=src[i*3+2];
    for(let j=0;j<3;j++){const v=i*3+j,w=v*3;let x=0,y=0,z=0,R=0,G=0,B=0,m=0;
      for(const o of at.get(q[w]+','+q[w+1]+','+q[w+2])){const d=(F[i*3]*F[o*3]+F[i*3+1]*F[o*3+1]+F[i*3+2]*F[o*3+2])/(L*len(o));if(d<.55)continue;x+=F[o*3];y+=F[o*3+1];z+=F[o*3+2];
        const s=o*3;if(mat[o]===mat[i]&&(mat[i]<2||Math.abs(src[s]/(r+8)-src[s+1]/(g+8))+Math.abs(src[s+1]/(g+8)-src[s+2]/(b+8))<.3)){R+=src[s];G+=src[s+1];B+=src[s+2];m++;}}
      const l=Math.hypot(x,y,z)||1;M[w]=x/l;M[w+1]=y/l;M[w+2]=z/l;if(!m){R=r;G=g;B=b;m=1;}k.setRGB(R/m/255,G/m/255,B/m/255,THREE.SRGBColorSpace);C[w]=k.r;C[w+1]=k.g;C[w+2]=k.b;A[v]=mat[i];}}
  const g=new THREE.BufferGeometry();for(const[t,a,z]of[['position',P,3],['color',C,3],['normal',M,3],['aMat',A,1]])g.setAttribute(t,new THREE.BufferAttribute(a,z));return g;}

export function initVisuals(o){
  if(/[?&]plain\b/.test(location.search))return null;
  const {renderer,scene,camera,fox,mats,lights,solids,getPower}=o,bears=o.bears||[{...o.bear,bend:o.bend}],inside=o.place==='inside',street=o.place==='street',alley=o.place==='alley',sunny=street||alley,look=o.look||{},cast=sunny||inside;
  if(alley)Object.assign(ROOM,{cx:-84,w:214});if(o.room)Object.assign(ROOM,o.room);STREET=street;
  const U={t:{value:0},f:{value:1},rim:{value:1},mir:{value:1},fogC:{value:col(0x0b1024)},boom:{value:0},boomP:{value:new THREE.Vector3()}};
  const own=new THREE.Group();scene.add(own);
  const noRefl=m=>{m.layers.set(1);return m;};camera.layers.enable(1);
  const add=(g,m,x,y,z,p=own)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);p.add(q);return q;};
  const quads=new THREE.PlaneGeometry(1,1),soft=softTex();

  /* ---- surfaces already in the level ---- */
  const wt=wallTex(),lt=laneTex(),ct=crateTex(),bt=barrelTex(),dt_=doorTex();
  if(look.paper)worldTex(mats.wallM,paperTex(),3,0xc9b8a8);else worldTex(mats.wallM,wt,6,0xb9c4d6);worldTex(mats.metal,lt.clone(),3,0x9aa4b0);
  mats.crateM.map=ct;mats.crateM.color.set(0xffffff);mats.crateM.needsUpdate=true;mats.crateTop.color.set(0x7c8b66);
  if(street)scene.traverse(m=>{const q=m.isMesh&&m.material;if(q&&q.userData.shine){shine(q,q.userData.shine);q.userData.shine=0;}});
  const floorOld=[];
  scene.traverse(m=>{if(!m.isMesh&&!m.isLineSegments)return;if(m.isLineSegments){floorOld.push(m);return;}
    const c=m.material.color&&m.material.isMeshLambertMaterial&&m.material.emissiveIntensity===1?m.material.color.getHex():-1;
    if(alley&&c===0x3b4a3a&&m.geometry.type==='CylinderGeometry'){m.geometry=new THREE.LatheGeometry([[0,-.55],[.41,-.55],[.44,-.52],[.44,-.2],[.465,-.18],[.44,-.16],[.44,.16],[.465,.18],[.44,.2],[.44,.5],[.45,.53],[.42,.55],[.40,.51],[0,.51]].map(a=>new THREE.Vector2(...a)),26);const y=m.geometry.attributes.position,u=m.geometry.attributes.uv;for(let i=0;i<y.count;i++)u.setY(i,y.getY(i)/1.1+.5);}
    if(alley&&m.geometry.type==='CylinderGeometry'&&m.geometry.parameters.height===.1&&m.geometry.parameters.radiusTop===.47)m.scale.set(.985,.45,.985);
    if(c===0x23212e)worldTex(m.material,lt,3,0xaab4c4);
    else if(c===0x22252d&&(m.scale.y>1||m.userData.merged))worldTex(m.material,lt,1.5,0x59616e);
    else if(c===0x2b2f38)worldTex(m.material,lt,2,0xa9b2bd);
    else if(c===0x3b4a3a){m.material.map=bt;m.material.color.set(0xffffff);m.material.needsUpdate=true;}
    else if(c===0x464c58){m.material.map=dt_;m.material.color.set(0xffffff);m.material.needsUpdate=true;}
    else if(c===0xd8b400)worldTex(m.material,hazTex(),1);
    else if(c===0x14111b)floorOld.push(m);
    if(m.geometry.type==='CircleGeometry'&&m.material.opacity<.3)floorOld.push(m); // flat puddle discs
    if(m.position.y<.08&&m.parent===scene&&!m.userData.merged)noRefl(m);});
  for(const b of bears)b.root.traverse(m=>{if(m.isMesh&&m.material.transparent)noRefl(m);});

  /* ---- wet ground: baked light map + mirrored scene + ripples ---- */
  const CW=alley||ROOM.w>200?4096:ROOM.w>120?3072:sunny?2048:1024,X=v=>(v-ROOM.cx+ROOM.w/2)/ROOM.w*CW,Z=v=>(v+ROOM.d/2)/ROOM.d*544;
  const glowMap=canvas(CW,544,(x,w,h)=>{x.fillStyle='#1d2230';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';
    const pool=(px,pz,r,c,a)=>{const g=x.createRadialGradient(X(px),Z(pz),0,X(px),Z(pz),r*CW/ROOM.w);g.addColorStop(0,'rgba('+c+','+a+')');g.addColorStop(.5,'rgba('+c+','+a*.3+')');g.addColorStop(1,'rgba('+c+',0)');x.fillStyle=g;x.fillRect(0,0,w,h);};
    if(o.pools)for(const p of o.pools)pool(...p);else{pool(-5,-8,10,'255,47,168',.5);pool(12,7,9,'25,224,255',.42);pool(-11,-10,5,'255,190,70',.6);pool(19,0,6,'60,190,255',.55);pool(-18,3,9,'80,120,220',.28);pool(3,-10,6,'60,255,170',.25);pool(-11,8,6,'255,160,50',.3);pool(0,3,8,'90,100,200',.16);if(alley){for(const[x,k]of[[-168.4,.9],[-153.2,.8],[-24.5,.95],[-37,.8],[-57,.8],[-73.5,.5],[-139.5,.8],[-124,.7],[-109,.7],[-89.5,.8]])pool(x,2.6,6,'255,170,90',k);for(const x of[-30,-47,-65,-98,-131,-161])pool(x,3,7,'70,90,200',.3);}}
    x.globalCompositeOperation='source-over';x.shadowColor='rgba(0,0,8,.95)';x.shadowBlur=16;x.fillStyle='rgba(0,0,6,.8)';for(const s of solids)x.fillRect(X(s.x0),Z(s.z0),X(s.x1)-X(s.x0),Z(s.z1)-Z(s.z0));
    x.shadowBlur=26;if(!street){x.fillRect(0,-20,w,24+Z(-12));x.fillRect(0,Z(12),w,40);if(!alley&&ROOM.w<120)x.fillRect(X(-20.2)-60,0,60,h);}});
  const refl=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}),vcam=new THREE.PerspectiveCamera(),texM=new THREE.Matrix4();
  const floor=noRefl(add(new THREE.PlaneGeometry(ROOM.w,ROOM.d,Math.ceil(ROOM.w/8),Math.ceil(ROOM.d/8))/* tiles: as two huge triangles it flashed over the picture when the camera stood on its edge */.rotateX(-Math.PI/2),new THREE.ShaderMaterial({
    uniforms:{tR:{value:refl.texture},tG:{value:glowMap},uM:{value:texM},uT:U.t,uF:U.f,uFog:U.fogC,uOn:{value:1},uB:U.boom,uBP:U.boomP,uRn:{value:inside?0:1},uK:{value:alley?4:look.floor||0},tC:{value:null},tN:{value:null},uSh:{value:null},uShM:{value:lights.sun.shadow.matrix},uShK:{value:0}},
    vertexShader:'uniform mat4 uM,uShM;varying vec3 vS;varying vec4 vR;varying vec3 vP;varying vec2 vUv;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vR=uM*w;vS=(uShM*w).xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'#include <packing>\n'+NOISE+`uniform sampler2D uSh;uniform float uShK;varying vec3 vS;
    float sh1(vec2 u){return step(unpackRGBAToDepth(texture2D(uSh,u)),vS.z-.0015);}
    float shade(){if(uShK<=0.)return 0.;vec2 e=smoothstep(.5,.42,abs(vS.xy-.5));float k=e.x*e.y;if(k<=0.)return 0.;vec2 q=vS.xy*1024.,f=fract(q),o=(floor(q)+.5)/1024.;float s=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 d=vec2(float(i),float(j)),w=mix(mix(.5*f*f,.5*(1.-f)*(1.-f),step(d,vec2(-.5))),.75-(f-.5)*(f-.5),step(abs(d),vec2(.5)));s+=w.x*w.y*sh1(o+d/1024.);}return s*k*uShK;}
    uniform sampler2D tR,tG,tC,tN;uniform float uT,uF,uOn,uB,uRn,uK;uniform vec3 uFog,uBP;varying vec4 vR;varying vec3 vP;varying vec2 vUv;
    vec2 drop(vec2 p){vec2 id=floor(p),f=fract(p)-.5;float r=h21(id),t=fract(uT*.9+r*7.);f-=(vec2(h21(id+3.),h21(id+9.))-.5)*.5;float d=length(f),w=sin((d-t*.45)*60.)*smoothstep(.07,0.,abs(d-t*.45))*(1.-t);return f/(d+.001)*w;}
    void main(){vec2 p=vP.xz;vec2 cell=abs(fract(p/2.)-.5)*2.;float seam=smoothstep(.965,.99,max(cell.x,cell.y));
      float n=fbm(p*.42),fine=fbm(p*5.);float wet=smoothstep(.4,.56,n+(fine-.5)*.08);
      float tile=h21(floor(p/2.));vec3 alb=vec3(.21,.215,.225)*(.72+.35*tile)*(.65+.7*fine)*(1.-seam*.65);
      float still=1.;
      if(uK>.5&&uK<1.5){vec2 q=p*.9;vec2 a=abs(fract(vec2(q.x+q.y,q.x-q.y)*.5)-.5);float dm=smoothstep(.02,.05,abs(max(a.x,a.y)-.32)),dot_=smoothstep(.1,.07,length(a));alb=mix(vec3(.30,.17,.12),vec3(.17,.065,.075),dm);alb=mix(alb,vec3(.36,.22,.14),dot_);alb*=.75+.5*vn(p*38.);wet=0.;still=0.;} // carpet
      vec2 bump=vec2(0.);
      if(uK>3.5){ // the alley: old stone setts, a gutter down the middle, water lying in the low spots
        vec2 q=p/4.;alb=pow(texture2D(tC,q).rgb,vec3(2.2))*(.55+.75*n)*1.5;vec3 nn=texture2D(tN,q).xyz*2.-1.;wet=smoothstep(.47,.60,n+(fine-.5)*.10+.10*smoothstep(.9,.0,abs(p.y-(p.x<-20.6?3.:.6))));bump=nn.xy*(1.-wet);alb*=1.+dot(nn.xy,vec2(.35,-.5));
        bool ln_=p.x<-20.6;float gy=ln_?3.:.6;float g=smoothstep(.17,.13,abs(p.y-gy));alb=mix(alb,vec3(.03),g*.8);if(ln_){float w_=smoothstep(1.7,2.5,abs(p.y-3.)+.35*(vn(p*1.4)-.5));alb=mix(alb,vec3(.03,.055,.025)*(.6+fine),w_*.62);wet=max(wet,smoothstep(.5,.72,vn(p*vec2(.33,.6)+20.))*.95);float gr=step(abs(fract(p.x/7.3)-.5),.045)*smoothstep(.27,.25,abs(p.y-3.));alb=mix(alb,vec3(.075)*step(.42,fract(p.x*11.)),gr);bump*=1.-gr;}vec2 mh=ln_?vec2(mod(p.x,23.)-11.5,p.y-1.75):p-vec2(-4.6,2.2);float r=length(mh);float ring=smoothstep(.62,.60,r);vec2 gm=abs(fract(mh*5.)-.5);alb=mix(alb,vec3(.07,.065,.06)*(1.+1.6*step(.28,max(gm.x,gm.y)))*(1.-.6*smoothstep(.03,.0,abs(r-.52))),ring);bump*=1.-ring;wet=mix(wet,.25,ring);}
      else if(uK>2.5){ // a wet street: asphalt, lane dashes, crossings, paved sidewalks
        float road=1.-smoothstep(5.,5.06,abs(p.y)),kerb=smoothstep(.16,.1,abs(abs(p.y)-5.1));vec3 asp=vec3(.105,.11,.125)*(.6+.8*fine)*(.8+.4*vn(p*.8));
        float dash=(1.-smoothstep(.07,.1,abs(p.y)))*step(.5,fract(p.x/4.)),zeb=step(abs(p.y),4.4)*step(.5,fract(p.y/1.1))*max(step(abs(p.x+19.),1.5),step(abs(p.x-15.),1.5));
        asp=mix(asp,vec3(.42,.36,.2),dash*.7*step(.35,fine));asp=mix(asp,vec3(.42),zeb*.6*step(.38,fine));
        alb=mix(alb*1.05,asp,road);alb=mix(alb,vec3(.3),kerb*.7);wet=mix(wet*.6,max(wet,.35),road);}
      else if(uK>1.5){vec2 c4=abs(fract(p/4.)-.5)*2.;float ln=smoothstep(.988,.994,max(c4.x,c4.y)),vein=smoothstep(.035,.0,abs(fbm(p*.55+fbm(p*1.3)*1.6)-.5));alb=vec3(.05,.055,.07)+vein*vec3(.022,.025,.03);alb=mix(alb,vec3(.32,.22,.09),ln);wet=.34;still=.05;} // polished black stone, brass lines
      vec3 g=texture2D(tG,vUv).rgb;vec3 lit=alb*(g*3.4*(.12+.88*uF)+vec3(.055,.075,.12));lit*=mix(1.,.5,wet);float sd=shade();lit*=1.-.7*sd;if(uShK>0.)lit+=(alb+.03)*vec3(.40,.52,1.)*.5*(1.-sd)*(1.-.45*wet);
      float bd=length(vP-uBP);lit+=alb*vec3(1.,.5,.15)*uB*8./(1.+bd*bd*.5);
      vec3 V=normalize(cameraPosition-vP);float fr=mix(.10,1.,pow(max(1.-max(V.y,0.),0.),3.));
      vec2 rip=(drop(p*1.6)+drop(p*1.1+5.3))*.5*wet*uRn+(vec2(fbm(p*2.+uT*.25),fbm(p*2.+9.-uT*.2))-.5)*mix(.13,.04,wet)*still+bump*.55;
      vec3 R=texture2D(tR,vR.xy/vR.w+rip*.055).rgb;
      vec3 c=lit+R*(1.-.45*sd)*uOn*fr*(uK>.5&&uK<1.5?.05:mix(uK>3.5?.75:.30,1.25,wet))+vec3(.35,.5,.6)*length(drop(p*1.6))*wet*.045*uRn;
      float d=length(cameraPosition-vP);c=mix(c,uFog,smoothstep(24.,62.,d)*.8);gl_FragColor=vec4(c,1.);}`}),ROOM.cx,.012,0));
  floor.renderOrder=-1;
  if(alley){const t=new THREE.TextureLoader(),q=n=>{const m=t.load(new URL('./assets/tex/'+n+'.jpg',import.meta.url).href);m.wrapS=m.wrapT=THREE.RepeatWrapping;m.anisotropy=8;return m;};floor.material.uniforms.tC.value=q('cobble');floor.material.uniforms.tN.value=q('cobble_n');}

  if(!inside){
  /* ---- night sky and skyline ---- */
  const sky=add(new THREE.SphereGeometry(95,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uT:U.t},vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:NOISE+'uniform float uT;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(vec3(.13,.07,.24),vec3(.008,.012,.045),smoothstep(0.,.55,h));c+=vec3(.42,.06,.30)*exp(-h*7.)*(.6+.4*d.x)+vec3(.02,.22,.36)*exp(-h*9.)*(.6-.4*d.x);c+=vec3(.05,.05,.1)*fbm(d.xz/(h+.25)*2.+uT*.01);gl_FragColor=vec4(c,1.);}'}),0,0,0);sky.renderOrder=-2;if(alley){sky.frustumCulled=false;sky.onBeforeRender=(_,__,c)=>{sky.matrixWorld.elements[12]=c.matrixWorld.elements[12];};} // the lane is longer than the sky is wide
  const towers=[];if(street)for(let i=0,L=ROOM.w-140;i<54+L*.4;i++)towers.push(i<10?[(i%2?-1:1)*rr(78,92)-(i%2?L:0),rr(-30,30),rr(18,34)]:[rr(-76-L,76),(i%2?-1:1)*rr(26,44),rr(16,34)]);else for(let i=0;i<46;i++){const e=i<26,far=i%2;towers.push(e?[rr(26,34)+far*14,rr(-46,46),rr(14,30)+far*9]:[rr(-34,26),(rnd()<.5?-1:1)*(rr(18,25)+far*12),rr(12,24)+far*8]);}
  const city=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),new THREE.ShaderMaterial({uniforms:{uT:U.t,uM:U.mir},
    vertexShader:'varying vec3 vP,vN;varying float vS;void main(){vec4 w=instanceMatrix*vec4(position,1.);vP=w.xyz;vN=normal;vS=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.71);gl_Position=projectionMatrix*modelViewMatrix*w;}',
    fragmentShader:NOISE+`uniform float uT,uM;varying vec3 vP,vN;varying float vS;void main(){vec2 p=vec2(abs(vN.x)>.5?vP.z:vP.x,vP.y);vec2 q=p*vec2(1.5,1.15),id=floor(q),f=fract(q);
      float r=h21(id+floor(vS*90.));float on=step(.62,r)*step(.18,f.x)*step(f.x,.82)*step(.25,f.y)*step(f.y,.75)*step(abs(vN.y),.5);
      vec3 w=r>.93?vec3(1.,.25,.7):r>.86?vec3(.15,.85,1.):r>.74?vec3(1.,.66,.3):vec3(.35,.5,.9);
      vec3 c=vec3(.018,.024,.06)+w*on*(.35+.65*fract(r*17.))*uM;float d=length(cameraPosition-vP);c=mix(c,vec3(.12,.07,.22),clamp((d-22.)/70.,0.,.75)*(1.-smoothstep(6.,34.,vP.y)*.5));gl_FragColor=vec4(c,1.);}`}),towers.length);
  {const m=new THREE.Matrix4();towers.forEach(([x,z,h],i)=>{m.compose(new THREE.Vector3(x,0,z),new THREE.Quaternion(),new THREE.Vector3(rr(5,8),h,rr(5,9)));city.setMatrixAt(i,m);});city.frustumCulled=false;own.add(city);}

  }
  /* ---- holograms (outside they run on city power, so they stay lit when the breaker is cut) ---- */
  function holo(t,c,w,h,x,y,z,ry,k=1){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{tA:{value:t},uC:{value:col(c)},uT:U.t,uK:{value:k},uW:{value:c===BLUE?.2:1},uO:{value:rr(0,9)},uF:inside?U.f:{value:1}},vertexShader:V_UV,
    fragmentShader:NOISE+`uniform sampler2D tA;uniform vec3 uC;uniform float uT,uK,uO,uF,uW;varying vec2 vUv;void main(){vec2 u=vUv;float b=floor(u.y*26.);float gl=step(.965,h21(vec2(b,floor(uT*7.+uO))));u.x+=gl*(h21(vec2(b,floor(uT*18.)))-.5)*.09;
      float a=texture2D(tA,u).a,a2=texture2D(tA,u+vec2(.006,0.)).a;float s=.72+.28*sin(vUv.y*330.-uT*5.);float roll=smoothstep(.08,0.,abs(fract(vUv.y+uT*.13+uO)-.5));float fl=.9+.1*sin(uT*31.+uO*4.)*step(.6,vn(vec2(uT*2.,uO)));
      vec3 c=uC*(a*1.75+roll*.22+.07)*s*fl+(vec3(1.)*a*.18+vec3(.6,.05,.4)*max(a2-a,0.))*uW;gl_FragColor=vec4(c*uK*(.05+.95*uF),clamp(.42+a*.5,0.,.95));}`});
    const q=add(quads,m,x,y,z);q.scale.set(w,h,1);q.rotation.y=ry;return q;}
  if(o.holos)for(const[k,...a]of o.holos)holo(ads[k](),...a);else{
  holo(ads.den(),PINK,2.7,3.6,4.2,7.6,-11.3,0);holo(ads.bear(),AMBER,4.6,3.4,-19.7,7.6,9,Math.PI/2,.85);}

  /* ---- wall dressing: pipes, vents, cables, lamps ---- */
  const steel=new THREE.MeshLambertMaterial({color:0x68737f}),darkS=new THREE.MeshLambertMaterial({color:0x2a3038}),copper=new THREE.MeshLambertMaterial({color:0xa8481c});
  const lampG=new THREE.ConeGeometry(1.7,5,18,1,true),bulbs=[];
  const beamM=(c,k)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uC:{value:col(c)},uF:U.f,uK:{value:k}},vertexShader:'varying vec2 vUv;varying float vE;void main(){vUv=uv;vec4 m=modelViewMatrix*vec4(position,1.);vE=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform vec3 uC;uniform float uF,uK;varying vec2 vUv;varying float vE;void main(){gl_FragColor=vec4(uC*pow(max(vUv.y,0.),1.8)*smoothstep(0.,.8,vE)*uK*uF,1.);}'});
  const cable=(a,b,sag,m,r=.04)=>add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a),new THREE.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2-sag*2,(a[2]+b[2])/2),new THREE.Vector3(...b)),14,r,5),m,0,0,0);
  if(street){}else if(!inside){
  const bxs=[],put=(m,w,h,d,x,y,z)=>bxs.push([m,w,h,d,x,y,z]);
  for(const x of[-18.4,-13.8,-5.2,10.9,16.4]){put(steel,.16,8,.16,x,4,-11.86);put(darkS,.3,.12,.24,x,2.2,-11.86);put(darkS,.3,.12,.24,x,6.2,-11.86);}
  for(const[x,y]of[[-16.4,2.6],[13.6,2.4],[-7.4,3.2]]){put(steel,1.5,1.1,.5,x,y,-11.75);for(let i=0;i<5;i++)put(darkS,1.2,.07,.06,x,y-.36+i*.18,-11.48);}
  for(let i=0;i<6;i++){const x=-17.5+i*7;put(steel,.18,8,.2,x,4,11.86);put(darkS,3.6,2.6,.12,x+3.5,1.7,11.92);for(let j=0;j<8;j++)put(steel,3.4,.05,.06,x+3.5,.6+j*.3,11.84);}
  for(const z of[-9,-4,6.5]){put(steel,.2,8,.18,-20.1,4,z);put(steel,.5,1.1,1.5,-20,3,z+2);}
  for(const z of[-8.8,-4.2,4.2,8.8]){put(steel,.2,8,.2,19.72,4,z);put(darkS,.14,1.4,1.7,19.74,1.6,z+(z<0?1.3:-1.3));}
  for(const m of[steel,darkS]){const L=bxs.filter(b=>b[0]===m),q=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),m,L.length),M=new THREE.Matrix4();L.forEach(([,w,h,d,x,y,z],i)=>{M.makeScale(w,h,d).setPosition(x,y,z);q.setMatrixAt(i,M);});q.frustumCulled=false;own.add(q);}
  for(let i=0;i<6;i++)cable([-16+i*6.4,8,-12],[-13+i*6.3,8,12],rr(.1,.45),i%2?copper:darkS,rr(.03,.06));
  for(const[a,b]of[[-19,-13.8],[-8.6,-2.2],[8,13]])cable([a,5.6,-11.7],[b,5.1,-11.7],.6,copper,.045);
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-10.3,1.2,-11.6],[-9.8,.1,-11],[-7,.05,-10.6],[-4.5,.05,-9.6],[-2.5,.06,-10.6],[-2,.8,-11.2]].map(p=>new THREE.Vector3(...p))),40,.06,6),copper,0,0,0);

  for(const[x,z,c]of[[-16.4,-9.8,0x9fd0ff],[-11,-10.6,0xffc860],[-17.4,9.6,0x7fe4ff],[18.6,-1.9,0xffa850],[18.6,1.9,0xffa850]]){noRefl(add(lampG,beamM(c,.33),x,3.1,z));const b=add(new THREE.SphereGeometry(.13,8,6),new THREE.MeshBasicMaterial({color:c}),x,5.6,z);b.userData.c=col(c).multiplyScalar(2.4);bulbs.push(b);
    const wall=Math.abs(z)>9;add(new THREE.BoxGeometry(wall?.08:1.2,.08,wall?1.8:.08),darkS,wall?x:19.2,5.75,wall?z+Math.sign(z)*.8:z);}
  }else{ // a low concrete ceiling with ducts, beams and hanging lamps
    const rf=add(new THREE.BoxGeometry(41,.3,25),new THREE.MeshLambertMaterial({color:0x4a525e}),0,8.1,0);worldTex(rf.material,lt.clone(),3,0x5a6472);
    const L=[];for(let i=0;i<7;i++)L.push([steel,.34,.5,24,-18+i*6,7.75,0]);for(const z of[-6.5,7.4])L.push([darkS,40,.7,1,0,7.3,z]);if(!look.glass&&!look.paper)for(const z of[-11.7,11.7])for(let i=0;i<9;i++){const x=-18+i*4.6;if(!(o.clear||[]).some(([s,a,b])=>s*z>0&&x>a&&x<b))L.push([steel,.3,8,.4,x,4,z]);}for(let i=0;i<10;i++)L.push([steel,.06,1.6,.06,-13+(i>>1)*7,7,i%2?3.6:-3.6]);
    for(const m of[steel,darkS]){const Q=L.filter(b=>b[0]===m),q=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),m,Q.length),M=new THREE.Matrix4();Q.forEach(([,w,h,d,x,y,z],i)=>{M.makeScale(w,h,d).setPosition(x,y,z);q.setMatrixAt(i,M);});q.frustumCulled=false;own.add(q);}
    for(let i=0;i<10;i++){const x=-13+(i>>1)*7,z=i%2?3.6:-3.6,c=look.paper?0xffb873:look.glass?0xbfd4ff:i%4<2?0x9fd8ff:0xffc27a,b=add(new THREE.BoxGeometry(1.7,.1,.34),new THREE.MeshBasicMaterial({color:c}),x,6.2,z);b.userData.c=col(c).multiplyScalar(2);bulbs.push(b);const k=noRefl(add(lampG,beamM(c,look.glass?.05:look.paper?.12:.2),x,3.6,z));k.scale.set(1.25,1,1);}
    if(!look.paper&&!look.glass)for(let i=0;i<7;i++)cable([-19+i*6,7.5,-11.8],[-16+i*6,7.5,11.8],rr(.1,.4),i%2?copper:darkS,rr(.03,.07));}
  const AL=alley?dressAlley({scene,own,renderer,U,bulbs,wireBear,noRefl,camera,soft}):null;
  // drifting haze
  const haze=[];for(const[x,z,c,s]of street?o.haze||[]:[[-16,-7,0x3b56ff,9],[-3,-9,PINK,10],[5,2,0x2a66c8,11],[13,9,CYAN,8],[17,-7,0x5a4cff,9],[-10,9,0x3060ff,9],...(alley?[[-31,3,0x3048c0,2.4],[-43,3,0x5a3ca0,2.4],[-63,3,0x3048c0,2.4],[-88,3,0x5a3ca0,2.4],[-108,3,0x3048c0,2.4],[-134,3,0x3048c0,2.4],[-160,3,0x5a3ca0,2.4]]:[])]){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:c,transparent:true,opacity:.085,depthWrite:false,blending:THREE.AdditiveBlending}));m.scale.set(s*1.6,s*.6,1);m.position.set(x,s<3?.8:1.6,z);m.userData.x=x;own.add(noRefl(m));haze.push(m);}

  /* ---- rain ---- */
  const RN=700,rp=new Float32Array(RN*6),rk=new Float32Array(RN*4);for(let i=0;i<RN;i++){const x=rr(-24,24),z=rr(-13,13),k=rnd(),s=rr(.8,1.25);for(let j=0;j<2;j++){rp.set([x,j,z],i*6+j*3);rk.set([k,s],i*4+j*2);}}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rp,3));rg.setAttribute('aK',new THREE.BufferAttribute(rk,2));
  const rain=new THREE.LineSegments(rg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:U.t,uW:{value:sunny?1:0},uX:{value:alley?19.6:1e6}},vertexShader:'attribute vec2 aK;uniform float uT,uW,uX;varying float vA;void main(){float y=fract(aK.x-uT*1.5*aK.y);vec3 p=position;if(uW>.5)p.x=mod(p.x-cameraPosition.x+24.,48.)+cameraPosition.x-24.;float e=p.y;p.y=y*13.+e*.55;p.x+=p.y*.07;vec4 m=viewMatrix*vec4(p,1.);vA=(.12+.3*e)*smoothstep(1.,4.,-m.z)*smoothstep(34.,10.,-m.z)*step(p.x,uX);gl_Position=projectionMatrix*m;}',fragmentShader:'varying float vA;void main(){gl_FragColor=vec4(vec3(.5,.7,.95)*vA,1.);}'}));
  rain.frustumCulled=false;if(!inside)own.add(noRefl(rain));

  /* ---- characters: sculpted models hang on the game's own moving parts ---- */
  const cm=charMat(U.rim),geos={};let parts_;
  // the bodies made in code (models.js, large): only fetched if a real model won't load. Until one or the other is there, the game's own simple shapes stand in
  const spare=()=>parts_||=import('./models.js').then(m=>{SCALE=m.SCALE;for(const k in m.PARTS)geos[k]=m.PARTS[k].map(p=>p&&partGeo(p));}),basic=(g,keep=()=>false)=>g.children.filter(c=>(c.isMesh||c===fox.tailInner)&&!keep(c)),off=L=>{for(const c of L)c.visible=false;};
  const glowF=new THREE.MeshBasicMaterial({color:col(CYAN).multiplyScalar(1.15)}),glowB=new THREE.MeshBasicMaterial({color:col(0xff4030).multiplyScalar(2)});
  // hair length, by part: short on faces and hands, long on ruffs and the tail
  const cut=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a))),HAIR={head:(x,y,z)=>.026-.02*cut(z,-.02,.16)*(1-.5*cut(-y,.0,.06)),body:()=>.024,armL:()=>.016,armR:()=>.016,tail:(x,y,z)=>.018+.03*cut(-z,.1,.45),bhead:(x,y,z)=>.034-.016*cut(z,.12,.36),bbody:()=>.034,barmL:()=>.03,barmR:()=>.03,blegL:()=>.03,blegR:()=>.03},furs=[];
  const hang=(g,name,glow,bd=o.bend,far=15)=>{const[a,b]=geos[name],B=bd&&bd[name],kind=name.replace(/[LR]$/,'');if(a){const w=new THREE.Mesh(a,B?charMat(U.rim,B,kind):cm);if(B&&street)w.customDepthMaterial=bendShadow(B,kind);g.add(w);
      const f=HAIR[name]&&furGeo(a,HAIR[name]);if(f){f.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1.4);const q=noRefl(new THREE.Mesh(f,furMat(U.rim,B,kind)));q.userData.far=far;g.add(q);furs.push(q);}}if(b)g.add(new THREE.Mesh(b,glow));};
  const FK=['body','head','armL','armR','legL','legR','tail'],foxOld=FK.flatMap(k=>basic(fox[k]));
  // his eyes: painted iris, and he blinks
  let eyeT=null;const foxSpare=()=>spare().then(()=>{off(foxOld);for(const k of FK)hang(fox[k],k,glowF);
  eyeT=canvas(512,256,(x)=>{for(const k of[0,1]){x.save();x.translate(k*256,0);x.beginPath();x.rect(0,0,256,256);x.clip();let g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#8d8a86');g.addColorStop(.4,'#f4efe4');g.addColorStop(1,'#cfc8ba');x.fillStyle=g;x.fillRect(0,0,256,256);
      g=x.createRadialGradient(128,150,8,128,128,74);g.addColorStop(0,'#b8ffe9');g.addColorStop(.4,'#2fc7b4');g.addColorStop(.8,'#0e6f77');g.addColorStop(1,'#04262e');x.fillStyle=g;x.beginPath();x.arc(128,128,74,0,7);x.fill();
      x.strokeStyle='rgba(215,255,245,.45)';x.lineWidth=2.5;for(let i=0;i<34;i++){const a=i*.1848;x.beginPath();x.moveTo(128+Math.cos(a)*32,128+Math.sin(a)*32);x.lineTo(128+Math.cos(a)*(56+i%3*5),128+Math.sin(a)*(56+i%3*5));x.stroke();}
      x.fillStyle='#04080a';x.beginPath();x.ellipse(128,128,25,38,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(152,100,14,0,7);x.arc(104,158,6,0,7);x.fill();
      g=x.createLinearGradient(0,30,0,110);g.addColorStop(0,'rgba(20,8,4,.85)');g.addColorStop(1,'rgba(20,8,4,0)');x.fillStyle=g;x.fillRect(0,0,256,120);
      if(k){x.fillStyle='#8f3c12';x.fillRect(0,0,256,256);x.strokeStyle='#1c0b05';x.lineWidth=14;x.beginPath();x.moveTo(20,140);x.quadraticCurveTo(128,196,236,140);x.stroke();}x.restore();}});
  eyeT.repeat.set(.5,1);
  for(const m of[-1,1]){const g=new THREE.SphereGeometry(1,20,14),P=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<P.count;i++)uv.setXY(i,P.getX(i)*.62+.5-m*-.06,P.getY(i)*.55+.5);
    const e=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:eyeT,emissive:0xffffff,emissiveMap:eyeT,emissiveIntensity:.32}));e.position.set(m*.115,.115,.227);e.scale.set(.073,.063,.046);fox.head.add(e);}if(cast)for(const k of FK)fox[k].traverse(m=>{if(m.isMesh&&m.visible&&!furs.includes(m))m.castShadow=m.receiveShadow=true;});}).catch(e=>console.warn('spare fox:',e));
  // the real 3D Fox takes over as soon as he has loaded; if he can't, the simpler one stays
  if(o.crowd)o.crowd(renderer,street);
  let hero=null,ready=null;if(o.motion)ready=makeActor(o.hero||'fox',{renderer,rim:U.rim,parts:fox,M:o.motion,...(o.hero?{hang:.93}:{head:1.14})}).then(a=>{if(o.onHero)o.onHero(a);off(foxOld);
    const top=new THREE.Group();top.position.set(0,.11,-.03);top.scale.setScalar(.62);a.bones.head.add(top);for(const c of[...fox.head.children])if(c.visible||c.userData.keep)top.add(c); // earmuffs, if this chapter gave him some
    fox.body.parent.add(a.root);hero=a;if(cast)a.skin.castShadow=a.skin.receiveShadow=true;}).catch(e=>{console.warn('fox model:',e);return foxSpare();});else foxSpare();
  const troop=[];
  for(const bear of bears){const old=new Set();for(const k of['root','head','armL','armR','legL','legR'])for(const c of bear[k].children)old.add(c);
  const far=bears.length>1?9:15,BK=['head','armL','armR','legL','legR'],bearOld=[...basic(bear.root,m=>m.material.transparent),...basic(bear.head,m=>m.material===bear.eyeM),...basic(bear.armL),...basic(bear.armR,m=>m.material.emissiveIntensity>1),...basic(bear.legL),...basic(bear.legR)];
  const bearSpare=()=>spare().then(()=>{off(bearOld);hang(bear.root,'bbody',glowB,bear.bend,far);
  for(const k of BK)hang(bear[k],'b'+k,glowB,bear.bend,far);
  for(const m of bear.head.children)if(m.material===bear.eyeM){m.position.set(.182,.089,.385);m.scale.set(.07,.07,.032);}}).catch(e=>console.warn('spare bear:',e));
    if(!bear.motion)bearSpare();else makeActor(bear.model,{renderer,rim:U.rim,parts:bear,M:bear.motion,pre:'b',hang:.3}).then(a=>{const b=a.bones,first=bear.model==='one';
      off(bearOld);
      const top=new THREE.Group();top.position.set(0,.25,0);b.head.add(top); // hats, the chip: whatever else the game put on his head
      for(const c of[...bear.head.children]){if(c.material===bear.eyeM){if(first||!c.visible)c.visible=false;else{b.head.add(c);c.position.set(.158,.272,.352);c.scale.set(.056,.056,.024);c.rotation.set(0,.3,0);}}else if(old.has(c)&&!c.visible)continue;else if(bear.model==='guard'||c.isGroup)top.add(c);else c.visible=false;}
      if(first)for(const c of bear.root.children)if(c.isMesh&&!c.material.transparent)c.visible=false; // he has his own bow tie and medal
      if(bear.baton){if(first)bear.baton.visible=false;bear.motion.soft=false;b.handR.add(bear.baton);bear.baton.position.set(0,-.09,.2);bear.baton.rotation.set(0,0,0);}
      if(!first){const m=a.mat.clone();m.onBeforeCompile=a.mat.onBeforeCompile;if(bear.model==='guard')bear.look=listens(m);else ownSet(m);a.skin.material=a.mat=m;} // his own eyes: red or blue
      bear.root.add(a.root);troop.push(a);a.up=()=>{if(bear.root.visible)a.update();};if(cast)a.skin.castShadow=a.skin.receiveShadow=true;}).catch(e=>{console.warn('bear model:',e);return bearSpare();});}

  /* ---- real shadows: one light that follows Fox. Indoors it hangs almost straight above him, and whatever is up near the ceiling lets it through ---- */
  const sun=lights.sun,SR=15,sunD=(sunny?new THREE.Vector3(-5,13,8.5):new THREE.Vector3(-4.2,13,3.4)).normalize(),high=m=>{if(sunny)return false;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();m.updateWorldMatrix(true,false);if(m.isInstancedMesh)m.computeBoundingBox();const b=(m.isInstancedMesh?m:g).boundingBox.clone().applyMatrix4(m.matrixWorld);return b.min.y>2.6||Math.max(b.max.x-b.min.x,b.max.z-b.min.z)>7&&b.max.y>2.7||Math.max(Math.abs(b.min.z),Math.abs(b.max.z))>12.4;},sR=new THREE.Vector3(0,1,0).cross(sunD).normalize(),sU=sunD.clone().cross(sR);let shOn=false;
  if(cast){renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;const c=sun.shadow.camera;c.left=c.bottom=-SR;c.right=c.top=SR;c.near=1;c.far=70;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun.target);
    scene.traverse(m=>{if(!m.isMesh||!(m.material.isMeshLambertMaterial||m.userData.alley)||floorOld.includes(m)||furs.includes(m))return;m.receiveShadow=true;const t=m.material;m.castShadow=!high(m)&&!t.transparent&&!t.userData.far&&!(t.emissive&&t.emissive.getHex()||t.emissiveMap&&t.map);});}
  for(const m of PROPS){if(!m.envMap){m.envMap=neonEnv(renderer);if(!m.transparent)dress(m,{value:.55});m.needsUpdate=true;}}scene.traverse(m=>{if(m.isMesh&&m.userData.prop&&cast){m.receiveShadow=true;m.castShadow=!high(m)&&PROPS.includes(m.material)&&!m.material.transparent;}});
  function shadows(on){shOn=sun.castShadow=on;floor.material.uniforms.uShK.value=on?1:0;if(o.shadowM)o.shadowM.opacity=on?.17:.45;} // a faint spot stays under everyone, so a jump is still easy to judge
  function aimSun(){const f=o.follow||fox;camera.getWorldDirection(dir);dir.y=0;dir.normalize();tgt.set(f.x+dir.x*7,0,f.z+dir.z*7);
    const px=SR*2/1024,a=tgt.dot(sR),b=tgt.dot(sU);tgt.addScaledVector(sR,Math.round(a/px)*px-a).addScaledVector(sU,Math.round(b/px)*px-b); // whole steps, so edges don't crawl
    sun.target.position.copy(tgt);sun.position.copy(tgt).addScaledVector(sunD,36);sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;}

  /* ---- glow and grading ---- */
  const RT=(s=0,depth=false)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:depth});
  let main=RT(4,true);const b1=RT(),b2=RT(),c1=RT(),c2=RT();
  const fsS=new THREE.Scene(),fsC=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2));fsQ.frustumCulled=false;fsS.add(fsQ);
  const pass=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:V_FS,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false});
  const mBright=pass({t:{value:null},px:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 px;varying vec2 vUv;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(max(texture2D(t,vUv+o*px).rgb,vec3(0.)),vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.55,1.3,l),1.);}');
  const mBlur=pass({t:{value:null},d:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
  const mOut=pass({t:{value:null},a:{value:b1.texture},b:{value:c1.texture},uT:U.t,uB:{value:1},uS:{value:new THREE.Vector4(0,0,9,0)},uF:{value:0},uA:{value:1}},`uniform sampler2D t,a,b;uniform float uT,uB,uF,uA;uniform vec4 uS;varying vec2 vUv;
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 q=vUv-.5;float r=dot(q,q);vec2 o=q*r*.012,sd=(vUv-uS.xy)*vec2(uA,1.);float sl=length(sd),sw=smoothstep(.09,0.,abs(sl-uS.z))*uS.w;vec2 V=vUv-(sl>.001?sd/sl:vec2(0.))*sw*.045/vec2(uA,1.);o+=(vUv-uS.xy)*sw*.03;vec3 c=vec3(texture2D(t,V+o).r,texture2D(t,V).g,texture2D(t,V-o).b);
      c+=(texture2D(a,vUv).rgb*.55+texture2D(b,vUv).rgb*.75)*uB;c*=1.-r*.75;c+=vec3(1.,.72,.42)*uF;c=aces(c*1.25);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.1);
      c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.99,78.23)))*43758.5)-.5)*.022;gl_FragColor=vec4(c,1.);}`);
  const draw=(m,t)=>{fsQ.material=m;renderer.setRenderTarget(t);renderer.render(fsS,fsC);};

  /* ---- quality steps down by itself if the phone can't keep up ---- */
  let level=+(new URLSearchParams(location.search).get('q')||0),sz=new THREE.Vector2(),slow=0,lastT=0,n=0,w=0,h=0;const baseDPR=renderer.getPixelRatio();
  function applyLevel(){renderer.setPixelRatio(Math.min(baseDPR,[2,1.5,1.2,1][level]));renderer.setSize(innerWidth,innerHeight,false);if(level>=2&&main.samples){main.dispose();main=RT(0,true);}w=0;if(cast)shadows(level<2);}
  function size(){renderer.getDrawingBufferSize(sz);if(sz.x===w&&sz.y===h)return;w=sz.x;h=sz.y;main.setSize(w,h);const s=(t,k)=>t.setSize(Math.max(2,w/k|0),Math.max(2,h/k|0));s(b1,4);s(b2,4);s(c1,12);s(c2,12);s(refl,level?3:2);}
  if(level)applyLevel();else if(cast)shadows(true);

  const dir=new THREE.Vector3(),tgt=new THREE.Vector3(),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
  function mirror(){camera.updateMatrixWorld();camera.getWorldDirection(dir);const p=camera.position;vcam.position.set(p.x,-p.y,p.z);tgt.set(p.x+dir.x,-(p.y+dir.y),p.z+dir.z);vcam.up.set(0,1,0);vcam.lookAt(tgt);
    vcam.projectionMatrix.copy(camera.projectionMatrix);vcam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);vcam.updateMatrixWorld();
    texM.copy(bias).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);floor.visible=false;U.mir.value=.22;renderer.setRenderTarget(refl);renderer.render(scene,vcam);U.mir.value=1;floor.visible=true;}

  const fp_=new THREE.Vector3();
  let frames=0;
  return {ready,get hero(){return hero},troop,render(dt,clock){if(frames%240===1)onePass(scene);frames++;
    if(hero){hero.update();if(o.hands)o.hands(hero);hero.mat.envMapIntensity=.35+.65*lights.pL1.intensity/60;}for(const a of troop){a.up();a.mat.envMapIntensity=.3+.5*lights.pL1.intensity/60;}for(const q of furs){const d=q.getWorldPosition(fp_).distanceTo(camera.position);q.visible=level<2&&d<q.userData.far;q.material.userData.uC.value=q.geometry.instanceCount=Math.max(2,Math.min(level?4:SHELLS,Math.round(9-d*.95)));}
    if(eyeT)eyeT.offset.x=clock%3.7<.11||(clock+.9)%9.1<.1?.5:0;
    const now=performance.now(),el=now-lastT;lastT=now;n++;
    if(n>90&&el<250){slow=el>24?slow+1:Math.max(0,slow-.5);if(slow>70&&level<3){level++;slow=0;n=0;lighten();applyLevel();}}
    if(n>(sharp.force?5:300)&&(sharp.force||!level&&slow<4))sharpen(); // running smoothly: bring in the sharp characters
    U.t.value=now/1000%3600;const f=lights.pL1.intensity/60;U.f.value=f; // 1 = power on, 0 = cut, flickers in between
    lights.hemi.intensity=.75+(shOn?.75:1.1)*f;lights.sun.intensity=.75+(shOn?(sunny?1.9:1.1):.9)*f;lights.pL1.intensity=130*f;lights.pL2.intensity=120*f; // the game resets these every frame
    U.fogC.value.set(getPower()?0x100d26:0x080b1c);scene.fog.color.copy(U.fogC.value);
    U.boom.value=lights.boomL.intensity/260;U.boomP.value.copy(lights.boomL.position);U.rim.value=.55+.35*f;
    for(const b of bulbs)(b.material||b).color.copy(b.userData.c).multiplyScalar(.04+.96*f);
    if(AL)AL.update(U.t.value,f);
    for(const s of haze){s.position.x=s.userData.x+Math.sin(U.t.value*.13+s.userData.x)*1.6;s.material.opacity=.035+.05*f;}
    for(const m of floorOld)m.visible=false;
    camera.rotateX((innerWidth<innerHeight?.065:.075)*(o.tilt?o.tilt():1)); // tip the view up a little so the skyline shows (the game re-aims the camera every frame)
    size();floor.material.uniforms.uOn.value=level<3?1:0;
    if(level<3&&(level<1||n%2))mirror();
    if(shOn){aimSun();}
    if(shOn&&sun.shadow.map)floor.material.uniforms.uSh.value=sun.shadow.map.texture;
    renderer.setRenderTarget(main);renderer.render(scene,camera);
    mBright.uniforms.t.value=main.texture;mBright.uniforms.px.value.set(1/w,1/h);draw(mBright,b1);
    const blur=(a,b)=>{mBlur.uniforms.t.value=a.texture;mBlur.uniforms.d.value.set(1/a.width,0);draw(mBlur,b);mBlur.uniforms.t.value=b.texture;mBlur.uniforms.d.value.set(0,1/a.height);draw(mBlur,a);};
    blur(b1,b2);mBlur.uniforms.t.value=b1.texture;mBlur.uniforms.d.value.set(1/w,1/h);draw(mBlur,c1);blur(c1,c2);blur(c1,c2);
    const X=o.shock,mu=mOut.uniforms;mu.uA.value=w/h;if(X&&X.t<.5){const p=dir.set(X.x,X.y,X.z).project(camera),d=camera.position.distanceTo(tgt.set(X.x,X.y,X.z)),on=p.z<1;mu.uS.value.set(p.x*.5+.5,p.y*.5+.5,(1-Math.exp(-X.t*6))*9/d,on?(1-X.t/.5)*Math.min(1,9/d):0);mu.uF.value=X.flash*Math.exp(-X.t*22);}else{mu.uS.value.w=0;mu.uF.value=0;}
    mOut.uniforms.t.value=main.texture;draw(mOut,null);
  },get level(){return level}};
}
