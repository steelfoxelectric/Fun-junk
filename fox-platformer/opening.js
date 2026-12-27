// How the game opens: Fox drives into the alley, parks and walks off, and the bear he burned climbs down off the roof and takes the passenger seat. Then the first job: a fence with nothing dangerous about it, and a breaker box that opens it.
// The scene is a list of shots (SHOTS). The SKIP button ends it early. ?nocut and ?yard start without it. His lines are words on screen until they are recorded.
import {canSkip,noSkip} from './skip.js';
import {car as car_} from './sound.js';
import * as THREE from 'three';
import {softBeam} from './soft.js';
import {Kit,METAL,DARK,breakerBox,wagon} from './props.js';
import {makeWagon,makeDriver,doorSign,parkSign} from './things.js';
const N=Math.PI,E=N/2,ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);},cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const SEAT=1.265; // high enough that he sits on the seat
export const CAR={x:-171,z:4.18};
export function makeOpening({scene,IN,fox,body,solids,emit,sfx,toast,camera,renderer,beamG,gate,shake,hush}){
  const g=new THREE.Group();g.name='opening';scene.add(g);const add=(geo,m,x,y,z,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o;};
  /* ---- the car ---- */
  const tk=new THREE.Group(),simple=new THREE.Group();g.add(tk);tk.add(simple);wagon(simple);let car=null,ready=false,glass=null;
  const spotT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.3,'rgba(255,255,255,.4)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
  const flare=(c,s,x,y,z,p=tk)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:spotT,color:c,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(x,y,z);m.scale.setScalar(s);p.add(m);return m;};
  const blink=[flare(0xffa020,.9,2.4,.75,.84),flare(0xffa020,.9,-2.58,.95,.8)],brake=[-1,1].map(s=>flare(0xff2030,.8,-2.6,.95,s*.78)),head=[-1,1].map(s=>flare(0xffe8c0,1,2.5,.82,s*.66));
  const beam=add(new THREE.PlaneGeometry(9,4.4).rotateX(-E),new THREE.MeshBasicMaterial({map:spotT,color:0xffe0b0,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}),6.4,.05,0,tk);
  // the bear he burned, belted in beside him
  const bear=new THREE.Group();bear.position.set(.2,SEAT,.38);tk.add(bear);const beltAt=new THREE.CatmullRomCurve3([[-.17,.1,.34],[.0,.02,.27],[.15,-.08,.13],[.2,-.18,-.02],[.1,-.3,-.25]].map(p=>new THREE.Vector3(...p))),at_=k=>beltAt.getPoint(k).toArray(),strap=new THREE.Mesh((()=>{const q=new THREE.PlaneGeometry(1,1,30,1),p=q.attributes.position,a=new THREE.Vector3(),n=31;for(let i=0;i<n;i++){beltAt.getPoint(i/(n-1),a);for(const r of[0,1])p.setXYZ(i+r*n,a.x+(r?-.004:.004),a.y+(r?-.03:.03),a.z+(r?-.03:.03));}q.computeVertexNormals();return q;})(),new THREE.MeshLambertMaterial({color:0x8b93a2,side:THREE.DoubleSide})),clip=new THREE.Mesh(new THREE.BoxGeometry(.03,.07,.06),new THREE.MeshLambertMaterial({color:0xc8d0d8}));bear.add(strap,clip);const stand=new THREE.Group();bear.add(stand);{const f=new THREE.MeshLambertMaterial({color:0x3a2418}),S=new THREE.SphereGeometry(1,14,10);for(const[x,y,z,r]of[[0,-.2,0,.28],[0,.24,0,.24],[0,.45,-.17,.09],[0,.45,.17,.09]])add(S,f,x,y,z,stand).scale.setScalar(r);}
  const eye=flare(0xff2a1c,.17,.15,.19,-.14,bear);
  // his keys, on the dash by the wheel
  const keys=new THREE.Group();keys.position.set(.74,1.2,-.1);tk.add(keys);{const k=new Kit();k.add(METAL,new THREE.TorusGeometry(.045,.007,6,18),0xd8dee6,0,0,0,E,0,0);for(const[a,c]of[[-.5,0xd0a850],[.15,0xc8d0d8]]){k.m=new THREE.Matrix4().makeRotationY(a);k.box(METAL,.05,.008,.05,c,.08,0,0);k.box(METAL,.09,.008,.018,c,.14,0,0);k.m=null;}k.box(DARK,.05,.012,.11,0xff6a20,-.03,.002,.09);k.build(keys);}
  Promise.all([makeWagon(renderer,false,doorSign(),-.36),makeDriver(renderer,false,spotT)]).then(([c,d])=>{tk.remove(simple);tk.add(c.root);bear.remove(stand);bear.add(d);car=c;c.root.traverse(m=>{if(m.isMesh&&m.material.opacity===.2)glass=m;});ready=true;}).catch(e=>{console.warn('wagon:',e);ready=true;});
  solids.push({x0:CAR.x-2.6,x1:CAR.x+2.6,z0:CAR.z-1,z1:IN.z1,top:1.85,seeThrough:1});
  {const w=new THREE.MeshBasicMaterial({color:0x8a94a4,transparent:true,opacity:.5,depthWrite:false});for(const x of[-3.1,3.1])add(new THREE.PlaneGeometry(.1,2.2).rotateX(-E),w,CAR.x+x,.04,CAR.z+.1);add(new THREE.PlaneGeometry(6.3,.1).rotateX(-E),w,CAR.x,.04,CAR.z-1.05);
    const s=add(new THREE.PlaneGeometry(1.15,.86),new THREE.MeshBasicMaterial({map:parkSign(),color:0xb0b4bc}),CAR.x+4.35,2.3,IN.z1-.05);s.rotation.y=N;}
  /* ---- the fence and its box ---- */
  const led=new THREE.MeshBasicMaterial({color:0x30ff60}),box=breakerBox(led);box.position.set(IN.fbox,1.6,IN.z0+.29);g.add(box);
  {const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.fillStyle='#e9dfc4';x.fillRect(0,0,256,96);x.strokeStyle='#ff6a20';x.lineWidth=8;x.strokeRect(6,6,244,84);x.fillStyle='#15181e';x.textAlign='center';x.font='bold 46px sans-serif';x.fillText('QUIET, PLEASE',128,64,220);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    add(new THREE.PlaneGeometry(.92,.345),new THREE.MeshBasicMaterial({map:t,color:0xc4c4c4}),IN.fbox,3.17,IN.z0+.375);}
  const glow=add(beamG,softBeam(new THREE.MeshBasicMaterial({color:0xffc84a,vertexColors:true,transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})),IN.fbox,3.5,IN.z0+1.1);
  const fence=gate.clone();fence.name='fence';fence.position.set(IN.fence,0,3);g.add(fence);const lamp=new THREE.MeshBasicMaterial({color:0xff3020});add(new THREE.BoxGeometry(.2,.12,.5),lamp,IN.fence-.02,3.56,3);
  {const k=new Kit(),T=pts=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),pts.length*7,.035,6);for(const s of[-1,1])k.box(METAL,.2,3.4,.2,0x4a545c,IN.fence,1.7,3+s*2.42);k.box(METAL,.2,.16,5,0x4a545c,IN.fence,3.42,3);k.add(DARK,T([[IN.fbox+.57,3.62,.75],[IN.fbox+1.4,3.6,.72],[IN.fence-1.4,3.4,.64],[IN.fence-.1,3.45,.8]]),0x15181c);k.build(g);}
  const S={x0:IN.fence-.2,x1:IN.fence+.2,z0:IN.z0,z1:IN.z1,top:3.4};let cut=false,open=0,bz=0,nag=0;
  const shut=()=>{cut=false;open=0;if(!solids.includes(S))solids.push(S);};shut();

  /* ---- words ---- */
  const sub=document.createElement('div');sub.id='sub';sub.innerHTML='<b>FOX</b><p></p>';document.body.append(sub);const dark=document.createElement('div');dark.id='dark';document.body.append(dark);
  let subT=0,next=[];const say=(s,n)=>{sub.lastChild.textContent=s;sub.style.opacity=1;subT=n;},quiet=()=>{subT=0;next=[];sub.style.opacity=0;};

  // Fox to himself while you play: [words, seconds, seconds to wait first], ...
  const tell=(...l)=>{quiet();next=l.map(a=>[...a]);};
  const words=dt=>{if(subT>0){if((subT-=dt)<=0)sub.style.opacity=0;}else if(next.length&&(next[0][2]=(next[0][2]||0)-dt)<=0){const[w,n]=next.shift();say(w,n);}};

  /* ---- the scene. p: camera, l: what it looks at (q, m: the same with the phone upright). f: what Fox does, k runs 0 to 1. line: his words, from `at` seconds ---- */
  const C=CAR.x,Z=CAR.z,stand_=(x,z,ry)=>()=>put(x,z,ry);
  const put=(x,z,ry)=>{fox.x=x;fox.z=z;fox.y=0;fox.vx=fox.vz=0;fox.ry=ry;act='';};let act='';
  const walk=(x0,z0,x1,z1,v,t)=>{const L=Math.hypot(x1-x0,z1-z0),d=Math.min(L,v*t),go=d<L-.01;fox.x=x0+(x1-x0)*d/L;fox.z=z0+(z1-z0)*d/L;fox.y=0;fox.vx=go?(x1-x0)/L*v:0;fox.vz=go?(z1-z0)/L*v:0;fox.ry=Math.atan2(x1-x0,z1-z0);act='walk';};
  // he drives it like a car: the back wheels follow the line, the nose points along it, the front wheels steer, and it dips as it stops
  const BASE=3.1,BACK=1.558,WAY=17,STOP=5.2,line=x=>Z-1.5+1.5*ease((x-(C-BACK-12))/11),lean=x=>Math.atan((line(x+.05)-line(x-.05))/.1);
  const drive=t=>{const u=cl(t/STOP,0,1),d=WAY*(1-(1-u)**2),x=C-BACK-WAY+d,a=lean(x),turn=Math.atan(BASE*(lean(x+.2)-lean(x-.2))/.4),s=t-STOP;tk.position.set(x+BACK*Math.cos(a),0,line(x)+BACK*Math.sin(a));
    const dip=s<0?.016*ease((t-.8)/1.2):.016*Math.exp(-s*5)*Math.cos(s*11);tk.rotation.set(-turn*.05,-a,-dip,'YXZ');if(car)car.roll(d,-turn*1.4);
    fox.x=tk.position.x-.02;fox.z=tk.position.z-.36;fox.y=.16;fox.vx=fox.vz=0;fox.ry=E-a;act='sit';};
  const SHOTS=[
    {s:5.7,p:[C-12.5,1.5,1.35],l:[C+3,2.5,3.2],q:[C-12.5,1.5,1.35],m:[C+3,3,3.2],f:drive,on:true},
    {s:3,p:[C+.6,1.75,.95],l:[C+14,3.6,3.2],q:[C-.4,1.6,1.3],m:[C+14,4.4,3.1],f:stand_(C+4.1,2.7,E)}, // the tower, over his shoulder
    {s:4,p:[C+7.4,1.55,1.7],l:[C+2.6,1.65,3.1],q:[C+8.2,1.6,1.6],m:[C+2.9,1.6,3.1],f:stand_(C+4.1,2.7,E),line:'In and out. Nice and quiet.',at:.8}, // and who is on the roof behind him
    {s:4.4,p:[C-4.4,1.9,.75],l:[C+1.6,1.6,3.5],q:[C-5.2,2,.75],m:[C+1.1,1.75,3.6],f:t=>walk(C+4.1,2.7,IN.start+7,2.6,1.9,t)}, // he goes, and somebody climbs down
    {s:5.2,p:[C+1,1.5,Z-.3],l:[C+.2,1.24,Z+.4],q:[C+1.12,1.52,Z-.28],m:[C+.2,1.16,Z+.4],f:()=>walk(C+4.1,2.7,IN.start+7,2.6,1.9,9)}]; // and buckles up
  const park=()=>{tk.rotation.set(0,0,0);if(car)car.roll(WAY);};
  let i=-1,t=0,age=0,wait=0,skipA=false,B=0,done=null,tock=-1;
  const shot=()=>SHOTS[i],cue=n=>{i=n;t=0;if(glass)glass.visible=n!==4;if(n===1)sfx('cardoor');quiet();for(const s of SHOTS)s.a=s.b=s.d=s.e=s.g=false;};
  const end=()=>{i=-1;if(glass)glass.visible=true;setBear('seat',1,.12,1);quiet();act='';tk.position.set(C,0,Z);park();lights(0,false,false);hush(false);dark.style.opacity=0;noSkip(skip);fox.x=IN.start;fox.z=3;fox.y=0;fox.vx=fox.vz=0;fox.ry=E;const f=done;done=null;if(f)f();};
  const skip=()=>{if(i>=0&&age>.2&&!skipA){noSkip(skip);skipA=true;B=.3;dark.style.opacity=1;}};
  const lights=(on,turn,stop)=>{for(const m of blink)m.material.opacity=turn?.95:0;for(const m of brake)m.material.opacity=stop?.9:on*.35;for(const m of head)m.material.opacity=on*.8;beam.material.opacity=on*.34;if(car)car.lights(on>0||!!turn);};
  // where the bear is: on the ladder on the roof, on his way down past the window, or in the seat. on: how far the belt is pulled across him
  const ROOF=[-.75,2.45,.1],SIDE_=[-.55,1.2,-1.3],setBear=(where,k,glow_,on=0)=>{eye.material.opacity=glow_;bear.visible=true;bear.rotation.set(0,0,0);bear.scale.setScalar(1);strap.visible=clip.visible=on>0;strap.geometry.setDrawRange(0,Math.floor(strap.geometry.index.count/6*cl(on,0,1))*6);clip.position.set(...at_(cl(on,0,1)));
    if(where==='roof'){bear.position.set(...ROOF);bear.scale.setScalar(.8);bear.rotation.y=k;}
    else if(where==='climb'){const a=ease(k/.35),b=ease((k-.4)/.6);bear.scale.setScalar(.8);bear.position.set(ROOF[0]+(SIDE_[0]-ROOF[0])*a,ROOF[1]-(ROOF[1]-SIDE_[1])*b-.9*Math.max(0,k-1),ROOF[2]+(SIDE_[2]-ROOF[2])*a);bear.rotation.set(0,1.57*a,0);bear.visible=k<1.6;}
    else{const u=ease(k);bear.position.set(.2,SEAT-.75*(1-u),.38);bear.visible=k>0;bear.rotation.z=.14*Math.sin(Math.min(1,k)*N)*(k<1?1:0);}};
  function reset(all){if(i>=0){done=null;end();}if(all)shut();quiet();setBear('seat',1,.12,1);tk.position.set(C,0,Z);park();lights(0,false,false);}
  function play(then){done=then;age=0;skipA=false;wait=0;hush(true);dark.style.opacity=1;canSkip(skip);cue(0);drive(0);}
  function update(dt){
    if(!ready&&wait<4){wait+=dt;drive(0);return;} // stay on black until his car is here
    age+=dt;t+=dt;if(B>0&&(B-=dt)<=0&&skipA){end();return;}if(!skipA)dark.style.opacity=i===0?1-ease(t/.9):i===SHOTS.length-1?ease((t-shot().s+.45)/.4):0;
    const s=shot();if(i>0){tk.position.set(C,0,Z);park();}s.f(t);if(s.line&&!s.a&&t>s.at){s.a=true;say(s.line,9);}if(s.then&&!s.b&&t>s.at2){s.b=true;say(s.then,9);}
    // the only car in town, and he signals
    const n=Math.floor(t/.36),turning=i===0&&t>.8&&t<5.1;if(i===0){lights(t<5.9?1:0,turning&&n%2===0,t>2.6&&t<5.6);if(turning&&n!==tock){tock=n;sfx('tick',n%2?.25:.4);}if(t<5.75)car_(Math.max(0,1-t/STOP),1);if(!s.th&&t>STOP+.05){s.th=true;sfx('settle');}}else{lights(0,false,false);s.th=false;}
    if(i===0)setBear('roof',0,.2);else if(i<=2)setBear('roof',i===2?.5*Math.sin(cl((t-2.4)/1.2,0,1)*E):0,.3);
    else if(i===3)setBear('climb',(t-1.4)/1.5,.3);else{setBear('seat',(t-1)/.5,.35,(t-2.5)/.75);if(t>.35&&!s.d){s.d=1;sfx('cardoor');}if(t>1.45&&!s.e){s.e=1;sfx('settle',.7);}if(t>3.22&&!s.g){s.g=1;sfx('tick',1);}}
    if(t>=s.s){if(i+1<SHOTS.length)cue(i+1);else end();}
  }
  // after motion.js has posed him: sitting at the wheel
  let hand=-1,size;function pose(dt){const L=body(),{bend}=L;if(size===undefined)size=L.root.scale.x;if(i<0){if(hand>=0){hand=-1;L.root.scale.setScalar(size);}return;}hand=Math.max(0,hand);if(act==='sit'){for(const q of[L.legL,L.legR])q.rotation.x=-1.45;bend.legL.value.x=bend.legR.value.x=1.2;L.armL.rotation.x=L.armR.rotation.x=-1.05;L.root.scale.setScalar(size*.84);return;}L.root.scale.setScalar(size);}
  const v=new THREE.Vector3();
  function film(){if(i<0)return false;const s=shot(),up=innerWidth<innerHeight,p=up?s.q:s.p,l=up?s.m:s.l,k=t/s.s;camera.position.set(p[0]+(l[0]-p[0])*.02*k,p[1],p[2]+(l[2]-p[2])*.02*k);camera.lookAt(v.set(...l));return true;}
  /* ---- the first job ---- */
  const near=()=>!cut&&i<0&&fox.y<1&&Math.hypot(fox.x-IN.fbox,fox.z-IN.z0)<2.5;
  function pull(){cut=true;sfx('down');shake(.3);for(let n=0;n<20;n++)emit('elec',IN.fbox+(Math.random()-.5),1.6,IN.z0+.6,(Math.random()-.5)*4,Math.random()*3,Math.random()*3,.5,.12,9);
    return[{p:[IN.fbox-1.2,1.9,4],l:[IN.fence,1.7,2.8],s:1.5,do(){sfx('door');const n=solids.indexOf(S);if(n>=0)solids.splice(n,1);open=.001;}},{p:[IN.fbox+1.1,2.7,2.9],l:[IN.fbox,2.5,IN.z0],s:2.1,do(){tell(['See? Quiet.',2.2]);}}];}
  function fenceT(dt){if(open>0&&open<1)open=Math.min(1,open+dt/1.3);if(i<0)words(dt);}
  function play_(dt){fenceT(dt);if(cut||fox.x<IN.fence-10||fox.x>IN.fence)return;nag-=dt;const d=IN.fence-fox.x;if(Math.random()<dt*14)emit('elec',IN.fence-.1,.2+Math.random()*2.8,IN.z0+.2+Math.random()*4.6,(Math.random()-.5)*3,(Math.random()-.3)*2.5,(Math.random()-.5)*2,.25,.08,8);if((bz-=dt)<0&&d<6){bz=1.1;sfx('buzz',.5);}
    if(d<.8){fox.vx=-7;fox.vy=2.5;fox.grounded=false;shake(.2);sfx('zap',.6);if(nag<=0){nag=2;toast('The fence is live. Cut the power at the box');}}} // it only pushes him off: nothing here can hurt him
  function draw(dt,T){const on=fox.x<IN.truck+6;g.visible=on;if(!on)return;const k=ease(open);fence.position.z=3+k*5.3;fence.visible=open<1;led.color.setHex(cut?0xff2020:0x30ff60);lamp.color.setHex(cut?0x30ff80:0xff3020);box.userData.set(!cut,dt);glow.visible=!cut&&i<0&&Math.abs(fox.x-IN.fbox)>3;glow.material.opacity=.1+.04*Math.sin(T*4);keys.visible=i>=0&&i<4;
    tk.visible=!(i<0&&fox.x>CAR.x&&camera.position.x<CAR.x+2.9&&Math.abs(camera.position.z-CAR.z)<1.7);}
  const goal=()=>cut||fox.x>IN.fence?null:['fence','Walk to Fuzz Tech Tower','The fence is live. Cut the power at the breaker box'];
  reset(true);
  return{reset,play,update,tell,quiet,pose,film,near,pull,step:play_,idle:fenceT,draw,goal,get on(){return i>=0;},get cut(){return cut;},get open(){return open;},get ready(){return ready;},get shot(){return i;},get t(){return t;},seek(n,s=0){dark.style.opacity=0;cue(n);t=s;},SHOTS,bear,tk,fence};
}
