// How the fox and bear move their bodies. Only sets poses: it never changes where they are or what they do.
// Limbs bend at a knee/elbow and the tail bends along its length; visuals.js does the bending from `bend`.
import * as THREE from 'three';
const {sin,cos,abs,max,min,PI,exp}=Math,cl=(v,a,b)=>max(a,min(b,v)),mix=(a,b,k)=>a+(b-a)*k,wrap=a=>{a=(a+PI)%(2*PI);return (a<0?a+2*PI:a)-PI;};
// a value that eases to its target and may overshoot a little (damp < 1), which is what gives weight
class Spring{constructor(w,damp=1,x=0){this.w=w;this.d=damp;this.x=x;this.v=0;}
  to(t,dt){const n=max(1,Math.ceil(dt*this.w/.25));for(let i=0;i<n;i++){const h=dt/n;this.v+=(this.w*this.w*(t-this.x)-2*this.d*this.w*this.v)*h;this.x+=this.v*h;}return this.x;}
  set(x){this.x=x;this.v=0;}}
export function initMotion({foxG,fox,gg,bear}){
  const bend={};for(const k of['armL','armR','legL','legR','tail','barmL','barmR','blegL','blegR'])bend[k]={value:new THREE.Vector2()};
  const ease=(r,dt)=>1-exp(-r*dt),HIP=new THREE.Vector3(0,.46,0),tmp=new THREE.Vector3(),wd=new THREE.Euler();

  /* ---- fox ---- */
  const S={lean:new Spring(11,.6),roll:new Spring(9,.65),sq:new Spring(19,.42),tx:new Spring(9,.4),ty:new Spring(8,.38),hx:new Spring(10,.7),hy:new Spring(6,.9),hip:new Spring(26,.8)};
  let yaw=0,pyaw=0,run=0,air=0,thr=9,parm=0,pvx=0,pvz=0,pvy=0,pg=true,first=true,T=0;
  function foxPose(dt,f,topSpeed){
    if(first||abs(f.x-foxG.position.x)+abs(f.z-foxG.position.z)>3){first=false;yaw=pyaw=f.ry;for(const k in S)S[k].set(0);run=air=0;thr=9;pvx=f.vx;pvz=f.vz;pg=f.grounded;pvy=0;}
    foxG.position.set(f.x,f.y,f.z);if(dt<=0)return;T+=dt;
    yaw+=wrap(f.ry-yaw)*ease(20,dt);foxG.rotation.y=yaw;const yr=cl(wrap(yaw-pyaw)/dt,-9,9);pyaw=yaw;
    const sp=Math.hypot(f.vx,f.vz),sy=sin(yaw),cy=cos(yaw),ax=cl((f.vx-pvx)/dt,-40,40),az=cl((f.vz-pvz)/dt,-40,40),af=ax*sy+az*cy;pvx=f.vx;pvz=f.vz;
    run+=(min(1,sp/topSpeed)-run)*ease(12,dt);air+=((f.grounded?0:1)-air)*ease(f.grounded?22:14,dt);
    if(f.grounded&&!pg)S.sq.v+=cl(-pvy,0,14)*.42;if(!f.grounded&&pg&&f.vy>4)S.sq.v-=3.4;pg=f.grounded;pvy=f.vy;
    if(f.arm>parm+.05)thr=0;parm=f.arm;thr+=dt;
    const ph=f.anim,g=1-air,r=run*g,idle=(1-run)*g,s=sin(ph),c=cos(ph),br=sin(T*2.1),up=cl(f.vy/8,-1,1);
    const lean=S.lean.to(run*.2+af*.0075-air*up*.12,dt),roll=S.roll.to(cl(-yr*sp*.011,-.32,.32),dt),sq=cl(S.sq.to(air*-.05*abs(up),dt),-.22,.3);
    // legs: thigh swings, knee folds as the leg comes through
    const leg=(q,o,k)=>{const F=sin(o)*mix(.35,.92,run)*r+air*(k?mix(.15,.95,max(0,up)*.6+.4):mix(-.1,-.5,max(0,up)))+max(0,sq)*1.1*g;
      const K=(max(0,cos(o))*1.35+.16)*r+air*(k?1.25:.75)*mix(.45,1,max(0,up))+max(0,sq)*2.4*g+idle*.05;q.rotation.x=-F;bend[k?'legL':'legR'].value.x=K;return .2*cos(F)+.2*cos(K-F);};
    const el=leg(fox.legL,ph,1),er=leg(fox.legR,ph+PI,0);
    const hip=S.hip.to((-(.4-max(el,er))+(.5-.5*cos(2*ph))*.075*r)*g,dt);
    fox.legL.position.y=fox.legR.position.y=.4+hip;fox.legL.rotation.z=-idle*.07-air*.1;fox.legR.rotation.z=idle*.07+air*.1;
    // torso pivots at the hips, twists against the legs, breathes at rest
    const w=thr<.5?thr/.5:1,whip=thr<.5?sin(min(1,w*1.5)*PI)*(1-w*.4):0;
    wd.set(lean+whip*.28+max(0,sq)*.7,s*.2*r+whip*-.45,roll+c*.05*r+sin(T*.9)*.018*idle);fox.body.rotation.copy(wd);
    const Y=1-sq*.55+br*.012*idle,X=1+sq*.3;fox.body.scale.set(X,Y,X);
    tmp.copy(HIP).multiply(fox.body.scale).applyEuler(wd);fox.body.position.set(HIP.x-tmp.x+sin(T*.9)*.012*idle,HIP.y+hip-tmp.y,HIP.z-tmp.z);
    // head stays level, looks into turns, glances about when idle
    const glance=idle>.9?(sin(T*.55)+sin(T*.83+1)>.9?.55:sin(T*.55)+sin(T*.83+1)<-.9?-.5:0):0;
    fox.head.rotation.set(-lean*.75+S.hx.to(sq*.9-up*air*.22,dt)+br*.015*idle,S.hy.to(cl(yr*.09,-.5,.5)+glance,dt)-s*.13*r,-roll*.6);
    // arms: opposite the legs, elbows bent; the throw whips over the top and follows through
    const A=(q,o,sd,n)=>{const F=sin(o)*.95*r+run*.12*g+air*mix(.5,1.25,max(0,-up))+idle*(.06+br*.03);q.rotation.set(-F,0,sd*(.1+.1*run*g+air*mix(.35,1.05,max(0,-up))+br*.02*idle));bend[n].value.x=-(run*g*(1.35+.25*sin(o))+air*.7+idle*.28);};
    A(fox.armL,ph+PI,-1,'armL');A(fox.armR,ph,1,'armR');
    if(thr<.5){const F=w<.4?mix(3.0,.5,(w/.4)**2):mix(.5,-.25,(w-.4)/.6),k=w<.7?1:1-(w-.7)/.3;fox.armR.rotation.x=mix(fox.armR.rotation.x,-F,k);fox.armR.rotation.z=mix(fox.armR.rotation.z,-.25*w,k);bend.armR.value.x=mix(bend.armR.value.x,-(1-min(1,w/.35))*1.2-.12,k);fox.armL.rotation.x=mix(fox.armL.rotation.x,.6-w*.4,k*.7);}
    // tail drags behind everything
    const tp=S.tx.to(-run*.34*g-up*air*.6+sin(T*1.7)*.09*idle-sq*.5+sin(2*ph+1)*.1*r,dt),ty=S.ty.to(cl(-yr*.13,-.9,.9)+sin(T*1.25)*.32*idle-s*.3*r,dt);
    fox.tail.rotation.set(tp*.35,ty*.35,0);bend.tail.value.set(tp*.9,ty*1.1);
  }

  /* ---- bear: heavy toy, so he waddles, over-swings and takes a moment to settle ---- */
  const B={pitch:new Spring(9,.45),y:new Spring(11,.55),lean:new Spring(7,.45),hx:new Spring(7,.45),hy:new Spring(4.5,.8),hz:new Spring(6,.4),wk:new Spring(9,1),aL:new Spring(10,.5),aR:new Spring(11,.45),aZ:new Spring(9,.5),eL:new Spring(10,.6),eR:new Spring(10,.6),lg:new Spring(9,.6),lz:new Spring(9,.6),sq:new Spring(15,.4)};
  let bf=true,ps='',ph0=0,bvx=0,bpx=0,bpz=0,turn=0,fly=9;
  function bearPose(dt,g,o){
    const st=g.state,ko=st==='ko',sit=st==='sleep',alert=st==='alert',run_=st==='flee'&&g.phase==='run',cower=st==='flee'&&g.phase!=='run',wake=st==='wake',hunt=st==='chase',hold=st==='hug';
    if(bf||Math.hypot(g.x-bpx,g.z-bpz)>3){bf=false;for(const k in B)B[k].set(0);bpx=g.x;bpz=g.z;ph0=g.h;bvx=0;ps=st;}
    const v=dt>0?Math.hypot(g.x-bpx,g.z-bpz)/dt:0,af=dt>0?cl((v-bvx)/dt,-25,25):0,hr=dt>0?cl(wrap(g.h-ph0)/dt,-8,8):0;bvx=v;bpx=g.x;bpz=g.z;ph0=g.h;turn+=abs(hr)*dt*1.5;
    if(st!==ps){if(alert)B.sq.v-=3.2;if(ko){B.sq.v+=3;fly=0;}if(sit)B.sq.v+=2;ps=st;}
    const t=g.t,wk=B.wk.to(ko||sit?0:min(1,v/2.2+abs(hr)*.16),dt),a=g.anim+turn,s=sin(a),c=cos(a),br=sin(t*1.7),shk=cower?sin(t*38)*.035:hold?sin(t*20)*.13:0,gro=wake?sin(t*17)*max(0,1-abs(o.wakeLeft-.5)*2.4)*.45:0;
    const sq=cl(B.sq.to(0,dt),-.2,.25),fast=run_||hunt?1:0;
    const pitch=B.pitch.to(hold?-.16:ko?-PI/2:sit?-.1:cower?.3:alert?-.1:wk*(fast?.22:.07),dt),lean=B.lean.to(cl(af*.012,-.2,.2),dt),y=B.y.to(ko?.5:sit?-.28:cower?-.1:0,dt);
    gg.position.set(g.x,y+abs(s)*.045*wk*(1+fast),g.z);gg.rotation.set(pitch+lean,g.h+c*.1*wk,-s*mix(.13,.09,fast)*wk+shk+gro*.15);
    if(ko&&fly<.8){fly+=dt;const u=min(1,fly/.8);gg.position.y=mix(.1,.5,u)+4*1.7*u*(1-u);gg.rotation.x=-PI*2.5*(u*(1.25-.25*u));B.pitch.set(-PI/2);B.y.set(.5);if(u>=1){B.y.v=2.6;B.sq.v+=4;}}
    gg.scale.set(1+sq*.35+br*.007,1-sq*.6+br*.012*(sit?2:1),1+sq*.35+br*.01*(sit?2:1));
    // legs step in turn, foot picked up as it comes through; sitting puts them out in front
    const base=B.lg.to(ko?.35:sit?1.42:cower?.5:0,dt),lz=B.lz.to(ko?.35:sit?.28:0,dt),L=(q,p,n,sd)=>{const F=sin(p)*mix(.62,.95,fast)*wk+base;q.rotation.set(-F,0,sd*lz+s*.1*wk);bend[n].value.x=max(0,cos(p))*mix(.75,1.3,fast)*wk+(cower?.9:sit?.12:0);};
    L(bear.legL,a,'blegL',-1);L(bear.legR,a+PI,'blegR',1);
    // arms (forward positive): swing, zap, hug his head, pull the breaker, flail
    const zap=alert?.8+min(1,max(0,g.timer))*.2:0,fix=st==='reset'?1.9+sin(t*9)*.5:0;
    const l=B.aL.to(ko?.5:sit?.35:cower?2.5:run_?2.3+sin(t*15)*.5:hold?1.5:hunt?1.45+sin(t*11)*.16:alert?-.5:fix?1.2:0,dt),r=B.aR.to(ko?.9:sit?.3:cower?2.5:run_?2.3+cos(t*15)*.5:hold?1.5:hunt?1.45+cos(t*11)*.16:zap||fix||0,dt),z=B.aZ.to(ko?1.1:sit?.15:cower?-.25:run_?.5:hold?-.42:hunt?.55:.16+br*.03,dt),q=.55*wk*(run_||hunt?0:1);
    bear.armL.rotation.set(-(l-s*q),0,-z);bear.armR.rotation.set(-(r+s*q*(alert?0:1)),0,z);
    bend.barmL.value.x=-max(0,B.eL.to(cower?1.5:sit?.5:run_?.6:.3+.2*wk,dt)-s*.2*wk);bend.barmR.value.x=-max(0,B.eR.to(cower?1.5:sit?.5:run_?.6:alert?.05:.25,dt));
    // head trails the body; he checks both ways when he stops, nods off, shakes himself awake
    const look=st==='patrol'&&g.pause>0?sin(t*2.6)*.5:0;
    bear.head.rotation.set(B.hx.to(ko?-.25:sit?.5+br*.09:cower?.5:alert?.12:-pitch*.6+abs(c)*.05*wk,dt),B.hy.to(cl(hr*.16,-.55,.55)+look,dt)+gro,B.hz.to(ko?.4:sit?.22:s*.1*wk,dt)+s*.05*wk);
    if(M.soft&&bear.baton){const e=bend.barmR.value.x;bear.baton.position.set(0,-.24+(-.21)*cos(e)-.28*sin(e),(-.21)*sin(e)+.28*cos(e));bear.baton.rotation.x=e;}
  }
  const M={bend,foxPose,bearPose,soft:false,reset(){first=bf=true;}};return M;
}
