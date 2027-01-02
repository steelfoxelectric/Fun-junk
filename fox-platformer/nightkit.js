// What the two halves of "Quiet Night" (flat.js, drive.js) share: the sleeping city's walls, the tower, the bears that sit and watch, and the burnt one who follows Fox.
// Every window with a bear in it pulses in time with the light on the tower. That is how Fox knows where to go, so it must always hold.
import * as THREE from 'three';
import {clone} from './vendor/utils/SkeletonUtils.js';
import {loadModel,neonEnv,dress,listens} from './cast.js';
export const N=Math.PI,E=N/2,EVERY=2.1; // seconds between two pulses
export const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=k=>{k=cl(k);return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k;
export function makeNightKit(renderer,scene){
  const BOX=new THREE.BoxGeometry(1,1,1),SPH=new THREE.SphereGeometry(1,16,12);
  const mesh=(g,m,x=0,y=0,z=0,p=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;},bx=(w,h,d,m,x,y,z,p)=>{const o=mesh(BOX,m,x,y,z,p);o.scale.set(w,h,d);return o;};
  const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
  const word=(x,t,X,Y,f,c,w)=>{x.font=f;x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.fillText(t,X,Y,w);};
  const face=(x,X,Y,s,c,e)=>{x.fillStyle=c;for(const m of[-1,1]){x.beginPath();x.arc(X+m*.74*s,Y-.72*s,.36*s,0,7);x.fill();}x.beginPath();x.ellipse(X,Y,s,.92*s,0,0,7);x.fill();x.fillStyle=e;x.beginPath();x.ellipse(X,Y+.36*s,.42*s,.32*s,0,0,7);x.fill();for(const m of[-1,1]){x.beginPath();x.arc(X+m*.36*s,Y-.12*s,.12*s,0,7);x.fill();}x.fillStyle=c;x.beginPath();x.ellipse(X,Y+.24*s,.15*s,.1*s,0,0,7);x.fill();};
  const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,metalness:0,...o}),lit=(c,k=1,o={})=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),...o});
  const soft=tex(64,64,x=>{const g=x.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
  const flare=(c,s,x,y,z,p=scene,o=.9)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));q.position.set(x,y,z);q.scale.setScalar(s);p.add(q);return q;};
  const pool=(c,w,d,x,y,z,p=scene,o=.4)=>{const q=mesh(new THREE.PlaneGeometry(w,d).rotateX(-E),new THREE.MeshBasicMaterial({map:soft,color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending}),x,y,z,p);q.renderOrder=2;return q;};
  let seed=41;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;

  /* ---- walls full of windows. U.uTow: where the tower's light is; the pulse runs out from it ---- */
  const U={uT:{value:0},uTow:{value:new THREE.Vector3(0,100,0)},uFog:{value:new THREE.Vector2(40,190)},uFc:{value:new THREE.Color(0x0b0d22)},uOn:{value:1},uReach:{value:1e4}}; // uReach: how far from the tower the first wave has got. Bears beyond it are still asleep, antennas down
  // the shop names, two across and eight down. All shut; it is nine o'clock
  const shopT=tex(1024,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);['WARM MILK CO.','PILLOW KING','SOCKS & SONS','THE NAP ROOM','NIGHTCAPS','CLOCKS, SILENT','SOFT BREAD','VICTORY CHAMOMILE','HUSH SHOES','DREAM LAUNDRY','BIG BLANKET','DECAF ONLY','QUIET BIKES','LAMPS, DIMMED','SHEEP, COUNTED','THE LONG BATH'].forEach((n,i)=>word(x,n,(i%2)*512+256,h-((i>>1)*64+30),(i%3===1?'italic 700 42px Georgia,serif':i%3===2?'900 44px "Arial Narrow",sans-serif':'700 40px Georgia,serif'),'#fff',440));});shopT.colorSpace=THREE.NoColorSpace;U.uShop={value:shopT};
  const facade=({cell=[2.6,3.4],along=null,base=0,bears=.5,ground=0,shops=0}={})=>new THREE.ShaderMaterial({uniforms:U,
    vertexShader:'varying vec3 vL,vN,vW;varying float vS,vH,vB;void main(){mat4 im=instanceMatrix;vec3 sc=vec3(length(im[0].xyz),length(im[1].xyz),length(im[2].xyz));vL=position*sc;vN=normal;vH=sc.y;vB=abs(normal.x)>.5?sc.z:sc.x;vS=fract(im[3].x*.37+im[3].z*.71);vec4 w=modelMatrix*im*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform float uT,uOn,uReach;uniform vec3 uTow,uFc;uniform vec2 uFog;uniform sampler2D uShop;varying vec3 vL,vN,vW;varying float vS,vH,vB;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);} float bx(float v,float a,float k){return 1.-smoothstep(a-k,a+k,abs(v));}
      void main(){vec2 S=vec2(${cell[0].toFixed(2)},${cell[1].toFixed(2)}),p=${along?`vec2(vW.${along},vW.y-(${(base).toFixed(2)}))`:'vec2(abs(vN.x)>.5?vL.z:vL.x,vL.y)'};float sd=${along?'.37':'vS'},side=step(abs(vN.y),.5);
        vec2 q=p/S+vec2(.5,0.),id=floor(q),f=fract(q);float r=h(id+floor(sd*90.)),far=distance(cameraPosition,vW),px=fwidth(q.x);
        float kind=${along?'.1':'fract(sd*13.7)'},hw=kind<.34?.62:kind<.67?.48:.78,up=p.y;vec2 w=(f-vec2(.5,.52))*S,aa=max(vec2(length(vec2(dFdx(p.x),dFdy(p.x))),length(vec2(dFdx(p.y),dFdy(p.y)))),vec2(.004))*.75;
        // where you are looking from, measured along the wall, so windows are set back and the bears sit inside the room
        vec3 V=normalize(cameraPosition-vW),dx=dFdx(vW),dy=dFdy(vW),n=normalize(cross(dx,dy));n*=sign(dot(n,V)+1e-5);vec3 tx=normalize(vec3(n.z,0.,-n.x)+vec3(1e-5,0.,0.));tx*=sign(dot(tx,dx)*dFdx(p.x)+dot(tx,dy)*dFdy(p.x)+1e-9);
        vec2 pv=clamp(vec2(dot(V,tx),V.y)/max(.12,dot(V,n)),-2.6,2.6)*(1.-smoothstep(45.,80.,far));vec2 wi=w-pv*.13,wb=w-pv*.42;
        float win=bx(w.x,hw,aa.x)*bx(w.y,.86,aa.y)*side,fr=bx(w.x,hw+.13,aa.x)*bx(w.y,.99,aa.y)*side-win,sill=bx(w.x,hw+.24,aa.x)*bx(w.y+1.03,.075,aa.y)*side,lint=bx(w.x,hw+.2,aa.x)*bx(w.y-1.09,.13,aa.y)*side,shade=bx(w.x,hw+.24,aa.x)*bx(w.y+1.2,.1,aa.y+.05)*side;
        float row=floor(p.y/.15),near_=1.-smoothstep(9.,26.,far);vec2 bk=vec2(p.x/.44+step(1.,mod(row,2.))*.5,p.y/.15),bf=fract(bk),bi=floor(bk);float mort=smoothstep(.0,.05+aa.x*2.,min(bf.x,1.-bf.x))*smoothstep(.0,.12+aa.y*6.,min(bf.y,1.-bf.y)),bv=h(bi+sd);float br=mix(1.,(.68+.5*bv)*mix(.45,1.,mort)*(1.+.35*smoothstep(.62,.85,bf.y)*mort),near_);
        vec3 wall=mix(vec3(.050,.058,.10),vec3(.098,.062,.078),fract(sd*7.3));wall=mix(wall,wall*vec3(1.25,.92,.86),step(.8,bv)*near_);vec3 c=wall*br;
        float gr=h(vec2(floor(p.x*3.),floor(sd*40.)));c*=1.-.28*gr*smoothstep(.2,-1.4,w.y)*bx(w.x,hw+.2,.1)*side;c*=.75+.7*exp(-max(0.,vW.y-(${ground.toFixed(2)}))*.16);c*=.8+.35*abs(vN.x);if(side<.5)c=vec3(.018,.022,.04);
        c*=1.-.5*shade;float led=bx(f.y-.02,.022,aa.y/S.y)*step(.5,fract(id.y*.5+sd))*side;c=mix(c,vec3(.13,.135,.18),led);
        float ac=step(.86,fract(r*7.7))*bx(w.x-.18,.34,aa.x)*bx(w.y+.62,.24,aa.y)*side; // an air conditioner in the window
        c=mix(c,vec3(.115,.12,.165)*(.85+.3*smoothstep(-.12,.12,w.y-1.09)),lint);c=mix(c,vec3(.17,.18,.24),sill*smoothstep(-1.1,-.98,w.y));c=mix(c,vec3(.10,.105,.15),sill*(1.-smoothstep(-1.1,-.98,w.y)));c=mix(c,vec3(.13,.14,.19)*(.8+.4*step(0.,w.x*.7+w.y)),fr);
        // inside: a dim room, curtains at the sides, somebody on the sill
        vec3 g=mix(vec3(.012,.02,.05),vec3(.045,.07,.15),clamp(wb.y*.5+.5,0.,1.));float lit_=step(.985,r);if(r>.985)g=vec3(.62,.36,.15)*(.55+.6*exp(-dot(wb-vec2(.1,.3),wb-vec2(.1,.3))*2.2));
        float cx=abs(wi.x)/hw,cur=smoothstep(.56+.05*sin(wi.y*2.+r*9.),.6+.05*sin(wi.y*2.+r*9.),cx),fold=.62+.38*sin(wi.x*46.+sin(wi.y*3.)*1.2);g=mix(g,mix(vec3(.085,.07,.15),vec3(.12,.05,.075),step(.55,fract(r*17.)))*(.7+.6*r)*fold*(1.+lit_*2.),cur*.92);
        float b=step(r,${bears.toFixed(2)}),d=distance(vW,uTow),s=uT-d/62.,pu=s<0.?0.:exp(-mod(s,${EVERY})*2.3);pu=(.22+pu)*uOn;
        vec2 e=mix(w,wb,.55)+vec2(0.,.12);float head=step(length(e*vec2(1.,1.08)),.3)+step(length(vec2(abs(e.x)-.21,e.y-.23)),.11)+step(length((e+vec2(0.,.62))*vec2(1.,.9)),.36);g=mix(g,vec3(.008,.01,.02),b*min(1.,head));
        float ey=smoothstep(.066,.03,length(vec2(abs(e.x)-.115,e.y-.02))),gl=exp(-dot(e,e)*5.),calm=b*step(-40.,uReach);float sm=smoothstep(.05,.2,px);
        float rh=uReach-distance(vW.xz,uTow.xz),aw=smoothstep(0.,2.,rh),rise=smoothstep(1.,7.,rh),ax=e.x+.13;b*=aw;g+=b*(1.-sm)*(vec3(.30,.33,.4)*bx(ax,.017,aa.x)*step(.26,e.y)*step(e.y,.26+.36*rise)+vec3(3.4,.4,.3)*smoothstep(.07,.03,length(vec2(ax,e.y-.26-.36*rise))));
        g+=b*(vec3(4.2,.42,.3)*ey*(1.-sm)*(.3+pu)+vec3(.55,.05,.05)*gl*pu+vec3(1.3,.13,.1)*sm*pu*.8);
        g+=calm*(1.-aw)*(vec3(.16,.5,1.9)*ey*(1.-sm)+vec3(.03,.10,.36)*sm); // the signal hasn't got here, or has gone: their eyes are blue
        // the glass: sash bars, and the sky in it when you look along the wall
        float bar=max(bx(wi.y-.12,.028,aa.y),bx(wi.x,.02,aa.x)*step(.12,wi.y));g=mix(g,vec3(.10,.105,.145),bar*(1.-sm));g+=vec3(.13,.09,.24)*(pow(1.-clamp(dot(V,n),0.,1.),3.)*.9+.10*smoothstep(.12,.0,abs(fract((wi.x+wi.y*.7)*.42+r)-.5)-.10));
        float jamb=1.-bx(wi.x,hw,.01)*bx(wi.y,.86,.01);g=mix(g,wall*(.55+.9*step(0.,-wi.y-.86)),jamb);
        c=mix(c,g,win);c=mix(c,vec3(.17,.18,.22)*(.55+.45*step(.4,fract(w.y*16.))),ac);
        ${along?'':'float top=step(vH-.55,up)*side;c=mix(c,vec3(.10,.105,.15)*(.7+.5*step(.5,fract(p.x*1.6))),top);c*=1.-.4*step(vH-.95,up)*(1.-top)*side;'}
        ${shops?`vec2 gx=dFdx(p)/vec2(8.8,4.4),gy=dFdy(p)/vec2(8.8,4.4);if(p.y<3.7&&side>.5){float n_=max(1.,floor(vB/5.)),W=vB/n_,sx=p.x/W+n_*.5,si=floor(sx),fl=abs(vN.x)>.5?-sign(vN.x):sign(vN.z),fx=(fract(sx)-.5)*W*fl,sr=h(vec2(si,floor(sd*53.+.5))),s2=fract(sr*17.3),s3=fract(sr*7.9),in_=(1.-smoothstep(3.42-aa.y,3.42+aa.y,up))*side,fd=1.-smoothstep(70.,130.,far);
          // what each shop is painted, and the light it leaves on inside
          vec3 paint=s2<.2?vec3(.10,.028,.030):s2<.4?vec3(.020,.062,.066):s2<.6?vec3(.082,.056,.020):s2<.8?vec3(.034,.034,.082):vec3(.066,.026,.062);vec3 glow=s3<.55?vec3(.95,.52,.2):s3<.8?vec3(.3,.62,.85):vec3(.85,.3,.5);
          float shut=step(.46,sr),ax_=abs(fx),front=bx(ax_,2.3,aa.x);vec3 q2=wall*br;
          q2=mix(q2,paint,front);float pil=front*(1.-bx(ax_,2.08,aa.x));q2=mix(q2,paint*(1.25+.5*bx(ax_-2.19,.035,aa.x)),pil);
          float pan=max(bx(fx+.55,1.32,aa.x),bx(fx-1.42,.3,aa.x))*bx(up-.31,.17,aa.y);q2=mix(q2,paint*.62,pan);q2+=paint*.7*(bx(fx+.55,1.36,aa.x)*bx(up-.31,.21,aa.y)-bx(fx+.55,1.32,aa.x)*bx(up-.31,.17,aa.y))*fd;
          // through the glass: shelves of things, a counter, one lamp left on
          vec2 ip=vec2(fx-pv.x*.75*fl,up-pv.y*.75);float gw=bx(fx+.55,1.4,aa.x)*bx(up-1.52,.9,aa.y),gd=bx(fx-1.42,.33,aa.x)*bx(up-1.5,.86,aa.y);
          float lampx=(s2-.5)*1.6-.5,lg=exp(-dot(ip-vec2(lampx,2.05),ip-vec2(lampx,2.05))*1.1);vec3 room=glow*(.035+.30*lg)+vec3(.006,.009,.02);
          float ys=ip.y/.52,yi=floor(ys),yf=fract(ys),xi=floor(ip.x/.17),it=h(vec2(xi+si*13.,yi+floor(sr*50.)));float item=step(yf,.18+.6*it)*step(.1,yf)*step(.16,it)*step(abs(fract(ip.x/.17)-.5),.42)*step(.6,ip.y)*step(ip.y,2.1);
          room=mix(room,mix(glow,vec3(.5,.5,.6),it)*(.03+.22*lg*fract(it*9.)),item*fd);room=mix(room,vec3(.012,.012,.018),step(yf,.09)*step(.6,ip.y)*step(ip.y,2.2)*fd);room+=glow*1.6*smoothstep(.11,.05,length((ip-vec2(lampx,2.12))*vec2(.7,1.)));
          room+=vec3(.10,.11,.22)*(pow(1.-clamp(dot(V,n),0.,1.),3.)*.8+.12*smoothstep(.1,.0,abs(fract((fx+up*.6)*.35+sr)-.5)-.07));
          q2=mix(q2,room,gw);q2=mix(q2,room*.75+paint*.15,gd);float mul=(bx(abs(fx+.55)-.47,.022,aa.x)+bx(up-2.12,.02,aa.y))*gw;q2=mix(q2,paint*1.5+.012,min(1.,mul));
          float fr2=bx(fx+.55,1.47,aa.x)*bx(up-1.52,.97,aa.y)-gw,df=bx(fx-1.42,.43,aa.x)*bx(up-1.22,1.2,aa.y)*(1.-gd);q2=mix(q2,paint*1.7+.014,fr2);q2=mix(q2,mix(q2,paint*1.35,.7),df);q2+=vec3(.35,.27,.13)*smoothstep(.035+aa.x,.015,length(vec2(fx-1.08,up-1.12)))*fd;
          q2+=vec3(.55,.5,.42)*bx(fx-1.42,.13,aa.x)*bx(up-1.72,.07,aa.y)*(1.-shut); // the card in the door: shut
          // the ones that pulled the shutter down
          float sl=fract(up/.115),sh_=bx(fx,2.02,aa.x)*step(up,2.56);vec3 st=vec3(.085,.092,.125)*mix(.8,.5+.6*smoothstep(0.,.35,sl)*smoothstep(1.,.75,sl),fd)*(.75+.35*h(vec2(floor(fx*1.4),si)))*(.65+.35*smoothstep(0.,.8,up));
          st=mix(st,vec3(.03,.032,.045),bx(up-.06,.06,aa.y));st=mix(st,paint*1.3+.02,step(2.38,up));float tag=smoothstep(.09,.05,abs(up-1.15-.33*sin(fx*3.1+sr*40.)*cos(fx*1.3)))*step(ax_,1.35)*step(.8,s3);st=mix(st,glow*.22,tag*.8);q2=mix(q2,st,sh_*shut);
          // the name over the door
          vec2 tu=vec2(clamp((fx+2.2)/4.4,0.,1.),clamp((up-2.72)/.55,0.,1.));float ti=floor(fract(sr*31.7)*16.);vec2 uv_=(vec2(mod(ti,2.),floor(ti/2.))+tu*.98+.01)/vec2(2.,8.);float nm=textureGrad(uShop,uv_,gx,gy).r;
          float fas=bx(fx,2.36,aa.x)*bx(up-2.995,.32,aa.y);q2=mix(q2,paint*.8+.006,fas);q2+=mix(vec3(.62,.5,.3),glow,.4)*nm*fas*(.42+.5*(1.-shut));q2=mix(q2,paint*2.1+.02,bx(fx,2.42,aa.x)*bx(up-3.36,.055,aa.y));q2*=1.-.55*front*bx(up-2.62,.06,aa.y+.04);
          q2+=glow*.05*(1.-shut)*front*smoothstep(3.,0.,up);c=mix(c,q2,in_*(1.-smoothstep(120.,170.,far)));c*=1.-.35*step(abs(up-3.55),.07)*side;}`:''}{float wv=uReach-distance(vW.xz,uTow.xz);c+=vec3(1.,.13,.09)*step(uReach,5e3)*exp(-wv*wv*(wv>0.?.05:.5))*(.14+.4*win);}c=mix(c,uFc,smoothstep(uFog.x,uFog.y,far)*.92);gl_FragColor=vec4(c,1.);}`});
  // boxes: [x, z, w, h, d, turn, foot]
  const block=(L,p,o)=>{const m=new THREE.Matrix4(),r=new THREE.Matrix4(),i=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),facade(o),L.length);L.forEach(([x,z,w,h,d,a=0,y=0],k)=>i.setMatrixAt(k,r.makeRotationY(a).scale(new THREE.Vector3(w,h,d)).setPosition(x,y,z)));i.frustumCulled=false;p.add(i);return i;};
  // flat pieces of one wall seen from outside only. L: [along, y, w, h]; ry: which way it faces
  const front=(L,at,ry,along,p,o)=>{const m=new THREE.Matrix4(),i=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),facade({...o,along}),L.length);L.forEach(([a,y,w,h],k)=>i.setMatrixAt(k,m.makeRotationY(ry).scale(new THREE.Vector3(w,h,1)).setPosition(along==='x'?a:at,y,along==='x'?at:a)));i.frustumCulled=false;p.add(i);return i;};
  const sky=p=>{const q=mesh(new THREE.SphereGeometry(900,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vD;void main(){vec3 n=normalize(vD);float h=n.y;vec3 c=mix(vec3(.055,.05,.14),vec3(.006,.009,.03),smoothstep(-.02,.5,h));c+=vec3(.16,.035,.14)*exp(-abs(h+.02)*11.);vec2 g=n.xz/max(.08,h)*22.;float s=fract(sin(dot(floor(g),vec2(12.99,78.23)))*43758.5);c+=step(.993,s)*smoothstep(.1,.35,h)*(.2+.6*fract(s*991.))*smoothstep(.16,.02,length(fract(g)-.5));vec2 w=n.xz/max(.1,h+.08)*1.6;float cl=.5+.25*sin(w.x*1.7+sin(w.y*2.3))+.25*sin(w.y*2.9+w.x*.8+1.3*sin(w.x*1.1));c=mix(c,vec3(.06,.045,.11),smoothstep(.45,.95,cl)*.75*smoothstep(.02,.2,h));gl_FragColor=vec4(c,1.);}'}),0,0,0,p);q.renderOrder=-3;q.frustumCulled=false;return q;};
  /* ---- the tower: the light at its tip is the pulse ---- */
  function tower(p,x,y,z,k=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(k);p.add(g);const wall=tex(256,1024,(c,w,h)=>{c.fillStyle='#0a1020';c.fillRect(0,0,w,h);for(let r=0;r<64;r++)for(let i=0;i<8;i++){const q=rnd();c.fillStyle=q<.06?'#d9964e':q<.28?'#27538f':'#15203a';c.fillRect(i*32+4,r*16+3,24,10);}}),name=tex(256,1536,(c,w,h)=>{c.fillStyle='#050d1d';c.fillRect(0,0,w,h);c.strokeStyle='#2f9bff';c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);face(c,128,140,66,'#8fd6ff','#050d1d');[...'FUZZTECH'].forEach((q,i)=>word(c,q,128,300+i*150+(i>3?40:0),'900 150px sans-serif','#8fd6ff'));});
    const wm=lit(0xffffff,1.1,{map:wall,fog:false}),cy=lit(0x19c8ff,1.4,{fog:false}),dk=lit(0x1a2338,1,{fog:false}),nm=lit(0xffffff,1.35,{map:name,fog:false});bx(20,112,20,wm,0,56,0,g);bx(15,10,15,wm,0,117,0,g);for(const[h,w]of[[112.3,20.6],[122.3,15.6]])bx(w,.5,w,cy,0,h,0,g);for(const a of[-1,1])for(const b of[-1,1])bx(.35,112,.35,cy,a*10.1,56,b*10.1,g);
    for(const[a,b,r]of[[0,10.15,0],[0,-10.15,N],[10.15,0,E],[-10.15,0,-E]]){const q=mesh(new THREE.PlaneGeometry(9.6,57.6),nm,a,72,b,g);q.rotation.y=r;}
    bx(5,3,5,dk,0,124,0,g);for(const a of[-1,1])for(const b of[-1,1]){const q=bx(.35,24,.35,dk,a*1.1,136,b*1.1,g);q.rotation.set(-b*.075,0,a*.075);}for(const h of[129,134,139,144])bx(4.2-(h-129)*.16,.25,4.2-(h-129)*.16,dk,0,h,0,g);
    const tip=flare(0xff4a34,10,0,150,0,g),air=waves(g,0,150,0,{n:4,size:190,every:EVERY*2,over:false,op:.95});mesh(SPH,lit(0xffb0a0,3,{fog:false}),0,150,0,g).scale.setScalar(.6);g.userData={tip,air,at:new THREE.Vector3(x,y+150*k,z)};return g;}
  const pulse=(t,d=0)=>{const s=t-d/62;return s<0?0:Math.exp(-(s%EVERY)*2.3);};

  /* ---- the signal, always drawn the same way so it can be read without words. It is red everywhere (owner, Dec 30): rings go out from the tower, close in on a bear's antenna, and go out again from the bear. Blue is whoever it hasn't got: Volt, and a bear nobody is talking to ---- */
  const ringT=tex(256,256,x=>{const g=x.createRadialGradient(128,128,92,128,128,127);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.62,'rgba(255,255,255,.35)');g.addColorStop(.82,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);});
  // set(t,k): k how strong. into: they close in on the point instead of leaving it
  const waves=(p,x,y,z,{c=0xff3a2c,n=3,size=6,every=2.1,into=false,over=true,op=.8}={})=>{const L=[];for(let i=0;i<n;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:ringT,color:c,transparent:true,opacity:0,depthWrite:false,depthTest:!over,blending:THREE.AdditiveBlending,fog:false}));q.position.set(x,y,z);q.visible=false;q.renderOrder=6;p.add(q);L.push(q);}
    return{set(t,k,s=1){for(const[i,q]of L.entries()){let f=(t/every+i/n)%1;if(into)f=1-f;q.visible=k>.01;q.scale.setScalar(Math.max(.01,size*s*f));q.material.opacity=op*k*(into?Math.sin(N*f):Math.min(1,f*6)*(1-f)**1.4);}}};};
  // the light a bear sweeps is the same signal: bands run out along it. d: which distance the bands follow, len: where it fades
  // blk: up to three boxes [x0,x1,z0,z1] that throw a shadow in it, as seen from where it starts
  const signalMat=(d,len,f,v,op,add,zMax=1e6,blk=null)=>new THREE.ShaderMaterial({uniforms:{uT:U.uT,...(blk?{uB:{value:blk}}:{})},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,vertexShader:'varying vec3 vL;varying float vZ;varying vec2 vW,vO;void main(){vL=position;vW=(modelMatrix*vec4(position,1.)).xz;vO=(modelMatrix*vec4(0.,0.,0.,1.)).xz;vZ=(modelMatrix*vec4(position,1.)).z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float uT;varying vec3 vL;varying float vZ;varying vec2 vW,vO;${blk?`uniform vec4 uB[${blk.length}];`:''}void main(){if(vZ>${zMax.toFixed(2)})discard;${blk?`vec2 r=vW-vO;r+=vec2(.0001);for(int i=0;i<${blk.length};i++){vec4 b=uB[i];vec2 p=(b.xz-vO)/r,q=(b.yw-vO)/r,lo=min(p,q),hi=max(p,q);if(max(lo.x,lo.y)<min(hi.x,hi.y)&&max(lo.x,lo.y)>0.&&max(lo.x,lo.y)<1.)discard;}`:''}float d=${d};float b=smoothstep(.35,.95,.5+.5*sin(d*${f.toFixed(2)}-uT*${v.toFixed(2)}));gl_FragColor=vec4(mix(vec3(.62,.012,.03),vec3(1.7,.16,.12),b),${op.toFixed(2)}*(.5+.9*b)*(1.-.8*clamp(d/${len.toFixed(2)},0.,1.)));}`});

  /* ---- a gift bear, sitting. look(a): turns its head; eyes(k): how bright ---- */
  const RED=new THREE.Color(0xff2a18),BLUE=new THREE.Color(0x2f74ff);
  const sitter=async(p,x,y,z,ry,k=.42,over=false)=>{const f=await loadModel('guard'),o=clone(f.scene),b={},at={},g=new THREE.Group(),look_=[];o.traverse(q=>{if(q.isMesh){q.material=q.material.clone();q.material.vertexColors=false;q.material.envMap=neonEnv(renderer);q.frustumCulled=false;dress(q.material,{value:.3});q.material.envMapIntensity=.55;look_.push(listens(q.material,0,.3));}});o.updateMatrixWorld(true);o.traverse(q=>{if(q.isBone){b[q.name]=q;at[q.name]=q.getWorldPosition(new THREE.Vector3());}});
    for(const s of['L','R']){const d=at['fore'+s].clone().sub(at['arm'+s]);b['arm'+s].quaternion.setFromAxisAngle(new THREE.Vector3(0,0,1),(-E-Math.atan2(d.y,d.x))*.8);b['leg'+s].rotation.set(-1.42,0,s==='L'?.2:-.2);b['shin'+s].rotation.x=.1;}
    o.position.y=-at.hips.y+.27;g.add(o);g.scale.setScalar(k);g.position.set(x,y,z);g.rotation.y=ry;p.add(g);
    const eyes=[-1,1].map(s=>{const e=flare(0xff2a18,.24,s*.21,.32,.36,b.head,0);return e;});
    // the antenna in its cap: up when it is on the air
    const mast=new THREE.Group(),out=.72;mast.position.set(-.3,.62,-.02);mast.rotation.z=.2;b.head.add(mast);const rod=std(0xaab2c0,{metalness:.7,roughness:.35});for(const[r,a,c]of[[.022,0,.4],[.014,.4,1]])mesh(new THREE.CylinderGeometry(r,r,(c-a)*out,8),rod,0,(a+c)/2*out,0,mast);const tip=new THREE.Group();tip.position.y=out;mast.add(tip);mesh(SPH,lit(0xff3a28,2.2),0,0,0,tip).scale.setScalar(.045);
    const red=waves(tip,0,0,0,{size:5,over}),inn=waves(tip,0,0,0,{size:5,into:true,every:1.3,op:1});
    return{g,b,mast(k){mast.visible=k>.01;mast.scale.set(1,Math.max(.01,k),1);},droop(v){mast.rotation.z=v;mast.rotation.x=v*.35;},send:red.set,take:inn.set,look(a,n=0){b.head.rotation.set(n,a,0);},
      // v: how strongly the signal has him, red. 0 and he is only a bear again, his eyes blue; free: how brightly (0 = out)
      eyes(v,free=.3){const on=cl(v*4);for(const u of look_){u.on.value=on;u.lit.value=mix(free,.35+.55*v,on);}for(const e of eyes){e.material.color.copy(BLUE).lerp(RED,on);e.material.opacity=Math.max(v*.5,free*.5*(1-on));}}};};
  // smoke that comes off him
  function smoke(p,n=9){const L=[];for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:0x6b7088,transparent:true,opacity:0,depthWrite:false}));s.visible=false;p.add(s);L.push({s,t:9,v:new THREE.Vector3()});}let next=0;
    return{puff(x,y,z,vx=0,vy=.5,vz=0){const q=L.find(q=>q.t>=1.5);if(!q)return;q.t=0;q.s.position.set(x,y,z);q.v.set(vx+(Math.random()-.5)*.2,vy,vz+(Math.random()-.5)*.2);q.s.visible=true;},
      from(dt,x,y,z,...v){if((next-=dt)<0){next=.17;this.puff(x,y,z,...v);}},update(dt){for(const q of L)if(q.t<1.5){q.t+=dt;q.s.position.addScaledVector(q.v,dt);q.s.scale.setScalar(.14+q.t*.4);q.s.material.opacity=.3*Math.sin(N*cl(q.t/1.5));if(q.t>=1.5)q.s.visible=false;}}};}
  return{BOX,SPH,mesh,bx,tex,word,face,std,lit,soft,flare,pool,rnd,U,block,front,sky,tower,pulse,sitter,smoke,waves,signalMat};}
