// How the fox and bear move their bodies. Only sets poses: it never changes where they are or what they do.
// Limbs bend at a knee/elbow and the tail bends along its length; visuals.js does the bending from `bend`.
import * as THREE from 'three';
const {sin,cos,abs,max,min,PI,exp}=Math,cl=(v,a,b)=>max(a,min(b,v)),mix=(a,b,k)=>a+(b-a)*k,wrap=a=>{a=(a+PI)%(2*PI);return (a<0?a+2*PI:a)-PI;};
// a value that eases to its target and may overshoot a little (damp < 1), which is what gives weight
class Spring{constructor(w,damp=1,x=0){this.w=w;this.d=damp;this.x=x;this.v=0;}
  to(t,dt){const n=max(1,Math.ceil(dt*this.w/.25));for(let i=0;i<n;i++){const h=dt/n;this.v+=(this.w*this.w*(t-this.x)-2*this.d*this.w*this.v)*h;this.x+=this.v*h;}return this.x;}
  set(x){this.x=x;this.v=0;}}
/* Walking. Each foot is planted for part of the step and slides back under the body at the speed the body moves, then lifts and swings through.
   strideRate: how fast the step cycle turns (radians a second) at a given speed; the chapters add it up in fox.anim / g.anim.
   The left foot lands when the cycle passes 0, the right foot half a cycle later (that is also when the step sound plays). */
export const strideRate=(sp,bear)=>sp<.02?0:bear?13*(1-exp(-.42*sp)):15.5*(1-exp(-.55*sp));
const smooth=v=>v*v*(3-2*v);
// where one foot is: z ahead of the hip, y above the floor. d: share of the cycle on the floor, a: reach, h: how high it lifts
function foot(p,d,a,h,out){let u=p/(2*PI);u-=Math.floor(u);if(u<d){out.z=a*(1-2*u/d);out.y=0;}else{const v=(u-d)/(1-d);out.z=a*(2*smooth(v)-1);out.y=h*sin(PI*Math.pow(v,.8));}return out;}
// thigh and knee angles that put the foot there. hip: height of the hip, L: length of thigh and of shin
function solve(z,down,L,out){const D=cl(Math.hypot(z,down),.12*L,1.995*L),k=2*Math.acos(D/(2*L));out.K=k;out.F=Math.atan2(z,max(.01,down))+k/2;return out;}
// A jump, by how fast he is going up (1: just left the ground, 0: the top, -1: about to land). Thigh forward and knee bend, for the leg in front and the one behind.
// He pushes off a straight back leg, tucks both at the top, then reaches for the floor with nearly straight legs. s: the same, jumping on the spot.
const JK=[1.05,.45,0,-.5,-1.05],JP={aF:[.75,1.3,1.2,.85,.5],aK:[.95,1.65,1.75,.9,.28],bF:[-.62,-.2,.45,.3,.02],bK:[.18,1.05,1.8,1.15,.34],saF:[.05,.75,1.12,.7,.3],saK:[.1,1.1,1.85,1.05,.38],sbF:[-.06,.4,.82,.5,.18],sbK:[.16,1.0,1.7,1.0,.36]};
const jk=(n,u)=>{const a=JP[n];if(u>=JK[0])return a[0];for(let i=1;i<5;i++)if(u>=JK[i])return mix(a[i],a[i-1],smooth((u-JK[i])/(JK[i-1]-JK[i])));return a[4];};
export function initMotion({foxG,fox,gg,bear}){
  const bend={};for(const k of['armL','armR','legL','legR','tail','barmL','barmR','blegL','blegR'])bend[k]={value:new THREE.Vector2()};
  const ease=(r,dt)=>1-exp(-r*dt),HIP=new THREE.Vector3(0,.46,0),tmp=new THREE.Vector3(),wd=new THREE.Euler();

  /* ---- fox ---- */
  const S={lean:new Spring(11,.6),roll:new Spring(9,.65),sq:new Spring(19,.42),tx:new Spring(9,.4),ty:new Spring(8,.38),hx:new Spring(10,.7),hy:new Spring(6,.9),hip:new Spring(26,.8),ld:new Spring(15,.62),lF:new Spring(24,.6),lK:new Spring(26,.55),rF:new Spring(21,.6),rK:new Spring(23,.55),brk:new Spring(13,.72),wt:new Spring(2.6,1),tn:new Spring(12,1),ear:new Spring(6.5,.85),tap:new Spring(8,1),hit:new Spring(12,.42),snk:new Spring(7,1),rest:new Spring(5,1)};let lead=1;
  const ft={z:0,y:0},an={F:0,K:0};let mv=0,yaw=0,pyaw=0,run=0,air=0,thr=9,parm=0,still=0,tw=0,pinv=0,pvx=0,pvz=0,pvy=0,pg=true,first=true,T=0;
  // M.her (0 or 1): Volt moves like somebody who used to sneak out of here. Arms close, feet quiet and nearly in one line, hips that swing, weight on one leg when she waits. M.sneak (0 to 1): low, with a bear near by
  function foxPose(dt,f,topSpeed){const H=M.her,her=(a,b)=>H?b:a;
    if(first||abs(f.x-foxG.position.x)+abs(f.z-foxG.position.z)>3){first=false;yaw=pyaw=f.ry;for(const k in S)S[k].set(0);run=air=mv=still=0;pinv=f.hp||0;thr=9;pvx=f.vx;pvz=f.vz;pg=f.grounded;pvy=0;}
    foxG.position.set(f.x,f.y,f.z);if(dt<=0)return;T+=dt;
    yaw+=wrap(f.ry-yaw)*ease(20,dt);foxG.rotation.y=yaw;const yr=cl(wrap(yaw-pyaw)/dt,-9,9);pyaw=yaw;
    const sp=Math.hypot(f.vx,f.vz),sy=sin(yaw),cy=cos(yaw),ax=cl((f.vx-pvx)/dt,-40,40),az=cl((f.vz-pvz)/dt,-40,40),af=ax*sy+az*cy;pvx=f.vx;pvz=f.vz;
    run+=(min(1,sp/topSpeed)-run)*ease(12,dt);mv+=((sp>.25?1:0)-mv)*ease(sp>.25?16:11,dt);air+=((f.grounded?0:1)-air)*ease(f.grounded?22:14,dt);
    if(f.grounded&&!pg){S.sq.v+=cl(-pvy,0,14)*.3;S.ld.v+=cl(-pvy,0,14)*.3;}if(!f.grounded&&pg){lead=cos(f.anim)<0?1:0;if(f.vy>4)S.sq.v-=2.6;}pg=f.grounded;pvy=f.vy;
    if(f.arm>parm+.05)thr=0;parm=f.arm;thr+=dt;
    const ph=f.anim,g=1-air,r=run*g,m=mv*g,idle=(1-mv)*g,jog=smooth(cl((sp-2.4)/2.6,0,1)),s=sin(ph),c=cos(ph),br=sin(T*2.1),up=cl(f.vy/8,-1,1),ju=f.vy/8.7,top=air*max(0,1-abs(ju)*1.5);
    // stopping hard: weight back over the heels. Turning on the spot: the feet step round. Standing: he shifts his weight, and after a while listens, or taps a foot. Hurt: he folds and comes back
    const brk=cl(S.brk.to(g*run*cl((-af-7)/11,0,1),dt),0,1),tn=S.tn.to(sp<.5&&f.grounded?cl(abs(yr)/3.2,0,1):0,dt);tw+=abs(yr)*dt*2.6+tn*dt*3;
    still=sp<.1&&!M.hold&&f.grounded&&thr>1&&abs(yr)<.3?still+dt:0;const q9=still%13,wt=S.wt.to(still>1.2?(sin(still*.42)>0?1:-1):0,dt)*idle,ear=S.ear.to(still>5&&q9>5&&q9<7.4?1:0,dt)*idle,tap=S.tap.to(still>9&&q9>9.6&&q9<12?1:0,dt)*idle;
    if((f.hp||0)<pinv&&f.hp>0)S.hit.v+=7;pinv=f.hp||0;const hit=S.hit.to(0,dt);
    const snk=S.snk.to(H?M.sneak*(f.grounded?1:.3):0,dt),lean=S.lean.to(run*her(.2,.15)+snk*.34-brk*her(.42,.24)+hit*.55+af*.0075-air*up*.1+top*.2+max(0,S.ld.x)*1.1,dt),roll=S.roll.to(cl(-yr*sp*.011,-.32,.32),dt),sq=cl(S.sq.to(air*-.05*abs(up),dt),-.22,.3);
    // legs: feet planted on the floor, body carried over them. A walk always has a foot down; a run has a moment with neither
    const duty=mix(.6,M.leg.L>.25?.29:her(.36,.42),jog),lk=M.leg.L/.2,reach=min(mix(.28,her(.31,.35),jog)*lk,sp*duty*PI/max(1,strideRate(sp)))*m,lift=mix(her(.09,.07),her(.2,.145),jog)*m*lk,mid=cos(2*(ph-PI*duty));
    const ld=S.ld.to(0,dt),hip=S.hip.to((-max(0,sq)*.3-cl(ld,0,.17)-.012*idle)*g-snk*.055,dt)+m*mix(-.03+.016*mid,-.022-her(.04,.026)*mid,jog);
    const leg=(q,o,k)=>{foot(o,duty,reach,lift,ft);{const sd=k?1:-1,st=max(0,sin(tw+(k?0:PI)))*.075*tn*lk,on=max(0,-wt*sd);solve(ft.z+(.02+.05*on)*idle*sd+brk*.2*lk*(k===lead?1:-.35),M.leg.H+hip*lk-ft.y-st-.018*on*lk,M.leg.L,an);}
      const n=k===lead?'a':'b',sf=S[k?'lF':'rF'],sk=S[k?'lK':'rK'],jF=mix(jk('s'+n+'F',ju),jk(n+'F',ju),run),jK=mix(jk('s'+n+'K',ju),jk(n+'K',ju),run);
      if(f.grounded&&air<.02){sf.set(an.F);sk.set(an.K);}else{sf.to(jF,dt);sk.to(jK,dt);} // the legs start from the step he was in and swing with some give
      q.rotation.x=-(an.F*g+air*sf.x);bend[k?'legL':'legR'].value.x=an.K*g+air*max(0,sk.x);M.toe[k?'L':'R']=air*mix(.1,.6,cl(ju*.5+.5,0,1))-(k?0:tap*max(0,sin(T*11))*.42);};
    leg(fox.legL,ph,1);leg(fox.legR,ph+PI,0);
    fox.legL.position.y=fox.legR.position.y=.4+hip;{const z=idle*her(.07,.03)+air*her(.1,.03)-m*her(.03,.075);fox.legL.rotation.z=-z;fox.legR.rotation.z=z;}
    const over=-sin(ph+PI*(.5-duty))*m*mix(her(.04,.05),her(.018,.032),jog)-wt*her(.03,.045);M.hip=H?cl(over*2.9,-.14,.14)*g:0;M.rest=H?S.rest.to(still>3.2&&wt<-.6&&snk<.1?1:0,dt):0;M.sway=over;M.sink=hip*lk; // weight goes over the foot he is standing on
    // torso pivots at the hips, twists against the legs, breathes at rest
    const w=thr<.5?thr/.5:1,whip=thr<.5?sin(min(1,w*1.5)*PI)*(1-w*.4):0;
    wd.set(lean+whip*.28+max(0,sq)*.7,-c*mix(her(.13,.10),her(.24,.17),jog)*m+whip*-.45,roll-over*1.1+sin(T*.9)*.018*idle+wt*.02);fox.body.rotation.copy(wd);
    const Y=1-sq*.55+br*.012*idle,X=1+sq*.3;fox.body.scale.set(X,Y,X);
    tmp.copy(HIP).multiply(fox.body.scale).applyEuler(wd);fox.body.position.set(HIP.x-tmp.x+over+sin(T*.9)*.012*idle,HIP.y+hip-tmp.y,HIP.z-tmp.z);
    // head stays level, looks into turns, glances about when idle. Not in a scene (hold): it would pile up on the acting
    const glance=idle>.9&&!M.hold?(sin(T*.55)+sin(T*.83+1)>.9?.55:sin(T*.55)+sin(T*.83+1)<-.9?-.5:0):0;
    fox.head.rotation.set(-lean*.75+mid*.025*m+S.hx.to(sq*.9-up*air*.22,dt)+br*.015*idle,S.hy.to(cl(yr*.09,-.5,.5)+glance*(1-ear)-ear*.45,dt)+c*mix(.11,.19,jog)*m,-roll*.6+over*.8+wt*.035-ear*.16);
    // arms: opposite the legs, elbows bent; the throw whips over the top and follows through
    const A=(q,o,sd,n)=>{const F=sin(o)*mix(her(.52,.36),her(.98,.58),jog)*m*(1-snk*.35)+run*her(.12,.02)*g+snk*.28+her(1,.6)*air*(mix(.45,1.0,max(0,-up))+max(0,up)*1.1*(1-run*.45))+idle*(.06+br*.03);q.rotation.set(-F,0,sd*(her(.1,.045)+her(.1,.03)*run*g+her(1,.5)*air*mix(.35,1.05,max(0,-up))+br*.02*idle));bend[n].value.x=-(m*mix(her(.42,.3),her(1.4,1.18),jog)*(1-snk*.3)+snk*.75+brk*.5+max(0,hit)*.9+m*.25*sin(o-.5)+air*mix(.95,.4,max(0,-up))+idle*.28);};
    A(fox.armL,ph-PI/2,-1,'armL');A(fox.armR,ph+PI/2,1,'armR');fox.armL.rotation.z-=brk*her(.45,.16);fox.armR.rotation.z+=brk*her(.45,.16);
    M.ear=ear; // a hand to his ear: the chapter's actor reaches for it
    if(thr<.5){const F=w<.4?mix(3.0,.5,(w/.4)**2):mix(.5,-.25,(w-.4)/.6),k=w<.7?1:1-(w-.7)/.3;fox.armR.rotation.x=mix(fox.armR.rotation.x,-F,k);fox.armR.rotation.z=mix(fox.armR.rotation.z,-.25*w,k);bend.armR.value.x=mix(bend.armR.value.x,-(1-min(1,w/.35))*1.2-.12,k);fox.armL.rotation.x=mix(fox.armL.rotation.x,.6-w*.4,k*.7);}
    if(f.held){fox.armL.rotation.set(.12,0,.02);fox.armR.rotation.set(.12,0,-.02);bend.armL.value.x=bend.armR.value.x=-1.1;for(const[q,n,o]of[[fox.legL,'legL',0],[fox.legR,'legR',PI]]){const k=sin(T*17+o);q.rotation.x=-.35-.5*k;bend[n].value.x=.75+.5*k;}} // squeezed: arms pinned, feet going
    // tail drags behind everything
    const tp=S.tx.to(-run*.34*g-up*air*.6+sin(T*1.7)*.09*idle-sq*.5+sin(2*ph+1)*.1*m,dt),ty=S.ty.to(cl(-yr*.13,-.9,.9)+sin(T*1.25)*her(.32,.42)*idle+sin(ph-.9)*her(.3,.4)*m,dt);
    fox.tail.rotation.set(tp*.35,ty*.35,0);bend.tail.value.set(tp*.9,ty*1.1);
  }

  /* ---- bear: heavy toy, so he waddles, over-swings and takes a moment to settle ---- */
  const B={pitch:new Spring(9,.45),y:new Spring(11,.55),lean:new Spring(7,.45),hx:new Spring(7,.45),hy:new Spring(4.5,.8),hz:new Spring(6,.4),wk:new Spring(9,1),aL:new Spring(10,.5),aR:new Spring(11,.45),aZ:new Spring(9,.5),eL:new Spring(10,.6),eR:new Spring(10,.6),lg:new Spring(9,.6),lz:new Spring(9,.6),sq:new Spring(15,.4),bank:new Spring(7,.8),idle:new Spring(3,1)};
  let bf=true,ps='',ph0=0,bvx=0,bpx=0,bpz=0,turn=0,fly=9;
  // state 'ko' sends him flying. With g.face set he just goes over where he stands: 1 on his back, -1 on his face
  function bearPose(dt,g,o){
    const st=g.state,ko=st==='ko',sit=st==='sleep',alert=st==='alert',run_=st==='flee'&&g.phase==='run',cower=st==='flee'&&g.phase!=='run',wake=st==='wake',hunt=st==='chase',hold=st==='hug',limp=st==='still';
    if(bf||Math.hypot(g.x-bpx,g.z-bpz)>3){bf=false;for(const k in B)B[k].set(0);bpx=g.x;bpz=g.z;ph0=g.h;bvx=0;ps=st;}
    const v=dt>0?Math.hypot(g.x-bpx,g.z-bpz)/dt:0,af=dt>0?cl((v-bvx)/dt,-25,25):0,hr=dt>0?cl(wrap(g.h-ph0)/dt,-8,8):0;bvx=v;bpx=g.x;bpz=g.z;ph0=g.h;turn+=abs(hr)*dt*1.5;
    if(st!==ps){if(alert){B.sq.v-=3.2;B.y.v+=2.6;}if(hunt)B.sq.v+=2.4;if(ko){B.sq.v+=3;fly=g.face?9:0;}if(sit)B.sq.v+=2;ps=st;}
    const t=g.t,wk=B.wk.to(ko||sit?0:min(1,v/2.2+abs(hr)*.16),dt),a=g.anim+turn,dB=st==='chase'||run_?.45:.62,s=sin(a+PI*(.5-dB)),c=cos(a),br=sin(t*1.7),shk=cower?sin(t*38)*.035:hold?sin(t*20)*.13:0,gro=wake?sin(t*17)*max(0,1-abs(o.wakeLeft-.5)*2.4)*.45:0;
    const sq=cl(B.sq.to(0,dt),-.2,.25),fast=run_||hunt?1:0,idle_=B.idle.to(st==='patrol'&&v<.15?1:0,dt); // waiting: he rocks from one foot to the other
    const pitch=B.pitch.to(hold?-.16:ko?-PI/2*(g.face||1):sit?-.1:cower?.3:alert?-.1:limp?.05:wk*(fast?.22:.07),dt),lean=B.lean.to(cl(af*.012,-.2,.2),dt),y=B.y.to(ko?.5:sit?-.28:cower?-.1:0,dt);
    gg.position.set(g.x,max(sit||cower||ko?-9:-.02,y)+(fast?.15-.15*abs(s):-.05+.05*abs(s))*wk+(g.hop||0),g.z);gg.rotation.set(pitch+lean,g.h-c*.12*wk,s*mix(.19,.14,fast)*wk+shk+gro*.15-B.bank.to(cl(hr*.05*wk,-.16,.16),dt)+idle_*.045*sin(t*1.25));
    if(ko&&fly<.8){fly+=dt;const u=min(1,fly/.8);gg.position.y=mix(.1,.5,u)+4*1.7*u*(1-u);gg.rotation.x=-PI*2.5*(u*(1.25-.25*u));B.pitch.set(-PI/2);B.y.set(.5);if(u>=1){B.y.v=2.6;B.sq.v+=4;}}
    gg.scale.set(1+sq*.35+br*.007,1-sq*.6+br*.012*(sit?2:1),1+sq*.35+br*.01*(sit?2:1));
    // legs step in turn, foot picked up as it comes through; sitting puts them out in front
    const base=B.lg.to(ko?.35:sit?1.42:cower?.5:0,dt),lz=B.lz.to(ko?.35:sit?.28:0,dt),L=(q,p,n,sd)=>{foot(p,dB,mix(.6,.85,fast),mix(.62,1.15,fast),ft);const F=(ft.z+ft.y*.55)*wk+base;q.rotation.set(-F,0,sd*lz-s*.13*wk);bend[n].value.x=ft.y*1.35*wk+(cower?.9:sit?.12:0)+(g.hop||0)*.9;};
    L(bear.legL,a,'blegL',-1);L(bear.legR,a+PI,'blegR',1);
    // arms (forward positive): swing, zap, hug his head, pull the breaker, flail
    const zap=alert?.8+min(1,max(0,g.timer))*.2:0,fix=st==='reset'?g.arm||.3:0;
    const l=B.aL.to(ko?.5:sit?.35:cower?2.5:run_?2.3+sin(t*15)*.5:hold?1.5:hunt?1.45+sin(t*11)*.16:alert?-.5:fix?.5+(g.hop||0)*1.6:limp?.08:0,dt),r=B.aR.to(ko?.9:sit?.3:cower?2.5:run_?2.3+cos(t*15)*.5:hold?1.5:hunt?1.45+cos(t*11)*.16:zap||fix||(limp?.08:0),dt),z=B.aZ.to(ko?1.1:sit?.15:cower?-.25:run_?.5:hold?-.72:hunt?.55:limp?.05:.16+br*.03,dt),q=.55*wk*(run_||hunt?0:1),ar=c;
    bear.armL.rotation.set(-(l-ar*q),0,-z);bear.armR.rotation.set(-(r+ar*q*(alert?0:1)),0,z);
    bend.barmL.value.x=-max(0,B.eL.to(cower?1.5:sit?.5:run_?.6:.3+.2*wk,dt)-ar*.2*wk);bend.barmR.value.x=-max(0,B.eR.to(cower?1.5:sit?.5:run_?.6:alert?.05:.25,dt));
    // head trails the body; he checks both ways when he stops, nods off, shakes himself awake
    const look=st==='patrol'&&g.pause>0?sin(t*2.6)*.5:0;
    bear.head.rotation.set(B.hx.to(ko?-.25:sit?.5+br*.09:cower?.5:alert?.12:limp?.34+br*.02:-pitch*.6+abs(c)*.05*wk,dt),B.hy.to(cl(hr*.16,-.55,.55)+look,dt)+gro,B.hz.to(ko?.4:sit?.22:alert?.2:-s*.1*wk-idle_*.09*sin(t*1.25-.5),dt)-s*.05*wk);
    if(M.soft&&bear.baton){const e=bend.barmR.value.x;bear.baton.position.set(0,-.24+(-.21)*cos(e)-.28*sin(e),(-.21)*sin(e)+.28*cos(e));bear.baton.rotation.x=e;}
  }
  const M={bend,hold:false,ear:0,leg:{H:.4,L:.2},toe:{L:0,R:0},her:0,sneak:0,hip:0,rest:0,sway:0,sink:0,foxPose,bearPose,soft:false,reset(){first=bf=true;}};return M;
}
