// Short cut scenes: when a switch does something somewhere else, the camera goes to look at it and comes back.
// While one plays the world holds still, so nothing can hurt Fox. Each plays once; the SKIP button ends it early. Add ?nocut to the address to play without them.
import * as THREE from 'three';
import {canSkip,noSkip} from './skip.js';
const OFF=/[?&]nocut\b/.test(location.search),ease=k=>k*k*(3-2*k);
export function makeScenes(camera){
  const seen=new Set(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),P0=new THREE.Vector3(),Q0=new THREE.Quaternion(),L=new THREE.Vector3(),M=new THREE.Matrix4(),up=new THREE.Vector3(0,1,0);
  let S=null,i=0,t=0,age=0,out=0,go=.7;const now=()=>S&&S.shots[i];
  const fire=s=>{if(s.do&&!s.done){s.done=true;s.do();}};
  const aim=s=>{L.set(...s.l);P.set(...s.p);if(innerWidth<innerHeight){P.x+=(P.x-L.x)*.22;P.z+=(P.z-L.z)*.22;}Q.setFromRotationMatrix(M.lookAt(P,L,up));};
  // how long the camera takes to get there
  const start=()=>{t=0;aim(S.shots[i]);go=S.shots[i].cut?.001:Math.min(1.1,.5+P.distanceTo(i?P0:camera.position)*.022);};
  const end=()=>{for(const s of S.shots)fire(s);S=null;noSkip(skip);};
  const skip=()=>{if(S&&age>.2&&out<=0){noSkip(skip);const far=S.shots[i].far;for(const s of S.shots)fire(s);if(!S)return;out=far?.001:.45;P0.copy(camera.position);Q0.copy(camera.quaternion);}};
  return {
    // shots: {p: where the camera stands, l: what it looks at, s: how long it stays, do: what happens as it arrives, cut: be there at once,
    // at(t): the same {p,l} but moving, t seconds after it got there, live: the world goes on during this one, far: it is somewhere else entirely, so skipping it does not fly back}
    play(key,shots,o={}){if(OFF||seen.has(key)||!shots.length||S){for(const s of shots)fire(s);return false;}seen.add(key);S={shots,live:!!o.live};i=0;out=0;age=0;start();canSkip(skip);return true;},
    get on(){return !!S;},get live(){return !!S&&(S.live||!!now().live);},stop(){if(S)end();},
    update(dt){if(!S)return;age+=dt;if(out>0){if((out-=dt)<=0)end();return;}t+=dt;const s=S.shots[i];if(t>=go)fire(s);if(!S)return;if(s.at&&t>=go)aim({...s,...s.at(t-go)});
      if(t>go+s.s){P0.copy(P);Q0.copy(Q);if(i+1<S.shots.length){i++;start();}else{out=s.far?.001:.55;noSkip(skip);}}},
    // after the game has placed the camera, move it to the shot
    apply(){if(!S)return;if(out>0){const k=ease(1-Math.max(0,out)/.55);camera.position.lerpVectors(P0,P1.copy(camera.position),k);camera.quaternion.slerpQuaternions(Q0,Q1.copy(camera.quaternion),k);return;}
      const k=ease(Math.min(1,t/go));if(i){camera.position.lerpVectors(P0,P,k);camera.quaternion.slerpQuaternions(Q0,Q,k);}else{camera.position.lerp(P,k);camera.quaternion.slerp(Q,k);}
      camera.position.y+=Math.sin(Math.min(1,t/go)*Math.PI)*.5;}
  };}
const P1=new THREE.Vector3(),Q1=new THREE.Quaternion();
// a clear spot to look at somebody from: tries all round him, and takes the one nearest the side the player sees from
export function lookFrom(clip,x,z,yaw,dist=4.4,h=2){let best=null,b=-9;const o=new THREE.Vector3(x,1.3,z),d=new THREE.Vector3();for(let k=0;k<12;k++){const a=yaw+Math.PI+k*Math.PI/6;d.set(Math.sin(a)*dist,h,Math.cos(a)*dist);const c=clip(o,d),v=(c>.98?2:c)+.3*Math.cos(k*Math.PI/6);if(v>b){b=v;best=o.clone().addScaledVector(d,Math.min(1,c));}}return best.toArray();}
