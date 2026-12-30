// The end of Chapter 1: Fox gets in, the door comes down behind him, and Volt calls. The call is played in the corridor, on his face; signal.js takes over for "Look up."
// index.html starts it, tells it which line has begun, and lets it place the camera last.
import * as THREE from 'three';
const N=Math.PI,E=N/2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=k=>{k=cl(k);return k*k*(3-2*k);};
const DOOR=19.78,STAND=21.7; // the doorway; where he stops
export function makeInside({fox,camera,parts,MO,hall,light,step,sfx}){
  // p, l: camera and what it looks at, sideways; q, m: upright. d: how far it creeps in
  const SH={
    in:{p:[24.15,1.75,-1.05],l:[20.6,1.0,.12],q:[24.2,1.7,-.75],m:[20.8,.78,.04],d:.1},
    face:{p:[23.05,1.3,.62],l:[STAND,1.02,-.02],q:[23.35,1.32,.55],m:[STAND,.86,0],d:.1},
    side:{p:[22.85,1.42,-.95],l:[STAND,1.0,.02],q:[23.1,1.42,-.95],m:[STAND,.86,.02],d:.09},
    low:{p:[22.9,.62,-.5],l:[STAND-.05,1.12,0],q:[23.15,.6,-.5],m:[STAND-.05,.98,0],d:.06},
    past:{p:[20.4,1.62,.95],l:[23.6,1.12,-.3],q:[20.4,1.7,.8],m:[23.6,1.15,-.1],d:.05}};
  // what he does while each line is said: [shot, acting(t)]. ear: hand on the cup. look: + is his left
  const A={
    '':['in',()=>({})],
    pa:['in',t=>({ear:ease((t-.1)/.4),nod:.04})],la:['in',t=>({ear:ease((t-.1)/.4),nod:.04})],
    pb:['face',t=>({look:-.22*ease(t/.4),nod:.05*Math.sin(t*8)*ease(t/.2)*(1-ease((t-1.4)/.3))})],lb:['face',t=>({look:-.25*ease((t-.1)/.35),up:-.05*ease(t/.3)})],
    q1:['face',t=>({look:-.22+.2*ease(t/.4),nod:.05*Math.sin(t*8)*ease(t/.2)*(1-ease((t-1)/.3))})],
    q2:['side',t=>({ear:ease(t/.4),nod:.05*ease((t-.8)/.4)})],
    q3:['side',t=>({ear:1-ease(t/.4),look:1.15*ease((t-.15)/.35)*(1-ease((t-1.35)/.4))})], // back at the door, and what's on the other side of it
    r3:['low',t=>({up:-.62*ease((t-.55)/.6)})],
    r7:['face',t=>({up:-.3*(1-ease(t/.45)),look:-.1*ease((t-.4)/.4)})],
    r8:['side',t=>({ear:ease(t/.4)})],
    r9:['side',t=>({ear:1-ease((t-1.9)/.5),nod:.12*Math.sin(N*cl((t-1.7)/.6))})],
    t1:['past',t=>({nod:.02,look:-.12*ease(t/.4),on:t})], // off he goes
    bang:['face',t=>({jolt:t,nod:-.05*ease(t/.1),up:-.06*ease(t/.1)})],
    t3:['face',t=>({look:.42*ease((t-.15)/.3)-.8*ease((t-1.05)/.4)+.38*ease((t-2.0)/.4),up:-.06*(1-ease(t/.6))})]};
  let on=false,key='',t=0,all=0,close=1,act={},x0=0,c=0,thud=false;const v=new THREE.Vector3(),keep=light.color.clone();
  const put=(x,s,dt)=>{fox.vx=dt>0?(x-fox.x)/dt:0;fox.vz=dt>0?-fox.z*(1-Math.exp(-6*dt))/dt:0;if(Math.abs(fox.vz)<.02)fox.vz=0;fox.z+=fox.vz*dt;fox.x=x;fox.anim+=step(Math.hypot(fox.vx,fox.vz))*dt;};
  return{
    get on(){return on;},get door(){return close;},
    start(open){on=true;key='';t=all=0;thud=false;close=open;x0=Math.max(19.9,fox.x);fox.x=x0;fox.z=cl(fox.z,-.5,.5);fox.y=0;fox.vy=0;fox.grounded=true;fox.inv=0;act={};keep.copy(light.color);},
    stop(){if(!on)return;on=false;light.intensity=0;light.color.copy(keep);MO.ear=0;},
    line(k,ring){if(!on)return;const n=ring?(k==='t3'?'bang':''):A[k]?k:'';if(n){key=n;t=0;}},
    update(dt,power){if(!on)return;t+=dt;all+=dt;c+=dt;act=A[key][1](t);
      // in he comes, slowing down. The door follows him down
      const k=cl(all/1.25),far=x0+(STAND-x0)*(1-(1-k)**2);
      put(key==='t1'?fox.x+dt*1.5*ease((t-.3)/.5)*(fox.x<23.2?1:0):key==='bang'||key==='t3'?STAND:far,0,dt);if((key==='bang'||key==='t3')&&t<=dt*1.5)fox.vx=0;fox.ry+=(E-fox.ry)*(1-Math.exp(-9*dt));
      if(all>.45&&!thud){close=Math.max(0,close-dt/.75);if(close===0){thud=true;sfx('thud',.6);}}
      // the bang: the lights drop out and stutter back
      const j=act.jolt,f=j===undefined?1:j<.12?.15:j<.2?.9:j<.34?.2:1;
      hall.userData.set(power,power?f:f*.7);light.color.setHex(power?0xd4e6ff:0xffc9b0);light.position.set(22.7,2.5,.5);light.intensity=(power?21:17)*f;},
    // after motion.js has posed him
    pose(){if(!on)return;const h=parts.head.rotation,b=parts.body.rotation;h.y+=(act.look||0)*.8;b.y+=(act.look||0)*.25;h.x+=(act.nod||0)+(act.up||0);b.x+=(act.up||0)*.22;MO.ear=act.ear||0;},
    film(shake=0){if(!on)return false;const s=SH[A[key][0]],up=innerWidth<innerHeight,p=up?s.q:s.p,l=up?s.m:s.l,k=Math.min(s.d,s.d*t/4),a=.004;
      camera.position.set(p[0]+(l[0]-p[0])*k,p[1]+(l[1]-p[1])*k+a*Math.sin(c*1.1+2),p[2]+(l[2]-p[2])*k+a*Math.sin(c*.9));
      const j=act.jolt===undefined?0:Math.exp(-act.jolt*4)*.05;camera.position.y+=Math.sin(c*61)*j;camera.position.z+=Math.sin(c*47)*j;camera.lookAt(v.set(l[0],l[1]+a*Math.sin(c*.7+4),l[2]));return true;}
  };}
