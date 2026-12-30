// The first half of the lane into Chapter 1: a truck across the way, steam pipes (or the valve that shuts them off), live water with a pallet that sinks, and a Fuzz Tech sentry.
// And the end of the whole lane: once the crate is down, a second sentry wakes behind you.
// Everything costs one health; every obstacle you clear is a checkpoint (index.html).
import * as THREE from 'three';
import {Kit,METAL,DARK} from './props.js';
import {makeTurret} from './turret.js';
import {D} from './hard.js';
import {liveWater} from './haze.js';
const N=Math.PI;
export function makeLane({scene,IN,fox,solids,emit,sfx,toast,jolt,camera,plainSink}){
  const W=IN.water,S=IN.shut,g=new THREE.Group();scene.add(g);const near=x=>Math.abs(fox.x-x);
  const add=(geo,m,x,y,z,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o;},glow=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending});
  // the water: always live, so you go over it
  const wetD=liveWater(W.x1-W.x0,IN.z1-IN.z0),wetM=wetD.material;wetD.position.set((W.x0+W.x1)/2,.045,(IN.z0+IN.z1)/2);g.add(wetD);
  // steam: a thin hard jet out of each nozzle that slows down, opens out and curls upward. Every puff has its own age, turn and strength, so it never reads as a row of balls
  const PF=128,pc=document.createElement('canvas');pc.width=pc.height=PF;{const x=pc.getContext('2d');let q=7;const rnd=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<46;i++){const a=rnd()*6.28,d=Math.sqrt(rnd())*PF*.27,r=PF*(.07+rnd()*.15),X=PF/2+Math.cos(a)*d,Y=PF/2+Math.sin(a)*d,o=.05+.13*rnd()*(1-d/PF*2),k=x.createRadialGradient(X,Y,0,X,Y,r);k.addColorStop(0,`rgba(255,255,255,${o})`);k.addColorStop(.5,`rgba(255,255,255,${o*.45})`);k.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=k;x.fillRect(0,0,PF,PF);}}
  const pt=new THREE.CanvasTexture(pc),jets=IN.steam.map(q=>{const L=[];for(let i=0;i<26;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pt,color:0xb4bcc8,transparent:true,opacity:0,depthWrite:false,fog:false}));s.position.set(q.x,1.1,3);g.add(s);s.layers.set(1);L.push(s);}return{L,f:0};});
  let top=null,truck=null;
  // the valve that shuts off the steam, and what it costs: the sentry hears it
  const V={x:-124.4,z:IN.z0},vM=new THREE.MeshBasicMaterial({color:0xffb040}),wheel=new THREE.Group();{const k=new Kit(),T=new THREE.TorusGeometry(.3,.045,8,22),C=new THREE.CylinderGeometry(1,1,1,12);k.add(METAL,T,0xc22a1c);for(let i=0;i<4;i++)k.add(METAL,C,0xc22a1c,0,0,0,0,0,i*N/4,.022,.56,.022);k.add(METAL,C,0x8a95a2,0,0,-.08,N/2,0,0,.07,.24,.07);k.build(wheel);wheel.position.set(V.x,1.35,V.z+.34);g.add(wheel);
    const b=new Kit();b.add(METAL,C,0x7a5240,V.x,1.35,V.z+.12,0,0,0,.09,2.7,.09);b.add(METAL,C,0x8a5a3a,V.x,1.35,V.z+.12,0,0,0,.16,.34,.16);b.add(METAL,C,0x7a5240,V.x+2.8,2.7,V.z+.12,0,0,N/2,.09,5.7,.09);b.box(DARK,.5,.2,.04,0x14181e,V.x,1.86,V.z+.05);b.build(g);add(new THREE.BoxGeometry(.4,.06,.03),vM,V.x,1.86,V.z+.08);}
  // the sentries: one over the lane, one asleep on the gate until the alarm
  const hurt=(x,z)=>jolt(x,z,'dart'),both={g,fox,solids,emit,sfx,hurt,camera},A=makeTurret({...both,at:[S-.62,4.35,3],dir:-1}),B=makeTurret({...both,at:[IN.gate+.5,4.35,3],dir:1});
  // the pallet that sinks while you stand on it
  const [PX,PZ]=IN.pads[1],sinkS=solids.find(s=>Math.abs((s.x0+s.x1)/2-PX)<.01&&Math.abs((s.z0+s.z1)/2-PZ)<.01&&s.top===.6),sink=new THREE.Group();sink.name='sink';sink.position.set(PX,0,PZ);g.add(sink);const onSink=()=>fox.x>sinkS.x0-.35&&fox.x<sinkS.x1+.35&&fox.z>sinkS.z0-.35&&fox.z<sinkS.z1+.35;let sunk=.6,creak=0;
  let t=0,quiet=0,turn=0,held=0,alarm=false,fly=null,dry=null,bz=0,hiss=[];
  const steam=(q,T)=>{if(quiet>0)return quiet<.55?1:0;const per=q.on+(q.per-q.on)*D.gap,p=(T+q.t)%per;return p<q.on?2:p>per-.55?1:0;};
  // where the first sentry looks: a loop that keeps close to wherever he is, or the steam pipes once it has heard the valve
  const place=()=>{if(quiet>0){const k=t*.75;return{x:-114.5+6.5*Math.sin(k),z:3+1.3*Math.cos(k*1.7),range:56,fast:2.2};}const a=t*1.25,c=Math.max(-86,Math.min(-77.4,fox.x+2.2));return{x:c+3.4*Math.sin(a),z:3+.6*Math.cos(a),range:19,fast:4};};
  function reset(all){t=quiet=0;fly=dry=null;sunk=sinkS.top=.6;if(all){A.repair();B.repair();alarm=false;}if(A.alive)A.sleep();if(alarm){if(B.alive){B.sleep();B.wake(3.4);}}else if(B.alive)B.sleep();}
  function useValve(){quiet=11*D.gap;turn=1;sfx('steam');sfx('creak',.7);toast('Steam off. It heard you');A.wake(.5);}
  const atValve=()=>!(quiet>0)&&fox.x<IN.steam[0].x&&Math.hypot(fox.x-V.x,fox.z-V.z)<2&&fox.y<1;
  function update(dt){
    t+=dt;quiet=Math.max(0,quiet-dt);turn=Math.max(0,turn-dt);
    // the sentries
    const inA=fox.x>IN.water.x1-3&&fox.x<S+(A.locked?6:-1)||quiet>0&&fox.x<IN.water.x0+1;if(A.mode==='sleep'&&inA)A.wake();else if(A.alive&&A.mode!=='sleep'&&!inA)A.nap();A.update(dt,place());B.update(dt,{x:fox.x,z:fox.z,range:34,any:true,fast:4});
    if(fox.x>-66)return;
    // steam: a hiss and a wisp first, then the burst
    IN.steam.forEach((q,i)=>{const s=steam(q,t);if(near(q.x)<14){if(s===2){if(!hiss[i])sfx('steam',Math.max(.15,1-near(q.x)/12));}}hiss[i]=s===2;
      if(s===2&&near(q.x)<.72&&fox.y<2.6&&fox.inv<=0){toast('Wait for it to stop, or shut the valve');jolt(-1,0,'hurt');}});
    // the water: a miss throws you back to the last dry place you stood
    const inW=fox.x>W.x0&&fox.x<W.x1;wetM.opacity=.55+.3*Math.sin(t*39)*Math.sin(t*7);
    if(fox.x>W.x0-16&&fox.x<W.x1+6){for(let n=0;n<2;n++)if(Math.random()<dt*24)emit('elec',W.x0+Math.random()*(W.x1-W.x0),.1,IN.z0+.3+Math.random()*4.4,(Math.random()-.5)*2,1+Math.random()*2.5,(Math.random()-.5)*2,.3,.1,8);if((bz-=dt)<0&&(inW||near(W.x0)<5)){bz=.34;sfx('buzz',.6);}}
    {const on=!fly&&fox.grounded&&onSink()&&Math.abs(fox.y-sunk)<.16,was=sunk;sunk=Math.max(-.02,Math.min(.6,sunk+dt*(on?-.27/D.gap:.6)));sinkS.top=sunk;if(on){fox.y=Math.max(0,Math.min(fox.y,sunk+.01));if(was===.6)sfx('creak',.6);if(Math.random()<dt*14)emit('smoke',PX+(Math.random()-.5)*2.2,.08,PZ+(Math.random()-.5)*2.2,0,.5,0,.4,.1);}}
    if(fox.grounded&&!fly&&!(onSink()&&fox.y<.7)&&fox.x<W.x1&&(fox.y>.3||fox.x<W.x0-.2))dry=inW?[fox.x,fox.y,fox.z]:[Math.min(fox.x,W.x0-.9),0,fox.z];
    if(inW&&fox.y<.12&&!fly){const d=dry&&dry[0]>W.x0-3?dry:[W.x0-1.2,0,3];fly={p:0,a:[fox.x,fox.y,fox.z],b:d};fox.inv=.9;jolt(0,0,'zap',true);toast('The water is live. Jump from pallet to pallet');for(let n=0;n<14;n++)emit('elec',fox.x,.3,fox.z,(Math.random()-.5)*6,Math.random()*5,(Math.random()-.5)*6,.4,.12,9);}
    if(fly){fly.p=Math.min(1,fly.p+dt/.5);const p=fly.p,{a,b}=fly;fox.x=a[0]+(b[0]-a[0])*p;fox.z=a[2]+(b[2]-a[2])*p;fox.y=a[1]+(b[1]-a[1])*p+Math.sin(p*N)*1.3;fox.vx=fox.vz=fox.vy=0;fox.grounded=false;if(p===1){fly=null;fox.y=b[1];fox.grounded=true;}}
  }
  const v=new THREE.Vector3(),puffs=()=>IN.steam.forEach((q,i)=>{const j=jets[i],s=steam(q,t),to=s===2?1:s===1?.16:0;j.f+=(to-j.f)*(to>j.f?.3:.09);const on=j.f>.02&&near(q.x)<22;
    j.L.forEach((p,n)=>{p.visible=on;if(!on)return;const a=n%2?1:-1,h=x=>{const y=Math.sin(n*x)*43.7;return y-Math.floor(y);},r=Math.max(.2,j.f),k=(t*(1.15+.35*h(3.1))+h(7.7))%1,e=1-(1-k)**2.2;
      p.position.set(q.x+(h(1.3)-.5)*1.1*e,1.15+(h(5.9)-.5)*.9*e+k*k*1.25,3+a*(2.2-(1.7+.9*h(2.2))*e*r));p.scale.setScalar((.22+e*(1.5+.8*h(4.4)))*(.4+.6*r));p.material.rotation=h(9.1)*6.28+a*k*1.1;p.material.opacity=j.f*Math.min(1,k*14)*(1-k)**.9*.8;});});
  function draw(crossed,T0){g.visible=!crossed;if(!g.visible)return;const west=camera.position.x<-46;puffs();sink.position.y=sunk-.6;if(plainSink)plainSink.position.y=sunk-.3;wheel.rotation.z=-(held||1.5*Math.min(1,quiet/1.2));vM.color.setHex(quiet>0?0x40ff90:0xffb040);wetD.visible=west;
    {const cx=camera.position.x-S,clear=cx*(fox.x-S+.4)>0&&Math.abs(cx)>1.1;top||(top=scene.getObjectByName('shutTop'));if(top)top.visible=clear;
      truck||(truck=scene.getObjectByName('truck'));const T=camera.position.x-IN.truck,f=fox.x-IN.truck;if(truck)truck.visible=!(fox.y<1.8&&(f>1.1&&T<1.6||f<-1.1&&T>-1.6));}
    A.draw(west||camera.position.x<-60,T0);B.draw(camera.position.x>-62&&camera.position.x<-14,T0);}
  const goal=()=>fox.x<IN.truck-1?['laneA','Get to Fuzz Tech Tower','A truck is blocking the lane. Climb over it']:fox.x<IN.steam[IN.steam.length-1].x+1?quiet>0?['laneB2','Go. The steam is off','Stay out of its light']:['laneB','Get past the steam','Wait for it to stop, or shut the valve. The sentry will hear that']:fox.x<W.x1?['laneC','Cross the water','A live cable is in it. Jump from pallet to pallet. Don\u2019t stand still']:fox.x<S?!A.alive?['laneD2','Sentry down','Go']:A.locked?['laneD3','Get behind something','Or throw a grenade at it']:['laneD','Get past the sentry','Hide from its light, or throw a grenade at it']:null;
  // a live sentry he is facing: grenades aim themselves at the ground under it
  const target=(fx,fz)=>{for(const[T,d]of[[A,-1],[B,1]]){if(!T.alive||T.mode==='sleep')continue;const x=T.at[0]+d*.8,dx=x-fox.x,dz=3-fox.z,l=Math.hypot(dx,dz);if(l<16&&l>2.4&&(dx*fx+dz*fz)/l>.4)return{x,z:3,vx:0,vz:0};}return null;};
  reset(true);return{reset,update,draw,goal,target,useValve,atValve,valve:[[V.x,1.35,V.z+.34],.3,a=>{held=a;}],A,B,hit:(x,z)=>{for(const T of[A,B])if(T.hit(x,z))toast('Sentry down');},lockdown(){alarm=true;B.wake(1.6);},get alarm(){return alarm;},get danger(){return A.locked||B.mode==='lock'||B.mode==='scan';},get quiet(){return quiet;},get sunk(){return sunk;},steam:i=>steam(IN.steam[i],t),light:A.light,get t(){return t;}};
}
