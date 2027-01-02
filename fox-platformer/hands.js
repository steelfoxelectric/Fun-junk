// Nothing switches itself off: Fox walks up to it and does it. A breaker's lever is over his head, so he hops up, hangs on to it and comes down with it. A valve he takes with both hands and heaves round.
// The thing happens (done) when the lever is down. A knock on the way calls it off. The hands themselves are placed in cast.js (M.grab).
import * as THREE from 'three';
const N=Math.PI,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=k=>{k=cl(k);return k*k*(3-2*k);},turn=(a,b,k)=>{let d=(b-a)%(N*2);if(d>N)d-=N*2;if(d<-N)d+=N*2;return a+d*k;};
const AWAY=.52,HANG=1.62; // how far in front of the lever he stands, how far under it his feet are when he hangs
export function makeHands({fox,MO,sfx}){
  const R={p:new THREE.Vector3(),k:0},L={p:new THREE.Vector3(),k:0};let job=null,t=0,w=0,hp=0;const side=new THREE.Vector3();
  const drop=()=>{if(job&&job.box)job.box.userData.hold=null;if(job&&job.twist)job.twist(0);job=null;MO.grab=null;R.k=L.k=0;};
  const begin=j=>{job=j;t=0;w=.7;hp=fox.hp;R.k=L.k=0;MO.grab={R,L};fox.vx=fox.vz=0;};
  const knob=o=>{o.updateWorldMatrix(true,true);return o.userData.knob(new THREE.Vector3());};
  return{get on(){return !!job;},get cancel(){return job&&job.face!==undefined&&!job.did?job:null;},stop(){const j=job;drop();if(j&&j.off)j.off();},
    pull(box,done){const p=knob(box);begin({box,done,x:p.x,z:p.z+AWAY});},
    // the other way: the lever is down, and he heaves it up again
    lift(box,done){const p=knob(box);begin({box,done,up:1,x:p.x,z:p.z+AWAY});},
    // a switch or a button on a wall. at: where it is, face: the way he looks at it, secs: how long it takes, tick(0 to 1): move it, off: he let go too early
    press(at,face,secs,{tick,done,off,both}={}){begin({at,face,secs,tick,done,off,both,x:at[0]-Math.sin(face)*.5,z:at[2]-Math.cos(face)*.5});w=1;},
    // at: middle of the wheel, r: its size, twist(a): turn it, done: once it gives
    valve(at,r,twist,done){begin({at,r,twist,done,x:at[0],z:at[2]+.5});},
    // after he has been moved for this frame: put him where the job wants him
    step(dt){if(!job)return;const j=job;if(fox.hp<hp){drop();return;}
      const dx=j.x-fox.x,dz=j.z-fox.z,d=Math.hypot(dx,dz);
      const F=j.face??N,flat=j.face===undefined;if(t===0&&w>0&&d>.04){w-=dt;const v=Math.min(d/dt,5);fox.vx=dx/d*v;fox.vz=dz/d*v;fox.x+=fox.vx*dt;fox.z+=fox.vz*dt;if(flat)fox.y=0;fox.vy=0;fox.grounded=true;fox.ry=turn(fox.ry,d>.5?Math.atan2(dx,dz):F,1-Math.exp(-14*dt));return;}
      t+=dt;fox.x=j.x;fox.z=j.z;fox.vx=fox.vz=0;fox.ry=turn(fox.ry,F,1-Math.exp(-18*dt));
      if(!flat){fox.vy=0;fox.grounded=true;const k=cl((t-.16)/j.secs),g=ease(t/.16)*(1-ease((t-.16-j.secs-.05)/.18)),y=j.tick?j.tick(k):0;j.k=k;R.p.set(j.at[0],j.at[1]+(y||0),j.at[2]);R.k=g;if(j.both){L.p.copy(R.p).addScaledVector(side.set(Math.cos(F),0,-Math.sin(F)),.09);R.p.addScaledVector(side,-.05);L.k=g;}
        if(k>=1&&!j.did){j.did=1;if(j.done)j.done();if(job!==j)return;}if(t>j.secs+.4)drop();return;}
      if(j.up){const k=ease((t-.24)/.4);j.box.userData.hold=k;const now=knob(j.box);fox.y=Math.max(0,now.y-HANG)*(t<.75?1:Math.max(0,1-((t-.75)/.12)**2));fox.vy=0;fox.grounded=fox.y<.02;const g=ease(t/.18)*(1-ease((t-.72)/.1));R.p.copy(now);L.p.copy(now);R.p.x-=.05;L.p.x+=.05;R.p.z+=.05;L.p.z+=.05;R.k=L.k=g;
        if(t>.88){fox.y=0;const f=j.done,o=j.box;job=null;MO.grab=null;R.k=L.k=0;sfx('land',.5);f();o.userData.hold=null;}return;}
      if(j.box){const a=.1,b=.32,c=.42,e=.62;let y=0;const p=knob(j.box),top=j.top??=p.y-HANG; // down, up, hang, and down with it
        if(t>a&&!j.hop){j.hop=1;sfx('jump');fox.squash=-.2;}
        if(t<a)fox.squash=.25*ease(t/a);else if(t<b)y=top*Math.sin((t-a)/(b-a)*N/2);else if(t<c)y=top;
        else{const k=cl((t-c)/(e-c));j.box.userData.hold=1-k*k;y=Math.max(0,knob(j.box).y-HANG);if(k===1)y=Math.max(0,(top-.47)*(1-((t-e)/.1)**2));}
        fox.y=Math.max(0,y);fox.vy=t<a?0:t<b?4:t<c?0:-3;fox.grounded=t<a||t>e+.1;const q=knob(j.box),g=ease((t-a)/.16)*(1-ease((t-e)/.1));R.p.copy(q);R.p.x-=.05;L.p.copy(q);L.p.x+=.05;R.p.z+=.05;L.p.z+=.05;R.k=g;L.k=g;
        if(t>e+.1){fox.y=0;fox.vy=0;fox.squash=.22;const f=j.done,o=j.box;job=null;MO.grab=null;R.k=L.k=0;sfx('land',.6);f();o.userData.hold=null;}
      }else{const k=ease((t-.2)/.42),a=1.5*k,g=ease(t/.16)*(1-ease((t-.66)/.2));fox.y=0;fox.vy=0;fox.grounded=true;j.twist(a);
        for(const[h,s]of[[R,-1],[L,1]]){const u=(s>0?0:N)+.5-a;h.p.set(j.at[0]+Math.cos(u)*j.r,j.at[1]+Math.sin(u)*j.r,j.at[2]+.07);h.k=g;}
        if(t>.6&&!j.did){j.did=1;j.done();}if(t>.88)drop();}
    }};}
